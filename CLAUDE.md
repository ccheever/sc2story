# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SC2Story is a StarCraft 2 replay viewer and AI-enhanced analysis platform built with Expo (React Native/Web) and React Three Fiber for 3D visualization. The app has two main features: a 3D replay viewer and an AI-powered match report generator.

## Commands

```bash
# Development
bun install        # Install dependencies
bun start          # Start Expo dev server (alias: expo start)
bun run web        # Start for web only
bun run ios        # Start for iOS
bun run android    # Start for Android

# Code quality
bun run lint       # Run ESLint
bun run test       # Run Jest tests
```

## Architecture

### Directory Structure

- `app/` - Expo Router screens (file-based routing)
- `components/viewer/` - THREE.js 3D viewer components
- `lib/game-state/` - Game state management and types

### Key Architectural Patterns

**State Management**: Uses Zustand (`lib/game-state/store.ts`) for global game state including:
- Replay metadata (map, duration, players)
- Units and their positions/health
- Playback state (current time, playing/paused, speed)
- Selection state (selected/hovered unit)

**3D Rendering**: React Three Fiber with platform-specific loading:
- `ReplayCanvas` is dynamically imported only on web (`Platform.OS === 'web'`)
- Units rendered as geometric primitives (box, sphere, cylinder) based on type
- Visual config in `lib/game-state/constants.ts` defines size/shape per unit type

**Unit Lifecycle**: Units have `birthTime` and `deathTime` properties. The `UnitManager` filters visible units based on current game time.

### Data Flow

1. Replay data loaded via `useGameStore().loadReplay()`
2. `currentTime` updates drive re-renders of visible units
3. `UnitManager` filters units alive at current time
4. Individual `Unit` components render with player colors and health bars

### Type System

Core types in `lib/game-state/types.ts`:
- `UnitData` - Position, health, shields, owner, combat stats
- `PlayerData` - Name, race, team, resources, kill/death stats
- `GameEvent` - Timestamped events (unit_born, unit_died, ability_used, etc.)
- `BattleData` - Aggregated fight information with casualties
- `EconomySnapshot` - Periodic snapshots of resources/supply/army value

## Platform Notes

- THREE.js viewer only works on web; native platforms show a placeholder
- Uses `@/*` path alias for imports (configured in tsconfig.json)
- Expo Router with typed routes enabled (`experiments.typedRoutes: true`)
