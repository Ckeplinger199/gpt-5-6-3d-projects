import * as THREE from 'three';
import { damp } from '../utils/math.js';

function zoneMesh(radius, color) {
  const geometry = new THREE.RingGeometry(radius * 0.78, radius, 64);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export class SafetyZones {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Live safety zones';
    this.wellZone = zoneMesh(5.2, 0xf5b820);
    this.wellZone.position.y = 8.83;
    this.catwalkZone = zoneMesh(5.6, 0x40d7e3);
    this.catwalkZone.position.set(23, 0.08, 0);
    this.catwalkZone.scale.z = 0.48;
    this.musterZone = zoneMesh(4.6, 0x4ad685);
    this.musterZone.position.set(-20, 0.09, -23);
    this.targetRing = zoneMesh(1.9, 0x40d7e3);
    this.targetRing.position.y = 8.86;
    this.targetRing.material.opacity = 0;
    this.group.add(this.wellZone, this.catwalkZone, this.musterZone, this.targetRing);
    this.wellIntensity = 0.16;
    this.targetWellIntensity = 0.16;
    this.catwalkIntensity = 0.12;
    this.targetCatwalkIntensity = 0.12;
    this.targetAlignmentIntensity = 0;
  }

  setState(state, alert = false) {
    this.targetWellIntensity = ['PICKUP_JOINT', 'HOIST_TO_FLOOR', 'STAB_CONNECTION', 'MAKEUP_CONNECTION', 'LOWER_CASING'].includes(state) ? 0.33 : 0.12;
    this.targetCatwalkIntensity = ['STAGE_CASING', 'PICKUP_JOINT'].includes(state) ? 0.34 : 0.1;
    this.targetAlignmentIntensity = state === 'STAB_CONNECTION' ? 0.55 : 0;
    const color = alert ? 0xff263d : state === 'MAKEUP_CONNECTION' ? 0xe86e25 : 0xf5b820;
    this.wellZone.material.color.setHex(color);
  }

  update(dt, time) {
    this.wellIntensity = damp(this.wellIntensity, this.targetWellIntensity, 6, dt);
    this.catwalkIntensity = damp(this.catwalkIntensity, this.targetCatwalkIntensity, 6, dt);
    this.wellZone.material.opacity = this.wellIntensity * (0.82 + Math.sin(time * 2.3) * 0.18);
    this.catwalkZone.material.opacity = this.catwalkIntensity * (0.82 + Math.sin(time * 2.1 + 1) * 0.18);
    this.targetRing.material.opacity = damp(this.targetRing.material.opacity, this.targetAlignmentIntensity, 7, dt);
    this.targetRing.rotation.z += dt * 0.4;
    this.musterZone.material.opacity = 0.14 + Math.sin(time * 1.8) * 0.025;
  }
}
