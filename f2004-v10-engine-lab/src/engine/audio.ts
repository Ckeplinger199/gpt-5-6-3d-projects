import type { EngineSnapshot } from './types'
import { clamp } from '../utils/math'

class V10AudioEngine {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private engineGain: GainNode | null = null
  private starterGain: GainNode | null = null
  private noiseGain: GainNode | null = null
  private barkGain: GainNode | null = null
  private engineFilter: BiquadFilterNode | null = null
  private exhaustFundamental: OscillatorNode | null = null
  private exhaustHarmonic: OscillatorNode | null = null
  private mechanical: OscillatorNode | null = null
  private starter: OscillatorNode | null = null
  private starterHarmonic: OscillatorNode | null = null
  private noise: AudioBufferSourceNode | null = null
  private lastThrottle = 0
  private initialized = false
  private unavailable = false

  async ensureStarted(): Promise<void> {
    if (this.unavailable) return
    try {
      if (!this.context) this.initialize()
      if (this.context?.state === 'suspended') await this.context.resume()
    } catch {
      this.unavailable = true
      this.initialized = false
      this.context = null
    }
  }

  private initialize(): void {
    const AudioContextCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextCtor) return

    const context = new AudioContextCtor()
    const master = context.createGain()
    const compressor = context.createDynamicsCompressor()
    const engineGain = context.createGain()
    const starterGain = context.createGain()
    const noiseGain = context.createGain()
    const barkGain = context.createGain()
    const engineFilter = context.createBiquadFilter()
    const highShelf = context.createBiquadFilter()

    compressor.threshold.value = -16
    compressor.knee.value = 18
    compressor.ratio.value = 5
    compressor.attack.value = 0.006
    compressor.release.value = 0.12

    engineFilter.type = 'lowpass'
    engineFilter.frequency.value = 2800
    engineFilter.Q.value = 0.8
    highShelf.type = 'highshelf'
    highShelf.frequency.value = 1100
    highShelf.gain.value = 3

    master.gain.value = 0.55
    engineGain.gain.value = 0
    starterGain.gain.value = 0
    noiseGain.gain.value = 0
    barkGain.gain.value = 0

    engineGain.connect(engineFilter)
    engineFilter.connect(highShelf)
    highShelf.connect(compressor)
    starterGain.connect(compressor)
    noiseGain.connect(compressor)
    barkGain.connect(compressor)
    compressor.connect(master)
    master.connect(context.destination)

    const fundamental = context.createOscillator()
    fundamental.type = 'sawtooth'
    fundamental.frequency.value = 90
    fundamental.connect(engineGain)
    fundamental.start()

    const harmonic = context.createOscillator()
    harmonic.type = 'square'
    harmonic.frequency.value = 180
    const harmonicGain = context.createGain()
    harmonicGain.gain.value = 0.18
    harmonic.connect(harmonicGain)
    harmonicGain.connect(engineGain)
    harmonic.start()

    const mechanical = context.createOscillator()
    mechanical.type = 'triangle'
    mechanical.frequency.value = 45
    const mechanicalGain = context.createGain()
    mechanicalGain.gain.value = 0.22
    mechanical.connect(mechanicalGain)
    mechanicalGain.connect(engineGain)
    mechanical.start()

    const starter = context.createOscillator()
    starter.type = 'sawtooth'
    starter.frequency.value = 185
    starter.connect(starterGain)
    starter.start()

    const starterHarmonic = context.createOscillator()
    starterHarmonic.type = 'triangle'
    starterHarmonic.frequency.value = 370
    const starterHarmonicGain = context.createGain()
    starterHarmonicGain.gain.value = 0.35
    starterHarmonic.connect(starterHarmonicGain)
    starterHarmonicGain.connect(starterGain)
    starterHarmonic.start()

    const noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1
    }
    const noise = context.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true
    const noiseFilter = context.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.value = 2100
    noiseFilter.Q.value = 0.65
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noise.start()

    this.context = context
    this.master = master
    this.engineGain = engineGain
    this.starterGain = starterGain
    this.noiseGain = noiseGain
    this.barkGain = barkGain
    this.engineFilter = engineFilter
    this.exhaustFundamental = fundamental
    this.exhaustHarmonic = harmonic
    this.mechanical = mechanical
    this.starter = starter
    this.starterHarmonic = starterHarmonic
    this.noise = noise
    this.initialized = true
  }

  private triggerBark(intensity: number): void {
    if (!this.context || !this.barkGain) return
    const now = this.context.currentTime
    const oscillator = this.context.createOscillator()
    const filter = this.context.createBiquadFilter()
    const localGain = this.context.createGain()
    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(120 + intensity * 95, now)
    oscillator.frequency.exponentialRampToValueAtTime(68, now + 0.13)
    filter.type = 'bandpass'
    filter.frequency.value = 780
    filter.Q.value = 0.75
    localGain.gain.setValueAtTime(0.0001, now)
    localGain.gain.exponentialRampToValueAtTime(0.12 * intensity, now + 0.012)
    localGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
    oscillator.connect(filter)
    filter.connect(localGain)
    localGain.connect(this.barkGain)
    oscillator.start(now)
    oscillator.stop(now + 0.17)
  }

  update(state: EngineSnapshot): void {
    if (!this.initialized || !this.context || !this.master || !this.engineGain || !this.starterGain || !this.noiseGain) return
    const now = this.context.currentTime
    const rpm = Math.max(0, state.rpm)
    const playbackRate = state.simulationPaused ? 0 : state.simulationSpeed
    const firingFrequency = Math.max(28, (rpm / 60) * 5 * Math.max(playbackRate, 0.5))
    const throttleDelta = state.throttle - this.lastThrottle

    if (throttleDelta > 0.16 && state.running) this.triggerBark(clamp(throttleDelta * 3, 0.4, 1))
    this.lastThrottle = state.throttle

    const misfireMod = state.faults.misfireCylinder
      ? 0.72 + Math.max(0, Math.sin(state.nowMs * 0.021)) * 0.2
      : 1
    const limiterGate = state.limiterActive ? (Math.sin(state.nowMs * 0.07) > -0.08 ? 0.18 : 1) : 1
    const runGain = !state.simulationPaused && (state.running || rpm > 500)
      ? clamp(0.035 + (rpm / 19000) * 0.13 + state.throttle * 0.1, 0, 0.28) * misfireMod * limiterGate
      : 0

    this.exhaustFundamental?.frequency.setTargetAtTime(firingFrequency * 0.5, now, 0.018)
    this.exhaustHarmonic?.frequency.setTargetAtTime(firingFrequency, now, 0.015)
    this.mechanical?.frequency.setTargetAtTime(Math.max(28, rpm / 60), now, 0.02)
    this.engineFilter?.frequency.setTargetAtTime(900 + rpm * 0.15 + state.throttle * 850, now, 0.03)
    this.engineGain.gain.setTargetAtTime(runGain, now, 0.025)

    const starterWhine = state.starterActive && !state.simulationPaused ? 0.09 : 0
    this.starter?.frequency.setTargetAtTime(150 + rpm * 0.035, now, 0.025)
    this.starterHarmonic?.frequency.setTargetAtTime(310 + rpm * 0.065, now, 0.025)
    this.starterGain.gain.setTargetAtTime(starterWhine, now, 0.018)

    const noiseLevel = state.running && !state.simulationPaused ? 0.014 + state.throttle * 0.022 + rpm / 19000 * 0.015 : 0
    this.noiseGain.gain.setTargetAtTime(noiseLevel * limiterGate, now, 0.04)
    this.master.gain.setTargetAtTime(state.muted ? 0 : 0.58, now, 0.025)
  }
}

export const v10Audio = new V10AudioEngine()
