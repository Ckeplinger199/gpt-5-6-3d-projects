export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.hum = null;
    this.muted = true;
  }

  async initialize() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);

      this.hum = this.context.createOscillator();
      const humGain = this.context.createGain();
      this.hum.type = 'sine';
      this.hum.frequency.value = 46;
      humGain.gain.value = 0.035;
      this.hum.connect(humGain).connect(this.master);
      this.hum.start();
    }
    if (this.context.state === 'suspended') await this.context.resume();
    return true;
  }

  async setMuted(muted) {
    this.muted = muted;
    const initialized = await this.initialize();
    if (!initialized || !this.master || !this.context) return false;
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.55, this.context.currentTime + 0.12);
    return true;
  }

  beep(frequency = 680, duration = 0.08, volume = 0.07) {
    if (this.muted || !this.context || !this.master) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain).connect(this.master);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }
}
