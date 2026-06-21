export type EngineMode = 'idle' | 'race' | 'qualifying' | 'dyno' | 'diagnostic'

export type CameraView =
  | 'full'
  | 'intake'
  | 'crankshaft'
  | 'valvetrain'
  | 'exhaust'
  | 'dyno'
  | 'exploded'

export type OverlayKey =
  | 'airflow'
  | 'fuelFlow'
  | 'sparkTiming'
  | 'exhaustPulses'
  | 'oilPressure'
  | 'coolantTemperature'
  | 'thermalStress'
  | 'firingOrder'
  | 'componentLabels'

export type FaultKey =
  | 'overRev'
  | 'oilPressureDrop'
  | 'coolantLeak'
  | 'exhaustOverheat'
  | 'sensorFailure'
  | 'valveFloat'
  | 'bearingWear'

export type HealthStatus = 'NOMINAL' | 'CAUTION' | 'CRITICAL' | 'SHUTDOWN'
export type EnginePhase = 'OFFLINE' | 'CRANKING' | 'RUNNING' | 'LIMITER' | 'STALLED' | 'SHUTDOWN'

export interface EngineEvent {
  id: number
  timeMs: number
  severity: 'info' | 'warn' | 'critical'
  message: string
}

export interface TelemetryHistory {
  rpm: number[]
  coolant: number[]
  oilPressure: number[]
  egt: number[]
  horsepower: number[]
}

export interface FaultState {
  overRev: boolean
  oilPressureDrop: boolean
  coolantLeak: boolean
  exhaustOverheat: boolean
  sensorFailure: boolean
  valveFloat: boolean
  bearingWear: boolean
  misfireCylinder: number | null
}

export type OverlayState = Record<OverlayKey, boolean>

export interface EngineSnapshot {
  nowMs: number
  simulationPaused: boolean
  simulationSpeed: number
  running: boolean
  ignitionOn: boolean
  starterActive: boolean
  starterHeld: boolean
  rpm: number
  targetRpm: number
  throttle: number
  crankAngle: number
  cycleAngle: number
  mode: EngineMode
  phase: EnginePhase
  limiterActive: boolean
  selectedCamera: CameraView
  selectedCylinder: number
  currentFiringCylinder: number
  horsepower: number
  torque: number
  oilPressure: number
  oilTemperature: number
  coolantTemperature: number
  coolantLevel: number
  exhaustGasTemperature: number
  airflow: number
  fuelRate: number
  lambda: number
  cylinderBalance: number[]
  vibrationIndex: number
  engineHealth: number
  healthStatus: HealthStatus
  faults: FaultState
  overlays: OverlayState
  eventLog: EngineEvent[]
  history: TelemetryHistory
  muted: boolean
}

export interface ModeConfig {
  label: string
  idleRpm: number
  redline: number
  defaultTarget: number
  maxTarget: number
  response: number
}
