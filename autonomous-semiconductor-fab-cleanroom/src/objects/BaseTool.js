import * as THREE from 'three';
import { createStatusDot, createTextPanel } from '../utils/labels.js';

const STATUS_COLORS = {
  READY: 0x39e68c,
  IDLE: 0x39e68c,
  SETUP: 0xffc43d,
  RUN: 0x3fd6ff,
  PROCESSING: 0x3fd6ff,
  COMPLETE: 0x69f2ae,
  HOLD: 0xff3f52,
  MAINTENANCE: 0xffa23d,
  FAULT: 0xff3048,
  OFFLINE: 0x67747b,
};

export class BaseTool {
  constructor({
    id,
    displayName,
    shortName,
    category = 'process',
    position = new THREE.Vector3(),
    rotationY = 0,
    accent = 0x48d7ff,
    footprint = { width: 4.4, height: 3.5, depth: 3.8 },
    stopName = id,
  }) {
    this.id = id;
    this.displayName = displayName;
    this.shortName = shortName || displayName;
    this.category = category;
    this.group = new THREE.Group();
    this.group.name = displayName;
    this.group.position.copy(position);
    this.group.rotation.y = rotationY;
    this.accent = accent;
    this.footprint = footprint;
    this.stopName = stopName;
    this.available = true;
    this.maintenanceHold = false;
    this.busy = false;
    this.progress = 0;
    this.remainingTime = 0;
    this.processDuration = 8;
    this.processElapsed = 0;
    this.activeRecipe = '—';
    this.status = 'READY';
    this.wafer = null;
    this.time = 0;

    this.materials = {
      body: new THREE.MeshStandardMaterial({ color: 0xd2dde1, metalness: 0.36, roughness: 0.38 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x84949c, metalness: 0.86, roughness: 0.22 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x26363e, metalness: 0.68, roughness: 0.32 }),
      black: new THREE.MeshStandardMaterial({ color: 0x0e171c, metalness: 0.5, roughness: 0.42 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x8fd9eb,
        transparent: true,
        opacity: 0.2,
        transmission: 0.26,
        depthWrite: false,
        roughness: 0.08,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.7,
        roughness: 0.25,
      }),
    };

    this.shell = new THREE.Group();
    this.group.add(this.shell);
    this._buildFoundation();
  }

  _box(width, height, depth, material, position, parent = this.shell) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.copy(position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  _cylinder(radiusTop, radiusBottom, height, material, position, rotation = null, parent = this.shell, segments = 32) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
    mesh.position.copy(position);
    if (rotation) mesh.rotation.copy(rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  _buildFoundation() {
    const { width, height, depth } = this.footprint;
    this._box(width, 0.22, depth, this.materials.steel, new THREE.Vector3(0, 0.12, 0));
    this._box(width - 0.18, height - 0.42, depth - 0.18, this.materials.body, new THREE.Vector3(0, height / 2, 0));
    this._box(width + 0.06, 0.16, depth + 0.06, this.materials.steel, new THREE.Vector3(0, height + 0.06, 0));

    for (const x of [-width * 0.43, width * 0.43]) {
      for (const z of [-depth * 0.41, depth * 0.41]) {
        this._cylinder(0.1, 0.1, 0.2, this.materials.dark, new THREE.Vector3(x, 0.04, z));
      }
    }

    for (let row = 0; row < 5; row += 1) {
      const vent = this._box(width * 0.42, 0.055, 0.035, this.materials.dark, new THREE.Vector3(-width * 0.23, 0.65 + row * 0.2, depth / 2 + 0.01));
      vent.castShadow = false;
    }

    this.statusBeacon = new THREE.Group();
    this.statusBeacon.position.set(width * 0.38, height + 0.58, depth * 0.2);
    const pole = this._cylinder(0.035, 0.035, 0.6, this.materials.steel, new THREE.Vector3(0, -0.28, 0), null, this.statusBeacon, 16);
    pole.castShadow = false;
    this.beaconLight = createStatusDot(STATUS_COLORS.READY, 0.13);
    this.statusBeacon.add(this.beaconLight);
    this.group.add(this.statusBeacon);

    this.controllerPanel = createTextPanel({
      width: 1.38,
      height: 0.72,
      title: this.shortName,
      lines: ['READY', 'RECIPE —'],
      border: `#${this.accent.toString(16).padStart(6, '0')}`,
      emissive: 0.58,
    });
    this.controllerPanel.position.set(width * 0.27, height * 0.67, depth / 2 + 0.105);
    this.group.add(this.controllerPanel);

    this.loadPort = new THREE.Group();
    this.loadPort.name = `${this.displayName} Load Port`;
    this.loadPort.position.set(0, 1.35, depth / 2 + 0.72);
    this._box(1.9, 1.75, 0.85, this.materials.dark, new THREE.Vector3(0, 0, 0), this.loadPort);
    this._box(1.45, 1.15, 0.09, this.materials.glass, new THREE.Vector3(0, 0.08, 0.47), this.loadPort);
    const portPlate = this._box(1.65, 0.1, 1.0, this.materials.steel, new THREE.Vector3(0, -0.86, 0.16), this.loadPort);
    portPlate.rotation.x = -0.04;
    this.portLockLeft = this._cylinder(0.11, 0.11, 0.18, this.materials.accent, new THREE.Vector3(-0.52, -0.76, 0.54), new THREE.Euler(Math.PI / 2, 0, 0), this.loadPort, 18);
    this.portLockRight = this.portLockLeft.clone();
    this.portLockRight.position.x = 0.52;
    this.loadPort.add(this.portLockRight);
    this.group.add(this.loadPort);

    this.loadPortPosition = this.group.localToWorld(this.loadPort.position.clone());
    this.waferPosition = this.group.localToWorld(new THREE.Vector3(0, 1.65, depth * 0.25));
  }

  updateWorldPositions() {
    this.group.updateMatrixWorld(true);
    this.loadPort.getWorldPosition(this.loadPortPosition);
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return target.copy(this.waferPosition);
  }

  setWafer(wafer) {
    this.wafer = wafer;
  }

  clearWafer() {
    this.wafer = null;
  }

  startProcess(recipe = 'DEFAULT', duration = this.processDuration) {
    if (!this.available || this.maintenanceHold) return false;
    this.activeRecipe = recipe;
    this.processDuration = Math.max(0.5, duration);
    this.processElapsed = 0;
    this.progress = 0;
    this.remainingTime = this.processDuration;
    this.busy = true;
    this.setStatus('PROCESSING');
    return true;
  }

  setStatus(status) {
    this.status = status;
    const color = STATUS_COLORS[status] ?? STATUS_COLORS.READY;
    this.beaconLight.material.color.setHex(color);
    this.beaconLight.material.emissive.setHex(color);
    this.controllerPanel.userData.dynamicLabel?.update({
      title: this.shortName,
      lines: [status, `RECIPE ${this.activeRecipe || '—'}`, `${Math.round(this.progress * 100)}%`],
      border: `#${color.toString(16).padStart(6, '0')}`,
      accent: `#${color.toString(16).padStart(6, '0')}`,
    });
  }

  setMaintenanceHold(enabled) {
    this.maintenanceHold = enabled;
    this.available = !enabled;
    if (enabled) {
      this.busy = false;
      this.setStatus('MAINTENANCE');
    } else {
      this.setStatus('READY');
    }
  }

  update(dt) {
    this.time += dt;
    if (this.busy) {
      this.processElapsed += dt;
      this.progress = Math.min(1, this.processElapsed / this.processDuration);
      this.remainingTime = Math.max(0, this.processDuration - this.processElapsed);
      this.setStatus(this.progress >= 1 ? 'COMPLETE' : 'PROCESSING');
      if (this.progress >= 1) this.busy = false;
    }
    const pulse = 1 + Math.sin(this.time * (this.busy ? 7 : 2)) * (this.busy ? 0.13 : 0.035);
    this.beaconLight.scale.setScalar(pulse);
  }

  reset() {
    this.busy = false;
    this.progress = 0;
    this.processElapsed = 0;
    this.remainingTime = 0;
    this.activeRecipe = '—';
    this.wafer = null;
    this.setMaintenanceHold(false);
    this.setStatus('READY');
  }
}
