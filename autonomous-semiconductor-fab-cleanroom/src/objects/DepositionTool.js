import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';
import { PlasmaGlow } from '../effects/PlasmaGlow.js';

export class DepositionTool extends BaseTool {
  constructor(position = new THREE.Vector3(5.1, 0, -6.3)) {
    super({
      id: 'deposition',
      displayName: 'Deposition / CVD Tool',
      shortName: 'CVD D04',
      category: 'process',
      position,
      accent: 0x39dbe7,
      footprint: { width: 5.0, height: 3.7, depth: 4.2 },
      stopName: 'deposition',
    });
    this.processDuration = 9;
    this.currentThickness = 0;
    this.targetThickness = 48;
    this.waferLocalPosition = new THREE.Vector3(-0.15, 1.5, 1.32);
    this.chambers = [];

    for (let index = 0; index < 3; index += 1) {
      const chamber = new THREE.Group();
      chamber.position.set(-1.45 + index * 1.45, 2.12, 1.5);
      const body = this._cylinder(0.68, 0.68, 1.05, this.materials.steel, new THREE.Vector3(0, 0, 0), new THREE.Euler(Math.PI / 2, 0, 0), chamber, 32);
      body.castShadow = true;
      const door = this._cylinder(0.63, 0.63, 0.14, this.materials.dark, new THREE.Vector3(0, 0, 0.6), new THREE.Euler(Math.PI / 2, 0, 0), chamber, 32);
      door.castShadow = true;
      const ringMaterial = new THREE.MeshStandardMaterial({
        color: index === 1 ? 0x58e8f2 : 0x65747b,
        emissive: index === 1 ? 0x1fa6ba : 0x000000,
        emissiveIntensity: index === 1 ? 0.5 : 0,
        metalness: 0.58,
        roughness: 0.28,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.055, 10, 40), ringMaterial);
      ring.position.z = 0.69;
      chamber.add(ring);
      this.group.add(chamber);
      this.chambers.push({ group: chamber, ring });
    }

    this.glow = new PlasmaGlow({ color: 0x3ee2e9, radius: 0.48 });
    this.glow.group.position.set(0, 2.12, 2.22);
    this.glow.group.rotation.x = Math.PI / 2;
    this.group.add(this.glow.group);

    // Utility pipe forest.
    const colors = [0x46a9cf, 0xf3bd38, 0x44b68e];
    for (let index = 0; index < 6; index += 1) {
      const material = new THREE.MeshStandardMaterial({ color: colors[index % colors.length], metalness: 0.58, roughness: 0.31 });
      this._cylinder(0.045, 0.045, 2.8, material, new THREE.Vector3(-2.0 + index * 0.18, 2.2, -1.8 + index * 0.02), null, this.group, 14);
      const elbow = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 22, Math.PI / 2), material);
      elbow.position.set(-2 + index * 0.18, 3.55, -1.62);
      elbow.rotation.set(Math.PI / 2, 0, Math.PI / 2);
      this.group.add(elbow);
    }

    this.massFlowLights = [];
    for (let index = 0; index < 5; index += 1) {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.07, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x3ee8a0, emissive: 0x20c681, emissiveIntensity: 1.4 }),
      );
      light.position.set(-1.8 + index * 0.35, 0.82, 2.15);
      this.group.add(light);
      this.massFlowLights.push(light);
    }
    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  startProcess(recipe = 'PECVD-ILD-48NM', duration = 9) {
    this.targetThickness = recipe.includes('100') ? 100 : recipe.includes('25') ? 25 : 48;
    this.currentThickness = 0;
    const started = super.startProcess(recipe, duration);
    if (started) this.glow.setActive(true);
    return started;
  }

  update(dt) {
    super.update(dt);
    this.currentThickness = this.progress * this.targetThickness;
    this.glow.setActive(this.busy);
    this.glow.update(dt, 0.55 + this.progress * 0.45);
    this.chambers.forEach(({ ring }, index) => {
      const active = this.busy && index === 1;
      ring.material.emissiveIntensity = active ? 0.8 + Math.sin(this.time * 15) * 0.2 : 0.08;
      ring.rotation.z += dt * (active ? 0.8 : 0.08);
    });
    this.massFlowLights.forEach((light, index) => {
      light.material.emissiveIntensity = this.busy
        ? 0.7 + Math.sin(this.time * 8 + index) * 0.65
        : 0.35;
    });
  }

  reset() {
    super.reset();
    this.currentThickness = 0;
    this.glow.setActive(false);
  }
}
