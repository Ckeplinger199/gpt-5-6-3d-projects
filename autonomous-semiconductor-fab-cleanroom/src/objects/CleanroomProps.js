import * as THREE from 'three';
import { createLabelSprite, createStatusDot, createTextPanel } from '../utils/labels.js';

function box(width, height, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(radius, length, material, x, y, z, axis = 'x') {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 18), material);
  mesh.position.set(x, y, z);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.castShadow = true;
  return mesh;
}

export function createCleanroomProps(scene) {
  const group = new THREE.Group();
  group.name = 'Cleanroom Details';
  scene.add(group);

  const steel = new THREE.MeshStandardMaterial({ color: 0x8fa1aa, metalness: 0.84, roughness: 0.24 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x2b3b44, metalness: 0.72, roughness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: 0xe3ebee, metalness: 0.18, roughness: 0.42 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x97deef,
    transparent: true,
    opacity: 0.18,
    transmission: 0.3,
    depthWrite: false,
    roughness: 0.08,
  });
  const cable = new THREE.MeshStandardMaterial({ color: 0x16232a, metalness: 0.3, roughness: 0.56 });
  const pipeBlue = new THREE.MeshStandardMaterial({ color: 0x3a83aa, metalness: 0.55, roughness: 0.34 });
  const pipeYellow = new THREE.MeshStandardMaterial({ color: 0xd5a62c, metalness: 0.45, roughness: 0.34 });
  const pipeGreen = new THREE.MeshStandardMaterial({ color: 0x2a9274, metalness: 0.45, roughness: 0.36 });

  // FOUP storage rack with 12 bays.
  const rack = new THREE.Group();
  rack.name = 'FOUP Storage Rack';
  rack.position.set(-15.6, 0, 2.5);
  rack.add(box(0.22, 5.6, 3.8, darkSteel, -1.75, 2.8, 0));
  rack.add(box(0.22, 5.6, 3.8, darkSteel, 1.75, 2.8, 0));
  for (let level = 0; level < 4; level += 1) {
    const y = 0.75 + level * 1.35;
    rack.add(box(3.5, 0.12, 3.8, steel, 0, y, 0));
    for (let bay = -1; bay <= 1; bay += 1) {
      const guide = box(0.07, 0.18, 2.8, darkSteel, bay * 1.1, y + 0.15, 0);
      rack.add(guide);
      const indicator = createStatusDot(level === 0 && bay === -1 ? 0xffc13d : 0x38e38a, 0.06);
      indicator.position.set(bay * 1.1, y + 0.34, 1.82);
      rack.add(indicator);
    }
  }
  const rackLabel = createLabelSprite({
    title: 'STOCKER S07',
    lines: ['12 SLOT / AMHS READY'],
    border: '#57ddff',
    worldHeight: 0.58,
  });
  rackLabel.position.set(0, 5.85, 0.4);
  rack.add(rackLabel);
  group.add(rack);

  // Air shower / entry vestibule.
  const vestibule = new THREE.Group();
  vestibule.name = 'Air Shower Entry';
  vestibule.position.set(15.6, 0, 0.2);
  vestibule.add(box(4.2, 0.18, 5.2, steel, 0, 0.08, 0));
  vestibule.add(box(4.2, 0.18, 5.2, steel, 0, 4.5, 0));
  for (const x of [-2.02, 2.02]) {
    vestibule.add(box(0.16, 4.5, 5.2, steel, x, 2.25, 0));
  }
  const glassSideA = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 4.25), glass);
  glassSideA.position.set(0, 2.25, -2.56);
  vestibule.add(glassSideA);
  const glassSideB = glassSideA.clone();
  glassSideB.position.z = 2.56;
  glassSideB.rotation.y = Math.PI;
  vestibule.add(glassSideB);
  for (let row = 0; row < 4; row += 1) {
    for (let side = -1; side <= 1; side += 2) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.18, 16), darkSteel);
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.set(side * 1.9, 0.9 + row * 0.9, 0);
      vestibule.add(nozzle);
    }
  }
  const doorA = box(0.09, 3.55, 1.75, glass, -0.72, 2.0, 2.58);
  const doorB = box(0.09, 3.55, 1.75, glass, 0.72, 2.0, 2.58);
  vestibule.add(doorA, doorB);
  const vestibuleLabel = createLabelSprite({
    title: 'AIR SHOWER',
    lines: ['INTERLOCK ACTIVE', 'ΔP +12.4 Pa'],
    border: '#72e7ff',
    worldHeight: 0.7,
  });
  vestibuleLabel.position.set(0, 4.95, 0);
  vestibule.add(vestibuleLabel);
  group.add(vestibule);

  // Cable trays and service bridges.
  const cableTrays = new THREE.Group();
  for (const z of [-9.7, 9.7]) {
    cableTrays.add(box(31.5, 0.12, 0.9, steel, 0, 7.45, z));
    for (let x = -15; x <= 15; x += 2) {
      cableTrays.add(box(0.05, 0.22, 0.9, darkSteel, x, 7.55, z));
    }
    for (const offset of [-0.24, 0, 0.24]) {
      cableTrays.add(cylinder(0.045, 31.2, cable, 0, 7.58, z + offset, 'x'));
    }
  }
  for (const x of [-8, 0, 8]) {
    cableTrays.add(box(0.9, 0.12, 19.2, steel, x, 7.4, 0));
    for (let z = -9; z <= 9; z += 2) {
      cableTrays.add(box(0.9, 0.22, 0.05, darkSteel, x, 7.52, z));
    }
  }
  group.add(cableTrays);

  // Utility lines across process bay.
  const utilities = new THREE.Group();
  const pipeData = [
    { z: -10.9, y: 6.8, material: pipeBlue, radius: 0.11 },
    { z: -10.55, y: 6.55, material: pipeYellow, radius: 0.09 },
    { z: -10.2, y: 6.32, material: pipeGreen, radius: 0.09 },
  ];
  for (const pipe of pipeData) {
    utilities.add(cylinder(pipe.radius, 31, pipe.material, 0, pipe.y, pipe.z, 'x'));
    for (let x = -14; x <= 14; x += 4) {
      utilities.add(cylinder(pipe.radius * 0.74, 2.1, pipe.material, x, pipe.y - 1.0, pipe.z, 'y'));
      const valve = new THREE.Mesh(new THREE.TorusGeometry(pipe.radius * 1.8, 0.025, 8, 20), darkSteel);
      valve.position.set(x, pipe.y - 1.95, pipe.z);
      valve.rotation.x = Math.PI / 2;
      utilities.add(valve);
    }
  }
  group.add(utilities);

  // Environmental sensors and particle counters.
  const sensors = [];
  const sensorLocations = [
    [-16.9, 3.0, -6.5],
    [-16.9, 3.0, 7.0],
    [8.5, 3.0, -11.82],
    [14.0, 3.0, -11.82],
  ];
  sensorLocations.forEach(([x, y, z], index) => {
    const sensor = new THREE.Group();
    sensor.name = `Particle Counter PC-${index + 1}`;
    sensor.position.set(x, y, z);
    sensor.add(box(0.62, 1.05, 0.28, white, 0, 0, 0));
    const screen = createTextPanel({
      width: 0.48,
      height: 0.26,
      title: `PC-${index + 1}`,
      lines: ['7 #/m³'],
      border: '#48f0b0',
      emissive: 0.55,
    });
    screen.position.set(0, 0.18, z < -11 ? 0.16 : 0.16);
    if (x < -16) screen.rotation.y = Math.PI / 2;
    sensor.add(screen);
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 16), darkSteel);
    intake.position.set(0, 0.68, 0);
    sensor.add(intake);
    const status = createStatusDot(0x39ef9a, 0.055);
    status.position.set(0.22, -0.35, 0.17);
    sensor.add(status);
    sensor.userData.screen = screen;
    sensor.userData.status = status;
    sensors.push(sensor);
    group.add(sensor);
  });

  // Tool controller / MES kiosk.
  const controller = new THREE.Group();
  controller.name = 'Fab Tool Controller';
  controller.position.set(0.2, 0, 10.55);
  controller.add(box(1.1, 1.2, 0.72, darkSteel, 0, 0.6, 0));
  controller.add(box(1.35, 0.12, 0.9, steel, 0, 1.22, 0));
  const controllerScreen = createTextPanel({
    width: 1.05,
    height: 0.62,
    title: 'MES NODE',
    lines: ['FAB READY', 'SECS/GEM ONLINE'],
    border: '#56dcff',
    emissive: 0.65,
  });
  controllerScreen.position.set(0, 1.75, 0.02);
  controllerScreen.rotation.x = -0.12;
  controller.add(controllerScreen);
  const keyboard = box(0.85, 0.07, 0.34, darkSteel, 0, 1.36, 0.24);
  keyboard.rotation.x = -0.18;
  controller.add(keyboard);
  group.add(controller);

  // Maintenance panels and emergency stop pedestals.
  const maintenancePanels = [];
  for (const x of [-12, -6, 0, 6, 12]) {
    const panel = new THREE.Group();
    panel.position.set(x, 2.0, -11.85);
    panel.add(box(1.15, 1.65, 0.16, white, 0, 0, 0));
    panel.add(box(0.82, 0.08, 0.04, darkSteel, 0, 0.38, 0.1));
    panel.add(box(0.82, 0.08, 0.04, darkSteel, 0, 0.11, 0.1));
    panel.add(box(0.82, 0.08, 0.04, darkSteel, 0, -0.16, 0.1));
    const light = createStatusDot(0x39ef9a, 0.055);
    light.position.set(0.38, 0.62, 0.13);
    panel.add(light);
    maintenancePanels.push(panel);
    group.add(panel);
  }

  const eStops = [];
  for (const [x, z] of [[-14, -1.1], [0, -1.1], [13.5, -1.1]]) {
    const pedestal = new THREE.Group();
    pedestal.position.set(x, 0, z);
    pedestal.add(box(0.34, 1.25, 0.34, darkSteel, 0, 0.62, 0));
    const button = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.11, 24),
      new THREE.MeshStandardMaterial({ color: 0xe52a36, emissive: 0xe52a36, emissiveIntensity: 0.5, roughness: 0.28 }),
    );
    button.position.set(0, 1.3, 0);
    pedestal.add(button);
    const label = createLabelSprite({
      title: 'E-STOP',
      lines: [],
      border: '#ff4254',
      accent: '#ff4254',
      worldHeight: 0.32,
    });
    label.position.set(0, 1.68, 0);
    pedestal.add(label);
    eStops.push({ group: pedestal, button });
    group.add(pedestal);
  }

  // Small floor-side utility boxes, pressure gauges, and warning posts.
  for (let x = -13; x <= 13; x += 4.3) {
    const junction = box(0.62, 0.72, 0.48, white, x, 0.36, 11.3);
    group.add(junction);
    const dot = createStatusDot(x > 9 ? 0xffc13d : 0x36e38b, 0.05);
    dot.position.set(x + 0.18, 0.56, 11.56);
    group.add(dot);
  }

  for (let x = -15; x <= 15; x += 3) {
    const post = cylinder(0.055, 0.7, steel, x, 0.35, -0.25, 'y');
    group.add(post);
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.062, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0xf4c22e, roughness: 0.35 }),
    );
    stripe.position.set(x, 0.52, -0.25);
    group.add(stripe);
  }

  const baySigns = [
    ['PHOTO', -11, -10.8, '#ffd44e'],
    ['PLASMA', -3, -10.8, '#ba7bff'],
    ['THIN FILM', 5, -10.8, '#59e5ff'],
    ['CMP', 12, -10.8, '#71f2b1'],
    ['METROLOGY', 1, 10.8, '#59e5ff'],
    ['INSPECTION', 9, 10.8, '#6d9cff'],
  ];
  for (const [title, x, z, color] of baySigns) {
    const sign = createLabelSprite({
      title,
      lines: ['BAY STATUS: READY'],
      border: color,
      accent: color,
      worldHeight: 0.48,
    });
    sign.position.set(x, 4.7, z);
    sign.rotation.y = z > 0 ? Math.PI : 0;
    group.add(sign);
  }

  return {
    group,
    rack,
    storagePosition: new THREE.Vector3(-15.2, 1.8, 1.7),
    vestibule,
    sensors,
    controller,
    controllerScreen,
    maintenancePanels,
    eStops,
    updateEnvironment({ particleCount, emergencyStop }) {
      sensors.forEach((sensor, index) => {
        sensor.userData.screen.userData.dynamicLabel?.update({
          title: `PC-${index + 1}`,
          lines: [`${particleCount} #/m³`, emergencyStop ? 'SAFE HOLD' : 'ISO MONITOR'],
          border: particleCount > 100 ? '#ff4959' : '#48f0b0',
          accent: particleCount > 100 ? '#ff4959' : '#48f0b0',
        });
        const material = sensor.userData.status.material;
        material.color.set(particleCount > 100 ? 0xff394a : 0x39ef9a);
        material.emissive.copy(material.color);
      });
      eStops.forEach(({ button }) => {
        button.material.emissiveIntensity = emergencyStop ? 3.5 : 0.5;
      });
      controllerScreen.userData.dynamicLabel?.update({
        title: 'MES NODE',
        lines: [emergencyStop ? 'E-STOP ACTIVE' : 'FAB ONLINE', `${particleCount} #/m³`],
        border: emergencyStop ? '#ff394a' : '#56dcff',
        accent: emergencyStop ? '#ff394a' : '#56dcff',
      });
    },
  };
}
