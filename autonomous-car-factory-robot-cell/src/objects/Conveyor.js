import * as THREE from 'three';
import { damp, TAU } from '../utils/math.js';

function addBox(group, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createSensorGate(x, materials, label) {
  const group = new THREE.Group();
  group.position.x = x;
  const posts = [];
  for (const z of [-1.52, 1.52]) {
    const post = addBox(group, [0.13, 1.75, 0.13], [0, 0.88, z], materials.frame);
    posts.push(post);
    addBox(group, [0.34, 0.08, 0.34], [0, 0.04, z], materials.metal);
  }
  addBox(group, [0.12, 0.12, 3.12], [0, 1.69, 0], materials.frame);

  const beamMaterial = new THREE.MeshBasicMaterial({
    color: 0x45cfff,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 2.9), beamMaterial);
  beam.position.y = 0.74;
  group.add(beam);

  const lightMaterial = new THREE.MeshStandardMaterial({
    color: 0x334a55,
    emissive: 0x06151b,
    emissiveIntensity: 0.3,
    roughness: 0.25,
  });
  const light = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), lightMaterial);
  light.position.set(0, 1.35, 1.54);
  group.add(light);

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 256;
  signCanvas.height = 96;
  const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#152126';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#8fa5ae';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#dce7eb';
  ctx.font = '700 38px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 50);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.28), new THREE.MeshBasicMaterial({ map: signTexture }));
  sign.position.set(0.08, 1.58, 1.52);
  sign.rotation.y = Math.PI / 2;
  group.add(sign);

  const pulseMaterial = new THREE.MeshBasicMaterial({
    color: 0x46d3ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pulse = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 8, 30), pulseMaterial);
  pulse.position.set(0, 0.75, 0);
  pulse.rotation.y = Math.PI / 2;
  group.add(pulse);

  return { group, beam, beamMaterial, light, lightMaterial, pulse, pulseMaterial, active: false, pulseTime: 0 };
}

export class Conveyor {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'IndexedConveyor';
    this.speed = 0;
    this.targetSpeed = 0;
    this.rollerPhase = 0;
    this.entryX = -7.25;
    this.exitX = 7.25;

    const materials = {
      frame: new THREE.MeshStandardMaterial({ color: 0x273238, metalness: 0.76, roughness: 0.4 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x7d8c92, metalness: 0.9, roughness: 0.28 }),
      roller: new THREE.MeshStandardMaterial({ color: 0x4a565b, metalness: 0.88, roughness: 0.3 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x151b1e, metalness: 0.12, roughness: 0.8 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xd6a51c, metalness: 0.45, roughness: 0.42 }),
      red: new THREE.MeshStandardMaterial({ color: 0xa9312d, metalness: 0.4, roughness: 0.46 }),
    };
    this.materials = materials;

    addBox(this.group, [24.8, 0.22, 0.22], [0, 0.35, -1.34], materials.frame);
    addBox(this.group, [24.8, 0.22, 0.22], [0, 0.35, 1.34], materials.frame);
    addBox(this.group, [24.5, 0.12, 0.18], [0, 0.73, -1.21], materials.metal);
    addBox(this.group, [24.5, 0.12, 0.18], [0, 0.73, 1.21], materials.metal);

    this.rollers = [];
    for (let x = -12; x <= 12; x += 0.48) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.55, 0);
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.34, 14), materials.roller);
      roller.rotation.x = Math.PI / 2;
      roller.castShadow = true;
      roller.receiveShadow = true;
      pivot.add(roller);
      this.group.add(pivot);
      this.rollers.push(pivot);
    }

    this.beltMarkers = [];
    for (let i = 0; i < 18; i += 1) {
      const marker = addBox(this.group, [0.34, 0.025, 2.16], [-11.5 + i * 1.35, 0.69, 0], materials.rubber);
      this.beltMarkers.push(marker);
    }

    for (let x = -11.5; x <= 11.5; x += 1.6) {
      addBox(this.group, [0.14, 0.52, 2.98], [x, 0.14, 0], materials.frame);
      addBox(this.group, [0.4, 0.07, 0.4], [x, 0.035, -1.35], materials.metal);
      addBox(this.group, [0.4, 0.07, 0.4], [x, 0.035, 1.35], materials.metal);
    }

    this.drive = new THREE.Group();
    this.drive.position.set(-9.7, 0.26, 1.88);
    const driveHousing = addBox(this.drive, [1.22, 0.82, 0.86], [0, 0.41, 0], materials.frame);
    driveHousing.geometry.translate(0, 0, 0);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.9, 18), materials.metal);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-0.82, 0.42, 0);
    motor.castShadow = true;
    this.drive.add(motor);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 18), materials.rubber);
    fan.rotation.z = Math.PI / 2;
    fan.position.set(-1.29, 0.42, 0);
    this.drive.add(fan);
    this.group.add(this.drive);

    this.entrySensor = createSensorGate(this.entryX, materials, 'IN 01');
    this.exitSensor = createSensorGate(this.exitX, materials, 'OUT 02');
    this.group.add(this.entrySensor.group, this.exitSensor.group);

    this.stopPins = [];
    for (const z of [-0.92, 0.92]) {
      const pin = new THREE.Group();
      pin.position.set(0, 0.58, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.24, 14), materials.yellow);
      base.position.y = -0.12;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 12), materials.red);
      head.position.y = 0.02;
      pin.add(base, head);
      this.group.add(pin);
      this.stopPins.push(pin);
    }
    this.stopTarget = 0;
    this.stopProgress = 0;

    this.group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  setSpeed(speed) {
    this.targetSpeed = speed;
  }

  setStopRaised(raised) {
    this.stopTarget = raised ? 1 : 0;
  }

  triggerEntry(active = true) {
    this.setSensorState(this.entrySensor, active);
  }

  triggerExit(active = true) {
    this.setSensorState(this.exitSensor, active);
  }

  setSensorState(sensor, active) {
    sensor.active = active;
    if (active) sensor.pulseTime = 0;
    sensor.lightMaterial.color.setHex(active ? 0x4dd8ff : 0x334a55);
    sensor.lightMaterial.emissive.setHex(active ? 0x17a9dd : 0x06151b);
    sensor.lightMaterial.emissiveIntensity = active ? 3.8 : 0.3;
    sensor.beamMaterial.opacity = active ? 0.72 : 0.16;
  }

  updateSensor(sensor, dt) {
    if (sensor.active) {
      sensor.pulseTime += dt;
      const phase = (sensor.pulseTime * 1.7) % 1;
      sensor.pulse.visible = true;
      sensor.pulse.scale.setScalar(1 + phase * 7);
      sensor.pulseMaterial.opacity = (1 - phase) * 0.75;
      sensor.beamMaterial.opacity = 0.5 + Math.sin(sensor.pulseTime * 18) * 0.2;
    } else {
      sensor.pulse.visible = false;
      sensor.pulseMaterial.opacity = 0;
    }
  }

  update(dt) {
    this.speed = damp(this.speed, this.targetSpeed, 7.5, dt);
    this.rollerPhase += this.speed * dt;
    for (const roller of this.rollers) {
      roller.rotation.z -= this.speed * dt / 0.12;
    }
    for (const marker of this.beltMarkers) {
      marker.position.x += this.speed * dt;
      if (marker.position.x > 12.2) marker.position.x -= 24.4;
      if (marker.position.x < -12.2) marker.position.x += 24.4;
    }

    this.stopProgress = damp(this.stopProgress, this.stopTarget, 8, dt);
    for (const pin of this.stopPins) {
      pin.position.y = 0.31 + this.stopProgress * 0.35;
      pin.rotation.y = this.stopProgress * Math.PI * 0.5;
    }

    this.updateSensor(this.entrySensor, dt);
    this.updateSensor(this.exitSensor, dt);
    const driveFan = this.drive.children[2];
    if (driveFan) driveFan.rotation.x = (driveFan.rotation.x + this.speed * dt * 3) % TAU;
  }

  reset() {
    this.speed = 0;
    this.targetSpeed = 0;
    this.stopProgress = 0;
    this.stopTarget = 0;
    this.triggerEntry(false);
    this.triggerExit(false);
    this.beltMarkers.forEach((marker, index) => {
      marker.position.x = -11.5 + index * 1.35;
    });
  }
}
