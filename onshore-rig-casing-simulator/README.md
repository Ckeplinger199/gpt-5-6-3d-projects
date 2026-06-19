# Onshore Rig: Casing Run Simulator

A procedural Three.js industrial visualization of an onshore casing-running operation. The app combines a finite-state operation cycle with coordinated stylized crew, animated hoisting/catwalk/slips/tongs, live telemetry, diagnostics, a pad minimap, projected 3D hotspots, camera presets, manual equipment control, and safety/fault scenarios.

> Educational visualization only. This project is not field training, an operating procedure, or a substitute for qualified personnel and site-specific controls.

## Run locally

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Verify and build

```bash
npm run verify
```

The verification command runs the simulation logic checks and then creates a production build. To run only the build or preview it:

```bash
npm run build
npm run preview
```

## Controls

- **Start / Pause / Reset / E-Stop** control the automated cycle. E-Stop is latched and requires Reset.
- **Auto / Manual** switches between the finite-state workflow and direct equipment control. Manual equipment buttons are intentionally interlocked in Auto mode.
- **Speed** scales machinery, crew, state timing, and effects from 0.25x to 5x.
- **Scenario** changes lighting, wind, delays, visual safety drills, or fault behavior.
- **Camera presets** move around the pad; Cinematic Orbit enables continuous rotation and mouse/touch orbit remains available.
- **Audio** is synthesized in the browser and starts muted.
- On screens 860 px wide or narrower, use **OPS**, **LIVE SCENE**, and **DATA** to open the full-width mobile drawers without obscuring the scene by default.

During a tong torque fault, normal operation stays interlocked while the tong release control remains available in Manual mode. Safety drills and E-Stop also prevent conflicting mode, scenario, and start commands.

## Browser requirements

Use a current browser with WebGL enabled. The app provides a visible fallback message when WebGL initialization fails.

Verification screenshots are in `verification-screenshots/`; detailed results are in `VERIFICATION.md`.
