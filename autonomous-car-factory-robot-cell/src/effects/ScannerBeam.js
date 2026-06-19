import * as THREE from 'three';
import { orientCylinderBetween } from '../utils/animation.js';
import { lerp } from '../utils/math.js';

export class ScannerBeam {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'ScannerEffects';
    scene.add(this.group);
    this.active = false;
    this.mode = 'alignment';
    this.elapsed = 0;
    this.sweep = 0;
    this.carX = 0;

    this.beamMaterial = new THREE.MeshBasicMaterial({
      color: 0x4bd4ff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.045, 1, 12), this.beamMaterial);
    this.group.add(this.beam);

    this.targetGlowMaterial = new THREE.MeshBasicMaterial({
      color: 0x69e1ff,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.targetGlow = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.15, 28), this.targetGlowMaterial);
    this.targetGlow.rotation.x = -Math.PI / 2;
    this.group.add(this.targetGlow);

    this.sheetMaterial = new THREE.MeshBasicMaterial({
      color: 0x2ebeea,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.scanSheet = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.65, 2.5), this.sheetMaterial);
    this.scanSheet.position.y = 1.55;
    this.group.add(this.scanSheet);

    this.pulseRings = [];
    for (let i = 0; i < 4; i += 1) {
      const material = this.targetGlowMaterial.clone();
      material.opacity = 0;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 30), material);
      ring.rotation.x = Math.PI / 2;
      ring.visible = false;
      this.group.add(ring);
      this.pulseRings.push(ring);
    }

    this.origin = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.group.visible = false;
  }

  setActive(active, mode = this.mode) {
    this.active = active;
    this.mode = mode;
    this.group.visible = active;
    if (active) this.setMode(mode);
  }

  setMode(mode) {
    this.mode = mode;
    const inspection = mode === 'inspection';
    this.beamMaterial.color.setHex(inspection ? 0x58e59a : 0x4bd4ff);
    this.targetGlowMaterial.color.setHex(inspection ? 0x58e59a : 0x69e1ff);
    this.sheetMaterial.color.setHex(inspection ? 0x3bd584 : 0x2ebeea);
    this.pulseRings.forEach((ring) => ring.material.color.copy(this.targetGlowMaterial.color));
  }

  setOriginTarget(origin, target) {
    this.origin.copy(origin);
    this.target.copy(target);
    orientCylinderBetween(this.beam, origin, target);
    this.targetGlow.position.copy(target);
    this.targetGlow.lookAt(origin);
  }

  setSweep(progress, carX = 0) {
    this.sweep = progress;
    this.carX = carX;
    this.scanSheet.position.x = carX + lerp(-2.65, 2.65, progress);
  }

  update(dt) {
    if (!this.active) return;
    this.elapsed += dt;
    const flicker = 0.72 + Math.sin(this.elapsed * 28) * 0.16;
    this.beamMaterial.opacity = 0.42 * flicker;
    this.targetGlowMaterial.opacity = 0.58 + Math.sin(this.elapsed * 17) * 0.2;
    this.targetGlow.scale.setScalar(0.85 + Math.sin(this.elapsed * 14) * 0.16);
    this.sheetMaterial.opacity = 0.1 + Math.max(0, Math.sin(this.elapsed * 11)) * 0.11;

    this.pulseRings.forEach((ring, index) => {
      const phase = (this.elapsed * 0.92 + index / this.pulseRings.length) % 1;
      ring.visible = true;
      ring.position.copy(this.target);
      ring.scale.setScalar(0.4 + phase * 4.5);
      ring.material.opacity = (1 - phase) * 0.48;
    });
  }

  reset() {
    this.active = false;
    this.group.visible = false;
    this.elapsed = 0;
    this.sweep = 0;
  }
}
