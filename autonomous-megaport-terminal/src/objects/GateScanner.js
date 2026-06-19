import * as THREE from 'three';
import { ScannerBeam } from '../effects/ScannerBeam.js';
import { BeaconLight } from '../effects/BeaconLights.js';
import { damp } from '../utils/math.js';
import { PORT_NODES } from '../config/portLayout.js';

function addBox(parent, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export class GateScanner {
  constructor(scene) {
    this.assetType = 'gate-scanner';
    this.id = 'GATE-OCR-01';
    this.description = 'OCR, RFID, radiation, and seal verification portal';
    this.active = false;
    this.barrierOpen = 0;
    this.weight = 0;
    this.currentId = 'STANDBY';

    this.group = new THREE.Group();
    this.group.name = this.id;
    this.group.position.set(PORT_NODES.GATE_PORTAL.x, 0, PORT_NODES.GATE_PORTAL.z);
    scene.add(this.group);

    const steel = new THREE.MeshStandardMaterial({ color: 0x52707d, metalness: 0.62, roughness: 0.4 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a252b, metalness: 0.68, roughness: 0.35 });
    const yellow = new THREE.MeshStandardMaterial({ color: 0xe2ad35, metalness: 0.42, roughness: 0.46 });

    for (const x of [-3.5, 3.5]) addBox(this.group, [0.62, 6.9, 0.62], [x, 3.45, 0], steel);
    addBox(this.group, [8, 0.7, 1.0], [0, 6.65, 0], steel);
    addBox(this.group, [7.0, 0.35, 0.45], [0, 5.7, 0], dark);
    for (const x of [-3.5, 3.5]) {
      for (const y of [2.0, 4.2, 6.0]) {
        const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.68), new THREE.MeshBasicMaterial({ color: 0x54dbff, toneMapped: false }));
        sensor.position.set(x * 0.96, y, 0.0);
        this.group.add(sensor);
      }
    }

    this.scannerBeam = new ScannerBeam(6.3, 5.5, 8.0);
    this.scannerBeam.group.position.y = 0.2;
    this.group.add(this.scannerBeam.group);

    this.barrierPivot = new THREE.Group();
    this.barrierPivot.position.set(-3.8, 1.0, -5.0);
    this.group.add(this.barrierPivot);
    addBox(this.barrierPivot, [7.0, 0.22, 0.3], [3.45, 0, 0], yellow);
    addBox(this.group, [0.6, 1.8, 0.7], [-3.8, 0.9, -5.0], dark);

    this.beacon = new BeaconLight({ color: 0x56dcff, radius: 0.14, intensity: 0.8, rate: 5.2 });
    this.beacon.group.position.set(0, 7.25, 0);
    this.group.add(this.beacon.group);

    this.displayCanvas = document.createElement('canvas');
    this.displayCanvas.width = 512;
    this.displayCanvas.height = 192;
    this.displayContext = this.displayCanvas.getContext('2d');
    this.displayTexture = new THREE.CanvasTexture(this.displayCanvas);
    this.displayTexture.colorSpace = THREE.SRGBColorSpace;
    this.display = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.0), new THREE.MeshBasicMaterial({ map: this.displayTexture, toneMapped: false }));
    this.display.position.set(0, 8.0, 0);
    this.display.rotation.x = -0.06;
    this.group.add(this.display);
    this.updateDisplay();

    this.group.traverse((object) => {
      object.userData.asset = this;
      object.userData.selectable = true;
    });
  }

  setActive(active, container = null) {
    this.active = active;
    this.currentId = container?.id ?? (active ? 'SCANNING' : 'STANDBY');
    this.scannerBeam.setActive(active);
    this.updateDisplay();
  }

  setWeight(weight, container = null) {
    this.weight = weight;
    if (container) this.currentId = container.id;
    this.updateDisplay();
  }

  updateDisplay() {
    const ctx = this.displayContext;
    ctx.fillStyle = '#07131a';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = this.active ? '#62e4ff' : '#31515f';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 180);
    ctx.fillStyle = '#8fb5c4';
    ctx.font = '700 24px ui-monospace, monospace';
    ctx.fillText('MEGAPORT GATE OCR/RFID', 22, 42);
    ctx.fillStyle = this.active ? '#dffaff' : '#6d8994';
    ctx.font = '700 38px ui-monospace, monospace';
    ctx.fillText(this.currentId, 22, 96);
    ctx.fillStyle = '#ffc96c';
    ctx.font = '700 31px ui-monospace, monospace';
    ctx.fillText(this.weight ? `${this.weight.toFixed(1)} TONNES` : 'AWAITING WEIGH', 22, 150);
    this.displayTexture.needsUpdate = true;
  }

  update(dt, app) {
    this.scannerBeam.update(dt);
    this.barrierOpen = damp(this.barrierOpen, this.active ? 1 : 0, 5, dt);
    this.barrierPivot.rotation.z = -this.barrierOpen * Math.PI * 0.47;
    this.beacon.update(app.simTime, this.active || app.eStop);
    this.beacon.setColor(app.eStop ? 0xff3344 : this.active ? 0x56dcff : 0x4e7583);
  }
}
