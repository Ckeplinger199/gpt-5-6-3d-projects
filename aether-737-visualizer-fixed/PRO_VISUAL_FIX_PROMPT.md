# Pro Prompt: Make AETHER 737 Visually Excellent

You are taking over the AETHER 737 Systems Visualizer. Work hard. This is not a suggestion prompt and not a planning exercise. You are the visual QA owner and implementation engineer. Your job is to make the plane app visually excellent on desktop and iPad Pro, with special attention to the aircraft, engine inspection, landing gear inspection, lighting, and touch-friendly layout.

Do not stop at a plan. Do not return generic advice. Do not make one tiny camera tweak and call it fixed. Inspect the rendered app, identify the visual faults, edit the code, run the checks, inspect it again, and iterate until the core visual problems are actually solved.

If a simple camera adjustment cannot make the Engine/Gear views read correctly, implement the deeper fix: inspection-mode visibility, ghosting, dimming, local occluder fade, or other scene-level treatment. The user wants a better plane app, not excuses.

## Project

This is a Vite + React + Three.js app.

Run it with:

```bash
npm install
npm run ipad
```

The local app should be viewable at:

```text
http://localhost:5174/
```

Validation commands:

```bash
npm run typecheck
npm run build
```

## Current State

Recent visual fixes already made:

- `src/components/scene/CameraController.tsx`
  - Engine and landing-gear camera presets were retuned toward real hardware.
  - Initial camera position was aligned with the front three-quarter preset.
- `src/data/partCatalog.ts`
  - Engine, fan, nose-gear, and main-gear selected-part focus targets were moved closer to modeled components.
- `src/components/scene/AircraftScene.tsx`
  - Bloom was reduced.
- `src/components/scene/Environment.tsx`
  - Studio beams and lights were pushed back/dimmed.
- `src/store/aircraftStore.ts`
  - Strobe lights are default off to prevent random screenshot blowout.

Current verified checks before handoff:

- `npm run typecheck` passed.
- `npm run build` passed.
- Live browser canvas measured full viewport on desktop: `1440x900`.
- Live browser canvas measured full viewport on iPad portrait: `834x1194`.
- Live browser error log count was `0`.

## Required Working Style

Be rigorous:

- Start by running the app and visually inspecting it. Do not reason only from source.
- Use screenshots as evidence, not vibes.
- Use the browser at desktop and iPad Pro sizes.
- Fix the highest-impact visual issues first.
- After each meaningful change, reload and compare the same views again.
- Keep edits scoped, but do not be timid. If the correct visual fix touches several aircraft components, do it.
- Prefer robust scene logic over brittle one-off coordinate hacks.
- Preserve performance on iPad Pro.
- Do not introduce marketing-page UI, explanatory overlays, or visible instructions.
- Do not add new dependencies unless there is a strong reason.
- Do not break existing controls, presets, or selection behavior.

You are not done until Engine and Gear inspection views are visibly better than the current handoff state.

## Main Visual Faults To Fix

Address these in order.

1. Engine and Gear inspection views still do not read as true component inspections. This is the top priority.

Expected:
- Engine preset should clearly feature the nacelle/fan/pylon assembly.
- Gear preset should clearly feature the wheel/strut/door assemblies.
- The fuselage and wing may provide context, but they should not dominate or occlude the subject.

Actual:
- The wing/fuselage still dominate the Engine view.
- Landing Gear is better but still reads more like a wing-root view than a gear inspection.

Recommended fix:
- Do not keep endlessly nudging the camera if occlusion remains.
- Add a real inspection-mode visual treatment for Engine/Gear and selected engine/gear parts:
  - Ghost, fade, or temporarily de-emphasize occluding wing/fuselage geometry when the active camera view or selected part is `engine`, `landing-gear`, `left-engine`, `right-engine`, `fans`, `nose-gear`, or `main-gear`.
  - Keep enough aircraft context to orient the user.
  - Make the highlighted/selected component visually obvious without making the whole plane glow.
- Prefer a scoped scene-state approach over hardcoded CSS overlays.
- A good solution might include:
  - An `inspectionMode` derived from active camera/selected part.
  - Fuselage and wing materials becoming semi-transparent only in engine/gear inspection.
  - Engine/gear components staying fully opaque and slightly emphasized.
  - Camera presets aimed at the hardware after occluders are handled.
  - A smooth transition that does not flash or pop.

Likely files:
- `src/components/scene/CameraController.tsx`
- `src/data/partCatalog.ts`
- `src/components/aircraft/Wings.tsx`
- `src/components/aircraft/Fuselage.tsx`
- `src/components/aircraft/Engines.tsx`
- `src/components/aircraft/LandingGear.tsx`
- `src/components/interaction/SelectablePart.tsx`
- `src/store/aircraftStore.ts`

2. Studio environment still has visual clutter in portrait.

Expected:
- On iPad Pro portrait, the aircraft should be the first visual read.
- Ceiling rails/lights should not create distracting stripes or near-horizontal artifacts across the upper half.

Actual:
- The hangar geometry still competes with the plane in portrait.

Recommended fix:
- Further reduce, relocate, or conditionally hide studio ceiling rails at narrow/tall viewports.
- Prefer visual calm over showing every hangar detail.
- The aircraft should visually dominate the first viewport on iPad portrait.

Likely file:
- `src/components/scene/Environment.tsx`

3. iPad control drawer should feel intentionally modal.

Expected:
- When Systems drawer is open on iPad, visible touch targets should match actual hit targets.
- Camera dock should not appear conceptually usable underneath a drawer that covers the same area.

Actual:
- Drawer opens over the bottom interaction zone. It functions, but visually it can feel like the camera dock is still part of the active layer.

Recommended fix:
- Hide or dim the camera dock while the control drawer is open on tablet/touch layouts.
- Avoid layout jumping when the drawer closes.
- The drawer should feel like an intentional control surface, not a layer accidentally sitting over another control surface.

Likely files:
- `src/styles.css`
- `src/components/ui/CameraDock.tsx`
- `src/store/aircraftStore.ts`

4. Ensure canvas sizing is robust outside the current browser.

Context:
- One worker running headless Chrome reported a false-looking `300x150` canvas while the live browser measured full viewport. Treat this as a risk to verify, not as proven current truth.

Expected:
- Canvas should fill the viewport in normal desktop, iPad Pro portrait, and iPad Pro landscape.

Recommended fix:
- Verify and harden CSS/container sizing if needed.
- If headless screenshots show blank scenes, identify whether it is a wait/render timing issue or a real sizing issue.
- If the scene is blank in any environment, chase the root cause. Do not hand-wave it as a tool issue unless you have live counter-evidence and explain it.

Likely files:
- `src/styles.css`
- `src/components/scene/AircraftScene.tsx`
- `src/App.tsx`

## Acceptance Checks

Before returning, run:

```bash
npm run typecheck
npm run build
```

Then use browser visual QA:

- Desktop `1440x900`
  - Default front three-quarter view
  - Engine preset
  - Gear preset
  - Select/click a visible engine
  - Select/click main gear if possible
- Desktop narrow-ish `964x994` or similar square-ish viewport
  - Default view
  - Engine preset
  - Gear preset
- iPad Pro portrait, at least `834x1194` or `1024x1366`
  - Default view
  - Engine preset
  - Gear preset
  - Systems drawer open and scrollable
- Optional iPad Pro landscape, `1194x834` or `1366x1024`
  - Default view
  - Engine preset
  - Gear preset

For each viewport, confirm:

- Canvas CSS size equals viewport size or intentionally fills the app shell.
- Aircraft is visible without manual orbiting.
- Engine preset clearly shows engine hardware.
- Gear preset clearly shows landing gear hardware.
- No UI panel incoherently overlaps the main subject.
- No current console errors.

Mandatory screenshot evidence:

- Save or attach after-screenshots for desktop default, desktop Engine, desktop Gear.
- Save or attach after-screenshots for iPad portrait default, iPad portrait Engine, iPad portrait Gear, and iPad Systems drawer open.
- Include canvas size metrics for desktop and iPad.
- Include console error count after reload.

Minimum iteration bar:

- Perform at least two visual QA passes unless the first implementation clearly solves every listed issue.
- If Engine/Gear still look wing-dominated after your first patch, do not stop. Implement occluder ghosting or another deeper scene-level solution.

## Deliverable

Return:

- A short summary of the visual bugs fixed.
- Exact files changed.
- Screenshots or screenshot paths for desktop and iPad after the fix.
- Results of `npm run typecheck` and `npm run build`.
- Any remaining visual issues, ranked by severity.
- A brief note explaining why the final Engine and Gear views now satisfy the inspection requirement.

Final bar: the app should feel like a premium interactive aircraft visualizer on an iPad Pro, not a generic 3D scene with panels over it.
