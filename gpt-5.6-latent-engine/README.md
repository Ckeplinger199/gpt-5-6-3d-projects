# GPT-5.6: The Latent Engine

A fully procedural Three.js machine-world visualization of a fictional frontier AI architecture. It includes eight simulation modes, live telemetry, a diagnostics log, a schematic minimap, projected 3D hotspots, ten camera presets, synthesized audio, and working manual simulation controls.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Validate and build

```bash
npm run validate
npm run build
npm run preview
```

`npm run validate` instantiates the complete procedural world without a GPU renderer, exercises every manual intervention, verifies subsystem counts and finite telemetry, and checks the Start/Pause/Resume/E-stop/Reset state interlocks.

## Controls

- Start, pause/resume, reset, or engage the latched emergency stop.
- Switch among Inference Run, Deep Reasoning, Multimodal Fusion, Tool Use Agent, Memory Retrieval, Safety Alignment, Creative Explosion, and Eval Gauntlet.
- Change speed, detail density, and token-flow intensity.
- Use ten camera presets, direct OrbitControls, or cinematic orbit.
- Toggle labels, particles, hotspots, the safety field, and synthesized audio.
- Trigger token bursts, tool calls, verification passes, memory retrieval, branch pruning, creative surges, eval cases, context flushing, and output waves.

On screens 900 px wide or narrower, use the **Scene**, **Controls**, and **Telemetry** tabs above the camera dock. Mode, action, camera, and hotspot choices automatically return to the unobscured Scene view.

Reset restores the baseline mode, overview camera, 1× speed, 66% detail, 72% token flow, visibility defaults, telemetry, diagnostics, and simulation clock. Emergency stop freezes simulation and camera motion, forces the safety field into lockdown, and requires Reset before restart.

Everything in the scene is generated with code; there are no external models, images, fonts, or textures.
