# Autonomous Car Factory Robot Cell

A procedural Three.js industrial simulation built with Vite. It models a six-axis robot, indexed automotive conveyor, unfinished chassis, safety fencing, clamp banks, welding and inspection effects, pick-and-place handling, live HMI telemetry, diagnostics, minimap, component hotspots, safety interlocks, and manual joint jogging.

## Requirements

- Node.js 20.19+ or 22.12+
- A modern browser with WebGL 2 enabled

## Run locally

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

## Operator controls

The desktop HMI exposes Start, Pause/Resume, Reset, Emergency Stop, Auto/Manual, safety-gate control, audio mute, task selection, simulation speed, six camera modes, all six joint jog axes, and manual tool actuation.

On screens 820 px wide or narrower, the main scene remains unobstructed and a fixed bottom navigator opens one full-width HMI drawer at a time:

- **SCENE** — unobstructed 3D cell
- **CONTROL** — cycle, safety, speed, camera, and manual-jog controls
- **DATA** — telemetry, joint angles, and live minimap
- **LOG** — diagnostics event stream

The close button in any mobile drawer returns to the scene.

## Safety behavior

- Opening the gate in Auto immediately engages `SAFETY INTERLOCK` and inhibits robot, conveyor, scanner, particles, clamps, and cycle time.
- Switching from Manual to Auto while the gate is open also engages the interlock.
- Closing the gate restores the interrupted operation when safe.
- Emergency Stop latches `E-STOP`, disables mode switching and all manual-jog/tool controls, and cannot be bypassed through the application API.
- Reset is required to clear E-stop and restores a closed gate, Auto mode, home robot pose, clean chassis, released clamps, cleared effects, and fresh diagnostics.

## Task programs

- **Full auto cycle** — arrival, positioning, clamping, scan, 12 welds, 12-point inspection, release, exit, and automatic next-chassis indexing.
- **Welding demo** — fixture clamp, 12 weld targets, effects, release, and return to ready.
- **Inspection demo** — prepared welds, 12-point inspection, pass result, release, and return to ready.
- **Pick-and-place demo** — acquire a bracket, transfer it, mount it on the chassis, release it, and return home.

## Keyboard shortcuts

- `Space` — Pause/Resume
- `R` — Reset
- `1` through `6` — Overview, Robot, Conveyor, Top-down, Tool, and Cinematic cameras

All geometry, textures, labels, particles, and audio are generated locally in code. No external models, textures, fonts, or paid assets are required.
