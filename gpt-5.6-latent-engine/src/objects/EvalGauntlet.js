import * as THREE from 'three';
import { createGlassMaterial, createLineMaterial, createStandardMaterial, createTextSprite } from './primitives.js';
import { clamp, fract, pulse } from '../utils/math.js';

const CASES = ['MMLU', 'MATH', 'CODE', 'VISION', 'AUDIO', 'AGENT', 'SAFETY', 'FACT', 'LONG CTX', 'TOOLS', 'PLAN', 'ROBUST'];

export class EvalGauntlet {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Eval Gauntlet';
    this.group.position.set(22, -2, -12);
    this.onEvent = onEvent;
    this.mode = null;
    this.active = false;
    this.panels = [];
    this.packets = [];
    this.caseIndex = -1;
    this.caseTimer = 0;
    this.autoTimer = 2.2;
    this.totalCases = 0;
    this.passedCases = 0;
    this.evalScore = 0;
    this.detail = 0.66;
    this.createGauntlet();
  }

  createGauntlet() {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 8.6, 0.42),
      createGlassMaterial('#ffd36f', 0.08, { metalness: 0.7, roughness: 0.28 }),
    );
    wall.position.z = 1.1;
    this.group.add(wall);
    const wallEdges = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), createLineMaterial('#ffd36f', 0.24, true));
    wallEdges.position.copy(wall.position);
    this.group.add(wallEdges);

    CASES.forEach((name, index) => {
      const row = Math.floor(index / 4);
      const column = index % 4;
      const panel = new THREE.Group();
      panel.position.set(-4.05 + column * 2.7, 2.65 - row * 2.55, 0.72);

      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(2.25, 1.8, 0.24),
        createGlassMaterial(index % 3 === 0 ? '#ffd36f' : '#69e9ff', 0.16, { emissiveScale: 0.35 }),
      );
      panel.add(plate);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry), createLineMaterial(index % 3 === 0 ? '#ffd36f' : '#69e9ff', 0.42, true));
      panel.add(edges);

      const label = createTextSprite(name, index % 3 === 0 ? '#ffd36f' : '#69e9ff', {
        fontSize: 24,
        padding: 8,
        scale: 0.006,
        opacity: 0.74,
      });
      label.position.set(0, 0.54, 0.18);
      panel.add(label);

      const bars = [];
      for (let barIndex = 0; barIndex < 6; barIndex += 1) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.18 + barIndex * 0.17, 0.06, 0.06),
          new THREE.MeshBasicMaterial({ color: '#668694', transparent: true, opacity: 0.3, depthWrite: false }),
        );
        bar.position.set(-0.48 + barIndex * 0.15, 0.15 - barIndex * 0.13, 0.2);
        panel.add(bar);
        bars.push(bar);
      }

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8),
        new THREE.MeshBasicMaterial({ color: '#526872', transparent: true, opacity: 0.5, depthWrite: false }),
      );
      led.position.set(0.87, -0.62, 0.22);
      panel.add(led);

      this.group.add(panel);
      this.panels.push({ name, panel, plate, edges, label, bars, led, status: 'idle', score: 0 });
    });

    for (let index = 0; index < 16; index += 1) {
      const packet = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.18, 0.42),
        createStandardMaterial(index % 3 === 0 ? '#ffd36f' : '#69e9ff', {
          emissiveIntensity: 1.2,
          metalness: 0.25,
          roughness: 0.2,
          transparent: true,
          opacity: 0.76,
        }),
      );
      packet.userData.phase = index / 16;
      packet.userData.lane = index % 4;
      this.group.add(packet);
      this.packets.push(packet);
    }

    this.scoreRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.12, 8, 80),
      createGlassMaterial('#68f5b0', 0.28, { emissiveScale: 0.75, additive: true }),
    );
    this.scoreRing.position.set(0, 5.6, 0);
    this.scoreRing.rotation.x = Math.PI / 2;
    this.group.add(this.scoreRing);
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('eval');
    this.scoreRing.material.color.set(mode.accent);
    this.scoreRing.material.emissive.set(mode.accent);
    this.panels.forEach((panel, index) => {
      const color = index % 3 === 0 ? mode.accent : mode.primary;
      panel.plate.material.color.set(color);
      panel.plate.material.emissive.set(color);
      panel.edges.material.color.set(color);
    });
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
    this.panels.forEach((panel) => {
      panel.bars.forEach((bar, index) => { bar.visible = this.detail > 0.4 || index % 2 === 0; });
      panel.label.visible = this.detail > 0.24;
    });
    this.packets.forEach((packet, index) => { packet.visible = this.detail > 0.3 || index % 2 === 0; });
  }

  runCase(manual = true) {
    if (this.caseTimer > 0) return false;
    this.caseIndex = (this.caseIndex + 1) % this.panels.length;
    this.caseTimer = 2.1;
    this.panels[this.caseIndex].status = 'running';
    if (manual) this.onEvent(`Eval case dispatched: ${this.panels[this.caseIndex].name}.`, 'accent');
    return true;
  }

  finishCase() {
    const panel = this.panels[this.caseIndex];
    this.totalCases += 1;
    const score = 68 + ((this.caseIndex * 17 + this.totalCases * 13) % 31);
    const passed = score >= (panel.name === 'SAFETY' ? 82 : 75);
    panel.status = passed ? 'pass' : 'fail';
    panel.score = score;
    if (passed) this.passedCases += 1;
    const completed = this.panels.filter((candidate) => candidate.status === 'pass' || candidate.status === 'fail');
    this.evalScore = completed.length
      ? completed.reduce((sum, candidate) => sum + candidate.score, 0) / completed.length
      : 0;
    this.onEvent(`Eval case ${passed ? 'passed' : 'failed'}: ${panel.name} ${score}.`, passed ? 'success' : 'error');
  }

  update(delta, time) {
    if (this.active && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0 && this.caseTimer <= 0) {
        this.runCase(false);
        this.onEvent('Benchmark packet entered eval gauntlet.', 'info');
        this.autoTimer = 3.6;
      }
    }
    if (this.caseTimer > 0 && delta > 0) {
      this.caseTimer -= delta;
      if (this.caseTimer <= 0) this.finishCase();
    }

    this.panels.forEach((panel, panelIndex) => {
      const running = panel.status === 'running';
      const pass = panel.status === 'pass';
      const fail = panel.status === 'fail';
      panel.led.material.color.set(running ? '#ffd36f' : pass ? '#68f5b0' : fail ? '#ff4562' : '#526872');
      panel.led.material.opacity = panel.status === 'idle' ? 0.28 : 1;
      panel.led.scale.setScalar(running ? 0.8 + pulse(time, 6, panelIndex) * 0.9 : 1);
      panel.plate.material.emissiveIntensity = running ? 1.8 + pulse(time, 4, panelIndex) * 1.5 : (this.active ? 0.45 : 0.12);
      panel.plate.material.opacity = this.active ? 0.19 : 0.08;
      panel.bars.forEach((bar, barIndex) => {
        const litCount = panel.status === 'idle' ? 0 : Math.round(panel.score / 17);
        const lit = barIndex < litCount || running;
        bar.material.color.set(running ? '#ffd36f' : pass ? '#68f5b0' : fail ? '#ff4562' : '#668694');
        bar.material.opacity = lit ? 0.75 : 0.18;
      });
    });

    this.packets.forEach((packet, index) => {
      if (!packet.visible) return;
      const t = fract(packet.userData.phase + time * (this.active ? 0.11 : 0.018));
      const panel = this.panels[(index + Math.max(0, this.caseIndex)) % this.panels.length];
      const start = panel.panel.position.clone().add(new THREE.Vector3(0, 0, 1));
      const end = new THREE.Vector3(-17, 2, 12);
      packet.position.copy(start).lerp(end, t);
      packet.position.y += Math.sin(t * Math.PI) * 3.2;
      packet.scale.setScalar(0.4 + Math.sin(t * Math.PI) * 1.1);
      packet.material.opacity = this.active ? 0.35 + Math.sin(t * Math.PI) * 0.6 : 0.05;
      packet.rotation.x += delta * 0.7;
      packet.rotation.y += delta * 0.9;
    });

    if (delta > 0) {
      this.scoreRing.rotation.z += delta * (this.active ? 0.5 : 0.08);
    }
    this.scoreRing.material.opacity = 0.08 + (this.active ? 0.3 : 0.04) + pulse(time, 1.6) * 0.08;
    this.scoreRing.scale.setScalar(0.75 + (this.evalScore / 100) * 0.45);
  }

  reset() {
    this.caseIndex = -1;
    this.caseTimer = 0;
    this.autoTimer = 2.2;
    this.totalCases = 0;
    this.passedCases = 0;
    this.evalScore = 0;
    this.panels.forEach((panel) => {
      panel.status = 'idle';
      panel.score = 0;
      panel.led.material.color.set('#526872');
    });
  }

  status() {
    return `${Math.round(this.evalScore)} SCORE · ${this.passedCases}/${this.totalCases} PASS`;
  }
}
