import * as THREE from 'three';
import { PulseLine } from '../effects/PulseLines.js';
import { createBeam, createGlassMaterial, createLineMaterial, createPanel, createStandardMaterial, createTube } from './primitives.js';
import { clamp, pulse } from '../utils/math.js';

export class VerificationChamber {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Verification Chamber';
    this.group.position.set(20, 0, 1);
    this.onEvent = onEvent;
    this.mode = null;
    this.active = false;
    this.gates = [];
    this.scanners = [];
    this.indicators = [];
    this.meterBars = [];
    this.totalChecks = 0;
    this.passCount = 0;
    this.passRate = 100;
    this.outputConfidence = 92;
    this.checkTimer = 0;
    this.correctionTimer = 0;
    this.autoTimer = 3;
    this.pendingForcedResult = null;
    this.resultState = 'standby';
    this.detail = 0.66;
    this.createChamber();
  }

  createChamber() {
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.25, 8, 32, 1, true),
      createGlassMaterial('#ffd36f', 0.09, { emissiveScale: 0.25, transmission: 0.08 }),
    );
    shell.rotation.z = Math.PI / 2;
    this.group.add(shell);
    this.shell = shell;

    for (let index = 0; index < 4; index += 1) {
      const gate = new THREE.Mesh(
        new THREE.TorusGeometry(3.05 - index * 0.18, 0.1 - index * 0.012, 8, 64),
        createGlassMaterial(index % 2 ? '#ff7c88' : '#ffd36f', 0.28, { emissiveScale: 0.75, additive: true }),
      );
      gate.rotation.y = Math.PI / 2;
      gate.position.x = -3.2 + index * 2.13;
      gate.userData.speed = (index % 2 ? -1 : 1) * (0.22 + index * 0.08);
      this.group.add(gate);
      this.gates.push(gate);
    }

    const scannerGeometry = new THREE.PlaneGeometry(5.2, 5.2);
    for (let index = 0; index < 3; index += 1) {
      const scanner = new THREE.Mesh(
        scannerGeometry,
        new THREE.MeshBasicMaterial({
          color: index === 1 ? '#ff4f6c' : '#74ecff',
          transparent: true,
          opacity: 0.045,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      scanner.rotation.y = Math.PI / 2;
      scanner.position.x = -2 + index * 2;
      scanner.userData.offset = index / 3;
      this.group.add(scanner);
      this.scanners.push(scanner);
    }

    const beamStarts = [
      [new THREE.Vector3(-3.5, -2.4, -2.4), new THREE.Vector3(3.5, 2.4, 2.4)],
      [new THREE.Vector3(-3.5, 2.4, -2.4), new THREE.Vector3(3.5, -2.4, 2.4)],
      [new THREE.Vector3(-3.5, 0, 2.7), new THREE.Vector3(3.5, 0, -2.7)],
    ];
    this.detectorBeams = beamStarts.map(([start, end], index) => {
      const beam = createBeam(start, end, index === 1 ? '#ff4f6c' : '#6feaff', 0.028, 0.12);
      this.group.add(beam);
      return beam;
    });

    const lightGeometry = new THREE.SphereGeometry(0.17, 10, 8);
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      const light = new THREE.Mesh(
        lightGeometry,
        new THREE.MeshBasicMaterial({ color: '#4b6570', transparent: true, opacity: 0.5, depthWrite: false }),
      );
      light.position.set(3.9, Math.cos(angle) * 2.1, Math.sin(angle) * 2.1);
      light.userData.phase = index * 0.5;
      this.group.add(light);
      this.indicators.push(light);
    }

    this.panel = createPanel(3.5, 2.35, '#ffd36f');
    this.panel.position.set(0, 4.25, -0.5);
    this.panel.rotation.x = -0.24;
    this.group.add(this.panel);

    for (let index = 0; index < 10; index += 1) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.18 + index * 0.09, 0.12),
        createStandardMaterial(index < 8 ? '#68f5b0' : '#ffd36f', {
          emissiveIntensity: 0.9,
          metalness: 0.25,
          roughness: 0.2,
          transparent: true,
          opacity: 0.68,
        }),
      );
      bar.position.set(-1.1 + index * 0.25, 4.3, 0.78);
      this.group.add(bar);
      this.meterBars.push(bar);
    }

    this.validationCore = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.72, 1),
      createStandardMaterial('#ffd36f', { emissiveIntensity: 1.8, metalness: 0.22, roughness: 0.18 }),
    );
    this.group.add(this.validationCore);

    const correctionCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(2, 5, 4),
      new THREE.Vector3(1, 5, 8),
      new THREE.Vector3(-1, 1, 11),
    ]);
    this.correctionTube = createTube(correctionCurve, 0.045, '#ff5b72', 0.035, 70);
    this.group.add(this.correctionTube);
    this.correctionPulses = new PulseLine(correctionCurve, '#ff5b72', 5, 0.12);
    this.group.add(this.correctionPulses.group);
    this.correctionPulses.group.visible = false;
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('verification');
    this.shell.material.color.set(mode.primary);
    this.shell.material.emissive.set(mode.primary);
    this.gates.forEach((gate, index) => {
      const color = index % 2 ? mode.secondary : mode.accent;
      gate.material.color.set(color);
      gate.material.emissive.set(color);
    });
    this.validationCore.material.emissive.set(mode.verification > 0.8 ? mode.accent : mode.primary);
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
    this.detectorBeams.forEach((beam, index) => { beam.visible = this.detail > 0.28 || index === 0; });
    this.panel.visible = this.detail > 0.25;
  }

  trigger(forceResult = null, manual = true) {
    if (this.checkTimer > 0) return false;
    this.checkTimer = 2.2;
    this.pendingForcedResult = forceResult;
    this.resultState = 'checking';
    if (manual) this.onEvent('Verification pass initiated.', 'accent');
    return true;
  }

  finishCheck() {
    this.totalChecks += 1;
    const threshold = this.mode?.verification ?? 0.7;
    const deterministic = ((this.totalChecks * 37 + Math.floor(threshold * 100)) % 100) / 100;
    const passed = this.pendingForcedResult ?? deterministic < threshold;
    this.pendingForcedResult = null;
    if (passed) {
      this.passCount += 1;
      this.resultState = 'passed';
      this.outputConfidence = clamp(this.outputConfidence + 3.2, 0, 99.5);
      this.onEvent('Verification passed: response constraints satisfied.', 'success');
    } else {
      this.resultState = 'failed';
      this.correctionTimer = 3.6;
      this.outputConfidence = clamp(this.outputConfidence - 9.5, 45, 100);
      this.onEvent('Verification failed: correction loop opened.', 'error');
    }
    this.passRate = this.totalChecks ? (this.passCount / this.totalChecks) * 100 : 100;
  }

  update(delta, time) {
    if (this.active && delta > 0) {
      this.autoTimer -= delta;
      if (this.autoTimer <= 0 && this.checkTimer <= 0) {
        this.trigger(null, false);
        this.onEvent('Self-check gate armed.', 'info');
        this.autoTimer = this.mode?.id === 'eval' ? 3.8 : 7.2;
      }
    }

    if (this.checkTimer > 0 && delta > 0) {
      this.checkTimer -= delta;
      if (this.checkTimer <= 0) this.finishCheck();
    }
    if (this.correctionTimer > 0 && delta > 0) {
      this.correctionTimer = Math.max(0, this.correctionTimer - delta);
      if (this.correctionTimer === 0) {
        this.outputConfidence = clamp(this.outputConfidence + 6, 0, 100);
        this.resultState = 'revised';
        this.onEvent('Correction loop closed: output coherence improved.', 'success');
      }
    }

    const checking = this.checkTimer > 0;
    const correcting = this.correctionTimer > 0;
    if (delta > 0) {
      this.gates.forEach((gate, index) => {
        gate.rotation.x += delta * gate.userData.speed * (checking ? 4 : this.active ? 1.2 : 0.25);
        gate.material.opacity = 0.08 + (this.active ? 0.18 : 0.03) + (checking ? pulse(time, 5, index) * 0.62 : 0);
      });
      this.validationCore.rotation.x += delta * (checking ? 1.4 : 0.2);
      this.validationCore.rotation.y -= delta * (checking ? 1.1 : 0.25);
    }

    this.scanners.forEach((scanner, index) => {
      const phase = (time * (checking ? 0.78 : 0.12) + scanner.userData.offset) % 1;
      scanner.position.x = -3.2 + phase * 6.4;
      scanner.material.opacity = checking ? 0.08 + pulse(time, 4.5, index) * 0.22 : 0.018;
      scanner.material.color.set(this.resultState === 'failed' ? '#ff3958' : '#6feaff');
    });

    this.detectorBeams.forEach((beam, index) => {
      beam.material.opacity = checking ? 0.25 + pulse(time, 6, index) * 0.55 : (this.active ? 0.08 : 0.02);
      beam.material.color.set(this.resultState === 'failed' ? '#ff3856' : (index === 1 ? '#ffd36f' : '#6feaff'));
    });

    const indicatorColor = this.resultState === 'failed'
      ? '#ff3856'
      : (this.resultState === 'passed' || this.resultState === 'revised' ? '#68f5b0' : '#ffd36f');
    this.indicators.forEach((indicator, index) => {
      const lit = checking ? pulse(time, 7.2, index) > 0.42 : index < Math.round(this.passRate / 12.5);
      indicator.material.color.set(lit ? indicatorColor : '#3f5862');
      indicator.material.opacity = lit ? 0.95 : 0.25;
      indicator.scale.setScalar(lit ? 1.2 : 0.72);
    });

    this.validationCore.material.emissiveIntensity = checking ? 3.5 + pulse(time, 5) * 2 : (this.active ? 1.6 : 0.4);
    this.validationCore.scale.setScalar(0.82 + (checking ? pulse(time, 4.2) * 0.55 : 0.08));
    this.shell.material.opacity = this.active ? 0.12 : 0.04;

    const qualityBars = Math.round(this.outputConfidence / 10);
    this.meterBars.forEach((bar, index) => {
      const lit = index < qualityBars;
      bar.visible = this.detail > 0.32 || index % 2 === 0;
      bar.material.emissive.set(lit ? (index > 7 ? '#ffd36f' : '#68f5b0') : '#263b43');
      bar.material.emissiveIntensity = lit ? 1.5 : 0.15;
      bar.material.opacity = lit ? 0.85 : 0.22;
    });

    this.correctionTube.material.opacity = correcting ? 0.42 : 0.025;
    this.correctionPulses.group.visible = correcting;
    if (correcting) this.correctionPulses.update(delta, time, 1.8, 1);
  }

  reset() {
    this.totalChecks = 0;
    this.passCount = 0;
    this.passRate = 100;
    this.outputConfidence = 92;
    this.checkTimer = 0;
    this.correctionTimer = 0;
    this.autoTimer = 3;
    this.pendingForcedResult = null;
    this.resultState = 'standby';
    this.gates.forEach((gate) => gate.rotation.set(0, Math.PI / 2, 0));
    this.correctionPulses.group.visible = false;
  }

  status() {
    return `${this.resultState.toUpperCase()} · ${Math.round(this.passRate)}% PASS`;
  }
}
