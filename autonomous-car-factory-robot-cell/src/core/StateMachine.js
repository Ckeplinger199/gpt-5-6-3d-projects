import * as THREE from 'three';
import { clamp } from '../utils/math.js';

export const CellStates = Object.freeze({
  READY: 'READY',
  ARRIVAL: 'CAR ARRIVAL',
  POSITIONING: 'POSITIONING',
  CLAMPING: 'CLAMPING',
  SCANNING: 'SCANNING',
  WELDING: 'WELDING',
  INSPECTION: 'INSPECTION',
  RELEASE: 'RELEASE',
  EXIT: 'EXIT',
  PICK_PLACE: 'PICK & PLACE',
});

export const TaskModes = Object.freeze({
  full: 'Full auto cycle',
  welding: 'Welding demo',
  inspection: 'Inspection demo',
  pick: 'Pick-and-place demo',
});

const BASE_CYCLE_SECONDS = {
  full: 42,
  welding: 22,
  inspection: 17,
  pick: 15,
};

export class CellStateMachine {
  constructor(app, telemetry) {
    this.app = app;
    this.telemetry = telemetry;
    this.state = CellStates.READY;
    this.previousState = null;
    this.stateElapsed = 0;
    this.phaseElapsed = 0;
    this.operation = 'Awaiting cycle start';
    this.running = false;
    this.userPaused = false;
    this.manual = false;
    this.eStopped = false;
    this.interlocked = false;
    this.automatic = true;
    this.taskMode = 'full';
    this.speed = 1;
    this.pendingAutoRestart = false;
    this.chassisCounter = 1;
    this.weldIndex = 0;
    this.scanIndex = -1;
    this.inspectionIndex = 0;
    this.phase = 'idle';
    this.entryTriggered = false;
    this.exitTriggered = false;
    this.pickStage = 0;
    this.pickStages = [];
    this.inspectionResult = 'NOT RUN';
    this._tempA = new THREE.Vector3();
    this._tempB = new THREE.Vector3();
    this._setStatus('ready');
    this._syncTelemetry();
  }

  get simulationEnabled() {
    return this.running
      && !this.userPaused
      && !this.manual
      && !this.eStopped
      && !this.interlocked;
  }

  get displayState() {
    if (this.eStopped) return 'E-STOP';
    if (this.interlocked) return 'SAFETY INTERLOCK';
    if (this.manual) return 'MANUAL';
    if (this.userPaused) return 'PAUSED';
    return this.state;
  }

  get displayOperation() {
    if (this.eStopped) return 'Emergency stop circuit latched';
    if (this.interlocked) return 'Gate open — motion inhibited';
    if (this.manual) return 'Manual joint control enabled';
    if (this.userPaused) return `Paused — ${this.operation}`;
    return this.operation;
  }

  get estimatedCycleSeconds() {
    return BASE_CYCLE_SECONDS[this.taskMode] / this.speed;
  }

  async start() {
    if (this.eStopped || this.manual || this.app.safetyFence.gateOpen) return false;
    await this.app.audio.ensureStarted();
    if (this.userPaused) {
      this.userPaused = false;
      this.telemetry.log('Cycle resumed');
      this._setStatusForState();
      return true;
    }
    if (this.running && this.state !== CellStates.READY) return false;

    this.running = true;
    this.pendingAutoRestart = false;
    this.inspectionResult = 'NOT RUN';
    this._prepareTask();
    if (this.taskMode === 'full') this._transition(CellStates.ARRIVAL);
    else this._transition(CellStates.CLAMPING);
    return true;
  }

  togglePause() {
    if (!this.running || this.eStopped || this.manual || this.interlocked) return false;
    this.userPaused = !this.userPaused;
    if (this.userPaused) {
      this.app.conveyor.speed = 0;
      this.app.conveyor.targetSpeed = 0;
      this.app.audio.setConveyorSpeed(0);
      this.telemetry.log('Cycle paused', 'caution');
      this._setStatus('manual');
    } else {
      this.telemetry.log('Cycle resumed');
      this._setStatusForState();
    }
    return true;
  }

  emergencyStop() {
    if (this.eStopped) return;
    this.eStopped = true;
    this.running = false;
    this.userPaused = false;
    this.app.conveyor.speed = 0;
    this.app.conveyor.targetSpeed = 0;
    this.app.scanner.setActive(false);
    this.app.sparks.endWeld();
    this.app.robot.setToolActive(false);
    this.app.audio.setConveyorSpeed(0);
    this.app.audio.alarm();
    this._setStatus('fault');
    this.telemetry.log('Emergency stop engaged', 'fault');
    this._syncTelemetry();
  }

  reset() {
    this.state = CellStates.READY;
    this.previousState = null;
    this.stateElapsed = 0;
    this.phaseElapsed = 0;
    this.operation = 'Awaiting cycle start';
    this.running = false;
    this.userPaused = false;
    this.manual = false;
    this.eStopped = false;
    this.interlocked = false;
    this.automatic = true;
    this.pendingAutoRestart = false;
    this.weldIndex = 0;
    this.scanIndex = -1;
    this.inspectionIndex = 0;
    this.phase = 'idle';
    this.inspectionResult = 'NOT RUN';
    this.app.resetCellVisuals(this._serial());
    this.telemetry.clear();
    this.telemetry.log('Cell reset');
    this.telemetry.log('System initialized');
    this._setStatus('ready');
    this._syncTelemetry();
  }

  setGateOpen(open) {
    this.app.safetyFence.setGateOpen(open);
    this.telemetry.log(open ? 'Safety gate opened' : 'Safety gate closed', open ? 'caution' : 'info');
    if (open && this.automatic) {
      this.interlocked = true;
      this.app.conveyor.speed = 0;
      this.app.conveyor.targetSpeed = 0;
      this.app.scanner.setActive(false);
      this.app.sparks.endWeld();
      this.app.robot.setToolActive(false);
      this.app.audio.setConveyorSpeed(0);
      this._setStatus('fault');
    } else if (open) {
      this.interlocked = false;
      this._setStatus('manual');
    } else {
      this.interlocked = false;
      if (!this.userPaused && !this.eStopped) {
        if (this.manual) this._setStatus('manual');
        else {
          this._restoreAfterInhibit();
          this._setStatusForState();
        }
      }
    }
    this._syncTelemetry();
  }

  setAutomatic(automatic) {
    if (this.eStopped) return false;

    this.automatic = automatic;
    this.manual = !automatic;
    if (this.manual) {
      this.interlocked = false;
      this.app.conveyor.speed = 0;
      this.app.conveyor.targetSpeed = 0;
      this.app.scanner.setActive(false);
      this.app.sparks.endWeld();
      this.app.robot.setToolActive(false);
      this.app.robot.cancelMotion();
      this.app.robot.setStatus('manual');
      this.app.audio.setConveyorSpeed(0);
      this._setStatus('manual');
      this.telemetry.log('Manual mode enabled', 'caution');
    } else {
      this.telemetry.log('Automatic mode enabled');
      if (this.app.safetyFence.gateOpen) {
        this.interlocked = true;
        this.app.conveyor.speed = 0;
        this.app.conveyor.targetSpeed = 0;
        this.app.scanner.setActive(false);
        this.app.sparks.endWeld();
        this.app.robot.setToolActive(false);
        this.app.audio.setConveyorSpeed(0);
        this._setStatus('fault');
        this.telemetry.log('Safety interlock active — gate open', 'caution');
      } else {
        this.interlocked = false;
        this._restoreAfterInhibit();
        this._setStatusForState();
      }
    }
    this._syncTelemetry();
    return true;
  }

  setSpeed(multiplier) {
    this.speed = clamp(multiplier, 0.25, 3);
    this._syncTelemetry();
  }

  setTaskMode(mode) {
    if (!TaskModes[mode]) return;
    if (this.running || this.state !== CellStates.READY) {
      this.state = CellStates.READY;
      this.running = false;
      this.pendingAutoRestart = false;
      this.app.resetCellVisuals(this._serial());
    }
    this.taskMode = mode;
    this.operation = 'Awaiting cycle start';
    this.inspectionResult = 'NOT RUN';
    this.telemetry.log(`Task selected: ${TaskModes[mode]}`);
    this._syncTelemetry();
  }

  update(dt) {
    if (!this.simulationEnabled) {
      this._syncTelemetry();
      return;
    }
    this.stateElapsed += dt;
    this.phaseElapsed += dt;

    switch (this.state) {
      case CellStates.READY:
        this._updateReady();
        break;
      case CellStates.ARRIVAL:
        this._updateArrival(dt);
        break;
      case CellStates.POSITIONING:
        this._updatePositioning(dt);
        break;
      case CellStates.CLAMPING:
        this._updateClamping();
        break;
      case CellStates.SCANNING:
        this._updateScanning();
        break;
      case CellStates.WELDING:
        this._updateWelding();
        break;
      case CellStates.INSPECTION:
        this._updateInspection();
        break;
      case CellStates.PICK_PLACE:
        this._updatePickPlace();
        break;
      case CellStates.RELEASE:
        this._updateRelease();
        break;
      case CellStates.EXIT:
        this._updateExit(dt);
        break;
      default:
        break;
    }
    this._syncTelemetry();
  }

  _prepareTask() {
    this.app.sparks.reset();
    this.app.smoke.reset();
    this.app.scanner.reset();
    this.app.conveyor.reset();
    this.app.clamps.reset();
    this.app.chassis.removePlacedPart(this.app.scene);
    this.app.props.resetPart();
    this.app.robot.setToolActive(false);
    this.app.robot.setGripperClosed(false);
    this.app.chassis.setSerial(this._serial());
    this.app.chassis.resetWelds();
    this.app.chassis.setPositionX(this.taskMode === 'full' ? -11.2 : 0);
    if (this.taskMode === 'inspection') this.app.chassis.prepareInspectionDemo();
    this.weldIndex = this.taskMode === 'inspection' ? this.app.chassis.weldMarks.length : 0;
    this.inspectionIndex = 0;
    this.inspectionResult = this.taskMode === 'inspection' ? 'PENDING' : 'NOT RUN';
  }

  _transition(nextState) {
    this.previousState = this.state;
    this.state = nextState;
    this.stateElapsed = 0;
    this.phaseElapsed = 0;
    this.phase = 'idle';
    this._enterState(nextState);
    this._syncTelemetry();
  }

  _enterState(state) {
    switch (state) {
      case CellStates.READY:
        this.operation = this.pendingAutoRestart ? 'Preparing next chassis' : 'Awaiting cycle start';
        this.app.conveyor.setSpeed(0);
        this.app.conveyor.setStopRaised(false);
        this.app.clamps.setTarget(false);
        this.app.clamps.setPositioning(false);
        this.app.scanner.setActive(false);
        this.app.sparks.endWeld();
        this.app.robot.setToolActive(false);
        this.app.robot.setToolMode('weld');
        this.app.robot.goHome(1.1);
        this._setStatus('ready');
        if (!this.pendingAutoRestart) this.running = false;
        break;
      case CellStates.ARRIVAL:
        this.operation = 'Conveyor indexing chassis into cell';
        this.app.conveyor.setSpeed(1.8);
        this.app.conveyor.setStopRaised(false);
        this.app.conveyor.triggerEntry(false);
        this.app.conveyor.triggerExit(false);
        this.entryTriggered = false;
        this.telemetry.log('Conveyor indexing');
        this._setStatus('active');
        break;
      case CellStates.POSITIONING:
        this.operation = 'Precision indexing to fixture datum';
        this.app.conveyor.setStopRaised(true);
        this.app.clamps.setPositioning(true);
        this._setStatus('active');
        break;
      case CellStates.CLAMPING:
        this.operation = 'Hydraulic clamp banks extending';
        this.app.conveyor.setSpeed(0);
        this.app.conveyor.setStopRaised(true);
        this.app.clamps.setPositioning(false);
        this.app.clamps.setTarget(true);
        this._setStatus('active');
        break;
      case CellStates.SCANNING:
        this.operation = 'Vision alignment scan';
        this.scanIndex = -1;
        this.app.robot.setToolMode('scan');
        this.app.scanner.setActive(true, 'alignment');
        this._setStatus('scan');
        break;
      case CellStates.WELDING:
        this.operation = 'Robotic spot-weld sequence';
        this.weldIndex = 0;
        this.app.chassis.resetWelds();
        this.app.robot.setToolMode('weld');
        this.app.scanner.setActive(false);
        this._setStatus('active');
        this._beginWeldMove();
        break;
      case CellStates.INSPECTION:
        this.operation = 'Post-weld quality inspection';
        this.inspectionIndex = 0;
        this.inspectionResult = 'PENDING';
        this.app.robot.setToolMode('scan');
        this.app.scanner.setActive(true, 'inspection');
        this._setStatus('scan');
        this._beginInspectionMove();
        break;
      case CellStates.PICK_PLACE:
        this.operation = 'Bracket handling sequence';
        this.app.robot.setToolMode('gripper');
        this.app.robot.setGripperClosed(false);
        this._setStatus('active');
        this._buildPickStages();
        this.pickStage = 0;
        this._beginPickStage();
        break;
      case CellStates.RELEASE:
        this.operation = 'Releasing fixture clamps';
        this.app.robot.setToolActive(false);
        this.app.scanner.setActive(false);
        this.app.clamps.setTarget(false);
        this._setStatus('active');
        break;
      case CellStates.EXIT:
        this.operation = 'Conveyor transferring chassis out';
        this.app.conveyor.setStopRaised(false);
        this.app.conveyor.setSpeed(1.9);
        this.exitTriggered = false;
        this._setStatus('active');
        break;
      default:
        break;
    }
  }

  _updateReady() {
    this.app.conveyor.setSpeed(0);
    if (this.pendingAutoRestart && this.stateElapsed >= 1.55) {
      this.pendingAutoRestart = false;
      this._prepareTask();
      this._transition(CellStates.ARRIVAL);
    }
  }

  _updateArrival(dt) {
    this.app.conveyor.setSpeed(1.8);
    this.app.chassis.setPositionX(this.app.chassis.positionX + 1.8 * dt);
    if (!this.entryTriggered && this.app.chassis.positionX >= this.app.conveyor.entryX - 0.2) {
      this.entryTriggered = true;
      this.app.conveyor.triggerEntry(true);
      this.telemetry.log('Car detected');
      this.app.audio.tone(920, 0.08, 0.08);
    }
    if (this.entryTriggered && this.app.chassis.positionX > this.app.conveyor.entryX + 1.25) {
      this.app.conveyor.triggerEntry(false);
    }
    if (this.app.chassis.positionX >= -1.32) this._transition(CellStates.POSITIONING);
  }

  _updatePositioning(dt) {
    this.app.conveyor.setSpeed(0.58);
    this.app.conveyor.setStopRaised(true);
    const next = Math.min(0, this.app.chassis.positionX + 0.58 * dt);
    this.app.chassis.setPositionX(next);
    if (next >= -0.001 || this.stateElapsed > 3.1) {
      this.app.chassis.setPositionX(0);
      this.app.conveyor.setSpeed(0);
      this.telemetry.log('Position confirmed');
      this.app.audio.tone(710, 0.07, 0.07);
      this._transition(CellStates.CLAMPING);
    }
  }

  _updateClamping() {
    this.app.conveyor.setSpeed(0);
    this.app.clamps.setTarget(true);
    if (this.app.clamps.locked && this.stateElapsed > 0.8) {
      this.telemetry.log('Clamps locked');
      this.app.audio.tone(540, 0.1, 0.08, 'square');
      if (this.taskMode === 'full') this._transition(CellStates.SCANNING);
      else if (this.taskMode === 'welding') this._transition(CellStates.WELDING);
      else if (this.taskMode === 'inspection') this._transition(CellStates.INSPECTION);
      else this._transition(CellStates.PICK_PLACE);
    }
  }

  _updateScanning() {
    const segmentDuration = 1.12;
    const totalSegments = this.app.chassis.scanTargetLocal.length;
    const index = Math.min(totalSegments - 1, Math.floor(this.stateElapsed / segmentDuration));
    if (index !== this.scanIndex) {
      this.scanIndex = index;
      const target = this.app.chassis.getScanWorldPosition(index, this._tempA);
      this.app.robot.moveToolTo(target, 0.82, {
        toolAngle: 1.72,
        wristYaw: Math.sin(index * 0.9) * 0.2,
        wristRoll: 0,
      });
    }
    const target = this.app.chassis.getScanWorldPosition(index, this._tempA);
    const origin = this.app.robot.getToolWorldPosition(this._tempB);
    this.app.scanner.setOriginTarget(origin, target);
    this.app.scanner.setSweep(clamp(this.stateElapsed / (segmentDuration * totalSegments), 0, 1), this.app.chassis.positionX);
    if (this.stateElapsed >= segmentDuration * totalSegments + 0.15) {
      this.inspectionResult = 'ALIGNMENT PASS';
      this.telemetry.log('Scan pass');
      this.app.audio.tone(880, 0.12, 0.09);
      this._transition(CellStates.WELDING);
    }
  }

  _beginWeldMove() {
    this.phase = 'move';
    this.phaseElapsed = 0;
    const target = this.app.chassis.getWeldWorldPosition(this.weldIndex, new THREE.Vector3());
    this.app.robot.setToolActive(false);
    this.app.sparks.endWeld();
    this.app.robot.moveToolTo(target, 0.72, {
      toolAngle: 1.58,
      wristYaw: Math.sin(this.weldIndex * 0.72) * 0.16,
      wristRoll: 0,
    });
    this.operation = `Moving to weld target ${this.weldIndex + 1} of 12`;
  }

  _updateWelding() {
    const target = this.app.chassis.getWeldWorldPosition(this.weldIndex, this._tempA);
    if (this.phase === 'move') {
      if ((this.app.robot.isAtTarget(0.07) && this.phaseElapsed > 0.28) || this.phaseElapsed > 1.18) {
        this.phase = 'fire';
        this.phaseElapsed = 0;
        this.operation = `Welding target ${this.weldIndex + 1} of 12`;
        this.app.robot.setToolActive(true);
        this.app.sparks.beginWeld(target);
        this.app.smoke.emit(target, 3);
        this.app.audio.weld();
      }
    } else if (this.phase === 'fire') {
      if (this.phaseElapsed > 0.18 && this.phaseElapsed < 0.23) this.app.smoke.emit(target, 1);
      if (this.phaseElapsed >= 0.38) {
        this.app.robot.setToolActive(false);
        this.app.sparks.endWeld();
        this.app.chassis.completeWeld(this.weldIndex);
        const completed = this.weldIndex + 1;
        if ([1, 6, 12].includes(completed)) this.telemetry.log(`Weld ${completed} complete`);
        this.weldIndex += 1;
        if (this.weldIndex >= this.app.chassis.weldMarks.length) {
          this.weldIndex = this.app.chassis.weldMarks.length;
          if (this.taskMode === 'full') this._transition(CellStates.INSPECTION);
          else this._transition(CellStates.RELEASE);
        } else {
          this._beginWeldMove();
        }
      }
    }
  }

  _beginInspectionMove() {
    this.phase = 'move';
    this.phaseElapsed = 0;
    const target = this.app.chassis.getWeldWorldPosition(this.inspectionIndex, new THREE.Vector3());
    this.app.robot.moveToolTo(target, 0.5, {
      toolAngle: 1.68,
      wristYaw: Math.sin(this.inspectionIndex * 0.55) * 0.12,
      wristRoll: 0,
    });
    this.operation = `Inspecting weld ${this.inspectionIndex + 1} of 12`;
  }

  _updateInspection() {
    const target = this.app.chassis.getWeldWorldPosition(this.inspectionIndex, this._tempA);
    const origin = this.app.robot.getToolWorldPosition(this._tempB);
    this.app.scanner.setOriginTarget(origin, target);
    this.app.scanner.setSweep((this.inspectionIndex + Math.min(1, this.phaseElapsed / 0.6)) / 12, this.app.chassis.positionX);

    if (this.phase === 'move') {
      if ((this.app.robot.isAtTarget(0.075) && this.phaseElapsed > 0.18) || this.phaseElapsed > 0.88) {
        this.phase = 'scan';
        this.phaseElapsed = 0;
        this.app.robot.setToolActive(true);
      }
    } else if (this.phase === 'scan' && this.phaseElapsed >= 0.28) {
      this.app.robot.setToolActive(false);
      this.app.chassis.inspectWeld(this.inspectionIndex);
      this.inspectionIndex += 1;
      if (this.inspectionIndex >= this.app.chassis.weldMarks.length) {
        this.inspectionResult = 'PASS';
        this.telemetry.log('Inspection passed');
        this.app.audio.tone(960, 0.12, 0.1);
        this._transition(CellStates.RELEASE);
      } else {
        this._beginInspectionMove();
      }
    }
  }

  _buildPickStages() {
    const part = this.app.props.getPartWorldPosition(new THREE.Vector3());
    const mount = this.app.chassis.getBracketMountWorld(new THREE.Vector3());
    this.pickStages = [
      {
        name: 'Approaching parts tray',
        target: part.clone().add(new THREE.Vector3(0, 0.62, 0)),
        duration: 0.8,
        toolAngle: Math.PI,
      },
      {
        name: 'Acquiring stamped bracket',
        target: part.clone().add(new THREE.Vector3(0, 0.06, 0)),
        duration: 0.65,
        toolAngle: Math.PI,
        complete: () => {
          this.app.robot.setGripperClosed(true);
          this.app.props.attachPartTo(this.app.robot.toolTip);
          this.telemetry.log('Bracket acquired');
          this.app.audio.tone(620, 0.08, 0.08);
        },
      },
      {
        name: 'Lifting bracket clear',
        target: part.clone().add(new THREE.Vector3(0, 0.72, 0)),
        duration: 0.65,
        toolAngle: Math.PI,
      },
      {
        name: 'Transferring bracket to chassis',
        target: mount.clone().add(new THREE.Vector3(0, 0.58, 0.24)),
        duration: 0.95,
        toolAngle: 2.45,
      },
      {
        name: 'Seating bracket at mount point',
        target: mount.clone(),
        duration: 0.72,
        toolAngle: 2.35,
        complete: () => {
          this.app.robot.setGripperClosed(false);
          this.app.chassis.attachPlacedPart(this.app.props.pickPart);
          this.telemetry.log('Bracket placed');
          this.app.audio.tone(760, 0.11, 0.08);
        },
      },
      {
        name: 'Retracting end effector',
        target: mount.clone().add(new THREE.Vector3(0, 0.72, 0.4)),
        duration: 0.72,
        toolAngle: 2.35,
      },
      {
        name: 'Returning robot home',
        home: true,
        duration: 0.95,
      },
    ];
  }

  _beginPickStage() {
    const stage = this.pickStages[this.pickStage];
    this.phaseElapsed = 0;
    this.operation = stage.name;
    if (stage.home) this.app.robot.goHome(stage.duration);
    else this.app.robot.moveToolTo(stage.target, stage.duration, { toolAngle: stage.toolAngle, wristRoll: 0 });
  }

  _updatePickPlace() {
    const stage = this.pickStages[this.pickStage];
    if (!stage) {
      this._transition(CellStates.RELEASE);
      return;
    }
    if ((!this.app.robot.moving && this.phaseElapsed > stage.duration * 0.45) || this.phaseElapsed > stage.duration + 0.55) {
      stage.complete?.();
      this.pickStage += 1;
      if (this.pickStage >= this.pickStages.length) this._transition(CellStates.RELEASE);
      else this._beginPickStage();
    }
  }

  _updateRelease() {
    this.app.clamps.setTarget(false);
    if (this.app.clamps.released && this.stateElapsed > 0.7) {
      this.telemetry.log('Clamps released');
      if (this.taskMode === 'full') this._transition(CellStates.EXIT);
      else {
        this.running = false;
        this.pendingAutoRestart = false;
        this._transition(CellStates.READY);
      }
    }
  }

  _updateExit(dt) {
    this.app.conveyor.setSpeed(1.9);
    this.app.chassis.setPositionX(this.app.chassis.positionX + 1.9 * dt);
    if (!this.exitTriggered && this.app.chassis.positionX >= this.app.conveyor.exitX - 0.15) {
      this.exitTriggered = true;
      this.app.conveyor.triggerExit(true);
      this.telemetry.log('Exit sensor active');
      this.app.audio.tone(820, 0.08, 0.07);
    }
    if (this.exitTriggered && this.app.chassis.positionX > this.app.conveyor.exitX + 1.2) {
      this.app.conveyor.triggerExit(false);
    }
    if (this.app.chassis.positionX >= 11.6) {
      this.app.conveyor.setSpeed(0);
      this.telemetry.log('Cycle complete');
      this.chassisCounter += 1;
      this.pendingAutoRestart = this.automatic && this.taskMode === 'full';
      this.running = this.pendingAutoRestart;
      this._transition(CellStates.READY);
    }
  }


  _restoreAfterInhibit() {
    if (!this.running) return;
    if (this.state === CellStates.SCANNING) {
      this.app.scanner.setActive(true, 'alignment');
      this.scanIndex = -1;
    } else if (this.state === CellStates.WELDING) {
      this._beginWeldMove();
    } else if (this.state === CellStates.INSPECTION) {
      this.app.scanner.setActive(true, 'inspection');
      this._beginInspectionMove();
    } else if (this.state === CellStates.PICK_PLACE) {
      this._beginPickStage();
    }
  }

  _serial() {
    return `CHS-A7-${String(this.chassisCounter).padStart(4, '0')}`;
  }

  _setStatus(mode) {
    this.app.props.setStatus(mode);
    this.app.robot.setStatus(mode);
    this.app.safetyFence.setBeaconMode(mode === 'fault' ? 'fault' : mode === 'scan' ? 'scan' : mode === 'active' ? 'active' : 'idle');
  }

  _setStatusForState() {
    if (this.state === CellStates.SCANNING || this.state === CellStates.INSPECTION) this._setStatus('scan');
    else if (this.state === CellStates.READY) this._setStatus('ready');
    else this._setStatus('active');
  }

  getProgress() {
    if (this.taskMode === 'pick') {
      if (this.state === CellStates.CLAMPING) return clamp(this.app.clamps.progress, 0, 1) * 20;
      if (this.state === CellStates.PICK_PLACE) return 20 + (this.pickStage / Math.max(1, this.pickStages.length)) * 70;
      if (this.state === CellStates.RELEASE) return 90 + (1 - this.app.clamps.progress) * 10;
      return 0;
    }
    if (this.taskMode === 'welding') {
      if (this.state === CellStates.CLAMPING) return clamp(this.app.clamps.progress, 0, 1) * 15;
      if (this.state === CellStates.WELDING) {
        const local = clamp((this.weldIndex + (this.phase === 'fire' ? 0.75 : 0.25)) / 12, 0, 1);
        return 15 + local * 75;
      }
      if (this.state === CellStates.RELEASE) return 90 + (1 - this.app.clamps.progress) * 10;
      return 0;
    }
    if (this.taskMode === 'inspection') {
      if (this.state === CellStates.CLAMPING) return clamp(this.app.clamps.progress, 0, 1) * 15;
      if (this.state === CellStates.INSPECTION) return 15 + clamp(this.inspectionIndex / 12, 0, 1) * 75;
      if (this.state === CellStates.RELEASE) return 90 + (1 - this.app.clamps.progress) * 10;
      return 0;
    }
    const ranges = {
      [CellStates.READY]: [0, 0],
      [CellStates.ARRIVAL]: [0, 13],
      [CellStates.POSITIONING]: [13, 20],
      [CellStates.CLAMPING]: [20, 27],
      [CellStates.SCANNING]: [27, 39],
      [CellStates.WELDING]: [39, 76],
      [CellStates.INSPECTION]: [76, 92],
      [CellStates.RELEASE]: [92, 96],
      [CellStates.EXIT]: [96, 100],
    };
    const [start, end] = ranges[this.state] ?? [0, 0];
    let local = 0;
    if (this.state === CellStates.ARRIVAL) local = clamp((this.app.chassis.positionX + 11.2) / 9.88, 0, 1);
    else if (this.state === CellStates.POSITIONING) local = clamp((this.app.chassis.positionX + 1.32) / 1.32, 0, 1);
    else if (this.state === CellStates.CLAMPING) local = this.app.clamps.progress;
    else if (this.state === CellStates.SCANNING) local = clamp(this.stateElapsed / 4.65, 0, 1);
    else if (this.state === CellStates.WELDING) local = clamp((this.weldIndex + (this.phase === 'fire' ? 0.75 : 0.25)) / 12, 0, 1);
    else if (this.state === CellStates.INSPECTION) local = clamp(this.inspectionIndex / 12, 0, 1);
    else if (this.state === CellStates.RELEASE) local = 1 - this.app.clamps.progress;
    else if (this.state === CellStates.EXIT) local = clamp(this.app.chassis.positionX / 11.6, 0, 1);
    return start + (end - start) * local;
  }

  _syncTelemetry() {
    this.telemetry.patch({
      state: this.displayState,
      operation: this.displayOperation,
      progress: this.getProgress(),
      weldCount: Math.min(this.weldIndex, 12),
      inspection: this.inspectionResult,
      gate: this.app.safetyFence.gateOpen ? 'OPEN / UNSAFE' : 'CLOSED / SAFE',
      eStop: this.eStopped ? 'LATCHED' : 'CLEAR',
      estimatedCycle: this.estimatedCycleSeconds,
      chassisId: this.app.chassis.serial,
      speedMultiplier: this.speed,
      taskMode: TaskModes[this.taskMode],
      automation: this.manual ? 'MANUAL' : 'AUTO',
      clamps: this.app.clamps.locked ? 'LOCKED' : this.app.clamps.released ? 'RELEASED' : 'MOVING',
      entrySensor: this.app.conveyor.entrySensor.active ? 'ACTIVE' : 'CLEAR',
      exitSensor: this.app.conveyor.exitSensor.active ? 'ACTIVE' : 'CLEAR',
    });
  }
}
