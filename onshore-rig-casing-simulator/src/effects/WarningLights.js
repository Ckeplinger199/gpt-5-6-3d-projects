import * as THREE from 'three';
import { cylinder, material } from '../utils/geometry.js';

const COLORS = {
  normal: { color: 0x4ad685, emissive: 0x146038 },
  caution: { color: 0xf5b820, emissive: 0x8a5b04 },
  alert: { color: 0xff5b45, emissive: 0x951f14 },
  estop: { color: 0xff2339, emissive: 0xb00016 },
};

export class WarningLights {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Warning beacons';
    this.mode = 'normal';
    this.beacons = [];
    const positions = [
      [-9, 10.6, -7.6],
      [9, 10.6, -7.6],
      [9, 10.6, 7.6],
      [-9, 10.6, 7.6],
      [0, 60.8, 0],
      [28.5, 3.4, 2.3],
      [-25, 5.2, 18],
    ];
    for (let index = 0; index < positions.length; index += 1) {
      const beaconGroup = new THREE.Group();
      beaconGroup.position.set(...positions[index]);
      const base = cylinder(0.25, 0.22, material('darkSteel'), 16);
      const lensMaterial = new THREE.MeshStandardMaterial({
        color: COLORS.normal.color,
        emissive: COLORS.normal.emissive,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.9,
      });
      const lens = cylinder(0.19, 0.38, lensMaterial, 18);
      lens.position.y = 0.3;
      const point = new THREE.PointLight(COLORS.normal.color, 0, 7, 2);
      point.position.y = 0.42;
      beaconGroup.add(base, lens, point);
      beaconGroup.userData = { lens, point, phase: index * 0.73 };
      this.beacons.push(beaconGroup);
      this.group.add(beaconGroup);
    }
  }

  setMode(mode) {
    this.mode = COLORS[mode] ? mode : 'normal';
    const config = COLORS[this.mode];
    const activeIntensity = this.mode === 'normal' ? 0.65 : 2.1;
    const pointIntensity = this.mode === 'normal' ? 0.15 : 1.35;
    for (const beacon of this.beacons) {
      beacon.userData.lens.material.color.setHex(config.color);
      beacon.userData.lens.material.emissive.setHex(config.emissive);
      beacon.userData.lens.material.emissiveIntensity = activeIntensity;
      beacon.userData.point.color.setHex(config.color);
      beacon.userData.point.intensity = pointIntensity;
    }
  }

  update(time) {
    const config = COLORS[this.mode];
    const rate = this.mode === 'normal' ? 1.2 : this.mode === 'caution' ? 2.6 : 4.8;
    for (const beacon of this.beacons) {
      const pulse = Math.sin(time * rate + beacon.userData.phase) > 0.15 ? 1 : 0.05;
      beacon.userData.lens.material.emissiveIntensity = (this.mode === 'normal' ? 0.65 : 2.1) * pulse;
      beacon.userData.point.intensity = (this.mode === 'normal' ? 0.15 : 1.35) * pulse;
      beacon.userData.lens.material.color.setHex(config.color);
    }
  }
}
