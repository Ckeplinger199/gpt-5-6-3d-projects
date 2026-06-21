# Second-pass verification report

Validation completed on 2026-06-20 against the final source and production bundle.

## Commands

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5173
npm run check
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Headed Chromium was launched under Xvfb for the WebGL and interaction sweeps. The browser harness exercised controls through DOM/pointer/keyboard input and inspected `window.render_engine_to_text()` after each state change.

## Install and build

- `npm install` passed: 147 packages audited, zero reported vulnerabilities.
- `npm run dev -- --host 127.0.0.1 --port 5173` served HTTP 200 at the expected Vite URL.
- `npm run check` passed with no TypeScript errors.
- `npm run build` passed with 2,186 modules transformed.
- Final production output:
  - UI/application chunk: 201.05 kB, 62.43 kB gzip
  - Lazy-loaded Three.js scene chunk: 889.43 kB, 239.65 kB gzip
  - CSS: 29.81 kB, 7.06 kB gzip
- Vite emitted no chunk-size warning because the heavy 3D scene is isolated in its own lazy-loaded chunk.

## Browser and simulation verification

Final headed-Chromium smoke test:

- Production page returned HTTP 200.
- One real WebGL canvas rendered; the WebGL fallback was absent.
- Engine start reached `RUNNING` at approximately 7,700 rpm.
- A 72% throttle command raised RPM to approximately 15,319 rpm.
- Browser console warnings/errors: none.
- Uncaught page errors: none.
- Failed network requests: none.

The complete control sweep also passed:

- Hold-to-run external starter engaged and released correctly with ignition off.
- Start, operator stop, shutdown spin-down, emergency shutdown, and cold reset changed real simulation state.
- Pause froze real-time state; resume and 0.5×, 1×, and 2× changed playback behavior.
- Throttle and RPM governor inputs changed RPM, horsepower, torque, oil pressure, and temperatures.
- Idle, Race, Qualifying, Dyno, and Diagnostic maps all changed the active mode.
- All seven camera presets updated the camera state.
- All nine overlays toggled their corresponding scene state.
- Cylinder selection and selected-cylinder misfire remained independently latched.
- Over-rev, oil-pressure drop, coolant leak, exhaust overheat, sensor failure, valve float, and bearing wear all changed active-fault state and related telemetry.
- The qualifying limiter engaged at a measured peak of 18,891 rpm.
- A zero-throttle, low-governor race-map condition reached a genuine `STALLED` state.
- Exhaust-overheat injection raised EGT while the fault was active.
- Audio mute state toggled correctly; Web Audio oscillator/gain nodes were created during start-up.
- `window.render_engine_to_text()` returned parseable expanded state.
- `window.advanceTime(ms)` advanced crank/cycle phase deterministically while playback was paused.

## Responsive verification

Closed-layout captures and geometry checks were run at:

- 1440 × 900
- 1280 × 800
- 768 × 1024
- 1024 × 768
- 390 × 844
- 844 × 390

Across all six sizes:

- Body dimensions matched the viewport with no horizontal overflow.
- The WebGL canvas remained present and nonblank.
- No visible buttons were clipped outside the viewport.
- Compact controls met the 36 px minimum test threshold; primary mobile actions are 40–48 px tall.
- No console errors, page errors, or failed requests were captured.

At all four compact sizes, Control, Data, and Inspect opened fully inside the viewport. The left/right sheets scroll when their content exceeds the available height. The engineering sheet's Cameras, Overlays, Faults, and Events tabs all selected the correct tabpanel. Close buttons, Escape, and the backdrop all dismissed the active panel.

A final CSS defect was caught and fixed during this sweep: the compact drawer transition could remain at its off-screen start value even though React had applied `is-open`. The compact sheets now switch visibility deterministically instead of depending on that fragile transition.

## Known constraints

- The scene chunk is intentionally substantial because the procedural engine, R3F, Drei, and Three.js runtime live there. It is lazy-loaded and gzip-compresses to roughly 240 kB.
- WebGL rendering quality and synthesized audio depend on the user's browser, GPU acceleration, and audio-autoplay policy.
- Mechanical dimensions, firing order, maps, and thermal behavior are documented engineering approximations rather than proprietary Ferrari data.
