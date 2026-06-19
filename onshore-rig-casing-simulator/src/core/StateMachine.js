import { saturate } from '../utils/math.js';

export class StateMachine {
  constructor({ definitions, initial, onEnter, onExit, onUpdate, onTransition }) {
    this.definitions = definitions;
    this.state = initial;
    this.elapsed = 0;
    this.holdReason = '';
    this.onEnter = onEnter;
    this.onExit = onExit;
    this.onUpdate = onUpdate;
    this.onTransition = onTransition;
    this.entered = false;
  }

  get definition() {
    return this.definitions[this.state] || { duration: Infinity, next: null };
  }

  get progress() {
    if (!Number.isFinite(this.definition.duration)) return 0;
    return saturate(this.elapsed / Math.max(0.001, this.definition.duration));
  }

  initialize() {
    if (this.entered) return;
    this.entered = true;
    this.onEnter?.(this.state, null);
  }

  update(dt) {
    this.initialize();
    if (this.holdReason) {
      this.onUpdate?.(this.state, this.progress, 0, true);
      return;
    }

    this.elapsed += dt;
    const progress = this.progress;
    this.onUpdate?.(this.state, progress, dt, false);

    if (Number.isFinite(this.definition.duration) && this.elapsed >= this.definition.duration) {
      const next = typeof this.definition.next === 'function'
        ? this.definition.next()
        : this.definition.next;
      if (next) this.transition(next);
    }
  }

  transition(nextState) {
    if (!this.definitions[nextState]) throw new Error(`Unknown state: ${nextState}`);
    const previous = this.state;
    this.onExit?.(previous, nextState);
    this.state = nextState;
    this.elapsed = 0;
    this.holdReason = '';
    this.onTransition?.(previous, nextState);
    this.onEnter?.(nextState, previous);
  }

  setHold(reason) {
    this.holdReason = reason;
  }

  clearHold() {
    this.holdReason = '';
  }

  reset(initialState) {
    const previous = this.state;
    this.state = initialState;
    this.elapsed = 0;
    this.holdReason = '';
    this.entered = true;
    this.onEnter?.(initialState, previous);
  }
}
