import * as THREE from 'three';

export class Hotspots {
  constructor(layer, hotspotDefinitions, { onFocus = () => {} } = {}) {
    this.layer = layer;
    this.hotspots = [];
    this.visible = true;
    this.labelsVisible = true;
    this.lastTextUpdate = 0;
    this.vector = new THREE.Vector3();

    hotspotDefinitions.forEach((definition) => {
      const element = document.createElement('button');
      element.type = 'button';
      element.className = 'hotspot';
      element.dataset.hotspot = definition.id;
      element.setAttribute('aria-label', `Focus ${definition.label}`);
      element.innerHTML = `<span class="hotspot-label">${definition.label}</span><span class="hotspot-status">STANDBY</span>`;
      element.addEventListener('click', () => onFocus(definition.camera, definition));
      layer.appendChild(element);
      this.hotspots.push({ definition, element, statusElement: element.querySelector('.hotspot-status') });
    });
  }

  setVisible(visible) {
    this.visible = Boolean(visible);
    this.layer.style.display = this.visible ? '' : 'none';
  }

  setLabelsVisible(visible) {
    this.labelsVisible = Boolean(visible);
    this.layer.classList.toggle('labels-hidden', !this.labelsVisible);
  }

  update(camera, renderer) {
    if (!this.visible) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const now = performance.now();
    const updateText = now - this.lastTextUpdate > 160;
    if (updateText) this.lastTextUpdate = now;

    this.hotspots.forEach(({ definition, element, statusElement }) => {
      definition.object.getWorldPosition(this.vector);
      const distance = camera.position.distanceTo(this.vector);
      this.vector.project(camera);
      const onScreen = this.vector.z > -1 && this.vector.z < 1 && Math.abs(this.vector.x) < 1.04 && Math.abs(this.vector.y) < 1.04 && distance < 112;
      if (!onScreen) {
        element.classList.remove('is-visible');
        return;
      }
      const projectedX = (this.vector.x * 0.5 + 0.5) * rect.width;
      const projectedY = (-this.vector.y * 0.5 + 0.5) * rect.height;
      const elementWidth = Math.max(10, element.offsetWidth || 116);
      const elementHeight = Math.max(10, element.offsetHeight || 33);
      const compactLayout = window.innerWidth <= 900;
      const minX = 14;
      const maxX = Math.max(minX, rect.width - elementWidth - 8);
      const minY = compactLayout ? 72 : 84;
      const maxY = Math.max(minY, rect.height - (compactLayout ? 146 : 76) - elementHeight * 0.5);
      const x = Math.max(minX, Math.min(maxX, projectedX));
      const y = Math.max(minY, Math.min(maxY, projectedY));
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.style.zIndex = String(Math.max(1, Math.round(100 - distance)));
      element.style.opacity = String(Math.max(0.35, Math.min(0.94, 1.05 - distance / 120)));
      element.classList.add('is-visible');
      element.classList.toggle('is-active', Boolean(definition.active?.()));
      if (updateText) statusElement.textContent = definition.status?.() || 'ONLINE';
    });
  }

  destroy() {
    this.hotspots.forEach(({ element }) => element.remove());
    this.hotspots.length = 0;
  }
}
