import * as THREE from 'three';
import { damp } from '../utils/math.js';

function panel(width, height, materials, orientation = 'x') {
  const group = new THREE.Group();
  const horizontal = orientation === 'x';
  const frameThickness = 0.09;
  const depth = 0.08;

  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(horizontal ? width : depth, height - 0.18, horizontal ? depth : width),
    materials.panel,
  );
  pane.position.y = height / 2;
  pane.castShadow = false;
  pane.receiveShadow = true;
  group.add(pane);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(horizontal ? width : frameThickness, frameThickness, horizontal ? frameThickness : width),
    materials.frame,
  );
  top.position.y = height;
  const bottom = top.clone();
  bottom.position.y = 0.12;
  group.add(top, bottom);

  const postPositions = horizontal
    ? [[-width / 2, height / 2, 0], [width / 2, height / 2, 0]]
    : [[0, height / 2, -width / 2], [0, height / 2, width / 2]];
  for (const position of postPositions) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height + 0.18, 0.12), materials.post);
    post.position.set(...position);
    group.add(post);
  }

  // Fine mesh lines over the transparent polycarbonate.
  for (let i = 1; i < 5; i += 1) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(horizontal ? width - 0.14 : 0.018, 0.018, horizontal ? 0.018 : width - 0.14),
      materials.mesh,
    );
    bar.position.y = i * height / 5;
    group.add(bar);
  }
  for (let i = -2; i <= 2; i += 1) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(horizontal ? 0.018 : 0.018, height - 0.15, horizontal ? 0.018 : 0.018),
      materials.mesh,
    );
    if (horizontal) bar.position.x = i * width / 5;
    else bar.position.z = i * width / 5;
    bar.position.y = height / 2;
    group.add(bar);
  }

  group.traverse((child) => {
    if (child.isMesh && child.material !== materials.panel) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return group;
}

export class SafetyFence {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'SafetyFence';
    this.gateOpen = false;
    this.gateProgress = 0;
    this.gateTarget = 0;
    this.bounds = { minX: -5.35, maxX: 5.35, minZ: 2.08, maxZ: 7.08 };

    const materials = {
      frame: new THREE.MeshStandardMaterial({ color: 0xe2aa19, metalness: 0.54, roughness: 0.4 }),
      post: new THREE.MeshStandardMaterial({ color: 0x273238, metalness: 0.75, roughness: 0.36 }),
      mesh: new THREE.MeshBasicMaterial({ color: 0xb2c0c4, transparent: true, opacity: 0.32 }),
      panel: new THREE.MeshPhysicalMaterial({
        color: 0x8cb7c3,
        transparent: true,
        opacity: 0.13,
        roughness: 0.22,
        metalness: 0,
        transmission: 0.15,
        thickness: 0.08,
        depthWrite: false,
      }),
    };
    this.materials = materials;
    const height = 2.25;

    // Rear fence wall.
    for (const x of [-4.45, -2.67, -0.89, 0.89, 2.67, 4.45]) {
      const p = panel(1.72, height, materials, 'x');
      p.position.set(x, 0, this.bounds.maxZ);
      this.group.add(p);
    }

    // Left side wall.
    for (const z of [2.98, 4.76, 6.18]) {
      const p = panel(z > 6 ? 1.0 : 1.72, height, materials, 'z');
      p.position.set(this.bounds.minX, 0, z);
      this.group.add(p);
    }

    // Right wall with a powered sliding gate opening.
    const rightFront = panel(1.45, height, materials, 'z');
    rightFront.position.set(this.bounds.maxX, 0, 2.83);
    this.group.add(rightFront);
    const rightRear = panel(1.2, height, materials, 'z');
    rightRear.position.set(this.bounds.maxX, 0, 6.48);
    this.group.add(rightRear);

    this.gate = panel(2.18, height, materials, 'z');
    this.gate.name = 'PoweredSafetyGate';
    this.gateClosedZ = 4.65;
    this.gateOpenZ = 6.42;
    this.gate.position.set(this.bounds.maxX, 0, this.gateClosedZ);
    this.group.add(this.gate);

    const railMaterial = new THREE.MeshStandardMaterial({ color: 0x46545a, metalness: 0.82, roughness: 0.3 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 4.05), railMaterial);
    rail.position.set(this.bounds.maxX, 2.4, 4.72);
    rail.castShadow = true;
    this.group.add(rail);

    const motorHousing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.62), materials.post);
    motorHousing.position.set(this.bounds.maxX, 2.42, 6.77);
    this.group.add(motorHousing);

    this.beaconMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0b52b,
      emissive: 0x9b5e04,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.92,
    });
    this.beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.13, 0.24, 18), this.beaconMaterial);
    this.beacon.position.set(this.bounds.maxX, 2.72, 3.55);
    this.group.add(this.beacon);

    const interlockBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.16), materials.post);
    interlockBody.position.set(this.bounds.maxX - 0.12, 1.22, 3.55);
    this.group.add(interlockBody);
    this.interlockLedMaterial = new THREE.MeshStandardMaterial({
      color: 0x4edc88,
      emissive: 0x159550,
      emissiveIntensity: 2.5,
    });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), this.interlockLedMaterial);
    led.position.set(this.bounds.maxX - 0.21, 1.3, 3.5);
    this.group.add(led);

    this.fenceHotspot = rightFront;
  }

  setGateOpen(open) {
    this.gateOpen = open;
    this.gateTarget = open ? 1 : 0;
    this.interlockLedMaterial.color.setHex(open ? 0xff4a4a : 0x4edc88);
    this.interlockLedMaterial.emissive.setHex(open ? 0xb31018 : 0x159550);
  }

  setBeaconMode(mode) {
    const modes = {
      idle: [0xf0b52b, 0x9b5e04, 1.3],
      active: [0xf0b52b, 0xbd7205, 3.2],
      fault: [0xff4141, 0xc10b16, 4.8],
      scan: [0x4dcfff, 0x148cb8, 3.6],
    };
    const [color, emissive, intensity] = modes[mode] ?? modes.idle;
    this.beaconMaterial.color.setHex(color);
    this.beaconMaterial.emissive.setHex(emissive);
    this.beaconBaseIntensity = intensity;
  }

  update(dt, time = 0) {
    this.gateProgress = damp(this.gateProgress, this.gateTarget, 5.5, dt);
    this.gate.position.z = THREE.MathUtils.lerp(this.gateClosedZ, this.gateOpenZ, this.gateProgress);
    this.gate.position.x = this.bounds.maxX + Math.sin(this.gateProgress * Math.PI) * 0.03;
    const blink = 0.55 + Math.max(0, Math.sin(time * (this.gateOpen ? 11 : 4))) * 0.9;
    this.beaconMaterial.emissiveIntensity = (this.beaconBaseIntensity ?? 1.3) * blink;
  }

  reset() {
    this.gateOpen = false;
    this.gateTarget = 0;
    this.gateProgress = 0;
    this.gate.position.set(this.bounds.maxX, 0, this.gateClosedZ);
    this.setGateOpen(false);
    this.setBeaconMode('idle');
  }
}
