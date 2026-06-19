import { saturate, easeInOutCubic } from './math.js';

export class Tween {
  constructor({ duration = 1, onUpdate, onComplete, ease = easeInOutCubic }) {
    this.duration = Math.max(0.001, duration);
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.ease = ease;
    this.elapsed = 0;
    this.finished = false;
  }

  update(dt) {
    if (this.finished) return true;
    this.elapsed += dt;
    const raw = saturate(this.elapsed / this.duration);
    this.onUpdate?.(this.ease(raw), raw);
    if (raw >= 1) {
      this.finished = true;
      this.onComplete?.();
    }
    return this.finished;
  }
}

export class TweenManager {
  constructor() {
    this.tweens = new Set();
  }

  add(options) {
    const tween = new Tween(options);
    this.tweens.add(tween);
    return tween;
  }

  clear() {
    this.tweens.clear();
  }

  update(dt) {
    for (const tween of this.tweens) {
      if (tween.update(dt)) this.tweens.delete(tween);
    }
  }
}
