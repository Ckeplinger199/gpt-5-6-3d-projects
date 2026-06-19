import * as THREE from 'three';
import { fract, pulse } from '../utils/math.js';
import { createTube } from '../objects/primitives.js';

export class SignalBeam {
  constructor(points, color = '#6feaff', options = {}) {
    this.group = new THREE.Group();
    this.curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.35);
    this.tube = createTube(this.curve, options.radius ?? 0.035, color, options.opacity ?? 0.24, options.segments ?? 80);
    this.group.add(this.tube);

    this.pulses = [];
    const pulseCount = options.pulseCount ?? 5;
    const geometry = new THREE.SphereGeometry(options.pulseSize ?? 0.11, 8, 6);
    for (let index = 0; index < pulseCount; index += 1) {
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData.phase = index / pulseCount;
      this.group.add(mesh);
      this.pulses.push(mesh);
    }
    this.speed = options.speed ?? 0.16;
    this.intensity = 1;
    this.enabled = true;
  }

  setColor(color) {
    this.tube.material.color.set(color);
    this.tube.material.emissive?.set(color);
    this.pulses.forEach((mesh) => mesh.material.color.set(color));
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    this.group.visible = this.enabled;
  }

  update(delta, time, multiplier = 1) {
    if (!this.enabled) return;
    this.tube.material.opacity = 0.12 + this.intensity * 0.2 + pulse(time, 1.7) * 0.04;
    this.pulses.forEach((mesh, index) => {
      const t = fract(mesh.userData.phase + time * this.speed * multiplier);
      this.curve.getPointAt(t, mesh.position);
      const scale = 0.72 + pulse(time, 4.5, index) * 0.9 * this.intensity;
      mesh.scale.setScalar(scale);
      mesh.material.opacity = 0.35 + this.intensity * 0.55;
    });
  }
}
