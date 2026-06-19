import * as THREE from 'three';

function createIconTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(7, 25, 35, 0.9)';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#54dfff';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 64, 35, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(84, 223, 255, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#eafbff';
  ctx.font = '700 52px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('i', 64, 63);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class Hotspots {
  constructor(app, layer) {
    this.app = app;
    this.layer = layer;
    this.tooltip = layer.querySelector('#hotspot-tooltip');
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.items = [];
    this.hovered = null;
    this.pinned = null;
    this.time = 0;
    this.iconTexture = createIconTexture();
    this._onMove = this._onMove.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._onClick = this._onClick.bind(this);
    app.renderer.domElement.addEventListener('pointermove', this._onMove);
    app.renderer.domElement.addEventListener('pointerleave', this._onLeave);
    app.renderer.domElement.addEventListener('click', this._onClick);
  }

  add({ id, title, position, status, focus = null }) {
    const material = new THREE.SpriteMaterial({
      map: this.iconTexture,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      sizeAttenuation: true,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.58, 0.58, 1);
    sprite.name = `Hotspot ${title}`;
    sprite.userData.hotspotId = id;
    this.app.scene.add(sprite);
    const item = { id, title, position, status, focus, sprite };
    this.items.push(item);
    this._updatePosition(item);
    return item;
  }

  _updatePosition(item) {
    const value = typeof item.position === 'function' ? item.position() : item.position;
    if (value) item.sprite.position.copy(value);
  }

  _pickAt(event) {
    const rect = this.app.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.app.camera);
    const hit = this.raycaster.intersectObjects(this.items.map((item) => item.sprite), false)[0];
    return hit ? this.items.find((candidate) => candidate.sprite === hit.object) || null : null;
  }

  _onMove(event) {
    this.hovered = this._pickAt(event);
    if (this.hovered) this._showTooltip(this.hovered, event.clientX, event.clientY);
    else if (!this.pinned) this._hideTooltip();
    this.app.renderer.domElement.style.cursor = this.hovered ? 'pointer' : 'grab';
  }

  _onLeave() {
    this.hovered = null;
    if (!this.pinned) this._hideTooltip();
  }

  _onClick(event) {
    const clicked = this._pickAt(event);
    if (!clicked) {
      this.pinned = null;
      this._hideTooltip();
      return;
    }
    this.hovered = clicked;
    this.pinned = this.pinned === clicked ? null : clicked;
    if (this.pinned) {
      const point = this.pinned.sprite.position.clone();
      this.app.focusOnPoint(point, this.pinned.focus);
      this._showTooltip(this.pinned, event.clientX, event.clientY, true);
    } else {
      this._hideTooltip();
    }
  }

  _showTooltip(item, clientX, clientY, pinned = false) {
    const rect = this.layer.getBoundingClientRect();
    this.tooltip.innerHTML = `
      <div class="hotspot-tooltip__eyebrow">${pinned ? 'PINNED ASSET' : 'LIVE HOTSPOT'}</div>
      <strong>${item.title}</strong>
      <span>${typeof item.status === 'function' ? item.status() : item.status}</span>`;
    this.tooltip.style.left = `${Math.min(rect.width - 230, Math.max(12, clientX - rect.left + 14))}px`;
    this.tooltip.style.top = `${Math.min(rect.height - 96, Math.max(58, clientY - rect.top + 14))}px`;
    this.tooltip.classList.add('is-visible');
  }

  _hideTooltip() {
    this.tooltip.classList.remove('is-visible');
  }

  update(dt) {
    this.time += dt;
    this.items.forEach((item, index) => {
      this._updatePosition(item);
      const pulse = 1 + Math.sin(this.time * 2.6 + index * 0.65) * 0.08;
      const selected = item === this.hovered || item === this.pinned;
      item.sprite.scale.setScalar((selected ? 0.76 : 0.58) * pulse);
      item.sprite.material.opacity = selected ? 1 : 0.72;
    });
    if (this.pinned) {
      const rect = this.app.renderer.domElement.getBoundingClientRect();
      const projected = this.pinned.sprite.position.clone().project(this.app.camera);
      const x = (projected.x * 0.5 + 0.5) * rect.width;
      const y = (-projected.y * 0.5 + 0.5) * rect.height;
      this._showTooltip(this.pinned, x + rect.left, y + rect.top, true);
    }
  }

  destroy() {
    this.app.renderer.domElement.removeEventListener('pointermove', this._onMove);
    this.app.renderer.domElement.removeEventListener('pointerleave', this._onLeave);
    this.app.renderer.domElement.removeEventListener('click', this._onClick);
    this.items.forEach((item) => {
      item.sprite.removeFromParent();
      item.sprite.material.dispose();
    });
    this.iconTexture.dispose();
  }
}
