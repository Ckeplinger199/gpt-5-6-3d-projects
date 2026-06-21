type Wave = OscillatorType;

export class CodexAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private _muted = false;

  get muted(): boolean {
    return this._muted;
  }

  toggleMute(): boolean {
    this._muted = !this._muted;
    if (this.master) {
      this.master.gain.setTargetAtTime(this._muted ? 0 : 0.8, this.context?.currentTime ?? 0, 0.01);
    }
    return this._muted;
  }

  unlock(): void {
    const context = this.getContext();
    if (context?.state === 'suspended') {
      void context.resume();
    }
  }

  flipper(): void {
    this.noise(0.035, 0.12, 0.5);
    this.tone(150, 76, 0.055, 'square', 0.08);
  }

  bumper(): void {
    this.tone(420, 780, 0.075, 'square', 0.09);
    this.tone(820, 530, 0.05, 'sine', 0.05, 0.018);
  }

  target(): void {
    this.tone(240, 190, 0.045, 'square', 0.07);
    this.noise(0.022, 0.05, 1.8);
  }

  rollover(): void {
    this.tone(760, 1050, 0.06, 'sine', 0.045);
  }

  spinner(): void {
    this.tone(1120, 850, 0.028, 'square', 0.03);
  }

  ramp(): void {
    this.noise(0.18, 0.045, 0.18);
    this.tone(260, 740, 0.22, 'sawtooth', 0.045);
  }

  lock(): void {
    this.tone(180, 90, 0.28, 'square', 0.08);
    this.tone(360, 185, 0.24, 'sine', 0.05, 0.04);
  }

  jackpot(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((note, index) => {
      this.tone(note, note * 1.02, 0.22, index % 2 === 0 ? 'square' : 'triangle', 0.065, index * 0.055);
    });
  }

  drain(): void {
    this.tone(180, 52, 0.55, 'sawtooth', 0.08);
    this.noise(0.24, 0.06, 0.35, 0.04);
  }

  tilt(): void {
    this.tone(110, 74, 0.55, 'square', 0.08);
    this.tone(109, 73, 0.55, 'sawtooth', 0.03, 0.025);
  }

  private getContext(): AudioContext | null {
    if (this._muted) return null;
    if (this.context) return this.context;

    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return null;

    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.context.destination);
    return this.context;
  }

  private tone(
    startFrequency: number,
    endFrequency: number,
    duration: number,
    wave: Wave,
    gainValue: number,
    delay = 0,
  ): void {
    const context = this.getContext();
    if (!context || !this.master) return;

    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(startFrequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  }

  private noise(duration: number, gainValue: number, playbackRate = 1, delay = 0): void {
    const context = this.getContext();
    if (!context || !this.master) return;

    const sampleRate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.max(1, Math.floor(sampleRate * duration)), sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) {
      const envelope = 1 - index / data.length;
      data[index] = (Math.random() * 2 - 1) * envelope;
    }

    const source = context.createBufferSource();
    const gain = context.createGain();
    const start = context.currentTime + delay;

    source.buffer = buffer;
    source.playbackRate.value = playbackRate;
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    source.connect(gain);
    gain.connect(this.master);
    source.start(start);
  }
}
