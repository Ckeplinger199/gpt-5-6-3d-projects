# QA Report

This report covers the second-pass completion and polish run. Validation used the generated production bundle in Chromium with a real WebGL context under a virtual display. The Vite development server was also started locally and returned HTTP 200 from its advertised URL.

## Build and runtime validation

- `npm run check`: passed (`vite build`, 40 modules transformed)
- `npm run dev -- --host 127.0.0.1`: started successfully
- Production canvas at 1440 × 1000: initialized and nonblank
- Desktop render probe: 3,580 draw calls, 178,944 triangles, 520 points, and 420 lines
- Runtime page errors: none
- Runtime console errors or warnings: none
- HMI, minimap, diagnostics log, projected hotspots, and WebGL renderer: initialized
- Source scan found no TODOs, debug logging, fake placeholders, or disabled core implementations

## Browser UI validation

A total of 137 automated browser assertions passed across four UI-driven suites:

- 57 line-control, scenario, selector, camera, panel, and responsive-state checks
- 37 manual material handling, queue, hold, E-stop, and hotspot checks
- 26 autonomous cycle, maintenance, contamination, rework, animation, and telemetry checks
- 17 safety-edge checks for manual/automatic interlocks, contamination hold ownership, and mid-scan inspection overrides

Every primary control was exercised through the rendered HMI: Start, Pause/Resume, Reset, Emergency stop, Auto dispatch, Follow FOUP, speed, all six scenarios, contamination, maintenance, all seven camera buttons, FOUP/tool/robot/recipe selectors, dispatch, four robot jog controls, wafer pick/place, force HOLD, release/PASS, section toggles, panel collapse, and projected hotspots.

## Autonomous workflow validation

A deterministic five-cycle run completed without stalling and traversed:

1. LOT ARRIVAL
2. LOAD PORT DOCKING
3. WAFER LOAD
4. PROCESSING
5. METROLOGY
6. INSPECTION
7. SORT / DISPATCH
8. CYCLE COMPLETE

The run exercised lithography, etch, deposition/CVD, and CMP routes. It also confirmed live lithography exposure, etch plasma, deposition growth, CMP rotation, metrology scan, AOI scan, articulated robot motion, AMHS carrier motion, and visible wafer transfer.

The first lot was forced to REWORK, retained its original lot ID, returned to lithography, passed on its second cycle, and drained its queue entry. The active-wafer registry never exceeded one wafer, and the AMHS queue returned to zero.

## Manual operation and state safety

- Manual pick travels along the real AMHS route, docks, opens the correct FOUP, and transfers one visible wafer.
- Manual place always returns that wafer to its source FOUP, even after the operator changes the selected lot.
- A second robot cannot steal a held wafer.
- The FOUP door closes and the carrier lifts clear before returning to cruise, preventing the first-pass track-clearance deadlock.
- Automatic mode and Start remain interlocked while a manual wafer is in flight.
- The active automatic lot and inspection-held lots cannot be manually dispatched or picked away from their safety state.
- Unavailable manual destinations create a visible QUEUED state and queue entry; release and redispatch clear stale queue entries.

## Safety, holds, and failure scenarios

- E-stop latched immediately and froze carrier route position, hoists, robots, tools, scanner effects, airflow animation, and state execution.
- Operational controls disabled while E-stop was latched; Reset restored IDLE, parked carriers, homed robots, and returned tools to READY.
- Pre-dispatch maintenance rerouted a lithography lot to etch.
- Mid-process maintenance queued the active lot; release restarted processing and drained the queue.
- Contamination marked the active lot, raised risk and particle telemetry, and produced a persistent inspection HOLD.
- Purging contamination did not release completed inspection holds or independent operator holds.
- HOLD and REWORK dispositions preserved their original lot identities instead of being silently recycled.
- With all four lots held, Start stopped safely in IDLE, preserved all lot IDs, and displayed an operator message. Releasing one lot restored automatic operation.
- HOLD and PASS overrides issued after an AOI scan began still controlled the final disposition for the targeted lot only.

## Camera, canvas, and responsive checks

- Overview, Lithography, AMHS overhead, Wafer robot, Metrology, Top-down map, Cinematic orbit, and Follow FOUP produced distinct camera behavior.
- Leaving Follow FOUP restored standard orbit controls.
- The canvas stayed nonblank with visible scene geometry from default and alternate cameras.
- The active lithography frame retained its scanner/process visuals while paused.
- Desktop viewport: 1440 × 1000, no document overflow or major overlay collisions.
- Mobile viewport: 390 × 844, no horizontal or vertical document overflow.
- Mobile HMI height: approximately 48 d.v.h.; the main scene remains visible above the control sheet.
- Mobile selects use a 16 px font, primary touch targets are at least 40 px, and compact camera buttons are 38 px.
- Mobile top-down framing shows the complete fab footprint; the compact lithography camera now shows the tool exterior and load-port area instead of clipping through neighboring equipment.
- The lowest manual controls remained scroll-reachable on the mobile sheet.

## Final status

No relevant console warning, page error, failed assertion, known core-control placeholder, or unresolved functional blocker remained in the final validation build.
