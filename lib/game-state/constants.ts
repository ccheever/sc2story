// Visual constants for rendering units

export interface UnitVisual {
  geometry: 'box' | 'sphere' | 'cylinder';
  width: number;
  height: number;
  depth: number;
}

// Race colors (team colors will override these)
export const RACE_COLORS: Record<string, string> = {
  Terran: '#4488ff',
  Protoss: '#ffcc00',
  Zerg: '#aa44ff',
  Random: '#888888',
};

// Player colors (SC2 default)
export const PLAYER_COLORS = [
  '#ff0000', // Red
  '#0000ff', // Blue
  '#00ff00', // Green
  '#ffff00', // Yellow
  '#ff8800', // Orange
  '#ff00ff', // Purple
  '#00ffff', // Cyan
  '#ffffff', // White
];

// Unit visual representations
// Sizes are approximate and based on game footprint
export const UNIT_VISUALS: Record<string, UnitVisual> = {
  // Default fallback
  default: { geometry: 'box', width: 0.8, height: 0.8, depth: 0.8 },

  // ============ TERRAN UNITS ============
  // Workers & basic
  SCV: { geometry: 'box', width: 0.6, height: 0.7, depth: 0.6 },
  MULE: { geometry: 'box', width: 0.5, height: 0.5, depth: 0.5 },

  // Infantry
  Marine: { geometry: 'box', width: 0.4, height: 0.8, depth: 0.4 },
  Marauder: { geometry: 'box', width: 0.6, height: 1.0, depth: 0.6 },
  Reaper: { geometry: 'box', width: 0.4, height: 0.7, depth: 0.4 },
  Ghost: { geometry: 'box', width: 0.4, height: 0.9, depth: 0.4 },

  // Factory
  Hellion: { geometry: 'box', width: 0.8, height: 0.5, depth: 1.2 },
  Hellbat: { geometry: 'box', width: 0.8, height: 1.0, depth: 0.8 },
  SiegeTank: { geometry: 'box', width: 1.2, height: 0.8, depth: 1.5 },
  SiegeTankSieged: { geometry: 'box', width: 1.5, height: 0.6, depth: 1.5 },
  Cyclone: { geometry: 'box', width: 1.0, height: 0.8, depth: 1.2 },
  Thor: { geometry: 'box', width: 1.5, height: 2.0, depth: 1.5 },
  WidowMine: { geometry: 'sphere', width: 0.5, height: 0.5, depth: 0.5 },
  WidowMineBurrowed: { geometry: 'sphere', width: 0.4, height: 0.3, depth: 0.4 },

  // Starport
  Viking: { geometry: 'box', width: 0.8, height: 1.2, depth: 0.8 },
  VikingFighter: { geometry: 'box', width: 1.2, height: 0.4, depth: 1.0 },
  Medivac: { geometry: 'box', width: 1.2, height: 0.6, depth: 1.5 },
  Liberator: { geometry: 'box', width: 1.2, height: 0.4, depth: 1.2 },
  Raven: { geometry: 'box', width: 0.8, height: 0.4, depth: 1.0 },
  Banshee: { geometry: 'box', width: 1.0, height: 0.3, depth: 1.2 },
  Battlecruiser: { geometry: 'box', width: 2.5, height: 0.8, depth: 3.0 },

  // ============ PROTOSS UNITS ============
  // Workers
  Probe: { geometry: 'sphere', width: 0.5, height: 0.5, depth: 0.5 },

  // Gateway
  Zealot: { geometry: 'box', width: 0.5, height: 1.0, depth: 0.5 },
  Stalker: { geometry: 'box', width: 0.8, height: 1.2, depth: 0.8 },
  Sentry: { geometry: 'sphere', width: 0.6, height: 0.8, depth: 0.6 },
  Adept: { geometry: 'box', width: 0.5, height: 1.0, depth: 0.5 },
  HighTemplar: { geometry: 'box', width: 0.5, height: 1.0, depth: 0.5 },
  DarkTemplar: { geometry: 'box', width: 0.5, height: 1.0, depth: 0.5 },
  Archon: { geometry: 'sphere', width: 1.2, height: 1.2, depth: 1.2 },

  // Robotics
  Observer: { geometry: 'sphere', width: 0.3, height: 0.3, depth: 0.3 },
  WarpPrism: { geometry: 'box', width: 1.0, height: 0.6, depth: 1.2 },
  Immortal: { geometry: 'box', width: 1.0, height: 0.8, depth: 1.2 },
  Colossus: { geometry: 'cylinder', width: 1.0, height: 3.0, depth: 1.0 },
  Disruptor: { geometry: 'sphere', width: 0.8, height: 0.8, depth: 0.8 },

  // Stargate
  Phoenix: { geometry: 'box', width: 1.0, height: 0.3, depth: 1.2 },
  VoidRay: { geometry: 'box', width: 1.0, height: 0.4, depth: 1.5 },
  Oracle: { geometry: 'sphere', width: 0.8, height: 0.4, depth: 0.8 },
  Tempest: { geometry: 'box', width: 1.5, height: 0.5, depth: 2.0 },
  Carrier: { geometry: 'box', width: 2.0, height: 0.6, depth: 2.5 },
  Interceptor: { geometry: 'box', width: 0.3, height: 0.1, depth: 0.4 },
  Mothership: { geometry: 'cylinder', width: 3.0, height: 1.5, depth: 3.0 },

  // ============ ZERG UNITS ============
  // Workers & basic
  Drone: { geometry: 'sphere', width: 0.5, height: 0.4, depth: 0.5 },
  Larva: { geometry: 'sphere', width: 0.3, height: 0.2, depth: 0.3 },
  Overlord: { geometry: 'sphere', width: 1.2, height: 0.8, depth: 1.2 },
  Overseer: { geometry: 'sphere', width: 1.2, height: 0.8, depth: 1.2 },
  Queen: { geometry: 'box', width: 1.0, height: 1.2, depth: 1.0 },

  // Ground
  Zergling: { geometry: 'box', width: 0.3, height: 0.3, depth: 0.5 },
  Baneling: { geometry: 'sphere', width: 0.4, height: 0.4, depth: 0.4 },
  Roach: { geometry: 'box', width: 0.8, height: 0.6, depth: 1.0 },
  Ravager: { geometry: 'box', width: 1.0, height: 1.0, depth: 1.2 },
  Hydralisk: { geometry: 'box', width: 0.6, height: 1.2, depth: 0.6 },
  Lurker: { geometry: 'box', width: 1.0, height: 0.4, depth: 1.5 },
  Infestor: { geometry: 'box', width: 1.0, height: 0.6, depth: 1.2 },
  SwarmHost: { geometry: 'box', width: 1.2, height: 0.8, depth: 1.5 },
  Ultralisk: { geometry: 'box', width: 2.0, height: 2.0, depth: 2.5 },

  // Air
  Mutalisk: { geometry: 'box', width: 0.8, height: 0.3, depth: 1.2 },
  Corruptor: { geometry: 'box', width: 1.0, height: 0.5, depth: 1.2 },
  BroodLord: { geometry: 'box', width: 1.5, height: 0.6, depth: 2.0 },
  Viper: { geometry: 'box', width: 0.8, height: 0.4, depth: 1.5 },

  // ============ STRUCTURES ============
  // Terran
  CommandCenter: { geometry: 'box', width: 5.0, height: 2.0, depth: 5.0 },
  OrbitalCommand: { geometry: 'box', width: 5.0, height: 2.5, depth: 5.0 },
  PlanetaryFortress: { geometry: 'box', width: 5.0, height: 2.5, depth: 5.0 },
  Barracks: { geometry: 'box', width: 3.0, height: 2.0, depth: 3.0 },
  Factory: { geometry: 'box', width: 3.0, height: 2.0, depth: 3.0 },
  Starport: { geometry: 'box', width: 3.0, height: 2.0, depth: 3.0 },
  SupplyDepot: { geometry: 'box', width: 2.0, height: 1.0, depth: 2.0 },
  Refinery: { geometry: 'cylinder', width: 2.0, height: 2.0, depth: 2.0 },
  Bunker: { geometry: 'box', width: 2.0, height: 1.5, depth: 2.0 },

  // Protoss
  Nexus: { geometry: 'box', width: 5.0, height: 2.5, depth: 5.0 },
  Gateway: { geometry: 'box', width: 3.0, height: 3.0, depth: 3.0 },
  WarpGate: { geometry: 'box', width: 3.0, height: 3.0, depth: 3.0 },
  CyberneticsCore: { geometry: 'box', width: 3.0, height: 2.5, depth: 3.0 },
  RoboticsFacility: { geometry: 'box', width: 3.0, height: 2.0, depth: 3.0 },
  Stargate: { geometry: 'box', width: 3.0, height: 2.5, depth: 3.0 },
  Pylon: { geometry: 'cylinder', width: 1.5, height: 3.0, depth: 1.5 },
  Assimilator: { geometry: 'cylinder', width: 2.0, height: 2.0, depth: 2.0 },
  PhotonCannon: { geometry: 'cylinder', width: 1.0, height: 2.0, depth: 1.0 },

  // Zerg
  Hatchery: { geometry: 'box', width: 5.0, height: 1.5, depth: 5.0 },
  Lair: { geometry: 'box', width: 5.0, height: 2.0, depth: 5.0 },
  Hive: { geometry: 'box', width: 5.0, height: 2.5, depth: 5.0 },
  SpawningPool: { geometry: 'box', width: 3.0, height: 1.0, depth: 3.0 },
  RoachWarren: { geometry: 'box', width: 3.0, height: 1.0, depth: 3.0 },
  HydraliskDen: { geometry: 'box', width: 3.0, height: 1.5, depth: 3.0 },
  Spire: { geometry: 'cylinder', width: 2.0, height: 4.0, depth: 2.0 },
  Extractor: { geometry: 'cylinder', width: 2.0, height: 1.5, depth: 2.0 },
  SpineCrawler: { geometry: 'cylinder', width: 1.0, height: 2.5, depth: 1.0 },
  SporeCrawler: { geometry: 'cylinder', width: 1.0, height: 2.5, depth: 1.0 },
};

// Get unit config for rendering, with fallback to default
export function getUnitConfig(unitType: string): { size: number; height: number } {
  const visual = UNIT_VISUALS[unitType] || UNIT_VISUALS.default;
  return {
    size: visual.width,
    height: visual.height,
  };
}
