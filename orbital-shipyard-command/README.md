# Orbital Shipyard Command

A real-time orbital construction command simulator built with React, TypeScript, Vite, React Three Fiber, and Three.js. The entire shipyard, planet, traffic, machinery, and operations interface are generated locally—there is no backend and no required external asset pipeline.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

Create a production build with:

```bash
npm run build
npm run preview
```

## Controls

- **Overview / Hull inspection:** left-drag to orbit, right-drag to pan, and use the wheel to zoom.
- **Drone follow:** select a drone, then choose the Drone camera. With no drone selected, the camera follows Drone C-01.
- **Docking approach:** drag to look; use `W/A/S/D` to translate, `R/F` to move vertically, and `Q/E` to roll.
- **Cinematic flyby:** follows an automated orbital camera path around the drydock.
- **Selection:** click the hull, drones, robotic arms, ships, tugs, modules, arrays, radiators, drydock, or EVA workers for live telemetry.
- **Simulation:** pause/resume, reset the yard, select 0.25×–16× speed, toggle tactical overlays, or inject incidents from the object-inspector panel.
- **Compact layouts:** use the Operations, Inspector, and Event Log drawer buttons on tablet and mobile; press `Escape` to close an open drawer.

## Live systems

- Autonomous drones collect parts and travel between storage and assembly nodes.
- Fabrication arms articulate, weld hull seams, and react to load-shedding events.
- Cargo traffic approaches, docks, unloads, enters holding patterns, and departs.
- Tugs escort a propulsion module into the construction volume.
- Assembly progress, power load, thermal risk, hull integrity, delayed work, and alert state update continuously.
- Micrometeor strikes, drone malfunctions, docking delays, power overloads, coolant leaks, and priority build orders alter the simulation and event stream.
- Power, route, assembly, thermal, collision, and docking overlays visualize operating state in the 3D scene.

## Rendering and performance

Desktop hardware uses the cinematic renderer with shadows, bloom, and vignette. Compact viewports, reduced-motion preferences, and low-memory devices automatically use a lighter renderer while preserving the full simulation and control surface.

Use `?quality=low` to force the performance renderer or `?quality=high` to force the cinematic renderer. When WebGL 2 is unavailable, the app displays a recoverable renderer message instead of a blank canvas.
