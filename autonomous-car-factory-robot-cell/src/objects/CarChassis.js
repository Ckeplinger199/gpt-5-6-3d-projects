import * as THREE from 'three';
import { makeBeamBetween } from '../utils/animation.js';

function addBox(group, size, position, material, rotation = null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createSerialTexture(serial) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#101719';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#8ca0aa';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 502, 118);
  ctx.fillStyle = '#dce7eb';
  ctx.font = '700 47px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(serial, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class CarChassis {
  constructor(serial = 'CHS-A7-0001') {
    this.group = new THREE.Group();
    this.group.name = 'UnfinishedCarChassis';
    this.group.position.set(-11.2, 0.58, 0);
    this.serial = serial;

    const steel = new THREE.MeshStandardMaterial({
      color: 0x93a0a5,
      metalness: 0.88,
      roughness: 0.35,
    });
    const stamped = new THREE.MeshStandardMaterial({
      color: 0x7f8c92,
      metalness: 0.82,
      roughness: 0.43,
      side: THREE.DoubleSide,
    });
    const darkSteel = new THREE.MeshStandardMaterial({
      color: 0x3b464b,
      metalness: 0.86,
      roughness: 0.34,
    });
    const edge = new THREE.MeshStandardMaterial({
      color: 0xb4c0c4,
      metalness: 0.91,
      roughness: 0.24,
    });
    const contact = new THREE.MeshStandardMaterial({
      color: 0xd9a820,
      emissive: 0x6b4902,
      emissiveIntensity: 0.8,
      metalness: 0.45,
      roughness: 0.38,
    });
    this.materials = { steel, stamped, darkSteel, edge, contact };

    // Underbody rails and stamped floor pan.
    addBox(this.group, [5.35, 0.18, 0.18], [0, 0.28, -0.68], darkSteel);
    addBox(this.group, [5.35, 0.18, 0.18], [0, 0.28, 0.68], darkSteel);
    addBox(this.group, [4.45, 0.10, 1.42], [0.05, 0.34, 0], stamped);
    addBox(this.group, [1.08, 0.16, 1.62], [-2.13, 0.37, 0], steel);
    addBox(this.group, [0.92, 0.16, 1.58], [2.2, 0.39, 0], steel);

    for (const x of [-2.35, -1.55, -0.75, 0.05, 0.85, 1.65, 2.35]) {
      addBox(this.group, [0.12, 0.16, 1.7], [x, 0.31, 0], edge);
    }

    // Side sills and rocker structures.
    addBox(this.group, [4.85, 0.24, 0.16], [0.1, 0.68, -1.0], steel);
    addBox(this.group, [4.85, 0.24, 0.16], [0.1, 0.68, 1.0], steel);
    addBox(this.group, [1.18, 0.42, 0.09], [-2.0, 0.72, -1.03], stamped);
    addBox(this.group, [1.18, 0.42, 0.09], [-2.0, 0.72, 1.03], stamped);
    addBox(this.group, [0.95, 0.38, 0.09], [2.08, 0.73, -1.03], stamped);
    addBox(this.group, [0.95, 0.38, 0.09], [2.08, 0.73, 1.03], stamped);

    // Engine bay and trunk rails.
    for (const z of [-0.62, 0.62]) {
      const frontRail = makeBeamBetween(
        new THREE.Vector3(-2.72, 0.48, z),
        new THREE.Vector3(-1.35, 0.88, z),
        0.085,
        steel,
        10,
      );
      this.group.add(frontRail);
      const rearRail = makeBeamBetween(
        new THREE.Vector3(1.45, 0.82, z),
        new THREE.Vector3(2.75, 0.56, z),
        0.085,
        steel,
        10,
      );
      this.group.add(rearRail);
    }
    addBox(this.group, [0.12, 0.16, 1.45], [-2.65, 0.48, 0], steel);
    addBox(this.group, [0.12, 0.16, 1.45], [-1.4, 0.86, 0], steel);
    addBox(this.group, [0.12, 0.16, 1.42], [1.52, 0.83, 0], steel);
    addBox(this.group, [0.12, 0.16, 1.42], [2.65, 0.57, 0], steel);

    // Cabin cage: A/B/C pillars, roof rails and headers.
    for (const z of [-0.86, 0.86]) {
      this.group.add(makeBeamBetween(
        new THREE.Vector3(-1.28, 0.76, z),
        new THREE.Vector3(-0.77, 2.02, z),
        0.09,
        edge,
        10,
      ));
      this.group.add(makeBeamBetween(
        new THREE.Vector3(0.15, 0.72, z),
        new THREE.Vector3(0.15, 2.12, z),
        0.085,
        edge,
        10,
      ));
      this.group.add(makeBeamBetween(
        new THREE.Vector3(1.43, 0.76, z),
        new THREE.Vector3(0.98, 2.02, z),
        0.09,
        edge,
        10,
      ));
      addBox(this.group, [1.82, 0.12, 0.12], [0.1, 2.08, z], edge);
      addBox(this.group, [2.75, 0.1, 0.12], [0.12, 1.26, z], steel);
      addBox(this.group, [2.55, 0.09, 0.11], [0.1, 0.83, z], steel);
    }
    addBox(this.group, [0.11, 0.12, 1.76], [-0.78, 2.02, 0], edge);
    addBox(this.group, [0.11, 0.12, 1.76], [0.98, 2.02, 0], edge);
    addBox(this.group, [0.11, 0.12, 1.76], [0.15, 2.12, 0], edge);

    // Firewall and rear bulkhead leave open windows for the unfinished-body look.
    addBox(this.group, [0.1, 0.78, 1.66], [-1.3, 1.16, 0], stamped, [0, 0, -0.06]);
    addBox(this.group, [0.1, 0.72, 1.64], [1.45, 1.13, 0], stamped, [0, 0, 0.05]);

    // Four wheel arches as exposed stamped hoops.
    for (const x of [-1.82, 1.82]) {
      for (const z of [-1.04, 1.04]) {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.085, 10, 32, Math.PI),
          steel,
        );
        arch.position.set(x, 0.92, z);
        arch.rotation.y = z < 0 ? Math.PI : 0;
        arch.castShadow = true;
        this.group.add(arch);
      }
    }

    // Door opening reinforcement and stamped gussets.
    for (const z of [-1.02, 1.02]) {
      for (const x of [-0.92, 0.95]) {
        const gusset = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 16), darkSteel);
        gusset.rotation.x = Math.PI / 2;
        gusset.position.set(x, 0.82, z);
        this.group.add(gusset);
      }
    }

    // Clamp contact points.
    this.clampContactPoints = [];
    for (const x of [-2.08, -0.72, 0.72, 2.08]) {
      for (const z of [-0.92, 0.92]) {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 14), contact);
        pad.rotation.x = Math.PI / 2;
        pad.position.set(x, 0.56, z);
        this.group.add(pad);
        this.clampContactPoints.push(pad);
      }
    }

    this.weldTargetLocal = [
      new THREE.Vector3(-2.34, 0.78, 1.06),
      new THREE.Vector3(-1.88, 1.16, 1.07),
      new THREE.Vector3(-1.26, 1.48, 1.07),
      new THREE.Vector3(-0.76, 1.92, 0.88),
      new THREE.Vector3(-0.22, 1.27, 1.08),
      new THREE.Vector3(0.25, 2.15, 0.86),
      new THREE.Vector3(0.72, 1.28, 1.08),
      new THREE.Vector3(1.08, 1.93, 0.88),
      new THREE.Vector3(1.52, 1.48, 1.07),
      new THREE.Vector3(1.96, 1.14, 1.07),
      new THREE.Vector3(2.4, 0.78, 1.05),
      new THREE.Vector3(-1.55, 0.63, 0.72),
    ];
    this.weldMarks = this.weldTargetLocal.map((position, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: 0x4f5a5e,
        emissive: 0x000000,
        emissiveIntensity: 0,
        metalness: 0.72,
        roughness: 0.38,
      });
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 8), material);
      mark.position.copy(position);
      mark.scale.setScalar(index === 11 ? 0.82 : 1);
      mark.castShadow = true;
      this.group.add(mark);
      return { mesh: mark, material, complete: false, inspected: false };
    });

    this.scanTargetLocal = [
      new THREE.Vector3(-2.05, 1.65, 1.28),
      new THREE.Vector3(-0.72, 2.38, 1.06),
      new THREE.Vector3(0.78, 2.38, 1.06),
      new THREE.Vector3(2.0, 1.58, 1.28),
    ];

    this.bracketMountLocal = new THREE.Vector3(0.62, 1.4, 0.76);

    const idPlateMaterial = new THREE.MeshBasicMaterial({ map: createSerialTexture(serial) });
    this.idPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.23), idPlateMaterial);
    this.idPlate.position.set(2.55, 0.76, 0.52);
    this.idPlate.rotation.y = -Math.PI / 2;
    this.group.add(this.idPlate);

    this.placedPart = null;
    this.group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  setSerial(serial) {
    this.serial = serial;
    const oldTexture = this.idPlate.material.map;
    this.idPlate.material.map = createSerialTexture(serial);
    this.idPlate.material.needsUpdate = true;
    oldTexture?.dispose();
  }

  setPositionX(x) {
    this.group.position.x = x;
    this.group.updateMatrixWorld(true);
  }

  get positionX() {
    return this.group.position.x;
  }

  getWorldPoint(localPoint, target = new THREE.Vector3()) {
    target.copy(localPoint);
    this.group.localToWorld(target);
    return target;
  }

  getWeldWorldPosition(index, target = new THREE.Vector3()) {
    return this.getWorldPoint(this.weldTargetLocal[index], target);
  }

  getScanWorldPosition(index, target = new THREE.Vector3()) {
    return this.getWorldPoint(this.scanTargetLocal[index % this.scanTargetLocal.length], target);
  }

  getCenterWorld(target = new THREE.Vector3()) {
    target.set(0, 1.05, 0);
    this.group.localToWorld(target);
    return target;
  }

  getBracketMountWorld(target = new THREE.Vector3()) {
    return this.getWorldPoint(this.bracketMountLocal, target);
  }

  completeWeld(index) {
    const mark = this.weldMarks[index];
    if (!mark) return;
    mark.complete = true;
    mark.inspected = false;
    mark.material.color.setHex(0x2e3436);
    mark.material.emissive.setHex(0xff5b18);
    mark.material.emissiveIntensity = 3.4;
    mark.mesh.scale.setScalar(1.16);
  }

  inspectWeld(index) {
    const mark = this.weldMarks[index];
    if (!mark) return;
    mark.complete = true;
    mark.inspected = true;
    mark.material.color.setHex(0x54dc8a);
    mark.material.emissive.setHex(0x159452);
    mark.material.emissiveIntensity = 2.1;
    mark.mesh.scale.setScalar(1.08);
  }

  prepareInspectionDemo() {
    this.weldMarks.forEach((_, index) => this.completeWeld(index));
  }

  resetWelds() {
    this.weldMarks.forEach((mark, index) => {
      mark.complete = false;
      mark.inspected = false;
      mark.material.color.setHex(0x4f5a5e);
      mark.material.emissive.setHex(0x000000);
      mark.material.emissiveIntensity = 0;
      mark.mesh.scale.setScalar(index === 11 ? 0.82 : 1);
    });
  }

  attachPlacedPart(part) {
    this.group.attach(part);
    part.position.copy(this.bracketMountLocal);
    part.rotation.set(0, 0, Math.PI / 2);
    this.placedPart = part;
  }

  removePlacedPart(scene) {
    if (!this.placedPart) return;
    scene.attach(this.placedPart);
    this.placedPart = null;
  }

  reset({ x = -11.2, serial = this.serial } = {}) {
    this.setPositionX(x);
    this.setSerial(serial);
    this.resetWelds();
    this.group.rotation.set(0, 0, 0);
  }
}
