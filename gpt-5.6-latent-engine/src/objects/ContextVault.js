import * as THREE from 'three';
import { createGlassMaterial, createLineMaterial, createPanel, createStandardMaterial } from './primitives.js';
import { clamp, hash01, pulse, smoothstep, TAU } from '../utils/math.js';

export class ContextVault {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Context Memory Vault';
    this.group.position.set(-19, 0, 12);
    this.onEvent = onEvent;
    this.mode = null;
    this.active = false;
    this.shards = [];
    this.rings = [];
    this.capacity = 36;
    this.shardCount = 24;
    this.contextUtilization = 42;
    this.retrievalCount = 0;
    this.activeRetrievals = 0;
    this.autoTimer = 1.4;
    this.flushTimer = 0;
    this.detail = 0.66;
    this.coreTarget = new THREE.Vector3(19, 0, -12);
    this.createVault();
    this.createShards();
  }

  createVault() {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 7.5, 32, 1, true),
      createGlassMaterial('#6fffd2', 0.1, { emissiveScale: 0.38, transmission: 0.1 }),
    );
    core.rotation.z = Math.PI / 2;
    this.group.add(core);

    for (let index = 0; index < 5; index += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.1 + index * 0.44, 0.06 + index * 0.006, 7, 96),
        new THREE.MeshBasicMaterial({
          color: index % 2 ? '#7792ff' : '#6fffd2',
          transparent: true,
          opacity: 0.24 - index * 0.02,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      ring.rotation.set(Math.PI / 2, index * 0.15, index * 0.18);
      ring.userData.baseRotation = ring.rotation.clone();
      ring.userData.speed = (index % 2 ? -1 : 1) * (0.08 + index * 0.025);
      this.group.add(ring);
      this.rings.push(ring);
    }

    const scrollMaterial = createGlassMaterial('#a2ffd9', 0.16, { metalness: 0.5, roughness: 0.28 });
    for (let index = 0; index < 4; index += 1) {
      const scroll = new THREE.Mesh(new THREE.TorusGeometry(1.55 + index * 0.18, 0.08, 6, 80, Math.PI * 1.55), scrollMaterial.clone());
      scroll.rotation.set(index * 0.5, Math.PI / 2, index * 0.34);
      scroll.userData.speed = (index % 2 ? -1 : 1) * 0.12;
      this.group.add(scroll);
      this.rings.push(scroll);
    }

    const shelfMaterial = createStandardMaterial('#235467', { emissiveIntensity: 0.12, metalness: 0.82, roughness: 0.28, transparent: true, opacity: 0.66 });
    for (let shelfIndex = 0; shelfIndex < 12; shelfIndex += 1) {
      const angle = (shelfIndex / 12) * TAU;
      const shelf = new THREE.Group();
      shelf.position.set(Math.cos(angle) * 5.2, -2.4 + (shelfIndex % 3) * 2.4, Math.sin(angle) * 5.2);
      shelf.lookAt(0, shelf.position.y, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.6), shelfMaterial.clone());
      shelf.add(body);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), createLineMaterial('#68d6c0', 0.24, true));
      shelf.add(edges);
      for (let row = 0; row < 5; row += 1) {
        const slot = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.06, 0.04),
          new THREE.MeshBasicMaterial({ color: row % 2 ? '#7592ff' : '#6fffd2', transparent: true, opacity: 0.32, depthWrite: false }),
        );
        slot.position.set(0, 0.58 - row * 0.28, 0.32);
        shelf.add(slot);
      }
      this.group.add(shelf);
    }

    this.relevancePanel = createPanel(3.2, 2.2, '#6fffd2');
    this.relevancePanel.position.set(-5.6, 2.7, 1.8);
    this.relevancePanel.rotation.y = Math.PI / 2.8;
    this.group.add(this.relevancePanel);

    this.contextRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.16, 8, 128),
      createGlassMaterial('#e5ff7b', 0.22, { emissiveScale: 0.75, additive: true }),
    );
    this.contextRing.rotation.x = Math.PI / 2;
    this.contextRing.scale.set(1, 0.72, 1);
    this.group.add(this.contextRing);
  }

  createShards() {
    const geometry = new THREE.BoxGeometry(0.38, 0.58, 0.1);
    for (let index = 0; index < this.capacity; index += 1) {
      const priority = 0.15 + hash01(index, 56) * 0.85;
      const age = hash01(index, 72);
      const material = createStandardMaterial(index % 5 === 0 ? '#e7ff7b' : '#73f5cf', {
        emissiveIntensity: 0.45 + priority,
        metalness: 0.25,
        roughness: 0.24,
        transparent: true,
        opacity: 0.25 + (1 - age) * 0.65,
        colorScale: 0.7,
      });
      const shard = new THREE.Mesh(geometry, material);
      shard.userData = {
        index,
        priority,
        age,
        angle: (index / this.capacity) * TAU,
        radius: 2.65 + (index % 4) * 0.62,
        y: -2.7 + (index % 7) * 0.9,
        speed: 0.08 + hash01(index, 91) * 0.14,
        state: 'idle',
        progress: 0,
        cooldown: 0,
        start: new THREE.Vector3(),
      };
      shard.visible = index < this.shardCount;
      this.group.add(shard);
      this.shards.push(shard);
    }
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('memory');
    this.rings.forEach((ring, index) => ring.material.color.set(index % 2 ? mode.secondary : mode.primary));
    this.contextRing.material.color.set(this.active ? mode.accent : '#e5ff7b');
    this.contextRing.material.emissive.set(this.active ? mode.accent : '#e5ff7b');
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
    this.shards.forEach((shard, index) => {
      shard.visible = index < this.shardCount && (this.detail > 0.35 || index % 2 === 0);
    });
  }

  getOrbitPosition(shard, time, target = new THREE.Vector3()) {
    const data = shard.userData;
    const angle = data.angle + time * data.speed;
    target.set(
      Math.cos(angle) * data.radius,
      data.y + Math.sin(time * 0.35 + data.angle) * 0.32,
      Math.sin(angle) * data.radius,
    );
    return target;
  }

  retrieve(count = 3, manual = true) {
    const candidates = this.shards
      .filter((shard) => shard.visible && shard.userData.state === 'idle')
      .sort((a, b) => b.userData.priority - a.userData.priority)
      .slice(0, count);
    candidates.forEach((shard) => {
      shard.userData.state = 'retrieving';
      shard.userData.progress = 0;
      shard.userData.start.copy(shard.position);
    });
    if (candidates.length && manual) this.onEvent(`Memory retrieval opened: ${candidates.length} shards prioritized.`, 'accent');
    return candidates.length;
  }

  addShard() {
    if (this.shardCount >= this.capacity) {
      this.onEvent('Context vault at maximum shard capacity.', 'warning');
      return false;
    }
    this.shardCount += 1;
    const shard = this.shards[this.shardCount - 1];
    shard.visible = true;
    shard.userData.age = 0;
    shard.userData.priority = 0.95;
    shard.material.opacity = 1;
    shard.material.emissiveIntensity = 2.2;
    this.contextUtilization = clamp(this.contextUtilization + 2.4, 0, 100);
    this.onEvent(`Memory shard ${String(this.shardCount).padStart(2, '0')} indexed.`, 'success');
    return true;
  }

  flush() {
    this.flushTimer = 2.8;
    this.contextUtilization = 0;
    this.shards.forEach((shard) => {
      shard.userData.state = 'idle';
      shard.userData.progress = 0;
    });
    this.onEvent('Context flushed.', 'warning');
  }

  update(delta, time) {
    if (this.flushTimer > 0 && delta > 0) this.flushTimer = Math.max(0, this.flushTimer - delta);
    if (this.active && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0) {
        const retrieved = this.retrieve(2, false);
        if (retrieved) this.onEvent('Relevant context shards routed to latent core.', 'success');
        this.autoTimer = 3.8;
      }
      this.contextUtilization = clamp(this.contextUtilization + delta * 0.18, 0, 94);
    }

    this.activeRetrievals = 0;
    const orbitPosition = new THREE.Vector3();
    this.shards.forEach((shard, index) => {
      if (!shard.visible) return;
      const data = shard.userData;
      if (data.state === 'retrieving') {
        this.activeRetrievals += 1;
        if (delta > 0) data.progress += delta * (0.34 + data.priority * 0.14);
        const t = smoothstep(0, 1, data.progress);
        shard.position.copy(data.start).lerp(this.coreTarget, t);
        shard.position.y += Math.sin(t * Math.PI) * (2 + data.priority * 2.2);
        shard.scale.setScalar(1 + Math.sin(t * Math.PI) * 1.2);
        shard.material.emissiveIntensity = 1.4 + data.priority * 2.8;
        shard.material.opacity = 0.55 + (1 - t) * 0.45;
        if (data.progress >= 1) {
          data.state = 'cooldown';
          data.cooldown = 0.8;
          this.retrievalCount += 1;
          shard.visible = false;
        }
      } else if (data.state === 'cooldown') {
        if (delta > 0) data.cooldown -= delta;
        if (data.cooldown <= 0) {
          data.state = 'idle';
          data.progress = 0;
          shard.visible = index < this.shardCount && (this.detail > 0.35 || index % 2 === 0);
          this.getOrbitPosition(shard, time, shard.position);
        }
      } else {
        this.getOrbitPosition(shard, time, shard.position);
        shard.rotation.y += delta * (0.3 + data.priority * 0.5);
        shard.rotation.x = Math.sin(time * 0.7 + index) * 0.25;
        const ageOpacity = 0.18 + (1 - data.age) * 0.68;
        shard.material.opacity = this.flushTimer > 0 ? ageOpacity * (this.flushTimer / 2.8) * 0.15 : ageOpacity;
        shard.material.emissiveIntensity = 0.28 + data.priority * (this.active ? 1.8 : 0.8) + pulse(time, 2, index) * 0.18;
        shard.scale.setScalar(this.flushTimer > 0 ? 0.1 + this.flushTimer / 2.8 * 0.6 : 1);
      }
    });

    if (delta > 0) {
      this.rings.forEach((ring, index) => {
        ring.rotation.z += delta * ring.userData.speed * (this.active ? 2.2 : 0.55);
        ring.material.opacity = 0.07 + (this.active ? 0.2 : 0.06) + pulse(time, 1.1, index) * 0.06;
      });
      this.contextRing.rotation.z += delta * (this.active ? 0.32 : 0.08);
      this.contextRing.material.opacity = 0.1 + (this.contextUtilization / 100) * 0.24;
      this.contextRing.scale.y = 0.45 + this.contextUtilization / 180;
    }
  }

  reset() {
    this.shardCount = 24;
    this.contextUtilization = 42;
    this.retrievalCount = 0;
    this.activeRetrievals = 0;
    this.flushTimer = 0;
    this.autoTimer = 1.4;
    this.shards.forEach((shard, index) => {
      shard.userData.state = 'idle';
      shard.userData.progress = 0;
      shard.visible = index < this.shardCount && (this.detail > 0.35 || index % 2 === 0);
      shard.scale.setScalar(1);
    });
    this.rings.forEach((ring) => ring.rotation.copy(ring.userData.baseRotation ?? ring.rotation));
  }

  status() {
    return `${Math.round(this.contextUtilization)}% CONTEXT · ${this.activeRetrievals} RETRIEVING`;
  }
}
