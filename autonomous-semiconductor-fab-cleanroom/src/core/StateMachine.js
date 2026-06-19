import { Wafer } from '../objects/Wafer.js';
import { generateLotId } from '../utils/ids.js';

const PROCESS_RECIPES = {
  lithography: 'DUV-193-N7',
  etch: 'RIE-SiN-42',
  deposition: 'PECVD-ILD-48NM',
  cmp: 'CMP-OXIDE-65S',
};

const PROCESS_DURATIONS = {
  lithography: 10,
  etch: 8,
  deposition: 9,
  cmp: 7.5,
};

export class StateMachine {
  constructor(app) {
    this.app = app;
    this.state = 'IDLE';
    this.phase = 'ready';
    this.timer = 0;
    this.phaseTimer = 0;
    this.cycleIndex = 0;
    this.activeFoup = null;
    this.activeCarrier = null;
    this.activeWafer = null;
    this.processTool = null;
    this.processRobot = null;
    this.result = '—';
    this.recipe = '—';
    this.commandIssued = false;
  }

  setPhase(phase) {
    this.phase = phase;
    this.phaseTimer = 0;
    this.commandIssued = false;
  }

  transition(state) {
    this.state = state;
    this.timer = 0;
    this.phaseTimer = 0;
    this.commandIssued = false;
    this._enterState(state);
  }

  _enterState(state) {
    switch (state) {
      case 'IDLE':
        this.setPhase('ready');
        break;
      case 'LOT ARRIVAL':
        this._beginLotArrival();
        break;
      case 'LOAD PORT DOCKING':
        this._beginDocking();
        break;
      case 'WAFER LOAD':
        this._beginWaferLoad();
        break;
      case 'PROCESSING':
        this._beginProcessing();
        break;
      case 'METROLOGY':
        this._beginMetrology();
        break;
      case 'INSPECTION':
        this._beginInspection();
        break;
      case 'SORT / DISPATCH':
        this._beginSortDispatch();
        break;
      case 'CYCLE COMPLETE':
        this._beginCycleComplete();
        break;
      case 'E-STOP':
        this.setPhase('locked');
        break;
      default:
        break;
    }
  }

  start() {
    if (this.app.emergencyStopActive) {
      this.app.eventLog.add('Start inhibited: emergency stop must be reset.', 'error');
      return false;
    }
    this.app.running = true;
    this.app.paused = false;
    this.app.amhs.setAmbientTraffic(true);
    if (this.state === 'IDLE' || this.state === 'CYCLE COMPLETE') {
      this.transition('LOT ARRIVAL');
    }
    return this.app.running;
  }

  emergencyStop() {
    this.state = 'E-STOP';
    this.phase = 'locked';
    this.timer = 0;
    this.phaseTimer = 0;
  }

  _refreshLotIfNeeded(foup) {
    if (foup.data.status === 'HOLD') return false;
    if (foup.data.status === 'REWORK') {
      foup.data.processStep = this.app.tools.lithography.displayName;
      foup.data.destinationTool = 'lithography';
      foup.data.inspectionResult = 'PENDING';
      foup.data.holdRequested = false;
      foup.data.contaminationHold = false;
      foup.setStatus('READY');
      return true;
    }
    if (!['COMPLETE', 'PASS'].includes(foup.data.status)) return true;
    const processIds = ['lithography', 'etch', 'deposition', 'cmp'];
    const nextToolId = processIds[this.cycleIndex % processIds.length];
    foup.data.lotId = generateLotId();
    foup.group.name = `FOUP ${foup.data.lotId}`;
    foup.data.waferCount = 25;
    foup.data.processStep = this.app.tools[nextToolId].displayName;
    foup.data.priority = 'NORMAL';
    foup.data.destinationTool = nextToolId;
    foup.data.contaminationRisk = 0.04;
    foup.data.inspectionResult = 'PENDING';
    foup.data.holdRequested = false;
    foup.data.contaminationHold = false;
    foup.data.status = 'READY';
    foup.updateLabel();
    return true;
  }

  _beginLotArrival() {
    const app = this.app;
    let foup = null;
    let offset = 0;
    for (; offset < app.foups.length; offset += 1) {
      const candidate = app.foups[(this.cycleIndex + offset) % app.foups.length];
      if (this._refreshLotIfNeeded(candidate)) {
        foup = candidate;
        break;
      }
    }
    if (!foup) {
      app.running = false;
      app.amhs.setAmbientTraffic(false);
      app.eventLog.add('Automatic dispatch paused: every available lot is on inspection HOLD.', 'warn');
      app.toast('ALL LOTS ON HOLD', 'warn');
      this.transition('IDLE');
      return;
    }
    this.cycleIndex += offset;
    this.activeFoup = foup;
    app.selectFOUP(foup.index);

    if (app.scenario === 'High-priority lot') foup.data.priority = 'HIGH';
    if (app.contaminationActive || app.scenario === 'Contamination alert') foup.data.contaminationRisk = 0.92;
    if (app.scenario === 'Yield-loss investigation') foup.data.contaminationRisk = Math.max(foup.data.contaminationRisk, 0.42);

    this.processTool = app.dispatcher.assignProcessTool(foup, foup.data.destinationTool);
    this.processRobot = app.dispatcher.robotForTool(this.processTool);
    this.recipe = app.selectedRecipe || PROCESS_RECIPES[this.processTool.id] || 'DEFAULT';
    if (!app.recipeWasManuallySelected) this.recipe = PROCESS_RECIPES[this.processTool.id] || this.recipe;
    this.activeCarrier = app.amhs.carrierForFOUP(foup);
    this.result = '—';

    if (this.activeWafer) {
      this.activeWafer.group.removeFromParent();
      const waferIndex = app.activeWafers.indexOf(this.activeWafer);
      if (waferIndex >= 0) app.activeWafers.splice(waferIndex, 1);
      this.activeWafer = null;
    }
    this.activeWafer = new Wafer({ lotId: foup.data.lotId, slot: 7, radius: 0.72 });
    app.scene.add(this.activeWafer.group);
    app.activeWafers.push(this.activeWafer);

    foup.setStatus('IN TRANSIT');
    this.processTool.setStatus('SETUP');
    app.eventLog.add(`Lot ${foup.data.lotId} arrived with ${foup.data.waferCount} wafers (${foup.data.priority} priority).`);
    app.eventLog.add(`AMHS carrier ${this.activeCarrier.id} assigned to ${foup.data.lotId}.`);
    app.eventLog.add(`Dispatch route selected: ${this.processTool.displayName}.`);

    this.activeCarrier.liftCargo();
    this.setPhase('prepare-lift');
  }

  _beginDocking() {
    this.activeFoup.setStatus('DOCKING');
    this.activeCarrier.lowerToDock();
    this.processTool.setStatus('SETUP');
    this.app.eventLog.add(`${this.activeCarrier.id} lowering ${this.activeFoup.data.lotId} to ${this.processTool.shortName} load port.`);
    this.setPhase('lowering');
  }

  _beginWaferLoad() {
    this.activeFoup.setStatus('PROCESSING');
    this.setPhase('transfer');
  }

  _beginProcessing() {
    const duration = PROCESS_DURATIONS[this.processTool.id] || 8;
    const started = this.processTool.startProcess(this.recipe, duration);
    if (!started) {
      this.app.eventLog.add(`${this.processTool.displayName} unavailable; lot queued.`, 'warn');
      this.activeFoup.setStatus('QUEUED');
      this.app.dispatcher.enqueue(this.processTool.id, this.activeFoup);
      this.setPhase('waiting-tool');
      return;
    }
    this.activeFoup.setStatus('PROCESSING');
    this.app.dispatcher.dequeue(this.processTool.id, this.activeFoup);
    if (this.processTool.id === 'lithography') {
      this.app.eventLog.add(`Wafer ${this.activeWafer.waferId} alignment complete.`);
      this.app.eventLog.add(`Exposure started using recipe ${this.recipe}.`);
    } else if (this.processTool.id === 'etch') {
      this.app.eventLog.add(`Etch plasma ignited for ${this.activeWafer.waferId}; recipe ${this.recipe}.`);
    } else if (this.processTool.id === 'deposition') {
      this.app.eventLog.add(`CVD deposition started for ${this.activeWafer.waferId}; recipe ${this.recipe}.`);
    } else if (this.processTool.id === 'cmp') {
      this.app.eventLog.add(`CMP polishing started for ${this.activeWafer.waferId}; recipe ${this.recipe}.`);
    }
    this.setPhase('running');
  }

  _beginMetrology() {
    this.activeFoup.setStatus('METROLOGY');
    this.setPhase('return-process-wafer');
  }

  _beginInspection() {
    this.activeFoup.setStatus('INSPECTION');
    this.activeFoup.closeDoor();
    this.activeCarrier.liftCargo();
    this.setPhase('prepare-travel');
  }

  _beginSortDispatch() {
    this.activeFoup.closeDoor();
    this.activeCarrier.liftCargo();
    this.setPhase('prepare-route');
  }

  _beginCycleComplete() {
    const app = this.app;
    app.telemetry.lotCompleted(this.result);
    this.activeFoup.data.inspectionResult = this.result;
    if (this.result === 'PASS') this.activeFoup.setStatus('COMPLETE');
    else this.activeFoup.setStatus(this.result);
    this.activeCarrier?.liftCargo();
    app.eventLog.add(`Cycle complete for ${this.activeFoup.data.lotId}; disposition ${this.result}.`, this.result === 'PASS' ? 'success' : 'warn');
    this.setPhase('clear-track');
  }

  update(dt) {
    if (dt <= 0 || !this.app.running || this.app.paused || this.app.emergencyStopActive) return;
    if (!this.app.autoMode) return;
    this.timer += dt;
    this.phaseTimer += dt;

    switch (this.state) {
      case 'LOT ARRIVAL': this._updateLotArrival(); break;
      case 'LOAD PORT DOCKING': this._updateDocking(); break;
      case 'WAFER LOAD': this._updateWaferLoad(); break;
      case 'PROCESSING': this._updateProcessing(); break;
      case 'METROLOGY': this._updateMetrology(); break;
      case 'INSPECTION': this._updateInspection(); break;
      case 'SORT / DISPATCH': this._updateSortDispatch(); break;
      case 'CYCLE COMPLETE': this._updateCycleComplete(); break;
      default: break;
    }
  }

  _updateLotArrival() {
    if (this.phase === 'prepare-lift' && this.activeCarrier.isLifted && !this.commandIssued) {
      this.commandIssued = true;
      this.activeCarrier.moveToStop(this.processTool.stopName, { priority: this.activeFoup.data.priority });
      this.setPhase('travel');
    } else if (this.phase === 'travel' && this.activeCarrier.atTarget) {
      this.app.eventLog.add(`${this.activeCarrier.id} arrived at ${this.processTool.shortName}.`);
      this.transition('LOAD PORT DOCKING');
    }
  }

  _updateDocking() {
    if (this.phase === 'lowering' && this.activeCarrier.isDocked) {
      this.activeFoup.openDoor();
      this.setPhase('door-open');
    } else if (this.phase === 'door-open' && this.activeFoup.isDoorOpen && this.phaseTimer > 0.25) {
      this.activeFoup.setStatus('DOCKED');
      this.app.eventLog.add(`FOUP ${this.activeFoup.data.lotId} docked and interlocked at ${this.processTool.shortName}.`);
      this.transition('WAFER LOAD');
    }
  }

  _updateWaferLoad() {
    if (this.phase === 'transfer' && !this.commandIssued) {
      const source = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      const target = this.processTool.getWaferWorldPosition();
      const started = this.processRobot.transferWafer(this.activeWafer, source, target);
      if (started) {
        this.commandIssued = true;
        this.app.eventLog.add(`Wafer ${this.activeWafer.waferId} extracted by ${this.processRobot.id}.`);
      }
    }
    if (this.phase === 'transfer' && this.commandIssued && !this.processRobot.busy) {
      this.processTool.setWafer(this.activeWafer);
      this.app.eventLog.add(`Wafer ${this.activeWafer.waferId} loaded into ${this.processTool.shortName}.`);
      this.transition('PROCESSING');
    }
  }

  _updateProcessing() {
    if (this.phase === 'waiting-tool') {
      if (this.processTool.available && !this.processTool.maintenanceHold) this._beginProcessing();
      return;
    }
    if (this.phase === 'running' && this.processTool.maintenanceHold) {
      this.activeFoup.setStatus('QUEUED');
      this.app.dispatcher.enqueue(this.processTool.id, this.activeFoup);
      this.app.eventLog.add(`${this.processTool.displayName} entered maintenance hold; active lot queued safely.`, 'warn');
      this.setPhase('waiting-tool');
      return;
    }
    if (this.phase === 'running' && !this.processTool.busy && this.processTool.progress >= 1) {
      if (this.processTool.id === 'lithography') this.app.eventLog.add(`Exposure complete for ${this.activeWafer.waferId}.`, 'success');
      if (this.processTool.id === 'etch') this.app.eventLog.add(`Etch endpoint reached for ${this.activeWafer.waferId}.`, 'success');
      if (this.processTool.id === 'deposition') this.app.eventLog.add(`Deposition complete at ${this.processTool.currentThickness.toFixed(1)} nm.`, 'success');
      if (this.processTool.id === 'cmp') this.app.eventLog.add(`CMP target removal reached for ${this.activeWafer.waferId}.`, 'success');
      this.transition('METROLOGY');
    }
  }

  _updateMetrology() {
    const metro = this.app.tools.metrology;
    const robot = this.app.robots[2];

    if (this.phase === 'return-process-wafer' && !this.commandIssued) {
      const source = this.processTool.getWaferWorldPosition();
      const target = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      if (this.processRobot.transferWafer(this.activeWafer, source, target)) {
        this.commandIssued = true;
        this.app.eventLog.add(`Returning ${this.activeWafer.waferId} to FOUP for metrology transport.`);
      }
    } else if (this.phase === 'return-process-wafer' && this.commandIssued && !this.processRobot.busy) {
      this.activeWafer.group.visible = false;
      this.processTool.clearWafer();
      this.activeFoup.closeDoor();
      this.activeCarrier.liftCargo();
      this.setPhase('prepare-metro-travel');
    } else if (this.phase === 'prepare-metro-travel' && this.activeFoup.isDoorClosed && this.activeCarrier.isLifted) {
      this.activeCarrier.moveToStop('metrology', { priority: this.activeFoup.data.priority });
      this.setPhase('metro-travel');
    } else if (this.phase === 'metro-travel' && this.activeCarrier.atTarget) {
      this.app.eventLog.add(`FOUP ${this.activeFoup.data.lotId} arrived at metrology.`);
      this.activeCarrier.lowerToDock();
      this.setPhase('metro-dock');
    } else if (this.phase === 'metro-dock' && this.activeCarrier.isDocked) {
      this.activeFoup.openDoor();
      this.setPhase('metro-door');
    } else if (this.phase === 'metro-door' && this.activeFoup.isDoorOpen) {
      this.setPhase('metro-load');
    } else if (this.phase === 'metro-load' && !this.commandIssued) {
      const source = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      const target = metro.getWaferWorldPosition();
      this.activeWafer.group.visible = true;
      if (robot.transferWafer(this.activeWafer, source, target)) {
        this.commandIssued = true;
        this.app.eventLog.add(`Wafer ${this.activeWafer.waferId} transferred to CD metrology.`);
      }
    } else if (this.phase === 'metro-load' && this.commandIssued && !robot.busy) {
      metro.startScan(this.activeWafer, this.activeFoup.data.contaminationRisk);
      this.app.eventLog.add(`CD-SEM scan started for ${this.activeWafer.waferId}.`);
      this.setPhase('metro-scan');
    } else if (this.phase === 'metro-scan' && !metro.busy && metro.progress >= 1) {
      const measurement = metro.measurement;
      this.app.eventLog.add(
        `Metrology result: CD ${measurement.cd.toFixed(2)} nm, 3σ ${measurement.sigma.toFixed(2)} nm — ${measurement.pass ? 'PASS' : 'REVIEW'}.`,
        measurement.pass ? 'success' : 'warn',
      );
      this.setPhase('metro-return');
    } else if (this.phase === 'metro-return' && !this.commandIssued) {
      const source = metro.getWaferWorldPosition();
      const target = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      if (robot.transferWafer(this.activeWafer, source, target)) this.commandIssued = true;
    } else if (this.phase === 'metro-return' && this.commandIssued && !robot.busy) {
      this.activeWafer.group.visible = false;
      metro.clearWafer();
      this.activeFoup.closeDoor();
      this.transition('INSPECTION');
    }
  }

  _updateInspection() {
    const inspection = this.app.tools.inspection;
    const robot = this.app.robots[2];

    if (this.phase === 'prepare-travel' && this.activeFoup.isDoorClosed && this.activeCarrier.isLifted) {
      this.activeCarrier.moveToStop('inspection', { priority: this.activeFoup.data.priority });
      this.setPhase('inspection-travel');
    } else if (this.phase === 'inspection-travel' && this.activeCarrier.atTarget) {
      this.activeCarrier.lowerToDock();
      this.setPhase('inspection-dock');
    } else if (this.phase === 'inspection-dock' && this.activeCarrier.isDocked) {
      this.activeFoup.openDoor();
      this.setPhase('inspection-door');
    } else if (this.phase === 'inspection-door' && this.activeFoup.isDoorOpen) {
      this.setPhase('inspection-load');
    } else if (this.phase === 'inspection-load' && !this.commandIssued) {
      const source = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      const target = inspection.getWaferWorldPosition();
      this.activeWafer.group.visible = true;
      if (robot.transferWafer(this.activeWafer, source, target)) {
        this.commandIssued = true;
        this.app.eventLog.add(`AOI loading ${this.activeWafer.waferId}.`);
      }
    } else if (this.phase === 'inspection-load' && this.commandIssued && !robot.busy) {
      const hasTargetedOverride = this.app.inspectionOverrideLotId === this.activeFoup.data.lotId;
      const forced = this.app.contaminationActive || this.activeFoup.data.holdRequested
        ? 'HOLD'
        : hasTargetedOverride
          ? this.app.inspectionOverride
          : null;
      inspection.setForcedResult(forced || null);
      inspection.startInspection(this.activeWafer, this.activeFoup.data.contaminationRisk, this.app.scenario);
      this.app.eventLog.add(`Inspection scan started for ${this.activeWafer.waferId}.`);
      this.setPhase('inspection-scan');
    } else if (this.phase === 'inspection-scan' && !inspection.busy && inspection.progress >= 1) {
      const hasTargetedOverride = this.app.inspectionOverrideLotId === this.activeFoup.data.lotId;
      this.result = this.activeFoup.data.holdRequested
        ? 'HOLD'
        : hasTargetedOverride && this.app.inspectionOverride
          ? this.app.inspectionOverride
          : inspection.result;
      inspection.result = this.result;
      const defectCount = inspection.lastDefects.length;
      this.app.telemetry.addDefects(defectCount);
      this.activeFoup.data.inspectionResult = this.result;
      if (this.app.contaminationActive) this.activeFoup.data.contaminationRisk = 1;
      if (this.app.inspectionOverrideLotId === this.activeFoup.data.lotId) {
        this.app.inspectionOverride = null;
        this.app.inspectionOverrideLotId = null;
      }
      this.app.eventLog.add(
        `Inspection ${this.result}: ${defectCount} defect${defectCount === 1 ? '' : 's'} detected.`,
        this.result === 'PASS' ? 'success' : this.result === 'REWORK' ? 'warn' : 'error',
      );
      this.setPhase('inspection-return');
    } else if (this.phase === 'inspection-return' && !this.commandIssued) {
      const source = inspection.getWaferWorldPosition();
      const target = this.activeFoup.getWaferSlotWorld(this.activeWafer.slot);
      if (robot.transferWafer(this.activeWafer, source, target)) this.commandIssued = true;
    } else if (this.phase === 'inspection-return' && this.commandIssued && !robot.busy) {
      this.activeWafer.group.visible = false;
      inspection.clearWafer();
      inspection.setForcedResult(null);
      this.activeFoup.closeDoor();
      this.transition('SORT / DISPATCH');
    }
  }

  _updateSortDispatch() {
    if (this.phase === 'prepare-route' && this.activeFoup.isDoorClosed && this.activeCarrier.isLifted) {
      let destination = 'storage';
      if (this.result === 'REWORK') {
        destination = 'lithography';
        this.activeFoup.data.destinationTool = 'lithography';
        this.app.dispatcher.enqueue('lithography', this.activeFoup);
        this.app.eventLog.add(`Lot ${this.activeFoup.data.lotId} routed to lithography rework queue.`, 'warn');
      } else if (this.result === 'HOLD') {
        this.app.eventLog.add(`Lot ${this.activeFoup.data.lotId} placed on inspection hold.`, 'error');
      } else {
        this.app.eventLog.add(`Lot ${this.activeFoup.data.lotId} dispatched to stocker.`);
      }
      this.activeCarrier.moveToStop(destination, { priority: this.activeFoup.data.priority });
      this.setPhase(`dispatch-${destination}`);
    } else if (this.phase.startsWith('dispatch-') && this.activeCarrier.atTarget) {
      const destination = this.phase.replace('dispatch-', '');
      if (destination === 'storage') {
        this.activeCarrier.lowerToDock();
        this.setPhase('storage-lower');
      } else {
        this.activeFoup.setStatus('QUEUED');
        this.transition('CYCLE COMPLETE');
      }
    } else if (this.phase === 'storage-lower' && this.activeCarrier.isDocked) {
      this.transition('CYCLE COMPLETE');
    }
  }

  _updateCycleComplete() {
    if (this.phase === 'clear-track' && (!this.activeCarrier || this.activeCarrier.isLifted)) {
      this.activeCarrier?.resumeCruise();
      this.setPhase('complete-hold');
      return;
    }
    if (this.phase === 'complete-hold' && this.phaseTimer > 1.25) {
      if (this.app.autoMode && this.app.running) {
        this.cycleIndex += 1;
        this.transition('LOT ARRIVAL');
      } else {
        this.transition('IDLE');
      }
    }
  }

  reset() {
    this.state = 'IDLE';
    this.phase = 'ready';
    this.timer = 0;
    this.phaseTimer = 0;
    this.cycleIndex = 0;
    this.activeFoup = null;
    this.activeCarrier = null;
    this.processTool = null;
    this.processRobot = null;
    this.result = '—';
    this.recipe = '—';
    this.commandIssued = false;
    this.activeWafer = null;
  }
}
