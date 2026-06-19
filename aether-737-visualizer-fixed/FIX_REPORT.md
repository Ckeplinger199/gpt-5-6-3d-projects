# AETHER 738 Visual Fix Report

## Result

The high-impact visual regressions in the handoff are fixed. Engine and landing-gear presets now behave as true component inspections on desktop, square, and iPad portrait layouts; the aircraft remains correctly elevated above the floor; the WebGL canvas tracks the viewport; the iPad Systems drawer is modal; and engine/gear selection resolves to the visible hardware instead of hidden occluders.

Two visual QA passes were completed. The final pass contains 12 captures and matching machine-readable metric logs in `qa-evidence/`.

## Root cause and implemented fixes

### 1. Aircraft sinking into the floor

The aircraft root group was initialized at `y = 2.15`, but its frame callback damped that entire position toward a small vibration value centered on zero. After the intro settled, this silently moved the whole aircraft down by roughly 2.15 world units. The engines intersected the floor and much of the landing gear became hidden.

`Aircraft.tsx` now damps toward `2.15 + vibration`, preserving the designed ride height while retaining engine vibration.

### 2. Engine inspection

A camera-only adjustment could not solve the original wing/fuselage occlusion. The final implementation derives an inspection mode from either the active camera preset or selected component and applies scene-level treatment:

- Fuselage and wing shell opacity damp smoothly to zero during propulsion inspection.
- Shell raycasting is disabled while faded.
- Nonessential tail, interior, structure, lighting, landing-gear, and opposite-engine assemblies are unmounted from the inspection render path.
- The visible engine remains fully opaque and receives dedicated inspection key/rim lighting.
- Engine placement was corrected upward from local `y = -2.55` to `y = -1.98`.
- The camera frames the inlet lip, fan, spinner, nacelle, and pylon rather than the wing root.

### 3. Landing-gear inspection

Landing-gear inspection now uses a low outboard camera, fades the airframe shells, unmounts the engines and unrelated assemblies, and adds local inspection lighting. Wheels, hubs, oleo strut, braces, bay context, and doors now read as the primary subject rather than as a small detail behind an engine or wing.

### 4. Correct component selection and focus

Selectable objects now register live world-space bounds. Selected-part camera distance is computed from the actual current geometry and viewport field of view rather than fixed catalog coordinates.

Inactive inspection assemblies are conditionally unmounted. This matters because visually hidden Three.js objects could still participate in React Three Fiber pointer raycasts and steal a click from the visible gear. The final interaction checks select `Fan Modules` and `Main Landing Gear` correctly.

### 5. Canvas sizing

`AircraftScene.tsx` now includes a `ResizeObserver`-backed viewport synchronizer and explicit full-size wrapper/Canvas styles. Final QA confirms that both CSS canvas bounds and backing-canvas dimensions equal the viewport at:

- 1440×900 desktop
- 964×994 square/narrow desktop
- 834×1194 iPad Pro portrait viewport

### 6. iPad portrait presentation

- Studio ceiling rails and competing overhead elements are reduced or hidden in tall portrait layouts.
- Opening the Systems drawer adds a modal scrim.
- The camera dock transitions to `opacity: 0`, `visibility: hidden`, and `pointer-events: none` while the drawer is open on tablet/touch layouts.
- The drawer remains independently scrollable without layout jumping.

## Exact files changed from the handoff

Application and lockfile:

- `package-lock.json`
- `src/App.tsx`
- `src/styles.css`

Aircraft and interaction:

- `src/components/aircraft/Aircraft.tsx`
- `src/components/aircraft/Engines.tsx`
- `src/components/aircraft/Fuselage.tsx`
- `src/components/aircraft/Wings.tsx`
- `src/components/interaction/SelectablePart.tsx`

Scene and camera:

- `src/components/scene/AircraftScene.tsx`
- `src/components/scene/CameraController.tsx`
- `src/components/scene/Environment.tsx`
- `src/components/scene/InspectionLighting.tsx` — new
- `src/utils/inspection.ts` — new
- `src/utils/partFocusRegistry.ts` — new

UI and focus data:

- `src/components/ui/CameraDock.tsx`
- `src/data/partCatalog.ts`

Documentation/evidence added or updated:

- `README.md`
- `FIX_REPORT.md`
- `qa-evidence/`

The source diff is 420 insertions and 104 deletions across 15 TypeScript/TSX/CSS source files.

## Build validation

Final commands:

```text
npm run typecheck  PASS
npm run build      PASS
```

Production build:

```text
Vite 8.0.16
613 modules transformed

dist/index.html                    582 bytes
dist/assets/index-MjPsgQ-I.css      16,863 bytes   (4.05 kB gzip)
dist/assets/index-CP8-1nWt.js    1,482,990 bytes (474.70 kB gzip)
```

There are no unresolved TypeScript imports and no external runtime model, image, HDR, texture, font, or API dependency.
A local HTTP smoke test returned status 200 for the generated HTML, CSS, and JavaScript assets.

## Visual QA matrix

| Viewport | Default | Engine | Gear | Drawer | Canvas result | Console errors |
|---|---:|---:|---:|---:|---|---:|
| Desktop 1440×900 | Pass | Pass | Pass | — | CSS and backing canvas 1440×900 | 0 |
| Square 964×994 | Pass | Pass | Pass | — | CSS and backing canvas 964×994 | 0 |
| iPad portrait 834×1194 | Pass | Pass | Pass | Pass | CSS and backing canvas 834×1194 | 0 |
| Desktop interaction 1440×900 | — | Fan Modules selected | Main Landing Gear selected | — | CSS and backing canvas 1440×900 | 0 |

Drawer-specific final metrics:

```text
camera dock opacity:        0
camera dock visibility:     hidden
camera dock pointer-events: none
control panel class:        control-panel is-open
```

All final captures logged zero console errors. The only warning is the current React Three Fiber/Three.js integration's upstream `THREE.Clock` deprecation notice.

## Screenshot evidence

Desktop:

- `qa-evidence/desktop/desktop-default.png`
- `qa-evidence/desktop/desktop-engine.png`
- `qa-evidence/desktop/desktop-gear.png`

Square/narrow desktop:

- `qa-evidence/square/square-default.png`
- `qa-evidence/square/square-engine.png`
- `qa-evidence/square/square-gear.png`

iPad portrait:

- `qa-evidence/ipad/ipad-default.png`
- `qa-evidence/ipad/ipad-engine.png`
- `qa-evidence/ipad/ipad-gear.png`
- `qa-evidence/ipad/ipad-drawer.png`

Interaction:

- `qa-evidence/interactions/desktop-select-engine.png`
- `qa-evidence/interactions/desktop-select-gear.png`

Each PNG has an adjacent JSON file containing viewport, canvas, UI-state, selection, error, and warning data.

## Why the final inspection views satisfy the requirement

The camera is no longer expected to see through opaque aircraft geometry. Engine and gear states are first-class inspection modes: the subject remains opaque, nearby occluding assemblies are removed or smoothly faded, irrelevant raycasters are absent, local lighting is added, and the camera targets the live component bounds. This produces a readable engineering close-up while preserving enough pylon, bay, or floor context to orient the user.

## Remaining issues, ranked

1. **Low:** The included QA screenshots use software WebGL, which understates the final GPU-rendered material response, contact shadows, ambient occlusion, and postprocessing quality. This is a limitation of the capture environment, not a functional defect in the build.
2. **Informational:** Three.js emits one `Clock` deprecation warning through the current React Three Fiber integration. It does not affect rendering or interaction; all final runs report zero errors.
3. **Blocking issues:** None known after the final build and visual QA pass.
