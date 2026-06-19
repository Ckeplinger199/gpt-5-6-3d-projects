import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing, makeTextSprite } from '../utils/geometry.js';

export class RigProps {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig site props and support equipment';
    this.#buildDoghouse();
    this.#buildBOP();
    this.#buildGenerators();
    this.#buildContainersAndBaskets();
    this.#buildVehicles();
    this.#buildPadDetails();
    this.#buildWindsockAndGasArea();
  }

  #buildDoghouse() {
    this.doghouse = new THREE.Group();
    this.doghouse.name = 'Driller cabin';
    const cabinFloor = box([5.4, 0.24, 4.4], material('white'));
    cabinFloor.position.set(-7.4, 8.9, -5.2);
    const cabinBack = box([5.4, 3.4, 0.2], material('white'));
    cabinBack.position.set(-7.4, 10.6, -7.3);
    const cabinLeft = box([0.2, 3.4, 4.4], material('white'));
    cabinLeft.position.set(-10.0, 10.6, -5.2);
    const cabinRight = cabinLeft.clone();
    cabinRight.position.x = -4.8;
    const frontSill = box([5.4, 0.7, 0.18], material('white'));
    frontSill.position.set(-7.4, 9.25, -3.02);
    const frontHeader = box([5.4, 0.52, 0.18], material('white'));
    frontHeader.position.set(-7.4, 12.1, -3.02);
    this.doghouse.add(cabinFloor, cabinBack, cabinLeft, cabinRight, frontSill, frontHeader);
    const frontWindowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x94cbd4,
      transparent: true,
      opacity: 0.38,
      metalness: 0.05,
      roughness: 0.1,
      transmission: 0.35,
    });
    for (let i = 0; i < 3; i += 1) {
      const windowPanel = box([1.35, 1.45, 0.08], frontWindowMaterial, { cast: false, receive: false });
      windowPanel.position.set(-8.85 + i * 1.5, 11.1, -2.97);
      this.doghouse.add(windowPanel);
    }
    const roof = box([5.9, 0.25, 4.9], material('darkSteel'));
    roof.position.set(-7.4, 12.43, -5.2);
    this.doghouse.add(roof);

    this.console = new THREE.Group();
    const consoleBody = box([3.7, 1.2, 0.85], material('darkSteel'));
    consoleBody.position.set(-7.4, 9.65, -3.35);
    this.console.add(consoleBody);
    for (let i = 0; i < 3; i += 1) {
      const screen = box([1.0, 0.68, 0.06], new THREE.MeshStandardMaterial({
        color: 0x07131a,
        emissive: i === 1 ? 0x1b7987 : 0x164658,
        emissiveIntensity: 1.3,
      }));
      screen.position.set(-8.55 + i * 1.15, 10.4, -2.9);
      screen.rotation.x = -0.15;
      this.console.add(screen);
      for (let j = 0; j < 4; j += 1) {
        const line = box([0.66 - j * 0.08, 0.035, 0.025], new THREE.MeshBasicMaterial({ color: j % 2 ? 0x40d7e3 : 0xf5b820 }));
        line.position.set(screen.position.x, 10.25 + j * 0.1, -2.855);
        this.console.add(line);
      }
    }
    const chair = box([0.8, 0.95, 0.8], material('blue'));
    chair.position.set(-7.8, 9.25, -5.3);
    this.console.add(chair);
    this.doghouse.add(this.console);
    this.group.add(this.doghouse);
  }

  #buildBOP() {
    this.bop = new THREE.Group();
    this.bop.name = 'BOP and wellhead';
    this.bop.position.set(0, 0.6, 0);
    const cellar = cylinder(2.25, 0.35, material('darkSteel'), 36);
    cellar.position.y = -0.35;
    this.bop.add(cellar);
    const wellhead = cylinder(0.72, 1.1, material('galvanized'), 28);
    wellhead.position.y = 0.35;
    this.bop.add(wellhead);
    addBoltRing(this.bop, 0.92, 0.7, 12, 0.07, material('darkSteel'));

    for (let i = 0; i < 3; i += 1) {
      const body = cylinder(1.18 - i * 0.08, 0.95, i === 1 ? material('red') : material('darkSteel'), 30);
      body.position.y = 1.25 + i * 1.02;
      this.bop.add(body);
      const flange = cylinder(1.4, 0.22, material('galvanized'), 30);
      flange.position.y = 0.78 + i * 1.02;
      this.bop.add(flange);
      addBoltRing(this.bop, 1.13, 0.82 + i * 1.02, 14, 0.065, material('darkSteel'));
    }
    for (const side of [-1, 1]) {
      const ram = cylinder(0.5, 2.1, material('red'), 20);
      ram.rotation.z = Math.PI / 2;
      ram.position.set(side * 1.65, 2.28, 0);
      this.bop.add(ram);
      const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 22), material('yellow'));
      valveWheel.rotation.y = Math.PI / 2;
      valveWheel.position.set(side * 2.7, 2.28, 0);
      this.bop.add(valveWheel);
    }
    this.statusLamp = cylinder(0.16, 0.25, new THREE.MeshStandardMaterial({
      color: 0x4ad685,
      emissive: 0x1c7a4a,
      emissiveIntensity: 1.5,
    }), 14);
    this.statusLamp.position.set(1.2, 3.75, 0);
    this.bop.add(this.statusLamp);
    this.group.add(this.bop);
  }

  setBopAlert(alert) {
    const materialRef = this.statusLamp.material;
    if (alert) {
      materialRef.color.setHex(0xff3545);
      materialRef.emissive.setHex(0x9c0f18);
      materialRef.emissiveIntensity = 2.4;
    } else {
      materialRef.color.setHex(0x4ad685);
      materialRef.emissive.setHex(0x1c7a4a);
      materialRef.emissiveIntensity = 1.5;
    }
  }

  #buildGenerators() {
    for (let i = 0; i < 3; i += 1) {
      const generator = new THREE.Group();
      generator.position.set(-35 + i * 7.5, 0.1, -3.0);
      const skid = box([6.4, 0.38, 3.4], material('darkSteel'));
      skid.position.y = 0.2;
      generator.add(skid);
      const housing = box([5.5, 2.5, 2.8], i === 2 ? material('blue') : material('white'));
      housing.position.y = 1.65;
      generator.add(housing);
      for (let j = 0; j < 5; j += 1) {
        const vent = box([0.07, 1.45, 1.8], material('darkSteel'));
        vent.position.set(-2.1 + j * 0.32, 1.8, 1.43);
        generator.add(vent);
      }
      const exhaust = cylinder(0.16, 2.8, material('darkSteel'), 14);
      exhaust.position.set(2.05, 3.65, 0);
      generator.add(exhaust);
      const cap = cylinder(0.25, 0.08, material('darkSteel'), 14);
      cap.position.set(2.05, 5.05, 0);
      generator.add(cap);
      this.group.add(generator);
    }
  }

  #buildContainersAndBaskets() {
    for (let i = 0; i < 3; i += 1) {
      const container = box([8.5, 3.1, 3.4], i === 0 ? material('orange') : material('blue'));
      container.position.set(-35 + i * 9.2, 1.6, 25);
      this.group.add(container);
      for (let ridge = -3; ridge <= 3; ridge += 1) {
        const rib = box([0.12, 2.8, 3.48], material('darkSteel'));
        rib.position.set(container.position.x + ridge * 1.0, 1.6, 25);
        this.group.add(rib);
      }
    }

    for (let basketIndex = 0; basketIndex < 4; basketIndex += 1) {
      const basket = new THREE.Group();
      basket.position.set(-10 + basketIndex * 4.2, 0.2, 27.5);
      for (const x of [-1.6, 1.6]) {
        for (const z of [-1.1, 1.1]) {
          basket.add(beamBetween([x, 0, z], [x, 1.4, z], 0.12, material('yellow')));
        }
      }
      basket.add(beamBetween([-1.6, 0, -1.1], [1.6, 0, -1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 0, 1.1], [1.6, 0, 1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 1.4, -1.1], [1.6, 1.4, -1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 1.4, 1.1], [1.6, 1.4, 1.1], 0.12, material('yellow')));
      for (let tool = 0; tool < 5; tool += 1) {
        const pipe = cylinder(0.12, 2.7, material('galvanized'), 12);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.65 + (tool % 2) * 0.3, -0.7 + tool * 0.34);
        basket.add(pipe);
      }
      this.group.add(basket);
    }

    const fuelTank = cylinder(2.25, 9.5, material('white'), 30);
    fuelTank.rotation.z = Math.PI / 2;
    fuelTank.position.set(29, 2.6, 25);
    this.group.add(fuelTank);
    for (const x of [25.1, 32.9]) {
      const saddle = box([0.75, 1.6, 4.2], material('darkSteel'));
      saddle.position.set(x, 0.8, 25);
      this.group.add(saddle);
    }
    const fuelSign = makeTextSprite('DIESEL · NO SMOKING', { scale: [4.2, 0.75, 1], border: '#e86e25' });
    fuelSign.position.set(29, 4.9, 22.6);
    this.group.add(fuelSign);
  }

  #buildVehicles() {
    this.truck = this.#makeTruck();
    this.truck.position.set(34, 0.2, -24);
    this.truck.rotation.y = -0.18;
    this.group.add(this.truck);

    this.forklift = this.#makeForklift();
    this.forklift.position.set(34, 0.2, 4.2);
    this.forklift.rotation.y = -Math.PI / 2;
    this.group.add(this.forklift);
  }

  #makeTruck() {
    const group = new THREE.Group();
    const chassis = box([7.4, 0.55, 2.6], material('darkSteel'));
    chassis.position.y = 1.05;
    group.add(chassis);
    const cab = box([2.6, 2.15, 2.5], material('white'));
    cab.position.set(2.0, 2.0, 0);
    group.add(cab);
    const bed = box([3.9, 0.55, 2.5], material('blue'));
    bed.position.set(-1.3, 1.55, 0);
    group.add(bed);
    const windshield = box([0.06, 0.9, 1.9], new THREE.MeshStandardMaterial({ color: 0x6b9eaa, metalness: 0.1, roughness: 0.2 }));
    windshield.position.set(3.32, 2.38, 0);
    group.add(windshield);
    for (const x of [-2.35, 2.35]) {
      for (const z of [-1.25, 1.25]) {
        const tire = cylinder(0.62, 0.42, material('rubber'), 20);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(x, 0.65, z);
        group.add(tire);
        const hub = cylinder(0.24, 0.46, material('galvanized'), 16);
        hub.rotation.x = Math.PI / 2;
        hub.position.copy(tire.position);
        group.add(hub);
      }
    }
    return group;
  }

  #makeForklift() {
    const group = new THREE.Group();
    const body = box([3.2, 1.5, 2.2], material('orange'));
    body.position.y = 1.35;
    group.add(body);
    const cabFrame = new THREE.Group();
    cabFrame.add(beamBetween([-1.0, 1.8, -0.9], [-1.0, 3.6, -0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([-1.0, 1.8, 0.9], [-1.0, 3.6, 0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([0.6, 1.8, -0.9], [0.6, 3.6, -0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([0.6, 1.8, 0.9], [0.6, 3.6, 0.9], 0.12, material('darkSteel')));
    const roof = box([2.0, 0.18, 2.2], material('darkSteel'));
    roof.position.set(-0.2, 3.65, 0);
    cabFrame.add(roof);
    group.add(cabFrame);
    for (const x of [-1.0, 1.1]) {
      for (const z of [-1.05, 1.05]) {
        const wheel = cylinder(0.64, 0.38, material('rubber'), 18);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, 0.65, z);
        group.add(wheel);
      }
    }
    const mastLeft = beamBetween([1.55, 0.6, -0.7], [1.55, 4.5, -0.7], 0.18, material('darkSteel'));
    const mastRight = beamBetween([1.55, 0.6, 0.7], [1.55, 4.5, 0.7], 0.18, material('darkSteel'));
    group.add(mastLeft, mastRight);
    const forkA = box([3.3, 0.13, 0.14], material('darkSteel'));
    forkA.position.set(3.05, 0.48, -0.55);
    const forkB = forkA.clone();
    forkB.position.z = 0.55;
    group.add(forkA, forkB);
    return group;
  }

  #buildPadDetails() {
    const coneMaterial = material('orange');
    for (let i = 0; i < 18; i += 1) {
      const angle = (i / 18) * Math.PI * 2;
      const radius = i % 2 ? 16 : 22;
      const cone = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.1, 16), coneMaterial);
      body.position.y = 0.58;
      const base = box([0.9, 0.08, 0.9], material('rubber'));
      cone.add(body, base);
      cone.position.set(Math.cos(angle) * radius, 0.06, Math.sin(angle) * radius);
      this.group.add(cone);
    }

    const fenceMaterial = material('galvanized');
    const perimeter = [
      [-46, -34, 46, -34],
      [46, -34, 46, 34],
      [46, 34, -46, 34],
      [-46, 34, -46, -34],
    ];
    for (const [x1, z1, x2, z2] of perimeter) {
      const length = Math.hypot(x2 - x1, z2 - z1);
      const segments = Math.ceil(length / 5);
      for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        const x = THREE.MathUtils.lerp(x1, x2, t);
        const z = THREE.MathUtils.lerp(z1, z2, t);
        this.group.add(beamBetween([x, 0, z], [x, 2.2, z], 0.08, fenceMaterial));
      }
      this.group.add(beamBetween([x1, 1.0, z1], [x2, 1.0, z2], 0.055, fenceMaterial));
      this.group.add(beamBetween([x1, 2.0, z1], [x2, 2.0, z2], 0.055, fenceMaterial));
    }

    const musterPad = cylinder(4.2, 0.08, new THREE.MeshStandardMaterial({
      color: 0x174f69,
      transparent: true,
      opacity: 0.55,
      roughness: 0.8,
    }), 40);
    musterPad.position.set(-20, 0.06, -23);
    this.group.add(musterPad);
    const musterSign = makeTextSprite('EMERGENCY MUSTER', { scale: [4.8, 0.82, 1], border: '#40d7e3' });
    musterSign.position.set(-20, 2.5, -23);
    this.group.add(musterSign);

    for (let i = 0; i < 8; i += 1) {
      const track = box([0.18, 0.015, 16], new THREE.MeshStandardMaterial({ color: 0x4a382c, roughness: 1 }), { cast: false, receive: true });
      track.position.set(26 + i * 0.55, 0.035, -25);
      track.rotation.y = -0.22;
      this.group.add(track);
    }
  }

  #buildWindsockAndGasArea() {
    this.windsock = new THREE.Group();
    this.windsock.position.set(39, 0, 28);
    const pole = cylinder(0.12, 8.5, material('galvanized'), 14);
    pole.position.y = 4.25;
    this.windsock.add(pole);
    const pivot = new THREE.Group();
    pivot.position.y = 8.1;
    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.62, 3.2, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe86e25, side: THREE.DoubleSide, roughness: 0.72 }),
    );
    sock.rotation.z = Math.PI / 2;
    sock.position.x = 1.5;
    pivot.add(sock);
    this.windsock.add(pivot);
    this.windsockPivot = pivot;
    this.group.add(this.windsock);

    const gasBuster = cylinder(1.55, 7.5, material('darkSteel'), 24);
    gasBuster.position.set(-39, 3.8, 20);
    this.group.add(gasBuster);
    const flare = cylinder(0.22, 18, material('darkSteel'), 16);
    flare.position.set(-40, 9, 28);
    this.group.add(flare);
    for (const y of [5, 10, 15]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.07, 8, 20), material('yellow'));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-40, y, 28);
      this.group.add(ring);
    }
    this.flareGlow = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.2, 18),
      new THREE.MeshBasicMaterial({ color: 0xff9a32, transparent: true, opacity: 0.76 }),
    );
    this.flareGlow.position.set(-40, 18.9, 28);
    this.group.add(this.flareGlow);

    const exclusionSign = makeTextSprite('GAS HANDLING · RESTRICTED', { scale: [5.1, 0.8, 1], border: '#e86e25' });
    exclusionSign.position.set(-37, 3.2, 25);
    this.group.add(exclusionSign);
  }

  update(dt, time, windSpeed = 8, windDirection = 0.25) {
    this.windsockPivot.rotation.y = -windDirection;
    this.windsockPivot.rotation.z = -0.08 - Math.min(0.5, windSpeed / 75) + Math.sin(time * 3.2) * 0.03;
    this.flareGlow.scale.set(
      1 + Math.sin(time * 9) * 0.13,
      1 + Math.sin(time * 7.3) * 0.18,
      1 + Math.cos(time * 8.2) * 0.13,
    );
    this.flareGlow.material.opacity = 0.58 + Math.sin(time * 11) * 0.14;
  }
}
