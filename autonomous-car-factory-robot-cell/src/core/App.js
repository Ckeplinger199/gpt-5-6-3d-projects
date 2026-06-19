import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createFactory } from '../scene/createFactory.js';
import { RobotArm } from '../objects/RobotArm.js';
import { CarChassis } from '../objects/CarChassis.js';
import { Conveyor } from '../objects/Conveyor.js';
import { Clamps } from '../objects/Clamps.js';
import { SafetyFence } from '../objects/SafetyFence.js';
import { FactoryProps } from '../objects/FactoryProps.js';
import { Sparks } from '../effects/Sparks.js';
import { Smoke } from '../effects/Smoke.js';
import { ScannerBeam } from '../effects/ScannerBeam.js';
import { Telemetry } from './Telemetry.js';
import { AudioEngine } from './AudioEngine.js';
import { CellStateMachine } from './StateMachine.js';
import { HMI } from '../ui/HMI.js';
import { Minimap } from '../ui/Minimap.js';
import { Hotspots } from '../ui/Hotspots.js';
import { clamp, degToRad, easeInOutCubic } from '../utils/math.js';

const CAMERA_LABELS = {
  overview: 'Overview',
  robot: 'Robot close-up',
  conveyor: 'Conveyor view',
  top: 'Top-down',
  tool: 'Weld tool close-up',
  cinematic: 'Cinematic orbit',
  free: 'Free orbit',
};

export class App {
  constructor(root) {
    this.root = root;
    this.root.classList.add('robot-cell-app');
    this.scene = createScene();
    this.telemetry = new Telemetry();
    this.audio = new AudioEngine();

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.domElement.className = 'webgl-canvas';
    this.root.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.08, 90);
    this.camera.position.set(11.4, 7.2, 8.7);
    this.camera.up.set(0, 1, 0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.target.set(0, 1.35, 1.65);
    this.controls.minDistance = 3.3;
    this.controls.maxDistance = 28;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minPolarAngle = 0.08;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.update();

    this.architecture = createFactory(this.renderer);
    this.scene.add(this.architecture);
    this.lights = createLights(this.scene);

    this.conveyor = new Conveyor();
    this.scene.add(this.conveyor.group);
    this.chassis = new CarChassis('CHS-A7-0001');
    this.scene.add(this.chassis.group);
    this.clamps = new Clamps();
    this.scene.add(this.clamps.group);
    this.safetyFence = new SafetyFence();
    this.scene.add(this.safetyFence.group);
    this.robot = new RobotArm();
    this.scene.add(this.robot.group);
    this.props = new FactoryProps(this.scene);

    this.sparks = new Sparks(this.scene);
    this.smoke = new Smoke(this.scene);
    this.scanner = new ScannerBeam(this.scene);

    this.stateMachine = new CellStateMachine(this, this.telemetry);
    this.hmi = new HMI(this, this.telemetry);
    this.minimap = new Minimap(this.hmi.minimapCanvas, this);
    this.hotspots = new Hotspots(this.hmi.hotspotLayer, this.camera, this.renderer);
    this.configureHotspots();

    this.cameraMode = 'overview';
    this.cameraTransition = null;
    this.cinematicAngle = Math.atan2(this.camera.position.z - 1.5, this.camera.position.x);
    this.elapsed = 0;
    this.lastTimestamp = null;
    this.running = false;
    this._toolPosition = new THREE.Vector3();
    this._cameraDesired = new THREE.Vector3();
    this._targetDesired = new THREE.Vector3();
    this._shakeOffset = new THREE.Vector3();
    this._cameraUp = new THREE.Vector3(0, 1, 0);
    this._toolCameraOffset = new THREE.Vector3();

    this.presets = {
      overview: {
        position: new THREE.Vector3(11.4, 7.2, 8.7),
        target: new THREE.Vector3(0, 1.35, 1.65),
        up: new THREE.Vector3(0, 1, 0),
      },
      robot: {
        position: new THREE.Vector3(9.5, 6.2, 4.2),
        target: new THREE.Vector3(0, 3.0, 3.62),
        up: new THREE.Vector3(0, 1, 0),
      },
      conveyor: {
        position: new THREE.Vector3(-10.7, 4.3, 6.6),
        target: new THREE.Vector3(0.2, 1.05, 0),
        up: new THREE.Vector3(0, 1, 0),
      },
      top: {
        position: new THREE.Vector3(0.001, 18.8, 1.2),
        target: new THREE.Vector3(0, 0, 1.2),
        up: new THREE.Vector3(0, 0, -1),
      },
    };
    this.mobilePresets = {
      overview: {
        position: new THREE.Vector3(17, 9.5, 8.8),
        target: new THREE.Vector3(0, 1.35, 1.55),
        up: new THREE.Vector3(0, 1, 0),
      },
      robot: {
        position: new THREE.Vector3(9.5, 6.2, 4.2),
        target: new THREE.Vector3(0, 3.0, 3.62),
        up: new THREE.Vector3(0, 1, 0),
      },
      conveyor: {
        position: new THREE.Vector3(-14.5, 6.2, 6.3),
        target: new THREE.Vector3(0, 1.05, 0),
        up: new THREE.Vector3(0, 1, 0),
      },
      top: {
        position: new THREE.Vector3(0.001, 27, 1.2),
        target: new THREE.Vector3(0, 0, 1.2),
        up: new THREE.Vector3(0, 0, -1),
      },
    };
    this.isMobileLayout = window.innerWidth <= 820;
    if (this.isMobileLayout) this.applyCameraPresetImmediate('overview');

    this.controls.addEventListener('start', () => {
      if (!this.cameraTransition && this.cameraMode !== 'free') {
        this.cameraMode = 'free';
        this.telemetry.set('camera', CAMERA_LABELS.free);
      }
    });
    window.addEventListener('resize', () => this.onResize());
    document.addEventListener('visibilitychange', () => {
      this.lastTimestamp = null;
    });

    this.telemetry.log('System initialized');
    this.telemetry.patch({ camera: CAMERA_LABELS.overview, toolMode: 'Weld gun' });
    this.updateTelemetry();
    this.onResize();
  }

  configureHotspots() {
    this.hotspots.add('Robot controller', this.props.controller, new THREE.Vector3(0, 1.5, -0.45), 'RCP-270');
    this.hotspots.add('Safety fence', this.safetyFence.fenceHotspot, new THREE.Vector3(0, 1.25, 0), 'Interlocked zone');
    this.hotspots.add('Conveyor drive', this.conveyor.drive, new THREE.Vector3(0, 0.85, 0), 'MTR-CV04');
    this.hotspots.add('Vision sensor', this.props.visionSensor, new THREE.Vector3(0.15, 2.48, -0.2), '3D alignment');
    this.hotspots.add('Weld tool', (target) => this.robot.getToolWorldPosition(target), new THREE.Vector3(0.08, 0.12, 0), 'TCP live');
    this.hotspots.add('Clamp bank', this.clamps.units[6].group, new THREE.Vector3(0, 1.05, 0), 'Fixture locked');
    this.hotspots.add('Emergency stop', this.props.eStop, new THREE.Vector3(0, 1.3, 0), 'Safety circuit');
    this.hotspots.add('Entry sensor', this.conveyor.entrySensor.group, new THREE.Vector3(0, 1.75, 0), 'PE-IN-01');
    this.hotspots.add('Exit sensor', this.conveyor.exitSensor.group, new THREE.Vector3(0, 1.75, 0), 'PE-OUT-02');
    this.hotspots.add('Car chassis', (target) => this.chassis.getCenterWorld(target), new THREE.Vector3(0, 0.4, 0), 'Unfinished body');
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.renderer.setAnimationLoop((timestamp) => this.animate(timestamp));
  }

  animate(timestamp) {
    if (this.lastTimestamp === null) this.lastTimestamp = timestamp;
    const rawDt = clamp((timestamp - this.lastTimestamp) / 1000, 0, 0.05);
    this.lastTimestamp = timestamp;
    this.elapsed += rawDt;
    const scaledDt = rawDt * this.stateMachine.speed;

    this.stateMachine.update(scaledDt);

    const motionEnabled = !this.stateMachine.eStopped
      && !this.stateMachine.interlocked
      && !this.stateMachine.userPaused
      && !this.stateMachine.manual;

    if (motionEnabled) {
      this.robot.update(scaledDt);
      this.conveyor.update(scaledDt);
      this.clamps.update(scaledDt);
      this.scanner.update(scaledDt);
      this.sparks.update(scaledDt);
      this.smoke.update(scaledDt);
    }

    this.safetyFence.update(rawDt, this.elapsed);
    this.props.update(rawDt);
    this.audio.setConveyorSpeed(motionEnabled ? this.conveyor.speed : 0);
    this.updateCamera(rawDt);
    this.controls.update();
    this.updateTelemetry();
    this.hmi.update(this.elapsed);
    this.minimap.update(this.elapsed);
    this.hotspots.update();

    if (this.sparks.activeWeld && motionEnabled) {
      const amount = 0.012 + Math.random() * 0.016;
      this._shakeOffset.set(
        (Math.random() - 0.5) * amount,
        (Math.random() - 0.5) * amount,
        (Math.random() - 0.5) * amount,
      );
      this.camera.position.add(this._shakeOffset);
      this.renderer.toneMappingExposure = 1.05 + Math.random() * 0.06;
      this.renderer.render(this.scene, this.camera);
      this.camera.position.sub(this._shakeOffset);
      this.renderer.toneMappingExposure = 1.04;
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  updateTelemetry() {
    const toolNames = { weld: 'Weld gun', scan: 'Vision scanner', gripper: 'Servo gripper' };
    this.telemetry.patch({
      joints: this.robot.getJointAnglesDegrees(),
      conveyorSpeed: this.stateMachine.simulationEnabled ? Math.abs(this.conveyor.speed) : 0,
      camera: CAMERA_LABELS[this.cameraMode] ?? this.cameraMode,
      toolMode: toolNames[this.robot.toolMode] ?? this.robot.toolMode,
      chassisId: this.chassis.serial,
    });
  }

  setManualJoint(index, degrees) {
    if (!this.stateMachine.manual || this.stateMachine.eStopped) return;
    this.robot.setManualJoint(index, degToRad(degrees));
    this.updateTelemetry();
  }

  getCameraPreset(mode) {
    const presets = this.isMobileLayout ? this.mobilePresets : this.presets;
    return presets[mode] ?? this.presets[mode];
  }

  applyCameraPresetImmediate(mode) {
    const preset = this.getCameraPreset(mode);
    if (!preset) return;
    this.camera.position.copy(preset.position);
    this.controls.target.copy(preset.target);
    this.camera.up.copy(preset.up);
    this.camera.lookAt(preset.target);
    this.controls.update();
  }

  setCameraMode(mode) {
    if (!CAMERA_LABELS[mode]) return;
    this.cameraMode = mode;
    this.telemetry.set('camera', CAMERA_LABELS[mode]);
    if (mode === 'cinematic') {
      const dx = this.camera.position.x;
      const dz = this.camera.position.z - 1.6;
      this.cinematicAngle = Math.atan2(dz, dx);
      this.cameraTransition = null;
      this.camera.up.set(0, 1, 0);
      return;
    }
    if (mode === 'tool') {
      this.cameraTransition = null;
      this.camera.up.set(0, 1, 0);
      return;
    }
    const preset = this.getCameraPreset(mode);
    if (!preset) return;
    this.cameraTransition = {
      elapsed: 0,
      duration: 1.05,
      startPosition: this.camera.position.clone(),
      endPosition: preset.position.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: preset.target.clone(),
      startUp: this.camera.up.clone(),
      endUp: preset.up.clone(),
    };
  }

  updateCamera(dt) {
    if (this.cameraTransition) {
      const transition = this.cameraTransition;
      transition.elapsed += dt;
      const t = easeInOutCubic(clamp(transition.elapsed / transition.duration, 0, 1));
      this.camera.position.lerpVectors(transition.startPosition, transition.endPosition, t);
      this.controls.target.lerpVectors(transition.startTarget, transition.endTarget, t);
      this.camera.up.lerpVectors(transition.startUp, transition.endUp, t).normalize();
      if (t >= 1) this.cameraTransition = null;
      return;
    }

    if (this.cameraMode === 'cinematic') {
      this.cinematicAngle += dt * 0.16;
      const radius = (this.isMobileLayout ? 17.2 : 13.2) + Math.sin(this.elapsed * 0.18) * 1.1;
      this._cameraDesired.set(
        Math.cos(this.cinematicAngle) * radius,
        6.6 + Math.sin(this.elapsed * 0.27) * 1.2,
        1.7 + Math.sin(this.cinematicAngle) * radius,
      );
      this._targetDesired.set(0, 1.45, 1.7);
      this.camera.position.lerp(this._cameraDesired, 1 - Math.exp(-dt * 2.2));
      this.controls.target.lerp(this._targetDesired, 1 - Math.exp(-dt * 2.2));
      this.camera.up.lerp(this._cameraUp, 1 - Math.exp(-dt * 4)).normalize();
    } else if (this.cameraMode === 'tool') {
      this.robot.getToolWorldPosition(this._toolPosition);
      this._toolCameraOffset.set(...(this.isMobileLayout ? [-4.2, 2.6, -4.5] : [-2.8, 1.7, -3.0]));
      this._cameraDesired.copy(this._toolPosition).add(this._toolCameraOffset);
      this._targetDesired.copy(this._toolPosition);
      this._targetDesired.y -= 0.05;
      this.camera.position.lerp(this._cameraDesired, 1 - Math.exp(-dt * 4.2));
      this.controls.target.lerp(this._targetDesired, 1 - Math.exp(-dt * 5));
      this.camera.up.lerp(this._cameraUp, 1 - Math.exp(-dt * 5)).normalize();
    }
  }

  resetCellVisuals(serial) {
    this.chassis.removePlacedPart(this.scene);
    this.props.resetPart();
    this.robot.reset();
    this.conveyor.reset();
    this.clamps.reset();
    this.safetyFence.reset();
    this.sparks.reset();
    this.smoke.reset();
    this.scanner.reset();
    this.chassis.reset({ x: -11.2, serial });
    this.audio.setConveyorSpeed(0);
    this.updateTelemetry();
  }

  onResize() {
    const width = this.root.clientWidth || window.innerWidth;
    const height = this.root.clientHeight || window.innerHeight;
    const nextMobileLayout = width <= 820;
    const layoutChanged = this.isMobileLayout !== undefined && this.isMobileLayout !== nextMobileLayout;
    this.isMobileLayout = nextMobileLayout;

    this.camera.aspect = width / Math.max(1, height);
    this.camera.fov = this.isMobileLayout ? 56 : 46;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.15 : 1.8));
    this.renderer.setSize(width, height, false);

    if (layoutChanged && ['overview', 'robot', 'conveyor', 'top'].includes(this.cameraMode)) {
      this.cameraTransition = null;
      this.applyCameraPresetImmediate(this.cameraMode);
    }
  }
}
