import * as THREE from 'three';
import { box, cylinder, material, beamBetween } from '../utils/geometry.js';
import { clamp, damp } from '../utils/math.js';

export class HoistingSystem {
  constructor({ crownY = 59.7 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Traveling block, top drive, and elevators';
    this.crownY = crownY;
    this.blockHeight = 49;
    this.targetBlockHeight = 49;
    this.lateralOffset = 0;
    this.targetLateralOffset = 0;
    this.latch = 0;
    this.targetLatch = 0;
    this.cableLines = [];
    this.#buildAssembly();
    this.#buildCables();
    this.setHeight(this.blockHeight, true);
  }

  #buildAssembly() {
    this.assembly = new THREE.Group();
    this.assembly.position.y = this.blockHeight;
    this.group.add(this.assembly);

    this.travelingBlock = new THREE.Group();
    const blockBody = box([4.6, 1.7, 2.4], material('orange'));
    this.travelingBlock.add(blockBody);
    for (let i = -2; i <= 2; i += 1) {
      const sheave = cylinder(0.58, 0.32, material('galvanized'), 24);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(i * 0.78, 0.65, 0);
      this.travelingBlock.add(sheave);
    }
    this.assembly.add(this.travelingBlock);

    const hookStem = cylinder(0.32, 2.1, material('darkSteel'), 20);
    hookStem.position.y = -1.9;
    this.assembly.add(hookStem);

    this.topDrive = new THREE.Group();
    const motor = cylinder(1.2, 2.55, material('blue'), 24);
    motor.position.y = -4.05;
    this.topDrive.add(motor);
    const motorCap = cylinder(1.38, 0.36, material('orange'), 24);
    motorCap.position.y = -2.9;
    this.topDrive.add(motorCap);
    const quill = cylinder(0.28, 2.15, material('galvanized'), 20);
    quill.position.y = -6.2;
    this.topDrive.add(quill);
    const serviceLoop = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.11, 8, 36, Math.PI * 1.4),
      new THREE.MeshStandardMaterial({ color: 0x20272b, roughness: 0.82 }),
    );
    serviceLoop.rotation.set(Math.PI / 2, 0.2, 0.2);
    serviceLoop.position.set(1.25, -4.25, -0.2);
    this.topDrive.add(serviceLoop);
    this.assembly.add(this.topDrive);

    this.links = new THREE.Group();
    this.leftLink = beamBetween([-1.05, -5.4, 0], [-1.25, -8.2, 0], 0.18, material('galvanized'));
    this.rightLink = beamBetween([1.05, -5.4, 0], [1.25, -8.2, 0], 0.18, material('galvanized'));
    this.links.add(this.leftLink, this.rightLink);
    this.assembly.add(this.links);

    this.elevator = new THREE.Group();
    this.elevator.position.y = -8.45;
    this.elevatorLeft = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.22, 10, 28, Math.PI * 0.86),
      material('orange'),
    );
    this.elevatorLeft.rotation.x = Math.PI / 2;
    this.elevatorLeft.rotation.z = Math.PI * 0.07;
    this.elevatorRight = this.elevatorLeft.clone();
    this.elevatorRight.rotation.z = Math.PI * 1.07;
    this.elevator.add(this.elevatorLeft, this.elevatorRight);
    const latchBlock = box([0.35, 0.32, 0.52], material('darkSteel'));
    latchBlock.position.set(0.68, 0, 0);
    this.elevator.add(latchBlock);
    this.assembly.add(this.elevator);
  }

  #buildCables() {
    const cableMaterial = new THREE.LineBasicMaterial({ color: 0x252b2e });
    for (let i = -2; i <= 2; i += 1) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(geometry, cableMaterial);
      line.userData.offset = i * 0.78;
      this.cableLines.push(line);
      this.group.add(line);
    }
    this.#updateCables();
  }

  #updateCables() {
    for (const line of this.cableLines) {
      const offset = line.userData.offset;
      const positions = line.geometry.attributes.position.array;
      positions[0] = offset;
      positions[1] = this.crownY;
      positions[2] = 0;
      positions[3] = this.assembly.position.x + offset * 0.88;
      positions[4] = this.assembly.position.y + 0.7;
      positions[5] = 0;
      line.geometry.attributes.position.needsUpdate = true;
      line.geometry.computeBoundingSphere();
    }
  }

  setHeight(value, immediate = true) {
    this.targetBlockHeight = clamp(value, 15.5, 54);
    if (immediate) this.blockHeight = this.targetBlockHeight;
    this.assembly.position.y = this.blockHeight;
    this.#updateCables();
  }

  setLateralOffset(value, immediate = true) {
    this.targetLateralOffset = clamp(value, -10, 10);
    if (immediate) this.lateralOffset = this.targetLateralOffset;
    this.assembly.position.x = this.lateralOffset;
    this.#updateCables();
  }

  setLatch(value, immediate = true) {
    this.targetLatch = value ? 1 : 0;
    if (immediate) this.latch = this.targetLatch;
    this.#updateLatch();
  }

  #updateLatch() {
    const openAngle = (1 - this.latch) * 0.42;
    this.elevatorLeft.rotation.y = openAngle;
    this.elevatorRight.rotation.y = -openAngle;
    const scale = 1 + (1 - this.latch) * 0.14;
    this.elevator.scale.set(scale, 1, scale);
  }

  getElevatorWorldPosition(target = new THREE.Vector3()) {
    this.elevator.getWorldPosition(target);
    return target;
  }

  update(dt, time = 0) {
    this.blockHeight = damp(this.blockHeight, this.targetBlockHeight, 6.5, dt);
    this.lateralOffset = damp(this.lateralOffset, this.targetLateralOffset, 5.5, dt);
    this.latch = damp(this.latch, this.targetLatch, 10, dt);
    this.assembly.position.set(this.lateralOffset, this.blockHeight, 0);
    this.topDrive.rotation.y = Math.sin(time * 0.65) * 0.012;
    this.#updateLatch();
    this.#updateCables();
  }

  reset() {
    this.setHeight(49);
    this.setLateralOffset(0);
    this.setLatch(false);
  }
}
