import * as THREE from 'three';
import { PulseLine } from '../effects/PulseLines.js';
import { createGlassMaterial, createLineMaterial, createStandardMaterial, createTube } from './primitives.js';
import { pulse, TAU } from '../utils/math.js';

export class TransformerTowers {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Transformer Layer Towers';
    this.onEvent = onEvent;
    this.mode = null;
    this.towers = [];
    this.bridges = [];
    this.activeTowerIndex = -1;
    this.activeTowerCount = 0;
    this.detail = 0.66;
    this.activationBoost = 0;
    this.createTowers();
    this.createResidualBridges();
  }

  createTowers() {
    const floorGeometry = new THREE.BoxGeometry(1.75, 0.72, 1.45);
    const gateGeometry = new THREE.TorusGeometry(0.34, 0.055, 6, 22);
    const ledGeometry = new THREE.SphereGeometry(0.055, 7, 5);

    for (let towerIndex = 0; towerIndex < 12; towerIndex += 1) {
      const angle = (towerIndex / 12) * TAU;
      const radius = towerIndex % 2 ? 17.7 : 16.4;
      const tower = new THREE.Group();
      tower.position.set(Math.cos(angle) * radius, -6.1, Math.sin(angle) * radius);
      tower.rotation.y = -angle + Math.PI / 2;
      tower.userData.angle = angle;
      tower.userData.index = towerIndex;

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.65, 0.42, 8),
        createGlassMaterial('#4e8eaa', 0.22, { metalness: 0.78, roughness: 0.26 }),
      );
      base.position.y = 0.2;
      tower.add(base);

      const floors = [];
      const leds = [];
      const gates = [];
      for (let floorIndex = 0; floorIndex < 8; floorIndex += 1) {
        const level = new THREE.Group();
        level.position.y = 0.88 + floorIndex * 1.08;
        const floorMaterial = createStandardMaterial(towerIndex % 2 ? '#4b6fa9' : '#3c8199', {
          emissiveIntensity: 0.2,
          metalness: 0.82,
          roughness: 0.3,
          colorScale: 0.42,
          transparent: true,
          opacity: 0.72,
        });
        const block = new THREE.Mesh(floorGeometry, floorMaterial);
        block.scale.x = 0.92 + (floorIndex % 3) * 0.05;
        level.add(block);

        const edge = new THREE.LineSegments(
          new THREE.EdgesGeometry(floorGeometry),
          createLineMaterial(towerIndex % 2 ? '#7795ff' : '#65dfff', 0.22, true),
        );
        edge.scale.copy(block.scale);
        level.add(edge);

        const ffn = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.28, 1.57),
          createGlassMaterial('#ad7fff', 0.24, { emissiveScale: 0.5, additive: true }),
        );
        ffn.position.x = floorIndex % 2 ? 0.55 : -0.55;
        level.add(ffn);

        const gate = new THREE.Mesh(
          gateGeometry,
          new THREE.MeshBasicMaterial({
            color: floorIndex % 2 ? '#b284ff' : '#69e9ff',
            transparent: true,
            opacity: 0.25,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        gate.rotation.y = Math.PI / 2;
        gate.position.z = 0.76;
        level.add(gate);
        gates.push(gate);

        for (let ledIndex = 0; ledIndex < 4; ledIndex += 1) {
          const led = new THREE.Mesh(
            ledGeometry,
            new THREE.MeshBasicMaterial({ color: '#537686', transparent: true, opacity: 0.45, depthWrite: false }),
          );
          led.position.set(-0.48 + ledIndex * 0.32, 0.21, 0.76);
          led.userData.phase = towerIndex * 0.33 + floorIndex * 0.68 + ledIndex * 0.2;
          level.add(led);
          leds.push(led);
        }
        tower.add(level);
        floors.push({ level, block, edge, ffn, floorIndex });
      }

      const headCluster = new THREE.Group();
      headCluster.position.y = 9.75;
      for (let headIndex = 0; headIndex < 6; headIndex += 1) {
        const headAngle = (headIndex / 6) * TAU;
        const head = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          createStandardMaterial(headIndex % 2 ? '#a983ff' : '#6feaff', {
            emissiveIntensity: 1.2,
            metalness: 0.3,
            roughness: 0.22,
          }),
        );
        head.position.set(Math.cos(headAngle) * 0.75, Math.sin(headAngle * 2) * 0.16, Math.sin(headAngle) * 0.75);
        headCluster.add(head);
      }
      tower.add(headCluster);

      const pulseMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 10, 8),
        new THREE.MeshBasicMaterial({
          color: '#e7fcff',
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      pulseMesh.position.y = 0.6;
      tower.add(pulseMesh);

      this.group.add(tower);
      this.towers.push({ tower, floors, leds, gates, headCluster, pulseMesh, towerIndex, angle });
    }
  }

  createResidualBridges() {
    for (let index = 0; index < this.towers.length; index += 1) {
      const next = (index + 1) % this.towers.length;
      const start = this.towers[index].tower.position.clone().add(new THREE.Vector3(0, 4.9, 0));
      const end = this.towers[next].tower.position.clone().add(new THREE.Vector3(0, 4.9, 0));
      const middle = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(19.2);
      middle.y = 6.6 + (index % 2) * 0.7;
      const curve = new THREE.CatmullRomCurve3([start, middle, end]);
      const tube = createTube(curve, 0.027, index % 2 ? '#987eff' : '#5bdff5', 0.14, 52);
      this.group.add(tube);
      const pulses = new PulseLine(curve, index % 2 ? '#b996ff' : '#a9f8ff', 2, 0.09);
      pulses.speed = 0.09 + index * 0.002;
      this.group.add(pulses.group);
      this.bridges.push({ tube, pulses, curve, index });
    }
  }

  setMode(mode) {
    this.mode = mode;
    const active = mode.active.includes('towers');
    this.towers.forEach((tower, towerIndex) => {
      tower.floors.forEach((floor, floorIndex) => {
        const color = (towerIndex + floorIndex) % 3 === 0 ? mode.secondary : mode.primary;
        floor.edge.material.color.set(color);
        floor.ffn.material.color.set(mode.secondary);
        floor.ffn.material.emissive.set(mode.secondary);
      });
      tower.gates.forEach((gate, gateIndex) => gate.material.color.set(gateIndex % 2 ? mode.secondary : mode.primary));
    });
    this.bridges.forEach((bridge, index) => {
      const color = index % 2 ? mode.secondary : mode.primary;
      bridge.tube.material.color.set(color);
      bridge.tube.material.emissive.set(color);
      bridge.pulses.setColor(color);
      bridge.tube.material.opacity = active ? 0.16 : 0.045;
    });
  }

  setDetailDensity(value) {
    this.detail = Math.max(0.1, Math.min(1, value));
    this.towers.forEach((tower) => {
      tower.floors.forEach((floor, floorIndex) => {
        floor.ffn.visible = this.detail > 0.35 || floorIndex % 2 === 0;
        floor.edge.visible = this.detail > 0.22;
      });
      tower.leds.forEach((led, index) => { led.visible = this.detail > 0.42 || index % 4 === 0; });
    });
    this.bridges.forEach((bridge, index) => {
      bridge.pulses.group.visible = this.detail > 0.25 || index % 2 === 0;
    });
  }

  boost() {
    this.activationBoost = 2.5;
  }

  update(delta, time) {
    if (this.activationBoost > 0 && delta > 0) this.activationBoost = Math.max(0, this.activationBoost - delta);
    const enabled = this.mode?.active.includes('towers') ?? true;
    const sequenceSpeed = enabled ? 0.82 * (this.mode?.tokenMultiplier ?? 1) : 0.18;
    const nextActive = Math.floor(time * sequenceSpeed) % this.towers.length;
    if (enabled && nextActive !== this.activeTowerIndex) {
      this.activeTowerIndex = nextActive;
      if (nextActive % 4 === 0) this.onEvent(`Layer tower ${String(nextActive + 1).padStart(2, '0')} activated.`, 'info');
    }
    this.activeTowerCount = enabled ? (this.mode?.id === 'fusion' || this.mode?.id === 'creative' ? 4 : 2) : 0;

    if (delta <= 0) return;
    this.towers.forEach((tower, towerIndex) => {
      const distance = (towerIndex - this.activeTowerIndex + this.towers.length) % this.towers.length;
      const towerActive = enabled && (distance === 0 || distance === 1 || (this.mode?.id === 'creative' && distance < 4));
      const activation = towerActive ? 1 : 0.08;
      const localPhase = (time * (0.7 + (this.mode?.tokenMultiplier ?? 1) * 0.25) + towerIndex * 0.11) % 1;
      tower.pulseMesh.position.y = 0.7 + localPhase * 8.5;
      tower.pulseMesh.material.opacity = enabled ? 0.25 + activation * 0.68 : 0.05;
      tower.pulseMesh.scale.setScalar(0.55 + activation * 1.15 + (this.activationBoost > 0 ? 0.9 : 0));
      tower.headCluster.rotation.y += delta * (towerActive ? 0.7 : 0.14);

      tower.floors.forEach((floor, floorIndex) => {
        const floorPhase = pulse(time, 2.8, towerIndex * 0.7 - floorIndex * 0.48);
        const floorActive = towerActive && floorPhase > 0.42;
        floor.block.material.emissive.set(floorActive ? (floorIndex % 2 ? this.mode.secondary : this.mode.primary) : '#183443');
        floor.block.material.emissiveIntensity = floorActive ? 1.5 + floorPhase * 1.8 : 0.12;
        floor.block.material.opacity = enabled ? 0.65 + activation * 0.22 : 0.28;
        floor.ffn.material.emissiveIntensity = floorActive ? 1.2 : 0.22;
        floor.level.scale.x = 1 + (floorActive ? floorPhase * 0.045 : 0);
      });

      tower.leds.forEach((led, ledIndex) => {
        const value = pulse(time, 4.2, led.userData.phase);
        led.material.color.set(value > 0.58 && towerActive ? this.mode.accent : '#3e6475');
        led.material.opacity = enabled ? 0.18 + value * 0.75 * activation : 0.12;
      });

      tower.gates.forEach((gate, gateIndex) => {
        gate.rotation.z += delta * (gateIndex % 2 ? -0.5 : 0.5) * (towerActive ? 2 : 0.45);
        gate.material.opacity = enabled ? 0.14 + activation * 0.55 : 0.08;
      });
    });

    this.bridges.forEach((bridge, index) => {
      const intensity = enabled ? 0.4 + pulse(time, 1.8, index) * 0.55 : 0.05;
      bridge.pulses.update(delta, time, this.mode?.tokenMultiplier ?? 1, intensity);
      bridge.tube.material.opacity = enabled ? 0.08 + intensity * 0.11 : 0.025;
    });
  }

  reset() {
    this.activeTowerIndex = -1;
    this.activationBoost = 0;
    this.towers.forEach((tower) => {
      tower.pulseMesh.position.y = 0.7;
      tower.headCluster.rotation.set(0, 0, 0);
      tower.floors.forEach((floor) => {
        floor.level.scale.set(1, 1, 1);
        floor.block.material.emissive.set('#183443');
        floor.block.material.emissiveIntensity = 0.12;
      });
    });
  }

  status() {
    const index = this.activeTowerIndex < 0 ? '--' : String(this.activeTowerIndex + 1).padStart(2, '0');
    return `LAYER ${index} · ${this.activeTowerCount} BLOCKS HOT`;
  }
}
