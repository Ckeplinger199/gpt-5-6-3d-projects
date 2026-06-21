import {
  AMBIENT_TEMPERATURE,
  CAMERA_LABELS,
  FIRING_INTERVAL_DEG,
  FIRING_ORDER,
  MODE_CONFIG,
  QUALIFYING_REDLINE,
  RACE_POWER_HP,
  RACE_POWER_RPM,
} from './constants'
import type {
  CameraView,
  EngineEvent,
  EngineMode,
  EnginePhase,
  EngineSnapshot,
  FaultKey,
  FaultState,
  HealthStatus,
  OverlayKey,
  OverlayState,
  TelemetryHistory,
} from './types'
import { clamp, expApproach, mod, roundTo } from '../utils/math'

const initialOverlays = (): OverlayState => ({
  airflow: true,
  fuelFlow: false,
  sparkTiming: true,
  exhaustPulses: true,
  oilPressure: false,
  coolantTemperature: false,
  thermalStress: false,
  firingOrder: false,
  componentLabels: false,
})

const initialFaults = (): FaultState => ({
  overRev: false,
  oilPressureDrop: false,
  coolantLeak: false,
  exhaustOverheat: false,
  sensorFailure: false,
  valveFloat: false,
  bearingWear: false,
  misfireCylinder: null,
})

const initialHistory = (): TelemetryHistory => ({
  rpm: Array(72).fill(0),
  coolant: Array(72).fill(AMBIENT_TEMPERATURE),
  oilPressure: Array(72).fill(0),
  egt: Array(72).fill(AMBIENT_TEMPERATURE),
  horsepower: Array(72).fill(0),
})

interface MutableEngineState extends EngineSnapshot {
  autoStarterUntil: number
  overRevBoostUntil: number
  stallTimer: number
  lastHistorySampleMs: number
  limiterWasActive: boolean
  oilWarnWasActive: boolean
  coolantWarnWasActive: boolean
  healthWarnWasActive: boolean
  valveFloatWasActive: boolean
  emergencyLatched: boolean
  shutdownReason: string | null
}

const createInitialState = (
  preferences: Partial<Pick<EngineSnapshot, 'selectedCamera' | 'overlays' | 'muted'>> = {},
): MutableEngineState => {
  const mode: EngineMode = 'race'
  return {
    nowMs: 0,
    simulationPaused: false,
    simulationSpeed: 1,
    running: false,
    ignitionOn: false,
    starterActive: false,
    starterHeld: false,
    rpm: 0,
    targetRpm: MODE_CONFIG[mode].defaultTarget,
    throttle: 0.14,
    crankAngle: 0,
    cycleAngle: 0,
    mode,
    phase: 'OFFLINE',
    limiterActive: false,
    selectedCamera: preferences.selectedCamera ?? 'full',
    selectedCylinder: 1,
    currentFiringCylinder: 1,
    horsepower: 0,
    torque: 0,
    oilPressure: 0,
    oilTemperature: AMBIENT_TEMPERATURE,
    coolantTemperature: AMBIENT_TEMPERATURE,
    coolantLevel: 1,
    exhaustGasTemperature: AMBIENT_TEMPERATURE,
    airflow: 0,
    fuelRate: 0,
    lambda: 1,
    cylinderBalance: Array(10).fill(100),
    vibrationIndex: 0,
    engineHealth: 100,
    healthStatus: 'NOMINAL',
    faults: initialFaults(),
    overlays: preferences.overlays ? { ...preferences.overlays } : initialOverlays(),
    eventLog: [],
    history: initialHistory(),
    muted: preferences.muted ?? false,
    autoStarterUntil: 0,
    overRevBoostUntil: 0,
    stallTimer: 0,
    lastHistorySampleMs: 0,
    limiterWasActive: false,
    oilWarnWasActive: false,
    coolantWarnWasActive: false,
    healthWarnWasActive: false,
    valveFloatWasActive: false,
    emergencyLatched: false,
    shutdownReason: null,
  }
}

const cloneHistory = (history: TelemetryHistory): TelemetryHistory => ({
  rpm: [...history.rpm],
  coolant: [...history.coolant],
  oilPressure: [...history.oilPressure],
  egt: [...history.egt],
  horsepower: [...history.horsepower],
})

export class EngineSimulation {
  private listeners = new Set<() => void>()
  private eventCounter = 0
  private lastPublishMs = -Infinity
  private state: MutableEngineState
  private snapshot: EngineSnapshot

  constructor() {
    this.state = createInitialState()
    this.addEvent('info', 'Simulation online — Tipo 053 baseline loaded')
    this.addEvent('info', 'Ignition OFF · external starter ready')
    this.snapshot = this.createSnapshot()
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = (): EngineSnapshot => this.snapshot

  getLiveState = (): EngineSnapshot => this.state

  private createSnapshot(): EngineSnapshot {
    return {
      ...this.state,
      faults: { ...this.state.faults },
      overlays: { ...this.state.overlays },
      cylinderBalance: [...this.state.cylinderBalance],
      eventLog: [...this.state.eventLog],
      history: cloneHistory(this.state.history),
    }
  }

  private publish(force = false): void {
    if (!force && this.state.nowMs - this.lastPublishMs < 50) return
    this.lastPublishMs = this.state.nowMs
    this.snapshot = this.createSnapshot()
    this.listeners.forEach((listener) => listener())
  }

  private addEvent(severity: EngineEvent['severity'], message: string): void {
    this.state.eventLog = [
      {
        id: ++this.eventCounter,
        timeMs: this.state.nowMs,
        severity,
        message,
      },
      ...this.state.eventLog,
    ].slice(0, 48)
  }

  private setPhase(phase: EnginePhase): void {
    this.state.phase = phase
  }

  private getHealthStatus(): HealthStatus {
    if (this.state.emergencyLatched || this.state.phase === 'SHUTDOWN') return 'SHUTDOWN'
    if (this.state.engineHealth < 45 || this.state.coolantTemperature > 128 || this.state.oilPressure < 1.1 && this.state.rpm > 6000) {
      return 'CRITICAL'
    }
    if (this.state.engineHealth < 78 || this.state.coolantTemperature > 112 || this.state.faults.misfireCylinder !== null) {
      return 'CAUTION'
    }
    return 'NOMINAL'
  }

  requestStart = (): void => {
    if (this.state.running || this.state.ignitionOn) {
      this.requestShutdown('Operator stop')
      return
    }
    this.state.emergencyLatched = false
    this.state.shutdownReason = null
    this.state.simulationPaused = false
    this.state.ignitionOn = true
    this.state.autoStarterUntil = this.state.nowMs + 1650
    this.setPhase('CRANKING')
    this.addEvent('info', 'Ignition armed — starter sequence engaged')
    this.publish(true)
  }

  requestShutdown = (reason = 'Operator stop'): void => {
    const wasActive = this.state.running || this.state.rpm > 200
    this.state.ignitionOn = false
    this.state.running = false
    this.state.autoStarterUntil = 0
    this.state.starterHeld = false
    this.state.starterActive = false
    this.state.shutdownReason = reason
    this.setPhase('SHUTDOWN')
    this.state.healthStatus = this.getHealthStatus()
    if (wasActive) this.addEvent(reason === 'Emergency shutdown' ? 'critical' : 'info', `${reason} — fuel and ignition cut`)
    this.publish(true)
  }

  emergencyShutdown = (): void => {
    this.state.emergencyLatched = true
    this.requestShutdown('Emergency shutdown')
  }

  setStarterHeld = (held: boolean): void => {
    this.state.starterHeld = held
    this.state.starterActive = held || this.state.nowMs < this.state.autoStarterUntil
    if (held && !this.state.ignitionOn) {
      this.addEvent('info', 'Starter motor held with ignition OFF')
    }
    this.publish(true)
  }

  setThrottle = (value: number): void => {
    this.state.throttle = clamp(value, 0, 1)
    this.publish(true)
  }

  setTargetRpm = (value: number): void => {
    const config = MODE_CONFIG[this.state.mode]
    this.state.targetRpm = clamp(value, 2500, config.maxTarget)
    this.publish(true)
  }

  setMode = (mode: EngineMode): void => {
    if (this.state.mode === mode) return
    this.state.mode = mode
    this.state.targetRpm = MODE_CONFIG[mode].defaultTarget
    this.addEvent('info', `${MODE_CONFIG[mode].label} selected`)
    this.publish(true)
  }

  setCamera = (camera: CameraView): void => {
    this.state.selectedCamera = camera
    this.addEvent('info', `Camera preset: ${CAMERA_LABELS[camera]}`)
    this.publish(true)
  }

  setSelectedCylinder = (cylinder: number): void => {
    this.state.selectedCylinder = clamp(Math.round(cylinder), 1, 10)
    this.publish(true)
  }

  toggleOverlay = (overlay: OverlayKey): void => {
    this.state.overlays[overlay] = !this.state.overlays[overlay]
    this.publish(true)
  }

  setMuted = (muted: boolean): void => {
    this.state.muted = muted
    this.publish(true)
  }

  toggleMuted = (): void => this.setMuted(!this.state.muted)

  setSimulationPaused = (paused: boolean): void => {
    if (this.state.simulationPaused === paused) return
    this.state.simulationPaused = paused
    this.addEvent('info', paused ? 'Simulation paused for inspection' : 'Simulation resumed')
    this.publish(true)
  }

  toggleSimulationPaused = (): void => this.setSimulationPaused(!this.state.simulationPaused)

  setSimulationSpeed = (speed: number): void => {
    const allowed = [0.5, 1, 2]
    const next = allowed.reduce((nearest, candidate) =>
      Math.abs(candidate - speed) < Math.abs(nearest - speed) ? candidate : nearest,
    )
    if (this.state.simulationSpeed === next) return
    this.state.simulationSpeed = next
    this.addEvent('info', `Simulation rate set to ${next.toFixed(next < 1 ? 1 : 0)}×`)
    this.publish(true)
  }

  resetSimulation = (): void => {
    const preferences = {
      selectedCamera: this.state.selectedCamera,
      overlays: this.state.overlays,
      muted: this.state.muted,
    }
    this.eventCounter = 0
    this.lastPublishMs = -Infinity
    this.state = createInitialState(preferences)
    this.addEvent('info', 'Lab reset — power unit returned to cold baseline')
    this.addEvent('info', 'Ignition OFF · external starter ready')
    this.publish(true)
  }

  setFault = (fault: FaultKey, active: boolean): void => {
    this.state.faults[fault] = active
    if (fault === 'overRev' && active) {
      this.state.overRevBoostUntil = this.state.nowMs + 2200
      this.state.throttle = Math.max(this.state.throttle, 0.94)
    }
    const label = fault
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (char) => char.toUpperCase())
    this.addEvent(active ? 'warn' : 'info', `${label} ${active ? 'injected' : 'cleared'}`)
    this.publish(true)
  }

  toggleFault = (fault: FaultKey): void => this.setFault(fault, !this.state.faults[fault])

  setMisfireCylinder = (cylinder: number | null): void => {
    this.state.faults.misfireCylinder = cylinder === null ? null : clamp(Math.round(cylinder), 1, 10)
    this.addEvent(
      cylinder === null ? 'info' : 'warn',
      cylinder === null ? 'Cylinder misfire cleared' : `Cylinder ${this.state.faults.misfireCylinder} misfire injected`,
    )
    this.publish(true)
  }

  resetFaults = (): void => {
    this.state.faults = initialFaults()
    this.state.coolantLevel = 1
    this.state.overRevBoostUntil = 0
    this.state.emergencyLatched = false
    this.state.shutdownReason = null
    this.addEvent('info', 'Fault matrix reset')
    this.publish(true)
  }

  private calculateDesiredRpm(): number {
    const config = MODE_CONFIG[this.state.mode]
    const throttle = this.state.throttle
    const maxByTarget = Math.min(this.state.targetRpm, config.maxTarget)

    if (this.state.mode === 'idle') {
      return Math.min(maxByTarget, config.idleRpm + throttle * 2300)
    }
    if (this.state.mode === 'dyno') {
      const dynoBlend = 0.3 + throttle * 0.7
      return config.idleRpm + (maxByTarget - config.idleRpm) * dynoBlend
    }
    if (throttle < 0.025) return 1900
    const mapped = config.idleRpm + (config.maxTarget - config.idleRpm) * Math.pow(throttle, 0.72)
    return Math.min(maxByTarget, mapped)
  }

  private updateFiringState(): void {
    const cycle = this.state.cycleAngle
    let bestIndex = 0
    let bestDistance = Infinity
    for (let i = 0; i < FIRING_ORDER.length; i += 1) {
      const offset = i * FIRING_INTERVAL_DEG
      const distance = mod(cycle - offset, 720)
      if (distance < bestDistance) {
        bestDistance = distance
        bestIndex = i
      }
    }
    this.state.currentFiringCylinder = FIRING_ORDER[bestIndex]
  }

  private updateTelemetry(dt: number): void {
    const config = MODE_CONFIG[this.state.mode]
    const normalizedRpm = clamp(this.state.rpm / RACE_POWER_RPM, 0, 1.08)
    const load = this.state.running ? clamp(this.state.throttle * (0.28 + normalizedRpm * 0.72), 0, 1.08) : 0
    const misfireLoss = this.state.faults.misfireCylinder ? 0.9 : 1
    const oilFault = this.state.faults.oilPressureDrop ? 0.2 : 1
    const oilViscosity = clamp(1.18 - Math.max(0, this.state.oilTemperature - 90) * 0.003, 0.72, 1.18)
    const oilTarget = this.state.rpm > 50 ? (0.55 + this.state.rpm / 2550) * oilViscosity * oilFault : 0
    this.state.oilPressure = expApproach(this.state.oilPressure, clamp(oilTarget, 0, 8.6), 5.5, dt)

    const egtTarget = this.state.running
      ? 430 + load * 620 + (this.state.faults.exhaustOverheat ? 190 : 0) + (this.state.limiterActive ? -55 : 0)
      : AMBIENT_TEMPERATURE
    this.state.exhaustGasTemperature = expApproach(this.state.exhaustGasTemperature, egtTarget, this.state.running ? 1.7 : 0.12, dt)

    const coolantLeakPenalty = this.state.faults.coolantLeak ? 43 + (1 - this.state.coolantLevel) * 28 : 0
    const coolantTarget = this.state.running ? 86 + load * 18 + coolantLeakPenalty : AMBIENT_TEMPERATURE
    const oilTempTarget = this.state.running
      ? 92 + load * 28 + (this.state.faults.bearingWear ? 18 : 0) + (this.state.oilPressure < 2 ? 12 : 0)
      : AMBIENT_TEMPERATURE
    this.state.coolantTemperature = expApproach(
      this.state.coolantTemperature,
      coolantTarget,
      this.state.running ? 0.055 : 0.018,
      dt,
    )
    this.state.oilTemperature = expApproach(this.state.oilTemperature, oilTempTarget, this.state.running ? 0.045 : 0.014, dt)

    if (this.state.faults.coolantLeak && this.state.running) {
      this.state.coolantLevel = clamp(this.state.coolantLevel - dt * (0.0022 + load * 0.003), 0, 1)
    }

    const mixtureEnrichment = this.state.mode === 'qualifying' ? 0.025 : 0
    this.state.lambda = clamp(1.01 - this.state.throttle * 0.13 - mixtureEnrichment, 0.82, 1.04)
    const volumetricFlow = normalizedRpm * (0.22 + this.state.throttle * 0.78)
    this.state.airflow = this.state.running ? volumetricFlow * 735 : this.state.starterActive ? 18 : 0
    this.state.fuelRate = this.state.running ? (this.state.airflow / (14.7 * this.state.lambda)) * 3.6 : 0

    const powerCurve = Math.pow(clamp(this.state.rpm / RACE_POWER_RPM, 0, 1.04), 1.32)
    const mapPower = this.state.mode === 'qualifying' ? 1.025 : this.state.mode === 'diagnostic' ? 0.88 : 1
    let horsepower = RACE_POWER_HP * powerCurve * this.state.throttle * mapPower * misfireLoss
    if (this.state.limiterActive) horsepower *= 0.58
    if (!this.state.running) horsepower = 0
    this.state.horsepower = clamp(horsepower, 0, 910)
    this.state.torque = this.state.rpm > 200 ? (this.state.horsepower * 7127) / this.state.rpm : 0

    this.state.cylinderBalance = Array.from({ length: 10 }, (_, index) => {
      const cylinder = index + 1
      const harmonic = Math.sin(this.state.nowMs * 0.002 + cylinder * 1.73) * 0.9
      if (this.state.faults.misfireCylinder === cylinder) return 38 + harmonic * 3
      const wearPenalty = this.state.faults.bearingWear ? (cylinder % 3) * 1.6 : 0
      return clamp(98.6 + harmonic - wearPenalty, 88, 100)
    })

    const imbalance = this.state.faults.misfireCylinder ? 27 : 0
    const bearing = this.state.faults.bearingWear ? 14 : 0
    const valveFloatActive = (this.state.faults.valveFloat || this.state.rpm > 18700) && this.state.running
    const valve = valveFloatActive ? 9 : 0
    if (valveFloatActive && !this.state.valveFloatWasActive) {
      this.addEvent('warn', 'Valve float risk — pneumatic spring control margin exceeded')
    }
    this.state.valveFloatWasActive = valveFloatActive
    this.state.vibrationIndex = clamp(2 + normalizedRpm * 8 + imbalance + bearing + valve, 0, 100)

    let damageRate = 0
    if (this.state.rpm > QUALIFYING_REDLINE) damageRate += (this.state.rpm - QUALIFYING_REDLINE) * 0.00018
    if (this.state.coolantTemperature > 118) damageRate += (this.state.coolantTemperature - 118) * 0.012
    if (this.state.oilPressure < 1.6 && this.state.rpm > 7000) damageRate += 0.42
    if (this.state.faults.bearingWear && this.state.running) damageRate += 0.08 + normalizedRpm * 0.14
    if (this.state.faults.valveFloat && this.state.rpm > 14500) damageRate += 0.09
    if (damageRate > 0) this.state.engineHealth = clamp(this.state.engineHealth - damageRate * dt, 0, 100)
    this.state.healthStatus = this.getHealthStatus()

    if (this.state.healthStatus === 'CRITICAL' && !this.state.healthWarnWasActive) {
      this.addEvent('critical', 'Engine health entered CRITICAL range')
      this.state.healthWarnWasActive = true
    } else if (this.state.healthStatus !== 'CRITICAL') {
      this.state.healthWarnWasActive = false
    }

    const oilWarn = this.state.running && this.state.rpm > 5000 && this.state.oilPressure < 2
    if (oilWarn && !this.state.oilWarnWasActive) this.addEvent('critical', 'Oil pressure below safe high-speed threshold')
    this.state.oilWarnWasActive = oilWarn

    const coolantWarn = this.state.coolantTemperature > 112
    if (coolantWarn && !this.state.coolantWarnWasActive) this.addEvent('warn', 'Coolant temperature exceeds 112°C')
    this.state.coolantWarnWasActive = coolantWarn

    if (this.state.nowMs - this.state.lastHistorySampleMs >= 180) {
      this.state.lastHistorySampleMs = this.state.nowMs
      const push = (array: number[], value: number): number[] => [...array.slice(1), value]
      this.state.history.rpm = push(this.state.history.rpm, this.state.rpm)
      this.state.history.coolant = push(this.state.history.coolant, this.state.coolantTemperature)
      this.state.history.oilPressure = push(this.state.history.oilPressure, this.state.oilPressure)
      this.state.history.egt = push(this.state.history.egt, this.state.exhaustGasTemperature)
      this.state.history.horsepower = push(this.state.history.horsepower, this.state.horsepower)
    }

    void config
  }

  private step(dt: number): void {
    this.state.nowMs += dt * 1000
    if (this.state.faults.overRev && this.state.overRevBoostUntil > 0 && this.state.nowMs >= this.state.overRevBoostUntil) {
      this.state.faults.overRev = false
      this.state.overRevBoostUntil = 0
      this.addEvent('info', 'Over-rev transient ended — rev limiter restored')
    }
    const config = MODE_CONFIG[this.state.mode]
    this.state.starterActive = this.state.starterHeld || this.state.nowMs < this.state.autoStarterUntil

    if (this.state.starterActive && !this.state.running) {
      const starterTarget = this.state.ignitionOn ? 4300 : 3250
      this.state.rpm = expApproach(this.state.rpm, starterTarget, 3.7, dt)
      this.setPhase('CRANKING')
      if (this.state.ignitionOn && this.state.rpm > 2850) {
        this.state.running = true
        this.state.autoStarterUntil = this.state.nowMs
        this.state.starterActive = this.state.starterHeld
        this.state.stallTimer = 0
        this.setPhase('RUNNING')
        this.addEvent('info', 'V10 fired — stable combustion detected')
      }
    }

    if (this.state.running && this.state.ignitionOn) {
      let desiredRpm = this.calculateDesiredRpm()
      let redline = config.redline
      if (this.state.faults.overRev && this.state.nowMs < this.state.overRevBoostUntil) {
        desiredRpm = 19850
        redline = 19850
      }

      const limiterThreshold = config.redline - 110
      this.state.limiterActive = !this.state.faults.overRev && this.state.rpm >= limiterThreshold
      const limiterGate = this.state.limiterActive && Math.sin(this.state.nowMs * 0.064) > -0.05
      if (limiterGate) desiredRpm = Math.min(desiredRpm, config.redline - 520)
      if (this.state.faults.misfireCylinder) desiredRpm -= 250 + Math.sin(this.state.nowMs * 0.021) * 160
      if (this.state.faults.bearingWear) desiredRpm -= 120

      const response = desiredRpm > this.state.rpm ? config.response : 1.75 + (1 - this.state.throttle) * 1.1
      this.state.rpm = expApproach(this.state.rpm, Math.max(0, desiredRpm), response, dt)
      this.state.rpm += Math.sin(this.state.nowMs * 0.031) * (this.state.faults.misfireCylinder ? 18 : 1.3)
      this.state.rpm = clamp(this.state.rpm, 0, redline + 180)

      if (this.state.limiterActive && !this.state.limiterWasActive) {
        this.addEvent('warn', `Rev limiter active at ${Math.round(this.state.rpm).toLocaleString()} rpm`)
      }
      this.state.limiterWasActive = this.state.limiterActive
      this.setPhase(this.state.limiterActive ? 'LIMITER' : 'RUNNING')

      const stallRisk = this.state.rpm < 2550 && this.state.throttle < 0.06 && this.state.mode !== 'idle'
      this.state.stallTimer = stallRisk ? this.state.stallTimer + dt : Math.max(0, this.state.stallTimer - dt * 2)
      if (this.state.stallTimer > 0.55 || this.state.engineHealth <= 0) {
        this.state.running = false
        this.state.ignitionOn = false
        this.state.limiterActive = false
        this.setPhase('STALLED')
        this.addEvent('critical', this.state.engineHealth <= 0 ? 'Mechanical seizure — engine stopped' : 'Engine stalled below combustion threshold')
      }
    } else if (!this.state.starterActive) {
      this.state.limiterActive = false
      this.state.rpm = expApproach(this.state.rpm, 0, this.state.rpm > 4000 ? 0.85 : 1.4, dt)
      if (this.state.rpm < 18) {
        this.state.rpm = 0
        if (this.state.phase === 'SHUTDOWN' && !this.state.emergencyLatched) this.setPhase('OFFLINE')
      }
    }

    const revolutionsPerSecond = this.state.rpm / 60
    this.state.crankAngle = mod(this.state.crankAngle + revolutionsPerSecond * Math.PI * 2 * dt, Math.PI * 2)
    this.state.cycleAngle = mod(this.state.cycleAngle + revolutionsPerSecond * 360 * dt, 720)
    this.updateFiringState()
    this.updateTelemetry(dt)
  }

  advance = (milliseconds: number): void => {
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) return
    let remaining = clamp(milliseconds, 0, 120000) / 1000
    while (remaining > 0) {
      const step = Math.min(remaining, 1 / 90)
      this.step(step)
      remaining -= step
    }
    this.publish(true)
  }

  tick = (seconds: number): void => {
    if (this.state.simulationPaused) return
    const dt = clamp(seconds, 0, 0.05)
    if (dt <= 0) return
    this.step(dt * this.state.simulationSpeed)
    this.publish(false)
  }

  renderEngineToText = (): string => {
    const activeFaults = Object.entries(this.state.faults)
      .filter(([, value]) => value !== false && value !== null)
      .map(([key, value]) => (key === 'misfireCylinder' ? `misfireCylinder:${value}` : key))

    return JSON.stringify({
      engineRunningState: this.state.running,
      engineRunning: this.state.running,
      ignitionOn: this.state.ignitionOn,
      starterActive: this.state.starterActive,
      phase: this.state.phase,
      rpm: Math.round(this.state.rpm),
      targetRpm: Math.round(this.state.targetRpm),
      throttle: roundTo(this.state.throttle, 3),
      throttlePercent: roundTo(this.state.throttle * 100, 1),
      mode: this.state.mode,
      power: {
        horsepower: roundTo(this.state.horsepower, 1),
        torqueNm: roundTo(this.state.torque, 1),
      },
      mechanical: {
        crankAngleRad: roundTo(this.state.crankAngle, 5),
        cycleAngleDeg: roundTo(this.state.cycleAngle, 3),
      },
      temperatures: {
        oil: roundTo(this.state.oilTemperature, 1),
        coolant: roundTo(this.state.coolantTemperature, 1),
        exhaust: roundTo(this.state.exhaustGasTemperature, 1),
        exhaustGas: roundTo(this.state.exhaustGasTemperature, 1),
      },
      oilPressure: roundTo(this.state.oilPressure, 2),
      activeFaults,
      misfireCylinder: this.state.faults.misfireCylinder,
      limiterActive: this.state.limiterActive,
      selectedCamera: this.state.selectedCamera,
      selectedCylinder: this.state.selectedCylinder,
      currentFiringCylinder: this.state.currentFiringCylinder,
      engineHealth: roundTo(this.state.engineHealth, 1),
      healthStatus: this.state.healthStatus,
      overlays: { ...this.state.overlays },
      simulationPaused: this.state.simulationPaused,
      simulationSpeed: this.state.simulationSpeed,
      simulation: {
        paused: this.state.simulationPaused,
        speed: this.state.simulationSpeed,
      },
    })
  }
}

export const engineSimulation = new EngineSimulation()
