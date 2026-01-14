# SC2Story Implementation Plan

This document outlines the comprehensive plan to build SC2Story - an interactive StarCraft 2 replay viewer and AI-enhanced analysis platform.

---

## Phase 1: Foundation & Infrastructure

### 1.1 Project Setup
- Initialize Expo project with web support (`npx create-expo-app`)
- Configure TypeScript
- Set up Bun for scripting and backend tooling
- Configure EAS for hosting
- Set up project structure:
  ```
  sc2story/
  ├── app/                    # Expo app (screens, navigation)
  ├── components/             # React components
  │   ├── viewer/            # THREE.js viewer components
  │   ├── report/            # Match report components
  │   └── ui/                # Shared UI components
  ├── lib/                   # Core libraries
  │   ├── replay/            # Replay parsing
  │   ├── game-state/        # State reconstruction
  │   ├── analysis/          # AI analysis helpers
  │   └── renderer/          # THREE.js rendering logic
  ├── assets/                # Static assets
  │   ├── maps/              # Map images/data
  │   ├── units/             # Unit sprites/models
  │   └── icons/             # UI icons
  ├── scripts/               # Bun scripts for tooling
  └── server/                # API/backend (if needed)
  ```

### 1.2 Replay Parsing System
- Research and evaluate replay parsing options:
  - **Option A**: Python bridge to sc2reader (mature, well-tested)
  - **Option B**: Port/adapt s2protocol (Blizzard's official Python lib)
  - **Option C**: Find/create JavaScript implementation
- Implement core parsing functionality:
  - Extract game metadata (map, players, duration, version)
  - Extract player info (race, name, team, color)
  - Extract event stream (unit births, deaths, commands, abilities)
  - Extract tracker events (unit positions, resources, upgrades)
- Build TypeScript types for all SC2 data structures
- Create efficient binary file reading utilities

### 1.3 Game State Engine
- Design state reconstruction system:
  - `GameState` class holding current game snapshot
  - `Unit` class with position, health, owner, type
  - `Player` class with resources, supply, upgrades
  - `Building` class extending Unit with build progress
- Implement event processor:
  - Process events chronologically
  - Update game state based on each event
  - Handle unit births, deaths, damage, abilities
- Build keyframe system:
  - Generate snapshots every N game seconds
  - Enable instant seeking to any timestamp
  - Interpolate between keyframes for smooth playback

---

## Phase 2: 3D Replay Viewer

### 2.1 THREE.js Scene Setup
- Install and configure React Three Fiber
- Create base scene components:
  - Camera controller (orbit, pan, zoom)
  - Lighting setup
  - Ground plane with grid
- Implement map rendering:
  - Load map images as textures
  - Apply to terrain geometry
  - Add resource node markers
  - Render expansion locations

### 2.2 Unit Rendering
- Design unit representation system:
  - Create geometric primitives for each unit type (cubes, cylinders, etc.)
  - Color-code by player/race
  - Size proportional to unit footprint
- Build unit sprite alternatives:
  - 2D sprites on 3D billboards
  - Simplified top-down icons
- Implement unit state visualization:
  - Health bars
  - Shield bars (Protoss)
  - Energy bars
  - Build progress indicators
  - Selected unit highlight

### 2.3 Building Rendering
- Create building footprint system:
  - Rectangular/custom shapes per building type
  - Construction animation
  - Team color theming
- Add building-specific features:
  - Rally point visualization
  - Addon attachments (Terran)
  - Creep spread (Zerg)
  - Pylon power fields (Protoss)

### 2.4 Combat Visualization
- Implement attack/ability effects:
  - Projectile rendering (lines or small spheres)
  - AoE indicators (circles, cones)
  - Ability cast effects
- Add death effects:
  - Fade out animation
  - Optional death marker
- Create damage visualization:
  - Floating damage numbers (optional toggle)
  - Health flash on damage

### 2.5 Playback Controls
- Build timeline component:
  - Scrubber bar with game time
  - Click to seek
  - Drag to scrub
- Implement playback system:
  - Play/Pause toggle
  - Speed control (0.25x, 0.5x, 1x, 2x, 4x, 8x)
  - Frame-by-frame stepping
  - Skip forward/backward buttons
- Add keyboard shortcuts:
  - Space: play/pause
  - Arrow keys: seek
  - +/-: speed control

### 2.6 Unit Selection & Info Panel
- Implement unit clicking/selection:
  - Raycasting for click detection
  - Multi-select with box selection
  - Selection highlight ring
- Build info panel component:
  - Unit name and type
  - Owner player
  - Current HP/shields/energy
  - Lifetime stats (damage dealt, kills, etc.)
  - Time alive
  - Idle time calculation
- Add unit tracking features:
  - Follow selected unit camera mode
  - Unit lifetime history (where it went, what it did)

### 2.7 Player Camera Views
- Extract camera events from replay
- Build camera view indicator:
  - Show viewport rectangle on minimap
  - Optional screen bounds in 3D view
- Add camera following mode:
  - Lock to specific player's camera
  - Smooth interpolation between camera positions

---

## Phase 3: Match Report Generator

### 3.1 Data Analysis Engine
- Build analysis utilities:
  - Battle detection (clusters of unit deaths in time/space)
  - Economy tracking (worker counts, income rates)
  - Army value calculations
  - Supply tracking
  - Expansion timing extraction
- Create metrics calculators:
  - APM/EPM computation
  - Resource efficiency (killed/lost ratio)
  - Spending quotient
  - Worker production rate

### 3.2 AI Narrative Generation
- Set up Claude API integration
- Design prompt templates for:
  - Game summary (overall narrative)
  - Battle descriptions
  - Player performance analysis
  - MVP justification
  - Turning point identification
- Build context assembly:
  - Gather relevant stats for each section
  - Format data for prompt injection
  - Handle token limits gracefully

### 3.3 Report Components
- Create React components for each section:
  - **Header**: Teams, map, duration, date
  - **Summary**: AI-written overview
  - **Timeline**: Expandable event list
  - **Battle Reports**: Tables with expandable details
  - **Economy Charts**: Interactive line graphs
  - **Army Composition**: Stacked area charts
  - **Player Cards**: Stats per player
  - **MVP Banner**: Highlighted MVP with reasoning

### 3.4 Interactive Charts
- Implement charting with a library (Victory, Recharts, or Nivo):
  - Worker count over time
  - Army value over time
  - Resource income over time
  - Supply over time
- Add interactivity:
  - Hover tooltips
  - Click to seek to that timestamp
  - Zoom/pan for detailed inspection

### 3.5 Export Functionality
- PDF export:
  - Server-side rendering with Puppeteer or similar
  - Or client-side with html2pdf
- Markdown export:
  - Convert report to markdown format
  - Include static chart images
- Social preview images:
  - Generate OG images with key stats
  - Use canvas or server-side rendering

---

## Phase 4: Polish & Features

### 4.1 Advanced Viewer Features
- Heat map overlays:
  - Death locations
  - Combat zones
  - Movement patterns
- Unit trails:
  - Path history visualization
  - Configurable trail length
- Production timeline:
  - Side panel showing builds
  - Clickable to seek to build time
- Split screen mode:
  - Two camera views side-by-side
  - Useful for comparing player perspectives

### 4.2 Sharing Features
- Generate shareable URLs:
  - Unique replay IDs
  - Timestamp deep-linking (`?t=10:32`)
  - Embed codes
- Social preview optimization:
  - OpenGraph meta tags
  - Twitter cards
  - Preview images with key stats

### 4.3 File Management
- Replay upload system:
  - Drag-and-drop upload
  - File validation
  - Progress indicator
- Local storage:
  - Save parsed replays locally
  - Quick reload without re-parsing
- Cloud storage (optional):
  - User accounts
  - Cloud replay library
  - Sync across devices

### 4.4 Mobile Optimization
- Responsive viewer:
  - Touch controls for camera
  - Mobile-friendly timeline
  - Simplified rendering for performance
- Report responsiveness:
  - Mobile-friendly tables
  - Collapsible sections
  - Touch-optimized charts

---

## Phase 5: Future Enhancements (Backlog)

### 5.1 Community Features
- Public replay library
- User accounts
- Commenting system
- Favorites/collections
- Leaderboards

### 5.2 Advanced Analysis
- Build order detection and naming
- Comparison to pro games
- Personal improvement tracking
- Recurring mistake identification

### 5.3 Highlight Reel
- AI-powered moment detection
- Auto-generated video clips
- Shareable highlights

---

## Technical Dependencies

### Frontend
- `expo` - React Native/Web framework
- `@react-three/fiber` - React renderer for THREE.js
- `@react-three/drei` - Useful THREE.js helpers
- `three` - 3D rendering library
- `zustand` or `jotai` - State management
- `recharts` or `victory-native` - Charting

### Backend/Tooling
- `bun` - Runtime and package manager
- Python 3.x (for sc2reader bridge)
- `sc2reader` - Python replay parsing

### AI
- Anthropic Claude API for narrative generation

### Hosting
- EAS (Expo Application Services)
- Cloud storage for replays (S3/Cloudflare R2)

---

## Development Milestones

### Milestone 1: Proof of Concept
- Parse a single replay file
- Display unit positions on a 2D canvas
- Basic timeline scrubbing
- Simple text-based stats

### Milestone 2: Basic Viewer
- 3D scene with map texture
- Unit rendering with basic shapes
- Playback controls working
- Unit selection and info panel

### Milestone 3: Basic Reports
- Parse and extract all relevant data
- Generate AI summary
- Display interactive charts
- Battle report tables

### Milestone 4: Feature Complete
- All viewer features working
- All report sections complete
- Export functionality
- Sharing URLs

### Milestone 5: Polish
- Performance optimization
- Mobile support
- Error handling
- User testing and feedback

---

## Open Questions / Decisions Needed

1. **Replay Parsing Strategy**: Python bridge vs JS implementation?
   - Python is proven but adds complexity
   - JS would be cleaner but more work

2. **Map Data Source**: Where to get map images/heightmaps?
   - Community resources
   - Extract from game files
   - Generate from replay data

3. **Unit Visual Style**: Geometric shapes vs 2D sprites?
   - Shapes are easier to implement
   - Sprites more recognizable
   - Could support both as options

4. **Backend Architecture**: Serverless vs traditional server?
   - Serverless for cost efficiency
   - Server for replay parsing (Python)
   - Hybrid approach possible

5. **Storage Strategy**: Local-first vs cloud-first?
   - Local-first better for privacy
   - Cloud enables sharing
   - Progressive enhancement path

---

## Getting Started

1. Set up the Expo project
2. Get a sample .SC2Replay file for testing
3. Experiment with sc2reader to understand data structure
4. Build minimal THREE.js scene
5. Parse replay and render unit positions
6. Iterate from there

The key is to get something visual working quickly, then iterate on features and polish.
