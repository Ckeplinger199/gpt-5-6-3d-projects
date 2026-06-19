import * as THREE from 'three';
import { mulberry32, randomPointInSphere } from '../utils/math.js';

export class ParticleField {
  constructor({ count = 2400, radius = 90, color = '#69dfff', seed = 9102 } = {}) {
    this.maxCount = count;
    this.visibleCount = Math.floor(count * 0.66);
    this.group = new THREE.Group();
    this.group.name = 'Ambient Particle Field';

    const random = mulberry32(seed);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const base = new THREE.Color(color);
    const accent = new THREE.Color('#9c79ff');

    for (let index = 0; index < count; index += 1) {
      const point = randomPointInSphere(random, radius);
      if (point.length() < 18) point.normalize().multiplyScalar(18 + random() * 12);
      positions[index * 3] = point.x;
      positions[index * 3 + 1] = point.y * 0.62;
      positions[index * 3 + 2] = point.z;
      const mixed = base.clone().lerp(accent, random() * 0.7).multiplyScalar(0.45 + random() * 0.65);
      colors[index * 3] = mixed.r;
      colors[index * 3 + 1] = mixed.g;
      colors[index * 3 + 2] = mixed.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setDrawRange(0, this.visibleCount);

    const material = new THREE.PointsMaterial({
      size: 0.085,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    this.group.add(this.points);
  }

  setDensity(value) {
    const density = Math.max(0.1, Math.min(1, value));
    this.visibleCount = Math.floor(this.maxCount * density);
    this.points.geometry.setDrawRange(0, this.visibleCount);
    this.points.material.size = 0.055 + density * 0.05;
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  update(delta, time) {
    if (delta <= 0) return;
    this.group.rotation.y += delta * 0.004;
    this.group.rotation.x = Math.sin(time * 0.025) * 0.025;
    this.points.material.opacity = 0.5 + Math.sin(time * 0.21) * 0.08;
  }
}
