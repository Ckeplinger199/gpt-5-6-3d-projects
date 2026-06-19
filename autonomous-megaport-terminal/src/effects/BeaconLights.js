import * as THREE from 'three';

export class BeaconLight {
  constructor({ color = 0xffa33b, radius = 0.16, intensity = 1.1, rate = 2.2 } = {}) {
    this.group = new THREE.Group();
    this.rate = rate;
    this.intensity = intensity;
    this.enabled = true;
    this.phase = Math.random() * Math.PI * 2;

    this.material = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), this.material);
    this.point = new THREE.PointLight(color, 0, 5.5, 2);
    this.group.add(this.bulb, this.point);
  }

  setColor(color) {
    this.material.color.set(color);
    this.point.color.set(color);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.point.intensity = 0;
      this.bulb.scale.setScalar(0.8);
    }
  }

  update(time, alert = false) {
    if (!this.enabled) return;
    const pulse = alert
      ? (Math.sin(time * 8 + this.phase) > -0.1 ? 1 : 0.08)
      : 0.32 + Math.max(0, Math.sin(time * this.rate + this.phase)) * 0.68;
    this.point.intensity = this.intensity * pulse;
    this.bulb.scale.setScalar(0.84 + pulse * 0.22);
  }
}
