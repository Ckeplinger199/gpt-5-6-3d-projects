import * as THREE from 'three';
import { createRoundTexture } from '../utils/animation.js';

export class Smoke {
  constructor(scene, poolSize = 44) {
    this.scene = scene;
    this.pool = [];
    this.cursor = 0;
    const texture = createRoundTexture({ core: 'rgba(185,195,198,0.68)', edge: 'rgba(70,78,82,0)' });
    for (let i = 0; i < poolSize; i += 1) {
      const material = new THREE.SpriteMaterial({
        map: texture,
        color: 0xa8b2b6,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.visible = false;
      scene.add(sprite);
      this.pool.push({
        sprite,
        velocity: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        baseScale: 0.2,
        rotationSpeed: 0,
      });
    }
  }

  emit(position, count = 3) {
    for (let i = 0; i < count; i += 1) {
      const puff = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % this.pool.length;
      puff.life = 1.15 + Math.random() * 1.15;
      puff.maxLife = puff.life;
      puff.baseScale = 0.13 + Math.random() * 0.12;
      puff.velocity.set(
        (Math.random() - 0.5) * 0.18,
        0.26 + Math.random() * 0.24,
        (Math.random() - 0.5) * 0.18,
      );
      puff.rotationSpeed = (Math.random() - 0.5) * 1.2;
      puff.sprite.position.copy(position).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.08,
        0.04 + Math.random() * 0.08,
        (Math.random() - 0.5) * 0.08,
      ));
      puff.sprite.scale.setScalar(puff.baseScale);
      puff.sprite.material.opacity = 0.25;
      puff.sprite.material.rotation = Math.random() * Math.PI * 2;
      puff.sprite.visible = true;
    }
  }

  update(dt) {
    for (const puff of this.pool) {
      if (puff.life <= 0) continue;
      puff.life -= dt;
      const t = 1 - Math.max(0, puff.life / puff.maxLife);
      puff.velocity.x += (Math.random() - 0.5) * dt * 0.08;
      puff.velocity.z += (Math.random() - 0.5) * dt * 0.08;
      puff.sprite.position.addScaledVector(puff.velocity, dt);
      puff.sprite.material.rotation += puff.rotationSpeed * dt;
      const scale = puff.baseScale * (1 + t * 3.5);
      puff.sprite.scale.setScalar(scale);
      puff.sprite.material.opacity = Math.sin(Math.min(1, t) * Math.PI) * 0.2;
      if (puff.life <= 0) {
        puff.sprite.visible = false;
        puff.sprite.material.opacity = 0;
      }
    }
  }

  reset() {
    for (const puff of this.pool) {
      puff.life = 0;
      puff.sprite.visible = false;
      puff.sprite.material.opacity = 0;
    }
  }
}
