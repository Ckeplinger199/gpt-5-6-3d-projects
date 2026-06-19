export class EventLog {
  constructor(limit = 80) {
    this.limit = limit;
    this.entries = [];
    this.listeners = new Set();
    this.startTime = performance.now();
  }

  add(message, level = 'info', data = null) {
    const elapsed = Math.max(0, performance.now() - this.startTime);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      elapsed,
      time: this.formatTime(elapsed),
      message,
      level,
      data,
    };
    this.entries.push(entry);
    if (this.entries.length > this.limit) this.entries.splice(0, this.entries.length - this.limit);
    this.listeners.forEach((listener) => listener(entry, this.entries));
    return entry;
  }

  baseline() {
    this.add('Latent engine initialized.', 'success');
    this.add('Neural cathedral geometry synchronized.', 'info');
    this.add('Awaiting simulation start.', 'accent');
  }

  reset() {
    this.entries.length = 0;
    this.startTime = performance.now();
    this.listeners.forEach((listener) => listener(null, this.entries));
    this.baseline();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    const tenths = Math.floor((milliseconds % 1000) / 100);
    return `${minutes}:${seconds}.${tenths}`;
  }
}
