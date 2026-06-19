import * as THREE from 'three';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createPortEnvironment } from '../scene/createPortEnvironment.js';
import { createPortGraph } from './Pathfinding.js';
import { EventLog } from './EventLog.js';
import { Telemetry } from './Telemetry.js';
import { Dispatcher } from './Dispatcher.js';
import { IdFactory } from '../utils/ids.js';
import { approachVector3 } from '../utils/animation.js';
import { clamp } from '../utils/math.js';
import { ContainerShip } from '../objects/ContainerShip.js';
import { AutonomousTruck } from '../objects/AutonomousTruck.js';
import { YardGantryCrane } from '../objects/YardGantryCrane.js';
import { QuayCrane } from '../objects/QuayCrane.js';
import { GateScanner } from '../objects/GateScanner.js';
import { YardBlocks } from '../objects/YardBlocks.js';
import { createPortProps } from '../objects/PortProps.js';
import { RouteLines } from '../effects/RouteLines.js';
import { TireDust } from '../effects/Particles.js';
import { AudioEngine } from '../effects/AudioEngine.js';
import { ScannerBeam } from '../effects/ScannerBeam.js';
import { HMI } from '../ui/HMI.js';
import { Minimap } from '../ui/Minimap.js';
import { Hotspots } from '../ui/Hotspots.js';
import {
  CAMERA_PRESETS,
  PORT_NODES,
  QUAY_CRANE_CONFIGS,
  TRUCK_STARTS,
  YARD_BLOCK_CONFIGS,
} from '../config/portLayout.js';

const SCENARIO_LABELS = {
  normal: 'Normal operations',
  peak: 'Peak gate traffic',
  priority: 'Priority vessel loading',
  maintenance: 'Crane maintenance delay',
  highwind: 'High wind safety slowdown',
  customs: 'Customs inspection hold',
};

export class App {
  constructor(root) {
    this.root = root;
    this.sceneContainer = root.querySelector('#scene-container');
    this.hotspotLayer = root.querySelector('#hotspot-layer');
    this.hmiRoot = root.querySelector('#hmi-root');

    this.view = createScene(this.sceneContainer);
    this.scene = this.view.scene;
    this.camera = this.view.camera;
    this.renderer = this.view.renderer;
    this.controls = this.view.controls;
    this.clock = this.view.clock;

    this.graph = createPortGraph();
    this.idFactory = new IdFactory(20260619);
    this.eventLog = new EventLog();
    this.eventLog.setTimeSource(() => this.simTime);
    this.containers = [];
    this.trucks = [];
    this.yardCranes = [];
    this.quayCranes = [];
    this.completionTimes = [];

    this.running = false;
    this.paused = false;
    this.eStop = false;
    this.autoDispatch = true;
    this.nightMode = false;
    this.speedMultiplier = 1;
    this.simTime = 0;
    this.processedContainers = 0;
    this.currentContainer = null;
    this.selectedAsset = null;
    this.windSpeed = 8.5;
    this.windHold = false;
    this.windHoldPrevious = false;
    this.customsScannerActive = false;
    this.cameraMode = 'overview';
    this.cameraTransition = null;
    this.cinematicAngle = 0.82;
    this.uiAccumulator = 0;
    this.mapAccumulator = 0;

    this.environment = createPortEnvironment(this.scene);
    this.props = createPortProps(this.scene);
    this.lights = createLights(this.scene, this.props.floodlights);

    this.ship = new ContainerShip(this.scene, this.idFactory, this.containers);
    this.yardBlocks = new YardBlocks(this.scene, this.idFactory, this.containers);
    this.gateScanner = new GateScanner(this.scene);

    this.customsScanner = new ScannerBeam(7.3, 5.5, 13);
    this.customsScanner.group.position.set(PORT_NODES.CUSTOMS.x, 0.2, PORT_NODES.CUSTOMS.z);
    this.scene.add(this.customsScanner.group);

    for (const config of YARD_BLOCK_CONFIGS.slice(0, 2)) {
      const crane = new YardGantryCrane({
        id: config.craneId,
        centerX: config.centerX,
        centerZ: config.centerZ,
        blockId: config.id,
      }, this.scene);
      this.yardCranes.push(crane);
    }

    for (const config of QUAY_CRANE_CONFIGS) this.quayCranes.push(new QuayCrane(config, this.scene));

    TRUCK_STARTS.forEach((start, index) => {
      const truck = new AutonomousTruck({ id: start.id, node: 'POOL', graph: this.graph, index });
      this.scene.add(truck.group);
      this.trucks.push(truck);
      this.parkTruck(truck);
    });

    this.routeLines = new RouteLines(this.scene);
    this.tireDust = new TireDust(this.scene);
    this.audio = new AudioEngine();
    this.telemetry = new Telemetry(this);
    this.dispatcher = new Dispatcher(this);

    this.applyScenario('normal', false);
    this.hmi = new HMI(this, this.hmiRoot);
    this.minimap = new Minimap(this, this.hmiRoot.querySelector('#minimap-canvas'));
    this.hotspots = new Hotspots(this, this.hotspotLayer);
    this.selectAsset(this.trucks[0]);
    this.setupPicking();
    this.setCameraMode('overview', true);
    this.viewportProfile = this.getViewportCameraScale() > 1 ? 'portrait' : 'standard';
    this.handleResize = () => {
      const profile = this.getViewportCameraScale() > 1 ? 'portrait' : 'standard';
      if (profile !== this.viewportProfile && CAMERA_PRESETS[this.cameraMode]) {
        this.viewportProfile = profile;
        this.setCameraMode(this.cameraMode, true);
      }
    };
    window.addEventListener('resize', this.handleResize);

    this.eventLog.add('System initialized. Navigation graph, vessel manifest, crane PLCs, and AGV fleet online.', 'info', 'SYSTEM');
    this.eventLog.add(`Yard inventory synchronized: ${this.yardBlocks.occupiedCount} containers across ${this.yardBlocks.capacity} slots.`, 'info', 'YARD');
    this.refreshUI();

    this.animate = this.animate.bind(this);
    this.animationFrame = requestAnimationFrame(this.animate);
  }

  get scenarioLabel() {
    return SCENARIO_LABELS[this.scenario] ?? this.scenario;
  }

  get statusLabel() {
    if (this.eStop) return 'E-STOP';
    if (this.windHold && this.running && !this.paused) return 'WIND HOLD';
    if (!this.running) return 'READY';
    if (this.paused) return 'PAUSED';
    return 'RUNNING';
  }

  get safetyStatus() {
    if (this.eStop) return 'E-STOP LOCKED';
    if (this.windHold) return 'WIND HOLD';
    if (this.scenario === 'maintenance') return 'RTG-01 OFFLINE';
    if (this.scenario === 'customs') return 'ENHANCED SCREENING';
    if (this.windSpeed > 22) return 'WIND SLOWDOWN';
    return 'NOMINAL';
  }

  start() {
    if (this.eStop) {
      this.hmi.notify('Reset is required before operations can resume after an emergency stop.');
      return;
    }
    const wasRunning = this.running;
    this.running = true;
    this.paused = false;
    this.eventLog.add(wasRunning ? 'Operations resumed.' : 'Automated operations started.', 'info', 'SYSTEM');
    this.refreshUI();
  }

  togglePause() {
    if (this.eStop) {
      this.hmi.notify('Emergency stop is latched. Reset the terminal to clear it.');
      return;
    }
    if (!this.running) {
      this.hmi.notify('Start operations before using Pause.');
      return;
    }
    this.paused = !this.paused;
    this.eventLog.add(this.paused ? 'Operations paused.' : 'Operations resumed.', 'info', 'SYSTEM');
    this.refreshUI();
  }

  emergencyStop() {
    if (this.eStop) return;
    this.eStop = true;
    this.paused = true;
    this.gateScanner.setActive(false);
    this.gateScanner.scannerBeam.group.visible = false;
    this.customsScanner.setActive(false);
    this.customsScanner.group.visible = false;
    for (const truck of this.trucks) {
      truck.currentSpeed = 0;
      truck.waiting = false;
      truck.waitReason = 'Emergency stop';
      truck.updateLights(this, true, 0);
      truck.beacon.setColor(0xff3344);
      truck.beacon.update(this.simTime, true);
    }
    for (const crane of [...this.yardCranes, ...this.quayCranes]) {
      for (const beacon of crane.beacons) {
        beacon.setColor(0xff3344);
        beacon.update(this.simTime, true);
      }
    }
    this.audio.beep(190, 0.55, 0.12);
    this.eventLog.add('Emergency stop engaged. All AGV and crane motion frozen; reset required.', 'alert', 'SAFETY');
    this.refreshUI();
  }

  reset() {
    this.eventLog.add('Terminal reset requested.', 'warn', 'SYSTEM');
    window.location.reload();
  }

  setSpeed(multiplier) {
    this.speedMultiplier = clamp(multiplier, 0.25, 5);
    this.refreshUI();
  }

  setAutoDispatch(enabled) {
    this.autoDispatch = Boolean(enabled);
    this.eventLog.add(`${this.autoDispatch ? 'Automatic' : 'Manual'} dispatch mode active.`, 'info', 'DISPATCH');
    this.refreshUI();
  }

  async toggleAudio() {
    try {
      const ready = await this.audio.setMuted(!this.audio.muted);
      if (!ready && !this.audio.muted) {
        this.audio.muted = true;
        this.hmi.notify('Audio is unavailable in this browser session.');
      } else {
        this.hmi.notify(this.audio.muted ? 'Synthesized port audio muted.' : 'Synthesized port audio enabled.');
      }
    } catch {
      this.audio.muted = true;
      this.hmi.notify('Audio is unavailable in this browser session.');
      this.eventLog.add('Synthesized audio could not initialize in this browser session.', 'warn', 'AUDIO');
    }
    this.refreshUI();
  }

  toggleNight() {
    this.nightMode = !this.nightMode;
    this.lights.setNight(this.nightMode);
    this.environment.setNight(this.nightMode);
    this.eventLog.add(`${this.nightMode ? 'Night floodlight' : 'Daylight'} mode enabled.`, 'info', 'ENV');
    this.refreshUI();
  }

  applyScenario(scenario, log = true) {
    this.scenario = scenario in SCENARIO_LABELS ? scenario : 'normal';
    this.spawnInterval = 16;
    this.yardDwellTime = 8;
    this.customsRate = 0.06;
    this.truckSpeedScale = 1;
    this.baseCraneSpeedScale = 1;
    this.baseWind = 8.5;
    this.windAmplitude = 2.2;

    for (const crane of [...this.yardCranes, ...this.quayCranes]) crane.setAvailable(true);

    if (this.scenario === 'peak') {
      this.spawnInterval = 5.5;
      this.customsRate = 0.1;
      this.truckSpeedScale = 0.93;
      this.yardDwellTime = 5;
    } else if (this.scenario === 'priority') {
      this.spawnInterval = 12;
      this.yardDwellTime = 1.2;
      this.baseCraneSpeedScale = 1.14;
    } else if (this.scenario === 'maintenance') {
      this.spawnInterval = 14;
      this.yardCranes[0]?.setAvailable(false);
    } else if (this.scenario === 'highwind') {
      this.spawnInterval = 18;
      this.baseWind = 29;
      this.windAmplitude = 5.0;
      this.baseCraneSpeedScale = 0.58;
      this.truckSpeedScale = 0.86;
    } else if (this.scenario === 'customs') {
      this.spawnInterval = 10;
      this.customsRate = 0.72;
      this.yardDwellTime = 6;
    }

    this.updateWeather();
    this.dispatcher && (this.dispatcher.spawnTimer = Math.min(this.dispatcher.spawnTimer, 1.2));
    if (log) {
      const level = ['maintenance', 'highwind', 'customs'].includes(this.scenario) ? 'warn' : 'info';
      this.eventLog.add(`Scenario changed: ${this.scenarioLabel}.`, level, 'SCENARIO');
      if (this.scenario === 'maintenance') this.eventLog.add('RTG-01 placed in maintenance; jobs will reroute to RTG-02 or queue.', 'warn', 'CRANE');
      if (this.scenario === 'highwind') this.eventLog.add('High wind slowdown active. Crane PLC limits applied.', 'warn', 'SAFETY');
      if (this.scenario === 'customs') this.eventLog.add('Enhanced customs screening probability enabled.', 'warn', 'CUSTOMS');
    }
    this.refreshUI();
  }

  updateWeather() {
    this.windSpeed = Math.max(0, this.baseWind
      + Math.sin(this.simTime * 0.075) * this.windAmplitude
      + Math.sin(this.simTime * 0.023 + 1.7) * this.windAmplitude * 0.28);
    this.windHold = this.windSpeed > 32;
    this.craneSpeedScale = this.baseCraneSpeedScale * (this.windSpeed > 22 ? 0.66 : 1);

    if (this.windHold !== this.windHoldPrevious) {
      this.windHoldPrevious = this.windHold;
      if (this.windHold) {
        this.eventLog.add(`Wind hold engaged at ${this.windSpeed.toFixed(1)} m/s. Crane travel and hoists paused.`, 'alert', 'SAFETY');
        this.audio.beep(250, 0.4, 0.09);
      } else {
        this.eventLog.add(`Wind dropped to ${this.windSpeed.toFixed(1)} m/s. Crane operations resumed at limited speed.`, 'warn', 'SAFETY');
      }
    }
  }

  setCustomsScanner(active) {
    this.customsScannerActive = active;
    this.customsScanner.setActive(active);
    this.customsScanner.group.visible = true;
    if (active) this.audio.beep(860, 0.08, 0.05);
  }

  assignTruckRoute(truck, destination, label, onComplete = null) {
    const start = truck.currentNode ?? this.graph.nearestNode(truck.group.position);
    const path = this.graph.shortestPath(start, destination);
    if (!path.length) {
      this.eventLog.add(`No navigable route found for ${truck.id}: ${start} → ${destination}.`, 'alert', 'DISPATCH');
      return false;
    }

    truck.routeLabel = label;
    if (path.length === 1) {
      this.routeLines.clear(truck.id);
      queueMicrotask(() => onComplete?.(truck));
      return true;
    }

    truck.setRoute(path, label, () => {
      this.routeLines.clear(truck.id);
      onComplete?.(truck);
    });
    this.routeLines.setRoute(truck.id, truck.getRemainingRoutePositions(), truck.index);
    return true;
  }

  canTruckAdvance(truck, nextNodeId) {
    const target = this.graph.getNode(nextNodeId);
    if (!target || target.zone === 'pool') return true;

    const serviceZones = new Set(['scanner', 'weigh', 'crane', 'customs', 'service', 'gate', 'queue']);
    const truckDistance = Math.hypot(
      truck.group.position.x - target.x,
      truck.group.position.z - target.z,
    );

    for (const other of this.trucks) {
      if (other === truck) continue;
      if (other.currentNode === 'POOL' && other.fsm.state === 'IDLE') continue;

      const otherDistanceToTarget = Math.hypot(
        other.group.position.x - target.x,
        other.group.position.z - target.z,
      );
      const separation = Math.hypot(
        truck.group.position.x - other.group.position.x,
        truck.group.position.z - other.group.position.z,
      );

      // Scanner, weighbridge, crane lanes, and queue points are exclusive only
      // while another AGV is actually stopped there. A departing AGV must not
      // keep the node reserved or it can deadlock the whole single-node graph.
      const otherIsServicingTarget = serviceZones.has(target.zone)
        && other.currentNode === nextNodeId
        && !other.nextNodeId
        && otherDistanceToTarget < 5.2;
      if (otherIsServicingTarget) return false;

      // When two AGVs converge on the same waypoint, the lower fleet index gets
      // deterministic priority. Rear AGVs also keep a practical following gap.
      if (other.nextNodeId === nextNodeId) {
        if (other.index < truck.index && otherDistanceToTarget <= truckDistance + 1.5) return false;
        if (otherDistanceToTarget < truckDistance && separation < 5.4) return false;
      }
    }
    return true;
  }

  parkTruck(truck) {
    if (!truck) return;
    const pool = this.graph.getNode('POOL');
    const offsets = [
      [-7, 1.8], [-3.5, -1.8], [0, 1.8], [3.5, -1.8], [7, 1.8], [10.5, -1.8],
    ];
    const [x, z] = offsets[truck.index % offsets.length];
    truck.group.position.set(pool.x + x, 0, pool.z + z);
    truck.group.rotation.y = Math.PI;
    truck.currentNode = 'POOL';
    truck.currentSpeed = 0;
    truck.waiting = false;
    truck.waitReason = '';
    truck.tripWaitTime = 0;
    this.routeLines?.clear(truck.id);
  }

  chooseQuayCrane(targetX) {
    return this.quayCranes
      .filter((crane) => crane.available)
      .sort((a, b) => Math.abs(a.group.position.x - targetX) - Math.abs(b.group.position.x - targetX))[0] ?? null;
  }

  getGateQueueLength() {
    return this.trucks.filter((truck) => truck.assignment?.type === 'INBOUND'
      && ['TO_SCANNER', 'SCANNING', 'TO_WEIGH', 'WEIGHING'].includes(truck.assignment.phase)).length;
  }

  setCurrentContainer(container) {
    this.currentContainer = container;
  }

  getCurrentContainer() {
    if (this.selectedAsset?.assetType === 'container') return this.selectedAsset;
    if (this.selectedAsset?.assetType === 'truck' && this.selectedAsset.container) return this.selectedAsset.container;
    return this.currentContainer;
  }

  manualDispatch(truckId, destination) {
    if (this.autoDispatch) {
      this.hmi.notify('Switch to Manual Dispatch before issuing an override route.');
      return;
    }
    if (!this.running || this.paused) {
      this.hmi.notify(this.paused ? 'Resume operations before dispatching a truck.' : 'Start operations before dispatching a truck.');
      return;
    }
    const truck = this.trucks.find((candidate) => candidate.id === truckId);
    if (!truck) return;
    if (truck.assignment || truck.fsm.state !== 'IDLE') {
      this.hmi.notify(`${truck.id} is committed to an active job.`);
      return;
    }
    truck.assignment = { type: 'MANUAL', phase: 'ROUTE', destination };
    truck.setState('MANUAL_ROUTE');
    this.selectAsset(truck);
    const label = `Manual override → ${this.graph.getNode(destination)?.label ?? destination}`;
    this.eventLog.add(`${truck.id} manual route assigned to ${destination}.`, 'warn', 'MANUAL');
    this.assignTruckRoute(truck, destination, label, () => {
      truck.assignment = null;
      truck.setState('IDLE');
      truck.routeLabel = `Manual route complete at ${destination}`;
      this.eventLog.add(`${truck.id} completed manual route to ${destination}.`, 'info', 'MANUAL');
    });
  }

  jogCrane(craneId, axis, direction) {
    if (this.autoDispatch) {
      this.hmi.notify('Switch to Manual Dispatch before jogging crane axes.');
      return;
    }
    if (!this.running || this.paused) {
      this.hmi.notify(this.paused ? 'Resume operations before jogging a crane.' : 'Start operations before jogging a crane.');
      return;
    }
    const crane = [...this.yardCranes, ...this.quayCranes].find((candidate) => candidate.id === craneId);
    if (!crane) return;
    this.selectAsset(crane);
    const moved = crane.manualJog(axis, direction);
    if (moved) this.eventLog.add(`${crane.id} manual ${axis} jog ${direction > 0 ? '+' : '−'}.`, 'warn', 'MANUAL');
    else this.hmi.notify(`${crane.id} cannot jog while busy or unavailable.`);
  }

  manualSpreader(craneId, action) {
    if (this.autoDispatch) {
      this.hmi.notify('Switch to Manual Dispatch before operating a spreader.');
      return;
    }
    if (!this.running || this.paused) {
      this.hmi.notify(this.paused ? 'Resume operations before operating a spreader.' : 'Start operations before operating a spreader.');
      return;
    }
    const crane = [...this.yardCranes, ...this.quayCranes].find((candidate) => candidate.id === craneId);
    if (!crane) return;
    if (action === 'attach') {
      const container = crane.manualAttach(this.containers);
      if (!container) {
        this.hmi.notify('No container is aligned within the spreader capture envelope.');
        return;
      }
      if (container.slot) this.yardBlocks.releaseContainer(container);
      for (const truck of this.trucks) truck.clearCargoReference(container);
      container.setStatus('LOADING');
      this.setCurrentContainer(container);
      this.eventLog.add(`${crane.id} manually attached to ${container.id}.`, 'warn', 'MANUAL');
    } else {
      const container = crane.manualRelease();
      if (!container) {
        this.hmi.notify(`${crane.id} has no attached payload.`);
        return;
      }
      container.setStatus('ROUTED');
      this.eventLog.add(`${crane.id} manually released ${container.id}.`, 'warn', 'MANUAL');
    }
  }

  applySelectedPriority(priority) {
    const container = this.getCurrentContainer();
    if (!container) {
      this.hmi.notify('Select a container before changing its priority.');
      return;
    }
    container.setPriority(priority);
    this.eventLog.add(`${container.id} priority changed to ${priority}.`, 'warn', 'DISPATCH');
    this.hmi.notify(`${container.id} is now ${priority}.`);
    this.refreshUI();
  }

  selectAsset(asset) {
    if (!asset) return;
    if (this.selectedAsset?.setSelected) this.selectedAsset.setSelected(false);
    this.selectedAsset = asset;
    if (asset.setSelected) asset.setSelected(true);
    if (asset.assetType === 'container') this.setCurrentContainer(asset);
    if (this.hmi) {
      const truckSelect = this.hmiRoot.querySelector('#truck-select');
      const craneSelect = this.hmiRoot.querySelector('#crane-select');
      if (asset.assetType === 'truck' && truckSelect) truckSelect.value = asset.id;
      if ((asset.assetType === 'yard-crane' || asset.assetType === 'quay-crane') && craneSelect) craneSelect.value = asset.id;
      this.refreshUI();
    }
  }

  setupPicking() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    let down = null;
    this.renderer.domElement.addEventListener('pointerdown', (event) => {
      down = { x: event.clientX, y: event.clientY };
    });
    this.renderer.domElement.addEventListener('pointerup', (event) => {
      if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.scene.children, true);
      const hit = hits.find((candidate) => candidate.object.userData?.selectable && candidate.object.userData?.asset);
      if (hit) this.selectAsset(hit.object.userData.asset);
      down = null;
    });
  }

  getViewportCameraScale() {
    const width = Math.max(1, this.renderer.domElement.clientWidth);
    const height = Math.max(1, this.renderer.domElement.clientHeight);
    const aspect = width / height;
    return aspect < 0.78 ? Math.min(1.65, 0.78 / aspect) : 1;
  }

  resolveCameraPreset(preset) {
    const target = new THREE.Vector3(...preset.target);
    const position = new THREE.Vector3(...preset.position);
    const scale = this.getViewportCameraScale();
    if (scale > 1) position.sub(target).multiplyScalar(scale).add(target);
    return { position, target };
  }

  setCameraMode(mode, immediate = false) {
    this.cameraMode = mode;
    this.cameraTransition = null;
    this.controls.enabled = !['follow', 'cinematic'].includes(mode);

    if (CAMERA_PRESETS[mode]) {
      const preset = this.resolveCameraPreset(CAMERA_PRESETS[mode]);
      if (immediate) {
        this.camera.position.copy(preset.position);
        this.controls.target.copy(preset.target);
        this.controls.update();
      } else {
        this.cameraTransition = preset;
      }
    } else if (mode === 'follow') {
      if (!['truck', 'container'].includes(this.selectedAsset?.assetType)) {
        this.selectAsset(this.trucks.find((truck) => truck.assignment) ?? this.trucks[0]);
      }
    } else if (mode === 'cinematic') {
      this.cinematicAngle = Math.atan2(this.camera.position.z, this.camera.position.x);
    } else {
      this.cameraMode = 'overview';
    }
    this.refreshUI();
  }

  updateCamera(dt) {
    if (this.cameraTransition) {
      approachVector3(this.camera.position, this.cameraTransition.position, 2.8, dt);
      approachVector3(this.controls.target, this.cameraTransition.target, 3.1, dt);
      if (this.camera.position.distanceTo(this.cameraTransition.position) < 0.18
        && this.controls.target.distanceTo(this.cameraTransition.target) < 0.12) {
        this.camera.position.copy(this.cameraTransition.position);
        this.controls.target.copy(this.cameraTransition.target);
        this.cameraTransition = null;
      }
    } else if (this.cameraMode === 'follow') {
      const asset = this.selectedAsset;
      if (asset?.assetType === 'truck') {
        const target = asset.group.position.clone().add(new THREE.Vector3(0, 2.8, 0));
        const offset = new THREE.Vector3(10, 8, -15)
          .multiplyScalar(this.getViewportCameraScale())
          .applyQuaternion(asset.group.quaternion);
        const desired = target.clone().add(offset);
        approachVector3(this.camera.position, desired, 2.5, dt);
        approachVector3(this.controls.target, target, 4, dt);
      } else if (asset?.assetType === 'container') {
        const target = asset.getWorldPosition().add(new THREE.Vector3(0, 1.0, 0));
        const desired = target.clone().add(new THREE.Vector3(14, 9, 14).multiplyScalar(this.getViewportCameraScale()));
        approachVector3(this.camera.position, desired, 2.5, dt);
        approachVector3(this.controls.target, target, 4, dt);
      }
    } else if (this.cameraMode === 'cinematic') {
      this.cinematicAngle += dt * 0.075;
      const radius = 150 * this.getViewportCameraScale();
      const desired = new THREE.Vector3(
        Math.cos(this.cinematicAngle) * radius,
        78 + Math.sin(this.cinematicAngle * 0.7) * 18,
        Math.sin(this.cinematicAngle) * radius - 4,
      );
      approachVector3(this.camera.position, desired, 1.4, dt);
      approachVector3(this.controls.target, new THREE.Vector3(0, 4, -8), 2.2, dt);
    }
    this.controls.update();
  }

  refreshUI() {
    if (this.hmi && this.telemetry) this.hmi.update(this.telemetry.snapshot());
  }

  updateSimulation(dt) {
    this.simTime += dt;
    this.updateWeather();
    this.dispatcher.update(dt);
    for (const truck of this.trucks) truck.update(dt, this);
    for (const crane of this.yardCranes) crane.update(dt, this);
    for (const crane of this.quayCranes) crane.update(dt, this);
    this.gateScanner.update(dt, this);
    this.customsScanner.update(dt);
    this.environment.update(dt, this.simTime);
    this.routeLines.update(this.simTime);
    this.tireDust.update(dt);
    if (this.completionTimes.length > 80) this.completionTimes.splice(0, this.completionTimes.length - 80);
  }

  animate() {
    this.animationFrame = requestAnimationFrame(this.animate);
    const realDt = Math.min(this.clock.getDelta(), 0.05);
    if (this.running && !this.paused && !this.eStop) {
      this.updateSimulation(realDt * this.speedMultiplier);
    }

    this.updateCamera(realDt);
    this.hotspots.update();
    this.uiAccumulator += realDt;
    this.mapAccumulator += realDt;
    if (this.uiAccumulator >= 0.18) {
      this.uiAccumulator = 0;
      this.refreshUI();
    }
    if (this.mapAccumulator >= 0.1) {
      this.mapAccumulator = 0;
      this.minimap.update();
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.animationFrame);
    window.removeEventListener('resize', this.handleResize);
    this.view.dispose();
  }
}
