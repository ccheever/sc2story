# SC2 Replay Damage & Kill Analyzer - Implementation Plan

## Overview

Build a CLI tool that analyzes StarCraft 2 replays and generates detailed per-unit damage/kill statistics. We'll explore **two approaches**:

1. **Approach A: Replay File Parsing** (s2protocol) - Fast, offline, but only tracks killing blows
2. **Approach B: SC2 Client API** - Requires SC2 running, but tracks actual damage per frame

---

## Approach A: Replay File Parsing (s2protocol)

### Limitation
SC2 replay files don't contain per-hit damage events. They only record:
- `SUnitBornEvent` - when units are created
- `SUnitDiedEvent` - when units die, with `m_killerUnitTagIndex` identifying the killing unit

### Damage Attribution Strategy
Credit the killing unit with damage = victim's max HP + shields. This is an approximation that ignores:
- Partial damage from multiple attackers
- Healing received
- Shield regeneration

### Implementation
See original plan below for file structure and tables.

---

## Approach B: SC2 Client API (Accurate Damage Tracking)

### How It Works

The SC2 game client exposes a protobuf API over websocket. We can:
1. Load a replay into the running SC2 client via `RequestStartReplay`
2. Step through the game frame-by-frame
3. Observe each unit's `health` and `shield` values every frame
4. Track deltas to compute actual damage dealt
5. Use `engaged_target_tag` to attribute damage to attackers

### Architecture

```
┌─────────────────┐     WebSocket      ┌─────────────────┐
│  Our Node.js    │◄──────────────────►│  SC2 Game       │
│  Analyzer       │   (protobuf)       │  Client         │
└─────────────────┘                    └─────────────────┘
        │                                      │
        │ RequestStartReplay                   │
        │ RequestObservation                   │
        │ RequestStep                          │
        ▼                                      ▼
   Damage Stats                          Replay.SC2Replay
```

### Protocol Messages (from s2client-proto)

**Start Replay:**
```protobuf
message RequestStartReplay {
  oneof replay {
    string replay_path = 1;    // Path to .SC2Replay file
    bytes replay_data = 5;     // Or raw bytes
  }
  optional int32 observed_player_id = 2;  // Which player's perspective
  optional InterfaceOptions options = 3;   // Raw vs Feature Layer
  optional bool disable_fog = 4;           // See everything
  optional bool realtime = 7;              // false = step mode
}
```

**Observation Loop:**
```
1. Send RequestObservation
2. Receive ResponseObservation with all unit states
3. Compare unit.health to previous frame → calculate damage taken
4. Check unit.engaged_target_tag to find attackers
5. Send RequestStep to advance one game loop
6. Repeat until game ends
```

**Unit Data Available Per Frame:**
```protobuf
message Unit {
  float health = 14;
  float health_max = 15;
  float shield = 16;
  float shield_max = 36;
  uint64 engaged_target_tag = 34;  // Who this unit is attacking
  float weapon_cooldown = 30;       // Attack timing
  // ... position, orders, buffs, etc.
}
```

### Damage Attribution Algorithm

```typescript
interface UnitState {
  tag: number;
  unitType: string;
  playerId: number;
  health: number;
  shield: number;
  engagedTargetTag: number | null;
}

// Each frame:
for (const unit of currentUnits) {
  const prev = previousState.get(unit.tag);
  if (!prev) continue;

  const shieldDamage = Math.max(0, prev.shield - unit.shield);
  const healthDamage = Math.max(0, prev.health - unit.health);
  const totalDamage = shieldDamage + healthDamage;

  if (totalDamage > 0) {
    // Find units that were attacking this one
    const attackers = currentUnits.filter(u =>
      u.engagedTargetTag === unit.tag &&
      u.playerId !== unit.playerId
    );

    // Distribute damage credit (or credit all, or proportionally)
    for (const attacker of attackers) {
      damageDealt.get(attacker.tag).add(totalDamage / attackers.length);
    }
  }
}
```

### JavaScript Implementation with @node-sc2/proto

```typescript
import { createClient } from '@node-sc2/proto';

async function analyzeReplay(replayPath: string) {
  const client = createClient();
  await client.connect({ host: '127.0.0.1', port: 5000 });

  // Start replay in step mode
  await client.startReplay({
    replayPath,
    observedPlayerId: 0,  // Observe all
    disableFog: true,
    realtime: false,      // Step mode for accuracy
    options: { raw: true }
  });

  const damageTracker = new Map<number, DamageStats>();
  let previousUnits = new Map<number, UnitState>();

  while (true) {
    const obs = await client.observation();
    if (obs.playerResult?.length > 0) break;  // Game ended

    const currentUnits = parseUnits(obs.observation.rawData.units);

    // Track damage deltas
    for (const unit of currentUnits.values()) {
      const prev = previousUnits.get(unit.tag);
      if (prev) {
        const damage = calculateDamage(prev, unit);
        if (damage > 0) {
          attributeDamage(unit, damage, currentUnits, damageTracker);
        }
      }
    }

    // Track deaths
    for (const deadTag of obs.observation.rawData.event?.deadUnits || []) {
      const deadUnit = previousUnits.get(deadTag);
      // Record kill...
    }

    previousUnits = currentUnits;
    await client.step({ count: 1 });  // Advance one game loop
  }

  return damageTracker;
}
```

### Requirements

1. **StarCraft II installed** - The game client must be running
2. **SC2 launched in API mode**:
   ```bash
   # macOS
   "/Applications/StarCraft II/Versions/Base*/SC2.app/Contents/MacOS/SC2" \
     -listen 127.0.0.1 -port 5000 -displayMode 0
   ```
3. **Maps available** - The replay's map must be in SC2's Maps folder

### Trade-offs

| Aspect | Approach A (s2protocol) | Approach B (SC2 Client API) |
|--------|------------------------|----------------------------|
| **Accuracy** | Killing blow only | Per-frame health deltas |
| **Speed** | Instant parsing | Real-time playback (can run at max speed) |
| **Requirements** | Just the replay file | SC2 client running |
| **Complexity** | Simple | More complex |
| **Damage Attribution** | 100% to killer | Distributed to all attackers |

---

## Implementation Plan

### Phase 1: Approach A (Quick Win)
1. Set up project with s2protocol
2. Build unit stats database (HP/shields per unit type)
3. Parse replay, track kills, estimate damage from kills
4. Generate tables

### Phase 2: Approach B (Accurate)
1. Add @node-sc2/proto dependency
2. Create SC2 launcher helper
3. Implement frame-by-frame observation loop
4. Build accurate damage tracker with multi-attacker attribution
5. Compare results with Approach A

---

## File Structure

```
experiment1/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts              # CLI entry point
│   ├── types.ts              # TypeScript interfaces
│   │
│   ├── approach-a/           # Replay file parsing
│   │   ├── parser.ts         # s2protocol parsing
│   │   └── damage-estimator.ts
│   │
│   ├── approach-b/           # SC2 Client API
│   │   ├── sc2-client.ts     # WebSocket connection
│   │   ├── replay-observer.ts # Frame-by-frame observation
│   │   └── damage-tracker.ts  # Health delta tracking
│   │
│   ├── unit-stats.ts         # Unit HP/shields database
│   └── tables.ts             # Output formatting
│
├── *.SC2Replay               # Test replay files
└── PLAN.md                   # This file
```

---

## Output Tables (Same for Both Approaches)

### Table 1: Individual Unit Stats (per player)
```
Player: jash (Terran) - Team 1
┌─────────────┬────────┬─────────────────────────────────┬────────────────┐
│ Unit        │ Tag    │ Kills                           │ Damage Dealt   │
├─────────────┼────────┼─────────────────────────────────┼────────────────┤
│ Marine      │ 0x1234 │ 2 Zergling, 1 Roach             │ 185            │
│ Siege Tank  │ 0x1456 │ 5 Zergling, 3 Roach, 1 Hydra    │ 620            │
└─────────────┴────────┴─────────────────────────────────┴────────────────┘
```

### Table 2: Unit Type Rollup (per player)
```
Player: jash (Terran) - Team 1
┌─────────────┬───────┬───────────────────────────────────┬────────────────┐
│ Unit Type   │ Count │ Kills                             │ Total Damage   │
├─────────────┼───────┼───────────────────────────────────┼────────────────┤
│ Marine      │ 24    │ 45 Zergling, 12 Roach, 3 Hydra    │ 2,450          │
│ Siege Tank  │ 4     │ 28 Zergling, 8 Roach, 5 Hydra     │ 3,180          │
│ Medivac     │ 2     │ 0                                 │ 0              │
└─────────────┴───────┴───────────────────────────────────┴────────────────┘
```

### Table 3: Player Rollup
```
┌────────────┬─────────┬────────┬─────────────┬────────────────┐
│ Player     │ Race    │ Team   │ Total Kills │ Total Damage   │
├────────────┼─────────┼────────┼─────────────┼────────────────┤
│ jash       │ Terran  │ 1      │ 156         │ 12,450         │
│ Drakke     │ Protoss │ 1      │ 89          │ 8,200          │
│ CakePoop   │ Terran  │ 2      │ 42          │ 3,100          │
│ Scarlett   │ Zerg    │ 2      │ 67          │ 4,800          │
└────────────┴─────────┴────────┴─────────────┴────────────────┘
```

### Table 4: Team Rollup
```
┌────────┬──────────────────────┬─────────────┬────────────────┐
│ Team   │ Players              │ Total Kills │ Total Damage   │
├────────┼──────────────────────┼─────────────┼────────────────┤
│ 1      │ jash, Drakke         │ 245         │ 20,650         │
│ 2      │ CakePoop, Scarlett   │ 109         │ 7,900          │
└────────┴──────────────────────┴─────────────┴────────────────┘
```

---

## Edge Cases

1. **Multi-attacker damage** - Approach B can distribute; Approach A credits killer only
2. **AoE damage** (Siege Tank, Storm) - Multiple targets damaged same frame
3. **DoT effects** (Fungal, Parasitic Bomb) - Damage over time without attacker
4. **Self-damage** (Banelings exploding) - No external attacker
5. **Environmental deaths** - No killer unit tag
6. **Healing** - Negative damage (ignore or track separately)
7. **Shield regeneration** - Don't count as damage dealt

---

## Next Steps

1. Which approach should we implement first?
   - **Approach A**: Get quick results, validate table formatting
   - **Approach B**: Build the accurate damage tracker from the start

2. Do you have SC2 installed? (Required for Approach B)
