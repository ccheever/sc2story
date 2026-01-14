# SC2Story - StarCraft 2 Replay Viewer & Analysis Platform

We're going to create a web application that lets you view Starcraft 2 Replay files in a better way than anyone else has done before.

## Core Components

### 1. Interactive 3D Replay Viewer (THREE.js)

A viewer that renders the game with stylized lo-fi graphics - somewhere between a minimap and the actual game view. The goal is to capture the strategic essence of battles without recreating Blizzard's high-fidelity graphics.

**Core Features:**
- **Unit Selection & Stats**: Click on any unit to see detailed stats not available in-game:
  - Damage dealt (total and per engagement)
  - Damage taken / healing received
  - Time alive
  - Idle time (time spent not moving or attacking)
  - Kill count
  - Distance traveled
  - APM/commands issued to this unit
- **Player Camera Views**: See where each player was looking at any point
- **Keyframe Navigation**: Scrub to any timestamp instantly - no need to watch linearly like in-game replays
- **Playback Controls**: Play/pause, speed controls (0.25x to 8x), frame-by-frame stepping

**Visual Style:**
- Stylized/geometric unit representations (think simplified silhouettes or icons that are still recognizable)
- Race-specific color coding with team colors
- Terrain rendered from map heightmaps with resource nodes visible
- Building footprints with construction progress indicators
- Attack/ability visualizations (projectiles, AoE indicators)
- Fog of war toggle to see what each player could see

**Advanced Features:**
- **Heat Maps**: Toggle overlay showing battle locations, death concentrations, movement patterns
- **Unit Trails**: Optional pathing visualization showing where units have moved
- **Production Timeline**: Side panel showing what's being built and when
- **Upgrade Tracker**: Visual indicator of completed upgrades per player
- **Resource Flow**: Animated visualization of income and spending
- **Control Groups**: Show which units are in each player's control groups
- **Floating Damage Numbers**: Optional RPG-style damage indicators during battles
- **Split View**: Compare two players' perspectives side-by-side

### 2. AI-Enhanced Match Report Generator

An AI tool that analyzes replays and produces rich, narrative-driven reports with interactive elements. Think sc2replaystats but with storytelling and deeper insights.

**Report Sections:**
- **Executive Summary**: One-paragraph AI-written overview of the match
- **The Story**: Narrative breakdown by game phase (early/mid/late) with key moments highlighted
- **Battle Reports**: Detailed breakdown of each major engagement with:
  - Resources exchanged
  - Units lost/killed per player
  - Who "won" the fight and by how much
  - AI analysis of what went right/wrong
- **Economy Analysis**:
  - Worker count over time (interactive chart)
  - Income graphs (minerals/gas)
  - Supply block tracking
  - Expansion timings comparison
- **Army Composition Timeline**: Stacked area chart showing unit mix over time
- **Build Order Comparison**: Side-by-side build order with deviations from standard builds highlighted
- **Player Performance Metrics**:
  - APM/EPM graphs
  - Spending skill (how efficiently they spent resources)
  - Micro rating (based on unit preservation in fights)
  - Macro rating (worker production, supply management)
- **MVP Analysis**: AI-determined game MVP with justification
- **Turning Points**: AI-identified moments where the game shifted with explanation
- **Game 3 Prediction**: For series, predict next game outcome with reasoning

**Output Formats:**
- Interactive web view (default)
- PDF export
- Markdown export
- Social media preview images (OG images for sharing)

### 3. Enhanced Ideas & Features

**Sharing & Social:**
- Shareable URLs with timestamp deep-links (e.g., `/replay/abc123?t=10:32`)
- Embed codes for replays on other sites
- "Highlight reel" auto-generation - AI picks the 3-5 best moments
- Social preview cards with key stats

**Comparison & Learning:**
- Compare your replay to pro games on the same map
- "What would a pro do?" - show optimal decisions at key moments
- Personal improvement tracking across multiple replays
- Identify recurring mistakes

**Community Features:**
- Public replay library
- Commenting on specific timestamps
- Upvote/favorite replays
- Curated "best of" collections

## Technical Architecture

### Stack
- **Frontend**: Expo (web-first, mobile-ready)
- **3D Rendering**: THREE.js with React Three Fiber
- **Hosting**: EAS (Expo Application Services)
- **Scripting/Backend**: Bun + TypeScript
- **Replay Parsing**: sc2reader (Python) or custom parser
- **AI Analysis**: Claude API for narrative generation

### Key Technical Challenges

1. **Replay Parsing**: SC2 replay files (.SC2Replay) are binary files that need specialized parsing. Options:
   - Use sc2reader (Python) with a Bun/Node bridge
   - Port parsing logic to TypeScript
   - Use existing JS libraries if available

2. **Map Rendering**: Need terrain data for each map. Options:
   - Parse map files for heightmaps
   - Use pre-generated map images as textures
   - Community-maintained map database

3. **Unit Data**: Need unit stats, sizes, abilities for all units across all expansions (WoL, HotS, LotV)

4. **Performance**: Replays can have thousands of units and millions of events
   - Use Web Workers for parsing
   - Implement efficient spatial indexing for unit queries
   - Consider streaming/chunked loading for long replays

5. **State Reconstruction**: Replay files are event-based, need to reconstruct game state at any point
   - Build efficient snapshot system
   - Consider pre-computing keyframes at regular intervals

## Reference Materials

The current match report examples show the baseline we're improving on:
- `opencode_match_report_2026-01-14_maverick_voljin_drakke_jash.pdf` - Text-heavy timeline style
- `opus-4-5_match_report_2026-01-14_maverick_voljin_drakke_jash.pdf` - Cleaner tables and charts

We want to make reports that are:
- More visually engaging
- More interactive (charts you can hover, timestamps you can click)
- Better AI-written narratives (not just "X happened, Y happened")
- Provide more actionable insights for improvement
