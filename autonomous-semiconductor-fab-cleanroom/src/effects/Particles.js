import * as THREE from 'three';
import { seededRandom } from '../utils/math.js';

export class ContaminationParticles {
  constructor(scene, { count = 240, center = new THREE.Vector3(6.5, 2.2, 3.2), radius = 4.2 } = {}) {
    this.count = count;
    this.center = center.clone();
    this.radius = radius;
    this.time = 0;
    const random = seededRandom(8675309);
    this.random = random;
    const positions = new Float32Array(count * 3);
    this.phase = new Float32Array(count);
    this.speed = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * radius;
      positions[i * 3] = center.x + Math.cos(angle) * distance;
      positions[i * 3 + 1] = 0.25 + random() * 5.2;
      positions[i * 3 + 2] = center.z + Math.sin(angle) * distance;
      this.phase[i] = random() * Math.PI * 2;
      this.speed[i] = 0.25 + random() * 0.7;
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.material = new THREE.PointsMaterial({
      color: 0xff6b4a,
      size: 0.075,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.name = 'Contamination Particles';
    this.points.visible = false;
    scene.add(this.points);

    this.zone = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.06, 64, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff3f46,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.zone.position.set(center.x, 0.08, center.z);
    this.zone.visible = false;
    scene.add(this.zone);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.96, radius, 64),
      new THREE.MeshBasicMaterial({ color: 0xff4c4c, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.set(center.x, 0.12, center.z);
    this.ring.visible = false;
    scene.add(this.ring);
  }

  setActive(active) {
    this.points.visible = active;
    this.zone.visible = active;
    this.ring.visible = active;
  }

  update(dt) {
    if (!this.points.visible || dt <= 0) return;
    this.time += dt;
    const positions = this.geometry.attributes.position.array;
    for (let i = 0; i < this.count; i += 1) {
      const offset = i * 3;
      const angle = this.time * this.speed[i] + this.phase[i];
      positions[offset] += Math.sin(angle * 1.7) * dt * 0.08;
      positions[offset + 1] += Math.sin(angle * 2.1) * dt * 0.06;
      positions[offset + 2] += Math.cos(angle * 1.4) * dt * 0.08;
      if (positions[offset + 1] > 5.8) positions[offset + 1] = 0.2;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.zone.material.opacity = 0.13 + Math.sin(this.time * 3.4) * 0.05;
    this.ring.material.opacity = 0.58 + Math.sin(this.time * 4.2) * 0.2;
    this.ring.rotation.z += dt * 0.08;
  }
}
