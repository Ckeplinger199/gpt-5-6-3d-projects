import * as THREE from 'three';
import { RailNetwork } from '../core/Pathfinding.js';
import { createLabelSprite, createStatusDot, updateLabelSprite } from '../utils/labels.js';
import { moveTowards } from '../utils/math.js';

class CarrierVehicle {
  constructor(amhs, index, t = 0) {
    this.amhs = amhs;
    this.index = index;
    this.id = `OHT-${String(index + 1).padStart(2, '0')}`;
    this.group = new THREE.Group();
    this.group.name = `AMHS Carrier ${this.id}`;
    this.t = t;
    this.targetT = t;
    this.targetStop = null;
    this.moving = false;
    this.explicitMove = false;
    this.ambientCruise = false;
    this.speed = 4.5;
    this.currentSpeed = 0;
    this.status = 'PARKED';
    this.priority = 'NORMAL';
    this.foup = null;
    this.liftHome = -1.05;
    this.liftDock = -5.42;
    this.liftTarget = this.liftHome;
    this.time = 0;
    this.queued = false;

    const steel = new THREE.MeshStandardMaterial({ color: 0x7f929b, metalness: 0.82, roughness: 0.24 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d2c33, metalness: 0.65, roughness: 0.32 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.58, 1.25), steel);
    body.castShadow = true;
    body.position.y = -0.12;
    this.group.add(body);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.34, 1.0), dark);
    lower.position.y = -0.56;
    lower.castShadow = true;
    this.group.add(lower);

    this.wheels = [];
    for (const x of [-0.72, 0.72]) {
      for (const z of [-0.42, 0.42]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.17, 0.17, 0.12, 18),
          new THREE.MeshStandardMaterial({ color: 0x0d151a, metalness: 0.62, roughness: 0.32 }),
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.25, z);
        this.group.add(wheel);
        this.wheels.push(wheel);
      }
    }

    this.destinationLabel = createLabelSprite({
      title: this.id,
      lines: ['PARKED'],
      border: '#4be1ff',
      worldHeight: 0.42,
      depthTest: false,
    });
    this.destinationLabel.position.set(0, 0.64, 0);
    this.group.add(this.destinationLabel);

    this.statusLights = [];
    for (const x of [-0.82, 0.82]) {
      const light = createStatusDot(0x48dfff, 0.07);
      light.position.set(x, -0.2, 0.68);
      this.group.add(light);
      this.statusLights.push(light);
    }

    this.hoist = new THREE.Group();
    this.hoist.position.set(0, -0.58, 0);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.88, 24), dark);
    drum.rotation.z = Math.PI / 2;
    this.hoist.add(drum);
    this.group.add(this.hoist);

    this.cableGroup = new THREE.Group();
    this.group.add(this.cableGroup);
    this.cables = [];
    for (const x of [-0.44, 0.44]) {
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1, 8),
        new THREE.MeshStandardMaterial({ color: 0x1a252a, metalness: 0.48, roughness: 0.45 }),
      );
      cable.position.x = x;
      this.cableGroup.add(cable);
      this.cables.push(cable);
    }

    this.cargoTurntable = new THREE.Group();
    this.cargoMount = new THREE.Group();
    this.cargoMount.position.y = this.liftHome;
    this.cargoTurntable.add(this.cargoMount);
    this.group.add(this.cargoTurntable);

    const spreader = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 1.12), dark);
    spreader.position.y = 0.92;
    spreader.castShadow = true;
    this.cargoMount.add(spreader);

    this.amhs.group.add(this.group);
    this.updateTransform();
  }

  attachFOUP(foup) {
    this.foup = foup;
    this.cargoMount.add(foup.group);
    foup.group.position.set(0, 0, 0);
    foup.group.rotation.set(0, 0, 0);
  }

  moveToStop(stopName, { priority = 'NORMAL' } = {}) {
    const stop = this.amhs.network.getStop(stopName);
    if (!stop) return false;
    this.targetStop = stop;
    this.targetT = stop.t;
    this.moving = true;
    this.explicitMove = true;
    this.ambientCruise = false;
    this.priority = priority;
    this.queued = false;
    this.setStatus(`ROUTE ${stopName.toUpperCase()}`);
    this.setLiftTarget(this.liftHome);
    return true;
  }

  startCruise() {
    if (this.explicitMove) return;
    this.ambientCruise = true;
    this.moving = true;
    this.targetStop = null;
    this.setStatus('AUTO CRUISE');
  }

  resumeCruise() {
    this.explicitMove = false;
    this.targetStop = null;
    this.targetT = this.t;
    this.ambientCruise = true;
    this.moving = true;
    this.queued = false;
    this.liftCargo();
    this.setStatus('AUTO CRUISE');
  }

  park() {
    this.moving = false;
    this.explicitMove = false;
    this.ambientCruise = false;
    this.currentSpeed = 0;
    this.targetStop = null;
    this.setStatus('PARKED');
  }

  setStatus(status) {
    this.status = status;
    const isWarn = status.includes('QUEUE') || status.includes('HOLD');
    const color = isWarn ? 0xffbf3f : status === 'PARKED' ? 0x42e092 : 0x48dfff;
    this.statusLights.forEach((light) => {
      light.material.color.setHex(color);
      light.material.emissive.setHex(color);
    });
    updateLabelSprite(this.destinationLabel, {
      title: this.id,
      lines: [status, this.foup?.data?.lotId || 'NO CARGO'],
      border: `#${color.toString(16).padStart(6, '0')}`,
      accent: `#${color.toString(16).padStart(6, '0')}`,
    });
  }

  setLiftTarget(value) {
    this.liftTarget = THREE.MathUtils.clamp(value, this.liftDock, this.liftHome);
  }

  lowerToDock() {
    this.setLiftTarget(this.liftDock);
    this.setStatus('LOWERING FOUP');
  }

  liftCargo() {
    this.setLiftTarget(this.liftHome);
    this.setStatus('LIFTING FOUP');
  }

  get isLifted() {
    return Math.abs(this.cargoMount.position.y - this.liftHome) < 0.03;
  }

  get isDocked() {
    return Math.abs(this.cargoMount.position.y - this.liftDock) < 0.03;
  }

  get atTarget() {
    return this.explicitMove && !this.moving && this.targetStop && this.amhs.network.forwardDistance(this.t, this.targetT) < 0.08;
  }

  updateTransform() {
    const position = this.amhs.network.positionAt(this.t, new THREE.Vector3());
    const tangent = this.amhs.network.tangentAt(this.t, new THREE.Vector3());
    this.group.position.copy(position);
    this.group.rotation.y = Math.atan2(tangent.x, tangent.z);
    if (this.targetStop?.facing !== undefined) {
      const localTarget = this.targetStop.facing - this.group.rotation.y;
      this.cargoTurntable.rotation.y += (localTarget - this.cargoTurntable.rotation.y) * 0.16;
    }
  }

  update(dt, blocked = false) {
    this.time += dt;
    const desiredSpeed = this.moving && !blocked ? this.speed * (this.priority === 'HIGH' ? 1.22 : 1) : 0;
    this.currentSpeed = moveTowards(this.currentSpeed, desiredSpeed, dt * 7.5);

    if (this.moving && this.currentSpeed > 0.01) {
      if (this.explicitMove) {
        const result = this.amhs.network.advanceToward(this.t, this.targetT, this.currentSpeed * dt);
        this.t = result.t;
        if (result.arrived) {
          this.moving = false;
          this.currentSpeed = 0;
          this.setStatus(`AT ${this.targetStop.name.toUpperCase()}`);
        }
      } else if (this.ambientCruise) {
        this.t = (this.t + (this.currentSpeed * dt) / this.amhs.network.length) % 1;
      }
      this.wheels.forEach((wheel) => { wheel.rotation.x += dt * this.currentSpeed * 2.2; });
    }

    if (blocked && this.moving) {
      if (!this.queued) this.setStatus('QUEUE HOLD');
      this.queued = true;
    } else if (this.queued) {
      this.queued = false;
      if (this.targetStop) this.setStatus(`ROUTE ${this.targetStop.name.toUpperCase()}`);
    }

    this.cargoMount.position.y = moveTowards(this.cargoMount.position.y, this.liftTarget, dt * 1.55);
    const cableLength = Math.max(0.18, -this.cargoMount.position.y - 0.2);
    this.cables.forEach((cable) => {
      cable.scale.y = cableLength;
      cable.position.y = -0.52 - cableLength / 2;
    });

    const pulse = 1 + Math.sin(this.time * 6 + this.index) * 0.1;
    this.statusLights.forEach((light) => light.scale.setScalar(pulse));
    this.updateTransform();
  }

  reset(t) {
    this.t = t;
    this.targetT = t;
    this.targetStop = null;
    this.moving = false;
    this.explicitMove = false;
    this.ambientCruise = false;
    this.currentSpeed = 0;
    this.cargoMount.position.y = this.liftHome;
    this.liftTarget = this.liftHome;
    this.cargoTurntable.rotation.set(0, 0, 0);
    this.priority = 'NORMAL';
    this.queued = false;
    this.setStatus('PARKED');
    this.updateTransform();
  }
}

export class AMHS {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'AMHS Overhead Transport';
    scene.add(this.group);
    this.time = 0;
    this.ambientTraffic = false;

    const points = [
      new THREE.Vector3(16.0, 7.25, 0.0),
      new THREE.Vector3(14.5, 7.25, -2.9),
      new THREE.Vector3(12.2, 7.25, -3.15),
      new THREE.Vector3(5.1, 7.25, -3.15),
      new THREE.Vector3(-3.2, 7.25, -3.15),
      new THREE.Vector3(-11.0, 7.25, -3.15),
      new THREE.Vector3(-15.3, 7.25, -1.0),
      new THREE.Vector3(-15.3, 7.25, 4.0),
      new THREE.Vector3(-8.0, 7.25, 4.0),
      new THREE.Vector3(1.0, 7.25, 3.3),
      new THREE.Vector3(9.0, 7.25, 3.3),
      new THREE.Vector3(14.5, 7.25, 3.0),
    ];
    this.network = new RailNetwork(points, { closed: true, tension: 0.08 });
    this._buildRails();
    this.carriers = [0.04, 0.28, 0.53, 0.78].map((t, index) => new CarrierVehicle(this, index, t));
  }

  _buildRails() {
    const samples = this.network.sample(220);
    const leftPoints = [];
    const rightPoints = [];
    for (let i = 0; i < samples.length; i += 1) {
      const t = i / (samples.length - 1);
      const tangent = this.network.tangentAt(t, new THREE.Vector3());
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      leftPoints.push(samples[i].clone().addScaledVector(normal, 0.32));
      rightPoints.push(samples[i].clone().addScaledVector(normal, -0.32));
    }
    const leftCurve = new THREE.CatmullRomCurve3(leftPoints, true, 'catmullrom', 0.06);
    const rightCurve = new THREE.CatmullRomCurve3(rightPoints, true, 'catmullrom', 0.06);
    const railMaterial = new THREE.MeshStandardMaterial({ color: 0x71858e, metalness: 0.9, roughness: 0.2 });
    const powerMaterial = new THREE.MeshStandardMaterial({ color: 0x18272e, metalness: 0.68, roughness: 0.34 });
    const railA = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 260, 0.085, 10, true), railMaterial);
    const railB = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 260, 0.085, 10, true), railMaterial);
    const powerBus = new THREE.Mesh(new THREE.TubeGeometry(this.network.curve, 260, 0.052, 8, true), powerMaterial);
    railA.castShadow = railB.castShadow = powerBus.castShadow = true;
    this.group.add(railA, railB, powerBus);

    const crossbarMaterial = new THREE.MeshStandardMaterial({ color: 0x566970, metalness: 0.82, roughness: 0.24 });
    for (let i = 0; i < 38; i += 1) {
      const t = i / 38;
      const pos = this.network.positionAt(t, new THREE.Vector3());
      const tangent = this.network.tangentAt(t, new THREE.Vector3());
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.09), crossbarMaterial);
      bar.position.copy(pos);
      bar.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
      this.group.add(bar);
      if (i % 3 === 0) {
        const support = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.05, 0.09), crossbarMaterial);
        support.position.copy(pos).add(new THREE.Vector3(0, 0.55, 0));
        this.group.add(support);
        const ceilingPlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.4), crossbarMaterial);
        ceilingPlate.position.copy(pos).add(new THREE.Vector3(0, 1.08, 0));
        ceilingPlate.rotation.y = bar.rotation.y;
        this.group.add(ceilingPlate);
      }
    }

    const railLabel = createLabelSprite({
      title: 'AMHS LOOP A',
      lines: ['OHT CONTROL ONLINE', '4 VEHICLES'],
      border: '#48dfff',
      worldHeight: 0.62,
      depthTest: false,
    });
    railLabel.position.set(-2, 8.15, -3.1);
    this.group.add(railLabel);
  }

  registerStop(name, position, metadata = {}) {
    return this.network.registerStop(name, position, metadata);
  }

  attachFOUPs(foups) {
    this.carriers.forEach((carrier, index) => {
      if (foups[index]) carrier.attachFOUP(foups[index]);
    });
  }

  setAmbientTraffic(enabled) {
    this.ambientTraffic = enabled;
    this.carriers.forEach((carrier) => {
      if (enabled && !carrier.explicitMove) carrier.startCruise();
      if (!enabled && carrier.ambientCruise) carrier.park();
    });
  }

  carrierForFOUP(foup) {
    return this.carriers.find((carrier) => carrier.foup === foup) || null;
  }

  update(dt) {
    this.time += dt;
    const sorted = [...this.carriers].sort((a, b) => a.t - b.t);
    const blocked = new Set();
    for (let index = 0; index < sorted.length; index += 1) {
      const current = sorted[index];
      const ahead = sorted[(index + 1) % sorted.length];
      const gap = this.network.forwardDistance(current.t, ahead.t);
      if (gap < 2.65 && current.moving && ahead.currentSpeed < current.currentSpeed + 0.2) blocked.add(current);
    }
    this.carriers.forEach((carrier) => carrier.update(dt, blocked.has(carrier)));
  }

  reset() {
    const starts = [0.04, 0.28, 0.53, 0.78];
    this.ambientTraffic = false;
    this.carriers.forEach((carrier, index) => carrier.reset(starts[index]));
  }
}
