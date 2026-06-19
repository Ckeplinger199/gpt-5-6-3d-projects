import * as THREE from 'three';
import { AudioEngine } from './AudioEngine.js';
import { CameraController } from './CameraController.js';
import { EventLog } from './EventLog.js';
import { ModeController, MODE_DEFINITIONS } from './ModeController.js';
import { StateMachine } from './StateMachine.js';
import { Telemetry } from './Telemetry.js';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createLatentWorld } from '../scene/createLatentWorld.js';
import { HMI } from '../ui/HMI.js';
import { Hotspots } from '../ui/Hotspots.js';
import { SystemMap } from '../ui/SystemMap.js';

const FRAME_INTERVAL_MS = 1000 / 30;

const SIMULATION_DEFAULTS = Object.freeze({
  detail: 0.66,
  flow: 0.72,
  labels: true,
  particles: true,
  hotspots: true,
  safety: true,
});

const ACTION_CAMERAS = Object.freeze({
  prompt: 'attention',
  tool: 'tools',
  verify: 'verification',
  memory: 'memory',
  prune: 'reasoning',
  creative: 'cinematic',
  eval: 'verification',
  flush: 'memory',
  output: 'output',
});

export class App {
  constructor(container) {
    this.container = container;
    this.disposed = false;
    this.contextLost = false;
    this.lastFrame = performance.now();
    this.lastWorldTelemetry = null;
    this.forceTelemetry = true;
    this.audioWarningShown = false;

    this.eventLog = new EventLog(90);
    this.eventLog.baseline();
    this.stateMachine = new StateMachine();
    this.modeController = new ModeController('inference');
    this.telemetry = new Telemetry();
    this.audio = new AudioEngine();

    const sceneBundle = createScene(container);
    this.scene = sceneBundle.scene;
    this.camera = sceneBundle.camera;
    this.renderer = sceneBundle.renderer;
    this.controls = sceneBundle.controls;
    this.lights = createLights(this.scene);
    this.cameraController = new CameraController(this.camera, this.controls, {
      onManual: () => {
        this.hmi?.setCameraMode('manual');
        this.forceTelemetry = true;
      },
    });

    this.world = createLatentWorld(this.scene, {
      onEvent: (message, level) => this.eventLog.add(message, level),
    });
    this.world.setMode(this.modeController.mode);
    this.world.setState(this.stateMachine.snapshot());
    this.world.setDetailDensity(SIMULATION_DEFAULTS.detail);
    this.world.setTokenFlow(SIMULATION_DEFAULTS.flow);

    this.hmi = new HMI({
      container,
      modeOptions: this.modeController.options(),
      cameraPresets: CameraController.presets(),
      callbacks: this.createCallbacks(),
      telemetry: this.telemetry,
      eventLog: this.eventLog,
    });
    this.systemMap = new SystemMap(this.hmi.mapCanvas);
    this.hotspots = new Hotspots(this.hmi.hotspotLayer, this.world.getHotspots(), {
      onFocus: (cameraMode) => this.setCameraMode(cameraMode),
    });

    this.hmi.setMode(this.modeController.mode);
    this.hmi.setState(this.stateMachine.snapshot());
    this.hmi.setCameraMode('overview');
    this.applyModeLighting(this.modeController.mode);

    this.stateMachine.subscribe((snapshot, previous, action) => this.onStateChange(snapshot, previous, action));
    this.modeController.subscribe((mode, previous, source) => this.onModeChange(mode, previous, source));

    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.renderer.domElement.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.contextLost = true;
      this.eventLog.add('WebGL context lost. Rendering suspended.', 'error');
      this.hmi.toast('WebGL context lost', 'error');
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.eventLog.add('WebGL context restored.', 'success');
      this.forceTelemetry = true;
    });

    this.updateTelemetry(true);
    this.renderer.setAnimationLoop(this.animate);
  }

  createCallbacks() {
    return {
      onStart: () => this.start(),
      onPause: () => this.togglePause(),
      onReset: () => this.reset(),
      onEStop: () => this.emergencyStop(),
      onMode: (modeId) => this.modeController.setMode(modeId, 'ui'),
      onSpeed: (speed) => this.stateMachine.setSpeed(speed),
      onDetail: (value) => {
        this.world.setDetailDensity(value);
        this.forceTelemetry = true;
      },
      onFlow: (value) => {
        this.world.setTokenFlow(value);
        this.forceTelemetry = true;
      },
      onCamera: (mode) => this.setCameraMode(mode),
      onToggleLabels: (visible) => this.hotspots?.setLabelsVisible(visible),
      onToggleParticles: (visible) => {
        this.world.setParticlesVisible(visible);
        this.forceTelemetry = true;
      },
      onToggleHotspots: (visible) => this.hotspots?.setVisible(visible),
      onToggleSafety: (visible) => {
        this.world.setSafetyVisible(visible);
        this.forceTelemetry = true;
      },
      onMute: async (muted) => {
        if (!muted) {
          const ready = await this.audio.ensureStarted();
          if (!ready) {
            this.audio.setMuted(true);
            this.hmi.setToggle('mute', true);
            this.notifyAudioUnavailable();
            return;
          }
        }
        this.audio.setMuted(muted);
      },
      onManual: (action) => this.handleManualAction(action),
    };
  }

  async start() {
    if (!this.audio.muted) {
      const ready = await this.audio.ensureStarted();
      if (!ready) this.notifyAudioUnavailable();
    }
    if (this.stateMachine.start()) this.audio.tone('pulse');
    else if (this.stateMachine.estopLatched) this.hmi.toast('Reset required before restart', 'error');
  }

  notifyAudioUnavailable() {
    if (this.audioWarningShown) return;
    this.audioWarningShown = true;
    this.eventLog.add('Audio engine unavailable; simulation continuing muted.', 'warning');
    this.hmi.toast('Audio unavailable — continuing muted', 'warning');
  }

  togglePause() {
    if (this.stateMachine.togglePause()) this.audio.tone(this.stateMachine.isPaused ? 'error' : 'pulse');
  }

  emergencyStop() {
    if (this.stateMachine.emergencyStop()) this.audio.tone('error');
  }

  reset() {
    this.stateMachine.reset();
    this.world.setEmergency(false);

    const resetMode = MODE_DEFINITIONS.inference;
    if (!this.modeController.setMode('inference', 'reset')) this.applyMode(resetMode, 'reset');

    this.world.setDetailDensity(SIMULATION_DEFAULTS.detail);
    this.world.setTokenFlow(SIMULATION_DEFAULTS.flow);
    this.world.setParticlesVisible(SIMULATION_DEFAULTS.particles);
    this.world.setSafetyVisible(SIMULATION_DEFAULTS.safety);
    this.world.reset();

    this.hotspots.setVisible(SIMULATION_DEFAULTS.hotspots);
    this.hotspots.setLabelsVisible(SIMULATION_DEFAULTS.labels);
    this.cameraController.reset();
    this.hmi.resetControls({ ...SIMULATION_DEFAULTS, speed: 1, mode: 'inference', camera: 'overview' });

    this.telemetry.reset(resetMode.label);
    this.lastWorldTelemetry = null;
    this.forceTelemetry = true;
    this.eventLog.reset();
    this.eventLog.add('Simulation reset to baseline state.', 'success');
    this.audio.tone('reset');
  }

  onStateChange(snapshot, previous, action) {
    this.world.setState(snapshot);
    this.hmi.setState(snapshot);
    this.cameraController.setFrozen(snapshot.isStopped);
    this.world.setEmergency(snapshot.isStopped);
    this.forceTelemetry = ['reset', 'start', 'resume', 'pause', 'estop'].includes(action);

    if (action === 'start' && previous !== 'paused') this.eventLog.add('Simulation started.', 'success');
    if (action === 'start' && previous === 'paused') this.eventLog.add('Simulation resumed.', 'success');
    if (action === 'pause') this.eventLog.add('Simulation paused; simulation clock frozen.', 'warning');
    if (action === 'resume') this.eventLog.add('Simulation resumed.', 'success');
    if (action === 'estop') this.eventLog.add('Emergency stop engaged. Reset interlock latched.', 'error');
  }

  onModeChange(mode, previous, source) {
    this.applyMode(mode, source);
    if (source !== 'reset') {
      this.eventLog.add(`Visualization mode changed: ${mode.label}.`, 'accent');
      this.hmi.toast(mode.label);
      if (source === 'ui') this.hmi.revealScene();
    }
  }

  applyMode(mode, source = 'system') {
    this.world.setMode(mode);
    this.hmi.setMode(mode);
    this.applyModeLighting(mode);
    if (source !== 'reset') this.setCameraMode(mode.camera);
    this.forceTelemetry = true;
  }

  applyModeLighting(mode) {
    this.lights.coreLight.color.set(mode.primary);
    this.lights.violetLight.color.set(mode.secondary);
    this.lights.memoryLight.color.set(mode.id === 'memory' ? mode.accent : '#67f3b6');
    this.lights.toolLight.color.set(mode.id === 'agent' ? mode.accent : '#68f5b0');
    this.lights.outputLight.color.set(mode.accent);
    this.lights.coreLight.intensity = 30 + mode.coreIntensity * 16;
    this.scene.fog.color.copy(new THREE.Color('#030711').lerp(new THREE.Color(mode.primary), 0.035));
  }

  setCameraMode(mode) {
    if (this.stateMachine.isStopped) {
      this.hmi.toast('Camera locked by E-stop', 'error');
      return false;
    }
    if (this.cameraController.setMode(mode)) {
      this.hmi.setCameraMode(mode);
      this.forceTelemetry = true;
      return true;
    }
    return false;
  }

  handleManualAction(action) {
    if (this.stateMachine.isStopped) {
      this.hmi.toast('E-stop is latched — reset first', 'error');
      return;
    }
    if (this.stateMachine.isPaused) this.stateMachine.resume();
    else if (!this.stateMachine.isRunning) this.stateMachine.start();

    const actions = {
      prompt: () => { this.world.injectPrompt(); this.audio.tone('pulse'); },
      tool: () => { this.world.triggerToolCall(); this.audio.tone('tool'); },
      verify: () => { this.world.triggerVerification(); this.audio.tone('verify'); },
      memory: () => { this.world.addMemoryShard(); this.audio.tone('pulse'); },
      prune: () => { this.world.pruneReasoningBranch(); this.audio.tone('error'); },
      creative: () => { this.world.boostCreativity(); this.audio.tone('creative'); },
      eval: () => { this.world.runEvalCase(); this.audio.tone('verify'); },
      flush: () => { this.world.flushContext(); this.audio.tone('error'); },
      output: () => { this.world.generateOutputWave(); this.audio.tone('pulse'); },
    };
    const handler = actions[action];
    if (!handler) return;

    handler();
    const cameraMode = ACTION_CAMERAS[action];
    if (cameraMode) this.setCameraMode(cameraMode);
    this.forceTelemetry = true;
  }

  updateTelemetry(force = false) {
    const snapshot = this.stateMachine.snapshot();
    if (snapshot.isRunning || force || !this.lastWorldTelemetry) {
      this.lastWorldTelemetry = this.world.collectTelemetry(this.cameraController.label);
    }
    const values = {
      ...this.lastWorldTelemetry,
      currentMode: this.modeController.mode.label,
      simulationState: snapshot.state.toUpperCase(),
      cameraMode: this.cameraController.label,
    };
    this.telemetry.update(values, force);
    return values;
  }

  animate(now) {
    if (this.disposed) return;
    if (now - this.lastFrame < FRAME_INTERVAL_MS) return;
    const realDelta = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    const simulationDelta = this.stateMachine.advance(realDelta);
    const snapshot = this.stateMachine.snapshot();

    if (simulationDelta > 0) {
      this.world.update(simulationDelta, snapshot.simulationTime, snapshot);
    }

    this.cameraController.update(realDelta, simulationDelta, snapshot.simulationTime);
    this.audio.update(this.world.subsystems.core.load, snapshot.isRunning);

    const telemetryValues = this.updateTelemetry(this.forceTelemetry);
    this.forceTelemetry = false;
    this.systemMap.update(telemetryValues, this.modeController.mode, snapshot.isRunning ? realDelta : 0);
    this.hotspots.update(this.camera, this.renderer);
    if (!this.contextLost) this.renderer.render(this.scene, this.camera);
  }

  handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    const pixelRatioCap = width <= 760 ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
    this.renderer.setSize(width, height);
    this.systemMap.resize();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this.handleResize);
    this.hotspots.destroy();
    this.systemMap.destroy();
    this.hmi.destroy();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
