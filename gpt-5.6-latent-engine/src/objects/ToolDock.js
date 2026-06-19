import * as THREE from 'three';
import { SignalBeam } from '../effects/SignalBeams.js';
import { createBeam, createGlassMaterial, createLineMaterial, createStandardMaterial, createTextSprite } from './primitives.js';
import { pulse, TAU } from '../utils/math.js';

const TOOLS = Object.freeze([
  { id: 'browser/search', label: 'BROWSER', color: '#69e9ff', shape: 'sphere' },
  { id: 'code execution', label: 'CODE EXEC', color: '#70f4b0', shape: 'cube' },
  { id: 'file system', label: 'FILES', color: '#ffd36f', shape: 'stack' },
  { id: 'vision', label: 'VISION', color: '#ff70c9', shape: 'eye' },
  { id: 'planning', label: 'PLANNER', color: '#b184ff', shape: 'diamond' },
  { id: 'verification', label: 'VERIFY', color: '#ff7d88', shape: 'shield' },
]);

export class ToolDock {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Tool Dock';
    this.group.position.set(18, 0, -13);
    this.onEvent = onEvent;
    this.modules = [];
    this.mode = null;
    this.active = false;
    this.activeModuleIndex = -1;
    this.callTimer = 0;
    this.autoTimer = 1.8;
    this.totalCalls = 0;
    this.toolCallsActive = 0;
    this.detail = 0.66;
    this.createDock();
  }

  createDock() {
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.7, 1.4, 12),
      createGlassMaterial('#67f3b1', 0.24, { emissiveScale: 0.52, metalness: 0.65 }),
    );
    hub.rotation.x = Math.PI / 2;
    this.group.add(hub);
    this.hub = hub;

    this.hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.12, 8, 88),
      createGlassMaterial('#69e9ff', 0.28, { emissiveScale: 0.72, additive: true }),
    );
    this.hubRing.rotation.x = Math.PI / 2;
    this.group.add(this.hubRing);

    const centralNode = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 2),
      createStandardMaterial('#67f3b1', { emissiveIntensity: 2.1, metalness: 0.24, roughness: 0.18 }),
    );
    this.group.add(centralNode);
    this.centralNode = centralNode;

    TOOLS.forEach((definition, index) => {
      const angle = (index / TOOLS.length) * TAU;
      const module = new THREE.Group();
      module.position.set(Math.cos(angle) * 5.4, Math.sin(angle * 2) * 1.1, Math.sin(angle) * 5.4);
      module.lookAt(0, module.position.y, 0);
      module.userData.angle = angle;
      module.userData.active = false;

      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.55, 1.35),
        createGlassMaterial(definition.color, 0.2, { emissiveScale: 0.28, metalness: 0.72, roughness: 0.26 }),
      );
      module.add(housing);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(housing.geometry), createLineMaterial(definition.color, 0.42, true));
      module.add(edges);

      const icon = this.createIcon(definition.shape, definition.color);
      icon.position.z = 0.82;
      module.add(icon);

      const label = createTextSprite(definition.label, definition.color, {
        fontSize: 25,
        padding: 8,
        scale: 0.007,
        opacity: 0.75,
      });
      label.position.set(0, -1.15, 0.72);
      module.add(label);

      const statusLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 7),
        new THREE.MeshBasicMaterial({ color: '#45616d', transparent: true, opacity: 0.52, depthWrite: false }),
      );
      statusLight.position.set(0.82, 0.5, 0.72);
      module.add(statusLight);

      const arm = this.createArm(module.position, definition.color, index);
      this.group.add(arm.group);
      this.group.add(module);
      this.modules.push({ ...definition, module, housing, edges, icon, label, statusLight, arm });
    });

    this.coreConduit = new SignalBeam([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-5, 4, 4),
      new THREE.Vector3(-12, 3, 9),
      new THREE.Vector3(-18, 0, 13),
    ], '#67f3b1', { radius: 0.055, opacity: 0.2, pulseCount: 8, pulseSize: 0.13, speed: 0.13 });
    this.group.add(this.coreConduit.group);
  }

  createArm(modulePosition, color, index) {
    const group = new THREE.Group();
    const start = modulePosition.clone().multiplyScalar(0.86);
    const elbow = modulePosition.clone().multiplyScalar(0.53);
    elbow.y += index % 2 ? 1.45 : -1.05;
    const end = new THREE.Vector3(1.7 * Math.cos(modulePosition.x), 0, 1.7 * Math.sin(modulePosition.z));
    end.set(modulePosition.x * 0.28, 0, modulePosition.z * 0.28);

    const segmentA = createBeam(start, elbow, color, 0.11, 0.32);
    const segmentB = createBeam(elbow, end, color, 0.09, 0.32);
    group.add(segmentA, segmentB);
    const jointMaterial = createStandardMaterial(color, { emissiveIntensity: 0.72, metalness: 0.72, roughness: 0.22 });
    const jointA = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), jointMaterial.clone());
    jointA.position.copy(elbow);
    group.add(jointA);
    const jointB = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), jointMaterial.clone());
    jointB.position.copy(end);
    group.add(jointB);
    group.userData.baseRotation = group.rotation.clone();
    return { group, segmentA, segmentB, jointA, jointB };
  }

  createIcon(shape, color) {
    const material = createStandardMaterial(color, { emissiveIntensity: 1.7, metalness: 0.22, roughness: 0.18, colorScale: 0.8 });
    const group = new THREE.Group();
    if (shape === 'sphere') {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), material);
      group.add(globe);
      for (let index = 0; index < 2; index += 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 5, 28), material.clone());
        ring.rotation.set(index * 1.2, Math.PI / 2, 0);
        group.add(ring);
      }
    } else if (shape === 'cube') {
      group.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), material));
    } else if (shape === 'stack') {
      for (let index = 0; index < 3; index += 1) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 0.58), material.clone());
        plate.position.y = (index - 1) * 0.27;
        group.add(plate);
      }
    } else if (shape === 'eye') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.1, 8, 28), material);
      ring.scale.y = 0.58;
      group.add(ring);
      group.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), material.clone()));
    } else if (shape === 'diamond') {
      group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), material));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 6, 30), material.clone());
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    } else {
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.34, 0.16, 6), material);
      shield.rotation.x = Math.PI / 2;
      group.add(shield);
      const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), material.clone());
      crossA.position.z = 0.15;
      group.add(crossA);
      const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.12), material.clone());
      crossB.position.z = 0.15;
      group.add(crossB);
    }
    return group;
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('tools');
    this.hub.material.color.set(mode.primary);
    this.hub.material.emissive.set(mode.primary);
    this.hubRing.material.color.set(mode.secondary);
    this.hubRing.material.emissive.set(mode.secondary);
    this.centralNode.material.emissive.set(mode.accent);
    this.coreConduit.setColor(mode.accent);
    this.coreConduit.intensity = this.active ? 1 : 0.12;
  }

  setDetailDensity(value) {
    this.detail = Math.max(0.1, Math.min(1, Number(value)));
    this.modules.forEach((module, index) => {
      module.label.visible = this.detail > 0.3;
      module.edges.visible = this.detail > 0.22 || index % 2 === 0;
    });
  }

  triggerCall(toolId = null, manual = true) {
    let index = toolId ? this.modules.findIndex((module) => module.id === toolId) : (this.activeModuleIndex + 1) % this.modules.length;
    if (index < 0) index = 0;
    this.activeModuleIndex = index;
    this.callTimer = 3.1;
    this.toolCallsActive = 1;
    this.totalCalls += 1;
    this.modules.forEach((module, moduleIndex) => { module.module.userData.active = moduleIndex === index; });
    if (manual) this.onEvent(`Tool call dispatched: ${this.modules[index].id}.`, 'accent');
    return this.modules[index].id;
  }

  update(delta, time) {
    if (this.active && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0 && this.callTimer <= 0) {
        const tool = this.triggerCall(null, false);
        this.onEvent(`Agent dock connected: ${tool}.`, 'accent');
        this.autoTimer = 5.4;
      }
    }

    if (this.callTimer > 0 && delta > 0) {
      this.callTimer -= delta;
      if (this.callTimer <= 0) {
        const module = this.modules[this.activeModuleIndex];
        this.toolCallsActive = 0;
        module.module.userData.active = false;
        this.onEvent(`Tool result returned: ${module.id}.`, 'success');
      }
    }

    if (delta > 0) {
      this.hubRing.rotation.z += delta * (this.active ? 0.42 : 0.08);
      this.centralNode.rotation.x += delta * 0.2;
      this.centralNode.rotation.y -= delta * (this.active ? 0.62 : 0.14);
    }
    this.hub.material.opacity = this.active ? 0.3 : 0.1;
    this.hubRing.material.opacity = this.active ? 0.46 : 0.1;
    this.centralNode.material.emissiveIntensity = this.active ? 2.2 + pulse(time, 2.4) * 1.5 : 0.5;

    this.modules.forEach((module, index) => {
      const isActive = module.module.userData.active;
      const factor = isActive ? 1 : (this.active ? 0.22 : 0.08);
      module.housing.material.opacity = 0.1 + factor * 0.38;
      module.housing.material.emissiveIntensity = isActive ? 1.5 : 0.18;
      module.statusLight.material.color.set(isActive ? module.color : '#45616d');
      module.statusLight.material.opacity = isActive ? 1 : 0.38;
      module.statusLight.scale.setScalar(0.75 + factor * pulse(time, 4, index) * 1.2);
      module.label.material.opacity = isActive ? 1 : (this.active ? 0.5 : 0.2);
      if (delta > 0) {
        module.icon.rotation.y += delta * (isActive ? 1.2 : 0.18);
        module.arm.group.rotation.y = Math.sin(time * 0.7 + index) * 0.025 * factor;
        module.arm.jointA.rotation.y += delta * factor;
      }
      module.arm.segmentA.material.opacity = 0.08 + factor * 0.65;
      module.arm.segmentB.material.opacity = 0.08 + factor * 0.65;
      module.arm.jointA.material.emissiveIntensity = 0.3 + factor * 2.3;
      module.arm.jointB.material.emissiveIntensity = 0.3 + factor * 2.3;
    });

    this.coreConduit.intensity = this.toolCallsActive ? 1.5 : (this.active ? 0.5 : 0.08);
    this.coreConduit.update(delta, time, this.active ? 1.4 : 0.3);
  }

  reset() {
    this.activeModuleIndex = -1;
    this.callTimer = 0;
    this.autoTimer = 1.8;
    this.toolCallsActive = 0;
    this.totalCalls = 0;
    this.modules.forEach((module) => {
      module.module.userData.active = false;
      module.icon.rotation.set(0, 0, 0);
      module.arm.group.rotation.copy(module.arm.group.userData.baseRotation);
    });
  }

  status() {
    const active = this.activeModuleIndex >= 0 && this.toolCallsActive ? this.modules[this.activeModuleIndex].label : 'STANDBY';
    return `${active} · ${this.totalCalls} CALLS`;
  }
}
