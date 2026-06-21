# Verification Report

Verified in the generated project environment on 2026-06-20.

## Install and production build

- `npm install --no-audit --no-fund`: passed.
- `npm run build`: passed.
- Vite production output: passed with no chunk-size advisory.
- `npm run preview -- --host 0.0.0.0 --port 4173`: served successfully.
- Production-preview HTTP request: `200 OK`.
- Production-preview browser load: one visible WebGL canvas, 36 robot battery indicators, 12 initial pending orders, and zero console errors, warnings, failed requests, or page errors.

## Core simulation behavior

- Initial scheduler state: 12 active robots and 12 open orders immediately after startup.
- Pause: the simulation clock remained fixed during the sampled wait.
- Resume: the simulation clock advanced again.
- Speed control: the compact selector accepted 4× and the engine recorded the clock-rate change.
- Reset: restored 08:00:00, 1× speed, baseline orders/robots/disruptions, and logged `Scenario reset`.
- Motion sample at 768 × 1024: 36 robot ID labels rendered; 8 AMRs moved more than one screen pixel during a 2.2-second sample, with a largest sampled displacement of 14.77 pixels.

## Interaction checks

- Clicking a rendered AMR in the 3D scene selected `AMR-33` and opened its live inspector drawer.
- Selecting an order opened its highlighted path detail.
- Inspecting the assigned robot from an order opened `AMR-27` telemetry.
- Routes, congestion, IDs, battery, assignment, and grid overlay buttons all changed their `aria-pressed` state.
- Orbit drag, wheel zoom, and Fit view all changed the rendered camera view.
- Rush order, blocked aisle, charger outage, robot failure, and peak surge controls all executed.
- The event timeline recorded `Rush order injected`, `Aisle blocked`, `Charger outage`, `Robot failure`, and `Peak demand surge`.
- Peak surge changed open orders from 12 to 27 in the sampled run and exposed the surge countdown.
- Pause/resume/reset, speed selector, panel close buttons, Escape close, backdrop close, order clear, and robot clear controls were exercised.

## Responsive layout checks

The rendered document matched the viewport width and height without page overflow at:

- 1440 × 900
- 1280 × 800
- 768 × 1024
- 1024 × 768
- 390 × 844
- 844 × 390

At widths of 1100 pixels and below, the desktop side rails and timeline become off-canvas drawers while the 3D scene receives the full work area. At 844 × 390, the Operations drawer had a 272-pixel viewport with 699 pixels of scrollable content, and the Inspector drawer had 857 pixels of content; both scrolled to their end successfully.

## Console and asset checks

- Application runtime errors: 0.
- React errors: 0.
- Three.js/R3F application warnings: 0.
- Missing assets / 404 requests: 0.
- Failed browser requests: 0.
- The favicon resolves in development and production.
- The only upstream noise encountered during the initial pass was Three r184's `THREE.Clock` deprecation message emitted internally by React Three Fiber 9.6. The app now suppresses only that exact dependency warning while preserving all other console warnings.

## Build output

The lazy scene and vendor split produced bounded chunks. The two largest minified Three.js chunks were approximately 373 kB and 356 kB, each below Vite's default 500 kB advisory threshold.
