import * as THREE from 'three';

export class ScannerBeam {
  constructor({ color = 0x59dfff, width = 1.8, depth = 0.04, height = 1.4, vertical = true } = {}) {
    this.group = new THREE.Group();
    this.color = color;
    this.active = false;
    this.progress = 0;
    this.time = 0;

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.sheet = new THREE.Mesh(
      vertical ? new THREE.PlaneGeometry(width, height) : new THREE.PlaneGeometry(width, depth),
      material,
    );
    if (!vertical) this.sheet.rotation.x = -Math.PI / 2;
    this.group.add(this.sheet);

    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.core = new THREE.Mesh(new THREE.BoxGeometry(width * 0.95, 0.018, 0.018), coreMaterial);
    if (vertical) this.core.rotation.z = Math.PI / 2;
    this.group.add(this.core);

    this.light = new THREE.PointLight(color, 0, 5.5, 2);
    this.group.add(this.light);
  }

  setActive(active) {
    this.active = active;
    this.group.visible = active;
    if (!active) {
      this.sheet.material.opacity = 0;
      this.core.material.opacity = 0;
      this.light.intensity = 0;
    }
  }

  update(dt, progress = this.progress) {
    this.time += dt;
    this.progress = progress;
    if (!this.active) return;
    const flicker = 0.82 + Math.sin(this.time * 34) * 0.12 + Math.sin(this.time * 11) * 0.06;
    this.sheet.material.opacity = 0.26 * flicker;
    this.core.material.opacity = 0.92 * flicker;
    this.light.intensity = 2.6 * flicker;
  }
}
