const DEFAULTS = Object.freeze({
  currentMode: 'Inference Run',
  simulationState: 'IDLE',
  tokenThroughput: 0,
  contextUtilization: 42,
  activeAttentionHeads: 0,
  reasoningBranches: 0,
  prunedBranches: 0,
  toolCallsActive: 0,
  verificationPassRate: 100,
  safetyInterventions: 0,
  creativityLevel: 32,
  outputCoherence: 92,
  latencyEstimate: 0,
  evalScore: 0,
  memoryRetrievalCount: 0,
  coreLoad: 0,
  particleCount: 0,
  cameraMode: 'Overview',
});

export class Telemetry {
  constructor() {
    this.values = { ...DEFAULTS };
    this.listeners = new Set();
    this.lastEmit = 0;
  }

  reset(modeLabel = DEFAULTS.currentMode) {
    this.values = { ...DEFAULTS, currentMode: modeLabel };
    this.emit(true);
  }

  update(partial, force = false) {
    Object.assign(this.values, partial);
    const now = performance.now();
    if (force || now - this.lastEmit > 90) {
      this.lastEmit = now;
      this.emit(force);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener({ ...this.values });
    return () => this.listeners.delete(listener);
  }

  emit(force = false) {
    const snapshot = { ...this.values, force };
    this.listeners.forEach((listener) => listener(snapshot));
  }

  snapshot() {
    return { ...this.values };
  }
}
