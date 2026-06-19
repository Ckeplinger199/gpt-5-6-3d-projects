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

function screenTexture(title, rows) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#071419';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#2b8fae';
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, 498, 306);
  ctx.fillStyle = '#6de0ff';
  ctx.font = '700 34px monospace';
  ctx.fillText(title, 28, 54);
  ctx.font = '500 25px monospace';
  rows.forEach((row, index) => {
    ctx.fillStyle = index === rows.length - 1 ? '#62e596' : '#a8c6cf';
    ctx.fillText(row, 28, 106 + index * 46);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCabinet(materials) {
  const group = new THREE.Group();
  const body = addBox(group, [1.38, 2.35, 0.78], [0, 1.18, 0], materials.cabinet);
  const door = addBox(group, [1.25, 2.15, 0.055], [0, 1.18, -0.42], materials.panel);
  door.position.z = -0.42;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.5),
    new THREE.MeshBasicMaterial({ map: screenTexture('CELL CTRL', ['AUTO READY', 'SAFE CH  OK', 'DRIVES    ON', 'NETWORK   OK']) }),
  );
  screen.position.set(0, 1.56, -0.455);
  group.add(screen);
  const handle = addBox(group, [0.07, 0.48, 0.08], [0.48, 0.95, -0.49], materials.dark);
  handle.rotation.z = 0.02;
  for (let i = 0; i < 4; i += 1) {
    const ledMaterial = new THREE.MeshStandardMaterial({
      color: i === 3 ? 0x35d47c : 0x4dcfff,
      emissive: i === 3 ? 0x13934e : 0x138bb5,
      emissiveIntensity: 2.4,
    });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ledMaterial);
    led.position.set(-0.43 + i * 0.19, 0.58, -0.47);
    group.add(led);
  }
  return group;
}

function createEStop(materials, label = 'E-STOP') {
  const group = new THREE.Group();
  const base = addBox(group, [0.34, 1.12, 0.34], [0, 0.56, 0], materials.dark);
  base.rotation.y = Math.PI / 4;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 18), materials.yellow);
  plate.position.y = 1.16;
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.13, 18), materials.red);
  button.position.y = 1.25;
  group.add(plate, button);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f0c42e';
  ctx.fillRect(0, 0, 256, 80);
  ctx.fillStyle = '#11181b';
  ctx.font = '700 34px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 43);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.18), new THREE.MeshBasicMaterial({ map: texture }));
  sign.position.set(0, 0.92, -0.19);
  group.add(sign);
  return group;
}

function createPallet(materials) {
  const group = new THREE.Group();
  for (const z of [-0.42, 0, 0.42]) {
    addBox(group, [1.5, 0.12, 0.18], [0, 0.16, z], materials.wood);
  }
  for (const x of [-0.58, 0, 0.58]) {
    addBox(group, [0.18, 0.28, 1.05], [x, 0.18, 0], materials.woodDark);
  }
  return group;
}

function createTowerLight(materials) {
  const group = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), materials.dark);
  mast.position.y = 0.36;
  group.add(mast);
  const lightData = [
    ['red', 0xff4545, 0xc10b16],
    ['yellow', 0xf2b72e, 0xa86704],
    ['blue', 0x4ccfff, 0x108ab3],
    ['green', 0x4fdd8b, 0x15934e],
  ];
  const lights = {};
  lightData.forEach(([name, color, emissive], index) => {
    const material = new THREE.MeshStandardMaterial({
      color: 0x253036,
      emissive: 0x050708,
      emissiveIntensity: 0.1,
      transparent: true,
      opacity: 0.95,
    });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 18), material);
    lamp.position.y = 0.82 + index * 0.23;
    group.add(lamp);
    lights[name] = { lamp, material, color, emissive };
  });
  return { group, lights };
}

export class FactoryProps {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'FactoryEquipment';
    scene.add(this.group);

    const materials = {
      dark: new THREE.MeshStandardMaterial({ color: 0x222c31, metalness: 0.72, roughness: 0.4 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x7d8b91, metalness: 0.9, roughness: 0.28 }),
      cabinet: new THREE.MeshStandardMaterial({ color: 0x4b5a61, metalness: 0.68, roughness: 0.38 }),
      panel: new THREE.MeshStandardMaterial({ color: 0x2b363b, metalness: 0.63, roughness: 0.44 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xe2ae1d, metalness: 0.38, roughness: 0.46 }),
      red: new THREE.MeshStandardMaterial({ color: 0xe33d3d, emissive: 0x7b070c, emissiveIntensity: 1.2, roughness: 0.35 }),
      blue: new THREE.MeshStandardMaterial({ color: 0x4dcfff, emissive: 0x168bb5, emissiveIntensity: 2.6, roughness: 0.22 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x8a6642, roughness: 0.82 }),
      woodDark: new THREE.MeshStandardMaterial({ color: 0x594027, roughness: 0.86 }),
      crate: new THREE.MeshStandardMaterial({ color: 0x4b6269, metalness: 0.42, roughness: 0.52 }),
      hose: new THREE.MeshStandardMaterial({ color: 0x11171a, roughness: 0.72 }),
    };
    this.materials = materials;

    this.controller = createCabinet(materials);
    this.controller.position.set(3.95, 0, 6.05);
    this.controller.rotation.y = -0.13;
    this.group.add(this.controller);

    this.tower = createTowerLight(materials);
    this.tower.group.position.set(3.95, 2.35, 6.05);
    this.group.add(this.tower.group);

    this.eStop = createEStop(materials);
    this.eStop.position.set(4.6, 0, 2.68);
    this.group.add(this.eStop);
    const secondStop = createEStop(materials, 'STOP 02');
    secondStop.position.set(-5.05, 0, 2.7);
    this.group.add(secondStop);

    this.visionSensor = new THREE.Group();
    this.visionSensor.position.set(-3.1, 0, 2.38);
    addBox(this.visionSensor, [0.24, 2.6, 0.24], [0, 1.3, 0], materials.dark);
    addBox(this.visionSensor, [0.58, 0.34, 0.48], [0.17, 2.42, -0.02], materials.panel, [0, 0.15, 0]);
    const visionLens = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 18), materials.blue);
    visionLens.rotation.x = Math.PI / 2;
    visionLens.position.set(0.17, 2.42, -0.27);
    this.visionSensor.add(visionLens);
    this.group.add(this.visionSensor);

    // Tool rack with spare end effectors.
    this.toolRack = new THREE.Group();
    this.toolRack.position.set(-4.15, 0, 5.5);
    addBox(this.toolRack, [1.5, 0.14, 0.72], [0, 0.18, 0], materials.dark);
    addBox(this.toolRack, [0.15, 1.85, 0.15], [-0.62, 0.98, 0], materials.dark);
    addBox(this.toolRack, [0.15, 1.85, 0.15], [0.62, 0.98, 0], materials.dark);
    addBox(this.toolRack, [1.4, 0.13, 0.13], [0, 1.82, 0], materials.dark);
    for (let i = -1; i <= 1; i += 1) {
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 16), i === 0 ? materials.metal : materials.panel);
      spare.position.set(i * 0.48, 1.52, 0);
      this.toolRack.add(spare);
    }
    this.group.add(this.toolRack);

    // Parts tray for the pick-and-place mode.
    this.partsTray = new THREE.Group();
    this.partsTray.position.set(-3.25, 0, 3.18);
    addBox(this.partsTray, [1.35, 0.18, 0.92], [0, 0.72, 0], materials.dark);
    addBox(this.partsTray, [1.2, 0.05, 0.78], [0, 0.83, 0], materials.yellow);
    for (const x of [-0.52, 0.52]) {
      for (const z of [-0.31, 0.31]) {
        addBox(this.partsTray, [0.09, 0.72, 0.09], [x, 0.36, z], materials.metal);
      }
    }
    this.group.add(this.partsTray);

    this.pickPart = new THREE.Group();
    const partCore = addBox(this.pickPart, [0.58, 0.11, 0.28], [0, 0, 0], materials.metal);
    partCore.rotation.z = 0.05;
    addBox(this.pickPart, [0.14, 0.32, 0.28], [-0.23, 0.12, 0], materials.metal);
    addBox(this.pickPart, [0.14, 0.32, 0.28], [0.23, 0.12, 0], materials.metal);
    for (const x of [-0.22, 0.22]) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 14), materials.dark);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(x, 0.18, 0);
      this.pickPart.add(hole);
    }
    this.group.add(this.pickPart);
    this.partTrayLocal = new THREE.Vector3(0, 0.99, 0);
    this.resetPart();

    // Pallets, crates, junction boxes, and floor anchors.
    for (const [x, z, rotation] of [[-9.8, 5.9, 0.1], [8.65, 6.2, -0.08]]) {
      const pallet = createPallet(materials);
      pallet.position.set(x, 0, z);
      pallet.rotation.y = rotation;
      this.group.add(pallet);
      for (let i = 0; i < 2; i += 1) {
        const crate = addBox(this.group, [1.22, 0.66, 0.86], [x, 0.52 + i * 0.68, z], materials.crate);
        crate.rotation.y = rotation + i * 0.05;
        const band = addBox(this.group, [1.27, 0.07, 0.91], [x, 0.52 + i * 0.68, z], materials.dark);
        band.rotation.y = rotation + i * 0.05;
      }
    }

    for (const [x, z] of [[-5.0, 6.1], [5.0, 5.18], [-4.9, 3.5]]) {
      const box = addBox(this.group, [0.52, 0.68, 0.26], [x, 1.3, z], materials.cabinet);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), materials.blue);
      led.position.set(x + 0.18, 1.45, z - 0.15);
      this.group.add(led);
      box.rotation.y = x > 0 ? 0.1 : -0.08;
    }

    // Pneumatic and power lines routed from the cabinet to the clamp area.
    const routes = [
      [new THREE.Vector3(3.9, 0.82, 5.55), new THREE.Vector3(3.5, 0.85, 4.4), new THREE.Vector3(2.4, 0.72, 2.6)],
      [new THREE.Vector3(3.85, 0.95, 5.55), new THREE.Vector3(2.2, 0.96, 4.75), new THREE.Vector3(0.6, 0.78, 2.55)],
      [new THREE.Vector3(3.8, 1.08, 5.55), new THREE.Vector3(0.5, 1.1, 6.2), new THREE.Vector3(-2.4, 0.8, 2.6)],
    ];
    for (let i = 0; i < routes.length; i += 1) {
      const curve = new THREE.CatmullRomCurve3(routes[i]);
      const mat = new THREE.MeshStandardMaterial({ color: i === 0 ? 0x1977a4 : i === 1 ? 0xb68c18 : 0x151a1d, roughness: 0.68 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.025, 8, false), mat);
      tube.castShadow = true;
      this.group.add(tube);
    }

    // Cable tray descending to controller.
    addBox(this.group, [0.58, 0.13, 3.1], [3.9, 4.55, 5.7], materials.dark, [0, 0, 0]);
    for (let z = 4.2; z <= 7.2; z += 0.35) {
      addBox(this.group, [0.68, 0.05, 0.035], [3.9, 4.55, z], materials.metal);
    }
    const verticalCable = makeBeamBetween(
      new THREE.Vector3(3.9, 2.4, 6.0),
      new THREE.Vector3(3.9, 4.55, 6.0),
      0.055,
      materials.hose,
      10,
    );
    this.group.add(verticalCable);

    this.group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.statusMode = 'ready';
    this.time = 0;
    this.setStatus('ready');
  }

  setStatus(mode) {
    this.statusMode = mode;
    const activeMap = {
      ready: 'green',
      active: 'yellow',
      scan: 'blue',
      fault: 'red',
      manual: 'blue',
    };
    const active = activeMap[mode] ?? 'green';
    Object.entries(this.tower.lights).forEach(([name, light]) => {
      const isActive = name === active;
      light.material.color.setHex(isActive ? light.color : 0x253036);
      light.material.emissive.setHex(isActive ? light.emissive : 0x050708);
      light.material.emissiveIntensity = isActive ? 3.3 : 0.08;
    });
  }

  update(dt) {
    this.time += dt;
    const activeMap = {
      ready: 'green', active: 'yellow', scan: 'blue', fault: 'red', manual: 'blue',
    };
    const active = activeMap[this.statusMode] ?? 'green';
    const light = this.tower.lights[active];
    if (light) {
      const frequency = this.statusMode === 'fault' ? 12 : this.statusMode === 'active' ? 6 : 2.5;
      light.material.emissiveIntensity = 2.2 + Math.max(0, Math.sin(this.time * frequency)) * 2.4;
    }
  }

  getPartWorldPosition(target = new THREE.Vector3()) {
    target.copy(this.partTrayLocal);
    this.partsTray.localToWorld(target);
    return target;
  }

  attachPartTo(object) {
    object.attach(this.pickPart);
    this.pickPart.position.set(0, 0.02, 0);
    this.pickPart.rotation.set(0, 0, 0);
  }

  resetPart() {
    this.group.attach(this.pickPart);
    const world = this.getPartWorldPosition(new THREE.Vector3());
    this.pickPart.position.copy(this.group.worldToLocal(world));
    this.pickPart.rotation.set(0, 0, 0);
    this.pickPart.visible = true;
  }

  reset() {
    this.resetPart();
    this.setStatus('ready');
  }
}
