import * as THREE from 'three';
import { createTextSprite, createTube } from './primitives.js';
import { clamp, damp, fract, hash01 } from '../utils/math.js';

const ROUTE_DEFINITIONS = Object.freeze([
  { id: 'text-in', start: '#79f2ff', end: '#6feaff', points: [[-27, 5, 0], [-20, 3, 0], [-12, 1, 0], [-5.4, 0, 0]], speed: 0.15 },
  { id: 'image-in', start: '#ff70c9', end: '#6feaff', points: [[-26, 6, 8], [-19, 5, 6], [-11, 2, 3], [-5.2, 0.4, 1.2]], speed: 0.13 },
  { id: 'audio-in', start: '#ffd36f', end: '#6feaff', points: [[-27, 2, 12], [-20, 3, 9], [-11, 1, 4], [-5.3, 0, 1.8]], speed: 0.17 },
  { id: 'video-in', start: '#ff7a78', end: '#6feaff', points: [[-27, -2, 9], [-19, -1, 7], [-11, -2, 3], [-5.2, -0.5, 1.1]], speed: 0.12 },
  { id: 'code-in', start: '#73f7ad', end: '#6feaff', points: [[-27, -4, 1], [-20, -3, 0], [-12, -1.5, -1], [-5.3, -0.4, -0.5]], speed: 0.18 },
  { id: 'tool-in', start: '#b184ff', end: '#6feaff', points: [[-26, 1, -10], [-19, 2, -8], [-11, 0, -4], [-5.2, 0, -1.5]], speed: 0.14 },
  { id: 'split-a', start: '#6feaff', end: '#b184ff', points: [[3, 0, 0], [7, 4, 3], [11, 5, 7], [16, 2, 8]], speed: 0.2 },
  { id: 'split-b', start: '#6feaff', end: '#72f5b0', points: [[3, 0, 0], [8, -3, -2], [12, -2, -6], [16, 1, -8]], speed: 0.19 },
  { id: 'recombine', start: '#b184ff', end: '#6feaff', points: [[16, 2, 8], [12, 4, 4], [8, 1, 2], [4, 0, 0]], speed: 0.17 },
  { id: 'output', start: '#6feaff', end: '#e9fdff', points: [[4, 0, 0], [11, 2, 1], [20, 0, 1], [29, 0, 0], [40, 0, 0]], speed: 0.17 },
  { id: 'reasoning-out', start: '#6feaff', end: '#b184ff', points: [[4, 1, 2], [10, 5, 7], [15, 4, 11], [19, 1, 12]], speed: 0.11 },
  { id: 'reasoning-return', start: '#ffd36f', end: '#6feaff', points: [[19, 1, 12], [14, 2, 8], [10, 1, 4], [4, 0, 0]], speed: 0.14 },
  { id: 'tool-out', start: '#6feaff', end: '#64f5ad', points: [[4, 0, -2], [10, 2, -6], [14, 3, -11], [18, 0, -13]], speed: 0.15 },
  { id: 'tool-return', start: '#64f5ad', end: '#6feaff', points: [[18, 0, -13], [14, 5, -10], [9, 2, -5], [4, 0, -1]], speed: 0.18 },
  { id: 'memory-out', start: '#6feaff', end: '#70ffd2', points: [[-4, 0, 2], [-9, 3, 6], [-14, 4, 10], [-19, 0, 12]], speed: 0.1 },
  { id: 'memory-return', start: '#e4ff7a', end: '#6feaff', points: [[-19, 0, 12], [-14, 5, 9], [-9, 2, 4], [-4, 0, 1]], speed: 0.15 },
  { id: 'verification', start: '#6feaff', end: '#ffd36f', points: [[4, 0, 0], [10, 3, 1], [15, 3, 1], [20, 0, 1]], speed: 0.13 },
  { id: 'safety-route', start: '#ff6f84', end: '#6bf0ae', points: [[19, 1, 12], [18, 7, 7], [20, 6, 3], [20, 0, 1]], speed: 0.12 },
  { id: 'eval-in', start: '#ffd36f', end: '#6feaff', points: [[22, -2, -12], [17, 3, -8], [12, 4, -4], [5, 0, 0]], speed: 0.16 },
]);

export class TokenStreams {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Token Stream System';
    this.onEvent = onEvent;
    this.routes = new Map();
    this.mode = null;
    this.detail = 0.66;
    this.flowIntensity = 0.72;
    this.particlesVisible = true;
    this.burstTimer = 0;
    this.tokenThroughput = 0;
    this.particleCount = 0;
    this.activeRouteCount = 0;
    this.createRoutes();
    this.createTokenPackets();
  }

  createRoutes() {
    ROUTE_DEFINITIONS.forEach((definition, routeIndex) => {
      const points = definition.points.map((point) => new THREE.Vector3(...point));
      const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.35);
      const conduit = createTube(curve, routeIndex === 9 ? 0.075 : 0.035, definition.start, 0.055, 84);
      this.group.add(conduit);

      const maxParticles = routeIndex === 9 ? 180 : 105;
      const positions = new Float32Array(maxParticles * 3);
      const colors = new Float32Array(maxParticles * 3);
      const phases = new Float32Array(maxParticles);
      const seeds = new Float32Array(maxParticles);
      for (let index = 0; index < maxParticles; index += 1) {
        phases[index] = index / maxParticles;
        seeds[index] = hash01(index + routeIndex * 313, 61);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.setDrawRange(0, 0);
      const material = new THREE.PointsMaterial({
        size: routeIndex === 9 ? 0.17 : 0.13,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pointsObject = new THREE.Points(geometry, material);
      this.group.add(pointsObject);

      const route = {
        ...definition,
        curve,
        conduit,
        pointsObject,
        positions,
        colors,
        phases,
        seeds,
        maxParticles,
        visibleCount: 0,
        active: 0,
        targetActive: 0,
        phaseOffset: routeIndex * 0.071,
        routeIndex,
      };
      this.updateRouteColors(route, new THREE.Color(definition.end));
      this.routes.set(definition.id, route);
    });
  }

  createTokenPackets() {
    this.tokenPackets = [];
    const glyphs = ['T₀', 'if', '∑', '101', 'img', 'fn()', '→', 'μ', 'ctx', 'tool', 'Δ', 'ok'];
    const routeIds = ['text-in', 'text-in', 'image-in', 'code-in', 'audio-in', 'split-a', 'split-b', 'reasoning-return', 'memory-return', 'tool-return', 'verification', 'output'];
    glyphs.forEach((glyph, index) => {
      const route = this.routes.get(routeIds[index]);
      const packet = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.27, 0.16),
        new THREE.MeshBasicMaterial({
          color: index % 3 === 0 ? '#eaffff' : route.start,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      packet.add(shell);
      const label = createTextSprite(glyph, '#e9fdff', {
        fontSize: 24,
        padding: 7,
        scale: 0.005,
        opacity: 0.82,
        background: 'rgba(2,8,18,0.75)',
      });
      label.position.z = 0.12;
      packet.add(label);
      packet.userData.route = route;
      packet.userData.phase = index / glyphs.length;
      packet.userData.speedOffset = 0.82 + hash01(index, 77) * 0.38;
      this.group.add(packet);
      this.tokenPackets.push(packet);
    });
  }

  updateRouteColors(route, targetColor) {
    const start = new THREE.Color(route.start);
    const end = targetColor.clone();
    for (let index = 0; index < route.maxParticles; index += 1) {
      const t = route.phases[index];
      const color = start.clone().lerp(end, Math.pow(t, 0.72));
      if (index % 11 === 0) color.lerp(new THREE.Color('#ffffff'), 0.45);
      route.colors[index * 3] = color.r;
      route.colors[index * 3 + 1] = color.g;
      route.colors[index * 3 + 2] = color.b;
    }
    route.pointsObject.geometry.attributes.color.needsUpdate = true;
    route.conduit.material.color.copy(start).lerp(end, 0.45);
    route.conduit.material.emissive.copy(end);
  }

  setMode(mode) {
    this.mode = mode;
    const activeRoutes = new Set(mode.routes);
    this.routes.forEach((route, id) => {
      route.targetActive = activeRoutes.has(id) ? 1 : 0;
      const target = id.endsWith('-in') ? new THREE.Color(mode.primary) : new THREE.Color(id === 'output' ? mode.accent : mode.secondary);
      this.updateRouteColors(route, target);
    });
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
  }

  setFlowIntensity(value) {
    this.flowIntensity = clamp(Number(value), 0.1, 1);
  }

  setParticlesVisible(visible) {
    this.particlesVisible = Boolean(visible);
    this.routes.forEach((route) => { route.pointsObject.visible = this.particlesVisible; });
    this.tokenPackets.forEach((packet) => { packet.visible = this.particlesVisible; });
  }

  injectBurst() {
    this.burstTimer = 3.25;
    const textRoute = this.routes.get('text-in');
    if (textRoute) textRoute.targetActive = 1;
    this.onEvent('Prompt token burst injected.', 'accent');
  }

  update(delta, time) {
    if (this.burstTimer > 0 && delta > 0) this.burstTimer = Math.max(0, this.burstTimer - delta);
    const burst = this.burstTimer > 0 ? 1 + (this.burstTimer / 3.25) * 1.65 : 1;
    this.particleCount = 0;
    this.tokenThroughput = 0;
    this.activeRouteCount = 0;

    this.routes.forEach((route) => {
      if (delta > 0) route.active = damp(route.active, route.targetActive, 4.2, delta);
      if (route.active > 0.08) this.activeRouteCount += 1;
      const density = 0.15 + this.detail * 0.85;
      const flow = 0.18 + this.flowIntensity * 0.82;
      const desiredCount = Math.floor(route.maxParticles * density * flow * Math.max(0, route.active) * Math.min(1.7, burst));
      route.visibleCount = Math.min(route.maxParticles, desiredCount);
      route.pointsObject.geometry.setDrawRange(0, this.particlesVisible ? route.visibleCount : 0);
      route.pointsObject.material.opacity = this.particlesVisible ? route.active * (0.46 + this.flowIntensity * 0.46) : 0;
      route.pointsObject.material.size = (route.id === 'output' ? 0.13 : 0.095) + this.flowIntensity * 0.085 + (burst - 1) * 0.045;
      route.conduit.material.opacity = 0.018 + route.active * 0.18;
      route.conduit.scale.setScalar(1 + route.active * 0.035);

      if (route.visibleCount > 0) {
        const speed = route.speed * (0.48 + this.flowIntensity * 1.22) * (this.mode?.tokenMultiplier ?? 1) * burst;
        const positionAttribute = route.pointsObject.geometry.attributes.position;
        for (let index = 0; index < route.visibleCount; index += 1) {
          const phase = fract(route.phases[index] + route.phaseOffset + time * speed * (0.9 + route.seeds[index] * 0.2));
          const point = route.curve.getPointAt(phase);
          const jitter = 0.025 + route.seeds[index] * 0.08;
          point.y += Math.sin(phase * Math.PI * 8 + route.seeds[index] * 10) * jitter;
          point.z += Math.cos(phase * Math.PI * 7 + route.seeds[index] * 12) * jitter;
          route.positions[index * 3] = point.x;
          route.positions[index * 3 + 1] = point.y;
          route.positions[index * 3 + 2] = point.z;
        }
        positionAttribute.needsUpdate = true;
      }

      if (this.particlesVisible) this.particleCount += route.visibleCount;
      this.tokenThroughput += route.visibleCount * route.speed * 118 * (this.mode?.tokenMultiplier ?? 1) * this.flowIntensity;
    });

    this.tokenPackets.forEach((packet, index) => {
      const route = packet.userData.route;
      packet.visible = this.particlesVisible && route.active > 0.28;
      if (!packet.visible) return;
      const t = fract(packet.userData.phase + time * route.speed * packet.userData.speedOffset * (0.6 + this.flowIntensity));
      route.curve.getPointAt(t, packet.position);
      const tangent = route.curve.getTangentAt(t);
      packet.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangent.normalize());
      const scale = 0.75 + route.active * 0.45 + (this.burstTimer > 0 ? 0.35 : 0);
      packet.scale.setScalar(scale);
      packet.children[0].material.opacity = 0.24 + route.active * 0.62;
      packet.rotation.z += delta * (index % 2 ? -0.5 : 0.5);
    });
  }

  reset() {
    this.burstTimer = 0;
    this.tokenThroughput = 0;
    this.particleCount = 0;
    this.routes.forEach((route) => {
      route.active = 0;
      route.phaseOffset = route.routeIndex * 0.071;
      route.pointsObject.geometry.setDrawRange(0, 0);
    });
    if (this.mode) this.setMode(this.mode);
  }

  status() {
    return `${Math.round(this.tokenThroughput)} TOK/S · ${this.activeRouteCount} ROUTES`;
  }
}
