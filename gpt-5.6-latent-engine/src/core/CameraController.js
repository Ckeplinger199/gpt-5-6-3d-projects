import * as THREE from 'three';
import { damp } from '../utils/math.js';

const PRESETS = Object.freeze({
  overview: { label: 'Overview', position: [0, 23, 49], target: [0, 0, 0], fov: 48 },
  core: { label: 'Core Close-up', position: [2, 7, 15], target: [0, 0, 0], fov: 44 },
  attention: { label: 'Attention Rings', position: [-3, 16, 24], target: [0, 1, 0], fov: 48 },
  reasoning: { label: 'Reasoning Lattice', position: [32, 16, 25], target: [20, 1, 12], fov: 46 },
  memory: { label: 'Memory Vault', position: [-32, 15, 27], target: [-19, 0, 12], fov: 46 },
  tools: { label: 'Tool Dock', position: [34, 13, -28], target: [18, 0, -13], fov: 47 },
  verification: { label: 'Verification Chamber', position: [35, 12, 10], target: [21, 0, 1], fov: 45 },
  output: { label: 'Output Forge', position: [45, 10, 12], target: [29, 0, 0], fov: 44 },
  top: { label: 'Top-down System Map', position: [0, 67, 0.1], target: [0, 0, 0], fov: 52 },
  cinematic: { label: 'Cinematic Orbit', position: [0, 22, 48], target: [0, 0, 0], fov: 48 },
});

export class CameraController {
  constructor(camera, controls, { onManual = () => {} } = {}) {
    this.camera = camera;
    this.controls = controls;
    this.onManual = onManual;
    this.mode = 'overview';
    this.targetPosition = new THREE.Vector3(...PRESETS.overview.position);
    this.targetLookAt = new THREE.Vector3(...PRESETS.overview.target);
    this.targetFov = PRESETS.overview.fov;
    this.transitioning = false;
    this.cinematicAngle = 0;
    this.frozen = false;

    this.camera.position.copy(this.targetPosition);
    this.controls.target.copy(this.targetLookAt);
    this.controls.addEventListener('start', () => {
      if (this.frozen) return;
      const changed = this.mode !== 'manual';
      this.transitioning = false;
      this.mode = 'manual';
      if (changed) this.onManual();
    });
  }

  setMode(mode, immediate = false) {
    const preset = PRESETS[mode];
    if (!preset) return false;
    this.mode = mode;
    this.targetPosition.set(...preset.position);
    this.targetLookAt.set(...preset.target);
    this.targetFov = preset.fov;
    this.transitioning = mode !== 'cinematic';
    if (immediate) {
      this.camera.position.copy(this.targetPosition);
      this.controls.target.copy(this.targetLookAt);
      this.camera.fov = this.targetFov;
      this.camera.updateProjectionMatrix();
      this.transitioning = false;
    }
    return true;
  }

  focus(position, distance = 14) {
    const target = position.clone();
    const direction = this.camera.position.clone().sub(this.controls.target).normalize();
    this.targetLookAt.copy(target);
    this.targetPosition.copy(target).add(direction.multiplyScalar(distance)).add(new THREE.Vector3(0, distance * 0.22, 0));
    this.targetFov = 45;
    this.mode = 'manual';
    this.transitioning = true;
  }

  reset() {
    this.cinematicAngle = 0;
    this.setFrozen(false);
    this.setMode('overview', true);
  }

  setFrozen(frozen) {
    this.frozen = Boolean(frozen);
    this.controls.enabled = !this.frozen;
  }

  update(realDelta, simulationDelta, simulationTime) {
    if (this.frozen) return;

    if (this.mode === 'cinematic') {
      if (simulationDelta > 0) this.cinematicAngle += simulationDelta * 0.08;
      const radius = 46 + Math.sin(simulationTime * 0.17) * 4;
      const height = 18 + Math.sin(simulationTime * 0.23) * 7;
      this.targetPosition.set(
        Math.cos(this.cinematicAngle) * radius,
        height,
        Math.sin(this.cinematicAngle) * radius,
      );
      this.targetLookAt.set(
        Math.sin(simulationTime * 0.09) * 5,
        Math.sin(simulationTime * 0.15) * 2,
        Math.cos(simulationTime * 0.1) * 4,
      );
      this.targetFov = 48 + Math.sin(simulationTime * 0.11) * 2;
      this.transitioning = true;
    }

    if (this.transitioning) {
      const smoothing = this.mode === 'cinematic' ? 1.25 : 3.6;
      this.camera.position.x = damp(this.camera.position.x, this.targetPosition.x, smoothing, realDelta);
      this.camera.position.y = damp(this.camera.position.y, this.targetPosition.y, smoothing, realDelta);
      this.camera.position.z = damp(this.camera.position.z, this.targetPosition.z, smoothing, realDelta);
      this.controls.target.x = damp(this.controls.target.x, this.targetLookAt.x, smoothing, realDelta);
      this.controls.target.y = damp(this.controls.target.y, this.targetLookAt.y, smoothing, realDelta);
      this.controls.target.z = damp(this.controls.target.z, this.targetLookAt.z, smoothing, realDelta);
      this.camera.fov = damp(this.camera.fov, this.targetFov, smoothing, realDelta);
      this.camera.updateProjectionMatrix();

      if (this.mode !== 'cinematic' && this.camera.position.distanceTo(this.targetPosition) < 0.03) {
        this.transitioning = false;
      }
    }

    this.controls.update();
  }

  get label() {
    return PRESETS[this.mode]?.label || 'Manual Orbit';
  }

  static presets() {
    return PRESETS;
  }
}
