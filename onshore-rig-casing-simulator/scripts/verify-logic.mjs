import * as THREE from 'three';
import { createRigSite } from '../src/scene/createRigSite.js';
import { CrewController } from '../src/core/CrewController.js';
import { RigController } from '../src/core/RigController.js';
import { EventLog } from '../src/core/EventLog.js';

const noop = () => {};

function canvasStub() {
  const context = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    fillText: noop,
    measureText: (text) => ({ width: String(text).length * 20 }),
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    moveTo: noop,
    lineTo: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    setTransform: noop,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData: noop,
    canvas: null,
  };
  const canvas = { width: 512, height: 128, getContext: () => context };
  context.canvas = canvas;
  return canvas;
}

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') return canvasStub();
    return { style: {}, append: noop, appendChild: noop, setAttribute: noop };
  },
};
globalThis.window = { devicePixelRatio: 1 };

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function advance(rig, scene, steps, dt = 0.05) {
  for (let index = 0; index < steps; index += 1) {
    rig.update(dt);
    scene.updateMatrixWorld(true);
  }
}

const scene = new THREE.Scene();
const site = createRigSite(scene, { targetDepth: 840 });
const log = new EventLog();
const crew = new CrewController(site.workers);
const rig = new RigController({ site, crew, eventLog: log, targetDepth: 840 });

rig.initialize();
assert(rig.togglePause() === false, 'Pause should be inert while the rig is idle.');
rig.setSpeed(5);
assert(rig.start(), 'Auto run should start.');
assert(!rig.start(), 'A second Start command should be rejected while already running.');
for (let index = 0; index < 1800 && rig.jointCount < 3; index += 1) {
  rig.update(0.05);
  scene.updateMatrixWorld(true);
}
assert(rig.jointCount >= 3, `Expected at least 3 completed joints, got ${rig.jointCount}.`);
assert(rig.casingDepth >= 126, `Expected at least 126 ft, got ${rig.casingDepth}.`);
assert(log.entries.some((entry) => entry.message.includes('Makeup torque reached')), 'Torque completion was not logged.');
assert(log.entries.some((entry) => entry.message.includes('Slips set')), 'Slips-set event was not logged.');

rig.reset();
rig.setSpeed(5);
rig.setScenario('tong_torque_fault');
rig.start();
for (let index = 0; index < 900 && !rig.tongFault; index += 1) rig.update(0.05);
assert(rig.tongFault, 'Tong torque fault did not latch.');
assert(site.powerTongs.clamp > 0.5, 'Tongs did not remain clamped during the fault.');
assert(!rig.setScenario('night_shift'), 'Scenario changes should be blocked while the tong fault is latched.');
assert(rig.scenario === 'tong_torque_fault', 'Blocked scenario command changed the active scenario.');
assert(site.warningLights.mode === 'alert', 'Fault warning beacon mode was overwritten.');
assert(rig.setMode('manual'), 'Manual mode should be available for fault release.');
assert(rig.manualToggleTongsClamp(), 'Manual tong release command should be accepted.');
advance(rig, scene, 20);
assert(!rig.tongFault, 'Manual tong release did not clear the fault.');
assert(site.powerTongs.targetClamp < 0.5, 'Manual release did not command the tongs open.');

rig.reset();
rig.setSpeed(5);
rig.setScenario('high_wind');
rig.start();
for (let index = 0; index < 1200 && !rig.windHold; index += 1) rig.update(0.05);
assert(rig.windHold, 'High-wind scenario did not trigger WIND HOLD.');
const frozenDepth = rig.casingDepth;
const frozenBlockHeight = site.hoist.blockHeight;
const frozenScenario = rig.scenario;
const frozenMode = rig.mode;
const frozenSpeed = rig.speed;
rig.emergencyStop();
advance(rig, scene, 50);
assert(rig.casingDepth === frozenDepth, 'E-stop did not freeze casing depth.');
assert(site.hoist.blockHeight === frozenBlockHeight, 'E-stop did not freeze block height.');
assert(site.warningLights.mode === 'estop', 'E-stop did not latch the warning lights in E-stop mode.');
assert(site.warningLights.beacons[0].userData.lens.material.color.getHex() === 0xff2339, 'E-stop beacon did not turn red.');
assert(site.warningLights.beacons[0].userData.lens.material.emissiveIntensity > 1, 'E-stop beacon was left in a dark pulse phase.');
assert(!rig.setScenario('night_shift'), 'Scenario change should be rejected during E-stop.');
assert(!rig.setMode('manual'), 'Mode change should be rejected during E-stop.');
assert(!rig.setSpeed(0.25), 'Speed change should be rejected during E-stop.');
assert(!rig.start(), 'Start should remain blocked during E-stop.');
assert(rig.scenario === frozenScenario && rig.mode === frozenMode && rig.speed === frozenSpeed, 'E-stop interlock allowed control state to change.');
assert(site.warningLights.mode === 'estop', 'A blocked control command changed the E-stop warning state.');

rig.reset();
assert(rig.setScenario('well_control_alert'), 'Well-control visual drill should activate.');
advance(rig, scene, 100);
assert(rig.safetyScenario === 'WELL CONTROL ALERT DRILL', 'Well-control drill did not activate.');
assert(site.props.statusLamp.material.color.getHex() === 0xff3545, 'BOP alert lamp did not change to red.');
assert(!rig.setMode('manual'), 'Manual mode should be blocked during the well-control drill.');
assert(!rig.manualMoveBlock(1), 'Manual equipment motion should be blocked during the well-control drill.');
assert(!rig.start(), 'Start should be blocked during the well-control drill.');
assert(rig.setScenario('normal'), 'Selecting Normal should clear the safety drill.');
assert(!rig.safetyScenario, 'Safety drill did not clear when returning to Normal.');

rig.reset();
assert(rig.setMode('manual'), 'Manual mode should engage from a reset rig.');
assert(rig.manualSelectNextJoint(), 'Manual joint selection failed.');
assert(rig.manualStageJoint(), 'Manual joint staging failed.');
assert(!rig.manualStageJoint(), 'A duplicate manual stage command should be rejected while staging is active.');
advance(rig, scene, 70);
assert(!rig.manualStageActive, 'Manual stage tween did not complete.');
assert(rig.currentJoint?.connectionStatus === 'STAGED', 'Manual staging did not leave the joint at pickup.');
const initialBlockTarget = site.hoist.targetBlockHeight;
assert(rig.manualMoveBlock(1) && site.hoist.targetBlockHeight > initialBlockTarget, 'Manual block-up command failed.');
assert(rig.manualMoveBlock(-1), 'Manual block-down command failed.');
assert(rig.manualToggleSlips() && site.slips.targetClosed < 0.5, 'Manual slips command failed.');
assert(rig.manualToggleElevator() && site.hoist.targetLatch > 0.5, 'Manual elevator command failed.');
assert(rig.manualToggleTongsSwing() && site.powerTongs.targetSwing > 0.5, 'Manual tong swing command failed.');
assert(rig.manualToggleTongsClamp() && site.powerTongs.targetClamp > 0.5, 'Manual tong clamp command failed.');
const torqueBefore = site.powerTongs.targetTorque;
assert(rig.manualApplyMakeup() && site.powerTongs.targetTorque > torqueBefore, 'Manual makeup command failed.');
assert(rig.toggleCirculation() && rig.circulationEnabled, 'Manual circulation command failed.');
assert(rig.routeCrewSafe() && crew.safe, 'Manual crew safe-route command failed.');

console.log('Rig logic verification passed:');
console.log(`  ${site.pipeRack.joints.length} procedural casing joints`);
console.log(`  ${Object.keys(site.workers).length} coordinated crew avatars`);
console.log('  Auto cycle, manual equipment, safety drills, fault release, wind hold, and E-stop interlocks validated');
