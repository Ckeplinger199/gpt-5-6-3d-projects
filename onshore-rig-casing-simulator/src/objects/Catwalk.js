import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, makeTextSprite } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class Catwalk {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Catwalk and V-door';
    this.progress = 0;
    this.targetProgress = 0;
    this.status = 'LOADED';
    this.rollers = [];

    const start = new THREE.Vector3(30, 2.3, 0);
    const end = new THREE.Vector3(8.5, 8.1, 0);
    const center = start.clone().add(end).multiplyScalar(0.5);
    const length = start.distanceTo(end);
    const angle = Math.atan2(end.y - start.y, end.x - start.x);

    this.deck = box([length, 0.5, 4.2], material('darkSteel'));
    this.deck.position.copy(center);
    this.deck.rotation.z = angle;
    this.group.add(this.deck);

    const skidLeft = beamBetween([8.3, 8.43, -1.6], [30.2, 2.63, -1.6], 0.15, material('galvanized'));
    const skidRight = beamBetween([8.3, 8.43, 1.6], [30.2, 2.63, 1.6], 0.15, material('galvanized'));
    this.group.add(skidLeft, skidRight);

    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const roller = cylinder(0.22, 3.5, material('galvanized'), 16);
      roller.rotation.x = Math.PI / 2;
      roller.position.lerpVectors(start, end, t);
      roller.position.y += 0.48;
      this.rollers.push(roller);
      this.group.add(roller);
    }

    for (const x of [10.5, 15, 19.5, 24, 28.5]) {
      const t = (30 - x) / (30 - 8.5);
      const y = 2.3 + (8.1 - 2.3) * t;
      this.group.add(beamBetween([x, 0.2, -1.75], [x, y - 0.1, -1.75], 0.19, material('steel')));
      this.group.add(beamBetween([x, 0.2, 1.75], [x, y - 0.1, 1.75], 0.19, material('steel')));
    }

    addRail(this.group, [9.2, 8.35, -2.15], [29.8, 2.8, -2.15], 0.95, material('yellow'));
    addRail(this.group, [9.2, 8.35, 2.15], [29.8, 2.8, 2.15], 0.95, material('yellow'));

    this.carriage = new THREE.Group();
    const carriageBase = box([2.8, 0.35, 3.25], material('orange'));
    const cradleA = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 24, Math.PI), material('orange'));
    cradleA.rotation.x = Math.PI / 2;
    cradleA.rotation.z = Math.PI;
    cradleA.position.set(-0.78, 0.42, 0);
    const cradleB = cradleA.clone();
    cradleB.position.x = 0.78;
    this.carriage.add(carriageBase, cradleA, cradleB);
    this.group.add(this.carriage);

    this.start = start;
    this.end = end;
    this.setProgress(0);

    const sign = makeTextSprite('HYDRAULIC CATWALK', {
      scale: [4.2, 0.8, 1],
      border: '#e86e25',
    });
    sign.position.set(21, 5.7, 2.8);
    this.group.add(sign);
  }

  setProgress(value, immediate = true) {
    this.targetProgress = Math.min(1, Math.max(0, value));
    if (immediate) this.progress = this.targetProgress;
    this.#updateCarriage();
  }

  #updateCarriage() {
    this.carriage.position.lerpVectors(this.start, this.end, this.progress);
    this.carriage.position.y += 0.68;
    this.carriage.rotation.z = Math.atan2(this.end.y - this.start.y, this.end.x - this.start.x);
  }

  update(dt, running = true) {
    this.progress = damp(this.progress, this.targetProgress, 5.5, dt);
    this.#updateCarriage();
    if (running) {
      const direction = this.targetProgress >= this.progress ? 1 : -1;
      for (const roller of this.rollers) roller.rotation.z += dt * 3.5 * direction;
    }
  }

  reset() {
    this.status = 'LOADED';
    this.setProgress(0);
  }
}
