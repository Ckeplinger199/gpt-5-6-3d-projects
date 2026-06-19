export class EventLog {
  constructor(limit = 120) {
    this.limit = limit;
    this.entries = [];
    this.listeners = new Set();
  }

  add(message, level = 'info', metadata = {}) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date(),
      message,
      level,
      metadata,
    };
    this.entries.unshift(entry);
    if (this.entries.length > this.limit) this.entries.length = this.limit;
    for (const listener of this.listeners) listener(entry, this.entries);
    return entry;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  clear() {
    this.entries.length = 0;
    for (const listener of this.listeners) listener(null, this.entries);
  }

  formatTime(date) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }
}
