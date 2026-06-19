import * as THREE from 'three';

export class TireDust {
  constructor(scene, maxParticles = 220) {
    this.maxParticles = maxParticles;
    this.cursor = 0;
    this.life = new Float32Array(maxParticles);
    this.velocity = Array.from({ length: maxParticles }, () => new THREE.Vector3());
    this.positions = new Float32Array(maxParticles * 3);
    this.positions.fill(-999);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.material = new THREE.PointsMaterial({
      color: 0xb5a48b,
      size: 0.34,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  emit(position, intensity = 1) {
    const count = Math.max(1, Math.round(intensity * 2));
    for (let n = 0; n < count; n += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.maxParticles;
      this.positions[i * 3] = position.x + (Math.random() - 0.5) * 1.6;
      this.positions[i * 3 + 1] = 0.16 + Math.random() * 0.2;
      this.positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 1.6;
      this.velocity[i].set((Math.random() - 0.5) * 0.35, 0.15 + Math.random() * 0.25, (Math.random() - 0.5) * 0.35);
      this.life[i] = 0.8 + Math.random() * 0.8;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  update(dt) {
    let changed = false;
    for (let i = 0; i < this.maxParticles; i += 1) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        this.positions[i * 3 + 1] = -999;
      } else {
        this.positions[i * 3] += this.velocity[i].x * dt;
        this.positions[i * 3 + 1] += this.velocity[i].y * dt;
        this.positions[i * 3 + 2] += this.velocity[i].z * dt;
        this.velocity[i].y -= 0.12 * dt;
      }
      changed = true;
    }
    if (changed) this.geometry.attributes.position.needsUpdate = true;
  }
}
