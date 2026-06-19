import * as THREE from 'three';

const colors = [0x57dfff, 0x70e6a8, 0xffc86b, 0xb68cff, 0xff7c80, 0x6fa8ff];

export class RouteLines {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'Active route highlights';
    this.lines = new Map();
    scene.add(this.group);
  }

  setRoute(id, points, colorIndex = 0) {
    this.clear(id);
    if (!points || points.length < 2) return;
    const positions = [];
    for (const point of points) positions.push(point.x, 0.085, point.z);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineDashedMaterial({
      color: colors[colorIndex % colors.length],
      transparent: true,
      opacity: 0.72,
      dashSize: 2.2,
      gapSize: 1.1,
      depthWrite: false,
      toneMapped: false,
    });
    const line = new THREE.Line(geometry, material);
    line.computeLineDistances();
    line.renderOrder = 3;
    this.group.add(line);
    this.lines.set(id, line);
  }

  clear(id) {
    const line = this.lines.get(id);
    if (!line) return;
    this.group.remove(line);
    line.geometry.dispose();
    line.material.dispose();
    this.lines.delete(id);
  }

  update(time) {
    for (const [index, line] of [...this.lines.values()].entries()) {
      line.material.dashOffset = -(time * (1.8 + index * 0.08));
      line.material.opacity = 0.53 + Math.sin(time * 2 + index) * 0.13;
    }
  }
}
