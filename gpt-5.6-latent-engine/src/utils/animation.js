import * as THREE from 'three';
import { clamp, fract, smootherstep } from './math.js';

export function easeOutBack(value) {
  const t = clamp(value);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeInOutCubic(value) {
  const t = clamp(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function animateAlongCurve(curve, phase, speed, time, target = new THREE.Vector3()) {
  const t = fract(phase + time * speed);
  curve.getPointAt(t, target);
  return target;
}

export function fadeWindow(value, start = 0, end = 1, feather = 0.12) {
  const t = fract(value);
  const fadeIn = smootherstep(start, start + feather, t);
  const fadeOut = 1 - smootherstep(end - feather, end, t);
  return fadeIn * fadeOut;
}

export function setMaterialOpacity(material, opacity) {
  if (!material) return;
  material.transparent = opacity < 1 || material.transparent;
  material.opacity = opacity;
  material.needsUpdate = true;
}

export function orientCylinderBetween(mesh, start, end) {
  const midpoint = start.clone().add(end).multiplyScalar(0.5);
  const direction = end.clone().sub(start);
  mesh.position.copy(midpoint);
  mesh.scale.y = direction.length();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}
