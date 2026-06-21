# Downtown Houston 3D City Explorer

A navigable, procedural miniature of downtown Houston built with React, TypeScript, Vite, Three.js, and React Three Fiber. The app opens directly into the living city scene—there is no landing page or backend.

![Downtown Houston 3D City Explorer](docs/preview.png)

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and a browser with WebGL 2 support. The final build was verified with Node.js 22.16.0 and npm 10.9.2.

```bash
npm install
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173`.

For a production build:

```bash
npm run build
npm run preview
```

Type-check without emitting files:

```bash
npm run lint:types
```

## Controls

- **Skyline:** left-drag to orbit, right-drag to pan, and use the wheel or trackpad to zoom.
- **Street walk:** use `W`, `A`, `S`, `D` or the arrow keys; hold `Shift` to move faster; drag to look. Touch layouts expose an on-screen walk pad.
- **Drone orbit:** follows an automatic orbit around the downtown core.
- **Transit follow:** tracks the animated Main Street light rail train.
- **Night flyover:** runs a cinematic route and switches the scene into evening.
- Click a landmark, building, or district to open its focused detail panel. Press `Escape` to close details or the scene-controls panel.
- Use the time slider for immediate lighting changes, or enable the day/night cycle.
- Pause/resume, choose `0.5×`, `1×`, or `2×` simulation speed, and reset all motion from the scene controls.

## Scene contents

The procedural layout preserves the recognizable relationships between Houston's downtown districts rather than presenting a generic skyline. It includes:

- A dense glass-and-stone office core with landmark-inspired towers.
- Buffalo Bayou, animated water, trails, bridges, vegetation, and a moving boat along the north edge.
- Main Street light rail infrastructure, stations, overhead wire details, and a moving three-car train.
- Theater District blocks, Discovery Green-inspired park space, convention facilities, arena and ballpark districts, Market Square, City Hall, and POST-inspired structures.
- Street grids, curbs, sidewalks, lane markings, crosswalks, traffic lights, storefronts, tunnel entrances, skybridges, parking garages, benches, signs, food trucks, plazas, and a construction crane.
- Animated cars, buses, service vehicles, pedestrians, building illumination, street lighting, traffic-density changes, and stoplight cycles.
- Rooftop HVAC equipment, antennas, helipads, crowns, podiums, mechanical floors, and lobby glazing.

This is an authored real-time interpretation for exploration and visualization, not a survey-grade GIS model or digital twin.

## Interface and overlays

Every visible control changes real scene state:

- Traffic flow
- Transit routes
- Pedestrian density
- Landmark labels
- District boundaries
- Day/night cycle and direct time-of-day control
- Simulation pause/resume, speed, and reset
- Five camera modes

The desktop HUD can be collapsed to uncover more of the city. Tablet and mobile layouts start compact, use scroll-safe panels, preserve the time control, and expose touch-sized controls.

## Adaptive rendering

Repeated vehicles, pedestrians, trees, lamps, rail sleepers, road markings, sidewalks, and crosswalks use instanced meshes. Facade textures and materials are generated once and shared. Frame-loop allocations are minimized for the moving systems.

The app automatically selects a reduced renderer for software WebGL, low-memory/low-core devices, and compact screens. Reduced mode preserves the working city, camera modes, selection, traffic and transit motion, overlays, and lighting controls while lowering pixel density, geometry density, shader complexity, and redraw frequency.

You can override automatic selection while testing:

```text
http://localhost:5173/?quality=high
http://localhost:5173/?quality=low
```

The production build separates the application shell, city viewport, and post-processing code. The shared React Three Fiber/Three.js engine remains the largest chunk at roughly 868 kB minified (about 232 kB gzip), which is expected for the rendering runtime and is loaded only when the city viewport mounts.

## Project structure

```text
src/
  components/
    Bayou.tsx
    Buildings.tsx
    CameraRig.tsx
    CityScene.tsx
    CitySceneError.tsx
    CityViewport.tsx
    DistrictFeatures.tsx
    Environment.tsx
    ExplorerUI.tsx
    GroundNetwork.tsx
    Landmarks.tsx
    Overlays.tsx
    Pedestrians.tsx
    PostEffects.tsx
    SceneErrorBoundary.tsx
    Traffic.tsx
    Transit.tsx
    UrbanDetails.tsx
    useCityMaterials.ts
  data/city.ts
  utils/
    math.ts
    performance.ts
    textures.ts
    time.ts
  App.tsx
  main.tsx
  styles.css
  types.ts
```

## Verification completed

The final project was checked with a clean dependency install, TypeScript build, Vite development server, and production build. A Chromium WebGL interaction pass verified:

- A nonblank WebGL canvas renders without runtime, React, Three.js, missing-asset, or request-failure warnings.
- Skyline orbit, street walking and drag-look, drone orbit, transit follow, and night flyover all change the camera.
- Cars, pedestrians, rail, bayou movement, stoplights, and construction motion visibly advance; pause freezes rendered frames; reset restarts motion.
- `0.5×`, `1×`, and `2×` speed controls affect simulation state.
- The time slider, day/night cycle, and dusk/night building illumination work.
- Traffic, transit, pedestrian-density, landmark-label, and district-boundary overlays toggle on and off.
- Landmark selection opens useful details and `Escape` closes them.
- Scene controls collapse and reopen on desktop and compact layouts.
- Layouts remain within the viewport at 1440×900, 1280×800, 768×1024, 1024×768, 390×844, and 844×390.
- Reduced motion is respected and unsupported WebGL receives a clear fallback instead of a blank screen.
