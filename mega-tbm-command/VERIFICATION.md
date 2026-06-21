# Verification Report

Final second-pass verification was performed in the packaged project directory on 2026-06-20.

## Commands executed

```bash
npm install --no-audit --no-fund
npm run dev -- --port 4173
npm run build
npm run preview -- --port 4174
TBM_HEADED=1 TBM_URL='http://127.0.0.1:4174/?smoke=1' xvfb-run -a npm run smoke
TBM_URL='http://127.0.0.1:4174/?smoke=1&static=1' xvfb-run -a npm run smoke:responsive
zip -qr mega-tbm-command-second-pass.zip mega-tbm-command -x 'mega-tbm-command/node_modules/*' 'mega-tbm-command/.git/*'
unzip -t mega-tbm-command-second-pass.zip
# Then, from a clean extraction:
npm install --no-audit --no-fund
npm run build
```

## Package, development server, and production build

- Dependency installation passed with the lockfile unchanged.
- The fresh Vite development server started on port 4173 and returned HTTP 200.
- TypeScript project compilation passed.
- The Vite production build passed.
- The production preview server started on port 4174 and returned HTTP 200.
- No missing imports, build errors, runtime asset dependencies, core `TODO`/`FIXME` markers, or placeholder copy were found.

Production output:

- `dist/index.html`: 0.84 kB, 0.51 kB gzip
- CSS: 26.68 kB, 6.53 kB gzip
- JavaScript: 1,200.69 kB, 332.51 kB gzip

The single initial JavaScript bundle is intentional: the first screen is the complete Three.js simulator and has no route shell to defer. Its gzip size is acceptable for this self-contained WebGL application.

## Package integrity

- The final ZIP excludes `node_modules` and contains 75 project files, including source, lockfile, production output, tests, documentation, and verification artifacts.
- `unzip -t` reported no compressed-data errors.
- A fresh extraction contained no preinstalled dependencies; `npm install --no-audit --no-fund` installed 114 packages and `npm run build` passed independently in that clean directory.

## Production browser and WebGL smoke test

The production build was loaded from the Vite preview server in Chromium under Xvfb with software WebGL.

- WebGL 2.0 context created.
- Internal canvas rendered at 1080 × 675 during the mechanical smoke test.
- Scene rendered nonblank with the shield, cutterhead, tunnel lining, rear systems, labels, and command HUD visible.
- Browser console errors: 0.
- Browser console warnings: 0.
- Failed requests: 0.
- HTTP 4xx/5xx responses: 0.

The automated operational sequence passed these assertions:

1. Initial state was active Boring Mode with nonzero cutterhead RPM.
2. Controlled stop halted the machine and coasted the cutterhead down.
3. Restart resumed chainage advance and loading.
4. The cutterhead camera preset changed the live camera state.
5. The ground-pressure overlay toggled and updated simulator state.
6. Ring Build Mode engaged and the segment sequence visibly progressed.
7. One complete eight-segment ring installed; ring count advanced from 468 to 469.
8. A conveyor jam increased torque from 5.499 to 6.004 MN·m and reduced health from 95.91% to 88.37%.
9. Rescue Mode stopped excavation, selected the rear-gantry camera, enabled ventilation and evacuation overlays, changed scene lighting, and wrote the critical rescue event.

The complete result is stored in `verification/smoke-report.json`.

## Full control and responsive audit

The second browser suite exercised:

- Three manual setpoint sliders
- Five geology profiles
- Five simulation speeds
- Pause and resume
- Boring, Inspection, and Fault Recovery modes
- Ten camera presets
- Eleven overlays
- Eight fault injectors plus clear-all
- Reset behavior
- A full ring build started from standby, confirming it does not incorrectly restart a stopped TBM
- Telemetry, command, and event drawers
- Escape-to-close behavior
- Overlay menu viewport containment

All required viewport checks passed:

- Desktop: 1440 × 900
- Laptop: 1280 × 800
- Tablet portrait: 768 × 1024
- Tablet landscape: 1024 × 768
- Mobile portrait: 390 × 844
- Mobile landscape: 844 × 390

At compact widths, the persistent side panels correctly become dismissible drawers, the event log becomes a bottom sheet, the camera dock remains reachable, and the command bar does not overlap the scene. Canvas dimensions matched every viewport, top-bar overflow was zero, and all generated screenshots were nonblank.

The complete metrics are stored in `verification/responsive-report.json`.

## Visual evidence

- `verification/desktop-1440x900.png` — complete desktop command-room layout and active TBM.
- `verification/laptop-1280x800.png` — laptop framing with both operator panels visible.
- `verification/tablet-portrait-768x1024.png` — compact tablet layout with unobstructed scene.
- `verification/tablet-landscape-1024x768.png` — compact landscape layout.
- `verification/mobile-portrait-390x844.png` — portrait command bar and scrollable camera dock.
- `verification/mobile-landscape-844x390.png` — low-height landscape containment.
- `verification/tbm-ring-build.png` — segment-erector sequence.
- `verification/tbm-rescue-mode.png` — emergency lighting and evacuation state.

## Known remaining issues

No blocking functional, console, layout, or build issues remain. On very narrow screens, the ten camera presets intentionally scroll horizontally rather than shrinking into unreadable targets. Lower-width devices also use reduced pixel ratio and disabled dynamic shadows to protect interaction performance while preserving the live simulation.
