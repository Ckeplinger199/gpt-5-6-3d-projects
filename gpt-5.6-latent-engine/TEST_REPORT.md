# Validation Report

Run on June 19, 2026 after the second-pass completion and polish work.

## Commands passed

- `node --check` across every JavaScript and MJS source file.
- `npm run validate` using the procedural-world and state-interlock harness.
- `npm run build` with Vite 6.4.3.
- Production preview smoke check after the final build.

## Procedural-world harness

| Check | Result |
| --- | ---: |
| Transformer towers | 12 |
| Reasoning nodes | 55 |
| Multimodal portals | 6 |
| Tool modules | 6 |
| Projected hotspots | 12 |
| Diagnostics events exercised | 21 |
| Sample token throughput | 5,339 tok/s |
| Sample visible particle/node count | 2,635 |
| Sample output coherence | 96% |

The harness exercises all nine manual interventions, emergency styling, world reset, finite live telemetry, and the StateMachine Start/Pause/Resume/E-stop/Reset interlocks. Start cannot bypass Pause/Resume or a latched E-stop, and Reset restores speed and time defaults.

## Browser/UI verification

A live Chromium session with software-rendered WebGL passed 113 assertions at desktop and mobile viewports.

- Desktop: 1280 × 800 and 960 × 640.
- Mobile: 390 × 844.
- The canvas rendered hundreds of thousands of triangles, filled the viewport, and remained nonblank.
- Simulation time and attention-ring rotation advanced while running and froze while paused.
- All eight modes changed live mode state, active subsystems, and camera focus.
- All ten camera buttons framed their intended targets; direct orbit input exited cinematic mode cleanly.
- All nine manual actions executed, logged feedback, and focused the affected subsystem.
- All twelve projected hotspots focused the correct camera target.
- Speed, detail, flow, labels, particles, hotspots, safety, and audio controls changed real application state.
- E-stop locked Start, mode, camera, and simulation controls while forcing the emergency core/safety state.
- Reset restored mode, camera, sliders, visibility, telemetry, diagnostics, and the mobile Scene tab.
- Mobile Scene/Controls/Telemetry panels were mutually exclusive and did not overlap the camera dock.
- No body overflow, failed requests, uncaught page errors, application console errors, or relevant console warnings remained.

## Environment-only warning

Chromium under Xvfb emitted `GPU stall due to ReadPixels` performance warnings while reading the software-rendered framebuffer for verification screenshots. This is a harmless screenshot/driver warning from the test environment, not an application error; it did not occur alongside page errors, failed requests, or WebGL context loss.
