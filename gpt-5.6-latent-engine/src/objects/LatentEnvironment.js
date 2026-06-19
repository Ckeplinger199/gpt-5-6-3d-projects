import * as THREE from 'three';
import { ParticleField } from '../effects/Particles.js';
import { createGlassMaterial, createHexPlatform, createLineMaterial, createTextSprite } from './primitives.js';
import { mulberry32, TAU } from '../utils/math.js';

export class LatentEnvironment {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Latent Environment';
    this.mode = null;
    this.detail = 0.66;
    this.glyphs = [];
    this.panels = [];

    this.particles = new ParticleField({ count: 2800, radius: 96, seed: 5606 });
    this.group.add(this.particles.group);

    this.createGrid();
    this.createPlatforms();
    this.createArchitecturalRacks();
    this.createGlyphField();
    this.createBoundaryArcs();
  }

  createGrid() {
    const mainGrid = new THREE.GridHelper(140, 70, '#1a7289', '#0a2937');
    mainGrid.position.y = -7;
    mainGrid.material.transparent = true;
    mainGrid.material.opacity = 0.24;
    mainGrid.material.depthWrite = false;
    this.group.add(mainGrid);

    const upperGrid = new THREE.GridHelper(70, 28, '#513b83', '#15203b');
    upperGrid.position.y = 17;
    upperGrid.rotation.z = Math.PI;
    upperGrid.material.transparent = true;
    upperGrid.material.opacity = 0.06;
    upperGrid.material.depthWrite = false;
    this.group.add(upperGrid);

    const radialVertices = [];
    for (let index = 0; index < 32; index += 1) {
      const angle = (index / 32) * TAU;
      radialVertices.push(0, -6.92, 0, Math.cos(angle) * 58, -6.92, Math.sin(angle) * 58);
    }
    const radialGeometry = new THREE.BufferGeometry();
    radialGeometry.setAttribute('position', new THREE.Float32BufferAttribute(radialVertices, 3));
    this.radials = new THREE.LineSegments(radialGeometry, createLineMaterial('#1b88a7', 0.12, true));
    this.group.add(this.radials);
  }

  createPlatforms() {
    const definitions = [
      [[0, -6.4, 0], 9.5, '#65dfff'],
      [[-19, -6.5, 12], 6.2, '#66f5c3'],
      [[19, -6.5, 12], 7.4, '#b482ff'],
      [[18, -6.5, -13], 6.8, '#64f5ad'],
      [[21, -6.5, 1], 6.5, '#ffd26f'],
      [[29, -6.5, 0], 6.2, '#6feaff'],
      [[22, -6.5, -12], 5.6, '#ffc86d'],
      [[-25, -6.5, 0], 6.3, '#fa70ca'],
    ];
    definitions.forEach(([position, radius, color], index) => {
      const platform = createHexPlatform(radius, color);
      platform.position.set(...position);
      platform.rotation.y = (index % 2) * Math.PI / 6;
      this.group.add(platform);
    });
  }

  createArchitecturalRacks() {
    const random = mulberry32(7361);
    const rackMaterial = createGlassMaterial('#3c7894', 0.1, { metalness: 0.75, roughness: 0.28 });
    const ledGeometry = new THREE.BoxGeometry(0.07, 0.07, 0.035);

    for (let index = 0; index < 22; index += 1) {
      const angle = (index / 22) * TAU + 0.16;
      const radius = 43 + random() * 12;
      const height = 3 + random() * 8;
      const rack = new THREE.Group();
      rack.position.set(Math.cos(angle) * radius, -7 + height / 2, Math.sin(angle) * radius);
      rack.lookAt(0, rack.position.y, 0);

      const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, height, 1), rackMaterial.clone());
      rack.add(body);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), createLineMaterial('#4b9bb6', 0.2));
      rack.add(edges);

      for (let row = 0; row < Math.floor(height * 1.5); row += 1) {
        const led = new THREE.Mesh(ledGeometry, new THREE.MeshBasicMaterial({
          color: row % 3 === 0 ? '#6feaff' : '#4c6f7f',
          transparent: true,
          opacity: row % 3 === 0 ? 0.58 : 0.25,
        }));
        led.position.set(-0.35 + (row % 4) * 0.22, -height / 2 + 0.35 + row * 0.42, 0.52);
        rack.add(led);
      }
      this.group.add(rack);
      this.panels.push(rack);
    }
  }

  createGlyphField() {
    const glyphs = ['Σ', '∇', 'λ', 'Δ', 'P(x)', 'QKᵀ', 'softmax', '⊗', 'μ', 'σ²', 'argmax', 'E[x]', '∴', '∫', '⟂', '0x56'];
    const random = mulberry32(5619);
    glyphs.forEach((glyph, index) => {
      const sprite = createTextSprite(glyph, index % 3 === 0 ? '#b48cff' : '#69dfff', {
        fontSize: index % 5 === 0 ? 34 : 28,
        padding: 12,
        scale: 0.009,
        opacity: 0.52,
        background: 'rgba(3,8,18,0.42)',
      });
      const angle = random() * TAU;
      const radius = 25 + random() * 35;
      sprite.position.set(
        Math.cos(angle) * radius,
        -1 + random() * 24,
        Math.sin(angle) * radius,
      );
      sprite.userData.baseY = sprite.position.y;
      sprite.userData.phase = random() * TAU;
      sprite.userData.spin = (random() - 0.5) * 0.1;
      this.group.add(sprite);
      this.glyphs.push(sprite);
    });
  }

  createBoundaryArcs() {
    const arcMaterial = createLineMaterial('#315a85', 0.16, true);
    for (let index = 0; index < 6; index += 1) {
      const curve = new THREE.EllipseCurve(0, 0, 51 + index * 1.2, 51 + index * 1.2, 0, Math.PI * 1.55, false, index * 0.45);
      const points2D = curve.getPoints(180);
      const points = points2D.map((point) => new THREE.Vector3(point.x, -6.75 + index * 0.18, point.y));
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, arcMaterial.clone());
      line.rotation.y = index * 0.08;
      this.group.add(line);
    }
  }

  setMode(mode) {
    this.mode = mode;
    const color = new THREE.Color(mode.primary);
    this.radials.material.color.copy(color).multiplyScalar(0.52);
  }

  setDetailDensity(value) {
    this.detail = Math.max(0.1, Math.min(1, value));
    this.particles.setDensity(0.25 + this.detail * 0.75);
    const visibleGlyphs = Math.ceil(this.glyphs.length * (0.3 + this.detail * 0.7));
    this.glyphs.forEach((glyph, index) => { glyph.visible = index < visibleGlyphs; });
    const visibleRacks = Math.ceil(this.panels.length * (0.4 + this.detail * 0.6));
    this.panels.forEach((panel, index) => { panel.visible = index < visibleRacks; });
  }

  setParticlesVisible(visible) {
    this.particles.setVisible(visible);
  }

  update(delta, time) {
    this.particles.update(delta, time);
    if (delta <= 0) return;
    this.glyphs.forEach((glyph, index) => {
      glyph.position.y = glyph.userData.baseY + Math.sin(time * 0.22 + glyph.userData.phase) * 0.65;
      glyph.material.rotation += glyph.userData.spin * delta;
      glyph.material.opacity = 0.3 + Math.sin(time * 0.5 + index) * 0.08;
    });
    this.radials.rotation.y += delta * 0.008;
  }

  reset() {
    this.radials.rotation.set(0, 0, 0);
  }

  get particleCount() {
    return this.particles.group.visible ? this.particles.visibleCount : 0;
  }
}
