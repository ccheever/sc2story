// Table formatting for replay analysis output

import Table from "cli-table3";
import type {
  ReplayAnalysis,
  PlayerStats,
  UnitTypeStats,
  UnitCombatStats,
} from "./types";

/**
 * Format a number with thousands separators
 */
function formatNumber(n: number): string {
  return n.toLocaleString();
}

/**
 * Format game duration as mm:ss
 */
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Format kills map as a readable string with full detail
 */
function formatKillsDetailed(kills: Map<string, number>): string {
  if (kills.size === 0) return "-";

  const sorted = [...kills.entries()].sort((a, b) => b[1] - a[1]);
  const parts = sorted.map(([type, count]) => `${count} ${type}`);
  return parts.join(", ");
}

/**
 * Format kills map as a condensed string
 */
function formatKillsCondensed(kills: Map<string, number>, maxLength = 50): string {
  if (kills.size === 0) return "-";

  const sorted = [...kills.entries()].sort((a, b) => b[1] - a[1]);
  const parts: string[] = [];

  for (const [type, count] of sorted) {
    parts.push(`${count} ${type}`);
  }

  let result = parts.join(", ");
  if (result.length > maxLength) {
    // Truncate but show how many more types
    let truncated = "";
    let shown = 0;
    for (const part of parts) {
      if (truncated.length + part.length + 2 > maxLength - 10) {
        break;
      }
      truncated += (shown > 0 ? ", " : "") + part;
      shown++;
    }
    const remaining = parts.length - shown;
    if (remaining > 0) {
      truncated += ` (+${remaining} more)`;
    }
    result = truncated;
  }

  return result;
}

/**
 * Print game summary header
 */
export function printGameSummary(analysis: ReplayAnalysis): void {
  console.log("\n" + "=".repeat(80));
  console.log(`MAP: ${analysis.mapName}`);
  console.log(`DURATION: ${formatDuration(analysis.durationSeconds)}`);
  console.log("=".repeat(80));

  // Print players by team
  const teamIds = [...analysis.teamStats.keys()].sort();
  for (const teamId of teamIds) {
    const team = analysis.teamStats.get(teamId)!;
    const playerStrs = team.players.map((p) => {
      const result = p.result === 1 ? " [Winner]" : "";
      return `${p.name} (${p.race})${result}`;
    });
    console.log(`Team ${teamId + 1}: ${playerStrs.join(" & ")}`);
  }
  console.log("=".repeat(80));
}

/**
 * Print individual unit stats for each player (most granular)
 */
export function printIndividualUnitStats(analysis: ReplayAnalysis): void {
  console.log("\n" + "=".repeat(80));
  console.log("INDIVIDUAL UNIT STATISTICS");
  console.log("Each unit that scored at least one kill");
  console.log("=".repeat(80));

  // Sort players by team, then by damage
  const sortedPlayerIds = [...analysis.playerStats.keys()].sort((a, b) => {
    const pA = analysis.playerStats.get(a)!;
    const pB = analysis.playerStats.get(b)!;
    if (pA.teamId !== pB.teamId) return pA.teamId - pB.teamId;
    return pB.totalDamageDealt - pA.totalDamageDealt;
  });

  for (const playerId of sortedPlayerIds) {
    const playerStat = analysis.playerStats.get(playerId)!;
    const player = analysis.players.find((p) => p.playerId === playerId);
    if (!player) continue;

    // Get all units for this player that got kills
    const playerUnits = [...analysis.unitCombatStats.values()].filter(
      (u) => u.playerId === playerId && u.totalKills > 0
    );

    console.log(`\n${"─".repeat(80)}`);
    console.log(`PLAYER: ${player.name} (${player.race}) - Team ${player.teamId + 1}`);
    console.log(`${"─".repeat(80)}`);

    if (playerUnits.length === 0) {
      console.log("  No units scored kills.\n");
      continue;
    }

    // Sort by damage dealt descending
    playerUnits.sort((a, b) => b.damageDealt - a.damageDealt);

    // Group units by type for better organization
    const unitsByType = new Map<string, UnitCombatStats[]>();
    for (const unit of playerUnits) {
      if (!unitsByType.has(unit.unitType)) {
        unitsByType.set(unit.unitType, []);
      }
      unitsByType.get(unit.unitType)!.push(unit);
    }

    // Sort unit types by total damage
    const sortedTypes = [...unitsByType.entries()].sort((a, b) => {
      const damageA = a[1].reduce((sum, u) => sum + u.damageDealt, 0);
      const damageB = b[1].reduce((sum, u) => sum + u.damageDealt, 0);
      return damageB - damageA;
    });

    for (const [unitType, units] of sortedTypes) {
      const typeTotalKills = units.reduce((sum, u) => sum + u.totalKills, 0);
      const typeTotalDamage = units.reduce((sum, u) => sum + u.damageDealt, 0);

      console.log(`\n  ${unitType} (${units.length} units with kills, ${typeTotalKills} total kills, ${formatNumber(typeTotalDamage)} damage)`);

      const table = new Table({
        head: ["#", "Unit Tag", "Kills", "Damage", "Killed Units"],
        colWidths: [4, 12, 7, 10, 45],
        style: { head: ["cyan"] },
      });

      // Sort units of this type by damage
      units.sort((a, b) => b.damageDealt - a.damageDealt);

      units.forEach((unit, idx) => {
        table.push([
          (idx + 1).toString(),
          unit.unitTag,
          unit.totalKills.toString(),
          formatNumber(unit.damageDealt),
          formatKillsDetailed(unit.kills),
        ]);
      });

      console.log(table.toString());
    }
  }
}

/**
 * Print unit type rollup for each player
 */
export function printUnitTypeRollup(analysis: ReplayAnalysis): void {
  console.log("\n" + "=".repeat(80));
  console.log("UNIT TYPE STATISTICS (Rollup by Unit Type per Player)");
  console.log("=".repeat(80));

  // Sort players by team, then by damage
  const sortedPlayerIds = [...analysis.playerStats.keys()].sort((a, b) => {
    const pA = analysis.playerStats.get(a)!;
    const pB = analysis.playerStats.get(b)!;
    if (pA.teamId !== pB.teamId) return pA.teamId - pB.teamId;
    return pB.totalDamageDealt - pA.totalDamageDealt;
  });

  for (const playerId of sortedPlayerIds) {
    const playerStat = analysis.playerStats.get(playerId)!;
    const player = analysis.players.find((p) => p.playerId === playerId);
    if (!player) continue;

    console.log(`\n${"─".repeat(80)}`);
    console.log(`PLAYER: ${player.name} (${player.race}) - Team ${player.teamId + 1}`);
    console.log(`Total: ${formatNumber(playerStat.totalKills)} kills, ${formatNumber(playerStat.totalDamageDealt)} damage`);
    console.log(`${"─".repeat(80)}`);

    if (playerStat.unitsByType.size === 0) {
      console.log("  No combat units.\n");
      continue;
    }

    const table = new Table({
      head: ["Unit Type", "Units w/Kills", "Total Made", "Kills", "Damage", "Killed Units"],
      colWidths: [16, 13, 12, 7, 12, 20],
      style: { head: ["cyan"] },
    });

    // Sort by damage dealt
    const types = [...playerStat.unitsByType.values()].sort(
      (a, b) => b.damageDealt - a.damageDealt
    );

    for (const typeStats of types) {
      table.push([
        typeStats.unitType,
        typeStats.count.toString(),
        typeStats.totalUnitsProduced.toString(),
        typeStats.totalKills.toString(),
        formatNumber(typeStats.damageDealt),
        formatKillsCondensed(typeStats.kills, 18),
      ]);
    }

    console.log(table.toString());

    // Print detailed kill breakdown below the table
    console.log("\n  Kill breakdown by unit type:");
    for (const typeStats of types) {
      if (typeStats.kills.size > 0) {
        console.log(`    ${typeStats.unitType}: ${formatKillsDetailed(typeStats.kills)}`);
      }
    }
  }
}

/**
 * Print team rollup table
 */
export function printTeamRollup(analysis: ReplayAnalysis): void {
  console.log("\n" + "=".repeat(80));
  console.log("TEAM STATISTICS (Aggregate)");
  console.log("=".repeat(80));

  // Sort by team ID
  const sortedTeams = [...analysis.teamStats.entries()].sort(
    (a, b) => a[0] - b[0]
  );

  for (const [teamId, teamStat] of sortedTeams) {
    const result = teamStat.players.some((p) => p.result === 1) ? "WINNER" : "LOSS";
    const playerNames = teamStat.players.map((p) => `${p.name} (${p.race})`).join(" & ");

    console.log(`\n${"─".repeat(80)}`);
    console.log(`TEAM ${teamId + 1}: ${playerNames} - ${result}`);
    console.log(`${"─".repeat(80)}`);

    // Aggregate kills by unit type across all players on this team
    const teamKillsByVictimType = new Map<string, number>();
    const teamKillsByKillerType = new Map<string, { kills: number; damage: number; victims: Map<string, number> }>();

    for (const player of teamStat.players) {
      const playerStats = analysis.playerStats.get(player.playerId);
      if (!playerStats) continue;

      for (const [unitType, typeStats] of playerStats.unitsByType) {
        if (!teamKillsByKillerType.has(unitType)) {
          teamKillsByKillerType.set(unitType, { kills: 0, damage: 0, victims: new Map() });
        }
        const entry = teamKillsByKillerType.get(unitType)!;
        entry.kills += typeStats.totalKills;
        entry.damage += typeStats.damageDealt;

        for (const [victimType, count] of typeStats.kills) {
          entry.victims.set(victimType, (entry.victims.get(victimType) || 0) + count);
          teamKillsByVictimType.set(victimType, (teamKillsByVictimType.get(victimType) || 0) + count);
        }
      }
    }

    console.log(`\nTotal Kills: ${formatNumber(teamStat.totalKills)}`);
    console.log(`Total Damage Dealt: ${formatNumber(teamStat.totalDamageDealt)}`);

    // Show what this team killed
    console.log(`\nUnits Killed (by victim type):`);
    const sortedVictims = [...teamKillsByVictimType.entries()].sort((a, b) => b[1] - a[1]);
    const victimStr = sortedVictims.map(([type, count]) => `${count} ${type}`).join(", ");
    console.log(`  ${victimStr || "None"}`);

    // Show kills by killer unit type
    console.log(`\nDamage by Unit Type:`);
    const table = new Table({
      head: ["Unit Type", "Kills", "Damage", "Killed"],
      colWidths: [18, 8, 14, 38],
      style: { head: ["cyan"] },
    });

    const sortedKillers = [...teamKillsByKillerType.entries()].sort((a, b) => b[1].damage - a[1].damage);
    for (const [unitType, stats] of sortedKillers) {
      table.push([
        unitType,
        stats.kills.toString(),
        formatNumber(stats.damage),
        formatKillsCondensed(stats.victims, 36),
      ]);
    }
    console.log(table.toString());
  }
}

/**
 * Print player summary table
 */
export function printPlayerSummary(analysis: ReplayAnalysis): void {
  console.log("\n" + "=".repeat(80));
  console.log("PLAYER SUMMARY");
  console.log("=".repeat(80));

  const table = new Table({
    head: ["Player", "Race", "Team", "Result", "Units Made", "Units Lost", "Kills", "Damage Dealt"],
    colWidths: [14, 10, 6, 8, 12, 12, 8, 14],
    style: { head: ["cyan"] },
  });

  // Sort by team, then by damage
  const sortedPlayers = [...analysis.playerStats.values()].sort((a, b) => {
    if (a.teamId !== b.teamId) return a.teamId - b.teamId;
    return b.totalDamageDealt - a.totalDamageDealt;
  });

  for (const playerStat of sortedPlayers) {
    const result = playerStat.result === 1 ? "Win" : "Loss";
    table.push([
      playerStat.playerName,
      playerStat.race,
      (playerStat.teamId + 1).toString(),
      result,
      formatNumber(playerStat.totalUnitsProduced),
      formatNumber(playerStat.totalUnitsLost),
      formatNumber(playerStat.totalKills),
      formatNumber(playerStat.totalDamageDealt),
    ]);
  }

  console.log("\n" + table.toString());
}

/**
 * Print all statistics in order of granularity
 */
export function printAllStats(analysis: ReplayAnalysis): void {
  printGameSummary(analysis);
  printPlayerSummary(analysis);
  printTeamRollup(analysis);
  printUnitTypeRollup(analysis);
  printIndividualUnitStats(analysis);
}

/**
 * Print condensed summary (for quick viewing)
 */
export function printCondensedSummary(analysis: ReplayAnalysis): void {
  printGameSummary(analysis);
  printPlayerSummary(analysis);
  printTeamRollup(analysis);
}
