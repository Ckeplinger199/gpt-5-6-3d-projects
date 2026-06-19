export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.hum = null;
    this.humGain = null;
    this.muted = true;
    this.ready = false;
    this.unavailable = false;
    this.lastError = null;
  }

  async ensureStarted() {
    if (this.unavailable) return false;

    try {
      if (!this.context) this.createGraph();
      if (this.context?.state === 'suspended') await this.context.resume();
      this.ready = Boolean(this.context && this.context.state !== 'closed');
      this.applyMute();
      return this.ready;
    } catch (error) {
      this.disable(error);
      return false;
    }
  }

  createGraph() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      this.unavailable = true;
      return false;
    }

    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);

    this.hum = this.context.createOscillator();
    this.hum.type = 'sine';
    this.hum.frequency.value = 54;
    this.humGain = this.context.createGain();
    this.humGain.gain.value = 0.035;

    const overtone = this.context.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.value = 108;
    const overtoneGain = this.context.createGain();
    overtoneGain.gain.value = 0.01;

    this.hum.connect(this.humGain).connect(this.master);
    overtone.connect(overtoneGain).connect(this.master);
    this.hum.start();
    overtone.start();
    return true;
  }

  disable(error) {
    this.lastError = error instanceof Error ? error : new Error(String(error));
    this.ready = false;
    this.unavailable = true;
    this.muted = true;
    try { this.context?.close?.(); } catch {}
    this.context = null;
    this.master = null;
    this.hum = null;
    this.humGain = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted) || this.unavailable;
    this.applyMute();
  }

  applyMute() {
    if (!this.master || !this.context) return;
    const target = this.muted ? 0 : 0.36;
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setTargetAtTime(target, this.context.currentTime, 0.035);
  }

  update(load = 0, running = false) {
    if (!this.context || !this.hum || this.muted) return;
    const targetFrequency = 45 + Math.max(0, Math.min(100, load)) * 0.38 + (running ? 4 : 0);
    this.hum.frequency.setTargetAtTime(targetFrequency, this.context.currentTime, 0.08);
  }

  tone(kind = 'pulse') {
    if (!this.context || !this.master || this.muted) return;
    const presets = {
      pulse: [280, 0.09, 'sine', 0.08],
      verify: [620, 0.16, 'sine', 0.1],
      error: [125, 0.26, 'sawtooth', 0.12],
      creative: [420, 0.42, 'triangle', 0.11],
      tool: [340, 0.18, 'square', 0.055],
      reset: [190, 0.22, 'sine', 0.08],
    };
    const [frequency, duration, type, volume] = presets[kind] || presets.pulse;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    if (kind === 'creative') oscillator.frequency.exponentialRampToValueAtTime(840, this.context.currentTime + duration);
    gain.gain.setValueAtTime(0.0001, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, this.context.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain).connect(this.master);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration + 0.03);
  }
}
