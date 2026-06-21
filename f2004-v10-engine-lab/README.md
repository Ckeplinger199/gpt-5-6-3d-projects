# F2004 V10 Engine Lab

A self-contained React, TypeScript, and Three.js engineering simulator inspired by the Ferrari F2004 / Tipo 053 era. The model is procedural and simulation-driven rather than a static viewer: crank rotation drives ten piston and rod assemblies, four-stroke cycle position drives valve and ignition events, and operating load changes the intake, exhaust, fluid systems, telemetry, thermal state, and synthesized sound.

> This is an independent educational visualization. It is not affiliated with Ferrari S.p.A., and it is not a dimensionally exact CAD model or a source of proprietary Ferrari data.

## Run locally

Requirements: Node.js 18 or newer, npm, and a browser with WebGL2 and Web Audio support.

```bash
npm install
npm run dev
```

Vite prints the local URL; the default is normally `http://localhost:5173`.

Production build and preview:

```bash
npm run build
npm run preview
```

The browser requires a user gesture before Web Audio can start. Use **Start Engine** or hold **Starter** to enable sound. The rest of the simulator remains functional when audio is unavailable or muted.

## What is simulated

- Ten cylinders arranged in two 90-degree banks with transparent cutaway sleeves
- Crank-slider piston motion, articulated connecting rods, crank throws, counterweights, flywheel, clutch interface, and gearbox coupling
- Dual-overhead-cam visual architecture with four valves and springs per cylinder
- Valve lift tied to each cylinder's 720-degree four-stroke cycle position; cams rotate at half crank speed
- Individual intake trumpets, throttle plates, fuel rails, injectors, spark events, and airflow/fuel particles
- Ten primary exhaust headers, collectors, moving exhaust pulses, and load-dependent thermal glow
- Oil and coolant galleries, pump indicators, system particles, pressure/level behavior, and coolant-leak visualization
- ECU and sensor harness, engine mounts, rear subframe, carbon airbox, and dyno-cell context
- Starter cranking, ignition light-off, throttle response, target RPM, limiter behavior, spin-down, stalling, and emergency shutdown
- Live estimates for power, torque, airflow, fuel rate, lambda, cylinder balance, vibration, health, and temperatures
- Runtime Web Audio synthesis for starter whine, V10 engine layers, throttle bark, limiter cut, misfire stumble, and shutdown spin-down

## Controls and layout

The desktop layout keeps the engine controls, telemetry, cameras, overlays, faults, and event log visible around the 3D scene. On tablet and mobile, those surfaces become closeable **Control**, **Data**, and **Inspect** drawers so the engine remains usable instead of being covered by fixed panels. Escape and the background scrim close an open drawer.

The control panel provides:

- Start/stop and a true hold-to-run external starter
- Pause/resume, 0.5×, 1×, and 2× simulation speed, plus a cold **Reset Lab** action
- Throttle and target-RPM controls
- Idle, race, qualifying, dyno, and diagnostic maps
- Cylinder selection and selected-cylinder misfire injection

Camera stations:

- Full engine
- Top intake
- Crankshaft cutaway
- Valve-train closeup
- Exhaust heat
- Dyno cell
- Exploded technical view

Visualization overlays independently control airflow, fuel flow, spark timing, exhaust pulses, oil pressure, coolant temperature, thermal stress, firing order, and component labels.

The 3D canvas supports orbit and zoom interaction. Camera presets preserve subject framing on wide, tablet, and portrait displays.

## Fault injection

Available faults:

- Over-rev event
- Oil-pressure drop
- Coolant leak
- Selected-cylinder misfire
- Exhaust overheating
- Sensor failure
- Valve-float warning
- Bearing-wear risk
- Emergency shutdown

Faults alter the same live state consumed by the scene, telemetry, health model, event log, and audio. For example, a misfire suppresses the selected cylinder's ignition and exhaust event, degrades cylinder balance and output, increases vibration, and changes the sound cadence. Oil, coolant, and exhaust faults change their corresponding pressure or temperature trends. **Reset Faults** clears injected faults without resetting the complete lab.

## Testing hooks

The following browser hooks are installed after the app mounts:

```js
window.render_engine_to_text()
```

It returns a JSON string representing the current simulation state, including running and ignition state, phase, RPM, throttle, mode, power estimates, mechanical angles, temperatures, oil pressure, active faults, overlays, selected camera/cylinder, current firing cylinder, health, pause state, and simulation speed.

Example:

```json
{
  "engineRunningState": true,
  "phase": "RUNNING",
  "rpm": 15120,
  "targetRpm": 17200,
  "throttle": 0.64,
  "throttlePercent": 64,
  "mode": "race",
  "power": {
    "horsepower": 721.5,
    "torqueNm": 339.1
  },
  "mechanical": {
    "crankAngleRad": 2.91315,
    "cycleAngleDeg": 526.482
  },
  "temperatures": {
    "oil": 93.2,
    "coolant": 102.8,
    "exhaust": 876.4,
    "exhaustGas": 876.4
  },
  "oilPressure": 7.4,
  "activeFaults": [],
  "selectedCamera": "full",
  "selectedCylinder": 1,
  "currentFiringCylinder": 6,
  "engineHealth": 100,
  "healthStatus": "NOMINAL",
  "simulationPaused": false,
  "simulationSpeed": 1
}
```

```js
window.advanceTime(milliseconds)
```

This advances the deterministic simulation in bounded integration steps and returns the same JSON string. It is useful for browser automation without waiting in real time. Audio follows the new state on the next rendered frame.

## Engineering assumptions

Ferrari's public F2004 specification is used as the performance anchor: a rear-longitudinal 90-degree V10 of 2,997 cc, rated at 636 kW / 865 hp at 18,300 rpm, with dual overhead camshafts, four valves per cylinder, and dry-sump lubrication.

The exact Tipo 053 crankshaft geometry, firing sequence, cam profiles, injection maps, and thermal-management data are not public in sufficient detail for a faithful digital twin. The lab therefore uses these explicit assumptions:

1. **Even-fire cycle:** ten combustion events are spaced 72 crank degrees apart across the 720-degree four-stroke cycle.
2. **Firing sequence:** `1-6-5-10-2-7-3-8-4-9`, selected as a plausible bank-alternating sequence for stable visual and acoustic cadence. It is not claimed to be Ferrari's proprietary sequence.
3. **Cylinder numbering:** cylinders 1–5 are the left bank and 6–10 are the right bank when viewed from the gearbox/rear toward the front of the engine.
4. **Kinematics:** bore/stroke proportions, rod length, crank radius, bank spacing, and component dimensions are tuned for clarity and plausible packaging rather than production dimensions.
5. **Valve events:** smooth mathematical lift windows approximate high-speed naturally aspirated race-engine behavior. Valve timing is illustrative, not measured Tipo 053 data.
6. **Power model:** horsepower and torque are calibrated engineering-style estimates around the 865 hp at 18,300 rpm reference, not historical dyno traces.
7. **Thermal and fluid model:** temperatures, pressure, flow, wear, and health use responsive lumped-parameter approximations designed to make operating choices and faults legible in real time.
8. **Audio:** all sound is synthesized at runtime with Web Audio oscillators, noise, filters, waveshaping, and gain envelopes. No recorded Ferrari audio is distributed.

## Architecture

- `src/engine/simulation.ts` — deterministic engine state, kinematics, operating modes, telemetry, faults, event log, and test serialization
- `src/engine/audio.ts` — Web Audio synthesis with pause, limiter, throttle, starter, and fault-dependent modulation
- `src/engine/hooks.ts` and `src/engine/window-hooks.ts` — React subscription and browser automation hooks
- `src/scene/EngineScene.tsx` — R3F canvas, lighting, responsive camera rig, orbit controls, capture bridge, and dyno-cell environment
- `src/scene/EngineAssembly.tsx` plus the assembly modules — procedural crank train, banks, cylinders, intake, exhaust, lubrication/cooling, harness, gearbox, and chassis context
- `src/ui/*` — desktop HUD, responsive drawers, playback controls, telemetry, cameras, overlays, faults, and event log
- `src/styles.css` — desktop engineering HUD, compact drawer layouts, touch targets, focus states, and reduced-motion handling

The simulation lives outside React's render loop. Three.js reads the current mechanical state every frame, while React receives throttled snapshots so telemetry remains responsive without forcing the full interface to rerender at display frequency. The heavy 3D scene is lazy-loaded as a separate production chunk so the UI shell can initialize first.

## Reference material

- Ferrari, F2004 technical specification: https://www.ferrari.com/en-BE/formula1/f2004
- Ferrari, 2004 Formula 1 season archive: https://www.ferrari.com/en-US/formula1/year-2004
- RM Sotheby's, Ferrari Tipo 053 F1 V-10 Show Engine: https://rmsothebys.com/auctions/mo23/lots/n0006-ferrari-tipo-053-f1-v10-show-engine/

No reference images, recordings, or third-party 3D model files are embedded in the application. All visible engine geometry is generated procedurally.
