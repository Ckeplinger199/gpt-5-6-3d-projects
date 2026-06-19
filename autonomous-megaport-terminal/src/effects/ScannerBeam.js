import * as THREE from 'three';
import { clamp } from '../utils/math.js';

export class ScannerBeam {
  constructor(width = 4.6, height = 5.8, depth = 7.2) {
    this.group = new THREE.Group();
    this.active = false;
    this.progress = 0;
    this.opacity = 0;
    this.depth = depth;

    const material = new THREE.MeshBasicMaterial({
      color: 0x57dfff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.materials = [];

    for (let i = 0; i < 3; i += 1) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material.clone());
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = 2.8 + i * 0.03;
      plane.userData.offset = i / 3;
      this.group.add(plane);
      this.materials.push(plane.material);
    }
  }

  setActive(active) {
    this.active = active;
  }

  update(dt) {
    this.opacity += ((this.active ? 1 : 0) - this.opacity) * Math.min(1, dt * 7);
    if (this.active) this.progress = (this.progress + dt * 0.48) % 1;
    this.group.visible = this.opacity > 0.01;
    this.group.children.forEach((plane, index) => {
      const p = (this.progress + plane.userData.offset) % 1;
      plane.position.z = (p - 0.5) * this.depth;
      plane.material.opacity = clamp(this.opacity * (1 - Math.abs(p - 0.5) * 1.1) * (0.23 + index * 0.05), 0, 0.34);
      plane.scale.x = 0.9 + Math.sin(p * Math.PI) * 0.14;
    });
  }
}
