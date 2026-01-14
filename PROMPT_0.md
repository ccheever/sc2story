We're going to create a web application that lets you view Starcraft 2 Replay files in a better way than anyone else has done before. 

There are going to be two elements to this.
1. A viewer that lets you watch the replay. We will use THREE.js to render a version of the game with lo-fi graphics (not the real ones) that is somewhere between a minimap view of the game and the actual view of the game. You should be able to click on units and see what is going on with them -- and see even more stats than you can in game, like damage dealt, time it has been alive, idle time, etc. or other interesting things. and you should be able to see the camera views of other players like you can in a regular replay file.
We should keyframe the replay so that you don't have to watch it all the way through the way that you do when you watch a sc2 replay in-game and you can just click around to different timestamps.
We'll try to find a sweetspot of letting you rewatch the real game as much as we can while not being over backwards so much to recreate high fidelity graphics and animations that it's an unreasonable project.

2. We'll write an AI tool that tells the story of the game and summarizes it and produces a markdown file and charts and graphs. Similar to sc2replaystats but AI enhanced and jazzed up.

A first version of this might look something like what is contained in these files but we want to make it way better.
opencode_match_report_2026-01-14_maverick_voljin_drakke_jash.pdf
opus-4-5_match_report_2026-01-14_maverick_voljin_drakke_jash.pdf

### Implementation

We'll use Expo for this. It will be a web app at first so we'll use Expo web and use EAS hosting to serve it. This will let us turn it into an app more easily as well.

Let's try using THREE.js for the replay viewer.

We can just use React/HTML for the match report.

We'll use bun and TS for any scripting, etc.

### Your Next Steps

1. Flesh this idea out and add in any ideas that you think would be really great enhancements and clarify anything that's confusing and generally crisp this up.

2. Make a comprehensive plan of how to build this and put in PLAN.md