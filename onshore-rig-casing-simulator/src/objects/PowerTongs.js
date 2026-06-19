import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class PowerTongs {
  constructor({ y = 10.25 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Hydraulic casing power tongs';
    this.group.position.y = y;
    this.swing = 0;
    this.targetSwing = 0;
    this.clamp = 0;
    this.targetClamp = 0;
    this.torque = 0;
    this.targetTorque = 0;
    this.rotationAmount = 0;

    this.#buildBase();
    this.#buildTongHead();
    this.#updateTransforms();
  }

  #buildBase() {
    const pedestal = cylinder(0.75, 2.8, material('darkSteel'), 24);
    pedestal.position.set(-6.3, -0.6, 3.6);
    this.group.add(pedestal);
    const foot = cylinder(1.25, 0.35, material('orange'), 24);
    foot.position.set(-6.3, -2.0, 3.6);
    this.group.add(foot);

    this.arm = new THREE.Group();
    this.arm.position.set(-6.3, 0.25, 3.6);
    const upper = beamBetween([0, 0, 0], [2.4, 0.4, -0.9], 0.38, material('orange'));
    const lower = beamBetween([2.4, 0.4, -0.9], [4.7, 0, -2.0], 0.34, material('orange'));
    this.arm.add(upper, lower);
    const pivotA = cylinder(0.45, 0.65, material('darkSteel'), 20);
    pivotA.rotation.x = Math.PI / 2;
    this.arm.add(pivotA);
    const pivotB = pivotA.clone();
    pivotB.position.set(2.4, 0.4, -0.9);
    this.arm.add(pivotB);
    this.group.add(this.arm);

    const hoseMaterial = new THREE.MeshStandardMaterial({ color: 0x111619, roughness: 0.92 });
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.3, 0.9, 3.6),
      new THREE.Vector3(-4.5, 1.5, 3.8),
      new THREE.Vector3(-2.6, 0.8, 2.5),
      new THREE.Vector3(-1.2, 0.2, 1.2),
    ]);
    this.hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.09, 8, false), hoseMaterial);
    this.group.add(this.hose);
  }

  #buildTongHead() {
    this.head = new THREE.Group();
    const shellMaterial = new THREE.MeshStandardMaterial({
      color: 0xdf5c22,
      metalness: 0.42,
      roughness: 0.42,
      emissive: 0x000000,
    });
    this.shellMaterial = shellMaterial;
    const shell = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.42, 12, 40, Math.PI * 1.78), shellMaterial);
    shell.rotation.x = Math.PI / 2;
    shell.rotation.z = Math.PI * 0.11;
    shell.castShadow = true;
    shell.receiveShadow = true;
    this.head.add(shell);

    const gearbox = box([1.6, 1.15, 1.1], material('darkSteel'));
    gearbox.position.set(-1.55, 0, 0.25);
    this.head.add(gearbox);

    const motor = cylinder(0.48, 1.6, material('blue'), 20);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-2.5, 0.2, 0.25);
    this.head.add(motor);

    this.rotor = new THREE.Group();
    const rotorRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.14, 10, 32), material('galvanized'));
    rotorRing.rotation.x = Math.PI / 2;
    this.rotor.add(rotorRing);
    this.jaws = [];
    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2;
      const jaw = box([0.26, 0.52, 0.38], material('darkSteel'));
      jaw.userData.angle = angle;
      this.jaws.push(jaw);
      this.rotor.add(jaw);
    }
    this.head.add(this.rotor);
    addBoltRing(this.head, 1.1, 0, 10, 0.055, material('galvanized'));
    this.group.add(this.head);
  }

  setSwing(value, immediate = false) {
    this.targetSwing = value ? 1 : 0;
    if (immediate) this.swing = this.targetSwing;
    this.#updateTransforms();
  }

  setClamp(value, immediate = false) {
    this.targetClamp = value ? 1 : 0;
    if (immediate) this.clamp = this.targetClamp;
    this.#updateTransforms();
  }

  setTorque(value, immediate = true) {
    this.targetTorque = Math.max(0, value);
    if (immediate) this.torque = this.targetTorque;
  }

  addRotation(amount, torqueStep = 850) {
    this.rotationAmount += amount;
    this.targetTorque = Math.min(18000, this.targetTorque + torqueStep);
  }

  #updateTransforms() {
    const retracted = new THREE.Vector3(-1.65, 0.2, 1.35);
    const engaged = new THREE.Vector3(0, 0, 0);
    this.head.position.lerpVectors(retracted, engaged, this.swing);
    this.head.rotation.y = THREE.MathUtils.lerp(-0.5, 0, this.swing);
    this.arm.rotation.y = THREE.MathUtils.lerp(-0.38, 0.05, this.swing);
    for (const jaw of this.jaws) {
      const radius = THREE.MathUtils.lerp(0.68, 0.45, this.clamp);
      const angle = jaw.userData.angle;
      jaw.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      jaw.rotation.y = -angle;
    }
    const heat = Math.min(1, this.torque / 18000);
    this.shellMaterial.emissive.setRGB(0.32 * heat, 0.06 * heat, 0.01 * heat);
    this.shellMaterial.emissiveIntensity = heat * 1.6;
  }

  update(dt, active = false) {
    this.swing = damp(this.swing, this.targetSwing, 4.8, dt);
    this.clamp = damp(this.clamp, this.targetClamp, 8.5, dt);
    this.torque = damp(this.torque, this.targetTorque, 4.0, dt);
    if (active && this.clamp > 0.8) this.rotationAmount += dt * (2.0 + this.torque / 10000);
    this.rotor.rotation.y = this.rotationAmount;
    this.#updateTransforms();
  }

  reset() {
    this.swing = 0;
    this.targetSwing = 0;
    this.clamp = 0;
    this.targetClamp = 0;
    this.torque = 0;
    this.targetTorque = 0;
    this.rotationAmount = 0;
    this.#updateTransforms();
  }
}
