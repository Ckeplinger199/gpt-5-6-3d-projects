# AETHER 738 Systems Visualizer

A self-contained React, TypeScript, and React Three Fiber aircraft visualization. The model is a fictional, 737-800-style narrow-body airliner created entirely from procedural and built-in Three.js geometry. It does not download a model, texture, HDR, font, or other runtime asset.

The project is intended as a premium technical visualization and WebGL benchmark rather than a certified dimensional model or flight simulator. The AETHER Meridian identity and all markings are fictional.

## Run it

Use a current LTS release of Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL. Open it in a modern desktop or mobile browser with WebGL enabled.

Create and inspect a production build with:

```bash
npm run typecheck
npm run build
npm run preview
```

The production files are written to `dist/`. `vite.config.ts` uses a relative base path, so the generated asset references remain portable when the folder is hosted below a non-root path.

## Interaction

Drag to orbit, scroll or pinch to zoom, and right-drag or two-finger drag to pan. Hovering a supported assembly highlights it without mutating its source material. Clicking or tapping an assembly selects it, opens a technical card, and moves the camera to a focused view.

The bottom camera dock includes front three-quarter, rear three-quarter, side, top, cockpit, cabin, engine, landing-gear, and reset views. The Systems button opens the responsive control console. On narrow screens the console becomes a bottom drawer.

## Implemented systems

### Airframe and exterior

- Five lofted fuselage shell sections with a tapered nose, cockpit crown, cylindrical center section, aft taper, and tail cone.
- Thick main-wing planforms with rounded leading edges, wing-body fairings, winglets, internal spars and ribs, navigation lights, strobes, and flex response.
- Vertical and horizontal stabilizers with independent rudder and elevator motion.
- Procedural livery layers, fictional airline titles, registration, rescue and maintenance markings, doors, cockpit glazing, passenger windows, access panels, vents, antennas, pitot probes, panel seams, fastener rings, and instanced rivets.
- Three selectable fictional material and livery treatments.

### Propulsion

- Two independent underwing turbofan assemblies.
- Open nacelles, inlet lips, pylons, 24 fan blades per engine, spinners, compressor stages, combustor casing, turbine stages, heat-darkened exhaust sections, and mechanical supports.
- Smooth independent fan spool response driven by engine state and commanded thrust.
- Exploded fan, compressor, turbine, exhaust, and nacelle modules.

### Landing gear and control surfaces

- Retractable twin-wheel nose gear and two dual-wheel main-gear assemblies.
- Oleo struts, drag braces, torque-link geometry, axles, tires, hubs, bay cavities, mechanical links, and separately animated gear doors.
- Door sequencing opens the bays during transit and closes them at either endpoint.
- Three-stage trailing-edge flap and leading-edge slat deployment.
- Independent spoiler command, differential ailerons, synchronized elevators, rudder command, and subtle thrust-dependent wing flex.

### Interior and structure

- Flight deck with two seats, yokes, instrument panel, glareshield, center pedestal, controls, overhead structure, and emissive displays.
- Passenger cabin with 23 rows in a 3+3 layout, aisle, floor, ceiling, overhead bins, galleys, dividers, and instanced cabin lights.
- Forward and aft cargo compartments with containers, floor beams, bulkheads, and independent cargo lighting.
- Fuselage frames, longitudinal stringers, bulkheads, center wing box, wing spars, ribs, and support members.
- Cutaway mode makes the exterior shells translucent and exposes the modeled interior and structural layers.

### Presentation and simulation

- Meaningful exploded motion for fuselage sections, nose, cabin, cargo floor, structural layer, wings, tail, engines, internal engine modules, landing gear, gear doors, and control surfaces.
- Studio hangar, airport apron, night runway, and procedural in-flight sky environments.
- Day and night lighting, key/fill/rim lighting, shadows, contact shadows on capable devices, ambient occlusion, restrained bloom, antialiasing, and ACES tone mapping.
- Independent navigation, beacon, strobe, landing, taxi, cockpit, cabin, and cargo lighting controls.
- Takeoff, landing, cruise, and night-approach presets with simulated airspeed, altitude, bank, pitch, vibration, lighting, configuration, and wing-flex changes.
- Automatic presentation orbit, complete animation pause, reset controls, and live aircraft status readouts.

## Project layout

```text
src/
  components/
    aircraft/       Airframe, engines, gear, interiors, structure, and lights
    interaction/    Non-destructive highlight and touch/click selection
    scene/          Canvas, environment, adaptive quality, and camera controller
    ui/             System console, status display, camera dock, and part cards
  data/             Selectable component catalog and camera focus data
  store/            Central Zustand aircraft state and simulation presets
  utils/            Procedural geometry and livery helpers
```

The high-frequency mechanism updates live inside `useFrame` callbacks and refs instead of React render state. Repeated windows, seats, cabin lights, and rivets use instancing. Custom buffer geometries and generated textures are disposed on teardown. The scene adapts DPR, antialiasing, shadows, contact shadows, and postprocessing based on screen width and available CPU cores.

## Control behavior

- **Exploded:** separates assemblies through reversible damped translations and rotations.
- **Cutaway:** preserves the aircraft shape while making outer shells transparent and exposing real interior geometry.
- **Engines / thrust:** starts or stops both engines and adjusts smooth fan N1 response.
- **Landing gear:** runs the complete nose and main gear animation with sequenced doors.
- **Flap stage:** commands both trailing-edge flaps and leading-edge slats through stages 0–3.
- **Spoilers / ailerons / elevator / rudder:** directly deflects the corresponding geometry.
- **Doors:** opens the forward passenger door and forward cargo door around modeled hinges.
- **Lights:** each exterior and interior lighting family has its own state.
- **Presets:** applies coherent aircraft, environment, lighting, speed, and altitude configurations.
- **Pause:** freezes mechanism, fan, light-flash, aircraft-motion, exploded-view, and automatic-camera animation while leaving manual inspection available.

## Validation completed

- Strict TypeScript project check passes.
- Vite production build passes with no unresolved imports.
- Production HTML and generated asset paths resolve under Vite Preview.
- Source contains no external model, image, HDR, texture, font, or API URL.
- The control console is collapsed on first load, and mobile camera framing increases distance and field of view to keep the airframe in view.

## Browser and performance notes

The premium effects path is intentionally demanding. On narrower or lower-core devices, the app lowers pixel ratio and disables the heavier ambient-occlusion and postprocessing pass while retaining the aircraft geometry and controls. For the strongest visual result, use a current Chromium, Firefox, or Safari release on a discrete or modern integrated GPU.

## Visual inspection fix pass

This handoff includes a focused desktop and iPad visual-QA repair pass:

- The airframe animation now preserves its designed 2.15-unit vertical offset. Previously the frame loop damped the entire aircraft toward world `y = 0`, which pushed the engines into the floor and hid much of the landing gear.
- Engine and landing-gear presets now enter dedicated scene-level inspection modes. Occluding assemblies are removed from the inspection render path, the remaining airframe context fades smoothly, and local key/rim lights reveal the selected hardware.
- Engine assemblies were raised to their intended underwing position, and the inspection camera now frames the complete inlet lip, fan, spinner, nacelle, and pylon.
- Landing-gear inspection now uses a lower outboard camera and removes engine occlusion so wheels, struts, braces, bays, and doors read as the subject.
- Selectable components register their live world-space bounds, allowing the camera to focus the actual animated geometry instead of fixed catalog coordinates. Inactive inspection assemblies are unmounted so invisible meshes cannot steal pointer or touch raycasts.
- The WebGL canvas is explicitly synchronized to its host with a `ResizeObserver`; CSS and backing-buffer dimensions were verified at 1440×900, 964×994, and 834×1194.
- Portrait studio clutter is reduced, and the iPad Systems drawer now behaves modally: the background is dimmed and the camera dock becomes hidden and non-interactive until the drawer closes.

The final screenshots and machine-readable canvas/console metrics are included in `qa-evidence/`. A complete engineering and QA summary is in `FIX_REPORT.md`.

