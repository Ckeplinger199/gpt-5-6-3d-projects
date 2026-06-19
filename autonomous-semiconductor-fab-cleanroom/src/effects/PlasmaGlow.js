import * as THREE from 'three';

export class PlasmaGlow {
  constructor({ color = 0xb84dff, radius = 0.72 } = {}) {
    this.group = new THREE.Group();
    this.active = false;
    this.time = 0;

    this.core = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 20),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.core.scale.y = 0.34;
    this.group.add(this.core);

    this.shell = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.25, 32, 20),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).offsetHSL(0.08, -0.2, 0.1),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    );
    this.shell.scale.y = 0.28;
    this.group.add(this.shell);

    this.light = new THREE.PointLight(color, 0, 7, 2);
    this.group.add(this.light);
  }

  setActive(active) {
    this.active = active;
    this.group.visible = active;
    if (!active) {
      this.core.material.opacity = 0;
      this.shell.material.opacity = 0;
      this.light.intensity = 0;
    }
  }

  update(dt, intensity = 1) {
    this.time += dt;
    if (!this.active) return;
    const flicker = 0.78 + Math.sin(this.time * 23) * 0.13 + Math.sin(this.time * 47) * 0.09;
    this.core.material.opacity = 0.56 * intensity * flicker;
    this.shell.material.opacity = 0.24 * intensity * flicker;
    this.light.intensity = 4.8 * intensity * flicker;
    this.core.rotation.y += dt * 1.8;
    this.shell.rotation.y -= dt * 1.1;
  }
}
