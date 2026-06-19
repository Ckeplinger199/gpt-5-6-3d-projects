export class RigAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.humGain = null;
    this.pumpGain = null;
    this.tongGain = null;
    this.alarmGain = null;
    this.muted = true;
  }

  async toggle() {
    if (!this.context) this.#initialize();
    if (this.context.state === 'suspended') await this.context.resume();
    this.muted = !this.muted;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.14, this.context.currentTime, 0.05);
    return this.muted;
  }

  #initialize() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Web Audio is not supported in this browser.');
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);

    const hum = this.context.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 45;
    const humFilter = this.context.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 190;
    this.humGain = this.context.createGain();
    this.humGain.gain.value = 0.18;
    hum.connect(humFilter).connect(this.humGain).connect(this.master);
    hum.start();

    const pump = this.context.createOscillator();
    pump.type = 'square';
    pump.frequency.value = 3.2;
    const pumpFilter = this.context.createBiquadFilter();
    pumpFilter.type = 'lowpass';
    pumpFilter.frequency.value = 90;
    this.pumpGain = this.context.createGain();
    this.pumpGain.gain.value = 0;
    pump.connect(pumpFilter).connect(this.pumpGain).connect(this.master);
    pump.start();

    const tong = this.context.createOscillator();
    tong.type = 'sawtooth';
    tong.frequency.value = 76;
    const tongFilter = this.context.createBiquadFilter();
    tongFilter.type = 'bandpass';
    tongFilter.frequency.value = 420;
    tongFilter.Q.value = 0.7;
    this.tongGain = this.context.createGain();
    this.tongGain.gain.value = 0;
    tong.connect(tongFilter).connect(this.tongGain).connect(this.master);
    tong.start();

    const alarm = this.context.createOscillator();
    alarm.type = 'square';
    alarm.frequency.value = 880;
    this.alarmGain = this.context.createGain();
    this.alarmGain.gain.value = 0;
    alarm.connect(this.alarmGain).connect(this.master);
    alarm.start();
  }

  update(snapshot) {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.humGain.gain.setTargetAtTime(snapshot.running ? 0.2 : 0.1, now, 0.12);
    this.pumpGain.gain.setTargetAtTime(snapshot.mudPumpStatus === 'RUNNING' ? 0.18 : 0, now, 0.08);
    const tongActive = snapshot.tongStatus.includes('ENGAGED');
    this.tongGain.gain.setTargetAtTime(tongActive ? 0.13 + snapshot.tongTorque / 180000 : 0, now, 0.06);
    const alarmActive = snapshot.emergencyStopStatus === 'ENGAGED'
      || snapshot.tongFault
      || snapshot.wellControlStatus === 'ALERT DRILL';
    const chirp = Math.sin(performance.now() * 0.012) > 0.45 ? 0.16 : 0;
    this.alarmGain.gain.setTargetAtTime(alarmActive ? chirp : 0, now, 0.015);
  }
}
