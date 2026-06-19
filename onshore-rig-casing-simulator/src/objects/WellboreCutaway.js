import * as THREE from 'three';
import { box, cylinder, material, makeTextSprite } from '../utils/geometry.js';
import { clamp } from '../utils/math.js';

export class WellboreCutaway {
  constructor({ targetDepth = 840 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Wellbore digital cutaway';
    this.group.position.set(-29, 0, -20);
    this.targetDepth = targetDepth;
    this.depth = 0;
    this.visualHeight = 20;
    this.#build();
    this.setDepth(0);
  }

  #build() {
    const frame = box([11.4, 0.45, 7.5], material('darkSteel'));
    frame.position.set(0, 0.25, 0);
    this.group.add(frame);

    const layerData = [
      [0x9b7452, 4.2, 'SURFACE'],
      [0x7f654f, 4.4, 'SHALE'],
      [0xb08d5d, 4.0, 'SAND'],
      [0x665c55, 4.1, 'LIMESTONE'],
      [0x4d4643, 3.8, 'TARGET'],
    ];
    // Build the formations as an open corner rather than solid slabs. The
    // camera looks into the missing front/left faces, so the active casing
    // remains readable instead of disappearing inside translucent boxes.
    let y = 0.55;
    this.layers = [];
    for (const [color, height, label] of layerData) {
      const layerMaterial = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.58,
        roughness: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const layer = new THREE.Group();
      const backWall = box([10.5, height, 0.86], layerMaterial, { cast: false, receive: true });
      backWall.position.set(0, height / 2, 2.9);
      const sideWall = box([0.86, height, 5.8], layerMaterial, { cast: false, receive: true });
      sideWall.position.set(4.82, height / 2, 0.2);
      layer.add(backWall, sideWall);
      layer.position.y = y;
      this.group.add(layer);

      const seamBack = box([10.7, 0.09, 0.98], material('darkSteel'), { cast: false, receive: false });
      seamBack.position.set(0, y, 2.9);
      const seamSide = box([0.98, 0.09, 5.95], material('darkSteel'), { cast: false, receive: false });
      seamSide.position.set(4.82, y, 0.2);
      this.group.add(seamBack, seamSide);

      const tag = makeTextSprite(label, {
        scale: [2.35, 0.52, 1],
        border: '#aeb8bd',
        background: 'rgba(8,12,14,0.86)',
      });
      tag.position.set(-4.05, y + height / 2, -3.15);
      this.group.add(tag);
      this.layers.push(layer);
      y += height;
    }

    const outerWellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x7b929d,
      transparent: true,
      opacity: 0.16,
      roughness: 0.22,
      metalness: 0.18,
      transmission: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outerWell = cylinder(1.55, this.visualHeight, outerWellMaterial, 40, { cast: false, receive: false });
    outerWell.position.y = this.visualHeight / 2 + 0.55;
    outerWell.renderOrder = 2;
    this.group.add(outerWell);

    const wellbore = cylinder(0.82, this.visualHeight + 0.2, new THREE.MeshStandardMaterial({
      color: 0x071014,
      transparent: true,
      opacity: 0.3,
      metalness: 0.08,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }), 32, { cast: false, receive: false });
    wellbore.position.y = this.visualHeight / 2 + 0.55;
    wellbore.renderOrder = 3;
    this.group.add(wellbore);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x40d7e3,
      emissive: 0x123d43,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    for (let index = 0; index <= 4; index += 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.035, 8, 40), ringMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.55 + (index / 4) * this.visualHeight;
      ring.renderOrder = 4;
      this.group.add(ring);
    }

    this.casing = cylinder(0.39, 1, new THREE.MeshStandardMaterial({
      color: 0xd8e8ec,
      metalness: 0.72,
      roughness: 0.25,
      emissive: 0x17677a,
      emissiveIntensity: 1.25,
      transparent: true,
      opacity: 1,
    }), 24);
    this.casing.renderOrder = 8;
    this.group.add(this.casing);

    this.shoe = new THREE.Group();
    const shoeBody = cylinder(0.48, 0.6, material('orange'), 24);
    const shoeTip = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.62, 24), material('orange'));
    shoeTip.position.y = -0.58;
    this.shoe.add(shoeBody, shoeTip);
    this.shoe.traverse((child) => { child.renderOrder = 9; });
    this.group.add(this.shoe);

    this.progressBarBack = box([0.5, this.visualHeight, 0.5], material('darkSteel'));
    this.progressBarBack.position.set(4.72, this.visualHeight / 2 + 0.55, -2.72);
    this.group.add(this.progressBarBack);
    this.progressBar = box([0.28, 1, 0.28], new THREE.MeshStandardMaterial({
      color: 0x40d7e3,
      emissive: 0x167883,
      emissiveIntensity: 1.1,
    }));
    this.group.add(this.progressBar);

    const title = makeTextSprite('WELLBORE DIGITAL CUTAWAY', {
      scale: [6.4, 0.9, 1],
      border: '#40d7e3',
      font: '600 30px Arial',
    });
    title.position.set(0, this.visualHeight + 2.2, -2.1);
    this.group.add(title);

    this.depthLabel = makeTextSprite('DEPTH 0 FT', {
      scale: [3.7, 0.72, 1],
      border: '#f5b820',
    });
    this.depthLabel.position.set(0, this.visualHeight + 1.15, -2.15);
    this.group.add(this.depthLabel);

    const target = makeTextSprite(`TARGET ${this.targetDepth} FT`, {
      scale: [3.8, 0.65, 1],
      border: '#e86e25',
    });
    target.position.set(0, 1.1, -3.15);
    this.group.add(target);
  }

  setDepth(depth) {
    this.depth = clamp(depth, 0, this.targetDepth);
    const fraction = clamp(this.depth / this.targetDepth, 0, 1);
    const visibleHeight = Math.max(0.05, fraction * this.visualHeight);
    this.casing.scale.y = visibleHeight;
    this.casing.position.y = this.visualHeight + 0.55 - visibleHeight / 2;
    this.shoe.position.y = this.visualHeight + 0.55 - visibleHeight;
    this.shoe.visible = fraction > 0.002;
    this.progressBar.scale.y = Math.max(0.02, visibleHeight);
    this.progressBar.position.set(4.72, 0.55 + visibleHeight / 2, -2.72);

    const canvas = this.depthLabel.material.map.image;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(3, 13, 18, 0.86)';
    context.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.strokeStyle = '#f5b820';
    context.lineWidth = 4;
    context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.fillStyle = '#e8f2f4';
    context.font = '600 44px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(`DEPTH ${this.depth.toFixed(0)} FT`, canvas.width / 2, canvas.height / 2 + 2);
    this.depthLabel.material.map.needsUpdate = true;
  }

  reset() {
    this.setDepth(0);
  }
}
