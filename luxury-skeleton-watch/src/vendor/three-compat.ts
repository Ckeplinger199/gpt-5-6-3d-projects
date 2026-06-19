export * from 'three/src/Three.js'

import { Timer } from 'three/src/Three.js'

/**
 * R3F 9 still expects the legacy Clock surface. This adapter preserves that
 * surface while using Three's Timer internally, avoiding r183+ deprecations.
 */
export class Clock {
  autoStart: boolean
  startTime = 0
  oldTime = 0
  elapsedTime = 0
  running = false

  private timer = new Timer()

  constructor(autoStart = true) {
    this.autoStart = autoStart
  }

  start() {
    this.timer.dispose()
    this.timer = new Timer()
    this.timer.update()
    this.startTime = performance.now()
    this.oldTime = this.startTime
    this.elapsedTime = 0
    this.running = true
  }

  stop() {
    this.getElapsedTime()
    this.running = false
    this.autoStart = false
  }

  getDelta() {
    if (this.autoStart && !this.running) this.start()
    if (!this.running) return 0

    this.timer.update()
    const delta = this.timer.getDelta()
    this.oldTime = performance.now()
    this.elapsedTime += delta
    return delta
  }

  getElapsedTime() {
    this.getDelta()
    return this.elapsedTime
  }
}
