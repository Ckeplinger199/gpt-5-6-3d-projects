# Onshore Rig Casing Simulator Visual QA

Status: PASS, superseding the earlier headless Chrome capture stall.

Evidence folder: `/Users/cameron/Documents/3D Project/.second-pass-work/thread-visual-qa/rig-sim`
App: `/Users/cameron/Documents/3D Project/onshore-rig-casing-simulator`
Original server used by this thread: `http://127.0.0.1:5340/`
Superseding Browser evidence: `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/`

## Verification Run

- `npm run verify` passed in this thread.
- The main orchestrator reran `npm run verify` after the WebGL fallback logging patch.
- The final verification log is at `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/rig-npm-verify.log`.

## Browser Plugin Evidence

The main orchestrator reran the rig simulator through the Codex in-app Browser plugin after this thread's headless Chrome screenshot capture stalled.

Superseding files:

- `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/rig-browser-plugin-snapshot-controls.json`
- `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/browser-plugin-screenshots/rig-iab-desktop-1440x900-initial.png`
- `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/browser-plugin-screenshots/rig-iab-desktop-1440x900-estop.png`
- `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/browser-plugin-screenshots/rig-iab-mobile-390x844-scene-default.png`
- `/Users/cameron/Documents/3D Project/.omo/ulw-loop/evidence/rig-sim/browser-plugin-screenshots/rig-iab-mobile-390x844-ops-panel.png`

Browser plugin DOM snapshots recorded Start, Pause, Resume, E-stop, Reset, mobile Ops, and mobile Scene state checks with zero failures.

## Environment Caveat

This thread's original headless Chrome path hit local WebGL/CDP screenshot timeouts. Those files remain as environment evidence in this packet, but they are superseded by the successful in-app Browser plugin control snapshots and IAB screenshots listed above. They are not an app-source blocker.

## Process Cleanup

- The rig Vite preview server used by the orchestrator was stopped.
- Ports `5242`, `5312`, and `5340` were clear during final cleanup verification.
- Pinball remained intentionally skipped per user redirect.

## Verdict

PASS. The rig simulator has Browser-plugin evidence for the primary controls, mobile panel behavior, visible scene surface, and production verification.
