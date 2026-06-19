const STATES = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  ESTOP: 'estop',
});

export class StateMachine {
  constructor() {
    this.state = STATES.IDLE;
    this.speed = 1;
    this.simulationTime = 0;
    this.runTime = 0;
    this.listeners = new Set();
    this.estopLatched = false;
  }

  get isRunning() { return this.state === STATES.RUNNING; }
  get isPaused() { return this.state === STATES.PAUSED; }
  get isStopped() { return this.state === STATES.ESTOP; }
  get canStart() { return !this.estopLatched && this.state === STATES.IDLE; }

  start() {
    if (!this.canStart) return false;
    const previous = this.state;
    this.state = STATES.RUNNING;
    this.emit(previous, 'start');
    return true;
  }

  pause() {
    if (this.state !== STATES.RUNNING) return false;
    const previous = this.state;
    this.state = STATES.PAUSED;
    this.emit(previous, 'pause');
    return true;
  }

  resume() {
    if (this.state !== STATES.PAUSED || this.estopLatched) return false;
    const previous = this.state;
    this.state = STATES.RUNNING;
    this.emit(previous, 'resume');
    return true;
  }

  togglePause() {
    if (this.state === STATES.RUNNING) return this.pause();
    if (this.state === STATES.PAUSED) return this.resume();
    return false;
  }

  emergencyStop() {
    if (this.state === STATES.ESTOP) return false;
    const previous = this.state;
    this.estopLatched = true;
    this.state = STATES.ESTOP;
    this.emit(previous, 'estop');
    return true;
  }

  reset() {
    const previous = this.state;
    this.estopLatched = false;
    this.state = STATES.IDLE;
    this.speed = 1;
    this.simulationTime = 0;
    this.runTime = 0;
    this.emit(previous, 'reset');
    return true;
  }

  setSpeed(value) {
    this.speed = Math.min(5, Math.max(0.25, Number(value) || 1));
    this.emit(this.state, 'speed');
  }

  advance(realDelta) {
    if (!this.isRunning) return 0;
    const simulationDelta = Math.min(0.1, Math.max(0, realDelta)) * this.speed;
    this.simulationTime += simulationDelta;
    this.runTime += realDelta;
    return simulationDelta;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(previous, action) {
    const snapshot = this.snapshot();
    this.listeners.forEach((listener) => listener(snapshot, previous, action));
  }

  snapshot() {
    return {
      state: this.state,
      speed: this.speed,
      simulationTime: this.simulationTime,
      runTime: this.runTime,
      estopLatched: this.estopLatched,
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      isStopped: this.isStopped,
    };
  }
}

export { STATES };
