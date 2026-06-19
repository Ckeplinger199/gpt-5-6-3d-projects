import * as THREE from 'three';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createRigSite } from '../scene/createRigSite.js';
import { CrewController } from './CrewController.js';
import { RigController } from './RigController.js';
import { Telemetry } from './Telemetry.js';
import { EventLog } from './EventLog.js';
import { HMI } from '../ui/HMI.js';
import { Minimap } from '../ui/Minimap.js';
import { Hotspots } from '../ui/Hotspots.js';
import { RigAudio } from '../audio/RigAudio.js';
import { easeInOutCubic } from '../utils/math.js';

const CAMERA_PRESETS = {
  Overview: {
    position: [62, 42, 64],
    target: [0, 18, 0],
  },
  'Rig Floor': {
    position: [21, 16.5, 23],
    target: [0, 10.5, 0],
  },
  'Catwalk / Racks': {
    position: [45, 15, 23],
    target: [21, 5.5, 0],
  },
  'Traveling Block': {
    position: [17, 43, 20],
    target: [0, 38, 0],
  },
  'Power Tongs': {
    position: [4.5, 18.5, 7],
    target: [0, 10.25, 0],
  },
  'Driller Cabin': {
    position: [-16, 15, -14],
    target: [-7.3, 10.5, -5],
  },
  'Wellbore Cutaway': {
    position: [-52, 21, -51],
    target: [-29, 10.8, -20],
  },
  'Top-Down Pad': {
    position: [0.01, 96, 0.01],
    target: [0, 0, 0],
  },
  'Cinematic Orbit': {
    position: [72, 34, 48],
    target: [0, 16, 0],
    autoRotate: true,
  },
};

export class App {
  constructor(root) {
    this.root = root;
    this.activeCamera = 'Overview';
    this.cameraTransition = null;
    this.telemetryTimer = 0;
    this.runningFrame = 0;
    this.isProgrammaticCamera = false;
    this.lastFrameTime = null;
  }

  init() {
    const { scene, camera, renderer, controls } = createScene(this.root);
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.controls = controls;
    this.lights = createLights(scene);
    this.site = createRigSite(scene, { targetDepth: 840 });
    this.eventLog = new EventLog();
    this.crew = new CrewController(this.site.workers);
    this.rig = new RigController({
      site: this.site,
      crew: this.crew,
      eventLog: this.eventLog,
      targetDepth: 840,
    });
    this.telemetry = new Telemetry();
    this.audio = new RigAudio();

    this.hmi = new HMI(this.root, {
      onStart: () => this.rig.start(),
      onPause: () => this.rig.togglePause(),
      onReset: () => {
        this.rig.reset();
        this.setCamera('Overview');
      },
      onEstop: () => this.rig.emergencyStop(),
      onMode: () => {
        const mode = this.rig.mode === 'auto' ? 'manual' : 'auto';
        this.rig.setMode(mode);
      },
      onSpeed: (value) => this.rig.setSpeed(value),
      onScenario: (scenario) => this.rig.setScenario(scenario),
      onCamera: (name) => this.setCamera(name),
      onManual: (command) => this.#manualCommand(command),
      onAudio: async () => {
        try {
          const muted = await this.audio.toggle();
          this.hmi.setAudioMuted(muted);
          this.eventLog.add(muted ? 'Synthesized rig audio muted.' : 'Synthesized rig audio enabled.');
        } catch (error) {
          this.eventLog.add(`Audio unavailable: ${error.message}`, 'warning');
        }
      },
    });

    this.minimap = new Minimap(this.hmi.getMinimapCanvas(), this.site);
    this.hotspots = new Hotspots({
      layer: this.hmi.getHotspotLayer(),
      camera: this.camera,
      renderer: this.renderer,
      site: this.site,
    });

    this.rig.initialize();
    this.#resize();
    this.setCamera('Overview', true);

    window.addEventListener('resize', () => this.#resize());
    this.controls.addEventListener('start', () => {
      if (this.isProgrammaticCamera) return;
      this.controls.autoRotate = false;
      this.activeCamera = 'Free Orbit';
    });

    this.runningFrame = requestAnimationFrame(this.#frame);
  }

  #manualCommand(command) {
    const actions = {
      select: () => this.rig.manualSelectNextJoint(),
      stage: () => this.rig.manualStageJoint(),
      'block-up': () => this.rig.manualMoveBlock(1),
      'block-down': () => this.rig.manualMoveBlock(-1),
      slips: () => this.rig.manualToggleSlips(),
      elevator: () => this.rig.manualToggleElevator(),
      'tong-swing': () => this.rig.manualToggleTongsSwing(),
      'tong-clamp': () => this.rig.manualToggleTongsClamp(),
      makeup: () => this.rig.manualApplyMakeup(),
      circulation: () => this.rig.toggleCirculation(),
      safe: () => this.rig.routeCrewSafe(),
    };
    actions[command]?.();
  }

  #resolveCameraPreset(preset) {
    const target = new THREE.Vector3(...preset.target);
    const position = new THREE.Vector3(...preset.position);
    const aspect = Math.max(0.1, this.camera.aspect || (window.innerWidth / Math.max(1, window.innerHeight)));

    if (aspect < 0.86) {
      const portraitScale = Math.min(1.75, 0.86 / aspect);
      const offset = position.clone().sub(target).multiplyScalar(portraitScale);
      if (offset.length() > 168) offset.setLength(168);
      position.copy(target).add(offset);
    }

    return { position, target };
  }

  setCamera(name, immediate = false) {
    const preset = CAMERA_PRESETS[name];
    if (!preset) return;
    this.activeCamera = name;
    this.controls.autoRotate = false;
    this.isProgrammaticCamera = true;
    const resolved = this.#resolveCameraPreset(preset);

    if (immediate) {
      this.camera.position.copy(resolved.position);
      this.controls.target.copy(resolved.target);
      this.controls.autoRotate = Boolean(preset.autoRotate);
      this.controls.autoRotateSpeed = 0.55;
      this.controls.update();
      this.isProgrammaticCamera = false;
      return;
    }

    this.cameraTransition = {
      elapsed: 0,
      duration: 1.35,
      startPosition: this.camera.position.clone(),
      endPosition: resolved.position,
      startTarget: this.controls.target.clone(),
      endTarget: resolved.target,
      autoRotate: Boolean(preset.autoRotate),
    };
  }

  #updateCamera(dt) {
    if (!this.cameraTransition) return;
    const transition = this.cameraTransition;
    transition.elapsed += dt;
    const raw = Math.min(1, transition.elapsed / transition.duration);
    const t = easeInOutCubic(raw);
    this.camera.position.lerpVectors(transition.startPosition, transition.endPosition, t);
    this.controls.target.lerpVectors(transition.startTarget, transition.endTarget, t);
    if (raw >= 1) {
      this.controls.autoRotate = transition.autoRotate;
      this.controls.autoRotateSpeed = 0.55;
      this.cameraTransition = null;
      this.isProgrammaticCamera = false;
    }
  }

  #resize() {
    const width = this.root.clientWidth || window.innerWidth;
    const height = this.root.clientHeight || window.innerHeight;
    this.camera.aspect = Math.max(0.1, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));

    if (!this.cameraTransition && CAMERA_PRESETS[this.activeCamera]) {
      this.setCamera(this.activeCamera, true);
    }
  }

  #frame = (timestamp) => {
    const now = Number.isFinite(timestamp) ? timestamp : performance.now();
    if (this.lastFrameTime === null) this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.rig.update(dt);
    const snapshot = this.telemetry.capture(this.rig, this.activeCamera);

    this.lights.setNight(snapshot.isNight);
    this.lights.update(dt, this.scene, this.renderer);
    this.#updateCamera(dt);
    this.controls.update(dt);
    this.site.root.updateMatrixWorld(true);
    this.minimap.draw(snapshot);
    this.hotspots.update(snapshot);
    this.audio.update(snapshot);

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.1) {
      this.telemetryTimer = 0;
      this.hmi.update(snapshot, this.eventLog.entries);
    }

    this.renderer.render(this.scene, this.camera);
    this.runningFrame = requestAnimationFrame(this.#frame);
  };
}
