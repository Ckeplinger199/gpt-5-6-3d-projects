import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, addBoltRing, makeTextSprite } from '../utils/geometry.js';

export class RigFloor {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig floor and substructure';
    this.floorY = 8.4;
    this.stringPresent = false;
    this.#buildSubstructure();
    this.#buildFloor();
    this.#buildStairs();
    this.#buildWellCenter();
  }

  #buildSubstructure() {
    const steel = material('darkSteel');
    for (const x of [-9, -4.5, 0, 4.5, 9]) {
      for (const z of [-7, 0, 7]) {
        const post = box([0.48, 8.2, 0.48], steel);
        post.position.set(x, 4.1, z);
        this.group.add(post);
      }
    }
    for (const z of [-7, 0, 7]) {
      this.group.add(beamBetween([-10, 0.5, z], [10, 8.2, z], 0.26, steel));
      this.group.add(beamBetween([10, 0.5, z], [-10, 8.2, z], 0.26, steel));
    }
    for (const x of [-9, 0, 9]) {
      this.group.add(beamBetween([x, 0.5, -7], [x, 8.2, 7], 0.24, steel));
      this.group.add(beamBetween([x, 0.5, 7], [x, 8.2, -7], 0.24, steel));
    }
  }

  #buildFloor() {
    const deck = box([21.5, 0.65, 17.5], material('steel'));
    deck.position.set(0, this.floorY, 0);
    this.group.add(deck);

    const grateMaterial = new THREE.MeshStandardMaterial({
      color: 0x7d898f,
      metalness: 0.8,
      roughness: 0.42,
    });
    for (let x = -10; x <= 10; x += 0.75) {
      const bar = box([0.07, 0.08, 16.8], grateMaterial);
      bar.position.set(x, this.floorY + 0.38, 0);
      this.group.add(bar);
    }
    for (let z = -8; z <= 8; z += 0.75) {
      const bar = box([20.5, 0.08, 0.07], grateMaterial);
      bar.position.set(0, this.floorY + 0.39, z);
      this.group.add(bar);
    }

    addRail(this.group, [-10.3, 8.75, -8.2], [10.3, 8.75, -8.2], 1.25, material('yellow'));
    addRail(this.group, [-10.3, 8.75, 8.2], [10.3, 8.75, 8.2], 1.25, material('yellow'));
    addRail(this.group, [-10.3, 8.75, -8.2], [-10.3, 8.75, 8.2], 1.25, material('yellow'));
    addRail(this.group, [10.3, 8.75, -8.2], [10.3, 8.75, -3.0], 1.25, material('yellow'));
    addRail(this.group, [10.3, 8.75, 3.0], [10.3, 8.75, 8.2], 1.25, material('yellow'));

    const gate = new THREE.Group();
    const gateBar = box([0.12, 1.15, 5.1], material('orange'));
    gateBar.position.set(10.38, 9.45, 0);
    gate.add(gateBar);
    this.group.add(gate);

    for (const [x, z] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
      const toolbox = box([2.1, 0.9, 0.9], material('red'));
      toolbox.position.set(x, 9.15, z);
      this.group.add(toolbox);
      for (let i = -2; i <= 2; i += 1) {
        const drawer = box([0.28, 0.05, 0.95], material('darkSteel'));
        drawer.position.set(x + i * 0.34, 9.25, z + 0.47);
        this.group.add(drawer);
      }
    }
  }

  #buildStairs() {
    const stairs = new THREE.Group();
    for (let i = 0; i < 13; i += 1) {
      const step = box([3.1, 0.2, 0.72], material('steel'));
      step.position.set(12.1 + i * 0.5, 0.55 + i * 0.62, -4.8);
      stairs.add(step);
    }
    addRail(stairs, [11.1, 0.7, -6.4], [18.6, 8.1, -6.4], 1.0, material('yellow'));
    addRail(stairs, [11.1, 0.7, -3.2], [18.6, 8.1, -3.2], 1.0, material('yellow'));
    this.group.add(stairs);

    const landing = box([4.2, 0.35, 4.3], material('darkSteel'));
    landing.position.set(18.8, 8.25, -4.8);
    this.group.add(landing);
  }

  #buildWellCenter() {
    this.rotary = new THREE.Group();
    const rotaryBase = cylinder(2.05, 0.58, material('darkSteel'), 40);
    rotaryBase.position.y = this.floorY + 0.58;
    this.rotary.add(rotaryBase);
    const rotaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.34, 12, 40),
      material('orange'),
    );
    rotaryRing.rotation.x = Math.PI / 2;
    rotaryRing.position.y = this.floorY + 0.9;
    this.rotary.add(rotaryRing);
    addBoltRing(this.rotary, 1.72, this.floorY + 0.91, 16, 0.07, material('galvanized'));

    const opening = cylinder(0.75, 1.0, new THREE.MeshStandardMaterial({ color: 0x05090b, roughness: 1 }), 32);
    opening.position.y = this.floorY + 0.45;
    this.rotary.add(opening);

    this.stringStub = cylinder(0.34, 2.2, new THREE.MeshStandardMaterial({
      color: 0x89979d,
      metalness: 0.88,
      roughness: 0.25,
    }), 24);
    this.stringStub.position.y = this.floorY + 1.7;
    this.stringStub.visible = false;
    this.rotary.add(this.stringStub);

    const wellLabel = makeTextSprite('WELL CENTER', {
      scale: [2.7, 0.58, 1],
      border: '#f5b820',
    });
    wellLabel.position.set(0, this.floorY + 1.0, 2.8);
    this.rotary.add(wellLabel);
    this.group.add(this.rotary);
  }

  setStringPresent(value) {
    this.stringPresent = value;
    this.stringStub.visible = value;
  }

  reset() {
    this.setStringPresent(false);
  }
}
