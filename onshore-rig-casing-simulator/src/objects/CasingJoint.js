import * as THREE from 'three';
import { cylinder, material, makeTextSprite } from '../utils/geometry.js';

export class CasingJoint {
  constructor({ id, index = 0, length = 12, depthContribution = 42, centralizer = false } = {}) {
    this.id = id;
    this.index = index;
    this.length = length;
    this.depthContribution = depthContribution;
    this.weight = 61 + (index % 5) * 1.8;
    this.connectionStatus = 'QUEUED';
    this.suspended = false;
    this.baseRotationZ = Math.PI / 2;
    this.group = new THREE.Group();
    this.group.name = id;
    this.group.userData.joint = this;

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: index % 3 === 0 ? 0x9ca8ad : 0x7f8d93,
      metalness: 0.88,
      roughness: 0.25,
    });
    const body = cylinder(0.33, length, bodyMaterial, 24);
    this.group.add(body);

    const bore = cylinder(0.235, length + 0.04, new THREE.MeshStandardMaterial({
      color: 0x182126,
      metalness: 0.2,
      roughness: 0.7,
      side: THREE.BackSide,
    }), 24, { cast: false, receive: false });
    this.group.add(bore);

    this.coupling = cylinder(0.44, 0.72, material('darkSteel'), 24);
    this.coupling.position.y = -length / 2 + 0.25;
    this.group.add(this.coupling);

    const pinBand = cylinder(0.37, 0.42, material('galvanized'), 24);
    pinBand.position.y = length / 2 - 0.21;
    this.group.add(pinBand);

    for (let i = 0; i < 5; i += 1) {
      const thread = new THREE.Mesh(
        new THREE.TorusGeometry(0.382, 0.022, 8, 28),
        material('darkSteel'),
      );
      thread.rotation.x = Math.PI / 2;
      thread.position.y = length / 2 - 0.36 + i * 0.075;
      this.group.add(thread);
    }

    const identityBand = cylinder(0.345, 0.38, new THREE.MeshStandardMaterial({
      color: index % 2 ? 0xe8d94f : 0x4bd0d7,
      metalness: 0.2,
      roughness: 0.55,
    }), 24);
    identityBand.position.y = length * 0.24;
    this.group.add(identityBand);

    const label = makeTextSprite(id, {
      scale: [1.9, 0.42, 1],
      font: '700 54px Arial',
      background: 'rgba(235,241,242,0.94)',
      foreground: '#121a1e',
      border: '#121a1e',
    });
    label.position.set(0, length * 0.09, 0.38);
    label.scale.multiplyScalar(0.62);
    this.group.add(label);

    if (centralizer) {
      this.centralizer = new THREE.Group();
      const collarTop = cylinder(0.43, 0.18, material('orange'), 20);
      const collarBottom = cylinder(0.43, 0.18, material('orange'), 20);
      collarTop.position.y = 0.44;
      collarBottom.position.y = -0.44;
      this.centralizer.add(collarTop, collarBottom);
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        const bow = new THREE.Mesh(
          new THREE.TorusGeometry(0.6, 0.035, 6, 18, Math.PI),
          material('orange'),
        );
        bow.rotation.set(0, angle, Math.PI / 2);
        this.centralizer.add(bow);
      }
      this.centralizer.position.y = -length * 0.18;
      this.group.add(this.centralizer);
    }
  }

  setPose(position, rotationZ = this.baseRotationZ) {
    this.group.position.copy(position);
    this.baseRotationZ = rotationZ;
    this.group.rotation.set(0, 0, rotationZ);
  }

  setSuspended(value) {
    this.suspended = value;
  }

  update(time, sway = 0) {
    if (!this.suspended) return;
    this.group.rotation.z = this.baseRotationZ + Math.sin(time * 1.3 + this.index) * sway;
    this.group.rotation.x = Math.cos(time * 1.1 + this.index * 0.5) * sway * 0.35;
  }

  resetRotation() {
    this.group.rotation.set(0, 0, this.baseRotationZ);
  }
}
