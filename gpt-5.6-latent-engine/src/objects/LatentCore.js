import * as THREE from 'three';
import { createBeam, createGlassMaterial, createGlowSprite, createLineMaterial, createStandardMaterial } from './primitives.js';
import { hash01, pulse, TAU } from '../utils/math.js';

export class LatentCore {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Latent Core';
    this.onEvent = onEvent;
    this.mode = null;
    this.intensity = 1;
    this.baseIntensity = 1;
    this.boostTimer = 0;
    this.emergency = false;
    this.load = 0;
    this.shells = [];
    this.rings = [];
    this.glyphs = [];
    this.portLights = [];

    this.createNucleus();
    this.createShells();
    this.createInternalLattice();
    this.createDepthRings();
    this.createGlyphBand();
    this.createPorts();
    this.createOrbiters();
  }

  createNucleus() {
    this.nucleusMaterial = createStandardMaterial('#69e9ff', {
      emissiveIntensity: 2.8,
      metalness: 0.18,
      roughness: 0.14,
      colorScale: 0.86,
    });
    this.nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(1.85, 5), this.nucleusMaterial);
    this.group.add(this.nucleus);

    this.nucleusWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.08, 2)),
      createLineMaterial('#e9fcff', 0.45, true),
    );
    this.group.add(this.nucleusWire);

    this.glow = createGlowSprite('#69e9ff', 10.5, 0.68);
    this.group.add(this.glow);
    this.glowOuter = createGlowSprite('#758bff', 16, 0.22);
    this.group.add(this.glowOuter);
  }

  createShells() {
    const definitions = [
      [3.15, 0.115, 2],
      [4.25, 0.075, 2],
      [5.35, 0.045, 1],
    ];
    definitions.forEach(([radius, opacity, detail], index) => {
      const geometry = new THREE.IcosahedronGeometry(radius, detail);
      const shell = new THREE.Mesh(
        geometry,
        createGlassMaterial(index === 1 ? '#7d86ff' : '#69e9ff', opacity, {
          emissiveScale: 0.24,
          additive: index !== 1,
          roughness: 0.12,
        }),
      );
      shell.userData.baseRadius = radius;
      shell.userData.spin = (index % 2 ? -1 : 1) * (0.025 + index * 0.014);
      shell.rotation.set(index * 0.5, index * 0.28, index * 0.14);
      this.group.add(shell);
      this.shells.push(shell);

      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), createLineMaterial('#6acfee', 0.1 + index * 0.025, true));
      wire.rotation.copy(shell.rotation);
      wire.userData.spin = -shell.userData.spin * 0.7;
      this.group.add(wire);
      this.shells.push(wire);
    });
  }

  createInternalLattice() {
    this.lattice = new THREE.Group();
    const geometry = new THREE.OctahedronGeometry(2.72, 2);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), createLineMaterial('#b084ff', 0.48, true));
    this.lattice.add(wire);

    const nodeGeometry = new THREE.SphereGeometry(0.075, 8, 6);
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: '#d5b8ff', transparent: true, opacity: 0.74, depthWrite: false });
    const position = geometry.attributes.position;
    const unique = new Map();
    for (let index = 0; index < position.count; index += 1) {
      const vector = new THREE.Vector3().fromBufferAttribute(position, index);
      const key = `${vector.x.toFixed(2)}:${vector.y.toFixed(2)}:${vector.z.toFixed(2)}`;
      if (unique.has(key)) continue;
      unique.set(key, true);
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.copy(vector);
      this.lattice.add(node);
    }
    this.group.add(this.lattice);
  }

  createDepthRings() {
    for (let index = 0; index < 4; index += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.55 + index * 0.62, 0.028 + index * 0.006, 7, 96),
        new THREE.MeshBasicMaterial({
          color: index % 2 ? '#9c7dff' : '#69e9ff',
          transparent: true,
          opacity: 0.34 - index * 0.035,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      ring.rotation.set(index * 0.66, index * 0.39, index * 0.27);
      ring.userData.baseRotation = ring.rotation.clone();
      ring.userData.spin = (index % 2 ? -1 : 1) * (0.12 + index * 0.045);
      this.group.add(ring);
      this.rings.push(ring);
    }
  }

  createGlyphBand() {
    const geometry = new THREE.BoxGeometry(0.13, 0.28, 0.06);
    for (let index = 0; index < 32; index += 1) {
      const angle = (index / 32) * TAU;
      const material = new THREE.MeshBasicMaterial({
        color: index % 4 === 0 ? '#e7fbff' : '#50bdd7',
        transparent: true,
        opacity: 0.38 + (index % 4 === 0 ? 0.34 : 0),
        depthWrite: false,
      });
      const glyph = new THREE.Mesh(geometry, material);
      glyph.position.set(Math.cos(angle) * 4.72, Math.sin(angle * 3) * 0.2, Math.sin(angle) * 4.72);
      glyph.lookAt(0, glyph.position.y, 0);
      glyph.rotateY(Math.PI);
      glyph.userData.phase = index * 0.38;
      this.group.add(glyph);
      this.glyphs.push(glyph);
    }
  }

  createPorts() {
    const directions = [
      new THREE.Vector3(-1, 0.2, 0),
      new THREE.Vector3(1, -0.15, 0),
      new THREE.Vector3(0, 1, 0.1),
      new THREE.Vector3(0, -1, 0.1),
      new THREE.Vector3(0, 0.1, 1),
      new THREE.Vector3(0, -0.1, -1),
    ];
    directions.forEach((direction, index) => {
      direction.normalize();
      const start = direction.clone().multiplyScalar(5.2);
      const end = direction.clone().multiplyScalar(6.6);
      const beam = createBeam(start, end, index % 2 ? '#8a7fff' : '#69e9ff', 0.045, 0.36);
      this.group.add(beam);
      const port = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.065, 7, 24),
        new THREE.MeshBasicMaterial({ color: index % 2 ? '#9c7dff' : '#69e9ff', transparent: true, opacity: 0.72, depthWrite: false }),
      );
      port.position.copy(end);
      port.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
      port.userData.phase = index * 0.85;
      this.group.add(port);
      this.portLights.push(port);
    });
  }

  createOrbiters() {
    const count = 128;
    const geometry = new THREE.TetrahedronGeometry(0.065, 0);
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false });
    this.orbiters = new THREE.InstancedMesh(geometry, material, count);
    this.orbiters.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.orbitData = [];
    this.orbitDummy = new THREE.Object3D();
    for (let index = 0; index < count; index += 1) {
      const radius = 3.1 + hash01(index, 8) * 3.4;
      const phase = hash01(index, 14) * TAU;
      const incline = (hash01(index, 19) - 0.5) * 2.2;
      const speed = 0.16 + hash01(index, 27) * 0.55;
      this.orbitData.push({ radius, phase, incline, speed, offset: hash01(index, 41) * 2 - 1 });
      this.orbiters.setColorAt(index, new THREE.Color(index % 4 === 0 ? '#b184ff' : '#6feaff'));
    }
    this.orbiters.instanceColor.needsUpdate = true;
    this.group.add(this.orbiters);
  }

  setMode(mode) {
    this.mode = mode;
    this.baseIntensity = mode.coreIntensity;
    this.nucleusMaterial.color.set(mode.primary).multiplyScalar(0.72);
    this.nucleusMaterial.emissive.set(mode.primary);
    this.nucleusWire.material.color.set('#e8fcff');
    this.glow.material.color.set(mode.primary);
    this.glowOuter.material.color.set(mode.secondary);
    this.lattice.children.forEach((child, index) => child.material?.color?.set(index === 0 ? mode.secondary : mode.primary));
    this.rings.forEach((ring, index) => ring.material.color.set(index % 2 ? mode.secondary : mode.primary));
    this.portLights.forEach((port, index) => port.material.color.set(index % 2 ? mode.secondary : mode.primary));
    for (let index = 0; index < this.orbitData.length; index += 1) {
      this.orbiters.setColorAt(index, new THREE.Color(index % 5 === 0 ? mode.secondary : mode.primary));
    }
    this.orbiters.instanceColor.needsUpdate = true;
  }

  boost(duration = 4) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.onEvent('Core creativity surge accepted.', 'accent');
  }

  setEmergency(active) {
    this.emergency = Boolean(active);
    if (active) {
      this.nucleusMaterial.emissive.set('#ff183f');
      this.nucleusMaterial.color.set('#3a030d');
      this.glow.material.color.set('#ff2449');
      this.glowOuter.material.color.set('#5e0010');
      this.nucleusMaterial.emissiveIntensity = 0.42;
      this.glow.material.opacity = 0.18;
      this.rings.forEach((ring) => ring.material.color.set('#ff274b'));
    } else if (this.mode) {
      this.setMode(this.mode);
    }
  }

  update(delta, time, state) {
    if (this.boostTimer > 0 && delta > 0) this.boostTimer = Math.max(0, this.boostTimer - delta);
    const boost = this.boostTimer > 0 ? 0.56 * (this.boostTimer / 4) : 0;
    this.intensity = this.emergency ? 0.12 : this.baseIntensity + boost;
    const activity = state.isRunning ? 1 : 0.2;
    this.load = this.emergency ? 0 : Math.min(100, 22 + this.intensity * 40 + activity * 23 + pulse(time, 0.8) * 8);

    if (delta <= 0) return;
    const pulseValue = 0.92 + pulse(time, 2.2) * 0.12 * this.intensity;
    this.nucleus.scale.setScalar(pulseValue);
    this.nucleus.rotation.y += delta * 0.22 * this.intensity;
    this.nucleus.rotation.x += delta * 0.08;
    this.nucleusWire.rotation.y -= delta * 0.17;
    this.nucleusWire.rotation.z += delta * 0.06;
    this.lattice.rotation.x += delta * 0.09 * this.intensity;
    this.lattice.rotation.y -= delta * 0.12 * this.intensity;

    this.nucleusMaterial.emissiveIntensity = this.emergency ? 0.42 : 1.8 + this.intensity * 1.6 + pulse(time, 3.2) * 0.8;
    this.glow.material.opacity = this.emergency ? 0.18 : 0.36 + this.intensity * 0.22 + pulse(time, 2.5) * 0.11;
    this.glowOuter.material.opacity = this.emergency ? 0.08 : 0.11 + this.intensity * 0.08;
    this.glow.scale.setScalar(1 + pulse(time, 1.4) * 0.12);

    this.shells.forEach((shell, index) => {
      shell.rotation.y += delta * shell.userData.spin * this.intensity;
      shell.rotation.x += delta * shell.userData.spin * 0.37;
      if (shell.material.opacity !== undefined) shell.material.opacity = (index % 2 ? 0.11 : 0.05) + pulse(time, 0.8, index) * 0.025;
    });

    this.rings.forEach((ring, index) => {
      ring.rotation.x += delta * ring.userData.spin * this.intensity;
      ring.rotation.y += delta * ring.userData.spin * 0.8 * this.intensity;
      ring.material.opacity = 0.17 + pulse(time, 1.2 + index * 0.15, index) * 0.22;
    });

    this.glyphs.forEach((glyph, index) => {
      glyph.material.opacity = 0.2 + pulse(time, 3.1, glyph.userData.phase) * 0.72;
      glyph.scale.y = 0.65 + pulse(time, 2.6, index) * 0.8;
    });

    this.portLights.forEach((port, index) => {
      port.rotation.z += delta * (index % 2 ? -0.7 : 0.7);
      port.scale.setScalar(0.78 + pulse(time, 4, port.userData.phase) * 0.5 * this.intensity);
    });

    const colorA = new THREE.Color(this.mode?.primary || '#69e9ff');
    const colorB = new THREE.Color(this.mode?.secondary || '#8c7fff');
    this.orbitData.forEach((data, index) => {
      const angle = data.phase + time * data.speed * (0.45 + this.intensity * 0.42);
      const localRadius = data.radius + Math.sin(time * 0.5 + index) * 0.12;
      this.orbitDummy.position.set(
        Math.cos(angle) * localRadius,
        Math.sin(angle * 0.73 + data.incline) * (1.2 + Math.abs(data.offset) * 2.3),
        Math.sin(angle) * localRadius,
      );
      this.orbitDummy.rotation.set(angle, angle * 0.6, data.incline);
      this.orbitDummy.scale.setScalar(0.55 + pulse(time, 3.2, index) * 0.75 * this.intensity);
      this.orbitDummy.updateMatrix();
      this.orbiters.setMatrixAt(index, this.orbitDummy.matrix);
      if (index % 8 === 0 && this.boostTimer > 0) {
        this.orbiters.setColorAt(index, colorA.clone().lerp(colorB, pulse(time, 3, index)));
      }
    });
    this.orbiters.instanceMatrix.needsUpdate = true;
    if (this.boostTimer > 0) this.orbiters.instanceColor.needsUpdate = true;
  }

  reset() {
    this.boostTimer = 0;
    this.emergency = false;
    this.nucleus.scale.setScalar(1);
    this.nucleus.rotation.set(0, 0, 0);
    this.nucleusWire.rotation.set(0, 0, 0);
    this.lattice.rotation.set(0, 0, 0);
    this.rings.forEach((ring) => ring.rotation.copy(ring.userData.baseRotation));
    if (this.mode) this.setMode(this.mode);
  }

  status() {
    return `${Math.round(this.load)}% LOAD · ${this.orbitData.length} ORBITERS`;
  }
}
