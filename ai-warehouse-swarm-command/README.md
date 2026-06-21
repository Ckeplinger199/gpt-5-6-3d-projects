# AI Warehouse Swarm Command

A browser-only 3D fulfillment-center simulator built with React, TypeScript, Vite, Three.js, and React Three Fiber. It opens directly into a live command surface where 36 autonomous mobile robots receive work, route through warehouse aisles, avoid local conflicts, manage battery state, charge, recover from disruptions, and fulfill a changing order queue.

![AI Warehouse Swarm Command](docs/verification.png)

## Run locally

Requirements: Node.js 22.12 or newer, npm 10 or newer, and a browser with WebGL enabled.

```bash
npm install
npm run dev
```

Vite prints the local development URL, normally `http://localhost:5173`.

For a production build:

```bash
npm run build
npm run preview
```

The compiled app is written to `dist/`. Assets use relative paths, so the build can be hosted below a domain subpath.

## Operator controls

- Drag to orbit, right-drag to pan, and use the wheel or trackpad to zoom. Use **Fit view** to restore the responsive warehouse framing.
- Click an AMR to inspect its task, battery, speed, ETA, assigned order, route nodes, completed work, and status history.
- Click an order to highlight its path and inspect its assigned robot.
- Toggle routes, congestion heat, robot IDs, batteries, task assignments, and the overhead route grid.
- Pause, resume, reset, and select 0.5×, 1×, 2×, or 4× simulation speed.
- Inject a rush order, aisle blockage, charger outage, robot failure, or peak-demand surge.
- On tablet and mobile, use the bottom command dock to open scrollable Operations, Inspector, and Event Log drawers. Escape and the backdrop close an open drawer.

## Simulation model

The local simulation engine includes:

- Priority-aware task assignment based on route distance, battery reserve, and robot availability.
- A* navigation over a warehouse graph with one-way corridor penalties, blocked-aisle handling, congestion-weighted route costs, and failed-robot avoidance.
- Continuous acceleration/deceleration, local separation and yielding, visible rerouting, and blocked states.
- Battery drain, charger reservation, automatic low-battery dispatch, charging, and task resumption.
- Live receiving, storage, packing, shipping, restricted, and charging zones.
- Dynamic throughput, latency, congestion, battery-risk, utilization, and swarm-health metrics.
- Plain-language operational events for assignments, disruptions, recoveries, and demand changes.

## Performance and resilience

- The 3D scene is lazy-loaded so the command shell can initialize independently.
- Three.js and React Three Fiber are split into bounded production chunks; the build completes without the previous large-chunk advisory.
- Congestion heat uses instanced geometry rather than one draw call per cell.
- Compact devices use a capped device-pixel ratio and omit expensive real-time shadows.
- Paused scenes switch to demand rendering.
- A WebGL fallback explains how to recover when browser acceleration is unavailable.
- Reduced-motion preferences disable decorative pulses, spinner motion, camera damping, and drawer transitions.

## Project structure

```text
src/
  components/
    CommandInterface.tsx   KPIs, controls, queue, inspector, responsive drawers
    WarehouseScene.tsx     React Three Fiber scene, robots, overlays, responsive camera
  simulation/
    engine.ts              Scheduler, navigation, robot dynamics, disruptions, metrics
    layout.ts              Warehouse geometry and navigation graph
    types.ts               Simulation domain types
    SimulationContext.tsx  Engine lifecycle and React snapshot bridge
  App.tsx                  Responsive shell and lazy scene loading
  main.tsx                 Application entry point
  styles.css               Desktop, tablet, mobile, focus, and reduced-motion styling
```

Detailed verification results are in [`VERIFICATION.md`](VERIFICATION.md).
