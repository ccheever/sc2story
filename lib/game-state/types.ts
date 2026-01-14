// Core game state types for SC2 replay

export type Race = 'Terran' | 'Protoss' | 'Zerg' | 'Random';

export interface PlayerData {
  id: number;
  name: string;
  race: Race;
  team: number;
  color: string;
  apm: number;
  // Resource stats
  mineralsCollected: number;
  gasCollected: number;
  mineralsLost: number;
  gasLost: number;
  // Combat stats
  unitsKilled: number;
  unitsLost: number;
  structuresKilled: number;
  structuresLost: number;
}

export interface UnitData {
  id: number;
  type: string;
  owner: number; // Player ID
  race: Race;
  // Position (map coordinates)
  x: number;
  y: number;
  // Lifecycle
  birthTime: number; // Game seconds
  deathTime: number | null;
  // Stats
  maxHealth: number;
  currentHealth: number;
  maxShields?: number;
  currentShields?: number;
  maxEnergy?: number;
  currentEnergy?: number;
  // Combat tracking
  damageDealt: number;
  damageTaken: number;
  kills: number;
  // Movement tracking
  distanceTraveled: number;
  idleTime: number;
  // Position history for trails
  positionHistory?: Array<{ x: number; y: number; time: number }>;
}

export interface BuildingData extends UnitData {
  buildProgress: number; // 0-100
  rallyPoint?: { x: number; y: number };
  addon?: string;
}

export interface GameEvent {
  time: number; // Game seconds
  type: EventType;
  data: Record<string, unknown>;
}

export type EventType =
  | 'unit_born'
  | 'unit_died'
  | 'unit_type_changed'
  | 'upgrade_completed'
  | 'ability_used'
  | 'building_started'
  | 'building_completed'
  | 'resource_collected'
  | 'attack'
  | 'camera_move';

export interface BattleData {
  id: number;
  startTime: number;
  endTime: number;
  location: { x: number; y: number };
  participants: number[]; // Unit IDs
  casualties: {
    playerId: number;
    unitsLost: UnitData[];
    resourcesLost: { minerals: number; gas: number };
  }[];
  winner?: number; // Player ID
}

export interface GameState {
  // Metadata
  mapName: string;
  duration: number; // Total game length in seconds
  date: Date;
  gameVersion: string;
  // Players
  players: PlayerData[];
  winner?: number | number[]; // Player ID(s) of winner(s)
  // Current state at given timestamp
  currentTime: number;
  units: UnitData[];
  // Events and analysis
  events: GameEvent[];
  battles: BattleData[];
  // Economy snapshots at regular intervals
  economySnapshots: EconomySnapshot[];
}

export interface EconomySnapshot {
  time: number;
  players: {
    playerId: number;
    workers: number;
    minerals: number;
    gas: number;
    supply: number;
    supplyMax: number;
    armyValue: { minerals: number; gas: number };
  }[];
}

// Keyframe for efficient seeking
export interface GameKeyframe {
  time: number;
  units: UnitData[];
  players: PlayerData[];
}
