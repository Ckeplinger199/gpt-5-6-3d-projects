# Visual QA evidence

All captures were taken from the final fixed build under software WebGL at device pixel ratio 1. Each adjacent JSON file records viewport dimensions, CSS canvas bounds, backing-canvas dimensions, selection text where applicable, console errors, and warnings.

- `desktop/`: 1440×900 default, propulsion inspection, and landing-gear inspection.
- `square/`: 964×994 default, propulsion inspection, and landing-gear inspection.
- `ipad/`: 834×1194 default, propulsion inspection, landing-gear inspection, and modal Systems drawer.
- `interactions/`: successful fan-module and main-landing-gear click/tap selection.

All final captures report zero console errors. The only warning is the upstream Three.js `Clock` deprecation emitted by the current React Three Fiber integration.
