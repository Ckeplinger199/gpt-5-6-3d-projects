import * as THREE from 'three';
import { generateWaferId } from '../utils/ids.js';

export class Wafer {
  constructor({ lotId, slot = 1, radius = 0.72 } = {}) {
    this.waferId = generateWaferId(lotId || 'LOT', slot);
    this.lotId = lotId;
    this.slot = slot;
    this.radius = radius;
    this.defects = [];
    this.group = new THREE.Group();
    this.group.name = this.waferId;

    const waferMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x7aa8c4,
      metalness: 0.62,
      roughness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      iridescence: 0.75,
      iridescenceIOR: 1.32,
      iridescenceThicknessRange: [90, 410],
      emissive: 0x0c2231,
      emissiveIntensity: 0.18,
    });
    this.disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.055, 64), waferMaterial);
    this.disc.castShadow = true;
    this.disc.receiveShadow = true;
    this.group.add(this.disc);

    const edge = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.985, 0.025, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0xb9e7ff, emissive: 0x3484a5, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.22 }),
    );
    edge.rotation.x = Math.PI / 2;
    this.group.add(edge);

    const circuitMaterial = new THREE.LineBasicMaterial({ color: 0x88dfff, transparent: true, opacity: 0.6 });
    const vertices = [];
    for (let i = -4; i <= 4; i += 1) {
      const p = (i / 5) * radius;
      const span = Math.sqrt(Math.max(0, radius * radius - p * p)) * 0.82;
      vertices.push(-span, 0.032, p, span, 0.032, p);
      vertices.push(p, 0.032, -span, p, 0.032, span);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    this.circuitLines = new THREE.LineSegments(geometry, circuitMaterial);
    this.group.add(this.circuitLines);

    const notch = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.08, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b151a, roughness: 0.7 }),
    );
    notch.position.set(0, 0, radius - 0.01);
    this.group.add(notch);

    this.defectGroup = new THREE.Group();
    this.defectGroup.position.y = 0.055;
    this.group.add(this.defectGroup);
    this.group.visible = false;
  }

  setDefects(defects = []) {
    this.defects = defects;
    this.defectGroup.clear();
    for (const defect of defects) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.035 + (defect.severity || 0) * 0.015, 12, 8),
        new THREE.MeshStandardMaterial({
          color: defect.critical ? 0xff334c : 0xffb83d,
          emissive: defect.critical ? 0xff213f : 0xff6d19,
          emissiveIntensity: 2.2,
          roughness: 0.24,
        }),
      );
      marker.position.set(defect.x, 0, defect.z);
      this.defectGroup.add(marker);
    }
  }

  setHighlighted(enabled) {
    this.disc.material.emissiveIntensity = enabled ? 0.68 : 0.18;
  }

  reset() {
    this.setDefects([]);
    this.group.visible = false;
    this.group.position.set(0, 0, 0);
    this.group.rotation.set(0, 0, 0);
  }
}
