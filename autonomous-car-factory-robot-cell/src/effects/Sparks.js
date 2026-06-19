import * as THREE from 'three';
import { createRoundTexture } from '../utils/animation.js';

export class Sparks {
  constructor(scene, maxParticles = 420) {
    this.maxParticles = maxParticles;
    this.cursor = 0;
    this.activeWeld = false;
    this.weldPosition = new THREE.Vector3();
    this.elapsed = 0;

    this.positions = new Float32Array(maxParticles * 3);
    this.colors = new Float32Array(maxParticles * 3);
    this.velocities = Array.from({ length: maxParticles }, () => new THREE.Vector3());
    this.life = new Float32Array(maxParticles);
    this.maxLife = new Float32Array(maxParticles);

    for (let i = 0; i < maxParticles; i += 1) {
      this.positions[i * 3 + 1] = -1000;
      this.colors[i * 3] = 1;
      this.colors[i * 3 + 1] = 0.45;
      this.colors[i * 3 + 2] = 0.08;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.075,
      map: createRoundTexture({ core: '#ffffff', edge: 'rgba(255,120,0,0)' }),
      transparent: true,
      opacity: 1,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(geometry, material);
    this.points.frustumCulled = false;
    scene.add(this.points);

    this.glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffaa32,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.glow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), this.glowMaterial);
    this.glow.visible = false;
    scene.add(this.glow);

    this.light = new THREE.PointLight(0xff9a32, 0, 4.8, 2);
    scene.add(this.light);
  }

  beginWeld(position) {
    this.activeWeld = true;
    this.elapsed = 0;
    this.weldPosition.copy(position);
    this.glow.position.copy(position);
    this.light.position.copy(position);
    this.glow.visible = true;
    this.burst(position, 58);
  }

  endWeld() {
    this.activeWeld = false;
    this.glow.visible = false;
    this.glowMaterial.opacity = 0;
    this.light.intensity = 0;
  }

  burst(position, count = 40) {
    for (let n = 0; n < count; n += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.maxParticles;
      const spread = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5.8;
      const horizontal = 0.4 + Math.random() * 0.8;
      this.positions[i * 3] = position.x + (Math.random() - 0.5) * 0.06;
      this.positions[i * 3 + 1] = position.y + (Math.random() - 0.5) * 0.06;
      this.positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 0.06;
      this.velocities[i].set(
        Math.cos(spread) * speed * horizontal,
        (Math.random() - 0.15) * speed,
        Math.sin(spread) * speed * horizontal,
      );
      this.life[i] = 0.35 + Math.random() * 0.75;
      this.maxLife[i] = this.life[i];
      const hot = Math.random();
      this.colors[i * 3] = 1;
      this.colors[i * 3 + 1] = 0.25 + hot * 0.7;
      this.colors[i * 3 + 2] = 0.02 + hot * 0.18;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }

  update(dt) {
    this.elapsed += dt;
    if (this.activeWeld) {
      if (Math.random() < dt * 28) this.burst(this.weldPosition, 8 + Math.floor(Math.random() * 10));
      const flicker = 0.55 + Math.random() * 0.65 + Math.max(0, Math.sin(this.elapsed * 48)) * 0.3;
      this.glowMaterial.opacity = Math.min(1, flicker);
      this.glow.scale.setScalar(0.7 + flicker * 0.8);
      this.light.intensity = 26 + flicker * 42;
    }

    for (let i = 0; i < this.maxParticles; i += 1) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const velocity = this.velocities[i];
      velocity.y -= 8.8 * dt;
      velocity.multiplyScalar(Math.max(0, 1 - dt * 0.32));
      this.positions[i * 3] += velocity.x * dt;
      this.positions[i * 3 + 1] += velocity.y * dt;
      this.positions[i * 3 + 2] += velocity.z * dt;
      const ratio = Math.max(0, this.life[i] / this.maxLife[i]);
      this.colors[i * 3 + 1] = 0.18 + ratio * 0.75;
      this.colors[i * 3 + 2] = ratio * 0.14;
      if (this.life[i] <= 0) this.positions[i * 3 + 1] = -1000;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }

  reset() {
    this.endWeld();
    this.life.fill(0);
    for (let i = 0; i < this.maxParticles; i += 1) this.positions[i * 3 + 1] = -1000;
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
