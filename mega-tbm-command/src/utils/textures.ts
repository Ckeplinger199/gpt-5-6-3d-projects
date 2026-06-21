import * as THREE from 'three';
import type { GeologyProfile } from '../types/simulator';
import { seededRandom } from './geometry';

function makeCanvas(size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

export function makeGeologyTexture(profile: GeologyProfile): THREE.CanvasTexture {
  const canvas = makeCanvas(512);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create geology texture context');
  const random = seededRandom(profile.id.length * 101 + 27);

  const bandHeight = canvas.height / profile.strata.length;
  profile.strata.forEach((color, index) => {
    const y = index * bandHeight;
    const gradient = ctx.createLinearGradient(0, y, 0, y + bandHeight);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.5, profile.color);
    gradient.addColorStop(1, profile.strata[(index + 1) % profile.strata.length]);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, y + random() * 18 - 9);
    for (let x = 0; x <= canvas.width; x += 24) {
      ctx.lineTo(x, y + bandHeight + Math.sin(x * 0.035 + index) * 13 + random() * 14);
    }
    ctx.lineTo(canvas.width, y + bandHeight + 28);
    ctx.lineTo(0, y + bandHeight + 28);
    ctx.closePath();
    ctx.fill();
  });

  for (let i = 0; i < 2100; i += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = random() * 3.2 + 0.3;
    const alpha = random() * 0.18;
    ctx.fillStyle = random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  if (profile.id === 'hard-rock' || profile.id === 'mixed-face') {
    ctx.lineWidth = 2;
    for (let i = 0; i < 34; i += 1) {
      ctx.strokeStyle = `rgba(20,24,28,${0.18 + random() * 0.22})`;
      ctx.beginPath();
      let x = random() * canvas.width;
      let y = random() * canvas.height;
      ctx.moveTo(x, y);
      for (let j = 0; j < 5; j += 1) {
        x += random() * 60 - 30;
        y += random() * 70;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export function makeConcreteTexture(): THREE.CanvasTexture {
  const canvas = makeCanvas(512);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create concrete texture context');
  const random = seededRandom(42019);

  ctx.fillStyle = '#a3a8aa';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 9000; i += 1) {
    const tone = Math.floor(125 + random() * 85);
    ctx.fillStyle = `rgba(${tone},${tone},${tone},${0.06 + random() * 0.1})`;
    const size = random() * 2.4;
    ctx.fillRect(random() * canvas.width, random() * canvas.height, size, size);
  }
  for (let i = 0; i < 18; i += 1) {
    ctx.strokeStyle = `rgba(65,68,70,${0.08 + random() * 0.09})`;
    ctx.lineWidth = 0.5 + random();
    ctx.beginPath();
    let x = random() * canvas.width;
    let y = random() * canvas.height;
    ctx.moveTo(x, y);
    for (let j = 0; j < 6; j += 1) {
      x += random() * 55 - 27;
      y += random() * 42 - 5;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.anisotropy = 8;
  return texture;
}

export function makeMetalTexture(): THREE.CanvasTexture {
  const canvas = makeCanvas(512);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create metal texture context');
  const random = seededRandom(9917);
  ctx.fillStyle = '#68727a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 3) {
    const tone = 92 + Math.floor(random() * 24);
    ctx.fillStyle = `rgba(${tone},${tone + 7},${tone + 12},0.14)`;
    ctx.fillRect(0, y, canvas.width, 1);
  }
  for (let i = 0; i < 170; i += 1) {
    ctx.strokeStyle = random() > 0.5 ? 'rgba(230,240,245,0.16)' : 'rgba(25,30,34,0.2)';
    ctx.lineWidth = random() * 1.2 + 0.2;
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 35 + random() * 120, y + random() * 4 - 2);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.anisotropy = 8;
  return texture;
}

export function makeHazardTexture(): THREE.CanvasTexture {
  const canvas = makeCanvas(256);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create hazard texture context');
  ctx.fillStyle = '#f5b521';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#171b1d';
  for (let x = -256; x < 512; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 36, 0);
    ctx.lineTo(x + 256 + 36, 256);
    ctx.lineTo(x + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1);
  return texture;
}

export function makeBeltTexture(): THREE.CanvasTexture {
  const canvas = makeCanvas(256);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create belt texture context');
  ctx.fillStyle = '#171b1d';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#343b3f';
  ctx.lineWidth = 15;
  for (let x = -256; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 128, 128);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 1);
  texture.anisotropy = 8;
  return texture;
}
