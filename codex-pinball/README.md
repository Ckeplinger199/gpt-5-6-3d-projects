# Codex Pinball

Codex Pinball is a complete single-canvas pinball game built with TypeScript, Vite, Phaser 3, and Matter.js. The table, effects, and Web Audio sounds are generated in code, so it has no external media assets, backend, or network dependency.

## Run locally

```bash
npm install
npm run dev
```

Vite serves the game at `http://localhost:4173`.

Create a production build with:

```bash
npm run build
```

## Controls

Keyboard controls:

- Left flipper: `A` or Left Arrow
- Right flipper: `D` or Right Arrow
- Plunger: hold and release Space
- Nudge: `J` left, `L` right, `I` up
- Start or restart: Enter
- Pause or resume: `P`; Escape also closes pause
- Fullscreen: `F`
- Mute: `M`

Touch devices receive dedicated flipper, launch, nudge, pause, mute, fullscreen, and new-game controls. Portrait layouts keep the controls outside the canvas. Short mobile landscape layouts use a ball-following playfield crop and compact live score HUD so the table remains large enough to play.

## Progression

Complete the five CODEX drop targets to start Agent Mode. Complete all three terminal lanes to light the Build Jackpot, then shoot either pipeline ramp to start Ship It. Pass all Eval Gate targets to raise the end-of-ball bonus multiplier. Lock two balls in Merge Lock to start Token Multiball.

## Test hooks

The game exposes deterministic browser hooks:

```js
window.render_game_to_text(); // JSON string containing live game state
window.advanceTime(ms);       // fixed 60 Hz Matter.js stepping; returns state JSON
```

`window.codexPinballControls` exposes the same start, flipper, plunger, nudge, pause, mute, and fullscreen actions used by the touch UI.

## Automated verification

Build first, then run:

```bash
npm run verify
```

The Playwright harness accepts `CHROMIUM_PATH` when Chromium is not installed at `/usr/bin/chromium`. It verifies launch physics, scoring collisions, missions, multiball, tilt, drains, ball save, keyboard and touch controls, sustained play, console cleanliness, live orientation changes, and these layouts: 1440×900, 1280×800, 768×1024, 1024×768, 390×844, and 844×390.

Screenshots and the machine-readable report are written to `artifacts/`.

## Build size

The production JavaScript is approximately 1.54 MB uncompressed and 358 KB gzip. Phaser and Matter.js are the core runtime and account for nearly all of it; splitting them would not reduce the initial payload required to start this single-scene game.
