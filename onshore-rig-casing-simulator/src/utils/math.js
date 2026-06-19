import * as THREE from 'three';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const saturate = (value) => clamp(value, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, value) => (a === b ? 0 : (value - a) / (b - a));
export const remap = (inA, inB, outA, outB, value) => lerp(outA, outB, saturate(invLerp(inA, inB, value)));
export const smoothstep = (t) => {
  const x = saturate(t);
  return x * x * (3 - 2 * x);
};
export const smootherstep = (t) => {
  const x = saturate(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeInOutCubic = (t) => {
  const x = saturate(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const formatNumber = (value, digits = 0) => Number(value).toLocaleString(undefined, {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});
export const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '--:--';
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function quadraticBezier3(out, a, b, c, t) {
  const inv = 1 - t;
  out.set(
    inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
    inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
    inv * inv * a.z + 2 * inv * t * b.z + t * t * c.z,
  );
  return out;
}

export function angleLerp(a, b, t) {
  let delta = (b - a + Math.PI) % (Math.PI * 2) - Math.PI;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return a + delta * t;
}

export function worldToScreen(position, camera, width, height) {
  const projected = position.clone().project(camera);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    visible: projected.z > -1 && projected.z < 1,
  };
}

export function vec3(value) {
  if (value instanceof THREE.Vector3) return value.clone();
  return new THREE.Vector3(value[0], value[1], value[2]);
}
