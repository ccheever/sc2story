#!/usr/bin/env bun

// SC2 Replay Damage & Kill Analyzer
// Analyzes StarCraft 2 replay files and generates combat statistics

import { parseReplay } from "./parser";
import {
  printAllStats,
  printCondensedSummary,
  printIndividualUnitStats,
  printUnitTypeRollup,
  printPlayerSummary,
  printTeamRollup,
  printGameSummary,
} from "./tables";

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log(`
SC2 Replay Damage & Kill Analyzer

Usage: bun run src/index.ts [options] <replay.SC2Replay>

Options:
  --all         Show all statistics including individual units
  --summary     Show condensed summary only (default)
  --units       Show unit type rollup
  --individual  Show individual unit stats
  --players     Show player rollup
  --teams       Show team rollup
  --json        Output as JSON
  --help, -h    Show this help message

Examples:
  bun run src/index.ts game.SC2Replay
  bun run src/index.ts --all game.SC2Replay
  bun run src/index.ts --json game.SC2Replay
`);
    process.exit(0);
  }

  // Parse options
  const options = {
    all: args.includes("--all"),
    summary: args.includes("--summary"),
    units: args.includes("--units"),
    individual: args.includes("--individual"),
    players: args.includes("--players"),
    teams: args.includes("--teams"),
    json: args.includes("--json"),
  };

  // Find replay file (first arg that doesn't start with --)
  const replayPath = args.find((arg) => !arg.startsWith("--"));

  if (!replayPath) {
    console.error("Error: No replay file specified");
    process.exit(1);
  }

  // Check if file exists
  const file = Bun.file(replayPath);
  if (!(await file.exists())) {
    console.error(`Error: File not found: ${replayPath}`);
    process.exit(1);
  }

  try {
    console.log(`Analyzing: ${replayPath}`);
    const analysis = await parseReplay(replayPath);

    if (options.json) {
      // Convert Maps to objects for JSON serialization
      const jsonOutput = {
        mapName: analysis.mapName,
        durationSeconds: analysis.durationSeconds,
        players: analysis.players,
        playerStats: Object.fromEntries(
          [...analysis.playerStats.entries()].map(([id, stats]) => [
            id,
            {
              ...stats,
              unitsByType: Object.fromEntries(
                [...stats.unitsByType.entries()].map(([type, typeStats]) => [
                  type,
                  {
                    ...typeStats,
                    kills: Object.fromEntries(typeStats.kills),
                  },
                ])
              ),
            },
          ])
        ),
        teamStats: Object.fromEntries(analysis.teamStats),
        totalKills: analysis.kills.length,
      };
      console.log(JSON.stringify(jsonOutput, null, 2));
    } else if (options.all) {
      // Full output: player summary -> team rollup -> unit type rollup -> individual units
      printAllStats(analysis);
    } else if (options.individual) {
      printGameSummary(analysis);
      printIndividualUnitStats(analysis);
    } else if (options.units) {
      printGameSummary(analysis);
      printUnitTypeRollup(analysis);
    } else if (options.players) {
      printGameSummary(analysis);
      printPlayerSummary(analysis);
    } else if (options.teams) {
      printGameSummary(analysis);
      printTeamRollup(analysis);
    } else {
      // Default: show all stats
      printAllStats(analysis);
    }
  } catch (error) {
    console.error("Error analyzing replay:", error);
    process.exit(1);
  }
}

main();
