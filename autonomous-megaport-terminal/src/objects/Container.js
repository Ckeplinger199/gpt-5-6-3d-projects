import * as THREE from 'three';
import { hashString } from '../utils/math.js';

const bodyGeometryCache = new Map();
const ribGeometry = new THREE.BoxGeometry(0.09, 2.08, 0.055);
const cornerGeometry = new THREE.BoxGeometry(0.32, 0.32, 0.32);
const endBarGeometry = new THREE.BoxGeometry(0.08, 2.12, 0.08);
const colorMaterialCache = new Map();

function getBodyGeometry(length, height, width) {
  const key = `${length}-${height}-${width}`;
  if (!bodyGeometryCache.has(key)) bodyGeometryCache.set(key, new THREE.BoxGeometry(length, height, width));
  return bodyGeometryCache.get(key);
}

function getBodyMaterial(color) {
  const key = String(color);
  if (!colorMaterialCache.has(key)) {
    colorMaterialCache.set(key, new THREE.MeshStandardMaterial({
      color,
      metalness: 0.32,
      roughness: 0.62,
    }));
  }
  return colorMaterialCache.get(key);
}

function drawLabel(canvas, container) {
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#e7ecef';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#10171c';
  context.font = '700 42px ui-monospace, monospace';
  context.fillText(container.id, 22, 52);
  context.font = '600 22px ui-monospace, monospace';
  context.fillText(`${container.type}  ${container.weight.toFixed(1)}T`, 22, 88);
  context.fillStyle = container.priority === 'EXPEDITE' ? '#bd1f32' : container.priority === 'HIGH' ? '#c57b00' : '#126c78';
  context.fillRect(382, 72, 108, 32);
  context.fillStyle = '#ffffff';
  context.font = '700 17px ui-monospace, monospace';
  context.textAlign = 'center';
  context.fillText(container.priority, 436, 94);
  context.textAlign = 'left';
}

function createLabelTexture(container) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  drawLabel(canvas, container);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function tagAsset(root, asset) {
  root.traverse((object) => {
    object.userData.asset = asset;
    object.userData.selectable = true;
  });
}

export class Container {
  constructor(data, { detailed = true } = {}) {
    this.assetType = 'container';
    this.id = data.id;
    this.type = data.type ?? '40HC';
    this.color = data.color ?? 0x3f6f8d;
    this.weight = data.weight ?? 18;
    this.origin = data.origin ?? 'Unknown';
    this.destination = data.destination ?? 'Unassigned';
    this.priority = data.priority ?? 'STANDARD';
    this.status = data.status ?? 'ARRIVING';
    this.length = this.type.startsWith('20') ? 5.7 : 10.8;
    this.height = this.type.includes('HC') ? 2.72 : 2.5;
    this.width = 2.55;
    this.slot = null;
    this.shipSlot = null;
    this.loadEligible = false;
    this.readyAt = Infinity;
    this.reservedForLoad = false;
    this.customsHold = false;
    this.createdAt = 0;

    this.group = new THREE.Group();
    this.group.name = `Container ${this.id}`;

    const body = new THREE.Mesh(
      getBodyGeometry(this.length, this.height, this.width),
      getBodyMaterial(this.color),
    );
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const dark = new THREE.Color(this.color).multiplyScalar(0.56);
    const ribMaterial = new THREE.MeshStandardMaterial({ color: dark, roughness: 0.72, metalness: 0.28 });
    const ribCount = detailed ? Math.max(8, Math.round(this.length / 0.85)) : 7;
    for (let i = 0; i < ribCount; i += 1) {
      const x = -this.length / 2 + 0.55 + (i / Math.max(1, ribCount - 1)) * (this.length - 1.1);
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(ribGeometry, ribMaterial);
        rib.position.set(x, 0, side * (this.width / 2 + 0.031));
        this.group.add(rib);
      }
    }

    const cornerMaterial = new THREE.MeshStandardMaterial({ color: 0x22292e, metalness: 0.72, roughness: 0.42 });
    for (const xSign of [-1, 1]) {
      for (const ySign of [-1, 1]) {
        for (const zSign of [-1, 1]) {
          const corner = new THREE.Mesh(cornerGeometry, cornerMaterial);
          corner.position.set(
            xSign * (this.length / 2 - 0.16),
            ySign * (this.height / 2 - 0.16),
            zSign * (this.width / 2 - 0.16),
          );
          this.group.add(corner);
        }
      }
    }

    const doorMaterial = new THREE.MeshStandardMaterial({ color: dark.clone().multiplyScalar(0.9), roughness: 0.75, metalness: 0.34 });
    for (const side of [-1, 1]) {
      const door = new THREE.Mesh(new THREE.PlaneGeometry(this.width - 0.22, this.height - 0.24), doorMaterial);
      door.position.set(side * (this.length / 2 + 0.006), 0, 0);
      door.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.group.add(door);
      for (const z of [-0.72, 0.72]) {
        const bar = new THREE.Mesh(endBarGeometry, cornerMaterial);
        bar.position.set(side * (this.length / 2 + 0.04), 0, z);
        this.group.add(bar);
      }
    }

    this.labelTexture = createLabelTexture(this);
    const labelMaterial = new THREE.MeshBasicMaterial({ map: this.labelTexture, transparent: false, toneMapped: false });
    for (const side of [-1, 1]) {
      const label = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(4.8, this.length * 0.52), 1.0), labelMaterial);
      label.position.set(0, 0.1, side * (this.width / 2 + 0.064));
      label.rotation.y = side < 0 ? Math.PI : 0;
      this.group.add(label);
    }

    const hash = hashString(this.id);
    const stripeMaterial = new THREE.MeshBasicMaterial({ color: hash % 2 ? 0xf2efe6 : 0x17222a, toneMapped: false });
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.15), stripeMaterial);
    stripe.position.set(this.length * 0.32, -this.height * 0.31, this.width / 2 + 0.067);
    this.group.add(stripe);

    this.statusLightMaterial = new THREE.MeshBasicMaterial({ color: 0xffc56b, toneMapped: false });
    this.statusLight = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), this.statusLightMaterial);
    this.statusLight.position.set(-this.length * 0.42, this.height * 0.34, this.width / 2 + 0.09);
    this.group.add(this.statusLight);

    this.selectionMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.length + 0.22, this.height + 0.22, this.width + 0.22),
      new THREE.MeshBasicMaterial({ color: 0x77e4ff, wireframe: true, transparent: true, opacity: 0.85, depthTest: false }),
    );
    this.selectionMesh.visible = false;
    this.selectionMesh.renderOrder = 20;
    this.group.add(this.selectionMesh);

    tagAsset(this.group, this);
    this.setStatus(this.status);
  }

  setStatus(status) {
    this.status = status;
    const color = status === 'ON_SHIP'
      ? 0x65e6a7
      : status === 'LOADING' || status === 'ON_TRUCK'
        ? 0x58d4ff
        : status === 'CUSTOMS_HOLD'
          ? 0xff5f6d
          : 0xffc86b;
    this.statusLightMaterial.color.setHex(color);
  }

  setPriority(priority) {
    this.priority = priority;
    drawLabel(this.labelTexture.image, this);
    this.labelTexture.needsUpdate = true;
  }

  setSelected(selected) {
    this.selectionMesh.visible = selected;
  }

  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
  }

  getWorldPosition(target = new THREE.Vector3()) {
    this.group.updateWorldMatrix(true, false);
    return this.group.getWorldPosition(target);
  }

  get displayName() {
    return `${this.id} · ${this.status}`;
  }
}
