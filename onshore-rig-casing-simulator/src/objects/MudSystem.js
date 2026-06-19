import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing, makeTextSprite } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class MudSystem {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Mud pumps, pits, manifold, and shaker house';
    this.group.position.set(-26, 0, 10);
    this.circulating = false;
    this.targetCirculating = false;
    this.pulse = 0;
    this.pumps = [];
    this.indicators = [];
    this.#buildTanks();
    this.#buildPumps();
    this.#buildManifoldAndHoses();
    this.#buildShakerHouse();
  }

  #buildTanks() {
    for (let i = 0; i < 3; i += 1) {
      const tank = box([7.2, 3.2, 5.4], material('steel'));
      tank.position.set(i * 7.6, 1.65, 0);
      this.group.add(tank);
      const top = box([7.0, 0.18, 5.2], material('darkSteel'));
      top.position.set(i * 7.6, 3.35, 0);
      this.group.add(top);
      for (let j = 0; j < 4; j += 1) {
        const hatch = cylinder(0.35, 0.18, material('orange'), 18);
        hatch.position.set(i * 7.6 - 2.2 + j * 1.45, 3.52, 0);
        this.group.add(hatch);
      }
      const level = box([0.22, 2.2, 0.16], new THREE.MeshStandardMaterial({
        color: 0x40d7e3,
        emissive: 0x176870,
        emissiveIntensity: 0.7,
      }));
      level.position.set(i * 7.6 + 3.64, 1.7, 1.9);
      this.indicators.push(level);
      this.group.add(level);
    }
    const title = makeTextSprite('ACTIVE MUD SYSTEM', {
      scale: [5.4, 0.9, 1],
      border: '#40d7e3',
    });
    title.position.set(7.5, 5.0, -2.9);
    this.group.add(title);
  }

  #buildPumps() {
    for (let i = 0; i < 2; i += 1) {
      const pump = new THREE.Group();
      pump.position.set(2 + i * 8.0, 1.1, 7.0);
      const skid = box([6.2, 0.4, 3.1], material('darkSteel'));
      pump.add(skid);
      const powerEnd = box([2.5, 2.1, 2.4], material('blue'));
      powerEnd.position.set(-1.4, 1.2, 0);
      pump.add(powerEnd);
      const fluidEnd = box([2.2, 1.6, 2.6], material('red'));
      fluidEnd.position.set(1.1, 1.05, 0);
      pump.add(fluidEnd);
      for (let j = -1; j <= 1; j += 1) {
        const cap = cylinder(0.28, 0.42, material('galvanized'), 18);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(1.85, 1.35, j * 0.72);
        pump.add(cap);
      }
      this.pumps.push(pump);
      this.group.add(pump);
    }
  }

  #buildManifoldAndHoses() {
    this.manifold = new THREE.Group();
    this.manifold.position.set(15.5, 1.5, 8.0);
    const header = cylinder(0.32, 5.4, material('red'), 20);
    header.rotation.z = Math.PI / 2;
    this.manifold.add(header);
    for (let i = -2; i <= 2; i += 1) {
      const valve = new THREE.Group();
      const stem = cylinder(0.13, 0.75, material('galvanized'), 14);
      stem.position.y = 0.55;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 20), material('yellow'));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 0.92;
      valve.add(stem, wheel);
      valve.position.x = i * 1.1;
      this.manifold.add(valve);
    }
    addBoltRing(this.manifold, 0.52, 0, 8, 0.04, material('galvanized'));
    this.group.add(this.manifold);

    const standpipePoints = [
      new THREE.Vector3(16, 1.5, 7.5),
      new THREE.Vector3(19, 3.5, 4),
      new THREE.Vector3(22, 9, -2),
      new THREE.Vector3(25.5, 22, -10),
      new THREE.Vector3(26, 34, -10),
    ];
    const curve = new THREE.CatmullRomCurve3(standpipePoints);
    this.standpipe = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 60, 0.19, 10, false),
      material('red'),
    );
    this.group.add(this.standpipe);

    const rotaryHosePoints = [
      new THREE.Vector3(26, 34, -10),
      new THREE.Vector3(28, 30, -8),
      new THREE.Vector3(27, 24, -8),
      new THREE.Vector3(26, 17, -9),
    ];
    this.rotaryHose = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rotaryHosePoints), 42, 0.25, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x151a1d, roughness: 0.9 }),
    );
    this.group.add(this.rotaryHose);
  }

  #buildShakerHouse() {
    const house = box([8.5, 4.2, 6.2], material('white'));
    house.position.set(-1.0, 2.15, -8.3);
    this.group.add(house);
    for (let i = 0; i < 3; i += 1) {
      const shaker = box([2.2, 0.7, 2.7], material('blue'));
      shaker.position.set(-3.1 + i * 2.4, 4.55, -8.3);
      shaker.rotation.z = -0.16;
      this.group.add(shaker);
    }
    const flowline = beamBetween([20, 7.8, -10], [3, 4.6, -8.3], 0.28, material('darkSteel'));
    this.group.add(flowline);
  }

  setCirculating(value) {
    this.targetCirculating = Boolean(value);
  }

  update(dt, time = 0) {
    this.circulating = damp(this.circulating ? 1 : 0, this.targetCirculating ? 1 : 0, 4, dt) > 0.5;
    const strength = this.targetCirculating ? 1 : 0;
    this.pulse = damp(this.pulse, strength, 5, dt);
    for (let i = 0; i < this.pumps.length; i += 1) {
      const pump = this.pumps[i];
      const pulse = 1 + Math.sin(time * 7 + i) * 0.018 * this.pulse;
      pump.scale.set(1, pulse, 1);
    }
    for (let i = 0; i < this.indicators.length; i += 1) {
      const indicator = this.indicators[i];
      indicator.material.emissiveIntensity = 0.45 + this.pulse * (0.65 + Math.sin(time * 3 + i) * 0.25);
    }
  }

  reset() {
    this.targetCirculating = false;
    this.circulating = false;
    this.pulse = 0;
  }
}
