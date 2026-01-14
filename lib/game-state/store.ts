import { create } from 'zustand';
import type { UnitData, PlayerData, GameEvent, BattleData, EconomySnapshot } from './types';

interface GameStore {
  // Metadata
  mapName: string;
  duration: number;
  isLoaded: boolean;
  isPlaying: boolean;
  playbackSpeed: number;

  // Current game time in seconds
  currentTime: number;

  // Game data
  players: PlayerData[];
  units: UnitData[];
  events: GameEvent[];
  battles: BattleData[];
  economySnapshots: EconomySnapshot[];

  // Selection state
  selectedUnitId: number | null;
  hoveredUnitId: number | null;

  // Actions
  loadReplay: (data: {
    mapName: string;
    duration: number;
    players: PlayerData[];
    units: UnitData[];
    events: GameEvent[];
    battles: BattleData[];
    economySnapshots: EconomySnapshot[];
  }) => void;
  setCurrentTime: (time: number) => void;
  play: () => void;
  pause: () => void;
  setPlaybackSpeed: (speed: number) => void;
  selectUnit: (id: number | null) => void;
  hoverUnit: (id: number | null) => void;
  reset: () => void;
}

const initialState = {
  mapName: '',
  duration: 0,
  isLoaded: false,
  isPlaying: false,
  playbackSpeed: 1,
  currentTime: 0,
  players: [],
  units: [],
  events: [],
  battles: [],
  economySnapshots: [],
  selectedUnitId: null,
  hoveredUnitId: null,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  loadReplay: (data) => {
    set({
      ...data,
      isLoaded: true,
      isPlaying: false,
      currentTime: 0,
      selectedUnitId: null,
      hoveredUnitId: null,
    });
  },

  setCurrentTime: (time) => {
    const { duration } = get();
    set({ currentTime: Math.max(0, Math.min(time, duration)) });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  selectUnit: (id) => set({ selectedUnitId: id }),
  hoverUnit: (id) => set({ hoveredUnitId: id }),

  reset: () => set(initialState),
}));

// Helper hook for getting units at current time
export function useVisibleUnits() {
  const units = useGameStore((state) => state.units);
  const currentTime = useGameStore((state) => state.currentTime);

  return units.filter(
    (unit) =>
      unit.birthTime <= currentTime &&
      (unit.deathTime === null || unit.deathTime > currentTime)
  );
}

// Helper hook for getting player by ID
export function usePlayer(playerId: number) {
  return useGameStore((state) => state.players.find((p) => p.id === playerId));
}
