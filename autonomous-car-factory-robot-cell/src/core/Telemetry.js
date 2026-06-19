export class Telemetry {
  constructor() {
    this.data = {
      state: 'READY',
      operation: 'Awaiting cycle start',
      progress: 0,
      joints: [180, 18, 52, -70, 0, 0],
      conveyorSpeed: 0,
      camera: 'Overview',
      toolMode: 'Weld gun',
      weldCount: 0,
      weldTotal: 12,
      inspection: 'NOT RUN',
      gate: 'CLOSED / SAFE',
      eStop: 'CLEAR',
      estimatedCycle: 42,
      chassisId: 'CHS-A7-0001',
      speedMultiplier: 1,
      taskMode: 'Full auto cycle',
      automation: 'AUTO',
      clamps: 'RELEASED',
      entrySensor: 'CLEAR',
      exitSensor: 'CLEAR',
    };
    this.events = [];
    this.maxEvents = 80;
  }

  set(key, value) {
    this.data[key] = value;
  }

  patch(values) {
    Object.assign(this.data, values);
  }

  snapshot() {
    return { ...this.data, joints: [...this.data.joints] };
  }

  log(message, level = 'info') {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    this.events.push({ timestamp, message, level, id: `${Date.now()}-${Math.random()}` });
    if (this.events.length > this.maxEvents) this.events.splice(0, this.events.length - this.maxEvents);
  }

  clear() {
    this.events.length = 0;
  }
}
