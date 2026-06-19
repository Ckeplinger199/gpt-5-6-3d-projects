import * as THREE from 'three';

export class Dust {
  constructor({ count = 260, radius = 48 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Dust and wind particles';
    this.radius = radius;
    this.count = count;
    this.velocities = new Float32Array(count * 3);
    this.positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      this.#resetParticle(i, true);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xb8a38a,
      size: 0.16,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(geometry, material);
    this.group.add(this.points);
  }

  #resetParticle(index, randomizeX = false) {
    const i = index * 3;
    this.positions[i] = randomizeX ? (Math.random() - 0.5) * this.radius * 2 : -this.radius;
    this.positions[i + 1] = 0.15 + Math.random() * 6.0;
    this.positions[i + 2] = (Math.random() - 0.5) * this.radius * 1.6;
    this.velocities[i] = 0.7 + Math.random() * 1.3;
    this.velocities[i + 1] = (Math.random() - 0.5) * 0.08;
    this.velocities[i + 2] = (Math.random() - 0.5) * 0.18;
  }

  update(dt, windSpeed = 8, windDirection = 0.25) {
    const windScale = 0.18 + windSpeed / 18;
    const dx = Math.cos(windDirection) * windScale;
    const dz = Math.sin(windDirection) * windScale;
    for (let index = 0; index < this.count; index += 1) {
      const i = index * 3;
      this.positions[i] += (this.velocities[i] * dx) * dt;
      this.positions[i + 1] += this.velocities[i + 1] * dt;
      this.positions[i + 2] += (this.velocities[i + 2] + dz) * dt;
      if (
        this.positions[i] > this.radius
        || this.positions[i] < -this.radius
        || Math.abs(this.positions[i + 2]) > this.radius
        || this.positions[i + 1] < 0
        || this.positions[i + 1] > 7
      ) this.#resetParticle(index, false);
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.material.opacity = Math.min(0.58, 0.16 + windSpeed / 90);
  }
}
