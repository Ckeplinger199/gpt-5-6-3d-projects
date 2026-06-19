# Acceptance review

1. Complete aircraft framed on initial load: implemented with cinematic front-three-quarter framing and mobile-specific distance/FOV adjustment.
2. Recognizable narrow-body 737-800-style form: implemented with a 39.7-unit lofted fuselage, swept low wing, underwing twin engines, conventional tail, winglets, and 3+3 cabin.
3. Genuine 3D depth: all major airframe, engine, gear, interior, and structural systems are geometry.
4. Engine internals and animated fans: implemented on both engines with independent fan speeds.
5. Independent mechanisms: engines, gear, gear doors, high-lift devices, spoilers, primary controls, doors, lights, and wing flex have separate state and animation.
6. Gear extension and retraction: implemented with damped travel, inward main-gear stowage, bay cavities, and door sequencing.
7. Flight controls: flaps, slats, spoilers, ailerons, elevators, and rudder visibly move.
8. Lighting controls: independent exterior, cockpit, cabin, and cargo controls are wired to geometry and lights.
9. Exploded view: separates meaningful airframe, interior, engine, gear, and control-surface assemblies.
10. Cutaway: reveals modeled cockpit, cabin, cargo, frames, stringers, wing box, spars, ribs, gear bays, and engine internals.
11. Part selection: mouse hover and click plus touch click highlight and focus supported components.
12. Camera controls: orbit/pan/zoom, eight presets, component focus, reset, and presentation orbit are implemented.
13. Mobile UI: responsive bottom drawer and horizontally scrollable camera dock are implemented.
14. Mobile framing: adaptive FOV and camera-distance compensation are implemented.
15. Asset independence: no external models, textures, HDRs, fonts, or network assets are used.
16. Build integrity: strict TypeScript and production Vite builds pass.
17. Presentation quality: procedural hangar/apron/runway/sky environments, varied physical materials, lighting, AO, restrained bloom, markings, structure, and close-up systems are included.
