# NEON LOFT LIFE

A polished browser-based 3D adult life-simulation vertical slice built with React, TypeScript, Vite, React Three Fiber, Three.js, and Zustand. Everything in the loft is procedurally modeled; no paid or copyrighted game assets are included.

![NEON LOFT LIFE preview](preview.png)

![Character Studio](character-creator.png)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Production and verification commands:

```bash
npm test
npm run lint
npm run build
npm run preview
```

## Character studio

The full five-stage character creator supports adding, replacing, editing, and moving out residents in a household of up to six adults. It includes:

- Identity: name, pronouns, age 21–90, aspiration, biography, and household role.
- Live 3D appearance preview using the same procedural body system as in-game avatars.
- Eight hairstyles, four builds, four face shapes, accessories, height, skin/hair/eye/outfit colors, and custom color inputs.
- Exactly three gameplay traits, solo/group comfort preferences, and starting tolerance.
- A 12-point starting skill budget across Coding, Cooking, Wellness, Creativity, and Social.
- Validation for duplicate names, age, trait count, skill budget, and household capacity.
- Progress-safe editing: earned skills and evolved tolerance remain intact while identity, appearance, traits, and comfort preferences can change.

Created residents receive independent needs, mood, High meter, tolerance, action queue, autonomy, relationships, skills, reactions, appearance, a safe spawn point, and complete save/load support.

## Navigation and pathfinding

Movement uses a furniture-aware eight-direction A* navigation grid with inflated obstacles, diagonal corner-cut prevention, obstacle-clearance costs, line-of-sight simplification, and connected grid anchors. Objects expose multiple candidate interaction slots rather than a single brittle destination, and the solver chooses the lowest-cost reachable slot while respecting other residents’ reserved destinations.

Active routes are revalidated while characters walk. Moving or placing furniture, relocating a target, or blocking a route triggers a clean replan; genuinely inaccessible actions are cancelled with an activity-feed explanation rather than silently failing. Rotated footprints, walls/dividers, newly purchased furniture, character-safe spawning, social approach rings, group-action spacing, and build-mode placement all use the same navigation rules. A Settings toggle can show the selected resident’s live route and destination.

## Simulation systems

Nova, Jax, and Maya remain the starting household, each with independent needs, moods, traits, skills, relationships, autonomy, action queues, tolerance, reactions, and a persistent High meter. Time, day/night lighting, speed controls, needs decay, daily bills, remote-work income, skill gains, object states, achievements, and contextual autonomy run through one simulation loop.

The procedural loft includes a sleeping nook, living room, workstation, kitchen, bathroom, city windows, furniture, decor, lighting, hover labels, animated avatars, floating feedback, thought bubbles, and responsive HUD panels. Major interactions cover sleeping, cooking, cleaning, TV, gaming, remote work, coding, bills, hygiene, reading, studying, plant care, music, dancing, lighting, relaxing, and social actions.

## CloudDock Peak system

The fictional CloudDock Peak is a functional premium smart e-rig gameplay object. It tracks battery, cleanliness, condition, charging, LED color, display mode, accessibility, location, and recent users. Its interactions include inspection, charging, fictionalized cleaning, LED customization, solo sessions, group sessions, display mode, and moving between display locations.

Every resident resolves a session separately. Tolerance, traits, stress, device condition, and current High affect the outcome. Higher phases influence mood, Focus, hunger decay, work efficiency, movement, autonomy, recovery priorities, thought bubbles, and social reactions. Battery, cleanliness, cooldown, anxiety warnings, dirty-device outcomes, tolerance changes, and High decay prevent the object from becoming a free stat boost. The interaction remains deliberately non-instructional and contains no real-world preparation, dosing, temperature, sourcing, or optimization guidance.

## Build / Buy and persistence

Build / Buy includes category filtering, prices, insufficient-funds handling, grid snapping, rotation, placement validation, move, sell, cancel, and live navigation obstacle updates. Eight catalog items are placeable. Save/load uses `localStorage` and persists the dynamic household, appearance profiles, needs, High/tolerance values, money, time, relationships, skills, achievements, settings, object positions, and e-rig state. Version-one saves migrate safely; corrupt saves leave the current loft untouched.

## Controls

- Click an object to inspect it; double-click for its default action.
- `Q` / `E`: rotate camera.
- Mouse wheel: zoom.
- `Space`: pause.
- `1` / `2` / `3` / `4`: pause, 1×, 2×, 4×.
- `B`: toggle Build / Buy.
- `Esc`: cancel placement or close the current modal/selection.

## Verification

The suite covers independent solo and group High outcomes, battery blocking, decay, munchies, charging, cleaning, LED changes, save/load corruption handling, Build / Buy economics, work penalties, obstacle detours, corner safety, alternate interaction slots, live route invalidation/replanning, safe spawning, creator validation, dynamic relationships, progress-preserving edits, household replacement, and custom-character persistence.

Validated commands:

- `npm test` — 19 tests pass.
- `npm run lint` — passes.
- `npm run build` — passes.
- `npm run dev` — serves successfully.
