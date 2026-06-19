import * as THREE from 'three';

export class DefectMap {
  constructor({ radius = 0.65, color = 0x56dfff } = {}) {
    this.group = new THREE.Group();
    this.radius = radius;
    this.defects = [];

    this.disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 64),
      new THREE.MeshBasicMaterial({ color: 0x0b2633, transparent: true, opacity: 0.82, side: THREE.DoubleSide }),
    );
    this.group.add(this.disc);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.96, radius, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
    );
    ring.position.z = 0.008;
    this.group.add(ring);

    const vertices = [];
    for (let i = -4; i <= 4; i += 1) {
      const p = (i / 4.5) * radius;
      const span = Math.sqrt(Math.max(0, radius * radius - p * p)) * 0.92;
      vertices.push(-span, p, 0.012, span, p, 0.012);
      vertices.push(p, -span, 0.012, p, span, 0.012);
    }
    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    this.grid = new THREE.LineSegments(
      gridGeometry,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.24 }),
    );
    this.group.add(this.grid);

    this.markerGroup = new THREE.Group();
    this.group.add(this.markerGroup);
  }

  setDefects(defects = []) {
    this.defects = defects;
    this.markerGroup.clear();
    for (const defect of defects) {
      const marker = new THREE.Mesh(
        new THREE.CircleGeometry(0.032 + (defect.severity || 0) * 0.012, 16),
        new THREE.MeshBasicMaterial({
          color: defect.critical ? 0xff4058 : 0xffbd43,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
        }),
      );
      marker.position.set(defect.x, defect.z, 0.018);
      this.markerGroup.add(marker);
    }
  }

  update(dt) {
    this.markerGroup.children.forEach((marker, index) => {
      const s = 0.9 + Math.sin(performance.now() * 0.006 + index) * 0.22;
      marker.scale.setScalar(s);
    });
    this.grid.rotation.z += dt * 0.025;
  }
}
