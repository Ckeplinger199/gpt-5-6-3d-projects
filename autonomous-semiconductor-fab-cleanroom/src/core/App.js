import * as THREE from 'three';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createCleanroom } from '../scene/createCleanroom.js';
import { createCleanroomProps } from '../objects/CleanroomProps.js';
import { FOUP } from '../objects/FOUP.js';
import { Wafer } from '../objects/Wafer.js';
import { AMHS } from '../objects/AMHS.js';
import { WaferRobot } from '../objects/WaferRobot.js';
import { LithographyTool } from '../objects/LithographyTool.js';
import { EtchTool } from '../objects/EtchTool.js';
import { DepositionTool } from '../objects/DepositionTool.js';
import { CMPTool } from '../objects/CMPTool.js';
import { MetrologyStation } from '../objects/MetrologyStation.js';
import { InspectionStation } from '../objects/InspectionStation.js';
import { Airflow } from '../effects/Airflow.js';
import { ContaminationParticles } from '../effects/Particles.js';
import { EventLog } from './EventLog.js';
import { Dispatcher } from './Dispatcher.js';
import { Telemetry } from './Telemetry.js';
import { StateMachine } from './StateMachine.js';
import { HMI } from '../ui/HMI.js';
import { Minimap } from '../ui/Minimap.js';
import { Hotspots } from '../ui/Hotspots.js';
import { generateLotId } from '../utils/ids.js';
import { damp, smoothstep } from '../utils/math.js';

const PROCESS_STEPS = ['lithography', 'etch', 'deposition', 'cmp'];

export class App {
  constructor(root) {
    this.root = root;
    this.root.className = 'fab-app';
    this._buildShell();

    this.viewport = root.querySelector('#viewport');
    this.eventLog = new EventLog();
    const sceneSystem = createScene(this.viewport);
    this.scene = sceneSystem.scene;
    this.camera = sceneSystem.camera;
    this.renderer = sceneSystem.renderer;
    this.controls = sceneSystem.controls;
    this.handleResize = sceneSystem.resize;

    this.lastFrameTime = performance.now();
    this.forcedDelta = null;
    this.elapsed = 0;
    this.running = false;
    this.paused = false;
    this.emergencyStopActive = false;
    this.autoMode = true;
    this.speed = 1;
    this.scenario = 'Normal production';
    this.contaminationActive = false;
    this.followFOUP = false;
    this.selectedRecipe = 'DUV-193-N7';
    this.recipeWasManuallySelected = false;
    this.inspectionOverride = null;
    this.selectedRobotIndex = 0;
    this.activeWafers = [];
    this.manualWafer = null;
    this.manualWaferSourceFoup = null;
    this.pendingManualOperation = null;
    this.inspectionOverrideLotId = null;
    this._scenarioSnapshot = null;
    this.cameraMode = 'overview';
    this.cameraTransition = null;
    this.cinematicAngle = 0;
    this.toastTimer = 0;

    this.lights = createLights(this.scene);
    this.cleanroom = createCleanroom(this.scene);
    this.props = createCleanroomProps(this.scene);

    this.tools = {
      lithography: new LithographyTool(new THREE.Vector3(-11.0, 0, -6.3)),
      etch: new EtchTool(new THREE.Vector3(-3.2, 0, -6.3)),
      deposition: new DepositionTool(new THREE.Vector3(5.1, 0, -6.3)),
      cmp: new CMPTool(new THREE.Vector3(12.4, 0, -6.3)),
      metrology: new MetrologyStation(new THREE.Vector3(1.0, 0, 6.5)),
      inspection: new InspectionStation(new THREE.Vector3(9.0, 0, 6.5)),
    };
    Object.values(this.tools).forEach((tool) => {
      this.scene.add(tool.group);
      tool.updateWorldPositions();
    });

    this.robots = [
      new WaferRobot(this.scene, {
        id: 'WR-01',
        position: new THREE.Vector3(-7.4, 0, -3.35),
        rotationY: 0.1,
        accent: 0x4ddfff,
      }),
      new WaferRobot(this.scene, {
        id: 'WR-02',
        position: new THREE.Vector3(8.6, 0, -3.25),
        rotationY: Math.PI,
        accent: 0x52e5a1,
      }),
      new WaferRobot(this.scene, {
        id: 'WR-03',
        position: new THREE.Vector3(5.0, 0, 3.35),
        rotationY: Math.PI,
        accent: 0x6d94ff,
      }),
    ];

    this.amhs = new AMHS(this.scene);
    this._registerAMHSStops();
    this.foups = this._createFOUPs();
    this.amhs.attachFOUPs(this.foups);
    this.selectedFOUP = this.foups[0];
    this.selectedFOUP.setSelected(true);

    this.dispatcher = new Dispatcher(this);
    this.telemetry = new Telemetry(this);
    this.stateMachine = new StateMachine(this);
    this.airflow = new Airflow(this.scene);
    this.contaminationParticles = new ContaminationParticles(this.scene);

    this.hmi = new HMI(this, this.root);
    this.minimap = new Minimap(this.root.querySelector('#minimap-canvas'), this);
    this.hotspots = new Hotspots(this, this.root.querySelector('#hotspot-layer'));
    this._registerHotspots();

    this._resize = () => this.handleResize();
    window.addEventListener('resize', this._resize, { passive: true });
    this.handleResize();

    this.eventLog.add('Fab initialized. All tool controllers online.', 'success');
    this.eventLog.add('AMHS loop A commissioned with four OHT carriers.');
    this.eventLog.add('ISO 3 airflow and particle monitoring nominal.');
    this.setCameraMode('overview', true);
    if (globalThis.__FAB_TEST_MODE__) this._animate();
    else this.renderer.setAnimationLoop(() => this._animate());
  }

  _buildShell() {
    this.root.innerHTML = `
      <div class="fab-shell">
        <div id="viewport" class="viewport"></div>
        <div class="screen-vignette" aria-hidden="true"></div>
        <div class="scanline-overlay" aria-hidden="true"></div>

        <header class="topbar">
          <div class="brand-lockup">
            <div class="brand-mark"><span></span><span></span><span></span></div>
            <div>
              <div class="eyebrow">HEARTY ADVANCED MANUFACTURING / DIGITAL TWIN</div>
              <h1>Autonomous Semiconductor Fab Cleanroom</h1>
            </div>
          </div>
          <div class="topbar-status">
            <div class="status-chip"><span>STATE</span><strong id="fab-state-badge" data-state="IDLE">IDLE</strong></div>
            <div class="status-chip"><span>LOT</span><strong id="lot-badge">—</strong></div>
            <div class="status-chip"><span>PARTICLES</span><strong id="particle-badge">7 #/m³</strong></div>
            <button id="ui-toggle" class="icon-button icon-button--menu" type="button" aria-controls="hmi-panel" aria-expanded="true" title="Toggle control interface">UI</button>
          </div>
        </header>

        <aside id="hmi-panel" class="hmi-panel" aria-label="Fab controls"></aside>

        <section class="lower-deck">
          <article class="deck-card minimap-card">
            <header><span>Top-down fab map</span><i>LIVE</i></header>
            <canvas id="minimap-canvas"></canvas>
          </article>
          <article class="deck-card log-card">
            <header><span>Diagnostics / event log</span><i>SECS/GEM</i></header>
            <div id="event-log" class="event-log" aria-live="polite"></div>
          </article>
        </section>

        <div id="hotspot-layer" class="hotspot-layer" aria-hidden="true">
          <div id="hotspot-tooltip" class="hotspot-tooltip"></div>
        </div>
        <div id="toast" class="toast" role="status"></div>
        <div class="keyboard-hint">DRAG TO ORBIT · SCROLL TO ZOOM · CLICK <b>i</b> FOR LIVE ASSET DATA</div>
      </div>`;
  }

  _registerAMHSStops() {
    for (const [id, tool] of Object.entries(this.tools)) {
      const facing = ['metrology', 'inspection'].includes(id) ? Math.PI : 0;
      this.amhs.registerStop(id, tool.loadPortPosition, { facing, toolId: id });
    }
    this.amhs.registerStop('storage', new THREE.Vector3(-15.3, 1.8, 3.8), { facing: Math.PI / 2 });
    this.amhs.registerStop('entry', new THREE.Vector3(16.0, 1.8, 0), { facing: -Math.PI / 2 });
  }

  _createFOUPs() {
    return PROCESS_STEPS.map((toolId, index) => {
      const tool = this.tools[toolId];
      const foup = new FOUP({
        lotId: generateLotId(),
        waferCount: 25,
        processStep: tool.displayName,
        priority: index === 2 ? 'HIGH' : 'NORMAL',
        destinationTool: toolId,
        contaminationRisk: 0.03 + index * 0.015,
        inspectionResult: 'PENDING',
        status: 'READY',
      }, index);
      return foup;
    });
  }

  _registerHotspots() {
    const vectorFromObject = (object, offset = new THREE.Vector3()) => () => {
      const position = object.getWorldPosition(new THREE.Vector3());
      return position.add(offset);
    };
    const toolHotspot = (id, title) => {
      const tool = this.tools[id];
      this.hotspots.add({
        id,
        title,
        position: vectorFromObject(tool.group, new THREE.Vector3(0, tool.footprint.height + 0.9, 0)),
        status: () => `${tool.status} · ${Math.round(tool.progress * 100)}% · ${tool.activeRecipe}`,
        focus: id,
      });
    };
    toolHotspot('lithography', 'Lithography scanner');
    toolHotspot('etch', 'Plasma etch chamber');
    toolHotspot('deposition', 'Deposition / CVD tool');
    toolHotspot('cmp', 'CMP polishing tool');
    toolHotspot('metrology', 'Critical dimension metrology');
    toolHotspot('inspection', 'Automated optical inspection');

    this.hotspots.add({
      id: 'amhs',
      title: 'AMHS rail loop',
      position: new THREE.Vector3(-1.8, 8.05, -3.15),
      status: () => `${this.amhs.carriers.filter((carrier) => carrier.moving).length} moving · ${this.dispatcher.getQueueLength()} queued`,
      focus: 'amhs',
    });
    this.hotspots.add({
      id: 'foup',
      title: 'Selected FOUP pod',
      position: () => this.selectedFOUP.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.45, 0)),
      status: () => `${this.selectedFOUP.data.lotId} · ${this.selectedFOUP.data.status} · ${this.selectedFOUP.data.waferCount} wafers`,
      focus: 'foup',
    });
    this.hotspots.add({
      id: 'robot',
      title: 'Wafer transfer robot',
      position: () => {
        const robot = this.stateMachine.processRobot || this.robots[this.selectedRobotIndex] || this.robots[0];
        return robot.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 2.4, 0));
      },
      status: () => {
        const robot = this.stateMachine.processRobot || this.robots[this.selectedRobotIndex] || this.robots[0];
        return `${robot.id} · ${robot.status} · ${robot.heldWafer?.waferId || 'gripper empty'}`;
      },
      focus: 'robot',
    });
    this.hotspots.add({
      id: 'particle-counter',
      title: 'Environmental particle counter',
      position: vectorFromObject(this.props.sensors[0], new THREE.Vector3(0, 0.9, 0)),
      status: () => `${this.telemetry.data.particleCount} #/m³ · ${this.telemetry.data.airflow}`,
      focus: 'particle-counter',
    });
    this.hotspots.add({
      id: 'airflow',
      title: 'Ceiling ULPA airflow grid',
      position: new THREE.Vector3(0, 8.15, 0),
      status: () => `${this.telemetry.data.airflow} · ISO 3 control`,
      focus: 'airflow',
    });
    this.hotspots.add({
      id: 'controller',
      title: 'Fab tool controller',
      position: vectorFromObject(this.props.controller, new THREE.Vector3(0, 2.5, 0)),
      status: () => `${this.stateMachine.state} · SECS/GEM online · ${this.scenario}`,
      focus: 'controller',
    });
  }

  hasManualMaterialInFlight() {
    return Boolean(
      this.pendingManualOperation
      || this.manualWafer
      || this.robots.some((robot) => robot.heldWafer),
    );
  }

  isLotInterlocked(foup) {
    return Boolean(
      foup
      && this.running
      && this.stateMachine.activeFoup === foup
      && !['IDLE', 'CYCLE COMPLETE'].includes(this.stateMachine.state),
    );
  }

  start() {
    if (this.emergencyStopActive) {
      this.toast('Reset is required before restart.', 'error');
      this.eventLog.add('Start command rejected while E-stop is latched.', 'error');
      return false;
    }
    if (this.running && !this.paused) {
      this.toast('FAB ALREADY RUNNING');
      return false;
    }
    if (!this.autoMode) {
      this.toast('ENABLE AUTO DISPATCH TO START A CYCLE', 'warn');
      return false;
    }
    if (this.hasManualMaterialInFlight()) {
      this.toast('RETURN THE MANUAL WAFER BEFORE STARTING', 'warn');
      return false;
    }
    const resumed = this.paused;
    if (this.stateMachine.start()) {
      this.running = true;
      this.paused = false;
      this.eventLog.add(resumed ? 'Fab resumed.' : 'Autonomous fab cycle started.', 'success');
      this.toast(resumed ? 'FAB RESUMED' : 'FAB STARTED', 'success');
      return true;
    }
    return false;
  }

  togglePause() {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    if (!this.running) {
      this.toast('START THE FAB BEFORE PAUSING', 'warn');
      return false;
    }
    this.paused = !this.paused;
    this.eventLog.add(this.paused ? 'Fab paused by operator.' : 'Fab resumed by operator.', this.paused ? 'warn' : 'success');
    this.toast(this.paused ? 'FAB PAUSED' : 'FAB RESUMED', this.paused ? 'warn' : 'success');
    return true;
  }

  emergencyStop() {
    if (this.emergencyStopActive) return;
    this.emergencyStopActive = true;
    this.running = false;
    this.paused = false;
    this.stateMachine.emergencyStop();
    this.eventLog.add('Emergency stop engaged. Motion, process energy, and state execution frozen.', 'error');
    this.toast('EMERGENCY STOP ENGAGED', 'error');
    this.root.classList.add('estop-active');
  }

  reset() {
    this.running = false;
    this.paused = false;
    this.emergencyStopActive = false;
    this.autoMode = true;
    this.speed = 1;
    this.scenario = 'Normal production';
    this.contaminationActive = false;
    this.followFOUP = false;
    this.selectedRecipe = 'DUV-193-N7';
    this.recipeWasManuallySelected = false;
    this.inspectionOverride = null;
    this.inspectionOverrideLotId = null;
    this.pendingManualOperation = null;
    this.manualWaferSourceFoup = null;
    this._scenarioSnapshot = null;
    this._scenarioEnabledContamination = false;
    this._scenarioMaintenanceTool = null;
    this.root.classList.remove('estop-active');

    this.robots.forEach((robot) => robot.reset());
    for (const wafer of this.activeWafers) wafer.group.removeFromParent();
    this.activeWafers.length = 0;
    this.manualWafer = null;
    Object.values(this.tools).forEach((tool) => tool.reset());
    this.foups.forEach((foup) => foup.reset());
    this.amhs.reset();
    this.dispatcher.reset();
    this.telemetry.reset();
    this.stateMachine.reset();
    this.contaminationParticles.setActive(false);
    this.lights.setNightShift(false);
    this.selectFOUP(0);
    this.hmi?.root.querySelector('#speed-control')?.setAttribute('value', '1');
    const speedControl = this.root.querySelector('#speed-control');
    if (speedControl) speedControl.value = '1';
    const speedValue = this.root.querySelector('#speed-value');
    if (speedValue) speedValue.textContent = '1.00×';
    this.eventLog.clear();
    this.eventLog.add('Fab reset complete. Safety interlocks cleared.', 'success');
    this.eventLog.add('All carriers parked; tools returned to READY state.');
    this.toast('FAB RESET COMPLETE', 'success');
    this.setCameraMode('overview');
  }

  setAutoMode(enabled) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    if (enabled && this.hasManualMaterialInFlight()) {
      this.toast('COMPLETE THE MANUAL WAFER RETURN FIRST', 'warn');
      return false;
    }
    if (this.autoMode === enabled) return true;
    this.autoMode = enabled;
    this.eventLog.add(enabled ? 'Automatic dispatch enabled.' : 'Manual dispatch mode enabled; automatic state advance paused.', enabled ? 'success' : 'warn');
    this.toast(enabled ? 'AUTO DISPATCH' : 'MANUAL MODE', enabled ? 'success' : 'warn');
    return true;
  }

  setFollowFOUP(enabled) {
    if (enabled) {
      this.followFOUP = true;
      this.cameraMode = 'follow';
      this.cameraTransition = null;
      this.controls.enabled = false;
      return;
    }
    if (!this.followFOUP && this.cameraMode !== 'follow') return;
    this.followFOUP = false;
    this.setCameraMode('overview');
  }

  setSpeed(speed) {
    this.speed = THREE.MathUtils.clamp(speed, 0.25, 5);
  }

  _clearScenarioEffects() {
    const snapshot = this._scenarioSnapshot;
    if (!snapshot) return;

    if (snapshot.name === 'Contamination alert' && !snapshot.contaminationActive && this.contaminationActive) {
      this.setContamination(false, true);
    }
    if (snapshot.name === 'Tool maintenance delay' && this._scenarioMaintenanceTool && !snapshot.maintenanceWasHeld) {
      this.setMaintenanceHold(this._scenarioMaintenanceTool, false, true);
    }
    if (snapshot.name === 'High-priority lot') {
      this.foups.forEach((foup, index) => {
        foup.data.priority = snapshot.priorities[index] || 'NORMAL';
        foup.updateLabel();
      });
    }
    if (snapshot.name === 'Yield-loss investigation' || snapshot.name === 'Contamination alert') {
      this.foups.forEach((foup, index) => {
        const priorRisk = snapshot.contaminationRisks[index] ?? foup.data.contaminationRisk;
        foup.data.contaminationRisk = this.contaminationActive ? Math.max(0.92, priorRisk) : priorRisk;
      });
    }
    if (snapshot.name === 'Night shift automation') {
      this.speed = snapshot.speed;
      this.autoMode = snapshot.autoMode;
      this.lights.setNightShift(false);
    }
    this._scenarioMaintenanceTool = null;
    this._scenarioEnabledContamination = false;
    this._scenarioSnapshot = null;
  }

  setScenario(name) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    if (!name || name === this.scenario) return;
    this._clearScenarioEffects();
    this.scenario = name;

    if (name !== 'Normal production') {
      this._scenarioSnapshot = {
        name,
        priorities: this.foups.map((foup) => foup.data.priority),
        contaminationRisks: this.foups.map((foup) => foup.data.contaminationRisk),
        speed: this.speed,
        autoMode: this.autoMode,
        contaminationActive: this.contaminationActive,
        maintenanceWasHeld: false,
      };
    }

    this.lights.setNightShift(name === 'Night shift automation');
    if (name === 'Contamination alert') this.setContamination(true, true);
    if (name === 'Tool maintenance delay') {
      const toolId = this.stateMachine.processTool?.id || this.root.querySelector('#tool-select')?.value || 'lithography';
      this._scenarioMaintenanceTool = toolId;
      this._scenarioSnapshot.maintenanceWasHeld = Boolean(this.tools[toolId]?.maintenanceHold);
      this.setMaintenanceHold(toolId, true, true);
    }
    if (name === 'High-priority lot') {
      this.selectedFOUP.data.priority = 'HIGH';
      this.selectedFOUP.updateLabel();
    }
    if (name === 'Yield-loss investigation') {
      this.foups.forEach((foup) => { foup.data.contaminationRisk = Math.max(0.42, foup.data.contaminationRisk); });
    }
    if (name === 'Night shift automation') {
      this.autoMode = true;
      this.speed = Math.max(this.speed, 1.25);
    }

    this.eventLog.add(`Scenario loaded: ${name}.`, name === 'Normal production' ? 'info' : 'warn');
    this.toast(name.toUpperCase(), name === 'Normal production' ? 'success' : 'warn');
    return true;
  }

  setContamination(enabled, fromScenario = false) {
    if (this.emergencyStopActive && !fromScenario) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    if (this.contaminationActive === enabled) return true;
    this.contaminationActive = enabled;
    this._scenarioEnabledContamination = fromScenario && enabled;
    this.contaminationParticles.setActive(enabled);
    if (enabled) {
      this.foups.forEach((foup) => {
        const carrier = this.amhs.carrierForFOUP(foup);
        const inZone = carrier && Math.hypot(carrier.group.position.x - 6.5, carrier.group.position.z - 3.2) < 6;
        if (inZone || foup === this.stateMachine.activeFoup) {
          const alreadyHeld = Boolean(foup.data.holdRequested || foup.data.status === 'HOLD');
          foup.data.contaminationHold = !alreadyHeld;
          foup.data.contaminationRisk = 1;
          foup.data.holdRequested = true;
          if (!['PROCESSING', 'METROLOGY', 'INSPECTION'].includes(foup.data.status)) foup.setStatus('HOLD');
        }
      });
      this.eventLog.add('Particle count elevated. Contamination zone isolated; affected lots marked for HOLD.', 'error');
      this.toast('CONTAMINATION ALERT', 'error');
    } else {
      this.foups.forEach((foup) => {
        if (foup.data.contaminationHold) {
          foup.data.holdRequested = false;
          if (foup.data.status === 'HOLD' && foup.data.inspectionResult === 'PENDING') foup.setStatus('READY');
        }
        foup.data.contaminationHold = false;
        foup.data.contaminationRisk = Math.min(foup.data.contaminationRisk, 0.08);
      });
      this.eventLog.add('Contamination purge complete. Particle trend returning to nominal.', 'success');
      this.toast('CONTAMINATION CLEARED', 'success');
    }
    return true;
  }

  setMaintenanceHold(toolId, enabled, fromScenario = false) {
    if (this.emergencyStopActive && !fromScenario) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    const tool = this.tools[toolId];
    if (!tool) return false;
    if (tool.maintenanceHold === enabled) return true;
    tool.setMaintenanceHold(enabled);
    if (enabled) {
      this.eventLog.add(`${tool.displayName} placed on maintenance hold. Dispatch rerouting enabled.`, 'warn');
      this.toast(`${tool.shortName} ON HOLD`, 'warn');
    } else {
      this.eventLog.add(`${tool.displayName} maintenance hold released.`, 'success');
      if (!fromScenario) this.toast(`${tool.shortName} READY`, 'success');
    }
    return true;
  }

  selectFOUP(index) {
    const next = this.foups[index];
    if (!next) return;
    this.foups.forEach((foup) => foup.setSelected(false));
    next.setSelected(true);
    this.selectedFOUP = next;
  }

  selectRobot(index) {
    if (this.robots[index]) this.selectedRobotIndex = index;
  }

  manualDispatch(index, toolId) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return;
    }
    if (this.hasManualMaterialInFlight()) {
      this.toast('RETURN THE ACTIVE MANUAL WAFER FIRST', 'warn');
      return;
    }
    this.selectFOUP(index);
    if (this.isLotInterlocked(this.selectedFOUP)) {
      this.toast('LOT INTERLOCKED BY ACTIVE CYCLE', 'warn');
      return;
    }
    if (this.selectedFOUP.data.holdRequested || this.selectedFOUP.data.status === 'HOLD') {
      this.toast('RELEASE THE LOT HOLD BEFORE DISPATCH', 'warn');
      return;
    }
    this.setAutoMode(false);
    const result = this.dispatcher.manualDispatch(this.selectedFOUP, toolId);
    if (result.ok) {
      this.eventLog.add(`Manual dispatch: ${this.selectedFOUP.data.lotId} → ${result.tool.displayName}.`);
      this.toast('MANUAL ROUTE ACCEPTED', 'success');
    } else {
      this.eventLog.add(result.reason, 'warn');
      this.toast(result.reason, 'warn');
    }
  }

  jogRobot(index, axis, delta) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return;
    }
    this.setAutoMode(false);
    const robot = this.robots[index];
    if (!robot) return;
    this.selectRobot(index);
    const ok = axis === 'rotation' ? robot.jogRotation(delta) : robot.jogExtension(delta);
    this.toast(ok ? `${robot.id} MANUAL JOG` : `${robot.id} BUSY`, ok ? 'success' : 'warn');
  }

  manualPickWafer(robotIndex) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return;
    }
    if (this.hasManualMaterialInFlight()) {
      this.toast('RETURN THE ACTIVE MANUAL WAFER FIRST', 'warn');
      return;
    }
    if (this.isLotInterlocked(this.selectedFOUP)) {
      this.toast('LOT INTERLOCKED BY ACTIVE CYCLE', 'warn');
      return;
    }
    if (this.selectedFOUP.data.holdRequested || this.selectedFOUP.data.status === 'HOLD') {
      this.toast('RELEASE THE LOT HOLD BEFORE PICK', 'warn');
      return;
    }
    this.setAutoMode(false);
    const robot = this.robots[robotIndex];
    if (!robot || robot.busy || robot.heldWafer) {
      this.toast('ROBOT NOT AVAILABLE FOR PICK', 'warn');
      return;
    }
    const carrier = this.amhs.carrierForFOUP(this.selectedFOUP);
    if (!carrier) {
      this.toast('NO CARRIER ASSIGNED TO SELECTED LOT', 'warn');
      return;
    }
    this.selectRobot(robotIndex);
    this.amhs.setAmbientTraffic(true);
    const stopNames = ['lithography', 'deposition', 'metrology'];
    this.pendingManualOperation = {
      type: 'pick',
      stage: 'lift',
      robot,
      carrier,
      foup: this.selectedFOUP,
      stopName: stopNames[robotIndex] || 'metrology',
    };
    carrier.liftCargo();
    this.eventLog.add(`Manual pick sequence queued for ${this.selectedFOUP.data.lotId} using ${robot.id}.`);
    this.toast('MANUAL PICK SEQUENCE', 'success');
  }

  manualPlaceWafer(robotIndex) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return;
    }
    if (this.pendingManualOperation) {
      this.toast('COMPLETE THE ACTIVE MANUAL SEQUENCE', 'warn');
      return;
    }
    this.setAutoMode(false);
    const robot = this.robots[robotIndex];
    if (!robot?.heldWafer || robot.busy) {
      this.toast('NO WAFER HELD BY SELECTED ROBOT', 'warn');
      return;
    }
    const foup = this.manualWaferSourceFoup || this.selectedFOUP;
    const carrier = this.amhs.carrierForFOUP(foup);
    if (!carrier) {
      this.toast('SOURCE FOUP CARRIER NOT AVAILABLE', 'warn');
      return;
    }
    this.selectRobot(robotIndex);
    this.selectFOUP(foup.index);
    this.pendingManualOperation = {
      type: 'place',
      stage: 'dock',
      robot,
      carrier,
      foup,
      wafer: robot.heldWafer,
    };
    carrier.lowerToDock();
    foup.openDoor();
    this.eventLog.add(`Manual place sequence initiated by ${robot.id}.`);
  }

  setRecipe(recipe) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return false;
    }
    this.selectedRecipe = recipe;
    this.recipeWasManuallySelected = true;
    this.eventLog.add(`Operator selected recipe ${recipe}.`);
    this.toast(`RECIPE ${recipe}`, 'success');
    return true;
  }

  forceInspection(result) {
    if (this.emergencyStopActive) {
      this.toast('E-stop latched. Reset required.', 'error');
      return;
    }
    const foup = this.selectedFOUP;
    this.inspectionOverride = result;
    this.inspectionOverrideLotId = foup.data.lotId;
    this.tools.inspection.setForcedResult(result);

    if (result === 'HOLD') {
      foup.data.holdRequested = true;
      if (!['PROCESSING', 'METROLOGY', 'INSPECTION'].includes(foup.data.status)) foup.setStatus('HOLD');
    } else {
      foup.data.holdRequested = false;
      if (foup.data.status === 'HOLD') {
        foup.data.inspectionResult = 'PASS';
        foup.setStatus('COMPLETE');
        this.dispatcher.dequeueAll(foup);
      }
    }

    this.eventLog.add(`Inspection disposition override set to ${result} for ${foup.data.lotId}.`, result === 'HOLD' ? 'warn' : 'success');
    this.toast(`INSPECTION ${result}`, result === 'HOLD' ? 'warn' : 'success');
  }

  setCameraMode(mode, immediate = false) {
    this.followFOUP = mode === 'follow';
    this.cameraMode = mode;
    const compact = this.camera.aspect < 0.72;
    const presets = {
      overview: compact
        ? { position: new THREE.Vector3(33, 18, 36), target: new THREE.Vector3(0, 1.4, 0) }
        : { position: new THREE.Vector3(25, 12.8, 27), target: new THREE.Vector3(0, 2.1, 0) },
      lithography: compact
        ? { position: new THREE.Vector3(-18.0, 7.2, 2.0), target: new THREE.Vector3(-11.0, 1.8, -4.0) }
        : { position: new THREE.Vector3(-5.2, 6.8, 1.2), target: new THREE.Vector3(-10.8, 2.0, -5.6) },
      robot: compact
        ? { position: new THREE.Vector3(-0.5, 6.8, 4.0), target: new THREE.Vector3(-7.3, 1.5, -3.4) }
        : { position: new THREE.Vector3(-2.7, 4.9, 0.6), target: new THREE.Vector3(-7.3, 1.6, -3.4) },
      metrology: compact
        ? { position: new THREE.Vector3(8.5, 8.5, 16.5), target: new THREE.Vector3(1.2, 1.7, 6.0) }
        : { position: new THREE.Vector3(6.5, 6.2, 12.5), target: new THREE.Vector3(1.2, 1.8, 6.0) },
      top: compact
        ? { position: new THREE.Vector3(0, 82, 0.01), target: new THREE.Vector3(0, 0, 0) }
        : { position: new THREE.Vector3(0, 39, 0.01), target: new THREE.Vector3(0, 0, 0) },
    };
    if (mode === 'amhs' || mode === 'cinematic' || mode === 'follow') {
      this.cameraTransition = null;
      this.controls.enabled = false;
      if (mode === 'cinematic') this.cinematicAngle = Math.atan2(this.camera.position.z, this.camera.position.x);
      return;
    }
    const preset = presets[mode] || presets.overview;
    if (immediate) {
      this.cameraTransition = null;
      this.camera.position.copy(preset.position);
      this.controls.target.copy(preset.target);
      this.controls.enabled = true;
      this.controls.update();
      return;
    }
    this.cameraTransition = {
      elapsed: 0,
      duration: 1.45,
      startPosition: this.camera.position.clone(),
      startTarget: this.controls.target.clone(),
      endPosition: preset.position,
      endTarget: preset.target,
    };
    this.controls.enabled = false;
  }

  focusTool(toolId) {
    const mode = toolId === 'lithography' ? 'lithography' : toolId === 'metrology' ? 'metrology' : null;
    if (mode) this.setCameraMode(mode);
    else {
      const tool = this.tools[toolId];
      if (tool) this.focusOnPoint(tool.group.position.clone().add(new THREE.Vector3(0, 1.7, 0)), toolId);
    }
  }

  focusOnPoint(point, focus = null) {
    if (focus === 'amhs') {
      this.setCameraMode('amhs');
      return;
    }
    if (focus === 'foup') {
      this.setFollowFOUP(true);
      return;
    }
    if (focus === 'robot') {
      this.setCameraMode('robot');
      return;
    }
    const direction = new THREE.Vector3(1, 0.58, 1).normalize();
    const distance = focus === 'airflow' ? 11 : 8.5;
    this.cameraTransition = {
      elapsed: 0,
      duration: 1.25,
      startPosition: this.camera.position.clone(),
      startTarget: this.controls.target.clone(),
      endPosition: point.clone().addScaledVector(direction, distance),
      endTarget: point,
    };
    this.cameraMode = 'focus';
    this.controls.enabled = false;
  }

  _updateManualOperation(dt) {
    const op = this.pendingManualOperation;
    if (!op || dt <= 0) return;
    if (op.type === 'pick') {
      if (op.stage === 'lift' && op.carrier.isLifted) {
        op.carrier.moveToStop(op.stopName, { priority: 'HIGH' });
        op.stage = 'travel';
      } else if (op.stage === 'travel' && op.carrier.atTarget) {
        op.carrier.lowerToDock();
        op.stage = 'dock';
      } else if (op.stage === 'dock' && op.carrier.isDocked) {
        op.foup.openDoor();
        op.stage = 'door';
      } else if (op.stage === 'door' && op.foup.isDoorOpen) {
        if (!this.manualWafer) {
          this.manualWafer = new Wafer({ lotId: op.foup.data.lotId, slot: 5, radius: 0.72 });
          this.manualWaferSourceFoup = op.foup;
          this.scene.add(this.manualWafer.group);
          this.activeWafers.push(this.manualWafer);
        }
        const source = op.foup.getWaferSlotWorld(5);
        const wafer = this.manualWafer;
        if (op.robot.pickWafer(wafer, source, () => {
          this.eventLog.add(`${op.robot.id} picked ${wafer.waferId} in manual mode.`, 'success');
          this.toast('WAFER PICKED', 'success');
        })) {
          op.stage = 'robot';
        }
      } else if (op.stage === 'robot' && !op.robot.busy) {
        this.pendingManualOperation = null;
      }
    } else if (op.type === 'place') {
      if (op.stage === 'dock' && op.carrier.isDocked && op.foup.isDoorOpen) {
        const target = op.foup.getWaferSlotWorld(5);
        const wafer = op.wafer;
        if (op.robot.placeWafer(target, () => {
          wafer.group.removeFromParent();
          const index = this.activeWafers.indexOf(wafer);
          if (index >= 0) this.activeWafers.splice(index, 1);
          if (this.manualWafer === wafer) this.manualWafer = null;
          this.manualWaferSourceFoup = null;
          this.eventLog.add(`${op.robot.id} placed ${wafer.waferId} into ${op.foup.data.lotId}.`, 'success');
          this.toast('WAFER PLACED', 'success');
        })) {
          op.stage = 'robot';
        }
      } else if (op.stage === 'robot' && !op.robot.busy) {
        op.foup.closeDoor();
        op.stage = 'door-close';
      } else if (op.stage === 'door-close' && op.foup.isDoorClosed) {
        op.carrier.liftCargo();
        op.stage = 'lift';
      } else if (op.stage === 'lift' && op.carrier.isLifted) {
        op.carrier.resumeCruise();
        this.pendingManualOperation = null;
        this.eventLog.add(`${op.foup.data.lotId} cleared the manual load port and returned to AMHS cruise.`, 'success');
      }
    }
  }

  _updateCamera(dt) {
    if (this.cameraTransition) {
      this.cameraTransition.elapsed += dt;
      const t = smoothstep(Math.min(1, this.cameraTransition.elapsed / this.cameraTransition.duration));
      this.camera.position.lerpVectors(this.cameraTransition.startPosition, this.cameraTransition.endPosition, t);
      this.controls.target.lerpVectors(this.cameraTransition.startTarget, this.cameraTransition.endTarget, t);
      if (t >= 1) {
        this.cameraTransition = null;
        this.controls.enabled = true;
      }
    } else if (this.cameraMode === 'cinematic') {
      this.cinematicAngle += dt * 0.115;
      const compact = this.camera.aspect < 0.72;
      const radius = compact ? 43 : 31;
      const baseHeight = compact ? 18 : 13;
      this.camera.position.set(Math.cos(this.cinematicAngle) * radius, baseHeight + Math.sin(this.cinematicAngle * 0.7) * 2.5, Math.sin(this.cinematicAngle) * radius);
      this.controls.target.set(0, 2.0, 0);
      this.camera.lookAt(this.controls.target);
    } else if (this.cameraMode === 'amhs') {
      const carrier = this.stateMachine.activeCarrier || this.amhs.carriers[0];
      const target = carrier.group.position.clone();
      const desired = target.clone().add(this.camera.aspect < 0.72
        ? new THREE.Vector3(9.5, 6.6, 10.5)
        : new THREE.Vector3(5.5, 3.4, 5.5));
      this.camera.position.x = damp(this.camera.position.x, desired.x, 2.6, dt);
      this.camera.position.y = damp(this.camera.position.y, desired.y, 2.6, dt);
      this.camera.position.z = damp(this.camera.position.z, desired.z, 2.6, dt);
      this.controls.target.lerp(target, 1 - Math.exp(-dt * 4));
      this.camera.lookAt(this.controls.target);
    } else if (this.followFOUP || this.cameraMode === 'follow') {
      const target = this.selectedFOUP.group.getWorldPosition(new THREE.Vector3());
      const desired = target.clone().add(this.camera.aspect < 0.72
        ? new THREE.Vector3(8.5, 6.0, 10.5)
        : new THREE.Vector3(5.3, 3.5, 6.3));
      this.camera.position.x = damp(this.camera.position.x, desired.x, 3.1, dt);
      this.camera.position.y = damp(this.camera.position.y, desired.y, 3.1, dt);
      this.camera.position.z = damp(this.camera.position.z, desired.z, 3.1, dt);
      this.controls.target.lerp(target, 1 - Math.exp(-dt * 4.2));
      this.camera.lookAt(this.controls.target);
    }
    if (this.controls.enabled) this.controls.update();
  }

  toast(message, type = 'info') {
    const toast = this.root.querySelector('#toast');
    toast.textContent = message;
    toast.dataset.type = type;
    toast.classList.add('is-visible');
    this.toastTimer = 2.8;
  }


  _animate() {
    const now = performance.now();
    const measuredDelta = Math.max(0, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    const rawDt = this.forcedDelta ?? Math.min(measuredDelta, 0.05);
    this.elapsed += rawDt;
    const simDt = this.running && !this.paused && !this.emergencyStopActive ? rawDt * this.speed : 0;
    const environmentDt = this.paused || this.emergencyStopActive ? 0 : rawDt * (this.running ? this.speed : 0.55);

    this.stateMachine.update(simDt);
    this._updateManualOperation(simDt || (this.autoMode ? 0 : environmentDt));
    this.amhs.update(simDt || (this.autoMode ? 0 : environmentDt));
    this.foups.forEach((foup) => foup.update(simDt || environmentDt));
    this.robots.forEach((robot) => robot.update(simDt || (this.autoMode ? 0 : environmentDt)));
    Object.values(this.tools).forEach((tool) => tool.update(simDt));
    this.airflow.update(environmentDt, this.contaminationActive);
    this.contaminationParticles.update(environmentDt);

    const snapshot = this.telemetry.update(rawDt);
    this.props.updateEnvironment({
      particleCount: snapshot.particleCount,
      emergencyStop: this.emergencyStopActive,
    });
    this._updateCamera(rawDt);
    this.hmi.update(snapshot, this.elapsed);
    this.minimap.update(rawDt);
    this.hotspots.update(rawDt);

    if (this.toastTimer > 0) {
      this.toastTimer -= rawDt;
      if (this.toastTimer <= 0) this.root.querySelector('#toast').classList.remove('is-visible');
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._resize);
    this.hmi.destroy();
    this.minimap.destroy();
    this.hotspots.destroy();
    this.controls.dispose();
    this.renderer.dispose();
    this.root.innerHTML = '';
  }
}
