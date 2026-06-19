import * as THREE from 'three';
import { StateMachine } from './StateMachine.js';
import { TweenManager } from '../utils/animation.js';
import {
  clamp,
  easeInOutCubic,
  lerp,
  quadraticBezier3,
  saturate,
  smootherstep,
  smoothstep,
} from '../utils/math.js';

export const RIG_STATES = Object.freeze({
  READY: 'RIG_READY',
  STAGE: 'STAGE_CASING',
  PICKUP: 'PICKUP_JOINT',
  HOIST: 'HOIST_TO_FLOOR',
  STAB: 'STAB_CONNECTION',
  MAKEUP: 'MAKEUP_CONNECTION',
  RELEASE: 'RELEASE_TOOLS',
  LOWER: 'LOWER_CASING',
  SET_SLIPS: 'SET_SLIPS',
  COMPLETE: 'CYCLE_COMPLETE',
});

const STATE_LABELS = {
  [RIG_STATES.READY]: 'RIG READY',
  [RIG_STATES.STAGE]: 'STAGE CASING',
  [RIG_STATES.PICKUP]: 'PICKUP JOINT',
  [RIG_STATES.HOIST]: 'HOIST TO FLOOR',
  [RIG_STATES.STAB]: 'STAB CONNECTION',
  [RIG_STATES.MAKEUP]: 'MAKEUP CONNECTION',
  [RIG_STATES.RELEASE]: 'RELEASE TOOLS',
  [RIG_STATES.LOWER]: 'LOWER CASING',
  [RIG_STATES.SET_SLIPS]: 'SET SLIPS',
  [RIG_STATES.COMPLETE]: 'CYCLE COMPLETE',
};

const STATE_DURATIONS = {
  [RIG_STATES.READY]: Infinity,
  [RIG_STATES.STAGE]: 4.2,
  [RIG_STATES.PICKUP]: 5.0,
  [RIG_STATES.HOIST]: 3.3,
  [RIG_STATES.STAB]: 3.0,
  [RIG_STATES.MAKEUP]: 4.8,
  [RIG_STATES.RELEASE]: 2.6,
  [RIG_STATES.LOWER]: 5.3,
  [RIG_STATES.SET_SLIPS]: 3.6,
  [RIG_STATES.COMPLETE]: 1.5,
};

const NEXT_STATE = {
  [RIG_STATES.STAGE]: RIG_STATES.PICKUP,
  [RIG_STATES.PICKUP]: RIG_STATES.HOIST,
  [RIG_STATES.HOIST]: RIG_STATES.STAB,
  [RIG_STATES.STAB]: RIG_STATES.MAKEUP,
  [RIG_STATES.MAKEUP]: RIG_STATES.RELEASE,
  [RIG_STATES.RELEASE]: RIG_STATES.LOWER,
  [RIG_STATES.LOWER]: RIG_STATES.SET_SLIPS,
  [RIG_STATES.SET_SLIPS]: RIG_STATES.COMPLETE,
};

const SCENARIOS = new Set([
  'normal',
  'night_shift',
  'high_wind',
  'tong_torque_fault',
  'catwalk_delay',
  'well_control_alert',
  'safety_stand_down',
]);

const tempPosition = new THREE.Vector3();
const tempElevator = new THREE.Vector3();

export class RigController {
  constructor({ site, crew, eventLog, targetDepth = 840 }) {
    this.site = site;
    this.crew = crew;
    this.eventLog = eventLog;
    this.targetDepth = targetDepth;
    this.depthPerJoint = 42;
    this.requiredTorque = 18000;
    this.manualTweens = new TweenManager();

    this.mode = 'auto';
    this.speed = 1;
    this.running = false;
    this.paused = false;
    this.emergencyStopped = false;
    this.scenario = 'normal';
    this.safetyScenario = '';
    this.tongFault = false;
    this.windHold = false;
    this.windSpeed = 8;
    this.windDirection = 0.28;
    this.simulationTime = 0;
    this.operationElapsed = 0;
    this.jointCount = 0;
    this.casingDepth = 0;
    this.currentJoint = null;
    this.currentJointId = '—';
    this.lastJointId = '—';
    this.depthAtLowerStart = 0;
    this.circulationEnabled = false;
    this.stateFlags = {};
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;
    this.manualStatus = 'READY';
    this.manualStageActive = false;

    const definitions = {};
    for (const state of Object.values(RIG_STATES)) {
      definitions[state] = {
        duration: STATE_DURATIONS[state],
        next: state === RIG_STATES.COMPLETE
          ? () => this.#shouldContinue() ? RIG_STATES.STAGE : RIG_STATES.READY
          : NEXT_STATE[state] || null,
      };
    }

    this.stateMachine = new StateMachine({
      definitions,
      initial: RIG_STATES.READY,
      onEnter: (state, previous) => this.#onEnterState(state, previous),
      onExit: (state, next) => this.#onExitState(state, next),
      onUpdate: (state, progress, dt) => this.#updateState(state, progress, dt),
    });
  }

  initialize() {
    this.crew.initialize();
    this.stateMachine.initialize();
    this.eventLog.add('Rig initialized. Procedural equipment checks complete.');
  }

  start() {
    if (this.emergencyStopped) {
      this.eventLog.add('Start blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.tongFault) {
      this.eventLog.add('Start blocked: tong torque fault remains latched.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Start blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.running) {
      this.eventLog.add('Start ignored: operation is already active.', 'warning');
      return false;
    }

    this.paused = false;
    this.running = true;
    if (this.mode === 'auto') {
      if (this.stateMachine.state === RIG_STATES.READY) {
        if (!this.#shouldContinue()) {
          this.eventLog.add('Target depth reached. Reset to start a new run.', 'warning');
          this.running = false;
          return false;
        }
        this.stateMachine.transition(RIG_STATES.STAGE);
      } else if (this.stateMachine.holdReason === 'MANUAL') {
        this.stateMachine.clearHold();
      }
    }
    this.eventLog.add(this.mode === 'auto' ? 'Automatic casing operation started.' : 'Manual equipment control enabled.');
    return true;
  }

  togglePause() {
    if (!this.running || this.emergencyStopped || this.safetyScenario) return this.paused;
    this.paused = !this.paused;
    this.eventLog.add(this.paused ? 'Simulation paused.' : 'Simulation resumed.');
    return this.paused;
  }

  reset() {
    this.manualTweens.clear();
    this.mode = 'auto';
    this.speed = 1;
    this.running = false;
    this.paused = false;
    this.emergencyStopped = false;
    this.scenario = 'normal';
    this.safetyScenario = '';
    this.tongFault = false;
    this.windHold = false;
    this.windSpeed = 8;
    this.windDirection = 0.28;
    this.simulationTime = 0;
    this.operationElapsed = 0;
    this.jointCount = 0;
    this.casingDepth = 0;
    this.currentJoint = null;
    this.currentJointId = '—';
    this.lastJointId = '—';
    this.depthAtLowerStart = 0;
    this.circulationEnabled = false;
    this.stateFlags = {};
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;
    this.manualStatus = 'READY';
    this.manualStageActive = false;

    this.site.pipeRack.reset();
    this.site.catwalk.reset();
    this.site.hoist.reset();
    this.site.slips.reset();
    this.site.powerTongs.reset();
    this.site.rigFloor.reset();
    this.site.wellbore.reset();
    this.site.mudSystem.reset();
    this.site.props.setBopAlert(false);
    this.site.warningLights.setMode('normal');
    this.site.safetyZones.setState(RIG_STATES.READY, false);
    this.crew.reset();
    this.stateMachine.reset(RIG_STATES.READY);
    this.eventLog.add('Rig reset complete. All interlocks restored.');
  }

  emergencyStop() {
    if (this.emergencyStopped) return;
    this.emergencyStopped = true;
    this.running = false;
    this.paused = true;
    this.stateMachine.setHold('E-STOP');
    this.site.warningLights.setMode('estop');
    this.eventLog.add('Emergency stop engaged. All simulated motion frozen.', 'danger');
  }

  setMode(mode) {
    const next = mode === 'manual' ? 'manual' : 'auto';
    if (this.emergencyStopped) {
      this.eventLog.add('Mode change blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Mode change blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.mode === next) return true;

    this.mode = next;
    this.paused = false;
    if (next === 'manual') {
      this.running = true;
      this.stateMachine.setHold('MANUAL');
      this.manualStatus = this.tongFault ? 'FAULT RELEASE REQUIRED' : 'DIRECT CONTROL';
      this.eventLog.add('Manual mode selected. Automated state progression held.');
    } else {
      this.manualTweens.clear();
      this.manualStageActive = false;
      this.running = false;
      if (!this.tongFault && !this.windHold) this.stateMachine.clearHold();
      this.manualStatus = 'READY';
      this.eventLog.add('Auto mode selected. Press Start to continue the state machine.');
    }
    return true;
  }

  setSpeed(value) {
    if (this.emergencyStopped) return false;
    this.speed = clamp(Number(value) || 1, 0.25, 5);
    return true;
  }

  setScenario(scenario) {
    if (this.emergencyStopped) {
      this.eventLog.add('Scenario change blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.tongFault) {
      this.eventLog.add('Scenario change blocked while the tong torque fault is latched.', 'danger');
      return false;
    }
    const next = SCENARIOS.has(scenario) ? scenario : 'normal';
    const previousSafetyScenario = this.safetyScenario;
    this.scenario = next;
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;

    if (previousSafetyScenario) {
      this.safetyScenario = '';
      this.site.props.setBopAlert(false);
      this.running = false;
      this.paused = false;
      if (!this.tongFault) this.stateMachine.clearHold();
      this.crew.applyState(this.stateMachine.state);
    }

    if (next === 'normal') {
      this.windHold = false;
      if (!this.tongFault) this.stateMachine.clearHold();
      this.site.warningLights.setMode('normal');
      this.eventLog.add('Normal casing run scenario selected.');
      return true;
    }

    if (next === 'night_shift') {
      this.site.warningLights.setMode('normal');
      this.eventLog.add('Night shift lighting active.');
      return true;
    }

    if (next === 'high_wind') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('High wind caution active. Hoisting rate reduced.', 'warning');
      return true;
    }

    if (next === 'tong_torque_fault') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('Tong torque fault scenario armed.', 'warning');
      return true;
    }

    if (next === 'catwalk_delay') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('Catwalk delay scenario active.', 'warning');
      return true;
    }

    if (next === 'well_control_alert') {
      this.safetyScenario = 'WELL CONTROL ALERT DRILL';
      this.running = false;
      this.paused = false;
      this.stateMachine.setHold('WELL CONTROL ALERT DRILL');
      this.site.warningLights.setMode('alert');
      this.site.props.setBopAlert(true);
      this.site.safetyZones.setState(this.stateMachine.state, true);
      this.crew.routeSafe({ muster: false });
      this.eventLog.add('Well control alert drill active. Operation paused; crew routing safe.', 'danger');
      return true;
    }

    if (next === 'safety_stand_down') {
      this.safetyScenario = 'SAFETY STAND-DOWN';
      this.running = false;
      this.paused = false;
      this.stateMachine.setHold('SAFETY STAND-DOWN');
      this.site.warningLights.setMode('caution');
      this.site.props.setBopAlert(false);
      this.site.safetyZones.setState(this.stateMachine.state, true);
      this.crew.routeSafe({ muster: true });
      this.eventLog.add('Safety stand-down active. Crew moving to muster zone.', 'warning');
      return true;
    }
    return true;
  }

  update(dt) {
    if (this.emergencyStopped) return;
    if (this.paused) return;

    const simDt = Math.min(0.08, dt) * this.speed;
    this.simulationTime += simDt;
    this.#updateWind(simDt);

    if (this.safetyScenario) {
      this.crew.update(simDt, this.simulationTime);
      this.site.warningLights.update(this.simulationTime);
      this.site.safetyZones.update(simDt, this.simulationTime);
      this.site.dust.update(simDt, this.windSpeed, this.windDirection);
      this.site.props.update(simDt, this.simulationTime, this.windSpeed, this.windDirection);
      return;
    }

    if (this.mode === 'auto' && this.running) {
      let rate = this.scenario === 'high_wind' ? 0.65 : 1;
      if (this.scenario === 'catwalk_delay' && this.stateMachine.state === RIG_STATES.STAGE) rate *= 0.42;
      if (!this.stateMachine.holdReason) {
        this.operationElapsed += simDt;
        this.stateMachine.update(simDt * rate);
      } else {
        this.stateMachine.update(0);
      }
    } else if (this.mode === 'manual' && this.running) {
      this.manualTweens.update(simDt);
      this.operationElapsed += simDt;
    }

    this.site.hoist.update(simDt, this.simulationTime);
    this.site.catwalk.update(simDt, this.running);
    this.site.slips.update(simDt);
    this.site.powerTongs.update(simDt, this.site.powerTongs.clamp > 0.75 && this.site.powerTongs.swing > 0.8);
    this.site.mudSystem.update(simDt, this.simulationTime);
    this.crew.update(simDt, this.simulationTime);
    this.currentJoint?.update(this.simulationTime, this.#swayAmount());
    this.site.dust.update(simDt, this.windSpeed, this.windDirection);
    this.site.warningLights.update(this.simulationTime);
    this.site.safetyZones.update(simDt, this.simulationTime);
    this.site.props.update(simDt, this.simulationTime, this.windSpeed, this.windDirection);
  }

  #updateWind() {
    if (this.scenario === 'high_wind') {
      this.windSpeed = 33 + Math.sin(this.simulationTime * 0.33) * 6.2 + Math.sin(this.simulationTime * 0.91) * 1.7;
      this.windDirection = 0.35 + Math.sin(this.simulationTime * 0.14) * 0.22;
      if (this.windSpeed >= 38 && !this.windHold && this.running && this.mode === 'auto') {
        this.windHold = true;
        this.stateMachine.setHold('WIND HOLD');
        this.site.warningLights.setMode('alert');
        this.crew.routeSafe({ muster: false });
        this.eventLog.add(`Wind hold active at ${this.windSpeed.toFixed(1)} mph. Hoisting paused.`, 'warning');
      } else if (this.windHold && this.windSpeed <= 34.5) {
        this.windHold = false;
        if (!this.tongFault) this.stateMachine.clearHold();
        this.site.warningLights.setMode('caution');
        this.crew.applyState(this.stateMachine.state, { highWind: true });
        this.eventLog.add(`Wind hold cleared at ${this.windSpeed.toFixed(1)} mph.`, 'info');
      }
    } else {
      this.windSpeed = 8.5 + Math.sin(this.simulationTime * 0.2) * 1.8;
      this.windDirection = 0.28 + Math.sin(this.simulationTime * 0.1) * 0.08;
      if (this.windHold) {
        this.windHold = false;
        if (!this.tongFault) this.stateMachine.clearHold();
      }
    }
  }

  #swayAmount() {
    if (!this.currentJoint?.suspended) return 0;
    return 0.008 + this.windSpeed * 0.0011;
  }

  #onEnterState(state) {
    this.stateFlags = {};
    this.site.safetyZones.setState(state, false);
    this.crew.applyState(state, { highWind: this.scenario === 'high_wind' });

    switch (state) {
      case RIG_STATES.READY:
        this.site.slips.setClosed(true);
        this.site.hoist.setHeight(49);
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(false);
        this.site.powerTongs.reset();
        this.site.catwalk.setProgress(0);
        this.site.catwalk.status = 'LOADED';
        if (this.casingDepth >= this.targetDepth) {
          this.running = false;
          this.eventLog.add('Target casing depth reached. Operation complete.');
        }
        break;
      case RIG_STATES.STAGE:
        this.#ensureCurrentJoint();
        if (!this.currentJoint) {
          this.running = false;
          this.stateMachine.setHold('NO CASING AVAILABLE');
          this.eventLog.add('No casing joints remain in the rack queue.', 'danger');
          break;
        }
        this.currentJoint.connectionStatus = 'STAGING';
        this.currentJoint.setSuspended(false);
        this.stageStart = this.currentJoint.group.position.clone();
        this.stageControl = new THREE.Vector3(30, 2.9, 0);
        this.stageEnd = new THREE.Vector3(15.2, 6.95, 0);
        this.site.catwalk.status = this.scenario === 'catwalk_delay' ? 'DELAYED' : 'STAGING';
        this.eventLog.add(`Joint ${this.currentJoint.id} selected from rack queue.`);
        if (this.scenario === 'catwalk_delay') this.eventLog.add('Catwalk response delay detected.', 'warning');
        break;
      case RIG_STATES.PICKUP:
        this.currentJoint.connectionStatus = 'PICKUP';
        this.site.catwalk.status = 'AT PICKUP';
        this.eventLog.add(`Joint ${this.currentJoint.id} staged on catwalk.`);
        break;
      case RIG_STATES.HOIST:
        this.currentJoint.connectionStatus = 'SUSPENDED';
        this.eventLog.add(`Joint ${this.currentJoint.id} hoisting toward rig floor.`);
        break;
      case RIG_STATES.STAB:
        this.currentJoint.connectionStatus = 'ALIGNING';
        this.eventLog.add('Roughnecks in guide positions; connection alignment active.');
        break;
      case RIG_STATES.MAKEUP:
        this.site.slips.setClosed(true);
        this.currentJoint.connectionStatus = 'STABBED';
        this.eventLog.add('Connection stabbed. Slips holding casing string.');
        break;
      case RIG_STATES.RELEASE:
        this.eventLog.add('Makeup torque reached. Releasing power tongs.');
        break;
      case RIG_STATES.LOWER:
        this.depthAtLowerStart = this.jointCount * this.depthPerJoint;
        this.site.rigFloor.setStringPresent(false);
        this.eventLog.add('Slips preparing to release for casing lower.');
        break;
      case RIG_STATES.SET_SLIPS:
        this.site.rigFloor.setStringPresent(true);
        this.eventLog.add(`Casing lowered ${this.depthPerJoint} ft. Setting slips.`);
        break;
      case RIG_STATES.COMPLETE: {
        const completedId = this.currentJoint?.id || this.currentJointId;
        if (this.currentJoint) {
          this.currentJoint.connectionStatus = 'COMPLETE';
          this.currentJoint.setSuspended(false);
          this.currentJoint.group.visible = false;
        }
        this.jointCount += 1;
        this.casingDepth = Math.min(this.targetDepth, this.jointCount * this.depthPerJoint);
        this.site.wellbore.setDepth(this.casingDepth);
        this.lastJointId = completedId;
        this.currentJointId = completedId;
        this.eventLog.add(`Joint ${completedId} complete. ${this.casingDepth.toFixed(0)} ft casing depth.`);
        this.currentJoint = null;
        this.site.catwalk.status = 'RESETTING';
        this.site.catwalk.setProgress(0);
        break;
      }
      default:
        break;
    }
  }

  #onExitState(state) {
    if (state === RIG_STATES.COMPLETE && !this.#shouldContinue()) this.running = false;
  }

  #updateState(state, progress) {
    if (!this.currentJoint && ![RIG_STATES.READY, RIG_STATES.COMPLETE].includes(state)) return;
    const p = saturate(progress);
    const e = easeInOutCubic(p);

    switch (state) {
      case RIG_STATES.STAGE:
        quadraticBezier3(tempPosition, this.stageStart, this.stageControl, this.stageEnd, e);
        this.currentJoint.setPose(tempPosition, Math.PI / 2);
        this.site.catwalk.setProgress(e);
        if (p > 0.72 && !this.stateFlags.staged) {
          this.stateFlags.staged = true;
          this.eventLog.add(`Catwalk rollers advancing ${this.currentJoint.id} to pickup position.`);
        }
        break;

      case RIG_STATES.PICKUP: {
        if (p < 0.36) {
          const approach = smoothstep(p / 0.36);
          this.site.hoist.setHeight(lerp(49, 26, approach));
          this.site.hoist.setLateralOffset(lerp(0, 8.5, approach));
          this.site.hoist.setLatch(false);
          this.currentJoint.setPose(this.stageEnd, Math.PI / 2);
        } else {
          const lift = easeInOutCubic((p - 0.36) / 0.64);
          this.site.hoist.setLatch(true);
          this.site.hoist.setHeight(lerp(26, 31, lift));
          this.site.hoist.setLateralOffset(lerp(8.5, 3.2, lift));
          const targetCenter = tempElevator.set(
            lerp(8.5, 3.2, lift),
            lerp(13.2, 31 - 8.45 - this.currentJoint.length / 2, lift),
            0,
          );
          tempPosition.lerpVectors(this.stageEnd, targetCenter, lift);
          this.currentJoint.setPose(tempPosition, lerp(Math.PI / 2, 0, lift));
          this.currentJoint.setSuspended(true);
          if (!this.stateFlags.latched) {
            this.stateFlags.latched = true;
            this.eventLog.add('Casing elevators latched.');
          }
        }
        break;
      }

      case RIG_STATES.HOIST:
        this.site.hoist.setHeight(lerp(31, 36, e));
        this.site.hoist.setLateralOffset(lerp(3.2, 0, e));
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        if (p > 0.6 && !this.stateFlags.floor) {
          this.stateFlags.floor = true;
          this.eventLog.add('Joint suspended over rig floor; guide positions confirmed.');
        }
        break;

      case RIG_STATES.STAB:
        this.site.hoist.setHeight(lerp(36, 28.9, e));
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        if (p > 0.86 && !this.stateFlags.stabbed) {
          this.stateFlags.stabbed = true;
          this.currentJoint.connectionStatus = 'STABBED';
          this.eventLog.add('Connection seated in coupling.');
        }
        break;

      case RIG_STATES.MAKEUP: {
        this.site.hoist.setHeight(28.9);
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        this.site.slips.setClosed(true);
        const swing = smoothstep(p / 0.26);
        const clampAmount = smoothstep((p - 0.22) / 0.2);
        const torqueAmount = smootherstep((p - 0.4) / 0.48);
        this.site.powerTongs.setSwing(swing > 0.01, true);
        this.site.powerTongs.swing = swing;
        this.site.powerTongs.targetSwing = swing;
        this.site.powerTongs.setClamp(clampAmount > 0.01, true);
        this.site.powerTongs.clamp = clampAmount;
        this.site.powerTongs.targetClamp = clampAmount;
        this.site.powerTongs.setTorque(this.requiredTorque * torqueAmount);
        this.site.powerTongs.rotationAmount += torqueAmount * 0.08;

        if (p > 0.24 && !this.stateFlags.tongIn) {
          this.stateFlags.tongIn = true;
          this.eventLog.add('Power tongs swung in.');
        }
        if (p > 0.4 && !this.stateFlags.clamped) {
          this.stateFlags.clamped = true;
          this.eventLog.add('Power tongs clamped.');
        }

        if (
          this.scenario === 'tong_torque_fault'
          && torqueAmount >= 0.58
          && !this.tongFault
        ) {
          this.tongFault = true;
          this.stateMachine.setHold('TONG TORQUE FAULT');
          this.site.warningLights.setMode('alert');
          this.eventLog.add('Tong torque fault detected. Makeup stopped with tongs clamped.', 'danger');
        }

        if (p > 0.9 && !this.stateFlags.torqueComplete) {
          this.stateFlags.torqueComplete = true;
          this.currentJoint.connectionStatus = 'MADE UP';
          this.eventLog.add(`Makeup torque reached ${this.requiredTorque.toLocaleString()} ft·lbf.`);
        }
        break;
      }

      case RIG_STATES.RELEASE: {
        this.site.hoist.setHeight(28.9);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        const releaseClamp = 1 - smoothstep(p / 0.42);
        const releaseSwing = 1 - smoothstep((p - 0.2) / 0.68);
        this.site.powerTongs.clamp = releaseClamp;
        this.site.powerTongs.targetClamp = releaseClamp;
        this.site.powerTongs.swing = releaseSwing;
        this.site.powerTongs.targetSwing = releaseSwing;
        this.site.powerTongs.setTorque(lerp(this.requiredTorque, 0, e));
        if (p > 0.5 && !this.stateFlags.released) {
          this.stateFlags.released = true;
          this.eventLog.add('Power tongs released and clear of well center.');
        }
        break;
      }

      case RIG_STATES.LOWER: {
        const lowering = saturate((p - 0.12) / 0.88);
        const lowerEase = easeInOutCubic(lowering);
        this.site.slips.setClosed(p < 0.1);
        this.site.hoist.setHeight(lerp(28.9, 16.4, lowerEase));
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        this.casingDepth = Math.min(this.targetDepth, this.depthAtLowerStart + this.depthPerJoint * lowerEase);
        this.site.wellbore.setDepth(this.casingDepth);
        if (p > 0.12 && !this.stateFlags.slipsOpen) {
          this.stateFlags.slipsOpen = true;
          this.eventLog.add('Slips opened. Casing string lowering.');
        }
        break;
      }

      case RIG_STATES.SET_SLIPS: {
        this.site.slips.setClosed(p > 0.18);
        this.site.hoist.setLatch(p < 0.43);
        const returnProgress = smoothstep((p - 0.32) / 0.68);
        this.site.hoist.setHeight(lerp(16.4, 49, returnProgress));
        this.site.hoist.setLateralOffset(0);
        if (this.currentJoint) {
          if (p < 0.4) this.#attachJointToElevator();
          else this.currentJoint.group.visible = false;
        }
        if (p > 0.25 && !this.stateFlags.slipsSet) {
          this.stateFlags.slipsSet = true;
          this.eventLog.add('Slips set and holding casing string.');
        }
        if (p > 0.48 && !this.stateFlags.elevatorOpen) {
          this.stateFlags.elevatorOpen = true;
          this.eventLog.add('Elevators unlatched; traveling block returning home.');
        }
        break;
      }

      default:
        break;
    }
  }

  #attachJointToElevator() {
    const x = this.site.hoist.lateralOffset;
    const elevatorY = this.site.hoist.blockHeight - 8.45;
    tempPosition.set(x, elevatorY - this.currentJoint.length / 2, 0);
    this.currentJoint.setPose(tempPosition, 0);
    this.currentJoint.setSuspended(true);
  }

  #ensureCurrentJoint() {
    if (this.currentJoint) return this.currentJoint;
    this.currentJoint = this.site.pipeRack.dequeue();
    if (this.currentJoint) {
      this.currentJointId = this.currentJoint.id;
      this.currentJoint.group.visible = true;
    }
    return this.currentJoint;
  }

  #shouldContinue() {
    return this.casingDepth < this.targetDepth && this.site.pipeRack.remaining() > 0;
  }

  #ensureManual() {
    if (this.emergencyStopped) {
      this.eventLog.add('Manual command blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Manual command blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.mode !== 'manual') {
      this.eventLog.add('Manual command blocked: switch the mode selector to MANUAL.', 'warning');
      return false;
    }
    this.running = true;
    this.paused = false;
    return true;
  }

  manualSelectNextJoint() {
    if (!this.#ensureManual()) return false;
    if (this.currentJoint) {
      this.eventLog.add(`Joint ${this.currentJoint.id} already selected.`, 'warning');
      return false;
    }
    const joint = this.#ensureCurrentJoint();
    if (!joint) {
      this.eventLog.add('No casing joints remain in queue.', 'danger');
      return false;
    }
    this.manualStatus = 'JOINT SELECTED';
    this.eventLog.add(`Manual selection: ${joint.id}.`);
    return true;
  }

  manualStageJoint() {
    if (!this.#ensureManual()) return false;
    if (this.manualStageActive) {
      this.eventLog.add('Manual stage ignored: a joint is already moving on the catwalk.', 'warning');
      return false;
    }
    const joint = this.#ensureCurrentJoint();
    if (!joint) return false;
    if (joint.connectionStatus === 'STAGED') {
      this.eventLog.add(`Joint ${joint.id} is already staged.`, 'warning');
      return false;
    }

    const start = joint.group.position.clone();
    const control = new THREE.Vector3(30, 2.9, 0);
    const end = new THREE.Vector3(15.2, 6.95, 0);
    this.manualStageActive = true;
    joint.connectionStatus = 'MANUAL STAGING';
    this.site.catwalk.status = 'MANUAL STAGE';
    this.manualStatus = 'STAGING JOINT';
    this.manualTweens.add({
      duration: 2.8,
      onUpdate: (value) => {
        quadraticBezier3(tempPosition, start, control, end, value);
        joint.setPose(tempPosition, Math.PI / 2);
        this.site.catwalk.setProgress(value);
      },
      onComplete: () => {
        this.manualStageActive = false;
        joint.connectionStatus = 'STAGED';
        this.site.catwalk.status = 'AT PICKUP';
        this.manualStatus = 'JOINT STAGED';
        this.eventLog.add(`Manual stage complete: ${joint.id}.`);
      },
    });
    this.eventLog.add(`Manual stage command issued for ${joint.id}.`);
    return true;
  }

  manualMoveBlock(direction) {
    if (!this.#ensureManual()) return false;
    const delta = direction > 0 ? 3 : -3;
    this.site.hoist.setHeight(this.site.hoist.targetBlockHeight + delta, false);
    this.manualStatus = direction > 0 ? 'BLOCK RAISING' : 'BLOCK LOWERING';
    this.eventLog.add(direction > 0 ? 'Manual block raise command.' : 'Manual block lower command.');
    return true;
  }

  manualToggleSlips() {
    if (!this.#ensureManual()) return false;
    const close = this.site.slips.targetClosed < 0.5;
    this.site.slips.setClosed(close, false);
    this.manualStatus = close ? 'SLIPS CLOSING' : 'SLIPS OPENING';
    this.eventLog.add(close ? 'Manual slips close command.' : 'Manual slips open command.');
    return true;
  }

  manualToggleElevator() {
    if (!this.#ensureManual()) return false;
    const latch = this.site.hoist.targetLatch < 0.5;
    this.site.hoist.setLatch(latch, false);
    if (this.currentJoint) this.currentJoint.setSuspended(latch);
    this.manualStatus = latch ? 'ELEVATORS LATCHING' : 'ELEVATORS OPENING';
    this.eventLog.add(latch ? 'Manual elevator latch command.' : 'Manual elevator unlatch command.');
    return true;
  }

  manualToggleTongsSwing() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Tong swing blocked while the torque fault is latched.', 'danger');
      return false;
    }
    const engaged = this.site.powerTongs.targetSwing < 0.5;
    this.site.powerTongs.setSwing(engaged, false);
    this.manualStatus = engaged ? 'TONGS SWINGING IN' : 'TONGS SWINGING OUT';
    this.eventLog.add(engaged ? 'Manual tongs swing-in command.' : 'Manual tongs swing-out command.');
    return true;
  }

  manualToggleTongsClamp() {
    if (!this.#ensureManual()) return false;
    const clamp = this.site.powerTongs.targetClamp < 0.5;
    this.site.powerTongs.setClamp(clamp, false);
    if (!clamp && this.tongFault) {
      this.tongFault = false;
      this.site.powerTongs.setTorque(0);
      this.stateMachine.clearHold();
      this.site.warningLights.setMode(this.scenario === 'high_wind' ? 'caution' : 'normal');
      this.eventLog.add('Tong torque fault cleared by manual release.', 'warning');
    }
    this.manualStatus = clamp ? 'TONGS CLAMPING' : 'TONGS RELEASING';
    this.eventLog.add(clamp ? 'Manual tongs clamp command.' : 'Manual tongs release command.');
    return true;
  }

  manualApplyMakeup() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Manual makeup blocked while the torque fault is latched.', 'danger');
      return false;
    }
    this.site.powerTongs.setSwing(true, false);
    this.site.powerTongs.setClamp(true, false);
    this.site.powerTongs.addRotation(0.4, 1400);
    if (this.currentJoint) this.currentJoint.connectionStatus = 'MANUAL MAKEUP';
    this.manualStatus = 'APPLYING ROTATION';
    this.eventLog.add(`Manual makeup rotation applied; torque ${this.site.powerTongs.targetTorque.toFixed(0)} ft·lbf.`);
    return true;
  }

  toggleCirculation() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Circulation control blocked while the torque fault is latched.', 'danger');
      return false;
    }
    this.circulationEnabled = !this.circulationEnabled;
    this.site.mudSystem.setCirculating(this.circulationEnabled);
    this.manualStatus = this.circulationEnabled ? 'CIRCULATION ON' : 'CIRCULATION OFF';
    this.eventLog.add(this.circulationEnabled ? 'Circulation visualization enabled.' : 'Circulation visualization disabled.');
    return true;
  }

  routeCrewSafe() {
    if (!this.#ensureManual()) return false;
    this.crew.routeSafe({ muster: false });
    this.manualStatus = 'CREW ROUTING SAFE';
    this.eventLog.add('Crew routed to safe positions.');
    return true;
  }

  getSnapshot() {
    const state = this.stateMachine.state;
    const activeJoint = this.currentJoint;
    const stringWeight = 105 + this.casingDepth * 0.16;
    const hoisting = [RIG_STATES.PICKUP, RIG_STATES.HOIST, RIG_STATES.STAB, RIG_STATES.LOWER].includes(state);
    const suspendedWeight = activeJoint?.suspended ? activeJoint.weight : 0;
    const hookload = this.site.slips.closed > 0.72 && state === RIG_STATES.MAKEUP
      ? 38 + suspendedWeight
      : hoisting
        ? stringWeight + suspendedWeight + Math.sin(this.simulationTime * 2.2) * 3.5
        : 22 + suspendedWeight * 0.45;
    const circulation = this.circulationEnabled || (state === RIG_STATES.LOWER && this.site.mudSystem.targetCirculating);
    const standpipePressure = circulation ? 2360 + Math.sin(this.simulationTime * 4.5) * 70 : 0;
    const pitVolume = 512.6 - this.casingDepth * 0.006 + (circulation ? Math.sin(this.simulationTime * 1.2) * 0.35 : 0);
    const remainingDepth = Math.max(0, this.targetDepth - this.casingDepth);
    const cycleSeconds = 33.3;
    const estimatedSecondsRemaining = (remainingDepth / this.depthPerJoint) * cycleSeconds / Math.max(0.25, this.speed);
    const operationProgress = clamp((this.casingDepth / this.targetDepth) * 100, 0, 100);

    let currentState = STATE_LABELS[state];
    if (this.emergencyStopped) currentState = 'E-STOP';
    else if (this.tongFault) currentState = 'TONG TORQUE FAULT';
    else if (this.windHold) currentState = 'WIND HOLD';
    else if (this.safetyScenario) currentState = this.safetyScenario;
    else if (this.paused) currentState = `PAUSED · ${STATE_LABELS[state]}`;
    else if (this.mode === 'manual') currentState = `MANUAL · ${this.manualStatus}`;

    let wellControlStatus = 'NORMAL';
    if (this.safetyScenario === 'WELL CONTROL ALERT DRILL') wellControlStatus = 'ALERT DRILL';
    else if (this.emergencyStopped) wellControlStatus = 'E-STOP HOLD';

    return {
      currentState,
      stateKey: state,
      stateProgress: this.stateMachine.progress * 100,
      operationProgress,
      running: this.running,
      paused: this.paused,
      mode: this.mode,
      speed: this.speed,
      scenario: this.scenario,
      safetyScenario: this.safetyScenario,
      manualStatus: this.manualStatus,
      manualBusy: this.manualStageActive,
      hasCurrentJoint: Boolean(activeJoint),
      jointCount: this.jointCount,
      jointsRemaining: this.site.pipeRack.remaining(),
      currentJointId: activeJoint?.id || this.currentJointId || '—',
      currentJointStatus: activeJoint?.connectionStatus || (this.jointCount ? 'STRING HELD' : 'QUEUED'),
      casingDepth: this.casingDepth,
      targetDepth: this.targetDepth,
      blockHeight: this.site.hoist.blockHeight,
      hookload: Math.max(0, hookload),
      tongTorque: this.site.powerTongs.torque,
      slipStatus: this.site.slips.closed > 0.72 ? 'LOCKED' : this.site.slips.closed < 0.25 ? 'OPEN' : 'MOVING',
      elevatorStatus: this.site.hoist.latch > 0.72 ? 'LATCHED' : this.site.hoist.latch < 0.25 ? 'OPEN' : 'MOVING',
      slipsTargetClosed: this.site.slips.targetClosed >= 0.5,
      elevatorTargetLatched: this.site.hoist.targetLatch >= 0.5,
      tongsTargetEngaged: this.site.powerTongs.targetSwing >= 0.5,
      tongsTargetClamped: this.site.powerTongs.targetClamp >= 0.5,
      tongStatus: this.tongFault
        ? 'FAULT · CLAMPED'
        : this.site.powerTongs.swing > 0.75
          ? this.site.powerTongs.clamp > 0.72 ? 'ENGAGED · CLAMPED' : 'ENGAGED'
          : 'PARKED',
      catwalkStatus: this.site.catwalk.status,
      crewSafetyStatus: this.emergencyStopped
        ? 'FROZEN'
        : this.safetyScenario
          ? this.safetyScenario === 'SAFETY STAND-DOWN' ? 'MUSTERING' : 'SAFE ROUTE'
          : this.crew.safe ? 'CLEAR' : 'CHECK ZONE',
      windSpeed: this.windSpeed,
      windDirection: this.windDirection,
      mudPumpStatus: circulation ? 'RUNNING' : 'OFF',
      standpipePressure,
      pitVolume,
      wellControlStatus,
      estimatedSecondsRemaining,
      emergencyStopStatus: this.emergencyStopped ? 'ENGAGED' : 'CLEAR',
      circulation,
      isNight: this.scenario === 'night_shift',
      holdReason: this.stateMachine.holdReason,
      tongFault: this.tongFault,
      windHold: this.windHold,
    };
  }
}
