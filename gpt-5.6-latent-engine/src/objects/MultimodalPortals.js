import * as THREE from 'three';
import { createGlassMaterial, createGlowSprite, createLineMaterial, createStandardMaterial, createTextSprite } from './primitives.js';
import { pulse, TAU } from '../utils/math.js';

const PORTALS = Object.freeze([
  { id: 'text', label: 'TEXT', position: [-27, 5, 0], color: '#79f2ff' },
  { id: 'image', label: 'IMAGE', position: [-26, 6, 8], color: '#ff70c9' },
  { id: 'audio', label: 'AUDIO', position: [-27, 2, 12], color: '#ffd36f' },
  { id: 'video', label: 'VIDEO', position: [-27, -2, 9], color: '#ff7a78' },
  { id: 'code', label: 'CODE', position: [-27, -4, 1], color: '#73f7ad' },
  { id: 'tools', label: 'TOOLS', position: [-26, 1, -10], color: '#b184ff' },
]);

export class MultimodalPortals {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Multimodal Portals';
    this.portals = [];
    this.mode = null;
    this.activePortalCount = 0;
    this.detail = 0.66;
    this.createPortals();
  }

  createPortals() {
    PORTALS.forEach((definition, index) => {
      const portal = new THREE.Group();
      portal.position.set(...definition.position);
      portal.rotation.y = Math.atan2(-portal.position.x, -portal.position.z) - Math.PI / 2;
      portal.userData.id = definition.id;
      portal.userData.active = false;
      portal.userData.phase = index * 0.7;

      const outer = new THREE.Mesh(
        new THREE.TorusGeometry(2.15, 0.13, 10, 64),
        createGlassMaterial(definition.color, 0.34, { emissiveScale: 0.75, additive: true, transmission: 0 }),
      );
      outer.rotation.y = Math.PI / 2;
      portal.add(outer);

      const inner = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.055, 8, 56),
        new THREE.MeshBasicMaterial({
          color: definition.color,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      inner.rotation.y = Math.PI / 2;
      portal.add(inner);

      const membrane = new THREE.Mesh(
        new THREE.CircleGeometry(1.72, 40),
        createGlassMaterial(definition.color, 0.07, { emissiveScale: 0.42, additive: true }),
      );
      membrane.rotation.y = -Math.PI / 2;
      portal.add(membrane);

      const spokes = [];
      for (let spokeIndex = 0; spokeIndex < 12; spokeIndex += 1) {
        const angle = (spokeIndex / 12) * TAU;
        const geometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, Math.cos(angle) * 1.72, Math.sin(angle) * 1.72),
          new THREE.Vector3(0, Math.cos(angle) * 2.02, Math.sin(angle) * 2.02),
        ]);
        const spoke = new THREE.Line(geometry, createLineMaterial(definition.color, 0.25, true));
        portal.add(spoke);
        spokes.push(spoke);
      }

      const icon = this.createIcon(definition.id, definition.color);
      icon.position.x = 0.12;
      portal.add(icon);

      const label = createTextSprite(definition.label, definition.color, {
        fontSize: 30,
        padding: 11,
        scale: 0.008,
        opacity: 0.72,
      });
      label.position.set(0, -2.75, 0);
      portal.add(label);

      const glow = createGlowSprite(definition.color, 5.2, 0.2);
      glow.rotation.y = Math.PI / 2;
      portal.add(glow);

      const bits = [];
      const bitGeometry = new THREE.TetrahedronGeometry(0.075, 0);
      for (let bitIndex = 0; bitIndex < 18; bitIndex += 1) {
        const bit = new THREE.Mesh(
          bitGeometry,
          new THREE.MeshBasicMaterial({ color: definition.color, transparent: true, opacity: 0.42, depthWrite: false }),
        );
        const angle = (bitIndex / 18) * TAU;
        bit.position.set(
          Math.sin(angle * 2) * 0.18,
          Math.cos(angle) * (2.4 + (bitIndex % 3) * 0.22),
          Math.sin(angle) * (2.4 + (bitIndex % 3) * 0.22),
        );
        bit.userData.angle = angle;
        bit.userData.radius = 2.4 + (bitIndex % 3) * 0.22;
        portal.add(bit);
        bits.push(bit);
      }

      this.group.add(portal);
      this.portals.push({ ...definition, portal, outer, inner, membrane, spokes, icon, label, glow, bits });
    });
  }

  createIcon(id, color) {
    const group = new THREE.Group();
    const material = createStandardMaterial(color, { emissiveIntensity: 1.5, metalness: 0.25, roughness: 0.2, colorScale: 0.72 });
    const basic = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.86, depthWrite: false, blending: THREE.AdditiveBlending });

    if (id === 'text') {
      [1.1, 0.85, 1.25, 0.72].forEach((width, index) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, width, 0.08), material.clone());
        bar.position.set(0, 0.15 + index * 0.18, (index - 1.5) * 0.34);
        bar.rotation.x = Math.PI / 2;
        group.add(bar);
      });
    } else if (id === 'image') {
      const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.1, 1.5, 1.8)), createLineMaterial(color, 0.9, true));
      group.add(frame);
      const mountainA = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.9, 3), basic.clone());
      mountainA.rotation.z = -Math.PI / 2;
      mountainA.position.set(0.08, -0.25, -0.26);
      group.add(mountainA);
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), basic.clone());
      sun.position.set(0.08, 0.45, 0.5);
      group.add(sun);
    } else if (id === 'audio') {
      for (let index = 0; index < 4; index += 1) {
        const wave = new THREE.Mesh(new THREE.TorusGeometry(0.35 + index * 0.28, 0.045, 6, 30, Math.PI), basic.clone());
        wave.rotation.set(Math.PI / 2, Math.PI / 2, index % 2 ? Math.PI : 0);
        wave.scale.z = 0.55;
        group.add(wave);
      }
    } else if (id === 'video') {
      const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.1, 1.4, 1.8)), createLineMaterial(color, 0.9, true));
      group.add(frame);
      const play = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.18, 3), basic.clone());
      play.rotation.set(0, 0, -Math.PI / 2);
      group.add(play);
    } else if (id === 'code') {
      const barGeometry = new THREE.BoxGeometry(0.12, 0.16, 1.1);
      const leftA = new THREE.Mesh(barGeometry, material.clone());
      leftA.rotation.x = 0.68;
      leftA.position.z = -0.55;
      group.add(leftA);
      const leftB = leftA.clone();
      leftB.rotation.x = -0.68;
      leftB.position.z = -0.55;
      group.add(leftB);
      const rightA = leftA.clone();
      rightA.rotation.x = -0.68;
      rightA.position.z = 0.55;
      group.add(rightA);
      const rightB = leftA.clone();
      rightB.rotation.x = 0.68;
      rightB.position.z = 0.55;
      group.add(rightB);
      const slash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.1), material.clone());
      slash.rotation.x = 0.35;
      group.add(slash);
    } else {
      const central = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), material.clone());
      group.add(central);
      for (let index = 0; index < 6; index += 1) {
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), material.clone());
        const angle = (index / 6) * TAU;
        node.position.set(0, Math.cos(angle) * 1.05, Math.sin(angle) * 1.05);
        group.add(node);
      }
    }
    return group;
  }

  setMode(mode) {
    this.mode = mode;
    const activeByMode = {
      inference: ['text'],
      reasoning: ['text', 'code'],
      fusion: ['text', 'image', 'audio', 'video', 'code', 'tools'],
      agent: ['text', 'code', 'tools'],
      memory: ['text'],
      safety: ['text'],
      creative: ['text', 'image', 'audio', 'code'],
      eval: ['text', 'code'],
    };
    const activeSet = new Set(activeByMode[mode.id] || ['text']);
    this.activePortalCount = 0;
    this.portals.forEach((portal) => {
      portal.portal.userData.active = activeSet.has(portal.id);
      if (portal.portal.userData.active) this.activePortalCount += 1;
    });
  }

  setDetailDensity(value) {
    this.detail = Math.max(0.1, Math.min(1, Number(value)));
    this.portals.forEach((portal) => {
      portal.bits.forEach((bit, index) => { bit.visible = this.detail > 0.4 || index % 3 === 0; });
      portal.spokes.forEach((spoke, index) => { spoke.visible = this.detail > 0.25 || index % 2 === 0; });
    });
  }

  update(delta, time) {
    this.portals.forEach((portal, portalIndex) => {
      const active = portal.portal.userData.active;
      const factor = active ? 1 : 0.12;
      if (delta > 0) {
        portal.outer.rotation.x += delta * (active ? 0.52 : 0.08) * (portalIndex % 2 ? -1 : 1);
        portal.inner.rotation.x -= delta * (active ? 0.82 : 0.11);
        portal.icon.rotation.x += delta * 0.18;
        portal.icon.rotation.y += delta * (active ? 0.5 : 0.12);
      }
      portal.outer.material.opacity = 0.07 + factor * 0.38 + pulse(time, 1.5, portalIndex) * factor * 0.12;
      portal.inner.material.opacity = 0.08 + factor * 0.4;
      portal.membrane.material.opacity = 0.025 + factor * (0.07 + pulse(time, 2.2, portalIndex) * 0.1);
      portal.glow.material.opacity = 0.05 + factor * 0.32;
      portal.glow.scale.setScalar(0.8 + factor * (0.25 + pulse(time, 2, portalIndex) * 0.18));
      portal.label.material.opacity = active ? 0.9 : 0.24;
      portal.spokes.forEach((spoke, index) => {
        spoke.material.opacity = 0.08 + factor * pulse(time, 3.2, index + portalIndex) * 0.58;
      });
      portal.bits.forEach((bit, bitIndex) => {
        const angle = bit.userData.angle + time * (active ? 0.38 : 0.08) * (bitIndex % 2 ? -1 : 1);
        bit.position.y = Math.cos(angle) * bit.userData.radius;
        bit.position.z = Math.sin(angle) * bit.userData.radius;
        bit.position.x = Math.sin(time + bitIndex) * 0.18;
        bit.scale.setScalar(0.45 + factor * pulse(time, 3.7, bitIndex) * 1.15);
        bit.material.opacity = 0.08 + factor * 0.72;
      });
    });
  }

  reset() {
    this.portals.forEach((portal) => {
      portal.outer.rotation.set(0, Math.PI / 2, 0);
      portal.inner.rotation.set(0, Math.PI / 2, 0);
      portal.icon.rotation.set(0, 0, 0);
    });
  }

  status() {
    return `${this.activePortalCount}/6 CHANNELS FUSED`;
  }
}
