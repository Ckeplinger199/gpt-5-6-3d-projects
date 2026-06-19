import * as THREE from 'three';
import { seededRandom } from '../utils/math.js';

export class Airflow {
  constructor(scene, { count = 520, width = 34, depth = 22, height = 8.1 } = {}) {
    this.count = count;
    this.width = width;
    this.depth = depth;
    this.height = height;
    this.time = 0;
    this.active = true;
    const random = seededRandom(1287);
    this.speeds = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * width;
      positions[i * 3 + 1] = random() * height + 0.2;
      positions[i * 3 + 2] = (random() - 0.5) * depth;
      this.speeds[i] = 0.4 + random() * 0.7;
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.material = new THREE.PointsMaterial({
      color: 0x86e8ff,
      size: 0.035,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.name = 'Laminar Airflow Visualization';
    scene.add(this.points);
  }

  setActive(active) {
    this.active = active;
    this.points.visible = active;
  }

  update(dt, boost = false) {
    if (!this.active || dt <= 0) return;
    this.time += dt;
    const positions = this.geometry.attributes.position.array;
    const multiplier = boost ? 2.25 : 1;
    for (let i = 0; i < this.count; i += 1) {
      const offset = i * 3;
      positions[offset + 1] -= this.speeds[i] * multiplier * dt;
      positions[offset] += Math.sin(this.time * 0.45 + i * 0.13) * dt * 0.018;
      if (positions[offset + 1] < 0.1) positions[offset + 1] = this.height;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = boost ? 0.48 : 0.28;
  }
}
