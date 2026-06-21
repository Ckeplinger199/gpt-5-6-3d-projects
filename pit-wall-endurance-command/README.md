# Pit Wall: Endurance Command

A full-screen, interactive 3D endurance-racing pit wall simulator built with React, Vite, Three.js, React Three Fiber, Drei, Zustand, and TypeScript.

The first frame places the operator behind a live engineering console at Circuit de la Sarthe. Eight simulated cars circulate outside the wall while timing, telemetry, strategy, radio, weather, camera feeds, and pit operations all read from the same race-state model.

## Run locally

Prerequisite: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, `http://localhost:4173`.

Production build and preview:

```bash
npm run build
npm run preview
```

## Controls

Select any car from the timing tower to bind the telemetry panels, onboard feed, track camera, warnings, radio, and pit controls to that car.

Use **Call Pit Stop** to request a stop. The selected car completes the visible straight, enters the pit lane, stops on the marks, receives tires/fuel/energy service, is released, and rejoins. The UI and 3D scene expose the Entry, Box, Service, Release, and Exit phases.

Camera modes are Pit Wall, Trackside, Pit Box, Onboard, and Free Inspect. Race-control actions include Night, Rain, Yellow, Safety Car, Fastest Lap, Pit Window, and Focus Car. The speaker button enables synthesized pass-by engine audio after a browser user gesture.

## Implemented

- Seated pit-wall camera, three glowing engineering monitors, timing tower, radios, laptops, notes, keyboards, cables, headsets, tire stacks, pit board, floodlights, garage structures, and reflective track/pit surfaces.
- Eight deterministic Hypercar and LMGT3 entries with unique numbers, drivers, liveries, pace, fuel, energy, tire state, temperatures, lap data, and warnings.
- Real 3D race traffic with headlights, brake lights, light streaks, spray, variable gaps, class-specific silhouettes, and clickable cars.
- A complete state-driven pit sequence with an animated crew, tires, jacks, fuel operator, release signal, timer, service-plan selection, and coherent telemetry changes.
- A true secondary Three.js scene/camera rendered into the console’s onboard monitor, plus a full-screen camera attached to the selected car in the primary world.
- Live telemetry, lap timing, sector timing, gaps, RPM LEDs, throttle/brake, tire degradation, fuel, energy, brake/engine temperatures, warning logic, and contextual radio traffic.
- Night/day lighting, rain particles and lens beads, wet reflections, weather radar, slower wet pace, yellow/SC speed limits, and visible UI state changes.
- Desktop-first command layout with a dedicated compact mobile control/telemetry mode and no page overflow at 430 × 932.
- Tasteful scanlines, monitor texture animation, loading sequence, camera damping, and optional synthesized engine/doppler audio.

## Verification

The checked-in `verification/` images were captured from the running app with Chromium/Playwright and cover the default desktop pit-wall view, daylight transition, rain, trackside, onboard, live pit service, and the 430 × 932 mobile layout. The browser pass also checked eight-car selection binding, Safety Car pace reduction, complete pit-phase progression, service telemetry resets, and the absence of mobile page overflow.

## Intentional simplifications

The cars and crew are original procedural geometry rather than licensed CAD cars or motion-captured humans. The visible straight is a compact representation of a full endurance circuit while lap timing models the complete lap. One shared pit box services one team car at a time. Rain and spray are performant particles/reflection layers rather than a fluid simulation, and the engine sound is synthesized in-browser instead of using copyrighted recordings.
