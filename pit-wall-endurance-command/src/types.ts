export type CarClass = 'HYPERCAR' | 'LMGT3'
export type TireCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'WET'
export type PitPhase = 'RUNNING' | 'REQUESTED' | 'ENTRY' | 'BOX' | 'SERVICE' | 'RELEASE' | 'EXIT'
export type CameraMode = 'pitwall' | 'trackside' | 'pitstop' | 'onboard' | 'free'

export interface CarState {
  id: string
  number: string
  team: string
  class: CarClass
  classPosition: number
  driver: string
  driverCode: string
  color: string
  accent: string
  position: number
  gapSeconds: number
  lap: number
  visualProgress: number
  lapElapsed: number
  lastLap: number
  bestLap: number
  sectors: [number, number, number]
  speedBase: number
  speed: number
  gear: number
  rpm: number
  throttle: number
  brake: number
  fuel: number
  energy: number
  tireCompound: TireCompound
  plannedCompound: TireCompound
  tireAgeLaps: number
  tireWear: number
  brakeTemp: number
  engineTemp: number
  pitPhase: PitPhase
  pitPhaseElapsed: number
  pitElapsed: number
  pitCount: number
  seed: number
  warnings: string[]
}

export interface RaceConditions {
  night: boolean
  rain: boolean
  yellow: boolean
  safetyCar: boolean
  pitWindow: boolean
  fastestLapUntil: number
}

export interface RadioMessage {
  id: number
  time: number
  source: 'ENGINEER' | 'DRIVER' | 'RACE CONTROL'
  carNumber?: string
  text: string
  tone: 'normal' | 'warning' | 'confirm' | 'control'
}
