import * as THREE from 'three';
import { fract } from '../utils/math.js';

export class PulseLine {
  constructor(curve, color = '#6feaff', count = 3, size = 0.13) {
    this.group = new THREE.Group();
    this.curve = curve;
    this.speed = 0.18;
    this.pulses = [];
    const geometry = new THREE.OctahedronGeometry(size, 0);
    for (let index = 0; index < count; index += 1) {
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pulse = new THREE.Mesh(geometry, material);
      pulse.userData.phase = index / count;
      this.group.add(pulse);
      this.pulses.push(pulse);
    }
  }

  setColor(color) {
    this.pulses.forEach((pulse) => pulse.material.color.set(color));
  }

  update(delta, time, speedMultiplier = 1, intensity = 1) {
    this.pulses.forEach((pulse, index) => {
      const t = fract(pulse.userData.phase + time * this.speed * speedMultiplier);
      this.curve.getPointAt(t, pulse.position);
      const scale = 0.55 + Math.sin(time * 5 + index) * 0.18 + intensity * 0.45;
      pulse.scale.setScalar(scale);
      pulse.material.opacity = 0.25 + intensity * 0.7;
    });
  }
}
