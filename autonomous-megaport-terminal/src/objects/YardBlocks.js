import * as THREE from 'three';
import { Container } from './Container.js';
import { YARD_BLOCK_CONFIGS } from '../config/portLayout.js';
import { seededRandom } from '../utils/math.js';

export class YardBlocks {
  constructor(scene, idFactory, containerRegistry) {
    this.assetType = 'yard-blocks';
    this.id = 'YARD-INVENTORY';
    this.scene = scene;
    this.idFactory = idFactory;
    this.containerRegistry = containerRegistry;
    this.group = new THREE.Group();
    this.group.name = 'Container yard blocks';
    this.blocks = new Map();
    this.slots = [];
    this.slotByKey = new Map();
    this.random = seededRandom(4407);
    scene.add(this.group);
    this.buildBlocks();
    this.seedInitialInventory();
  }

  buildBlocks() {
    const padMaterial = new THREE.MeshStandardMaterial({ color: 0x343f44, roughness: 0.93, metalness: 0.05 });
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xd7c85d, toneMapped: false });

    for (const config of YARD_BLOCK_CONFIGS) {
      const block = { ...config, slots: [], assetType: 'yard-block', description: `${config.label} container inventory` };
      this.blocks.set(config.id, block);

      const padWidth = config.bays * 11.4 + 4;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(padWidth, 0.12, 12.4), padMaterial);
      pad.position.set(config.centerX, 0.03, config.centerZ);
      pad.receiveShadow = true;
      pad.userData.asset = block;
      pad.userData.selectable = true;
      this.group.add(pad);

      for (let bay = 0; bay < config.bays; bay += 1) {
        const x = config.centerX + (bay - (config.bays - 1) / 2) * 11.35;
        for (let row = 0; row < config.rows; row += 1) {
          const z = config.centerZ + (row - (config.rows - 1) / 2) * 3.15;
          const corner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 2.8), lineMaterial);
          corner.position.set(x - 5.3, 0.115, z);
          this.group.add(corner);
          const corner2 = corner.clone();
          corner2.position.x = x + 5.3;
          this.group.add(corner2);
          for (let tier = 0; tier < config.tiers; tier += 1) {
            const key = `${config.id}-${bay}-${row}-${tier}`;
            const slot = {
              key,
              blockId: config.id,
              bay,
              row,
              tier,
              position: new THREE.Vector3(x, 1.36 + tier * 2.78, z),
              occupied: false,
              reserved: false,
              container: null,
            };
            block.slots.push(slot);
            this.slots.push(slot);
            this.slotByKey.set(key, slot);
          }
        }
      }

      const signCanvas = document.createElement('canvas');
      signCanvas.width = 512;
      signCanvas.height = 128;
      const ctx = signCanvas.getContext('2d');
      ctx.fillStyle = '#0d2632';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#72d7f5';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = '#e5f6fc';
      ctx.font = '700 58px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`BLOCK ${config.id}`, 256, 82);
      const texture = new THREE.CanvasTexture(signCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.9), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
      sign.position.set(config.centerX, 3.4, config.centerZ + 7.1);
      this.group.add(sign);
    }
  }

  seedInitialInventory() {
    const counts = { A: 22, B: 22, C: 18 };
    for (const [blockId, count] of Object.entries(counts)) {
      for (let i = 0; i < count; i += 1) {
        const slot = this.reserveSlot(blockId);
        if (!slot) break;
        const data = this.idFactory.nextContainerData({
          status: 'IN_YARD',
          priority: this.random() > 0.82 ? 'HIGH' : 'STANDARD',
        });
        const container = new Container(data, { detailed: i % 3 === 0 });
        container.createdAt = -200 + i;
        container.loadEligible = blockId !== 'C';
        container.readyAt = 0;
        this.containerRegistry.push(container);
        this.occupySlot(slot, container);
      }
    }
  }

  getBlock(blockId) {
    return this.blocks.get(blockId);
  }

  columnHeight(blockId, bay, row) {
    const block = this.blocks.get(blockId);
    let height = 0;
    for (let tier = 0; tier < block.tiers; tier += 1) {
      const slot = this.slotByKey.get(`${blockId}-${bay}-${row}-${tier}`);
      if (slot.occupied || slot.reserved) height = tier + 1;
      else break;
    }
    return height;
  }

  reserveSlot(blockId) {
    const block = this.blocks.get(blockId);
    if (!block) return null;
    const candidates = [];
    for (let bay = 0; bay < block.bays; bay += 1) {
      for (let row = 0; row < block.rows; row += 1) {
        const height = this.columnHeight(blockId, bay, row);
        if (height < block.tiers) {
          const slot = this.slotByKey.get(`${blockId}-${bay}-${row}-${height}`);
          candidates.push({ slot, height, bias: this.random() });
        }
      }
    }
    candidates.sort((a, b) => a.height - b.height || a.bias - b.bias);
    const choice = candidates[0]?.slot ?? null;
    if (choice) choice.reserved = true;
    return choice;
  }

  releaseReservation(slot) {
    if (slot && !slot.occupied) slot.reserved = false;
  }

  occupySlot(slot, container) {
    if (!slot) throw new Error('A yard slot is required');
    slot.occupied = true;
    slot.reserved = false;
    slot.container = container;
    container.slot = slot;
    this.group.attach(container.group);
    container.group.position.copy(slot.position);
    container.group.rotation.set(0, 0, 0);
    container.setStatus('IN_YARD');
  }

  releaseContainer(container) {
    const slot = container.slot;
    if (!slot) return null;
    slot.occupied = false;
    slot.reserved = false;
    slot.container = null;
    container.slot = null;
    return slot;
  }

  isTopSlot(slot) {
    const block = this.blocks.get(slot.blockId);
    for (let tier = slot.tier + 1; tier < block.tiers; tier += 1) {
      const above = this.slotByKey.get(`${slot.blockId}-${slot.bay}-${slot.row}-${tier}`);
      if (above.occupied || above.reserved) return false;
    }
    return true;
  }

  getLoadCandidate(simTime, allowedBlocks = ['A', 'B']) {
    const priorityScore = { EXPEDITE: 3, HIGH: 2, STANDARD: 1 };
    const candidates = this.slots
      .filter((slot) => slot.occupied
        && allowedBlocks.includes(slot.blockId)
        && this.isTopSlot(slot)
        && slot.container?.loadEligible
        && !slot.container.reservedForLoad
        && slot.container.status === 'IN_YARD'
        && slot.container.readyAt <= simTime)
      .map((slot) => slot.container);
    candidates.sort((a, b) =>
      (priorityScore[b.priority] - priorityScore[a.priority])
      || a.readyAt - b.readyAt
      || a.createdAt - b.createdAt,
    );
    return candidates[0] ?? null;
  }

  get occupancy() {
    return this.slots.filter((slot) => slot.occupied || slot.reserved).length / this.slots.length;
  }

  get occupiedCount() {
    return this.slots.filter((slot) => slot.occupied).length;
  }

  get capacity() {
    return this.slots.length;
  }
}
