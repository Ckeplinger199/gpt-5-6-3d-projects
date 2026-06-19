import { formatDuration } from '../utils/math.js';

export class EventLog {
  constructor(maxEntries = 160) {
    this.maxEntries = maxEntries;
    this.entries = [];
    this.version = 0;
    this.timeSource = () => 0;
    this.listeners = new Set();
  }

  setTimeSource(source) {
    this.timeSource = source;
  }

  onEntry(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  add(message, level = 'info', category = 'OPS') {
    const entry = {
      id: `${Date.now()}-${this.version}`,
      seconds: this.timeSource(),
      time: formatDuration(this.timeSource()),
      message,
      level,
      category,
    };
    this.entries.unshift(entry);
    if (this.entries.length > this.maxEntries) this.entries.length = this.maxEntries;
    this.version += 1;
    for (const listener of this.listeners) listener(entry);
    return entry;
  }

  latest(count = 12) {
    return this.entries.slice(0, count);
  }

  clear() {
    this.entries.length = 0;
    this.version += 1;
  }
}
