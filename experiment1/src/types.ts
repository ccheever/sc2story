// Core data types for replay analysis

export interface PlayerInfo {
  playerId: number;
  name: string;
  race: string;
  teamId: number;
  result: number; // 1 = win, 2 = loss
  color: { r: number; g: number; b: number };
}

export interface UnitBirth {
  unitTag: string; // Combined index + recycle
  unitTagIndex: number;
  unitTagRecycle: number;
  unitType: string;
  playerId: number;
  gameloop: number;
  x: number;
  y: number;
}

export interface UnitDeath {
  unitTag: string;
  unitTagIndex: number;
  unitTagRecycle: number;
  killerPlayerId: number | null;
  killerUnitTag: string | null;
  killerUnitTagIndex: number | null;
  killerUnitTagRecycle: number | null;
  gameloop: number;
  x: number;
  y: number;
}

export interface Kill {
  killerUnitTag: string;
  killerUnitType: string;
  killerPlayerId: number;
  victimUnitTag: string;
  victimUnitType: string;
  victimPlayerId: number;
  damageDealt: number; // Victim's max HP + shields
  gameloop: number;
}

export interface UnitCombatStats {
  unitTag: string;
  unitType: string;
  playerId: number;
  kills: Map<string, number>; // victimType -> count
  totalKills: number;
  damageDealt: number;
}

export interface UnitTypeStats {
  unitType: string;
  count: number; // Number of units of this type that got kills
  totalUnitsProduced: number; // Total units of this type created
  kills: Map<string, number>; // victimType -> count
  totalKills: number;
  damageDealt: number;
}

export interface PlayerStats {
  playerId: number;
  playerName: string;
  race: string;
  teamId: number;
  result: number;
  unitsByType: Map<string, UnitTypeStats>;
  totalKills: number;
  totalDamageDealt: number;
  totalUnitsProduced: number;
  totalUnitsLost: number;
}

export interface TeamStats {
  teamId: number;
  players: PlayerInfo[];
  totalKills: number;
  totalDamageDealt: number;
}

export interface ReplayAnalysis {
  mapName: string;
  durationGameloops: number;
  durationSeconds: number;
  players: PlayerInfo[];
  playerStats: Map<number, PlayerStats>;
  teamStats: Map<number, TeamStats>;
  kills: Kill[];
  unitCombatStats: Map<string, UnitCombatStats>; // unitTag -> stats
}
