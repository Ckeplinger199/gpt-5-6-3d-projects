import * as THREE from 'three';
import { orientCylinderBetween } from '../utils/animation.js';

export function createStandardMaterial(color, options = {}) {
  const base = new THREE.Color(color);
  return new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(options.colorScale ?? 0.56),
    emissive: options.emissive === false ? 0x000000 : base,
    emissiveIntensity: options.emissiveIntensity ?? 0.7,
    metalness: options.metalness ?? 0.68,
    roughness: options.roughness ?? 0.3,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    depthWrite: options.depthWrite ?? true,
    side: options.side ?? THREE.FrontSide,
  });
}

export function createGlassMaterial(color, opacity = 0.13, options = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive: new THREE.Color(color).multiplyScalar(options.emissiveScale ?? 0.16),
    emissiveIntensity: options.emissiveIntensity ?? 0.42,
    metalness: options.metalness ?? 0.18,
    roughness: options.roughness ?? 0.18,
    transmission: options.transmission ?? 0.08,
    thickness: options.thickness ?? 0.55,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: options.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

export function createLineMaterial(color, opacity = 0.45, additive = false) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

export function createTube(curve, radius, color, opacity = 0.3, tubularSegments = 96) {
  const geometry = new THREE.TubeGeometry(curve, tubularSegments, radius, 7, false);
  const material = createGlassMaterial(color, opacity, { emissiveScale: 0.3, additive: true });
  return new THREE.Mesh(geometry, material);
}

export function createBeam(start, end, color, radius = 0.025, opacity = 0.46) {
  const geometry = new THREE.CylinderGeometry(radius, radius, 1, 6, 1, true);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(geometry, material);
  orientCylinderBetween(beam, start, end);
  return beam;
}

export function createPanel(width = 2, height = 1.1, color = '#6feaff') {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.08),
    createGlassMaterial(color, 0.13, { emissiveScale: 0.35 }),
  );
  group.add(plate);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(plate.geometry),
    createLineMaterial(color, 0.58, true),
  );
  group.add(edge);

  const rows = 5;
  for (let index = 0; index < rows; index += 1) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(width * (0.24 + index * 0.09), 0.025, 0.022),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.38, depthWrite: false }),
    );
    bar.position.set(-width * 0.14, height * 0.3 - index * height * 0.13, 0.065);
    group.add(bar);
  }
  return group;
}

export function createGlowSprite(color = '#6feaff', size = 4, opacity = 0.65) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.12, new THREE.Color(color).getStyle());
  gradient.addColorStop(0.45, new THREE.Color(color).getStyle());
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function createTextSprite(text, color = '#9eeeff', options = {}) {
  const fontSize = options.fontSize ?? 38;
  const padding = options.padding ?? 18;
  const font = `${options.weight ?? 700} ${fontSize}px ui-monospace, monospace`;
  const measureCanvas = document.createElement('canvas');
  const measureContext = measureCanvas.getContext('2d');
  measureContext.font = font;
  const metrics = measureContext.measureText(text);
  const width = Math.ceil(metrics.width + padding * 2);
  const height = Math.ceil(fontSize + padding * 2);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(64, width);
  canvas.height = Math.max(32, height);
  const context = canvas.getContext('2d');
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = options.background ?? 'rgba(2,9,18,0.62)';
  context.strokeStyle = new THREE.Color(color).getStyle();
  context.lineWidth = 2;
  context.fillRect(1, 1, canvas.width - 2, canvas.height - 2);
  context.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
  context.fillStyle = new THREE.Color(color).getStyle();
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: options.opacity ?? 0.76 });
  const sprite = new THREE.Sprite(material);
  const scale = options.scale ?? 0.012;
  sprite.scale.set(canvas.width * scale, canvas.height * scale, 1);
  return sprite;
}

export function createHexPlatform(radius = 4, color = '#6feaff') {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.28, 6),
    createGlassMaterial(color, 0.1, { metalness: 0.55, roughness: 0.34 }),
  );
  group.add(plate);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.82, 0.055, 5, 6),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.42, depthWrite: false }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.17;
  group.add(rim);
  return group;
}

export function setEmissiveColor(material, color, intensity = null) {
  if (!material) return;
  if (material.emissive) material.emissive.set(color);
  if (material.color && !material.emissive) material.color.set(color);
  if (intensity !== null && 'emissiveIntensity' in material) material.emissiveIntensity = intensity;
}
