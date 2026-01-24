// Replay parser using s2protocol

import { resolve } from "path";
import { latest, build, decodeString, toJsonSafe } from "../node_modules/s2protocol/src/index";
import { getUnitMaxHp, shouldExcludeFromCombatStats } from "./unit-stats";
import type {
  PlayerInfo,
  UnitBirth,
  UnitDeath,
  Kill,
  UnitCombatStats,
  UnitTypeStats,
  PlayerStats,
  TeamStats,
  ReplayAnalysis,
} from "./types";

// @ts-ignore - mpyqjs2 doesn't have types
const mpyqjs = require("mpyqjs2/mpyq.js");

/**
 * Create a unit tag string from index and recycle values
 */
function makeUnitTag(index: number, recycle: number): string {
  return `${index}-${recycle}`;
}

/**
 * Parse a replay file and extract combat statistics
 */
export async function parseReplay(replayPath: string): Promise<ReplayAnalysis> {
  // Resolve to absolute path
  const absolutePath = resolve(replayPath);

  // Open the replay file (MPQ archive)
  const archive = new mpyqjs.MPQArchive(absolutePath);

  // Read and decode header to get protocol version
  // Note: mpyqjs2 uses camelCase (userDataHeader) not snake_case
  const headerContents = new Uint8Array(
    archive.header.userDataHeader.content
  );
  const header = latest().decode_replay_header(headerContents);
  const baseBuild = header.m_version.m_baseBuild;

  // Get the correct protocol for this replay
  let protocol;
  try {
    protocol = build(baseBuild);
  } catch (e) {
    // Silently fall back to latest protocol
    protocol = latest();
  }

  // Decode game details
  const detailsContents = new Uint8Array(archive.readFile("replay.details"));
  const details = protocol.decode_replay_details(detailsContents);

  // Extract player info
  const players: PlayerInfo[] = details.m_playerList.map(
    (p: any, idx: number) => ({
      playerId: idx + 1, // Player IDs are 1-indexed
      name: decodeString(p.m_name),
      race: decodeString(p.m_race),
      teamId: p.m_teamId,
      result: p.m_result,
      color: {
        r: p.m_color.m_r,
        g: p.m_color.m_g,
        b: p.m_color.m_b,
      },
    })
  );

  // Decode tracker events
  const trackerContents = new Uint8Array(
    archive.readFile("replay.tracker.events")
  );
  const trackerEvents = [
    ...protocol.decode_replay_tracker_events(trackerContents),
  ];

  // Build unit registry from birth events
  const unitRegistry = new Map<
    string,
    { type: string; playerId: number; birthGameloop: number }
  >();
  const unitBirths: UnitBirth[] = [];
  const unitDeaths: UnitDeath[] = [];

  // Track units produced per player per type
  const unitsProducedByPlayerAndType = new Map<number, Map<string, number>>();
  const unitsLostByPlayer = new Map<number, number>();

  for (const event of trackerEvents) {
    const eventType = event._event;

    if (
      eventType === "NNet.Replay.Tracker.SUnitBornEvent" ||
      eventType === "NNet.Replay.Tracker.SUnitInitEvent"
    ) {
      const unitTag = makeUnitTag(event.m_unitTagIndex, event.m_unitTagRecycle);
      // Unit type name may be a Uint8Array, so decode it
      const unitType = typeof event.m_unitTypeName === 'string'
        ? event.m_unitTypeName
        : decodeString(event.m_unitTypeName);
      const playerId = event.m_controlPlayerId;

      unitRegistry.set(unitTag, {
        type: unitType,
        playerId,
        birthGameloop: event._gameloop,
      });

      // Track units produced (only for real players, not neutral)
      if (playerId > 0 && !shouldExcludeFromCombatStats(unitType)) {
        if (!unitsProducedByPlayerAndType.has(playerId)) {
          unitsProducedByPlayerAndType.set(playerId, new Map());
        }
        const playerUnits = unitsProducedByPlayerAndType.get(playerId)!;
        playerUnits.set(unitType, (playerUnits.get(unitType) || 0) + 1);
      }

      unitBirths.push({
        unitTag,
        unitTagIndex: event.m_unitTagIndex,
        unitTagRecycle: event.m_unitTagRecycle,
        unitType,
        playerId,
        gameloop: event._gameloop,
        x: event.m_x,
        y: event.m_y,
      });
    } else if (eventType === "NNet.Replay.Tracker.SUnitDiedEvent") {
      const unitTag = makeUnitTag(event.m_unitTagIndex, event.m_unitTagRecycle);
      const killerUnitTag =
        event.m_killerUnitTagIndex != null && event.m_killerUnitTagRecycle != null
          ? makeUnitTag(event.m_killerUnitTagIndex, event.m_killerUnitTagRecycle)
          : null;

      // Track units lost
      const deadUnit = unitRegistry.get(unitTag);
      if (deadUnit && deadUnit.playerId > 0 && !shouldExcludeFromCombatStats(deadUnit.type)) {
        unitsLostByPlayer.set(
          deadUnit.playerId,
          (unitsLostByPlayer.get(deadUnit.playerId) || 0) + 1
        );
      }

      unitDeaths.push({
        unitTag,
        unitTagIndex: event.m_unitTagIndex,
        unitTagRecycle: event.m_unitTagRecycle,
        killerPlayerId: event.m_killerPlayerId ?? null,
        killerUnitTag,
        killerUnitTagIndex: event.m_killerUnitTagIndex ?? null,
        killerUnitTagRecycle: event.m_killerUnitTagRecycle ?? null,
        gameloop: event._gameloop,
        x: event.m_x,
        y: event.m_y,
      });
    } else if (eventType === "NNet.Replay.Tracker.SUnitTypeChangeEvent") {
      // Handle unit morphs (e.g., Siege Tank -> Siege Tank Sieged)
      const unitTag = makeUnitTag(event.m_unitTagIndex, event.m_unitTagRecycle);
      const existingUnit = unitRegistry.get(unitTag);
      if (existingUnit) {
        const newType = typeof event.m_unitTypeName === 'string'
          ? event.m_unitTypeName
          : decodeString(event.m_unitTypeName);
        unitRegistry.set(unitTag, {
          ...existingUnit,
          type: newType,
        });
      }
    }
  }

  // Process deaths to create kill records
  const kills: Kill[] = [];
  const unitCombatStats = new Map<string, UnitCombatStats>();

  for (const death of unitDeaths) {
    const victimInfo = unitRegistry.get(death.unitTag);
    if (!victimInfo) continue;

    // Skip neutral/resource units
    if (shouldExcludeFromCombatStats(victimInfo.type)) continue;

    // Skip if no killer
    if (!death.killerUnitTag) continue;

    const killerInfo = unitRegistry.get(death.killerUnitTag);
    if (!killerInfo) continue;

    // Skip friendly fire and neutral killers
    if (killerInfo.playerId === victimInfo.playerId) continue;
    if (killerInfo.playerId === 0) continue;

    // Calculate damage as victim's max HP
    const damageDealt = getUnitMaxHp(victimInfo.type);

    const kill: Kill = {
      killerUnitTag: death.killerUnitTag,
      killerUnitType: killerInfo.type,
      killerPlayerId: killerInfo.playerId,
      victimUnitTag: death.unitTag,
      victimUnitType: victimInfo.type,
      victimPlayerId: victimInfo.playerId,
      damageDealt,
      gameloop: death.gameloop,
    };

    kills.push(kill);

    // Update combat stats for the killer unit
    if (!unitCombatStats.has(death.killerUnitTag)) {
      unitCombatStats.set(death.killerUnitTag, {
        unitTag: death.killerUnitTag,
        unitType: killerInfo.type,
        playerId: killerInfo.playerId,
        kills: new Map(),
        totalKills: 0,
        damageDealt: 0,
      });
    }

    const stats = unitCombatStats.get(death.killerUnitTag)!;
    stats.kills.set(
      victimInfo.type,
      (stats.kills.get(victimInfo.type) || 0) + 1
    );
    stats.totalKills++;
    stats.damageDealt += damageDealt;
  }

  // Aggregate stats by player
  const playerStats = new Map<number, PlayerStats>();

  for (const player of players) {
    const stats: PlayerStats = {
      playerId: player.playerId,
      playerName: player.name,
      race: player.race,
      teamId: player.teamId,
      result: player.result,
      unitsByType: new Map(),
      totalKills: 0,
      totalDamageDealt: 0,
      totalUnitsProduced: 0,
      totalUnitsLost: unitsLostByPlayer.get(player.playerId) || 0,
    };

    // Count total units produced
    const producedByType = unitsProducedByPlayerAndType.get(player.playerId);
    if (producedByType) {
      for (const count of producedByType.values()) {
        stats.totalUnitsProduced += count;
      }
    }

    playerStats.set(player.playerId, stats);
  }

  // Populate unit type stats from combat stats
  for (const [unitTag, combatStats] of unitCombatStats) {
    const playerStat = playerStats.get(combatStats.playerId);
    if (!playerStat) continue;

    // Get or create unit type stats
    if (!playerStat.unitsByType.has(combatStats.unitType)) {
      const producedByType = unitsProducedByPlayerAndType.get(combatStats.playerId);
      const totalProduced = producedByType?.get(combatStats.unitType) || 0;

      playerStat.unitsByType.set(combatStats.unitType, {
        unitType: combatStats.unitType,
        count: 0, // Will increment as we find units with kills
        totalUnitsProduced: totalProduced,
        kills: new Map(),
        totalKills: 0,
        damageDealt: 0,
      });
    }

    const typeStats = playerStat.unitsByType.get(combatStats.unitType)!;
    typeStats.count++; // This unit got at least one kill
    typeStats.totalKills += combatStats.totalKills;
    typeStats.damageDealt += combatStats.damageDealt;

    // Merge kill counts by victim type
    for (const [victimType, count] of combatStats.kills) {
      typeStats.kills.set(
        victimType,
        (typeStats.kills.get(victimType) || 0) + count
      );
    }

    // Update player totals
    playerStat.totalKills += combatStats.totalKills;
    playerStat.totalDamageDealt += combatStats.damageDealt;
  }

  // Aggregate stats by team
  const teamStats = new Map<number, TeamStats>();

  for (const player of players) {
    if (!teamStats.has(player.teamId)) {
      teamStats.set(player.teamId, {
        teamId: player.teamId,
        players: [],
        totalKills: 0,
        totalDamageDealt: 0,
      });
    }

    const team = teamStats.get(player.teamId)!;
    team.players.push(player);

    const pStats = playerStats.get(player.playerId);
    if (pStats) {
      team.totalKills += pStats.totalKills;
      team.totalDamageDealt += pStats.totalDamageDealt;
    }
  }

  // Get game duration from last event
  const lastEvent = trackerEvents[trackerEvents.length - 1];
  const durationGameloops = lastEvent?._gameloop || 0;
  const durationSeconds = Math.floor(durationGameloops / 22.4); // 22.4 gameloops per second at Faster speed

  return {
    mapName: decodeString(details.m_title),
    durationGameloops,
    durationSeconds,
    players,
    playerStats,
    teamStats,
    kills,
    unitCombatStats,
  };
}
