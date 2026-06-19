import * as THREE from 'three';

export const TAU = Math.PI * 2;

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inverseLerp = (a, b, value) => (value - a) / (b - a || 1);
export const fract = (value) => value - Math.floor(value);
export const smoothstep = (edge0, edge1, value) => {
  const t = clamp(inverseLerp(edge0, edge1, value));
  return t * t * (3 - 2 * t);
};
export const smootherstep = (edge0, edge1, value) => {
  const t = clamp(inverseLerp(edge0, edge1, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const mapRange = (value, inMin, inMax, outMin, outMax) =>
  lerp(outMin, outMax, clamp(inverseLerp(inMin, inMax, value)));
export const damp = (current, target, smoothing, delta) =>
  lerp(current, target, 1 - Math.exp(-smoothing * Math.max(0, delta)));
export const pulse = (time, speed = 1, phase = 0) => 0.5 + 0.5 * Math.sin(time * speed + phase);
export const triangleWave = (time) => Math.abs(fract(time) * 2 - 1);

export function mulberry32(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash01(index, seed = 0) {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453123;
  return fract(value);
}

export function randomPointInSphere(random, radius = 1) {
  const direction = new THREE.Vector3(
    random() * 2 - 1,
    random() * 2 - 1,
    random() * 2 - 1,
  ).normalize();
  return direction.multiplyScalar(Math.cbrt(random()) * radius);
}

export function randomPointOnSphere(random, radius = 1) {
  const y = random() * 2 - 1;
  const angle = random() * TAU;
  const radial = Math.sqrt(Math.max(0, 1 - y * y));
  return new THREE.Vector3(
    Math.cos(angle) * radial * radius,
    y * radius,
    Math.sin(angle) * radial * radius,
  );
}

export function colorLerp(a, b, t, target = new THREE.Color()) {
  return target.copy(a).lerp(b, clamp(t));
}

export function formatCompact(value, decimals = 0) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(decimals);
}

export function disposeObject3D(root) {
  root.traverse((object) => {
    if (object.geometry) object.geometry.dispose?.();
    if (Array.isArray(object.material)) {
      object.material.forEach((material) => material.dispose?.());
    } else {
      object.material?.dispose?.();
    }
  });
}
