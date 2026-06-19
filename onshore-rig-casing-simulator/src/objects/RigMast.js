import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, makeTextSprite } from '../utils/geometry.js';

export class RigMast {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig mast and stabbing board';
    this.baseY = 8.6;
    this.topY = 58.5;
    this.#buildMast();
    this.#buildStabbingBoard();
  }

  #legPoint(y, xSign, zSign) {
    const t = (y - this.baseY) / (this.topY - this.baseY);
    const x = THREE.MathUtils.lerp(6.2, 3.05, t) * xSign;
    const z = THREE.MathUtils.lerp(5.0, 2.55, t) * zSign;
    return new THREE.Vector3(x, y, z);
  }

  #buildMast() {
    const mastMaterial = new THREE.MeshStandardMaterial({
      color: 0xc7d0d3,
      metalness: 0.72,
      roughness: 0.34,
    });
    const braceMaterial = material('darkSteel');
    const levels = [];
    for (let y = this.baseY; y <= this.topY + 0.1; y += 5) levels.push(Math.min(y, this.topY));

    for (const xSign of [-1, 1]) {
      for (const zSign of [-1, 1]) {
        const bottom = this.#legPoint(this.baseY, xSign, zSign);
        const top = this.#legPoint(this.topY, xSign, zSign);
        this.group.add(beamBetween(bottom, top, 0.46, mastMaterial));
      }
    }

    for (let level = 0; level < levels.length; level += 1) {
      const y = levels[level];
      const corners = {
        a: this.#legPoint(y, -1, -1),
        b: this.#legPoint(y, 1, -1),
        c: this.#legPoint(y, 1, 1),
        d: this.#legPoint(y, -1, 1),
      };
      this.group.add(beamBetween(corners.a, corners.b, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.b, corners.c, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.c, corners.d, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.d, corners.a, 0.2, mastMaterial));

      if (level < levels.length - 1) {
        const nextY = levels[level + 1];
        const next = {
          a: this.#legPoint(nextY, -1, -1),
          b: this.#legPoint(nextY, 1, -1),
          c: this.#legPoint(nextY, 1, 1),
          d: this.#legPoint(nextY, -1, 1),
        };
        const flip = level % 2 === 0;
        this.group.add(beamBetween(corners.a, flip ? next.b : next.d, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.b, flip ? next.a : next.c, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.c, flip ? next.d : next.b, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.d, flip ? next.c : next.a, 0.14, braceMaterial));
      }
    }

    const crownDeck = box([7.3, 0.55, 6.2], material('darkSteel'));
    crownDeck.position.set(0, this.topY + 0.5, 0);
    this.group.add(crownDeck);

    for (let i = -3; i <= 3; i += 1) {
      const sheave = cylinder(0.68, 0.34, material('galvanized'), 24);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(i * 0.82, this.topY + 1.12, 0);
      this.group.add(sheave);
    }

    addRail(this.group, [-3.5, this.topY + 0.75, -3], [3.5, this.topY + 0.75, -3], 1.05, material('yellow'));
    addRail(this.group, [-3.5, this.topY + 0.75, 3], [3.5, this.topY + 0.75, 3], 1.05, material('yellow'));

    const rearLadder = new THREE.Group();
    for (let y = 10; y < 55; y += 1.1) {
      rearLadder.add(beamBetween([-3.6, y, -3.7], [-2.7, y, -3.7], 0.07, material('yellow')));
    }
    rearLadder.add(beamBetween([-3.6, 9.5, -3.7], [-3.6, 56, -3.7], 0.09, material('yellow')));
    rearLadder.add(beamBetween([-2.7, 9.5, -3.7], [-2.7, 56, -3.7], 0.09, material('yellow')));
    this.group.add(rearLadder);

    const mastSign = makeTextSprite('RIG 27 · CASING OPERATIONS', {
      scale: [6.3, 1.05, 1],
      border: '#40d7e3',
    });
    mastSign.position.set(0, 39, -3.3);
    this.group.add(mastSign);
  }

  #buildStabbingBoard() {
    this.stabbingBoard = new THREE.Group();
    const board = box([7.8, 0.38, 3.7], material('darkSteel'));
    board.position.set(0, 27.3, -0.4);
    this.stabbingBoard.add(board);
    addRail(this.stabbingBoard, [-3.7, 27.5, -2], [3.7, 27.5, -2], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [-3.7, 27.5, 1.3], [3.7, 27.5, 1.3], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [-3.7, 27.5, -2], [-3.7, 27.5, 1.3], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [3.7, 27.5, -2], [3.7, 27.5, 1.3], 1.15, material('yellow'));

    const winch = cylinder(0.5, 1.2, material('orange'), 20);
    winch.rotation.z = Math.PI / 2;
    winch.position.set(-2.5, 28.0, -0.3);
    this.stabbingBoard.add(winch);

    const panel = box([1.7, 1.15, 0.25], material('blue'));
    panel.position.set(2.55, 28.15, -1.45);
    this.stabbingBoard.add(panel);
    for (let i = 0; i < 6; i += 1) {
      const lamp = cylinder(0.07, 0.08, i % 2 ? material('yellow') : material('white'), 10);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(2.05 + (i % 3) * 0.45, 28.3 + Math.floor(i / 3) * 0.35, -1.6);
      this.stabbingBoard.add(lamp);
    }
    this.group.add(this.stabbingBoard);
  }
}
