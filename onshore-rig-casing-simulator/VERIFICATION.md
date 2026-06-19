# Verification

Completed in the build environment on June 19, 2026.

## Commands passed

- `npm run dev -- --host 127.0.0.1` started Vite and served the real application entry point with the expected page title.
- `npm run verify` passed. It runs `node scripts/verify-logic.mjs` followed by `vite build`.
- The final Vite build transformed 40 modules and produced the production bundle without build warnings.

There is no standalone lint script in this dependency-light project; no lint dependency was added solely for this polish pass.

## Logic verification

The maintained verification script validated:

- 24 procedural casing joints and 7 coordinated crew avatars.
- Multiple complete automatic casing cycles, joint-count progression, and casing-depth growth.
- Staging, pickup, hoisting, stabbing, tong makeup, tool release, lowering, slips, and cycle completion.
- Duplicate Start rejection and idle Pause interlock.
- Tong torque fault latching and selective manual tong release.
- Dynamic high-wind hold behavior.
- Emergency-stop motion freeze plus scenario, mode, speed, and Start interlocks.
- Immediate red/bright emergency warning beacon state.
- Well-control alert and safety stand-down behavior.
- Explicit Manual-mode staging and every manual equipment action.

## Rendered browser verification

The built app was exercised in Chromium with software WebGL at 1536 × 960 and 390 × 844.

The browser pass confirmed:

- WebGL initialized without the fallback and rendered a nonblank, full-viewport canvas.
- The document had no horizontal or vertical viewport overflow at either size.
- All nine camera presets selected distinct views; mouse orbit switched correctly to Free Orbit.
- Start, Pause, Resume, Reset, E-Stop, speed, mode, scenario, synthesized-audio, and hotspot controls responded through the rendered UI.
- Every manual equipment button affected simulation state in Manual mode and remained interlocked in Auto mode.
- Tong-fault release, E-Stop reset behavior, high-wind/safety scenarios, and disabled-state feedback worked through the UI.
- Mobile OPS and DATA drawers opened, closed, and returned to the unobstructed LIVE SCENE; camera selection closed the OPS drawer automatically.
- The default overview, rig-floor operation, power-tong makeup, and wellbore cutaway were visibly framed. The cutaway showed the live casing string and depth marker after three joints.

No application console errors, page errors, or relevant deprecation warnings remained. Chromium emitted only `GPU stall due to ReadPixels` performance warnings while the software WebGL test runner captured screenshots. Those messages are environment-specific screenshot-readback warnings and do not originate from the app.

## Screenshots

- `verification-screenshots/desktop-overview.png`
- `verification-screenshots/desktop-rig-floor.png`
- `verification-screenshots/desktop-power-tongs.png`
- `verification-screenshots/desktop-wellbore.png`
- `verification-screenshots/mobile-overview.png`

## Remaining blockers

None for the intended educational simulator scope.
