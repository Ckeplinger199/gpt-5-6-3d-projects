import * as THREE from 'three';
import { clamp } from '../utils/math.js';

export class RailNetwork {
  constructor(points, { closed = true, tension = 0.04 } = {}) {
    this.curve = new THREE.CatmullRomCurve3(points, closed, 'catmullrom', tension);
    this.closed = closed;
    this.length = this.curve.getLength();
    this.stops = new Map();
    this._samples = Array.from({ length: 1000 }, (_, index) => {
      const t = index / 999;
      return { t, position: this.curve.getPointAt(t) };
    });
  }

  registerStop(name, position, metadata = {}) {
    const t = this.nearestT(position);
    const stop = {
      name,
      t,
      position: this.curve.getPointAt(t),
      requestedPosition: position.clone(),
      queue: [],
      ...metadata,
    };
    this.stops.set(name, stop);
    return stop;
  }

  getStop(name) {
    return this.stops.get(name);
  }

  nearestT(position) {
    let nearest = this._samples[0];
    let bestDistance = Infinity;
    for (const sample of this._samples) {
      const dx = sample.position.x - position.x;
      const dz = sample.position.z - position.z;
      const distance = dx * dx + dz * dz;
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = sample;
      }
    }
    return nearest.t;
  }

  positionAt(t, target = new THREE.Vector3()) {
    return this.curve.getPointAt(((t % 1) + 1) % 1, target);
  }

  tangentAt(t, target = new THREE.Vector3()) {
    return this.curve.getTangentAt(((t % 1) + 1) % 1, target).normalize();
  }

  forwardDistance(fromT, toT) {
    const normalized = (toT - fromT + 1) % 1;
    return normalized * this.length;
  }

  advanceToward(fromT, toT, distance) {
    const remaining = this.forwardDistance(fromT, toT);
    if (remaining <= distance) return { t: toT, arrived: true, remaining: 0 };
    const next = (fromT + distance / this.length) % 1;
    return { t: next, arrived: false, remaining: remaining - distance };
  }

  sample(count = 160) {
    return Array.from({ length: Math.max(2, count) }, (_, index) => (
      this.curve.getPointAt(clamp(index / (count - 1), 0, 1))
    ));
  }
}
