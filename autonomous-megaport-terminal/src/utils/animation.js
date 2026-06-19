import * as THREE from 'three';
import { clamp } from './math.js';

export function easeInOutCubic(t) {
  const p = clamp(t, 0, 1);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

export function approachVector3(current, target, rate, dt) {
  const alpha = 1 - Math.exp(-rate * dt);
  current.lerp(target, alpha);
  return current;
}

export function worldPositionOf(object, target = new THREE.Vector3()) {
  object.updateWorldMatrix(true, false);
  return object.getWorldPosition(target);
}

export function worldQuaternionOf(object, target = new THREE.Quaternion()) {
  object.updateWorldMatrix(true, false);
  return object.getWorldQuaternion(target);
}

export function disposeObject3D(root) {
  root.traverse((child) => {
    if (child.geometry) child.geometry.dispose?.();
    if (child.material) {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) {
        for (const key of Object.keys(material)) {
          if (material[key]?.isTexture) material[key].dispose?.();
        }
        material.dispose?.();
      }
    }
  });
}
