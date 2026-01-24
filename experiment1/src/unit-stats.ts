// Unit HP and Shield values for all SC2 units
// Source: https://liquipedia.net/starcraft2/Unit_Statistics

export interface UnitVitals {
  hp: number;
  shields: number;
  armor: number;
  isBuilding: boolean;
  isWorker: boolean;
}

// Default for unknown units
const DEFAULT_VITALS: UnitVitals = {
  hp: 50,
  shields: 0,
  armor: 0,
  isBuilding: false,
  isWorker: false,
};

// Unit stats database
const UNIT_STATS: Record<string, UnitVitals> = {
  // ==================== TERRAN ====================
  // Workers
  SCV: { hp: 45, shields: 0, armor: 0, isBuilding: false, isWorker: true },
  MULE: { hp: 60, shields: 0, armor: 0, isBuilding: false, isWorker: true },

  // Infantry
  Marine: { hp: 45, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Marauder: { hp: 125, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Reaper: { hp: 60, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Ghost: { hp: 100, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // Factory Units
  Hellion: { hp: 90, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  HellionTank: { hp: 135, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Hellbat: { hp: 135, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  WidowMine: { hp: 90, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  SiegeTank: { hp: 175, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  SiegeTankSieged: { hp: 175, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Cyclone: { hp: 120, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Thor: { hp: 400, shields: 0, armor: 2, isBuilding: false, isWorker: false },
  ThorAP: { hp: 400, shields: 0, armor: 2, isBuilding: false, isWorker: false },

  // Starport Units
  Viking: { hp: 135, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  VikingFighter: { hp: 135, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  VikingAssault: { hp: 135, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Medivac: { hp: 150, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Liberator: { hp: 180, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  LiberatorAG: { hp: 180, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Banshee: { hp: 140, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Raven: { hp: 140, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Battlecruiser: { hp: 550, shields: 0, armor: 3, isBuilding: false, isWorker: false },

  // Terran Buildings
  CommandCenter: { hp: 1500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  OrbitalCommand: { hp: 1500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  PlanetaryFortress: { hp: 1500, shields: 0, armor: 3, isBuilding: true, isWorker: false },
  SupplyDepot: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  SupplyDepotLowered: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Refinery: { hp: 500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Barracks: { hp: 1000, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  BarracksFlying: { hp: 1000, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  EngineeringBay: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Bunker: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  MissileTurret: { hp: 250, shields: 0, armor: 0, isBuilding: true, isWorker: false },
  SensorTower: { hp: 200, shields: 0, armor: 0, isBuilding: true, isWorker: false },
  Factory: { hp: 1250, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  FactoryFlying: { hp: 1250, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Armory: { hp: 750, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Starport: { hp: 1300, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  StarportFlying: { hp: 1300, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  FusionCore: { hp: 750, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  GhostAcademy: { hp: 1250, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  TechLab: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Reactor: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  BarracksTechLab: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  BarracksReactor: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  FactoryTechLab: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  FactoryReactor: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  StarportTechLab: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  StarportReactor: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  AutoTurret: { hp: 150, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  PointDefenseDrone: { hp: 50, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // ==================== PROTOSS ====================
  // Workers
  Probe: { hp: 20, shields: 20, armor: 0, isBuilding: false, isWorker: true },

  // Gateway Units
  Zealot: { hp: 100, shields: 50, armor: 1, isBuilding: false, isWorker: false },
  Stalker: { hp: 80, shields: 80, armor: 1, isBuilding: false, isWorker: false },
  Sentry: { hp: 40, shields: 40, armor: 1, isBuilding: false, isWorker: false },
  Adept: { hp: 70, shields: 70, armor: 1, isBuilding: false, isWorker: false },
  AdeptPhaseShift: { hp: 70, shields: 70, armor: 1, isBuilding: false, isWorker: false },
  HighTemplar: { hp: 40, shields: 40, armor: 0, isBuilding: false, isWorker: false },
  DarkTemplar: { hp: 40, shields: 80, armor: 1, isBuilding: false, isWorker: false },
  Archon: { hp: 10, shields: 350, armor: 0, isBuilding: false, isWorker: false },

  // Robo Units
  Observer: { hp: 40, shields: 20, armor: 0, isBuilding: false, isWorker: false },
  WarpPrism: { hp: 80, shields: 100, armor: 0, isBuilding: false, isWorker: false },
  WarpPrismPhasing: { hp: 80, shields: 100, armor: 0, isBuilding: false, isWorker: false },
  Immortal: { hp: 200, shields: 100, armor: 1, isBuilding: false, isWorker: false },
  Colossus: { hp: 200, shields: 150, armor: 1, isBuilding: false, isWorker: false },
  Disruptor: { hp: 100, shields: 100, armor: 1, isBuilding: false, isWorker: false },
  DisruptorPhased: { hp: 100, shields: 100, armor: 1, isBuilding: false, isWorker: false },

  // Stargate Units
  Phoenix: { hp: 120, shields: 60, armor: 0, isBuilding: false, isWorker: false },
  VoidRay: { hp: 150, shields: 100, armor: 0, isBuilding: false, isWorker: false },
  Oracle: { hp: 100, shields: 60, armor: 0, isBuilding: false, isWorker: false },
  Tempest: { hp: 150, shields: 125, armor: 2, isBuilding: false, isWorker: false },
  Carrier: { hp: 250, shields: 150, armor: 2, isBuilding: false, isWorker: false },
  Interceptor: { hp: 40, shields: 40, armor: 0, isBuilding: false, isWorker: false },
  Mothership: { hp: 350, shields: 350, armor: 2, isBuilding: false, isWorker: false },

  // Sentry abilities
  ForceField: { hp: 1, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // Protoss Buildings
  Nexus: { hp: 1000, shields: 1000, armor: 1, isBuilding: true, isWorker: false },
  Pylon: { hp: 200, shields: 200, armor: 1, isBuilding: true, isWorker: false },
  Assimilator: { hp: 450, shields: 450, armor: 1, isBuilding: true, isWorker: false },
  Gateway: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  WarpGate: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  Forge: { hp: 400, shields: 400, armor: 1, isBuilding: true, isWorker: false },
  CyberneticsCore: { hp: 550, shields: 550, armor: 1, isBuilding: true, isWorker: false },
  PhotonCannon: { hp: 150, shields: 150, armor: 1, isBuilding: true, isWorker: false },
  ShieldBattery: { hp: 200, shields: 200, armor: 1, isBuilding: true, isWorker: false },
  TwilightCouncil: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  Stargate: { hp: 600, shields: 600, armor: 1, isBuilding: true, isWorker: false },
  RoboticsFacility: { hp: 450, shields: 450, armor: 1, isBuilding: true, isWorker: false },
  RoboticsBay: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  TemplarArchive: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  DarkShrine: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },
  FleetBeacon: { hp: 500, shields: 500, armor: 1, isBuilding: true, isWorker: false },

  // ==================== ZERG ====================
  // Workers & Core
  Larva: { hp: 25, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  Drone: { hp: 40, shields: 0, armor: 0, isBuilding: false, isWorker: true },
  Overlord: { hp: 200, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Overseer: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  OverseerSiegeMode: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Queen: { hp: 175, shields: 0, armor: 1, isBuilding: false, isWorker: false },

  // Lair Units
  Zergling: { hp: 35, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Baneling: { hp: 30, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  BanelingCocoon: { hp: 50, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Roach: { hp: 145, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Ravager: { hp: 120, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  RavagerCocoon: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Hydralisk: { hp: 90, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Lurker: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  LurkerMP: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  LurkerMPEgg: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  LurkerBurrowed: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  LurkerMPBurrowed: { hp: 200, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Infestor: { hp: 90, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  InfestorBurrowed: { hp: 90, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  SwarmHost: { hp: 160, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  SwarmHostMP: { hp: 160, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  SwarmHostBurrowed: { hp: 160, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Locust: { hp: 50, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  LocustMP: { hp: 50, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  LocustMPFlying: { hp: 50, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // Hive Units
  Mutalisk: { hp: 120, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Corruptor: { hp: 200, shields: 0, armor: 2, isBuilding: false, isWorker: false },
  BroodLord: { hp: 225, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  BroodLordCocoon: { hp: 225, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Broodling: { hp: 30, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  Viper: { hp: 150, shields: 0, armor: 1, isBuilding: false, isWorker: false },
  Ultralisk: { hp: 500, shields: 0, armor: 2, isBuilding: false, isWorker: false },

  // Changelings
  Changeling: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  ChangelingMarine: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  ChangelingMarineShield: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  ChangelingZergling: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  ChangelingZerglingWings: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  ChangelingZealot: { hp: 5, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // Zerg Buildings
  Hatchery: { hp: 1500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Lair: { hp: 1800, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Hive: { hp: 2500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  SpawningPool: { hp: 1000, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  EvolutionChamber: { hp: 750, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Extractor: { hp: 500, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  BanelingNest: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  RoachWarren: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  SpineCrawler: { hp: 300, shields: 0, armor: 2, isBuilding: true, isWorker: false },
  SpineCrawlerUprooted: { hp: 300, shields: 0, armor: 2, isBuilding: true, isWorker: false },
  SporeCrawler: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  SporeCrawlerUprooted: { hp: 400, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  HydraliskDen: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  LurkerDen: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  LurkerDenMP: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  InfestationPit: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  Spire: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  GreaterSpire: { hp: 1000, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  NydusNetwork: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  NydusCanal: { hp: 200, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  NydusWorm: { hp: 200, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  UltraliskCavern: { hp: 850, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  CreepTumor: { hp: 50, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  CreepTumorBurrowed: { hp: 50, shields: 0, armor: 1, isBuilding: true, isWorker: false },
  CreepTumorQueen: { hp: 50, shields: 0, armor: 1, isBuilding: true, isWorker: false },

  // Eggs
  Egg: { hp: 200, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  TransportOverlordCocoon: { hp: 200, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  OverlordTransport: { hp: 200, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  OverlordCocoon: { hp: 200, shields: 0, armor: 10, isBuilding: false, isWorker: false },

  // ==================== NEUTRAL ====================
  // Resources (typically not "killed" but included for completeness)
  MineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  MineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  MineralField450: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  LabMineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  LabMineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  RichMineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  RichMineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  PurifierMineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  PurifierMineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  PurifierRichMineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  PurifierRichMineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  BattleStationMineralField: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  BattleStationMineralField750: { hp: 1800, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  VespeneGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  RichVespeneGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  ProtossVespeneGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  PurifierVespeneGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  ShakurasVespeneGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },
  SpacePlatformGeyser: { hp: 2250, shields: 0, armor: 10, isBuilding: false, isWorker: false },

  // Destructible rocks
  DestructibleRock: { hp: 400, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  DestructibleRockEx1: { hp: 400, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  UnbuildablePlatesDestructible: { hp: 400, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  DestructibleDebris6x6: { hp: 450, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  DestructibleDebrisRampDiagonalHugeULBR: { hp: 450, shields: 0, armor: 0, isBuilding: false, isWorker: false },
  DestructibleDebrisRampDiagonalHugeBLUR: { hp: 450, shields: 0, armor: 0, isBuilding: false, isWorker: false },

  // Xel'Naga Tower
  XelNagaTower: { hp: 2000, shields: 0, armor: 0, isBuilding: false, isWorker: false },
};

/**
 * Get the vitals (HP, shields) for a unit type
 */
export function getUnitVitals(unitType: string): UnitVitals {
  // Try exact match first
  if (UNIT_STATS[unitType]) {
    return UNIT_STATS[unitType];
  }

  // Try case-insensitive match
  const lowerType = unitType.toLowerCase();
  for (const [key, value] of Object.entries(UNIT_STATS)) {
    if (key.toLowerCase() === lowerType) {
      return value;
    }
  }

  // Return default for unknown units (silently)
  return DEFAULT_VITALS;
}

/**
 * Get the total effective HP (health + shields) for a unit type
 */
export function getUnitMaxHp(unitType: string): number {
  const vitals = getUnitVitals(unitType);
  return vitals.hp + vitals.shields;
}

/**
 * Check if a unit type is a building
 */
export function isBuilding(unitType: string): boolean {
  return getUnitVitals(unitType).isBuilding;
}

/**
 * Check if a unit type is a worker
 */
export function isWorker(unitType: string): boolean {
  return getUnitVitals(unitType).isWorker;
}

/**
 * Check if a unit type should be excluded from combat stats
 * (e.g., resources, map objects)
 */
export function shouldExcludeFromCombatStats(unitType: string): boolean {
  const excludePatterns = [
    /^Mineral/i,
    /^Vespene/i,
    /^Rich/i,
    /^Lab/i,
    /^Purifier.*Mineral/i,
    /^BattleStation/i,
    /^Geyser/i,
    /^XelNaga/i,
    /^Beacon/i,
    /^Destructible/i,
    /^Unbuildable/i,
  ];

  return excludePatterns.some((pattern) => pattern.test(unitType));
}
