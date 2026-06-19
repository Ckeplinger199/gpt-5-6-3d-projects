import * as THREE from 'three';
import { clamp, easeInOutCubic } from './math.js';

const _midpoint = new THREE.Vector3();
const _direction = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export function orientCylinderBetween(mesh, start, end) {
  _midpoint.copy(start).add(end).multiplyScalar(0.5);
  _direction.copy(end).sub(start);
  const length = _direction.length();
  mesh.position.copy(_midpoint);
  mesh.scale.set(1, length, 1);
  mesh.quaternion.setFromUnitVectors(_up, _direction.normalize());
  return length;
}

export function makeBeamBetween(start, end, radius, material, radialSegments = 10) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 1, radialSegments),
    material,
  );
  orientCylinderBetween(mesh, start, end);
  return mesh;
}

export class TimedTransition {
  constructor() {
    this.active = false;
    this.elapsed = 0;
    this.duration = 1;
    this.onUpdate = null;
    this.onComplete = null;
  }

  start(duration, onUpdate, onComplete = null) {
    this.active = true;
    this.elapsed = 0;
    this.duration = Math.max(0.001, duration);
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    onUpdate?.(0);
  }

  cancel() {
    this.active = false;
  }

  update(dt) {
    if (!this.active) return false;
    this.elapsed += dt;
    const t = clamp(this.elapsed / this.duration, 0, 1);
    this.onUpdate?.(easeInOutCubic(t));
    if (t >= 1) {
      this.active = false;
      this.onComplete?.();
    }
    return true;
  }
}

export function createRoundTexture({ core = '#ffffff', edge = 'rgba(255,255,255,0)' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, core);
  gradient.addColorStop(0.25, core);
  gradient.addColorStop(1, edge);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
