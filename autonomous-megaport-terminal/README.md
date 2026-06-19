# Autonomous Megaport Container Terminal

A procedural Three.js logistics simulation and terminal-operations HMI. The app models a working autonomous container port with graph-routed AGVs, queue-aware service zones, articulated cranes, live container inventory, a vessel manifest, safety scenarios, telemetry, hotspots, and a continuously updating logistics map.

Everything in the 3D scene is generated locally in code. There are no external models, textures, images, paid assets, or placeholder controls.

## Run locally

Requirements: Node.js 20.19 or newer and a browser with WebGL 2 support.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The complete delivery archive also contains the verified `dist/` production build.

## What is implemented

- Six autonomous terminal trucks with smooth steering, route state, headlights, brake lights, indicators, status beacons, visible cargo, queueing, and collision-aware waypoint arbitration.
- An A* lane graph connecting the gate, OCR/RFID portal, weighbridge, customs bay, three yard blocks, dispatch pool, charging depot, quay lanes, and terminal exit.
- Real inbound and outbound finite-state workflows: arrival, scan, weighing, dispatch, customs hold, yard transfer, stacking, ship-order retrieval, quay transfer, vessel loading, and pool return.
- Two rail-mounted yard gantry cranes and two ship-to-shore quay cranes with independent rail/gantry, trolley, hoist, cable, spreader, lock/release, sway, beacon, and utilization state.
- A procedural container vessel with an updating bay grid, target slot highlight, manifest, loading progress, bridge, hull, mooring lines, and existing deck stacks.
- Ninety containers visible at initialization, each with generated IDs, weights, origins, destinations, priorities, status, corrugation, doors, corner castings, markings, and local canvas labels.
- A live operations HMI with start, pause/resume, hard reset, latched emergency stop, 0.25×–5× time scale, automatic/manual dispatch, six operating scenarios, camera presets, crane jog controls, spreader controls, and container-priority controls.
- Live telemetry, diagnostics events, asset inspection, route highlights, 3D hotspots, and a top-down minimap showing trucks, routes, cranes, yard occupancy, sensor zones, safety zones, berth, queues, and vessel targets.
- High-wind slowdown and wind hold, crane-maintenance rerouting, enhanced customs inspection, night floodlights, water motion, haze, scanner sweeps, dust particles, and optional synthesized audio.
- Responsive desktop/mobile layout with dedicated Scene, Status, Controls, Map, and Events views on narrow screens, plus a visible WebGL initialization fallback.

## Main controls

- **Start Operations** starts the continuous automatic dispatch loop.
- **Pause / Resume** freezes and resumes simulation time without discarding assignments.
- **Emergency Stop** immediately latches all simulation motion. **Reset** is required to clear it.
- Switch to **Manual Dispatch** before assigning an idle AGV or jogging a crane.
- Click an asset or a floating hotspot to inspect its actual live state.
- Sound starts muted to comply with normal browser autoplay restrictions.

## Project structure

See `PROJECT_TREE.txt` for the complete source tree. The main systems are separated into `core`, `scene`, `objects`, `effects`, `ui`, `config`, and `utils` modules.

## Validation

The production bundle was compiled with Vite and exercised in a Chromium WebGL 2 runtime at desktop, intermediate, and mobile viewports. Checks covered initialization, nonblank animated rendering, the full gate-to-yard and yard-to-ship cycles, A* routing, concurrent AGV movement, crane transfers, ship manifest updates, manual truck dispatch, crane axis jogging, spreader attach/release, every camera preset, OrbitControls, all scenario switches, night mode, speed control, pause/resume, emergency-stop latching, hard reset, audio state, live container-label priority updates, responsive panel navigation, and browser console errors. See `VALIDATION.txt` for the recorded results.
