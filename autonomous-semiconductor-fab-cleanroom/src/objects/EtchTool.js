import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';
import { PlasmaGlow } from '../effects/PlasmaGlow.js';

export class EtchTool extends BaseTool {
  constructor(position = new THREE.Vector3(-3.2, 0, -6.3)) {
    super({
      id: 'etch',
      displayName: 'Plasma Etch Chamber',
      shortName: 'ETCH E12',
      category: 'process',
      position,
      accent: 0xb54cff,
      footprint: { width: 4.5, height: 3.6, depth: 4.2 },
      stopName: 'etch',
    });
    this.processDuration = 8;
    this.waferLocalPosition = new THREE.Vector3(-0.25, 1.62, 1.28);

    this.chamber = new THREE.Group();
    this.chamber.position.set(-0.2, 2.0, 1.42);
    const chamberBody = this._cylinder(1.05, 1.05, 1.65, this.materials.steel, new THREE.Vector3(0, 0, 0), new THREE.Euler(Math.PI / 2, 0, 0), this.chamber, 40);
    chamberBody.castShadow = true;
    const inner = this._cylinder(0.82, 0.82, 0.2, this.materials.black, new THREE.Vector3(0, 0, 0.88), new THREE.Euler(Math.PI / 2, 0, 0), this.chamber, 40);
    inner.material.emissive = new THREE.Color(0x210632);
    inner.material.emissiveIntensity = 0.2;
    this.doorPivot = new THREE.Group();
    this.doorPivot.position.set(-1.08, 0, 0.97);
    const door = this._cylinder(1.04, 1.04, 0.18, this.materials.dark, new THREE.Vector3(1.08, 0, 0), new THREE.Euler(Math.PI / 2, 0, 0), this.doorPivot, 40);
    const doorRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.08, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0x9746c6, emissive: 0x6c1ba2, emissiveIntensity: 0.5, metalness: 0.54, roughness: 0.25 }),
    );
    doorRing.position.set(1.08, 0, 0.12);
    this.doorPivot.add(doorRing);
    this.chamber.add(this.doorPivot);
    this.group.add(this.chamber);

    this.plasma = new PlasmaGlow({ color: 0xb646ff, radius: 0.72 });
    this.plasma.group.position.set(-0.2, 2.0, 2.34);
    this.plasma.group.rotation.x = Math.PI / 2;
    this.group.add(this.plasma.group);

    // Gas manifold and labeled lines.
    const lineColors = [0x56b9e8, 0xf1b83e, 0x64d994, 0xd86b88];
    lineColors.forEach((color, index) => {
      const material = new THREE.MeshStandardMaterial({ color, metalness: 0.58, roughness: 0.32 });
      const line = this._cylinder(0.045, 0.045, 2.2, material, new THREE.Vector3(-1.55 + index * 0.22, 3.05, -0.25), new THREE.Euler(0, 0, Math.PI / 2), this.group, 14);
      line.castShadow = true;
      const valve = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 18), this.materials.dark);
      valve.position.set(-0.55, 3.05 + (index % 2) * 0.16, -0.25 + index * 0.06);
      valve.rotation.x = Math.PI / 2;
      this.group.add(valve);
    });

    this.rfCoil = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.045, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xc95eff, emissive: 0x7a21bb, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.25 }),
    );
    this.rfCoil.position.set(-0.2, 2.0, 2.26);
    this.group.add(this.rfCoil);
    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  startProcess(recipe = 'RIE-SiN-42', duration = 8) {
    const started = super.startProcess(recipe, duration);
    if (started) this.plasma.setActive(true);
    return started;
  }

  update(dt) {
    super.update(dt);
    const targetDoor = this.busy ? 0 : -0.7;
    this.doorPivot.rotation.y += (targetDoor - this.doorPivot.rotation.y) * (1 - Math.exp(-dt * 3.2));
    this.plasma.setActive(this.busy);
    this.plasma.update(dt, 0.55 + this.progress * 0.45);
    if (this.busy) {
      this.rfCoil.rotation.z += dt * 0.9;
      this.rfCoil.material.emissiveIntensity = 0.7 + Math.sin(this.time * 18) * 0.25;
    } else {
      this.rfCoil.material.emissiveIntensity = 0.18;
    }
  }

  reset() {
    super.reset();
    this.plasma.setActive(false);
    this.doorPivot.rotation.y = -0.7;
  }
}
