import * as THREE from 'three';

export class Hotspots {
  constructor(layer, camera, renderer) {
    this.layer = layer;
    this.camera = camera;
    this.renderer = renderer;
    this.items = [];
    this.projected = new THREE.Vector3();
    this.cameraDirection = new THREE.Vector3();
    this.toPoint = new THREE.Vector3();
  }

  add(label, source, offset = new THREE.Vector3(), detail = '') {
    const element = document.createElement('div');
    element.className = 'hotspot';
    element.tabIndex = 0;
    element.setAttribute('role', 'note');
    element.innerHTML = `<i></i><span><strong>${label}</strong>${detail ? `<small>${detail}</small>` : ''}</span>`;
    element.setAttribute('aria-label', label);
    this.layer.appendChild(element);
    this.items.push({ label, source, offset: offset.clone(), element, world: new THREE.Vector3() });
    return element;
  }

  resolveWorld(item) {
    if (typeof item.source === 'function') {
      item.source(item.world);
    } else if (item.source?.isObject3D) {
      item.source.getWorldPosition(item.world);
    } else if (item.source?.isVector3) {
      item.world.copy(item.source);
    }
    item.world.add(item.offset);
    return item.world;
  }

  update() {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.camera.getWorldDirection(this.cameraDirection);
    for (const item of this.items) {
      const world = this.resolveWorld(item);
      this.toPoint.copy(world).sub(this.camera.position);
      const inFront = this.cameraDirection.dot(this.toPoint) > 0;
      this.projected.copy(world).project(this.camera);
      const visible = inFront
        && this.projected.z > -1
        && this.projected.z < 1
        && Math.abs(this.projected.x) < 1.08
        && Math.abs(this.projected.y) < 1.08;
      item.element.hidden = !visible;
      if (!visible) continue;
      const x = (this.projected.x * 0.5 + 0.5) * rect.width + rect.left;
      const y = (-this.projected.y * 0.5 + 0.5) * rect.height + rect.top;
      item.element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const distance = this.camera.position.distanceTo(world);
      item.element.style.setProperty('--distance-opacity', String(Math.max(0.32, Math.min(1, 15 / distance))));
    }
  }
}
