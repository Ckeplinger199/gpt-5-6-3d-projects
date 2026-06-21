export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.humOscillator = null;
    this.humGain = null;
    this.muted = false;
    this.lastWeldAt = 0;
  }

  async ensureStarted(timeoutMs = 450) {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.32;
      this.master.connect(this.context.destination);

      this.humOscillator = this.context.createOscillator();
      this.humOscillator.type = 'sawtooth';
      this.humOscillator.frequency.value = 42;
      this.humGain = this.context.createGain();
      this.humGain.gain.value = 0;
      const lowpass = this.context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 170;
      lowpass.Q.value = 2.2;
      this.humOscillator.connect(lowpass);
      lowpass.connect(this.humGain);
      this.humGain.connect(this.master);
      this.humOscillator.start();
    }
    if (this.context.state !== 'suspended') return true;

    try {
      await Promise.race([
        this.context.resume(),
        new Promise((resolve) => {
          window.setTimeout(() => resolve(false), timeoutMs);
        }),
      ]);
    } catch {
      return false;
    }

    return this.context.state === 'running';
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.cancelScheduledValues(this.context.currentTime);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.32, this.context.currentTime, 0.025);
    }
  }

  async setConveyorSpeed(speed) {
    if (!this.context || !this.humGain || !this.humOscillator) return;
    const now = this.context.currentTime;
    this.humGain.gain.setTargetAtTime(Math.min(0.16, Math.abs(speed) * 0.06), now, 0.08);
    this.humOscillator.frequency.setTargetAtTime(38 + Math.abs(speed) * 18, now, 0.08);
  }

  tone(frequency = 600, duration = 0.09, volume = 0.12, type = 'sine') {
    if (!this.context || !this.master || this.muted) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.04);
  }

  weld() {
    if (!this.context || !this.master || this.muted) return;
    const now = this.context.currentTime;
    if (now - this.lastWeldAt < 0.06) return;
    this.lastWeldAt = now;
    const length = Math.floor(this.context.sampleRate * 0.18);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const decay = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * decay * (0.4 + Math.random() * 0.6);
    }
    const source = this.context.createBufferSource();
    const bandpass = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = buffer;
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 2100;
    bandpass.Q.value = 0.8;
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  alarm() {
    this.tone(280, 0.22, 0.18, 'square');
    window.setTimeout(() => this.tone(220, 0.28, 0.16, 'square'), 170);
  }
}
