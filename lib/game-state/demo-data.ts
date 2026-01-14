import type { UnitData, PlayerData, EconomySnapshot } from './types';

// Demo data for testing the viewer without a replay file

export const DEMO_PLAYERS: PlayerData[] = [
  {
    id: 1,
    name: 'Maverick',
    race: 'Protoss',
    team: 1,
    color: '#ffcc00',
    apm: 260,
    mineralsCollected: 45000,
    gasCollected: 18000,
    mineralsLost: 12000,
    gasLost: 5000,
    unitsKilled: 145,
    unitsLost: 98,
    structuresKilled: 12,
    structuresLost: 4,
  },
  {
    id: 2,
    name: 'voljin',
    race: 'Terran',
    team: 1,
    color: '#4488ff',
    apm: 372,
    mineralsCollected: 52000,
    gasCollected: 15000,
    mineralsLost: 18000,
    gasLost: 6000,
    unitsKilled: 167,
    unitsLost: 134,
    structuresKilled: 8,
    structuresLost: 6,
  },
  {
    id: 3,
    name: 'Drakke',
    race: 'Zerg',
    team: 2,
    color: '#aa44ff',
    apm: 352,
    mineralsCollected: 48000,
    gasCollected: 14000,
    mineralsLost: 22000,
    gasLost: 7000,
    unitsKilled: 134,
    unitsLost: 189,
    structuresKilled: 6,
    structuresLost: 3,
  },
  {
    id: 4,
    name: 'jash',
    race: 'Terran',
    team: 2,
    color: '#ff4444',
    apm: 156,
    mineralsCollected: 38000,
    gasCollected: 12000,
    mineralsLost: 14000,
    gasLost: 4500,
    unitsKilled: 112,
    unitsLost: 87,
    structuresKilled: 5,
    structuresLost: 5,
  },
];

// Generate demo units with some variety
export function generateDemoUnits(): UnitData[] {
  const units: UnitData[] = [];
  let id = 1;

  // Player 1 (Protoss) - bottom left
  const p1BaseX = -30;
  const p1BaseY = -30;

  // Nexus
  units.push(createUnit(id++, 'Nexus', 1, 'Protoss', p1BaseX, p1BaseY, 0, 2500, 2500, 0, 0));

  // Probes
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const dist = 5 + Math.random() * 3;
    units.push(createUnit(
      id++, 'Probe', 1, 'Protoss',
      p1BaseX + Math.cos(angle) * dist,
      p1BaseY + Math.sin(angle) * dist,
      0, 20, 20, 20, 20
    ));
  }

  // Zealots
  for (let i = 0; i < 8; i++) {
    units.push(createUnit(
      id++, 'Zealot', 1, 'Protoss',
      p1BaseX + 15 + Math.random() * 5,
      p1BaseY + Math.random() * 10 - 5,
      60, 100, 100, 50, 50
    ));
  }

  // Stalkers
  for (let i = 0; i < 6; i++) {
    units.push(createUnit(
      id++, 'Stalker', 1, 'Protoss',
      p1BaseX + 18 + Math.random() * 5,
      p1BaseY + Math.random() * 10 - 5,
      90, 80, 80, 80, 80
    ));
  }

  // Immortals
  for (let i = 0; i < 3; i++) {
    units.push(createUnit(
      id++, 'Immortal', 1, 'Protoss',
      p1BaseX + 20 + Math.random() * 3,
      p1BaseY + Math.random() * 6 - 3,
      180, 200, 200, 100, 100
    ));
  }

  // Player 2 (Terran) - bottom right
  const p2BaseX = 30;
  const p2BaseY = -30;

  // Command Center
  units.push(createUnit(id++, 'OrbitalCommand', 2, 'Terran', p2BaseX, p2BaseY, 0, 1500, 1500));

  // SCVs
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    const dist = 5 + Math.random() * 3;
    units.push(createUnit(
      id++, 'SCV', 2, 'Terran',
      p2BaseX + Math.cos(angle) * dist,
      p2BaseY + Math.sin(angle) * dist,
      0, 45, 45
    ));
  }

  // Marines
  for (let i = 0; i < 16; i++) {
    units.push(createUnit(
      id++, 'Marine', 2, 'Terran',
      p2BaseX - 15 + Math.random() * 5,
      p2BaseY + Math.random() * 10 - 5,
      30, 45, 45
    ));
  }

  // Marauders
  for (let i = 0; i < 8; i++) {
    units.push(createUnit(
      id++, 'Marauder', 2, 'Terran',
      p2BaseX - 18 + Math.random() * 5,
      p2BaseY + Math.random() * 10 - 5,
      60, 125, 125
    ));
  }

  // Medivacs
  for (let i = 0; i < 4; i++) {
    units.push(createUnit(
      id++, 'Medivac', 2, 'Terran',
      p2BaseX - 12 + i * 2,
      p2BaseY - 8,
      120, 150, 150
    ));
  }

  // Player 3 (Zerg) - top left
  const p3BaseX = -30;
  const p3BaseY = 30;

  // Hatchery
  units.push(createUnit(id++, 'Hatchery', 3, 'Zerg', p3BaseX, p3BaseY, 0, 1500, 1500));

  // Drones
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 5 + Math.random() * 3;
    units.push(createUnit(
      id++, 'Drone', 3, 'Zerg',
      p3BaseX + Math.cos(angle) * dist,
      p3BaseY + Math.sin(angle) * dist,
      0, 40, 40
    ));
  }

  // Queens
  for (let i = 0; i < 3; i++) {
    units.push(createUnit(
      id++, 'Queen', 3, 'Zerg',
      p3BaseX + 6 + i * 2,
      p3BaseY,
      30, 175, 175
    ));
  }

  // Roaches
  for (let i = 0; i < 20; i++) {
    units.push(createUnit(
      id++, 'Roach', 3, 'Zerg',
      p3BaseX + 15 + Math.random() * 8,
      p3BaseY + Math.random() * 12 - 6,
      60, 145, Math.floor(80 + Math.random() * 65)
    ));
  }

  // Hydralisks
  for (let i = 0; i < 12; i++) {
    units.push(createUnit(
      id++, 'Hydralisk', 3, 'Zerg',
      p3BaseX + 20 + Math.random() * 6,
      p3BaseY + Math.random() * 10 - 5,
      120, 90, 90
    ));
  }

  // Player 4 (Terran) - top right
  const p4BaseX = 30;
  const p4BaseY = 30;

  // Command Center
  units.push(createUnit(id++, 'CommandCenter', 4, 'Terran', p4BaseX, p4BaseY, 0, 1500, 1500));

  // SCVs
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dist = 5 + Math.random() * 3;
    units.push(createUnit(
      id++, 'SCV', 4, 'Terran',
      p4BaseX + Math.cos(angle) * dist,
      p4BaseY + Math.sin(angle) * dist,
      0, 45, 45
    ));
  }

  // Siege Tanks
  for (let i = 0; i < 6; i++) {
    units.push(createUnit(
      id++, 'SiegeTankSieged', 4, 'Terran',
      p4BaseX - 15 + i * 3,
      p4BaseY - 10,
      90, 175, 175
    ));
  }

  // Cyclones
  for (let i = 0; i < 8; i++) {
    units.push(createUnit(
      id++, 'Cyclone', 4, 'Terran',
      p4BaseX - 18 + Math.random() * 6,
      p4BaseY + Math.random() * 8 - 4,
      60, 120, 120
    ));
  }

  return units;
}

function createUnit(
  id: number,
  type: string,
  owner: number,
  race: 'Terran' | 'Protoss' | 'Zerg',
  x: number,
  y: number,
  birthTime: number,
  maxHealth: number,
  currentHealth: number,
  maxShields?: number,
  currentShields?: number
): UnitData {
  return {
    id,
    type,
    owner,
    race,
    x,
    y,
    birthTime,
    deathTime: null,
    maxHealth,
    currentHealth,
    maxShields,
    currentShields,
    damageDealt: Math.floor(Math.random() * 2000),
    damageTaken: Math.floor(Math.random() * 500),
    kills: Math.floor(Math.random() * 10),
    distanceTraveled: Math.floor(Math.random() * 100),
    idleTime: Math.floor(Math.random() * 30),
  };
}

export const DEMO_ECONOMY_SNAPSHOTS: EconomySnapshot[] = [
  {
    time: 0,
    players: [
      { playerId: 1, workers: 12, minerals: 50, gas: 0, supply: 12, supplyMax: 15, armyValue: { minerals: 0, gas: 0 } },
      { playerId: 2, workers: 12, minerals: 50, gas: 0, supply: 12, supplyMax: 15, armyValue: { minerals: 0, gas: 0 } },
      { playerId: 3, workers: 12, minerals: 50, gas: 0, supply: 12, supplyMax: 14, armyValue: { minerals: 0, gas: 0 } },
      { playerId: 4, workers: 12, minerals: 50, gas: 0, supply: 12, supplyMax: 15, armyValue: { minerals: 0, gas: 0 } },
    ],
  },
  {
    time: 300,
    players: [
      { playerId: 1, workers: 42, minerals: 800, gas: 400, supply: 60, supplyMax: 77, armyValue: { minerals: 1500, gas: 800 } },
      { playerId: 2, workers: 45, minerals: 650, gas: 350, supply: 72, supplyMax: 85, armyValue: { minerals: 2200, gas: 400 } },
      { playerId: 3, workers: 52, minerals: 1200, gas: 200, supply: 85, supplyMax: 100, armyValue: { minerals: 3000, gas: 500 } },
      { playerId: 4, workers: 38, minerals: 500, gas: 300, supply: 58, supplyMax: 70, armyValue: { minerals: 1800, gas: 600 } },
    ],
  },
];
