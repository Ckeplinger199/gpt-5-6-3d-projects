# Asterion H-01 · Interactive Skeleton Watch

A procedural luxury mechanical-watch product demo built with React, TypeScript, React Three Fiber, Drei, and Three.js. Every visible component is generated in code; the project uses no external 3D models, HDR files, fonts, or runtime asset downloads.

## Run locally

Requires Node.js `^20.19.0` or `>=22.12.0`.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The deployable static site is written to `dist/`. Vite uses a relative base path, so the build can be hosted at a domain root or under a subdirectory.

## Controls

- Drag with a mouse or swipe on touch to orbit; use the wheel or pinch gesture to zoom.
- Exploded view separates the case back, movement, dial, hands, sapphire, and bezel along the Z axis and reveals the hidden caseback signature.
- Pause freezes the independent mechanics while leaving camera interaction available.
- Steel, rose-gold, and DLC finishes alter the complete material system.
- Four strap colors use a generated leather texture.
- Mechanics speed changes the gear train, rotor, escapement, tourbillon, and complication animation rate.
- Crown time offset adjusts displayed time from -12 to +12 hours.
- The modeled crown follows the selected crown mode: Wind adds reserve; Set time advances the display by 15 minutes.
- The modeled pushers start/stop and reset the chronograph.
- Hovering or tapping major assemblies highlights them and opens a collision-aware technical label.

## Responsive behavior

- Desktop uses a compact right-side technical control panel.
- iPad and other coarse-pointer tablet layouts start collapsed so the crown, GMT ring, and date details remain visible.
- Tablet and mobile controls expand into a bottom sheet with sticky primary actions, a visible scroll track, and a “more controls” cue.
- Touch instructions automatically switch to swipe, pinch, and tap language.
- Camera framing reacts to the open panel, while gentler orbit limits keep the movement readable at oblique angles.
- The 3D scene is lazy-loaded and the production dependency graph is split into bounded vendor chunks.

## Mechanical and visual systems

- Multi-layer skeleton movement with six meshed wheels using visibly different tooth counts.
- Tourbillon-style rotating cage, stepped escape wheel, pallet action, and oscillating hairspring.
- Real-time hour, minute, seconds, and GMT hands.
- Moon phase, power reserve, chronograph, peripheral date wheel, and GMT complication.
- Procedural case, bezel, lugs, crown, pushers, screws, applied indices, lume, jewels, bridges, rotor, sapphire crystal, case back, and strap.
- Restrained OpenAI-inspired detailing: six luminous dial nodes, three-dimensional knot-relief medallions, an O-series escapement bridge engraving, and a concealed caseback micro-engraving.
- Physically based metal, ceramic, glass, enamel, jewel, lume, and leather materials.
- Generated studio environment, multi-directional rim and fill lighting, ACES tone mapping, bloom, SMAA, adaptive DPR, shadows, and responsive camera framing.
- Local favicon and touch icon; no missing runtime assets.

## Source map

```text
src/
  components/
    scene/       camera, lighting, render pipeline
    ui/          responsive control sheet and hover annotations
    watch/       case, dial, movement, hands, complications, strap, motifs
  lib/           procedural geometry and finish palettes
  vendor/        Three.js Timer compatibility adapter
  App.tsx        application state and control wiring
```
