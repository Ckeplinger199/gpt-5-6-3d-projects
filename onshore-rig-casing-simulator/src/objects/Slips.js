import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class Slips {
  constructor({ y = 9.42 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Casing slips';
    this.group.position.y = y;
    this.closed = 1;
    this.targetClosed = 1;
    this.wedges = [];

    const bowl = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.2, 10, 32),
      material('darkSteel'),
    );
    bowl.rotation.x = Math.PI / 2;
    this.group.add(bowl);

    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      const wedge = new THREE.Group();
      const body = box([0.42, 0.72, 0.42], material('orange'));
      body.rotation.z = -0.12;
      wedge.add(body);
      for (let toothIndex = 0; toothIndex < 4; toothIndex += 1) {
        const tooth = box([0.08, 0.1, 0.46], material('darkSteel'));
        tooth.position.set(-0.22, -0.22 + toothIndex * 0.15, 0);
        wedge.add(tooth);
      }
      wedge.rotation.y = -angle;
      wedge.userData.angle = angle;
      this.wedges.push(wedge);
      this.group.add(wedge);
    }
    this.#updateWedges();
  }

  setClosed(value, immediate = true) {
    this.targetClosed = value ? 1 : 0;
    if (immediate) this.closed = this.targetClosed;
    this.#updateWedges();
  }

  #updateWedges() {
    for (const wedge of this.wedges) {
      const radius = THREE.MathUtils.lerp(1.26, 0.72, this.closed);
      const angle = wedge.userData.angle;
      wedge.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      wedge.rotation.x = (1 - this.closed) * 0.22;
    }
  }

  update(dt) {
    this.closed = damp(this.closed, this.targetClosed, 9, dt);
    this.#updateWedges();
  }

  reset() {
    this.setClosed(true);
  }
}
