import { timestamp } from '../utils/ids.js';

export class EventLog {
  constructor(limit = 120) {
    this.limit = limit;
    this.entries = [];
  }

  add(message, level = 'info') {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      time: timestamp(),
      message,
      level,
    };
    this.entries.unshift(entry);
    if (this.entries.length > this.limit) this.entries.length = this.limit;
    return entry;
  }

  clear() {
    this.entries.length = 0;
  }

  latest(count = 20) {
    return this.entries.slice(0, count);
  }
}
