import * as THREE from 'three';
import { damp, lerp } from '../utils/math.js';

function createClampUnit(x, z, side, materials) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.52), materials.base);
  base.position.y = 0.14;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.52, 14), materials.metal);
  cylinder.position.set(0, 0.43, side * 0.06);
  cylinder.castShadow = true;
  group.add(cylinder);

  const slider = new THREE.Group();
  slider.position.set(0, 0.6, side * 0.18);
  group.add(slider);

  const armPivot = new THREE.Group();
  slider.add(armPivot);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.17), materials.arm);
  arm.position.y = 0.31;
  arm.castShadow = true;
  armPivot.add(arm);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.28), materials.jaw);
  jaw.position.set(0, 0.66, -side * 0.12);
  jaw.castShadow = true;
  armPivot.add(jaw);

  const indicatorMaterial = new THREE.MeshStandardMaterial({
    color: 0x6e5818,
    emissive: 0x1d1300,
    emissiveIntensity: 0.3,
    roughness: 0.24,
  });
  const indicator = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), indicatorMaterial);
  indicator.position.set(0.17, 0.28, side * 0.24);
  group.add(indicator);

  return { group, slider, armPivot, indicator, indicatorMaterial, side };
}

export class Clamps {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'ClampBanks';
    this.progress = 0;
    this.target = 0;
    this.positioning = false;
    this.flashTime = 0;

    const materials = {
      base: new THREE.MeshStandardMaterial({ color: 0x273238, metalness: 0.74, roughness: 0.4 }),
      arm: new THREE.MeshStandardMaterial({ color: 0xd6a41c, metalness: 0.48, roughness: 0.38 }),
      jaw: new THREE.MeshStandardMaterial({ color: 0x242b2f, metalness: 0.82, roughness: 0.31 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x8c999e, metalness: 0.92, roughness: 0.24 }),
    };
    this.materials = materials;
    this.units = [];

    for (const x of [-2.1, -0.72, 0.72, 2.1]) {
      for (const side of [-1, 1]) {
        const unit = createClampUnit(x, side * 1.36, side, materials);
        this.group.add(unit.group);
        this.units.push(unit);
      }
    }
  }

  setTarget(locked) {
    this.target = locked ? 1 : 0;
  }

  setPositioning(active) {
    this.positioning = active;
  }

  update(dt) {
    this.progress = damp(this.progress, this.target, 6.5, dt);
    this.flashTime += dt;
    for (const unit of this.units) {
      unit.slider.position.z = unit.side * lerp(0.22, -0.07, this.progress);
      unit.armPivot.rotation.x = unit.side * lerp(0.72, 0.04, this.progress);
      unit.armPivot.position.y = this.progress * 0.05;
      if (this.progress > 0.96) {
        unit.indicatorMaterial.color.setHex(0x4ade83);
        unit.indicatorMaterial.emissive.setHex(0x15924e);
        unit.indicatorMaterial.emissiveIntensity = 2.2;
      } else if (this.positioning) {
        const on = Math.sin(this.flashTime * 9) > 0;
        unit.indicatorMaterial.color.setHex(on ? 0xf2b82c : 0x6e5818);
        unit.indicatorMaterial.emissive.setHex(on ? 0xb36a08 : 0x1d1300);
        unit.indicatorMaterial.emissiveIntensity = on ? 2.4 : 0.3;
      } else {
        unit.indicatorMaterial.color.setHex(0x6e5818);
        unit.indicatorMaterial.emissive.setHex(0x1d1300);
        unit.indicatorMaterial.emissiveIntensity = 0.3;
      }
    }
  }

  get locked() {
    return this.progress > 0.96;
  }

  get released() {
    return this.progress < 0.04;
  }

  getWorldPositions() {
    return this.units.map((unit) => {
      const point = new THREE.Vector3();
      unit.group.getWorldPosition(point);
      return point;
    });
  }

  reset() {
    this.progress = 0;
    this.target = 0;
    this.positioning = false;
    this.units.forEach((unit) => {
      unit.slider.position.z = unit.side * 0.22;
      unit.armPivot.rotation.x = unit.side * 0.72;
    });
  }
}
