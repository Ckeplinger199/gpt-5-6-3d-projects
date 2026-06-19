import * as THREE from 'three';
import { createBeam, createGlassMaterial, createLineMaterial, createStandardMaterial } from './primitives.js';
import { clamp, fract, hash01, pulse } from '../utils/math.js';

export class OutputForge {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Output Synthesis Forge';
    this.group.position.set(29, 0, 0);
    this.onEvent = onEvent;
    this.mode = null;
    this.active = true;
    this.rings = [];
    this.slabs = [];
    this.waves = [];
    this.qualityBars = [];
    this.outputCoherence = 92;
    this.outputWaves = 0;
    this.autoTimer = 3.2;
    this.detail = 0.66;
    this.emissionBoost = 0;
    this.createForge();
  }

  createForge() {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(13, 0.3, 6.5),
      createGlassMaterial('#69e9ff', 0.09, { metalness: 0.72, roughness: 0.28 }),
    );
    floor.position.y = -3.7;
    this.group.add(floor);
    const floorEdges = new THREE.LineSegments(new THREE.EdgesGeometry(floor.geometry), createLineMaterial('#69e9ff', 0.24, true));
    floorEdges.position.copy(floor.position);
    this.group.add(floorEdges);

    for (let index = 0; index < 6; index += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.65 - index * 0.12, 0.09, 8, 64),
        createGlassMaterial(index % 2 ? '#8d7dff' : '#69e9ff', 0.26, { emissiveScale: 0.74, additive: true }),
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.x = -4.5 + index * 1.75;
      ring.userData.speed = (index % 2 ? -1 : 1) * (0.18 + index * 0.05);
      this.group.add(ring);
      this.rings.push(ring);
    }

    this.finalGate = new THREE.Group();
    this.finalGate.position.x = 5.3;
    const gateOuter = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.18, 10, 72),
      createStandardMaterial('#eafdff', { emissiveIntensity: 1.8, metalness: 0.45, roughness: 0.2 }),
    );
    gateOuter.rotation.y = Math.PI / 2;
    this.finalGate.add(gateOuter);
    const gateInner = new THREE.Mesh(
      new THREE.TorusGeometry(2.48, 0.055, 7, 64),
      new THREE.MeshBasicMaterial({ color: '#69e9ff', transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    gateInner.rotation.y = Math.PI / 2;
    this.finalGate.add(gateInner);
    this.group.add(this.finalGate);

    this.synthesisBeams = [];
    const beamStarts = [
      [new THREE.Vector3(-6.5, -2.2, -2.2), new THREE.Vector3(4.8, 0, 0)],
      [new THREE.Vector3(-6.5, 2.2, -2.2), new THREE.Vector3(4.8, 0, 0)],
      [new THREE.Vector3(-6.5, -2.2, 2.2), new THREE.Vector3(4.8, 0, 0)],
      [new THREE.Vector3(-6.5, 2.2, 2.2), new THREE.Vector3(4.8, 0, 0)],
    ];
    beamStarts.forEach(([start, end], index) => {
      const beam = createBeam(start, end, index % 2 ? '#b184ff' : '#69e9ff', 0.025, 0.14);
      this.group.add(beam);
      this.synthesisBeams.push(beam);
    });

    this.createFormattingGrid();
    this.createSlabs();
    this.createWavePool();
    this.createQualityMeter();
  }

  createFormattingGrid() {
    const vertices = [];
    for (let index = -5; index <= 5; index += 1) {
      vertices.push(-3, index * 0.38, -2.2, 3.8, index * 0.38, -2.2);
    }
    for (let index = -8; index <= 8; index += 1) {
      vertices.push(index * 0.4, -1.9, -2.2, index * 0.4, 1.9, -2.2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    this.formattingGrid = new THREE.LineSegments(geometry, createLineMaterial('#69e9ff', 0.12, true));
    this.group.add(this.formattingGrid);
  }

  createSlabs() {
    for (let index = 0; index < 28; index += 1) {
      const slab = new THREE.Group();
      const width = 0.8 + hash01(index, 17) * 1.6;
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.45, width),
        createGlassMaterial(index % 4 === 0 ? '#b184ff' : '#69e9ff', 0.22, { emissiveScale: 0.62, additive: true }),
      );
      slab.add(plate);
      const lineCount = 2 + (index % 4);
      for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
        const line = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.035, width * (0.25 + hash01(index * 7 + lineIndex, 32) * 0.55)),
          new THREE.MeshBasicMaterial({ color: '#eaffff', transparent: true, opacity: 0.55, depthWrite: false }),
        );
        line.position.set(0.08, 0.14 - lineIndex * 0.09, -width * 0.12);
        slab.add(line);
      }
      slab.userData.phase = index / 28;
      slab.userData.lane = (index % 5) - 2;
      slab.userData.speed = 0.7 + hash01(index, 41) * 0.5;
      this.group.add(slab);
      this.slabs.push(slab);
    }
  }

  createWavePool() {
    for (let index = 0; index < 10; index += 1) {
      const wave = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.08, 7, 64),
        new THREE.MeshBasicMaterial({
          color: index % 2 ? '#b184ff' : '#69e9ff',
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      wave.rotation.y = Math.PI / 2;
      wave.position.x = 5.5;
      wave.visible = false;
      wave.userData.life = 0;
      this.group.add(wave);
      this.waves.push(wave);
    }
  }

  createQualityMeter() {
    this.qualityMeter = new THREE.Group();
    this.qualityMeter.position.set(0, 3.7, 2.7);
    for (let index = 0; index < 12; index += 1) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.16 + index * 0.08, 0.22),
        createStandardMaterial(index > 9 ? '#ffd36f' : '#6ff4b2', {
          emissiveIntensity: 0.8,
          metalness: 0.3,
          roughness: 0.2,
          transparent: true,
          opacity: 0.72,
        }),
      );
      bar.position.x = -1.9 + index * 0.35;
      this.qualityMeter.add(bar);
      this.qualityBars.push(bar);
    }
    this.group.add(this.qualityMeter);
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('output');
    this.rings.forEach((ring, index) => {
      const color = index % 2 ? mode.secondary : mode.primary;
      ring.material.color.set(color);
      ring.material.emissive.set(color);
    });
    this.finalGate.children[0].material.emissive.set(mode.accent);
    this.finalGate.children[1].material.color.set(mode.primary);
    this.formattingGrid.material.color.set(mode.primary);
    this.synthesisBeams.forEach((beam, index) => beam.material.color.set(index % 2 ? mode.secondary : mode.primary));
    this.waves.forEach((wave, index) => wave.material.color.set(index % 2 ? mode.secondary : mode.accent));
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
    this.slabs.forEach((slab, index) => { slab.visible = this.detail > 0.32 || index % 2 === 0; });
    this.formattingGrid.visible = this.detail > 0.2;
  }

  setQuality(value) {
    this.outputCoherence = clamp(Number(value), 0, 100);
  }

  generateWave(manual = true) {
    const wave = this.waves.find((candidate) => candidate.userData.life <= 0);
    if (!wave) return false;
    wave.userData.life = 1;
    wave.visible = true;
    wave.position.set(5.5, 0, 0);
    wave.scale.setScalar(0.4);
    wave.material.opacity = 1;
    this.outputWaves += 1;
    this.emissionBoost = 1.8;
    if (manual) this.onEvent('Output synthesis wave emitted.', 'success');
    return true;
  }

  update(delta, time) {
    if (this.emissionBoost > 0 && delta > 0) this.emissionBoost = Math.max(0, this.emissionBoost - delta);
    if (this.active && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0) {
        this.generateWave(false);
        this.onEvent('Response slab finalized at output gate.', 'success');
        this.autoTimer = this.mode?.id === 'creative' ? 2.1 : 4.8;
      }
    }

    if (delta > 0) {
      this.rings.forEach((ring, index) => {
        ring.rotation.x += delta * ring.userData.speed * (this.active ? 1.6 : 0.25);
        ring.material.opacity = 0.08 + (this.active ? 0.2 : 0.03) + pulse(time, 1.4, index) * 0.08;
      });
      this.finalGate.rotation.x += delta * (this.active ? 0.18 : 0.04);
      this.finalGate.children[1].rotation.x -= delta * (this.active ? 0.7 : 0.1);
    }

    const speed = 0.095 * (this.mode?.tokenMultiplier ?? 1) * (1 + this.emissionBoost * 0.5);
    this.slabs.forEach((slab, index) => {
      if (!slab.visible) return;
      const t = fract(slab.userData.phase + time * speed * slab.userData.speed);
      slab.position.set(
        -5.8 + t * 11.2,
        slab.userData.lane * 0.62 + Math.sin(time * 0.5 + index) * 0.12,
        Math.sin(index * 1.3) * 1.5,
      );
      slab.rotation.x = Math.sin(time * 0.7 + index) * 0.14;
      slab.rotation.y = Math.PI / 2;
      const gatePulse = Math.sin(t * Math.PI);
      slab.scale.setScalar(0.6 + gatePulse * 0.65 + this.emissionBoost * 0.2);
      slab.children[0].material.opacity = this.active ? 0.18 + gatePulse * 0.68 : 0.08;
    });

    this.synthesisBeams.forEach((beam, index) => {
      beam.material.opacity = this.active ? 0.08 + pulse(time, 4, index) * (0.28 + this.emissionBoost * 0.22) : 0.02;
    });
    this.formattingGrid.material.opacity = this.active ? 0.08 + pulse(time, 1.8) * 0.12 : 0.025;

    this.waves.forEach((wave, index) => {
      if (wave.userData.life <= 0) return;
      if (delta > 0) wave.userData.life -= delta * 0.34;
      const progress = 1 - Math.max(0, wave.userData.life);
      wave.position.x = 5.5 + progress * 12;
      wave.scale.setScalar(0.5 + progress * 4.4);
      wave.material.opacity = Math.max(0, wave.userData.life) * (0.45 + pulse(time, 4, index) * 0.4);
      if (wave.userData.life <= 0) {
        wave.visible = false;
        wave.material.opacity = 0;
      }
    });

    const litBars = Math.round(this.outputCoherence / (100 / this.qualityBars.length));
    this.qualityBars.forEach((bar, index) => {
      const lit = index < litBars;
      bar.material.emissive.set(lit ? (index > 9 ? '#ffd36f' : '#6ff4b2') : '#243840');
      bar.material.emissiveIntensity = lit ? 1.3 + pulse(time, 2.4, index) * 0.45 : 0.12;
      bar.material.opacity = lit ? 0.84 : 0.2;
    });
  }

  reset() {
    this.outputCoherence = 92;
    this.outputWaves = 0;
    this.autoTimer = 3.2;
    this.emissionBoost = 0;
    this.rings.forEach((ring) => ring.rotation.set(0, Math.PI / 2, 0));
    this.waves.forEach((wave) => {
      wave.userData.life = 0;
      wave.visible = false;
      wave.material.opacity = 0;
    });
  }

  status() {
    return `${Math.round(this.outputCoherence)}% COHERENCE · ${this.outputWaves} WAVES`;
  }
}
