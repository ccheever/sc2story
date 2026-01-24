#!/usr/bin/env python3
"""
SC2 Replay Parser - Extracts game data from .SC2Replay files and outputs JSON.
Usage: python parse_replay.py <replay_file.SC2Replay>
"""

import sys
import json
from datetime import datetime
from collections import defaultdict

import sc2reader
from sc2reader.engine.plugins import APMTracker, SelectionTracker


def parse_replay(replay_path: str) -> dict:
    """Parse an SC2 replay file and return structured data."""

    # Load the replay with plugins
    sc2reader.engine.register_plugin(APMTracker())
    sc2reader.engine.register_plugin(SelectionTracker())

    replay = sc2reader.load_replay(replay_path, load_level=4)

    # Basic metadata
    data = {
        "metadata": {
            "map_name": replay.map_name,
            "duration_seconds": replay.game_length.seconds,
            "duration_frames": replay.frames,
            "date": replay.date.isoformat() if replay.date else None,
            "game_type": replay.game_type,
            "category": replay.category,
            "is_ladder": replay.is_ladder,
            "release": replay.release_string,
            "build": replay.build,
            "game_speed": replay.speed,
            "real_type": replay.real_type,
        },
        "players": [],
        "teams": [],
        "units": [],
        "events": [],
        "economy_snapshots": [],
        "battles": [],
    }

    # Process players
    for player in replay.players:
        player_data = {
            "id": player.pid,
            "name": player.name,
            "race": player.play_race,
            "actual_race": player.pick_race,
            "team": player.team.number if player.team else 0,
            "result": player.result,
            "color": {
                "r": player.color.r if player.color else 0,
                "g": player.color.g if player.color else 0,
                "b": player.color.b if player.color else 0,
            },
            "apm": round(player.avg_apm, 1) if hasattr(player, 'avg_apm') and player.avg_apm else 0,
            "url": player.url if hasattr(player, 'url') else None,
            "is_human": player.is_human,
            "handicap": player.handicap,
        }

        # Add resource stats if available
        if hasattr(player, 'stats'):
            player_data["stats"] = {
                "minerals_collected": getattr(player.stats, 'minerals_collected', 0),
                "gas_collected": getattr(player.stats, 'vespene_collected', 0),
                "minerals_lost": getattr(player.stats, 'minerals_lost', 0),
                "gas_lost": getattr(player.stats, 'vespene_lost', 0),
                "minerals_killed": getattr(player.stats, 'minerals_killed_army', 0) + getattr(player.stats, 'minerals_killed_economy', 0),
                "gas_killed": getattr(player.stats, 'vespene_killed_army', 0) + getattr(player.stats, 'vespene_killed_economy', 0),
            }

        data["players"].append(player_data)

    # Process teams
    for team in replay.teams:
        team_data = {
            "number": team.number,
            "result": team.result,
            "players": [p.pid for p in team.players],
        }
        data["teams"].append(team_data)

    # Track units throughout the game
    unit_registry = {}
    unit_positions = defaultdict(list)  # unit_id -> [(frame, x, y), ...]

    # Process events
    for event in replay.events:
        event_data = extract_event_data(event)
        if event_data:
            data["events"].append(event_data)

        # Track unit births
        if event.name == 'UnitBornEvent':
            unit = event.unit
            if unit and hasattr(unit, 'id'):
                unit_registry[unit.id] = {
                    "id": unit.id,
                    "type": unit.name,
                    "owner": unit.owner.pid if unit.owner else 0,
                    "race": unit.race if hasattr(unit, 'race') else None,
                    "birth_frame": event.frame,
                    "birth_time": frame_to_seconds(event.frame, replay.game_fps),
                    "death_frame": None,
                    "death_time": None,
                    "start_x": unit.location[0] if unit.location else 0,
                    "start_y": unit.location[1] if unit.location else 0,
                    "max_health": getattr(unit, 'health_max', 0),
                    "max_shields": getattr(unit, 'shields_max', 0) if hasattr(unit, 'shields_max') else 0,
                }

        # Track unit deaths
        elif event.name == 'UnitDiedEvent':
            unit = event.unit
            if unit and hasattr(unit, 'id') and unit.id in unit_registry:
                unit_registry[unit.id]["death_frame"] = event.frame
                unit_registry[unit.id]["death_time"] = frame_to_seconds(event.frame, replay.game_fps)
                if hasattr(event, 'killer') and event.killer:
                    unit_registry[unit.id]["killed_by"] = event.killer.pid if hasattr(event.killer, 'pid') else None

        # Track unit positions from tracker events
        if hasattr(event, 'unit') and event.unit and hasattr(event.unit, 'location') and event.unit.location:
            unit = event.unit
            if hasattr(unit, 'id'):
                unit_positions[unit.id].append({
                    "frame": event.frame,
                    "x": unit.location[0],
                    "y": unit.location[1],
                })

    # Add final position data to units
    for unit_id, unit_data in unit_registry.items():
        if unit_id in unit_positions:
            positions = unit_positions[unit_id]
            if positions:
                unit_data["end_x"] = positions[-1]["x"]
                unit_data["end_y"] = positions[-1]["y"]
                # Sample positions for trails (every 10 seconds)
                unit_data["position_samples"] = sample_positions(positions, replay.game_fps, interval_seconds=10)

    data["units"] = list(unit_registry.values())

    # Generate economy snapshots at regular intervals
    data["economy_snapshots"] = generate_economy_snapshots(replay)

    # Detect battles (clusters of unit deaths)
    data["battles"] = detect_battles(data["units"], replay.game_fps)

    return data


def extract_event_data(event) -> dict | None:
    """Extract relevant data from an event."""

    # Filter to interesting events
    interesting_events = [
        'UnitBornEvent', 'UnitDiedEvent', 'UnitTypeChangeEvent',
        'UpgradeCompleteEvent', 'BasicCommandEvent', 'TargetUnitCommandEvent',
        'PlayerStatsEvent',
    ]

    if event.name not in interesting_events:
        return None

    base_data = {
        "name": event.name,
        "frame": event.frame,
        "second": event.second,
    }

    if hasattr(event, 'player') and event.player:
        base_data["player_id"] = event.player.pid

    if event.name == 'UnitBornEvent' and event.unit:
        base_data["unit_type"] = event.unit.name
        base_data["unit_id"] = event.unit.id if hasattr(event.unit, 'id') else None
        if event.unit.location:
            base_data["x"] = event.unit.location[0]
            base_data["y"] = event.unit.location[1]

    elif event.name == 'UnitDiedEvent' and event.unit:
        base_data["unit_type"] = event.unit.name
        base_data["unit_id"] = event.unit.id if hasattr(event.unit, 'id') else None
        if hasattr(event, 'killer') and event.killer:
            base_data["killer_id"] = event.killer.pid if hasattr(event.killer, 'pid') else None
        if event.unit.location:
            base_data["x"] = event.unit.location[0]
            base_data["y"] = event.unit.location[1]

    elif event.name == 'UpgradeCompleteEvent':
        base_data["upgrade"] = event.upgrade_type_name

    elif event.name == 'PlayerStatsEvent':
        base_data["minerals"] = event.minerals_current
        base_data["gas"] = event.vespene_current
        base_data["minerals_income"] = event.minerals_collection_rate
        base_data["gas_income"] = event.vespene_collection_rate
        base_data["workers"] = event.workers_active_count
        base_data["supply"] = event.food_used
        base_data["supply_cap"] = event.food_made
        base_data["army_value_minerals"] = event.minerals_used_active_forces
        base_data["army_value_gas"] = event.vespene_used_active_forces

    return base_data


def frame_to_seconds(frame: int, fps: float) -> float:
    """Convert game frame to seconds."""
    return round(frame / fps, 2) if fps else 0


def sample_positions(positions: list, fps: float, interval_seconds: int = 10) -> list:
    """Sample positions at regular intervals."""
    if not positions:
        return []

    sampled = []
    interval_frames = int(interval_seconds * fps)
    last_frame = -interval_frames

    for pos in positions:
        if pos["frame"] >= last_frame + interval_frames:
            sampled.append({
                "time": frame_to_seconds(pos["frame"], fps),
                "x": pos["x"],
                "y": pos["y"],
            })
            last_frame = pos["frame"]

    return sampled


def generate_economy_snapshots(replay) -> list:
    """Generate economy snapshots at 1-minute intervals."""
    snapshots = []

    # Group PlayerStatsEvents by frame
    stats_by_frame = defaultdict(dict)

    for event in replay.events:
        if event.name == 'PlayerStatsEvent':
            stats_by_frame[event.frame][event.player.pid] = {
                "player_id": event.player.pid,
                "minerals": event.minerals_current,
                "gas": event.vespene_current,
                "minerals_income": event.minerals_collection_rate,
                "gas_income": event.vespene_collection_rate,
                "workers": event.workers_active_count,
                "supply": event.food_used,
                "supply_cap": event.food_made,
                "army_minerals": event.minerals_used_active_forces,
                "army_gas": event.vespene_used_active_forces,
            }

    # Sample at 1-minute intervals (or closest available)
    fps = replay.game_fps
    minute_frames = int(60 * fps)

    sorted_frames = sorted(stats_by_frame.keys())

    for minute in range(0, int(replay.game_length.seconds / 60) + 1):
        target_frame = minute * minute_frames

        # Find closest frame with data
        closest_frame = min(sorted_frames, key=lambda f: abs(f - target_frame), default=None)

        if closest_frame is not None and closest_frame in stats_by_frame:
            snapshot = {
                "minute": minute,
                "frame": closest_frame,
                "time_seconds": frame_to_seconds(closest_frame, fps),
                "players": list(stats_by_frame[closest_frame].values()),
            }
            snapshots.append(snapshot)

    return snapshots


def detect_battles(units: list, fps: float, time_window: int = 30, min_deaths: int = 3) -> list:
    """Detect battles as clusters of unit deaths within time windows."""
    battles = []

    # Get all unit deaths sorted by time
    deaths = [
        u for u in units
        if u.get("death_time") is not None
    ]
    deaths.sort(key=lambda u: u["death_time"])

    if not deaths:
        return []

    # Sliding window to detect battles
    current_battle_deaths = []
    battle_id = 1

    for death in deaths:
        death_time = death["death_time"]

        # Remove deaths outside the time window
        current_battle_deaths = [
            d for d in current_battle_deaths
            if death_time - d["death_time"] <= time_window
        ]

        current_battle_deaths.append(death)

        # If we have enough deaths, record a battle
        if len(current_battle_deaths) >= min_deaths:
            # Calculate battle center
            xs = [d.get("end_x") or d.get("start_x", 0) for d in current_battle_deaths]
            ys = [d.get("end_y") or d.get("start_y", 0) for d in current_battle_deaths]

            battle = {
                "id": battle_id,
                "start_time": min(d["death_time"] for d in current_battle_deaths),
                "end_time": max(d["death_time"] for d in current_battle_deaths),
                "center_x": sum(xs) / len(xs) if xs else 0,
                "center_y": sum(ys) / len(ys) if ys else 0,
                "deaths": len(current_battle_deaths),
                "casualties_by_player": {},
            }

            # Count casualties per player
            for d in current_battle_deaths:
                owner = d.get("owner", 0)
                if owner not in battle["casualties_by_player"]:
                    battle["casualties_by_player"][owner] = []
                battle["casualties_by_player"][owner].append(d["type"])

            battles.append(battle)
            battle_id += 1
            current_battle_deaths = []  # Reset for next battle

    # Merge overlapping battles
    return merge_overlapping_battles(battles)


def merge_overlapping_battles(battles: list) -> list:
    """Merge battles that overlap in time."""
    if not battles:
        return []

    merged = []
    current = battles[0].copy()

    for battle in battles[1:]:
        # If overlapping, merge
        if battle["start_time"] <= current["end_time"] + 10:  # 10 second grace period
            current["end_time"] = max(current["end_time"], battle["end_time"])
            current["deaths"] += battle["deaths"]
            # Merge casualties
            for player, units in battle["casualties_by_player"].items():
                if player not in current["casualties_by_player"]:
                    current["casualties_by_player"][player] = []
                current["casualties_by_player"][player].extend(units)
            # Recalculate center (simple average)
            current["center_x"] = (current["center_x"] + battle["center_x"]) / 2
            current["center_y"] = (current["center_y"] + battle["center_y"]) / 2
        else:
            merged.append(current)
            current = battle.copy()

    merged.append(current)

    # Re-number battles
    for i, battle in enumerate(merged, 1):
        battle["id"] = i

    return merged


def main():
    if len(sys.argv) < 2:
        print("Usage: python parse_replay.py <replay_file.SC2Replay>", file=sys.stderr)
        sys.exit(1)

    replay_path = sys.argv[1]

    try:
        data = parse_replay(replay_path)
        print(json.dumps(data, indent=2, default=str))
    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
