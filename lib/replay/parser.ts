/**
 * SC2 Replay Parser - TypeScript interface for parsing .SC2Replay files
 *
 * This module calls a Python script that uses sc2reader to parse replays.
 * For web use, replays need to be processed server-side.
 */

import type { GameState, PlayerData, UnitData, GameEvent, BattleData, EconomySnapshot } from '../game-state/types';

// Types for raw parsed data from Python
interface RawParsedReplay {
  metadata: {
    map_name: string;
    duration_seconds: number;
    duration_frames: number;
    date: string | null;
    game_type: string;
    category: string;
    is_ladder: boolean;
    release: string;
    build: number;
    game_speed: string;
    real_type: string;
  };
  players: RawPlayer[];
  teams: RawTeam[];
  units: RawUnit[];
  events: RawEvent[];
  economy_snapshots: RawEconomySnapshot[];
  battles: RawBattle[];
}

interface RawPlayer {
  id: number;
  name: string;
  race: string;
  actual_race: string;
  team: number;
  result: string;
  color: { r: number; g: number; b: number };
  apm: number;
  url: string | null;
  is_human: boolean;
  handicap: number;
  stats?: {
    minerals_collected: number;
    gas_collected: number;
    minerals_lost: number;
    gas_lost: number;
    minerals_killed: number;
    gas_killed: number;
  };
}

interface RawTeam {
  number: number;
  result: string;
  players: number[];
}

interface RawUnit {
  id: number;
  type: string;
  owner: number;
  race: string | null;
  birth_frame: number;
  birth_time: number;
  death_frame: number | null;
  death_time: number | null;
  start_x: number;
  start_y: number;
  end_x?: number;
  end_y?: number;
  max_health: number;
  max_shields: number;
  killed_by?: number;
  position_samples?: Array<{ time: number; x: number; y: number }>;
}

interface RawEvent {
  name: string;
  frame: number;
  second: number;
  player_id?: number;
  unit_type?: string;
  unit_id?: number;
  x?: number;
  y?: number;
  killer_id?: number;
  upgrade?: string;
  minerals?: number;
  gas?: number;
  workers?: number;
  supply?: number;
  supply_cap?: number;
  army_value_minerals?: number;
  army_value_gas?: number;
}

interface RawEconomySnapshot {
  minute: number;
  frame: number;
  time_seconds: number;
  players: Array<{
    player_id: number;
    minerals: number;
    gas: number;
    minerals_income: number;
    gas_income: number;
    workers: number;
    supply: number;
    supply_cap: number;
    army_minerals: number;
    army_gas: number;
  }>;
}

interface RawBattle {
  id: number;
  start_time: number;
  end_time: number;
  center_x: number;
  center_y: number;
  deaths: number;
  casualties_by_player: Record<string, string[]>;
}

/**
 * Parse a replay file using the Python parser.
 * This requires Python with sc2reader to be installed.
 */
export async function parseReplayFile(filePath: string): Promise<GameState> {
  const { spawn } = await import('child_process');

  return new Promise((resolve, reject) => {
    const pythonPath = `${process.cwd()}/.venv/bin/python`;
    const scriptPath = `${process.cwd()}/scripts/parse_replay.py`;

    const proc = spawn(pythonPath, [scriptPath, filePath]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Parser failed: ${stderr}`));
        return;
      }

      try {
        const raw: RawParsedReplay = JSON.parse(stdout);
        const gameState = transformToGameState(raw);
        resolve(gameState);
      } catch (e) {
        reject(new Error(`Failed to parse output: ${e}`));
      }
    });
  });
}

/**
 * Parse replay from raw bytes (for web upload).
 * Writes to temp file, parses, then cleans up.
 */
export async function parseReplayBytes(bytes: ArrayBuffer, filename: string): Promise<GameState> {
  const { writeFile, unlink } = await import('fs/promises');
  const { tmpdir } = await import('os');
  const path = await import('path');

  const tempPath = path.join(tmpdir(), `sc2story_${Date.now()}_${filename}`);

  try {
    await writeFile(tempPath, Buffer.from(bytes));
    const result = await parseReplayFile(tempPath);
    return result;
  } finally {
    try {
      await unlink(tempPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Transform raw parsed data to our GameState format.
 */
function transformToGameState(raw: RawParsedReplay): GameState {
  // Convert players
  const players: PlayerData[] = raw.players.map((p) => ({
    id: p.id,
    name: p.name,
    race: p.race as PlayerData['race'],
    team: p.team,
    color: rgbToHex(p.color.r, p.color.g, p.color.b),
    apm: p.apm,
    mineralsCollected: p.stats?.minerals_collected || 0,
    gasCollected: p.stats?.gas_collected || 0,
    mineralsLost: p.stats?.minerals_lost || 0,
    gasLost: p.stats?.gas_lost || 0,
    unitsKilled: 0, // Calculated from units
    unitsLost: 0,
    structuresKilled: 0,
    structuresLost: 0,
  }));

  // Convert units
  const units: UnitData[] = raw.units.map((u) => ({
    id: u.id,
    type: u.type,
    owner: u.owner,
    race: (u.race || 'Random') as UnitData['race'],
    x: u.end_x ?? u.start_x,
    y: u.end_y ?? u.start_y,
    birthTime: u.birth_time,
    deathTime: u.death_time,
    maxHealth: u.max_health,
    currentHealth: u.death_time === null ? u.max_health : 0,
    maxShields: u.max_shields || undefined,
    currentShields: u.death_time === null ? u.max_shields : 0,
    damageDealt: 0, // Would need more detailed tracking
    damageTaken: 0,
    kills: 0,
    distanceTraveled: 0,
    idleTime: 0,
    positionHistory: u.position_samples?.map((p) => ({
      x: p.x,
      y: p.y,
      time: p.time,
    })),
  }));

  // Convert events
  const events: GameEvent[] = raw.events
    .filter((e) => ['UnitBornEvent', 'UnitDiedEvent', 'UpgradeCompleteEvent'].includes(e.name))
    .map((e) => ({
      time: e.second,
      type: eventNameToType(e.name),
      data: e as unknown as Record<string, unknown>,
    }));

  // Convert battles
  const battles: BattleData[] = raw.battles.map((b) => ({
    id: b.id,
    startTime: b.start_time,
    endTime: b.end_time,
    location: { x: b.center_x, y: b.center_y },
    participants: [], // Would need unit tracking
    casualties: Object.entries(b.casualties_by_player).map(([playerId, unitTypes]) => ({
      playerId: parseInt(playerId),
      unitsLost: unitTypes.map((type) => ({
        id: 0,
        type,
        owner: parseInt(playerId),
        race: 'Random' as const,
        x: b.center_x,
        y: b.center_y,
        birthTime: 0,
        deathTime: b.end_time,
        maxHealth: 0,
        currentHealth: 0,
        damageDealt: 0,
        damageTaken: 0,
        kills: 0,
        distanceTraveled: 0,
        idleTime: 0,
      })),
      resourcesLost: { minerals: 0, gas: 0 }, // Would need calculation
    })),
  }));

  // Convert economy snapshots
  const economySnapshots: EconomySnapshot[] = raw.economy_snapshots.map((s) => ({
    time: s.time_seconds,
    players: s.players.map((p) => ({
      playerId: p.player_id,
      workers: p.workers,
      minerals: p.minerals,
      gas: p.gas,
      supply: p.supply,
      supplyMax: p.supply_cap,
      armyValue: { minerals: p.army_minerals, gas: p.army_gas },
    })),
  }));

  // Determine winner
  const winningTeam = raw.teams.find((t) => t.result === 'Win');
  const winner = winningTeam ? winningTeam.players : undefined;

  return {
    mapName: raw.metadata.map_name,
    duration: raw.metadata.duration_seconds,
    date: raw.metadata.date ? new Date(raw.metadata.date) : new Date(),
    gameVersion: raw.metadata.release,
    players,
    winner,
    currentTime: 0,
    units,
    events,
    battles,
    economySnapshots,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function eventNameToType(name: string): GameEvent['type'] {
  const mapping: Record<string, GameEvent['type']> = {
    UnitBornEvent: 'unit_born',
    UnitDiedEvent: 'unit_died',
    UnitTypeChangeEvent: 'unit_type_changed',
    UpgradeCompleteEvent: 'upgrade_completed',
  };
  return mapping[name] || 'unit_born';
}
