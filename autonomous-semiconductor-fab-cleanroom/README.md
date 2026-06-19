# Autonomous Semiconductor Fab Cleanroom

A complete, procedural Three.js digital-twin demo of an autonomous semiconductor fabrication cleanroom. The application combines a dense 3D fab floor, working AMHS logistics, articulated wafer robots, distinct process-tool animations, a full production state machine, live telemetry, diagnostics, a minimap, failure scenarios, and operator controls.

No external models, images, textures, or paid assets are used by the application. Equipment, labels, floor systems, glass, rails, FOUPs, wafers, tool internals, effects, and UI visuals are generated in code.

## Quick start

Requirements: Node.js `^20.19.0` or `>=22.12.0` and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

Production build:

```bash
npm run build
npm run preview
```

## What is implemented

- Full-screen procedural cleanroom with raised floor tiles, ULPA ceiling filters, visible laminar airflow, glass partitions, stainless panels, cable trays, utility pipes, maintenance panels, air-shower entry, signs, particle counters, environmental sensors, safety markings, and tool-controller infrastructure.
- Four data-backed FOUP pods with lot IDs, wafer counts, process steps, priorities, destinations, contamination risk, inspection results, status lights, slot indicators, labels, handles, opening doors, and internal wafer-stack hints.
- Closed-loop AMHS rail network with four OHT vehicles, continuous path movement, routing, queue spacing, destination labels, status lights, hoists, FOUP pickup/drop motion, and automated track clearance between lots.
- Three articulated wafer-transfer robots using hierarchical transforms. Arms rotate, extend, lift, pick wafers, retract, travel, place wafers, and return home through timed motion sequences.
- Six distinct tool classes:
  - Lithography scanner with yellow enclosure light, reticle stage, wafer stage, alignment visuals, scanner beam, and exposure progress.
  - Plasma etch tool with circular chamber door, plasma glow, gas lines, and endpoint behavior.
  - Deposition/CVD cluster tool with chamber modules, process glow, utilities, and live film-thickness telemetry.
  - CMP tool with rotating platen, carrier head, slurry system, and polish progress.
  - Metrology station with microscope column, moving scan grid, CD measurement, sigma result, and defect-map output.
  - Automated inspection station with camera bridge, blue scan lines, defect marks, and PASS/REWORK/HOLD disposition.
- Production state machine covering IDLE, LOT ARRIVAL, LOAD PORT DOCKING, WAFER LOAD, PROCESSING, METROLOGY, INSPECTION, SORT / DISPATCH, CYCLE COMPLETE, and E-STOP.
- Automatic cycling across lithography, etch, deposition, and CMP routes, followed by metrology and inspection for every lot.
- Professional HMI with live telemetry, tool matrix, scenario controls, manual controls, camera matrix, diagnostics, and minimap.
- Twelve live 3D hotspots for tools, AMHS, FOUP, robot, particle counter, airflow grid, and fab controller.
- Responsive desktop and mobile layouts.
- WebGL initialization fallback with a readable fault screen.

## Operator controls

### Line control

- **Start fab** starts or resumes autonomous production when Auto dispatch is enabled and no manual wafer is in flight.
- **Pause / Resume** freezes and restores simulation time.
- **Reset** clears E-stop, parks carriers, homes robots, removes active wafers, resets tools, clears scenarios, and returns the fab to IDLE.
- **Emergency stop** immediately latches E-STOP and freezes AMHS, robots, process tools, scanner effects, airflow animation, and state execution. Reset is mandatory before restart.
- **Auto dispatch** switches between automatic state-machine operation and manual material control.
- **Follow FOUP** tracks the selected FOUP with the camera.
- **Simulation speed** scales state timing, OHT motion, robot sequences, tools, and effects from `0.25×` to `5×`.

### Scenarios and failures

- Normal production
- High-priority lot
- Contamination alert
- Tool maintenance delay
- Yield-loss investigation
- Night shift automation

The contamination control raises particle telemetry, visualizes the affected zone, increases lot risk, and drives inspection HOLD behavior. Purging clears only contamination-owned pending holds; operator and completed inspection holds remain latched until explicitly released. Maintenance hold makes the selected tool unavailable; dispatch reroutes before processing or queues an in-process lot until release. Scenario-owned priority, risk, speed, lighting, and maintenance changes unwind cleanly when Normal production is restored.

### Cameras

- Overview
- Lithography process view
- AMHS overhead tracking
- Wafer robot close-up
- Metrology view
- Top-down fab map
- Cinematic orbit
- Follow selected FOUP

Orbit controls remain available in standard fixed views: drag to orbit and scroll to zoom.

### Manual operation

- Select a FOUP lot.
- Select a destination tool.
- Dispatch the lot along the real AMHS route.
- Select one of three wafer robots.
- Jog rotation and extension.
- Run visible, source-safe wafer pick and place sequences. A held wafer must be returned before automatic dispatch can resume.
- Active automatic lots and inspection-held lots remain interlocked against unsafe manual dispatch or pick commands.
- Select process recipes.
- Force inspection HOLD or release/PASS.

## Live telemetry

The HMI derives values from simulation state rather than static text:

- Fab state and active scenario
- Current lot and wafer
- Active recipe
- Tool utilization
- WIP count
- Throughput in lots/hour
- Yield percentage
- Defect count
- Particle count
- Temperature and humidity
- Airflow status
- Lithography progress
- Etch time remaining
- Deposition thickness
- CMP polish progress
- Metrology result
- Inspection status
- AMHS queue length and moving carrier count
- Tool availability
- Emergency-stop status

## Simulation architecture

The application is intentionally modular:

- `core/` owns orchestration, dispatch, pathfinding, telemetry, event logging, and the production state machine.
- `scene/` creates the Three.js scene, lights, and cleanroom shell.
- `objects/` contains independently animated fab assets and tool classes.
- `effects/` contains airflow, scanner, plasma, defect-map, and contamination systems.
- `ui/` contains the HMI, live minimap, and projected 3D hotspots.
- `utils/` contains deterministic IDs, labels, animation helpers, and math utilities.

The state machine advances first, then material handling, robots, tools, environmental effects, telemetry, camera control, UI, minimap, hotspots, and rendering are updated using the same speed-scaled simulation delta.

## Project tree

```text
.
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── PROJECT_TREE.txt
├── QA_REPORT.md
├── README.md
├── vite.config.js
└── src
    ├── main.js
    ├── styles.css
    ├── core
    │   ├── App.js
    │   ├── Dispatcher.js
    │   ├── EventLog.js
    │   ├── Pathfinding.js
    │   ├── StateMachine.js
    │   └── Telemetry.js
    ├── effects
    │   ├── Airflow.js
    │   ├── DefectMap.js
    │   ├── Particles.js
    │   ├── PlasmaGlow.js
    │   └── ScannerBeam.js
    ├── objects
    │   ├── AMHS.js
    │   ├── BaseTool.js
    │   ├── CMPTool.js
    │   ├── CleanroomProps.js
    │   ├── DepositionTool.js
    │   ├── EtchTool.js
    │   ├── FOUP.js
    │   ├── InspectionStation.js
    │   ├── LithographyTool.js
    │   ├── MetrologyStation.js
    │   ├── Wafer.js
    │   └── WaferRobot.js
    ├── scene
    │   ├── createCleanroom.js
    │   ├── createLights.js
    │   └── createScene.js
    ├── ui
    │   ├── HMI.js
    │   ├── Hotspots.js
    │   └── Minimap.js
    └── utils
        ├── animation.js
        ├── ids.js
        ├── labels.js
        └── math.js
```

`dist/` is generated by `npm run build` and is included in the packaged delivery for reference. It is safe to delete and regenerate.

## Notes

- The app is optimized for a modern desktop browser with WebGL 2 support. It also adapts to narrow mobile layouts.
- The production bundle contains Three.js and the complete simulation in one client application; there is no backend or network dependency at runtime after installation.
- The visible labels use generated canvas textures. They are not external image files.
