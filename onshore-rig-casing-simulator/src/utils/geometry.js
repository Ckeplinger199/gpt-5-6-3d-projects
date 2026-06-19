import * as THREE from 'three';

const shared = {
  steel: new THREE.MeshStandardMaterial({ color: 0x66747d, metalness: 0.75, roughness: 0.32 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: 0x232f36, metalness: 0.72, roughness: 0.38 }),
  galvanized: new THREE.MeshStandardMaterial({ color: 0xaeb8bd, metalness: 0.8, roughness: 0.25 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf5b820, metalness: 0.25, roughness: 0.5 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xe86e25, metalness: 0.2, roughness: 0.55 }),
  red: new THREE.MeshStandardMaterial({ color: 0xb8272f, metalness: 0.2, roughness: 0.5 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x1b5d7a, metalness: 0.35, roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9eef0, metalness: 0.08, roughness: 0.55 }),
  black: new THREE.MeshStandardMaterial({ color: 0x11171a, metalness: 0.25, roughness: 0.65 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x131719, metalness: 0.02, roughness: 0.9 }),
};

export function material(name) {
  return shared[name] || shared.steel;
}

export function mesh(geometry, mat, { cast = true, receive = true } = {}) {
  const result = new THREE.Mesh(geometry, mat);
  result.castShadow = cast;
  result.receiveShadow = receive;
  return result;
}

export function box(size, mat = shared.steel, options) {
  return mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat, options);
}

export function cylinder(radius, height, mat = shared.steel, radialSegments = 20, options) {
  return mesh(new THREE.CylinderGeometry(radius, radius, height, radialSegments), mat, options);
}

export function beamBetween(a, b, thickness = 0.18, mat = shared.steel) {
  const start = a instanceof THREE.Vector3 ? a : new THREE.Vector3(...a);
  const end = b instanceof THREE.Vector3 ? b : new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const result = box([thickness, length, thickness], mat);
  result.position.copy(start).add(end).multiplyScalar(0.5);
  result.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return result;
}

export function addRail(group, start, end, height = 1.15, mat = shared.yellow) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const topA = a.clone().add(new THREE.Vector3(0, height, 0));
  const topB = b.clone().add(new THREE.Vector3(0, height, 0));
  group.add(beamBetween(a, topA, 0.09, mat));
  group.add(beamBetween(b, topB, 0.09, mat));
  group.add(beamBetween(topA, topB, 0.09, mat));
  group.add(beamBetween(a.clone().lerp(topA, 0.52), b.clone().lerp(topB, 0.52), 0.07, mat));
}

export function makeTextSprite(text, {
  foreground = '#e8f2f4',
  background = 'rgba(3, 13, 18, 0.86)',
  border = '#40d7e3',
  scale = [3.5, 0.85, 1],
  font = '600 44px Arial',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = background;
  context.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  context.strokeStyle = border;
  context.lineWidth = 4;
  context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
  context.fillStyle = foreground;
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(...scale);
  return sprite;
}

export function addBoltRing(group, radius, y, count = 12, boltRadius = 0.06, mat = shared.darkSteel) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const bolt = cylinder(boltRadius, 0.16, mat, 10);
    bolt.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(bolt);
  }
}

export function disposeObject(root) {
  root.traverse((child) => {
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose?.());
    else child.material?.dispose?.();
  });
}
