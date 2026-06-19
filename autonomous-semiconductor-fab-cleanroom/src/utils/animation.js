import * as THREE from 'three';
import { easeInOutCubic, lerpAngle } from './math.js';

export class TweenManager {
  constructor() {
    this.tweens = new Set();
  }

  to({ duration = 1, easing = easeInOutCubic, update, complete }) {
    const tween = { elapsed: 0, duration: Math.max(0.001, duration), easing, update, complete };
    this.tweens.add(tween);
    update?.(0);
    return tween;
  }

  cancel(tween) {
    this.tweens.delete(tween);
  }

  clear() {
    this.tweens.clear();
  }

  update(dt) {
    for (const tween of [...this.tweens]) {
      tween.elapsed += dt;
      const raw = Math.min(1, tween.elapsed / tween.duration);
      tween.update?.(tween.easing(raw));
      if (raw >= 1) {
        this.tweens.delete(tween);
        tween.complete?.();
      }
    }
  }
}

export function tweenVector3(manager, target, end, duration = 1, complete) {
  const start = target.clone();
  return manager.to({
    duration,
    update: (t) => target.lerpVectors(start, end, t),
    complete,
  });
}

export function tweenObjectPose(manager, object, pose, duration = 1, complete) {
  const startPosition = object.position.clone();
  const startRotation = object.rotation.clone();
  const endPosition = pose.position?.clone() ?? startPosition;
  const endRotation = pose.rotation?.clone() ?? startRotation;
  return manager.to({
    duration,
    update: (t) => {
      object.position.lerpVectors(startPosition, endPosition, t);
      object.rotation.set(
        lerpAngle(startRotation.x, endRotation.x, t),
        lerpAngle(startRotation.y, endRotation.y, t),
        lerpAngle(startRotation.z, endRotation.z, t),
      );
    },
    complete,
  });
}

export function pulse(scale = 1, amplitude = 0.08, speed = 2, time = 0) {
  return scale + Math.sin(time * speed) * amplitude;
}

export function makeLookQuaternion(position, target, up = new THREE.Vector3(0, 1, 0)) {
  const matrix = new THREE.Matrix4().lookAt(position, target, up);
  return new THREE.Quaternion().setFromRotationMatrix(matrix);
}
