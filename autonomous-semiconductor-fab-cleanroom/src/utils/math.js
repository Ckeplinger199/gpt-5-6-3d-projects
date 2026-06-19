import * as THREE from 'three';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inverseLerp = (a, b, value) => clamp((value - a) / (b - a || 1), 0, 1);
export const smoothstep = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
export const smootherstep = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeInOutCubic = (t) => (
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
);
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const moveTowards = (current, target, maxDelta) => {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
};
export const shortestAngle = (from, to) => {
  let delta = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
};
export const lerpAngle = (from, to, t) => from + shortestAngle(from, to) * t;
export const formatPercent = (value, digits = 0) => `${Number(value).toFixed(digits)}%`;
export const formatSeconds = (value) => `${Math.max(0, value).toFixed(1)} s`;

export function seededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

export function worldToScreen(position, camera, width, height, target = { x: 0, y: 0, visible: false }) {
  const projected = position.clone().project(camera);
  target.x = (projected.x * 0.5 + 0.5) * width;
  target.y = (-projected.y * 0.5 + 0.5) * height;
  target.visible = projected.z > -1 && projected.z < 1;
  return target;
}

export function fitCameraToBounds(camera, controls, box, offset = 1.25) {
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const distance = (sphere.radius / Math.sin(fov / 2)) * offset;
  const direction = new THREE.Vector3(1, 0.72, 1).normalize();
  camera.position.copy(sphere.center).addScaledVector(direction, distance);
  controls.target.copy(sphere.center);
  controls.update();
}
