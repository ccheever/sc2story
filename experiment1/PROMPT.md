Let's implement a little experiment to learn some things as we make progress in our SC2Story journey.

Let's try to use the s2protocol npm module ( https://www.npmjs.com/package/s2protocol , https://github.com/ccheever/s2protocol/tree/typescript ) to analyze some replays and count up the amount of damage and kills that each unit from each player has.

There are two replay files in this directory that we can use for testing.

To start, let's just make a command line program that creates some nice tables.
Shows each player and then each unit they made, how many kills they had of which units, and crucially how much damage they dealt. I haven't seen anything that has computed how much damage each unit has done.

Then do rollups of each unit type for each player (ex. Marines for jash) and give the same. And then a rollup for all the units of each player. And then a rollup for each team.

Let's use bun and typescript.

Come up with a good plan and write the plan in PLAN.md