# GPT-5.6 3D Project Gallery

![GPT-5.6 3D project contact sheet](docs/images/gpt-5-6-3d-projects-contact-sheet.jpg)

This repository collects Cameron's GPT-5.6-era procedural 3D web projects in one public source archive. The projects are intentionally source-first: each app is a self-contained Vite/WebGL build, and the root repository keeps the code, lockfiles, documentation, and representative screenshots while ignoring local dependency installs, generated `dist/` folders, duplicate ZIP exports, and rendered social videos.

The common thread is procedural scene construction. These projects do not depend on downloaded 3D models or paid asset packs at runtime; the machinery, aircraft assemblies, cleanroom equipment, port logistics, rig floor, latent-engine world, and skeleton watch components are built from code with Three.js or React Three Fiber.

## Projects At A Glance

| Project | Stack | Focus |
| --- | --- | --- |
| [`gpt-5.6-latent-engine`](gpt-5.6-latent-engine/) | Vite, Three.js | Fictional frontier-AI machine-world visualization with modes, telemetry, diagnostics, hotspots, minimap, and manual interventions. |
| [`aether-737-visualizer-fixed`](aether-737-visualizer-fixed/) | React, TypeScript, React Three Fiber, Drei, Zustand | Fictional 737-class systems visualizer with procedural airframe, interiors, engines, landing gear, cutaway, exploded inspection, lighting, and camera tours. |
| [`autonomous-semiconductor-fab-cleanroom`](autonomous-semiconductor-fab-cleanroom/) | Vite, Three.js | Autonomous semiconductor fab digital twin with AMHS carriers, wafer robots, process tools, contamination scenarios, and production telemetry. |
| [`autonomous-megaport-terminal`](autonomous-megaport-terminal/) | Vite, Three.js | Container terminal simulation with routed AGVs, quay and yard cranes, vessel loading, customs/weighbridge flows, scenarios, and live logistics HMI. |
| [`autonomous-car-factory-robot-cell`](autonomous-car-factory-robot-cell/) | Vite, Three.js | Industrial robot-cell simulator with a six-axis robot, conveyor, clamp bank, weld/inspection/pick-place programs, interlocks, and HMI controls. |
| [`onshore-rig-casing-simulator`](onshore-rig-casing-simulator/) | Vite, Three.js | Onshore casing-running visualization with rig equipment, crew choreography, safety/fault scenarios, telemetry, and manual equipment controls. |
| [`luxury-skeleton-watch`](luxury-skeleton-watch/) | React, TypeScript, React Three Fiber, Drei, Three.js | Asterion H-01 procedural luxury skeleton watch with openworked calibre, crown/chronograph controls, exploded layers, and responsive inspection UI. |
| [`downtown-houston-3d`](downtown-houston-3d/) | React, TypeScript, React Three Fiber, Drei, Three.js | Procedural downtown Houston explorer with skyline districts, Buffalo Bayou, light rail, traffic, pedestrians, overlays, and camera modes. |
| [`neon-loft-life`](neon-loft-life/) | React, TypeScript, React Three Fiber, Drei, Three.js, Zustand | Enhanced 3D loft life sim with autonomous roommates, character studio, A* pathfinding, build/buy, save/load persistence, and responsive HUD panels. |

## GPT-5.6: The Latent Engine

![GPT-5.6 Latent Engine](docs/images/gpt-5-6-latent-engine.jpg)

`gpt-5.6-latent-engine` is a fully procedural Three.js visualization of a fictional frontier AI architecture. It presents a machine-world made of token streams, attention rings, context vaults, verification chambers, tool docks, safety fields, and diagnostics surfaces.

The app includes eight simulation modes: Inference Run, Deep Reasoning, Multimodal Fusion, Tool Use Agent, Memory Retrieval, Safety Alignment, Creative Explosion, and Eval Gauntlet. Each mode changes the world state, telemetry, projected hotspots, event log, and visible motion. Manual interventions let the operator trigger token bursts, tool calls, verification passes, memory retrieval, branch pruning, creative surges, eval cases, context flushing, and output waves.

Validation is built into the app through `npm run validate`, which instantiates the procedural world without a GPU renderer, exercises the manual controls, verifies subsystem counts, checks finite telemetry, and confirms Start/Pause/Resume/E-stop/Reset interlocks before the Vite build.

Run it:

```bash
cd gpt-5.6-latent-engine
npm install
npm run validate
npm run dev
```

## AETHER 738 Systems Visualizer

![AETHER 738 Systems Visualizer](docs/images/aether-737-visualizer.jpg)

`aether-737-visualizer-fixed` is a fictional 737-800-style narrow-body airliner visualization built with React, TypeScript, React Three Fiber, Drei, and Zustand. The aircraft is built from procedural and built-in Three.js geometry rather than an imported mesh.

The model includes a lofted fuselage, tapered nose and tail, main wings with winglets and spars, stabilizers, procedural livery, cockpit glazing, windows, access panels, vents, antennas, pitot probes, panel seams, fasteners, instanced rivets, two underwing turbofans, retractable landing gear, cabin, cargo spaces, cockpit, structural frames, stringers, bulkheads, and center wing box.

The systems layer is the point: engines spool independently, landing gear doors sequence, flaps and slats stage, spoilers and control surfaces deflect, cabin/cargo/cockpit lights toggle, and inspection modes expose engines or landing gear while fading occluding assemblies. Cutaway and exploded modes make the model readable as a systems demo rather than just a static airplane.

Run it:

```bash
cd aether-737-visualizer-fixed
npm install
npm run typecheck
npm run build
npm run dev
```

## Autonomous Semiconductor Fab Cleanroom

![Autonomous Semiconductor Fab Cleanroom](docs/images/autonomous-semiconductor-fab-cleanroom.jpg)

`autonomous-semiconductor-fab-cleanroom` is a procedural digital twin of an automated semiconductor fabrication floor. It combines a dense 3D cleanroom scene with autonomous material handling, process tools, wafer robots, scenarios, and a production state machine.

The scene models raised floor tiles, ULPA filter ceilings, laminar airflow, glass partitions, stainless equipment panels, cable trays, utility pipes, maintenance panels, air shower entry, particle counters, environmental sensors, FOUP pods, OHT carriers, wafer transfer robots, lithography, plasma etch, deposition, CMP, metrology, and inspection stations.

The operational model covers lot arrival, load-port docking, wafer load, processing, metrology, inspection, sort/dispatch, cycle complete, and latched E-stop. Scenarios include high-priority lots, contamination alerts, tool maintenance delay, yield-loss investigation, and night-shift automation. The HMI exposes tool matrix state, throughput, WIP, yield, defects, particle count, temperature/humidity, AMHS queue, camera presets, manual lot dispatch, robot jogging, recipe controls, and hold/pass decisions.

Run it:

```bash
cd autonomous-semiconductor-fab-cleanroom
npm install
npm run build
npm run dev
```

## Autonomous Megaport Container Terminal

![Autonomous Megaport Container Terminal](docs/images/autonomous-megaport-terminal.jpg)

`autonomous-megaport-terminal` is a procedural logistics simulation of a container terminal. It models a live port with autonomous terminal trucks, lane graph routing, service-zone queues, cranes, a vessel manifest, yard inventory, safety scenarios, telemetry, and a terminal-operations HMI.

The simulation includes six routed AGVs, an A* lane graph connecting gate, OCR/RFID portal, weighbridge, customs bay, yard blocks, dispatch pool, charging depot, quay lanes, and exit, plus two yard gantry cranes and two ship-to-shore cranes. Containers carry generated IDs, weights, origins, destinations, priorities, corrugation, doors, corner castings, markings, and labels.

The operator can start/pause/reset operations, engage a latched E-stop, switch automatic/manual dispatch, assign idle AGVs, jog cranes, attach/release spreaders, change scenarios, inspect live assets, monitor routes, and watch the vessel loading plan update. Environmental scenarios cover high wind, crane maintenance, customs inspection, night floodlights, water motion, haze, scanner sweeps, dust, and optional synthesized audio.

Run it:

```bash
cd autonomous-megaport-terminal
npm install
npm run build
npm run dev
```

## Autonomous Car Factory Robot Cell

![Autonomous Car Factory Robot Cell](docs/images/autonomous-car-factory-robot-cell.png)

`autonomous-car-factory-robot-cell` is a procedural industrial robot-cell simulator. It models a six-axis robot, indexed automotive conveyor, unfinished chassis, safety fencing, clamps, welding and inspection effects, pick-and-place behavior, live telemetry, diagnostics, minimap, hotspots, safety interlocks, and manual joint jogging.

The app behaves like an operator-facing cell HMI rather than a static robot render. The control surface exposes Start, Pause/Resume, Reset, Emergency Stop, Auto/Manual, safety gate control, audio mute, simulation speed, camera presets, task program selection, six robot joint jog axes, and manual tool actuation.

Task programs include a full automatic cycle, welding demo, inspection demo, and pick-and-place demo. Safety behavior is explicit: opening the gate in Auto engages a safety interlock, E-stop latches and blocks unsafe controls, reset clears the stop and restores a known closed-gate/home-pose state, and manual behavior stays interlocked when the application is in Auto.

Run it:

```bash
cd autonomous-car-factory-robot-cell
npm install
npm run build
npm run dev
```

## Onshore Rig: Casing Run Simulator

![Onshore Rig Casing Run Simulator](docs/images/onshore-rig-casing-simulator.jpg)

`onshore-rig-casing-simulator` is an educational procedural visualization of an onshore casing-running operation. It combines a finite-state operation cycle with stylized crew, animated hoisting equipment, catwalk, slips, tongs, telemetry, diagnostics, pad minimap, projected hotspots, camera presets, manual equipment controls, and safety/fault scenarios.

The app includes interlocks for Auto/Manual modes, a latched E-stop requiring reset, scenario-driven lighting and fault behavior, tong torque fault behavior, wind and delay states, and responsive mobile drawers for operations, live scene, and data. Verification screenshots and implementation details are included in the project folder.

Run it:

```bash
cd onshore-rig-casing-simulator
npm install
npm run verify
npm run dev
```

## Asterion H-01 Luxury Skeleton Watch

![Asterion H-01 watch hero](docs/images/asterion-h01-watch.jpg)

![Asterion H-01 exploded watch layers](docs/images/asterion-h01-watch-exploded.jpg)

`luxury-skeleton-watch` is the watch project: a procedural luxury skeleton watch web app branded Asterion H-01. It uses React, TypeScript, React Three Fiber, Drei, and Three.js to build the watch from code, including case, lugs, bezel, sapphire, dial, hands, bridges, gears, rotor, jewels, screws, crown, pushers, strap, and caseback.

The calibre is not just decorative. The app includes openworked movement layers, a mainspring barrel, meshed train wheels, visible pivot jewels, keyless works, a tourbillon-style escapement, chronograph controls, GMT/date/moon/power-reserve complications, case finish switching, strap swatches, crown modes for winding and hand-setting, and an exploded mode that separates crystal, bezel, dial, hands, movement, and caseback into a readable layer stack.

The UI is built for inspection on desktop and mobile: orbit and zoom controls, responsive side/bottom control surfaces, hover/tap labels, camera reframing, calibre tour buttons, animation pause, and collision-aware annotations. The source folder also carries its own MIT license.

Run it:

```bash
cd luxury-skeleton-watch
npm install
npm run lint
npm run build
npm run dev
```

## Downtown Houston 3D City Explorer

![Downtown Houston 3D City Explorer](docs/images/downtown-houston-3d-city-explorer.png)

`downtown-houston-3d` is a navigable procedural miniature of downtown Houston built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei, and post-processing. It opens directly into the live city scene rather than a landing page.

The scene includes a dense office core, Buffalo Bayou, trails, bridges, a moving boat, Main Street light rail stations and train, Theater District blocks, Discovery Green-inspired park space, convention facilities, arena and ballpark districts, Market Square, City Hall, POST-inspired structures, roads, sidewalks, crosswalks, traffic lights, storefronts, skybridges, rooftop equipment, and animated city life.

The explorer UI controls real scene state: traffic flow, transit routes, pedestrian density, building labels, district boundaries, day/night cycle, time of day, simulation pause/resume, and five camera modes including skyline, street walk, drone orbit, transit follow, and night flyover. A reduced renderer is available with `?quality=low` for constrained WebGL environments.

Run it:

```bash
cd downtown-houston-3d
npm install
npm run lint:types
npm run build
npm run dev
```

## Neon Loft Life

![Neon Loft Life](docs/images/neon-loft-life.png)

![Neon Loft Life character studio](docs/images/neon-loft-life-character-creator.png)

`neon-loft-life` is a browser-based 3D life-simulation vertical slice built with React, TypeScript, Vite, React Three Fiber, Three.js, and Zustand. The enhanced build adds a five-stage character studio, live 3D resident preview, furniture-aware A* pathfinding, route replanning, and dynamic household persistence while keeping the loft, furniture, characters, HUD panels, object interactions, and build/buy systems procedurally modeled.

The simulation includes Nova, Jax, Maya, and created residents with independent needs, moods, traits, skills, relationships, action queues, contextual autonomy, time controls, bills, remote-work income, save/load persistence, and responsive desktop/mobile controls. Build/buy mode supports catalog filtering, prices, grid snapping, rotation, move/sell/cancel behavior, obstacle-aware placement, and navigation obstacle updates.

Run it:

```bash
cd neon-loft-life
npm install
npm test
npm run lint
npm run build
npm run dev
```

## Repository Layout

```text
.
├── aether-737-visualizer-fixed/
├── autonomous-car-factory-robot-cell/
├── autonomous-megaport-terminal/
├── autonomous-semiconductor-fab-cleanroom/
├── docs/
│   ├── images/
│   └── index.html
├── downtown-houston-3d/
├── gpt-5.6-latent-engine/
├── luxury-skeleton-watch/
├── neon-loft-life/
├── onshore-rig-casing-simulator/
├── scripts/
└── x-demos/
```

Each project is independently runnable. There is no root monorepo package manager contract yet; enter the project folder you want, install dependencies there, and run that folder's scripts.

## Notes For Public Repo Hygiene

- `node_modules/`, `dist/`, local logs, duplicate archives, and MP4 exports are intentionally ignored.
- The source lockfiles are kept so each app can be reproduced independently.
- Still images in `docs/images/` are included so the GitHub README has durable previews for every project.
- `x-demos/` keeps lightweight demo metadata and still frames; large video exports are not tracked.
- Most apps are showcase/benchmark demos and should be treated as visual simulations, not certified engineering tools or field procedures.
