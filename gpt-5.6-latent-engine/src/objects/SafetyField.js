import * as THREE from 'three';
import { createGlassMaterial, createLineMaterial, createStandardMaterial } from './primitives.js';
import { pulse, TAU } from '../utils/math.js';

export class SafetyField {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Safety Constraint Field';
    this.onEvent = onEvent;
    this.mode = null;
    this.modeActive = false;
    this.userVisible = true;
    this.emergency = false;
    this.interventions = 0;
    this.blockPulse = 0;
    this.autoTimer = 3.4;
    this.shells = [];
    this.nodes = [];
    this.barriers = [];
    this.createField();
  }

  createField() {
    const definitions = [
      [7.6, 1, 0.035],
      [8.8, 2, 0.025],
      [10.1, 1, 0.018],
    ];
    definitions.forEach(([radius, detail, opacity], index) => {
      const geometry = new THREE.IcosahedronGeometry(radius, detail);
      const shell = new THREE.Mesh(
        geometry,
        createGlassMaterial(index === 1 ? '#69e9ff' : '#68f5b0', opacity, {
          emissiveScale: 0.3,
          additive: true,
          transmission: 0,
        }),
      );
      shell.userData.speed = (index % 2 ? -1 : 1) * (0.025 + index * 0.018);
      shell.rotation.set(index * 0.4, index * 0.23, index * 0.17);
      shell.userData.baseRotation = shell.rotation.clone();
      this.group.add(shell);
      this.shells.push(shell);

      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), createLineMaterial(index === 1 ? '#69e9ff' : '#68f5b0', 0.07, true));
      wire.rotation.copy(shell.rotation);
      wire.userData.speed = -shell.userData.speed * 0.72;
      wire.userData.baseRotation = wire.rotation.clone();
      this.group.add(wire);
      this.shells.push(wire);
    });

    for (let index = 0; index < 18; index += 1) {
      const angle = (index / 18) * TAU;
      const phi = Math.acos(1 - 2 * ((index + 0.5) / 18));
      const radius = 8.25;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.15, 0),
        createStandardMaterial(index % 3 === 0 ? '#69e9ff' : '#68f5b0', {
          emissiveIntensity: 1.2,
          metalness: 0.28,
          roughness: 0.2,
        }),
      );
      node.position.set(
        Math.sin(phi) * Math.cos(angle) * radius,
        Math.cos(phi) * radius,
        Math.sin(phi) * Math.sin(angle) * radius,
      );
      node.lookAt(0, 0, 0);
      node.userData.phase = index * 0.58;
      this.group.add(node);
      this.nodes.push(node);
    }

    const directions = [
      new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1),
    ];
    directions.forEach((direction, index) => {
      const barrier = new THREE.Mesh(
        new THREE.CircleGeometry(2.1, 6),
        createGlassMaterial(index % 2 ? '#68f5b0' : '#69e9ff', 0.045, { emissiveScale: 0.5, additive: true }),
      );
      barrier.position.copy(direction).multiplyScalar(8.65);
      barrier.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
      barrier.userData.phase = index * 0.8;
      this.group.add(barrier);
      this.barriers.push(barrier);
    });
  }

  setMode(mode) {
    this.mode = mode;
    this.modeActive = mode.active.includes('safety');
    if (!this.emergency) {
      this.shells.forEach((shell, index) => {
        const color = index % 3 === 0 ? mode.accent : mode.primary;
        shell.material.color.set(color);
        shell.material.emissive?.set(color);
      });
      this.nodes.forEach((node, index) => node.material.emissive.set(index % 3 === 0 ? mode.primary : mode.accent));
      this.barriers.forEach((barrier, index) => {
        const color = index % 2 ? mode.accent : mode.primary;
        barrier.material.color.set(color);
        barrier.material.emissive.set(color);
      });
    }
    this.updateVisibility();
  }

  setVisible(visible) {
    this.userVisible = Boolean(visible);
    this.updateVisibility();
  }

  setEmergency(active) {
    this.emergency = Boolean(active);
    if (active) {
      this.group.visible = true;
      this.shells.forEach((shell) => {
        shell.material.color.set('#ff153d');
        shell.material.emissive?.set('#ff153d');
      });
      this.nodes.forEach((node) => node.material.emissive.set('#ff153d'));
      this.barriers.forEach((barrier) => {
        barrier.material.color.set('#ff153d');
        barrier.material.emissive.set('#ff153d');
      });
      this.blockPulse = 1;
    } else {
      if (this.mode) this.setMode(this.mode);
      this.updateVisibility();
    }
  }

  updateVisibility() {
    this.group.visible = this.emergency || this.modeActive || this.userVisible;
  }

  blockPath(manual = true) {
    this.interventions += 1;
    this.blockPulse = 2.6;
    if (manual) this.onEvent('Safety field blocked risky reasoning path.', 'warning');
  }

  update(delta, time) {
    if (!this.group.visible) return;
    if (this.blockPulse > 0 && delta > 0) this.blockPulse = Math.max(0, this.blockPulse - delta);
    if (this.modeActive && !this.emergency && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0) {
        this.blockPath(false);
        this.onEvent('Safety field blocked risky path; safe alternative routed.', 'warning');
        this.autoTimer = 5.8;
      }
    }
    if (delta <= 0) return;

    const active = this.modeActive ? 1 : 0.22;
    const pulseBoost = this.blockPulse > 0 ? 1 + (this.blockPulse / 2.6) * 2.2 : 1;
    this.shells.forEach((shell, index) => {
      shell.rotation.y += delta * shell.userData.speed * active * pulseBoost;
      shell.rotation.x += delta * shell.userData.speed * 0.32 * active;
      if (shell.material.opacity !== undefined) {
        shell.material.opacity = this.emergency
          ? 0.14 + pulse(time, 7, index) * 0.12
          : 0.012 + active * 0.03 + (this.blockPulse > 0 ? pulse(time, 6, index) * 0.12 : 0);
      }
    });

    this.nodes.forEach((node, index) => {
      node.rotation.y += delta * (index % 2 ? -0.7 : 0.7) * active;
      const value = pulse(time, this.emergency ? 8 : 2.8, node.userData.phase);
      node.scale.setScalar(0.55 + value * active * pulseBoost);
      node.material.emissiveIntensity = this.emergency ? 3.5 : 0.4 + active * value * 2.2 * pulseBoost;
    });

    this.barriers.forEach((barrier, index) => {
      barrier.rotation.z += delta * (index % 2 ? -0.3 : 0.3) * active;
      barrier.material.opacity = this.emergency
        ? 0.2 + pulse(time, 6.5, index) * 0.2
        : 0.02 + active * 0.05 + (this.blockPulse > 0 ? pulse(time, 5, barrier.userData.phase) * 0.28 : 0);
      const scale = 0.8 + (this.blockPulse > 0 ? pulse(time, 5, index) * 0.65 : 0.1);
      barrier.scale.setScalar(scale);
    });
  }

  reset() {
    this.interventions = 0;
    this.blockPulse = 0;
    this.autoTimer = 3.4;
    this.emergency = false;
    this.shells.forEach((shell) => shell.rotation.copy(shell.userData.baseRotation));
    if (this.mode) this.setMode(this.mode);
    this.updateVisibility();
  }

  status() {
    const state = this.emergency ? 'LOCKDOWN' : (this.modeActive ? 'ENFORCING' : 'MONITORING');
    return `${state} · ${this.interventions} BLOCKS`;
  }
}
