import * as THREE from 'three'
import type { CarState, TireCompound } from './types'

export const TRACK_X_MIN = -46
export const TRACK_X_MAX = 46
export const TRACK_Z = -11.25
export const PIT_Z = -6.25
export const PIT_BOX_X = 0

export const PIT_DURATIONS = {
  ENTRY: 4.4,
  BOX: 1.7,
  SERVICE: 8.2,
  RELEASE: 1.5,
  EXIT: 4.5
} as const

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function smoothstep(t: number) {
  const n = clamp(t, 0, 1)
  return n * n * (3 - 2 * n)
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function formatLapTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds - minutes * 60
  return `${minutes}:${remainder.toFixed(3).padStart(6, '0')}`
}

export function formatSector(seconds: number) {
  return seconds.toFixed(3)
}

export function formatGap(seconds: number, position: number) {
  return position === 1 ? 'LEADER' : `+${seconds.toFixed(3)}`
}

export function formatRaceClock(elapsedSeconds: number) {
  const total = Math.max(0, 24 * 3600 - (14 * 3600 + 17 * 60 + 42 + elapsedSeconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = Math.floor(total % 60)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatRadioTime(elapsedSeconds: number) {
  const total = 14 * 3600 + 17 * 60 + 42 + elapsedSeconds
  const hours = Math.floor(total / 3600) % 24
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = Math.floor(total % 60)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function compoundColor(compound: TireCompound) {
  return {
    SOFT: '#ff334e',
    MEDIUM: '#ffd238',
    HARD: '#f0f3f6',
    WET: '#4a8dff'
  }[compound]
}

export function phaseLabel(phase: CarState['pitPhase']) {
  return phase === 'RUNNING' ? 'ON TRACK' : phase
}

export function carWorldPosition(car: CarState, target = new THREE.Vector3()) {
  const phase = car.pitPhase
  let x = lerp(TRACK_X_MIN, TRACK_X_MAX, car.visualProgress)
  let z = TRACK_Z

  if (phase === 'ENTRY') {
    const p = smoothstep(car.pitPhaseElapsed / PIT_DURATIONS.ENTRY)
    x = lerp(TRACK_X_MIN, -7.2, p)
    z = lerp(TRACK_Z, PIT_Z, smoothstep(clamp(p * 1.35, 0, 1)))
  } else if (phase === 'BOX') {
    const p = smoothstep(car.pitPhaseElapsed / PIT_DURATIONS.BOX)
    x = lerp(-7.2, PIT_BOX_X, p)
    z = PIT_Z
  } else if (phase === 'SERVICE') {
    x = PIT_BOX_X
    z = PIT_Z
  } else if (phase === 'RELEASE') {
    const p = smoothstep(car.pitPhaseElapsed / PIT_DURATIONS.RELEASE)
    x = lerp(PIT_BOX_X, 8.5, p)
    z = PIT_Z
  } else if (phase === 'EXIT') {
    const p = smoothstep(car.pitPhaseElapsed / PIT_DURATIONS.EXIT)
    x = lerp(8.5, TRACK_X_MAX, p)
    z = lerp(PIT_Z, TRACK_Z, smoothstep(clamp((p - 0.12) / 0.88, 0, 1)))
  }

  return target.set(x, 0.42, z)
}

export function phaseProgress(car: CarState) {
  const duration = PIT_DURATIONS[car.pitPhase as keyof typeof PIT_DURATIONS]
  return duration ? clamp(car.pitPhaseElapsed / duration, 0, 1) : 0
}

export function getWarnings(car: CarState, rain: boolean, pitWindow: boolean) {
  const warnings: string[] = []
  if (car.tireWear > 62) warnings.push('TIRE DEG')
  if (car.brakeTemp > 735) warnings.push('BRAKE HOT')
  if (car.energy < 27) warnings.push('LOW ENERGY')
  if (rain && car.tireCompound !== 'WET') warnings.push('DRY TIRE / WET')
  if (pitWindow && car.fuel < 45) warnings.push('PIT WINDOW OPEN')
  if (car.pitPhase !== 'RUNNING') warnings.push(phaseLabel(car.pitPhase))
  return warnings.slice(0, 3)
}
