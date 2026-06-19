import * as THREE from 'three';
import { createGlassMaterial, createLineMaterial } from './primitives.js';
import { pulse, TAU } from '../utils/math.js';

export class AttentionRings {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Attention Rings';
    this.onEvent = onEvent;
    this.rings = [];
    this.mode = null;
    this.enabled = true;
    this.detail = 0.66;
    this.activeHeadCount = 0;
    this.focusPulse = 0;
    this.createRings();
  }

  createRings() {
    const headGeometry = new THREE.SphereGeometry(0.13, 10, 8);
    for (let ringIndex = 0; ringIndex < 6; ringIndex += 1) {
      const radius = 6.4 + ringIndex * 0.88;
      const ringGroup = new THREE.Group();
      ringGroup.rotation.set(
        0.24 + ringIndex * 0.49,
        ringIndex * 0.37,
        0.18 + ringIndex * 0.28,
      );
      ringGroup.userData.baseRotation = ringGroup.rotation.clone();
      ringGroup.userData.speed = (ringIndex % 2 ? -1 : 1) * (0.08 + ringIndex * 0.022);
      ringGroup.userData.radius = radius;

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.055 + ringIndex * 0.008, 8, 160),
        createGlassMaterial(ringIndex % 2 ? '#8d7dff' : '#69e9ff', 0.25 - ringIndex * 0.018, {
          emissiveScale: 0.62,
          additive: true,
          transmission: 0,
        }),
      );
      ringGroup.add(torus);

      const secondary = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.16, 0.012, 5, 128),
        new THREE.MeshBasicMaterial({
          color: ringIndex % 2 ? '#b391ff' : '#b9f7ff',
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      ringGroup.add(secondary);

      const headCount = 8 + (ringIndex % 2) * 2;
      const heads = [];
      const beamPositions = [];
      for (let headIndex = 0; headIndex < headCount; headIndex += 1) {
        const angle = (headIndex / headCount) * TAU;
        const material = new THREE.MeshStandardMaterial({
          color: '#d8fbff',
          emissive: ringIndex % 2 ? '#9d7cff' : '#69e9ff',
          emissiveIntensity: 2,
          metalness: 0.2,
          roughness: 0.18,
          transparent: true,
          opacity: 0.88,
        });
        const head = new THREE.Mesh(headGeometry, material);
        head.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        head.userData.angle = angle;
        head.userData.phase = headIndex * 0.75 + ringIndex;
        head.userData.active = false;
        ringGroup.add(head);
        heads.push(head);
        beamPositions.push(head.position.x, head.position.y, 0, 0, 0, 0);
      }

      const beamGeometry = new THREE.BufferGeometry();
      beamGeometry.setAttribute('position', new THREE.Float32BufferAttribute(beamPositions, 3));
      const beams = new THREE.LineSegments(
        beamGeometry,
        createLineMaterial(ringIndex % 2 ? '#9c7dff' : '#69e9ff', 0.055, true),
      );
      ringGroup.add(beams);

      const markerGeometry = new THREE.BoxGeometry(0.3, 0.065, 0.11);
      const markers = [];
      for (let markerIndex = 0; markerIndex < 24; markerIndex += 1) {
        const angle = (markerIndex / 24) * TAU;
        const marker = new THREE.Mesh(
          markerGeometry,
          new THREE.MeshBasicMaterial({
            color: markerIndex % 4 === 0 ? '#efffff' : '#447c91',
            transparent: true,
            opacity: markerIndex % 4 === 0 ? 0.58 : 0.18,
            depthWrite: false,
          }),
        );
        marker.position.set(Math.cos(angle) * (radius + 0.35), Math.sin(angle) * (radius + 0.35), 0);
        marker.rotation.z = angle;
        ringGroup.add(marker);
        markers.push(marker);
      }

      this.group.add(ringGroup);
      this.rings.push({ group: ringGroup, torus, secondary, heads, beams, markers, headCount, ringIndex });
    }
  }

  setMode(mode) {
    this.mode = mode;
    this.enabled = mode.active.includes('attention');
    this.rings.forEach((ring, index) => {
      const color = index % 2 ? mode.secondary : mode.primary;
      ring.torus.material.color.set(color);
      ring.torus.material.emissive.set(color);
      ring.secondary.material.color.set(color);
      ring.beams.material.color.set(color);
      ring.heads.forEach((head, headIndex) => {
        head.material.emissive.set(headIndex % 3 === 0 ? mode.accent : color);
      });
    });
  }

  setDetailDensity(value) {
    this.detail = Math.max(0.1, Math.min(1, value));
    this.rings.forEach((ring, index) => {
      ring.group.visible = index < 5 || this.detail > 0.45;
      ring.markers.forEach((marker, markerIndex) => {
        marker.visible = this.detail > 0.38 || markerIndex % 3 === 0;
      });
    });
  }

  synchronize() {
    this.focusPulse = 2.4;
    this.onEvent('Attention heads synchronized.', 'success');
  }

  update(delta, time) {
    if (this.focusPulse > 0 && delta > 0) this.focusPulse = Math.max(0, this.focusPulse - delta);
    this.activeHeadCount = 0;
    const modeFactor = this.enabled ? 1 : 0.16;
    const focus = this.focusPulse > 0 ? 1.4 : 1;

    if (delta <= 0) return;
    this.rings.forEach((ring, ringIndex) => {
      if (!ring.group.visible) return;
      const speed = (this.mode?.ringSpeed ?? 1) * focus;
      ring.group.rotation.z += delta * ring.group.userData.speed * speed * modeFactor;
      ring.group.rotation.y += delta * ring.group.userData.speed * 0.42 * speed * modeFactor;
      ring.torus.material.opacity = 0.08 + modeFactor * 0.16 + pulse(time, 1.1, ringIndex) * 0.07;
      ring.secondary.material.opacity = 0.06 + modeFactor * 0.12;
      ring.beams.material.opacity = 0.018 + modeFactor * (0.035 + pulse(time, 2.1, ringIndex) * 0.08);

      ring.heads.forEach((head, headIndex) => {
        const selector = pulse(time, 1.8 + ringIndex * 0.12, head.userData.phase);
        const threshold = this.enabled ? 0.45 - (this.mode?.coreIntensity ?? 1) * 0.04 : 0.92;
        head.userData.active = selector > threshold;
        if (head.userData.active) this.activeHeadCount += 1;
        const scale = 0.55 + selector * (this.enabled ? 1.35 : 0.28) * focus;
        head.scale.setScalar(scale);
        head.material.emissiveIntensity = head.userData.active ? 3.4 * focus : 0.55;
        head.material.opacity = head.userData.active ? 1 : 0.28;
      });

      ring.markers.forEach((marker, markerIndex) => {
        marker.material.opacity = 0.08 + pulse(time, 2.6, markerIndex * 0.2 + ringIndex) * 0.38 * modeFactor;
      });
    });
  }

  reset() {
    this.focusPulse = 0;
    this.rings.forEach((ring) => {
      ring.group.rotation.copy(ring.group.userData.baseRotation);
      ring.heads.forEach((head) => {
        head.scale.setScalar(1);
        head.userData.active = false;
      });
    });
    this.activeHeadCount = 0;
  }

  status() {
    return `${this.activeHeadCount} HEADS ACTIVE · ${this.rings.filter((ring) => ring.group.visible).length} RINGS`;
  }
}
