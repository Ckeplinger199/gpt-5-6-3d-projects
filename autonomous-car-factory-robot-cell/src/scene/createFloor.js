import * as THREE from 'three';
import { seededRandom } from '../utils/math.js';

function createConcreteTexture(renderer) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const random = seededRandom(771903);

  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const noise = Math.floor((random() - 0.5) * 26);
    const base = 83 + noise;
    image.data[i] = base;
    image.data[i + 1] = base + 2;
    image.data[i + 2] = base + 3;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);

  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#20282b';
  ctx.lineWidth = 3;
  for (let x = 0; x <= size; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 55; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const rx = 8 + random() * 70;
    const ry = 3 + random() * 22;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(random() * Math.PI);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    gradient.addColorStop(0, 'rgba(20,18,16,0.6)');
    gradient.addColorStop(1, 'rgba(20,18,16,0)');
    ctx.fillStyle = gradient;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.globalAlpha = 0.15;
  ctx.strokeStyle = '#d5dbd7';
  ctx.lineWidth = 2;
  for (let i = 0; i < 80; i += 1) {
    const x = random() * size;
    const y = random() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random() - 0.5) * 45, y + (random() - 0.5) * 45);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.4, 2.4);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

function createStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d9a900';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#171b1d';
  ctx.lineWidth = 34;
  for (let x = -64; x < 320; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 64, 0);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(8, 1);
  return texture;
}

function lineBox(width, depth, x, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.018, depth), material);
  mesh.position.set(x, 0.024, z);
  mesh.receiveShadow = true;
  return mesh;
}

export function createFloor(renderer) {
  const group = new THREE.Group();
  group.name = 'FactoryFloor';

  const concrete = new THREE.MeshStandardMaterial({
    color: 0x8b9090,
    map: createConcreteTexture(renderer),
    roughness: 0.93,
    metalness: 0.04,
  });
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(34, 24), concrete);
  slab.rotation.x = -Math.PI / 2;
  slab.receiveShadow = true;
  group.add(slab);

  const yellow = new THREE.MeshStandardMaterial({ color: 0xd7a500, roughness: 0.62 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd7dedb, roughness: 0.72 });
  const red = new THREE.MeshStandardMaterial({ color: 0x8e2b25, roughness: 0.7 });

  group.add(
    lineBox(25, 0.09, 0, -1.82, white),
    lineBox(25, 0.09, 0, 1.82, white),
    lineBox(0.11, 5.1, -5.55, 4.55, yellow),
    lineBox(0.11, 5.1, 5.55, 4.55, yellow),
    lineBox(11.1, 0.11, 0, 7.05, yellow),
    lineBox(11.1, 0.11, 0, 2.05, yellow),
  );

  for (let x = -15; x <= 15; x += 1.7) {
    group.add(lineBox(0.82, 0.07, x, -2.45, yellow));
    group.add(lineBox(0.82, 0.07, x, 2.45, yellow));
  }

  const restricted = new THREE.MeshStandardMaterial({
    map: createStripeTexture(),
    transparent: true,
    opacity: 0.9,
    roughness: 0.7,
  });
  group.add(
    lineBox(3.6, 0.33, -3.55, 2.45, restricted),
    lineBox(3.6, 0.33, 3.55, 2.45, restricted),
    lineBox(2.1, 0.42, 4.65, 6.58, restricted),
  );

  for (let i = 0; i < 6; i += 1) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.045, 20), red);
    pad.position.set(-4.6 + i * 1.84, 0.026, 6.66);
    pad.receiveShadow = true;
    group.add(pad);
  }

  const drainMaterial = new THREE.MeshStandardMaterial({ color: 0x22292b, metalness: 0.75, roughness: 0.45 });
  for (const x of [-8.3, 8.3]) {
    const drain = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.035, 0.34), drainMaterial);
    drain.position.set(x, 0.03, -3.9);
    group.add(drain);
    for (let i = -5; i <= 5; i += 1) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.28), new THREE.MeshBasicMaterial({ color: 0x080b0c }));
      slot.position.set(x + i * 0.22, 0.052, -3.9);
      group.add(slot);
    }
  }

  return group;
}
