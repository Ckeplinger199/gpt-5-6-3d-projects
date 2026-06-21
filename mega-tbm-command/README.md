# Mega Tunnel Boring Machine Command

A self-contained, real-time 3D tunnel boring machine operator simulator built with React, TypeScript, Vite, React Three Fiber, Three.js, Zustand, and procedural geometry/textures.

This is an operational simulation interface rather than a landing page. It opens directly into an active 11.8 m-class shield TBM boring through a mixed-face tunnel, with coupled machine state, selectable geology, animated excavation systems, lining-ring construction, engineering overlays, camera presets, alarms, faults, and rescue behavior.

## Run locally

Requirements:

- Node.js 20 or newer
- npm 10 or newer
- A modern browser with WebGL 2 support

```bash
npm install
npm run dev
```

Vite prints the local URL when it starts, commonly `http://localhost:5173`.

Production build:

```bash
npm run build
npm run preview
```

The project has no backend and makes no required network requests at runtime. Machine meshes, workers, tunnel lining, geology, wear marks, hazard markings, and surface textures are generated procedurally in code.

## Operator workflow

The machine starts in **Boring Mode** with the cutterhead, screw conveyor, muck belt, thrust system, dust field, alignment lasers, and telemetry already active.

1. Start or stop the TBM from the right command panel.
2. Leave automatic control enabled or switch to manual control to set cutterhead RPM, thrust, and conveyor speed.
3. Change the geology model to soft clay, sand, mixed face, hard rock, or water-bearing ground.
4. Watch torque, face pressure, spoil generation, conveyor load, water inflow, alignment error, wear, and health respond together.
5. Trigger a lining-ring build. Excavation stops, jacks reset, the erector rotates and places eight segments, grout indication fills, and the ring counter increments. The machine resumes only when it was running before the build.
6. Inject faults from the Faults tab, use the overlays and subsystem details to diagnose them, clear faults, and enter Fault Recovery Mode when needed.
7. Activate Rescue Mode to stop excavation, change the lighting, prioritize ventilation, show the evacuation route, focus the rear gantry/refuge area, and write a critical event to the log.
8. Use Reset to restore the commissioned mixed-face starting state for another run.

## Simulation modes

- **Boring** — cutterhead, thrust, face pressure, spoil generation, screw extraction, belt transport, and chainage advance are coupled.
- **Ring Build** — cutterhead and extraction ramp down; jacks retract; the segment erector performs an eight-piece sequence; annulus grout fills; ring count increments.
- **Inspection** — cutterhead/support components are separated slightly, the shield becomes a cutaway, technical labels and force/material overlays are emphasized, and the technical camera is selected.
- **Rescue** — machine stops, red emergency lighting engages, ventilation is prioritized, the refuge chamber is highlighted, and the evacuation path is displayed.
- **Fault Recovery** — production is held at reduced/standby loading while the operator diagnoses and clears active faults.

## Fault model

The Faults tab supports:

- Water ingress
- Conveyor jam
- Cutterhead torque spike
- Disc cutter wear
- Alignment drift
- Ground pressure surge
- Pump failure
- Ventilation alarm

Faults are not cosmetic. They alter the state model and visible scene. Examples:

- A conveyor jam stops material transport, increases muck holdup and cutter loading, and lowers machine health.
- Water ingress and pump failure increase inflow and show water droplets/pooling.
- A torque spike raises load indication and can trigger sparks.
- Cutter wear changes tool condition and the cutter heatmap.
- Alignment drift separates the current laser path from the target line.
- Ground-pressure surge raises the pressure field and face loading.
- Ventilation alarm lowers normal airflow and enables emergency route guidance.

## Geology model

Each geology profile has different hardness, abrasivity, permeability, density, baseline face pressure, nominal advance rate, and procedural strata colors. Automatic control retunes the RPM, thrust, and conveyor targets for the selected ground.

The state model couples:

- Cutterhead RPM and thrust to advance rate
- Ground hardness and abrasivity to torque and wear
- Permeability and face pressure to water inflow
- Excavation volume and ground density to generated spoil mass
- Conveyor speed/capacity to extraction rate and muck buildup
- Muck buildup and faults back into torque, advance, and health
- Alignment drift and automatic correction to steering error

The equations are designed for an engaging engineering simulation and plausible system interactions. They are not field-control algorithms and must not be used for real TBM operation or safety decisions.

## 3D systems included

- 11.8 m rotating cutterhead with 47 individual disc cutters, scraping arms, openings, torque ring, main bearing, and drive support
- Circular shield skin, excavation chamber, operator cabin, structural ribs, and 12 animated hydraulic thrust jacks
- Eight-segment precast lining ring, stored segments, rotating/telescoping erector, clamp, and grout indication
- Pressure screw conveyor with animated helix and spoil particles
- Rear muck conveyor with animated belt texture, rollers, and material chunks
- Multiple rear gantry frames, catwalks, rail bogies, switchgear, pumps, grout equipment, pipes, hoses, ventilation duct, lights, rescue chamber, and survey hardware
- Concrete tunnel lining, rail track, layered excavation face, scale workers, dust, sparks, mist/water, emergency beacons, and alignment lasers

## Cameras and navigation

The bottom camera dock provides:

- Full TBM overview
- Cutterhead front
- Excavation face close-up
- Shield and hydraulic jacks
- Segment erector
- Muck conveyor follow camera
- Rear gantry walkthrough
- Tunnel lining inspection
- Technical cutaway
- Cinematic flythrough

For fixed presets, mouse/touch orbit controls remain available after the transition. The conveyor-follow and cinematic cameras are animated automatically.


## Responsive operator interface

The desktop layout keeps telemetry, machine command, camera, overlay, and event-log surfaces visible together. At widths below 1100 px, the telemetry and command panels become dismissible drawers, the event log becomes a bottom sheet, and a compact command bar exposes the primary actions without covering the TBM. Escape closes an open drawer, sheet, or overlay menu. Camera presets remain horizontally scrollable on narrow screens, and all compact controls use tap-sized targets.

## Engineering overlays

Use the Overlays menu to toggle:

- Ground pressure field
- Water ingress zones
- Cutter wear heatmap
- Torque load
- Thrust-jack vectors
- Conveyor material flow
- Ring-build progress
- Alignment error and target path
- Ventilation airflow
- Emergency evacuation route
- Component labels

Clickable 3D labels and machine assemblies update the selected-subsystem detail panel.

## Deterministic test hooks

Two hooks are exposed on `window` for automated testing and external inspection:

```js
window.render_tbm_to_text()
```

Returns concise JSON text with the current mode, running state, chainage, RPM, thrust, torque, geology, active faults, ring progress/count, selected camera, overlay state, health, and latest event.

```js
window.advanceTime(10000)
```

Advances the simulation by 10,000 ms using deterministic 500 ms integration steps and returns the resulting state object. Input is clamped to 15 simulated minutes per call.

Example:

```js
console.log(JSON.parse(window.render_tbm_to_text()));
window.advanceTime(32000);
```

## Verification scripts

The checked-in `verification/` directory contains build logs, a browser smoke report, and screenshots.

The primary browser smoke script uses Chromium through Puppeteer and validates start/stop, chainage advance, camera switching, overlay toggles, a complete lining-ring sequence, conveyor-jam response, rescue mode, WebGL canvas creation, console output, failed requests, and HTTP errors.

The responsive smoke script additionally exercises all setpoint sliders, five geology models, five simulation speeds, three operator modes, ten camera presets, eleven overlays, eight fault injectors, reset behavior, the stopped-ring-build regression, and these required viewports: 1440 × 900, 1280 × 800, 768 × 1024, 1024 × 768, 390 × 844, and 844 × 390.

On Linux with a desktop session:

```bash
TBM_HEADED=1 npm run smoke
npm run smoke:responsive
```

On a headless Linux machine with Xvfb:

```bash
TBM_HEADED=1 xvfb-run -a npm run smoke
xvfb-run -a npm run smoke:responsive
```

`CHROMIUM_PATH` and `TBM_URL` may be supplied to override the browser executable or page URL. The responsive suite expects a running local server unless `TBM_URL` is provided.

Optional screenshot capture:

```bash
xvfb-run -a node scripts/capture-state.mjs overview
xvfb-run -a node scripts/capture-state.mjs ring
xvfb-run -a node scripts/capture-state.mjs rescue
```

## Project structure

```text
src/
  components/scene/     Procedural 3D machine, tunnel, effects, and cameras
  components/ui/        Operator panels, telemetry, controls, docks, and log
  data/                 Geology, fault, overlay, and subsystem definitions
  hooks/                Real-time simulation loop
  store/                Coupled simulator state and operator actions
  types/                TypeScript domain types and window hook declarations
  utils/                Procedural geometry, textures, and formatting
scripts/                 Browser smoke and screenshot tools
verification/            Generated test logs, state report, and visual checks
```

## Performance notes

The default desktop app uses antialiasing, dynamic lighting, shadows, instanced particles, and a high-detail procedural scene. At widths below 1100 px it automatically lowers pixel ratio and disables dynamic shadows while keeping the mechanical systems and telemetry live. The `?smoke=1` flag applies the same reduced rendering profile for automated browser checks; `?static=1` also suspends the real-time loop for deterministic responsive screenshots.

The production JavaScript bundle is intentionally front-loaded because the first screen is the complete Three.js command simulator rather than a shell with deferred routes. The verified build is about 1.20 MB raw and 333 KB gzip, which is reasonable for the immediate WebGL scene and avoids a loading transition between the HUD and machine.
