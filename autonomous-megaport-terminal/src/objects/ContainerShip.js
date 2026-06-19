import * as THREE from 'three';
import { Container } from './Container.js';
import { SHIP_CONFIG } from '../config/portLayout.js';
import { seededRandom } from '../utils/math.js';

function tagAsset(root, asset) {
  root.traverse((object) => {
    object.userData.asset = asset;
    object.userData.selectable = true;
  });
}

function createHullBow(width, height, length, material) {
  const geometry = new THREE.BufferGeometry();
  const w = width / 2;
  const h = height / 2;
  const vertices = new Float32Array([
    -length / 2, -h, -w,
    -length / 2, -h, w,
    -length / 2, h, -w,
    -length / 2, h, w,
    length / 2, -h * 0.55, 0,
    length / 2, h * 0.55, 0,
  ]);
  const indices = [
    0, 1, 2, 2, 1, 3,
    0, 4, 1,
    2, 3, 5,
    0, 2, 4, 2, 5, 4,
    1, 4, 3, 3, 4, 5,
  ];
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class ContainerShip {
  constructor(scene, idFactory, containerRegistry) {
    this.assetType = 'ship';
    this.id = 'MV AURORA MEGAPORT';
    this.description = '13,900 TEU autonomous-ready container vessel';
    this.scene = scene;
    this.idFactory = idFactory;
    this.containerRegistry = containerRegistry;
    this.targetLoads = SHIP_CONFIG.targetLoads;
    this.loadedBySimulation = 0;
    this.slots = [];
    this.slotByKey = new Map();
    this.currentTargetSlot = null;
    this.random = seededRandom(1877);

    this.group = new THREE.Group();
    this.group.name = this.id;
    this.group.position.set(SHIP_CONFIG.centerX, 0, SHIP_CONFIG.centerZ);
    scene.add(this.group);

    const hullMaterial = new THREE.MeshStandardMaterial({ color: 0x172b3b, metalness: 0.62, roughness: 0.45 });
    const lowerMaterial = new THREE.MeshStandardMaterial({ color: 0x6b252a, metalness: 0.5, roughness: 0.52 });
    const deckMaterial = new THREE.MeshStandardMaterial({ color: 0x596268, metalness: 0.5, roughness: 0.55 });
    const whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xdce3e4, metalness: 0.22, roughness: 0.5 });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x1b2429, metalness: 0.72, roughness: 0.32 });

    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(112, 8.4, SHIP_CONFIG.width), hullMaterial);
    mainHull.position.set(-6, 0.8, 0);
    mainHull.castShadow = true;
    mainHull.receiveShadow = true;
    this.group.add(mainHull);

    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(114, 3.5, SHIP_CONFIG.width * 0.84), lowerMaterial);
    lowerHull.position.set(-7, -3.7, 0);
    lowerHull.castShadow = true;
    this.group.add(lowerHull);

    const bow = createHullBow(SHIP_CONFIG.width, 8.4, 20, hullMaterial);
    bow.position.set(60, 0.8, 0);
    this.group.add(bow);
    const lowerBow = createHullBow(SHIP_CONFIG.width * 0.84, 3.5, 20, lowerMaterial);
    lowerBow.position.set(59, -3.7, 0);
    this.group.add(lowerBow);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(122, 0.58, SHIP_CONFIG.width - 1.3), deckMaterial);
    deck.position.set(-2, SHIP_CONFIG.deckY - 0.3, 0);
    deck.receiveShadow = true;
    this.group.add(deck);

    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(124, 0.32, 0.25), whiteMaterial);
      rail.position.set(-2, SHIP_CONFIG.deckY + 0.3, side * (SHIP_CONFIG.width / 2 - 0.35));
      this.group.add(rail);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(14, 12, 19), whiteMaterial);
    bridge.position.set(-53, 10.2, 0);
    bridge.castShadow = true;
    this.group.add(bridge);
    const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(16, 2.1, 21), darkMaterial);
    bridgeTop.position.set(-53, 17.0, 0);
    bridgeTop.castShadow = true;
    this.group.add(bridgeTop);

    const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x57a8c2, toneMapped: false });
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i += 1) {
        const window = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.7), windowMaterial);
        window.position.set(-57.2 + i * 1.4, 13.2, side * 9.52);
        window.rotation.y = side > 0 ? 0 : Math.PI;
        this.group.add(window);
      }
    }

    const funnel = new THREE.Mesh(new THREE.BoxGeometry(5.5, 7.0, 6.5), new THREE.MeshStandardMaterial({ color: 0xd0a83d, metalness: 0.35, roughness: 0.48 }));
    funnel.position.set(-47, 20.4, 0);
    funnel.castShadow = true;
    this.group.add(funnel);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 11, 10), darkMaterial);
    mast.position.set(-57, 24, 0);
    this.group.add(mast);

    for (const x of [-67, 58]) {
      for (const z of [-9.8, 9.8]) {
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.8, 12), darkMaterial);
        bollard.position.set(x, SHIP_CONFIG.deckY + 0.35, z);
        this.group.add(bollard);
      }
    }

    this.buildSlots();

    this.targetHighlight = new THREE.Mesh(
      new THREE.BoxGeometry(11.2, 2.85, 2.8),
      new THREE.MeshBasicMaterial({ color: 0x63f0ad, wireframe: true, transparent: true, opacity: 0.72, depthTest: false }),
    );
    this.targetHighlight.visible = false;
    this.targetHighlight.renderOrder = 18;
    scene.add(this.targetHighlight);

    this.seedManifest();

    const mooringMaterial = new THREE.LineBasicMaterial({ color: 0x2a2520 });
    for (const [shipX, quayX] of [[-62, -72], [-45, -50], [47, 52], [61, 76]]) {
      const points = [
        new THREE.Vector3(SHIP_CONFIG.centerX + shipX, 4.7, SHIP_CONFIG.centerZ + 9.5),
        new THREE.Vector3(SHIP_CONFIG.centerX + quayX, 0.7, -35.5),
      ];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), mooringMaterial);
      scene.add(line);
    }

    tagAsset(this.group, this);
  }

  buildSlots() {
    for (let bay = 0; bay < SHIP_CONFIG.bays; bay += 1) {
      const x = -39 + bay * 10.25;
      for (let row = 0; row < SHIP_CONFIG.rows; row += 1) {
        const z = (row - (SHIP_CONFIG.rows - 1) / 2) * 3.0;
        for (let tier = 0; tier < SHIP_CONFIG.tiers; tier += 1) {
          const key = `B${String(bay + 1).padStart(2, '0')}-R${String(row + 1).padStart(2, '0')}-T${String(tier + 1).padStart(2, '0')}`;
          const localPosition = new THREE.Vector3(x, SHIP_CONFIG.deckY + 1.36 + tier * 2.78, z);
          const worldPosition = localPosition.clone().add(this.group.position);
          const slot = { key, bay, row, tier, localPosition, position: worldPosition, occupied: false, reserved: false, container: null };
          this.slots.push(slot);
          this.slotByKey.set(key, slot);
        }
      }
    }
  }

  seedManifest() {
    const target = 28;
    for (let i = 0; i < target; i += 1) {
      const slot = this.reserveSlot();
      if (!slot) break;
      const container = new Container(this.idFactory.nextContainerData({ status: 'ON_SHIP' }), { detailed: i % 4 === 0 });
      container.loadEligible = false;
      this.containerRegistry.push(container);
      this.occupySlot(slot, container, false);
    }
    this.currentTargetSlot = null;
    this.targetHighlight.visible = false;
  }

  columnHeight(bay, row) {
    let height = 0;
    for (let tier = 0; tier < SHIP_CONFIG.tiers; tier += 1) {
      const slot = this.slots.find((candidate) => candidate.bay === bay && candidate.row === row && candidate.tier === tier);
      if (slot.occupied || slot.reserved) height = tier + 1;
      else break;
    }
    return height;
  }

  reserveSlot(preferredX = null) {
    if (this.loadedBySimulation >= this.targetLoads) return null;
    const candidates = [];
    for (let bay = 0; bay < SHIP_CONFIG.bays; bay += 1) {
      for (let row = 0; row < SHIP_CONFIG.rows; row += 1) {
        const height = this.columnHeight(bay, row);
        if (height >= SHIP_CONFIG.tiers) continue;
        const slot = this.slots.find((candidate) => candidate.bay === bay && candidate.row === row && candidate.tier === height);
        const distance = preferredX == null ? 0 : Math.abs(slot.position.x - preferredX);
        candidates.push({ slot, height, distance, random: this.random() });
      }
    }
    candidates.sort((a, b) => a.height - b.height || a.distance - b.distance || a.random - b.random);
    const slot = candidates[0]?.slot ?? null;
    if (slot) {
      slot.reserved = true;
      this.setTargetSlot(slot);
    }
    return slot;
  }

  releaseReservation(slot) {
    if (slot && !slot.occupied) slot.reserved = false;
    if (this.currentTargetSlot === slot) this.setTargetSlot(null);
  }

  setTargetSlot(slot) {
    this.currentTargetSlot = slot;
    this.targetHighlight.visible = Boolean(slot);
    if (slot) this.targetHighlight.position.copy(slot.position);
  }

  occupySlot(slot, container, countManifest = true) {
    slot.occupied = true;
    slot.reserved = false;
    slot.container = container;
    container.shipSlot = slot;
    this.group.attach(container.group);
    container.group.position.copy(slot.localPosition);
    container.group.rotation.set(0, 0, 0);
    container.setStatus('ON_SHIP');
    if (countManifest) this.loadedBySimulation += 1;
    if (this.currentTargetSlot === slot) this.setTargetSlot(null);
  }

  get progress() {
    return Math.min(1, this.loadedBySimulation / this.targetLoads);
  }

  get occupancy() {
    return this.slots.filter((slot) => slot.occupied || slot.reserved).length / this.slots.length;
  }
}
