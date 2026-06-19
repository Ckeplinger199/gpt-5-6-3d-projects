import * as THREE from 'three';
import { createLabelSprite, createStatusDot, updateLabelSprite } from '../utils/labels.js';

const STATUS_COLORS = {
  READY: 0x39e68c,
  STORAGE: 0x39e68c,
  'IN TRANSIT': 0x48d9ff,
  'MANUAL DISPATCH': 0x48d9ff,
  DOCKING: 0xffc63d,
  DOCKED: 0xffc63d,
  PROCESSING: 0x48d9ff,
  METROLOGY: 0x69bcff,
  INSPECTION: 0x6b8fff,
  PASS: 0x3bef9c,
  COMPLETE: 0x3bef9c,
  REWORK: 0xffa23d,
  HOLD: 0xff3f52,
  QUEUED: 0xffc63d,
};

export class FOUP {
  constructor(data, index = 0) {
    this.index = index;
    this.initialData = structuredClone(data);
    this.data = structuredClone(data);
    this.group = new THREE.Group();
    this.group.name = `FOUP ${this.data.lotId}`;
    this.doorProgress = 0;
    this.doorTarget = 0;
    this.time = 0;

    const caseMaterial = new THREE.MeshPhysicalMaterial({
      color: index % 2 ? 0xb9c8ce : 0xcbd7dc,
      transparent: true,
      opacity: 0.84,
      transmission: 0.04,
      roughness: 0.32,
      metalness: 0.18,
      clearcoat: 0.45,
    });
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x45545b, metalness: 0.7, roughness: 0.3 });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x1e2c32, metalness: 0.58, roughness: 0.36 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.35), caseMaterial);
    body.position.y = 0.06;
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.12), frameMaterial);
    top.position.y = 0.92;
    top.castShadow = true;
    this.group.add(top);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 1.48), frameMaterial);
    base.position.y = -0.78;
    base.castShadow = true;
    this.group.add(base);

    this.handle = new THREE.Group();
    const handleTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.14), darkMaterial);
    handleTop.position.y = 0.3;
    this.handle.add(handleTop);
    for (const x of [-0.4, 0.4]) {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.14), darkMaterial);
      grip.position.set(x, 0, 0);
      this.handle.add(grip);
    }
    this.handle.position.set(0, 1.03, 0);
    this.group.add(this.handle);

    this.door = new THREE.Group();
    this.door.position.set(0, 0.05, 0.705);
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.28, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x35474f, metalness: 0.64, roughness: 0.26 }),
    );
    doorPanel.castShadow = true;
    this.door.add(doorPanel);
    const doorOutline = new THREE.Mesh(
      new THREE.BoxGeometry(1.43, 1.41, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x72d9ef, transparent: true, opacity: 0.38, wireframe: true }),
    );
    doorOutline.position.z = 0.07;
    this.door.add(doorOutline);
    for (const x of [-0.43, 0, 0.43]) {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.08), darkMaterial);
      latch.position.set(x, -0.4, 0.1);
      this.door.add(latch);
    }
    this.group.add(this.door);

    this.waferHints = new THREE.Group();
    const waferMaterial = new THREE.MeshStandardMaterial({
      color: 0x79b9d8,
      emissive: 0x1d5976,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.18,
      transparent: true,
      opacity: 0.8,
    });
    for (let slot = 0; slot < 12; slot += 1) {
      const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.025, 40), waferMaterial);
      wafer.position.set(0, -0.55 + slot * 0.095, 0.06);
      this.waferHints.add(wafer);
    }
    this.group.add(this.waferHints);

    this.slotIndicators = new THREE.Group();
    for (let slot = 0; slot < 12; slot += 1) {
      const indicator = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.045, 0.04),
        new THREE.MeshStandardMaterial({
          color: slot < Math.min(12, this.data.waferCount) ? 0x49dfff : 0x44545b,
          emissive: slot < Math.min(12, this.data.waferCount) ? 0x2ba3c9 : 0x000000,
          emissiveIntensity: 1.3,
        }),
      );
      indicator.position.set(0.63, -0.55 + slot * 0.095, 0.76);
      this.slotIndicators.add(indicator);
    }
    this.group.add(this.slotIndicators);

    this.label = createLabelSprite({
      title: this.data.lotId,
      lines: [],
      border: '#4bdfff',
      worldHeight: 0.52,
      depthTest: false,
    });
    this.label.position.set(0, -0.12, 0.84);
    this.group.add(this.label);

    this.statusLight = createStatusDot(STATUS_COLORS[this.data.status] || 0x39e68c, 0.075);
    this.statusLight.position.set(-0.57, 0.57, 0.82);
    this.group.add(this.statusLight);

    this.selectionRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.025, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x58e5ff, transparent: true, opacity: 0.95 }),
    );
    this.selectionRing.rotation.x = Math.PI / 2;
    this.selectionRing.position.y = -0.88;
    this.selectionRing.visible = false;
    this.group.add(this.selectionRing);

    this.updateLabel();
  }

  updateLabel() {
    const color = STATUS_COLORS[this.data.status] || 0x48d9ff;
    const hex = `#${color.toString(16).padStart(6, '0')}`;
    updateLabelSprite(this.label, {
      title: this.data.lotId,
      lines: [
        `${this.data.waferCount} WAFERS · ${this.data.priority}`,
        `${this.data.processStep}`,
        `${this.data.status}`,
      ],
      border: hex,
      accent: hex,
    });
    this.statusLight.material.color.setHex(color);
    this.statusLight.material.emissive.setHex(color);
  }

  setStatus(status) {
    this.data.status = status;
    this.updateLabel();
  }

  setSelected(selected) {
    this.selectionRing.visible = selected;
  }

  openDoor() {
    this.doorTarget = 1;
  }

  closeDoor() {
    this.doorTarget = 0;
  }

  get isDoorOpen() {
    return this.doorProgress > 0.98;
  }

  get isDoorClosed() {
    return this.doorProgress < 0.02;
  }

  getWaferSlotWorld(slot = 7, target = new THREE.Vector3()) {
    const normalizedSlot = Math.max(0, Math.min(11, slot - 1));
    target.set(0, -0.55 + normalizedSlot * 0.095, 0.94);
    return this.group.localToWorld(target);
  }

  update(dt) {
    this.time += dt;
    const direction = Math.sign(this.doorTarget - this.doorProgress);
    if (direction !== 0) {
      this.doorProgress = THREE.MathUtils.clamp(this.doorProgress + direction * dt * 1.35, 0, 1);
    }
    const eased = this.doorProgress * this.doorProgress * (3 - 2 * this.doorProgress);
    this.door.position.x = eased * 1.08;
    this.door.rotation.y = -eased * 0.2;
    this.waferHints.visible = this.doorProgress > 0.3;
    const pulse = 1 + Math.sin(this.time * 4 + this.index) * 0.08;
    this.statusLight.scale.setScalar(pulse);
    if (this.selectionRing.visible) {
      this.selectionRing.rotation.z += dt * 0.75;
      this.selectionRing.material.opacity = 0.62 + Math.sin(this.time * 4) * 0.28;
    }
  }

  reset() {
    this.data = structuredClone(this.initialData);
    this.doorProgress = 0;
    this.doorTarget = 0;
    this.door.position.set(0, 0.05, 0.705);
    this.door.rotation.set(0, 0, 0);
    this.setSelected(false);
    this.updateLabel();
  }
}
