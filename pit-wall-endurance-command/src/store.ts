import { create } from 'zustand'
import { INITIAL_CARS, INITIAL_RADIO } from './data'
import type { CameraMode, CarState, RaceConditions, RadioMessage, TireCompound } from './types'
import { clamp, getWarnings, lerp, PIT_DURATIONS } from './utils'

interface SimulationState {
  cars: CarState[]
  selectedCarId: string
  elapsed: number
  conditions: RaceConditions
  cameraMode: CameraMode
  focusOnCar: boolean
  activePitCarId: string | null
  radio: RadioMessage[]
  audioEnabled: boolean
  nextAutoRadioAt: number
  tick: (dt: number) => void
  selectCar: (id: string) => void
  setCameraMode: (mode: CameraMode) => void
  focusSelectedCar: () => void
  toggleCondition: (key: 'night' | 'rain' | 'yellow' | 'safetyCar' | 'pitWindow') => void
  triggerFastestLap: () => void
  callPit: () => void
  setPlannedCompound: (compound: TireCompound) => void
  toggleAudio: () => void
}

let radioId = 100
const LOOP_LENGTH_METERS = 790

function makeRadio(
  time: number,
  source: RadioMessage['source'],
  text: string,
  tone: RadioMessage['tone'],
  carNumber?: string
): RadioMessage {
  radioId += 1
  return { id: radioId, time, source, text, tone, carNumber }
}

function pitTransitionMessage(car: CarState, nextPhase: CarState['pitPhase'], elapsed: number): RadioMessage | null {
  if (nextPhase === 'ENTRY') return makeRadio(elapsed, 'ENGINEER', 'Box, box. Pit limiter line. Watch the GT traffic.', 'confirm', car.number)
  if (nextPhase === 'BOX') return makeRadio(elapsed, 'ENGINEER', 'Three… two… one… stop on the marks.', 'confirm', car.number)
  if (nextPhase === 'SERVICE') return makeRadio(elapsed, 'DRIVER', 'Neutral. Holding the brake.', 'normal', car.number)
  if (nextPhase === 'RELEASE') return makeRadio(elapsed, 'ENGINEER', 'Go, go, go. Release is clear.', 'confirm', car.number)
  if (nextPhase === 'EXIT') return makeRadio(elapsed, 'ENGINEER', 'Pit exit clear. Build tire temperature.', 'normal', car.number)
  if (nextPhase === 'RUNNING') return makeRadio(elapsed, 'DRIVER', 'Back on track. Balance feels good.', 'normal', car.number)
  return null
}

function updatedTelemetry(car: CarState, elapsed: number, conditions: RaceConditions, dt: number) {
  const phaseWave = elapsed * 0.72 + car.seed * 19
  const safetyFactor = conditions.safetyCar ? 0.36 : conditions.yellow ? 0.62 : 1
  const weatherFactor = conditions.rain ? 0.82 : 1
  const tireFactor = 1 - Math.max(0, car.tireWear - 45) * 0.0018
  const targetSpeed = car.speedBase * safetyFactor * weatherFactor * tireFactor * (0.965 + Math.sin(phaseWave) * 0.028)
  const speedBlend = 1 - Math.exp(-dt * 2.4)
  const speed = lerp(car.speed, targetSpeed, speedBlend)
  const brakePulse = Math.max(0, Math.sin(phaseWave * 0.82 + 1.9))
  const brake = brakePulse > 0.84 ? clamp((brakePulse - 0.84) * 520, 0, 100) : 0
  const throttle = clamp(101 - brake * 1.25 - Math.max(0, Math.sin(phaseWave * 0.47)) * 9, 0, 100)
  const gear = speed < 42 ? 2 : speed < 92 ? 3 : speed < 145 ? 4 : speed < 205 ? 5 : speed < 270 ? 6 : 7
  const rpm = clamp(4700 + (speed % 62) * 73 + throttle * 8, 4300, car.class === 'HYPERCAR' ? 9350 : 8250)
  const brakeTempTarget = 520 + brake * 3.2 + speed * 0.33 + (conditions.rain ? -42 : 0)
  const engineTarget = 91 + throttle * 0.105 + (conditions.rain ? -2 : 0)
  const energyDelta = brake > 8 ? dt * brake * 0.032 : -dt * throttle * 0.012
  const wearRate = (conditions.rain && car.tireCompound !== 'WET' ? 0.052 : 0.014) * (car.tireCompound === 'SOFT' ? 1.18 : car.tireCompound === 'HARD' ? 0.82 : 1)

  return {
    speed,
    brake,
    throttle,
    gear,
    rpm,
    fuel: clamp(car.fuel - dt * (car.class === 'HYPERCAR' ? 0.012 : 0.0105), 0, 100),
    energy: clamp(car.energy + energyDelta, 0, 100),
    tireWear: clamp(car.tireWear + dt * wearRate, 0, 100),
    brakeTemp: lerp(car.brakeTemp, brakeTempTarget, 1 - Math.exp(-dt * 1.6)),
    engineTemp: lerp(car.engineTemp, engineTarget, 1 - Math.exp(-dt * 0.72))
  }
}

export const useRaceStore = create<SimulationState>((set, get) => ({
  cars: INITIAL_CARS,
  selectedCarId: INITIAL_CARS[0].id,
  elapsed: 0,
  conditions: {
    night: true,
    rain: false,
    yellow: false,
    safetyCar: false,
    pitWindow: true,
    fastestLapUntil: 0
  },
  cameraMode: 'pitwall',
  focusOnCar: false,
  activePitCarId: null,
  radio: INITIAL_RADIO,
  audioEnabled: false,
  nextAutoRadioAt: 18,

  tick: (rawDt) => {
    const dt = clamp(rawDt, 0, 0.08)
    if (dt <= 0) return

    set((state) => {
      const elapsed = state.elapsed + dt
      const newMessages: RadioMessage[] = []
      let activePitCarId = state.activePitCarId

      const cars = state.cars.map((original) => {
        let car = { ...original }
        const telemetry = updatedTelemetry(car, elapsed, state.conditions, dt)

        if (car.pitPhase === 'RUNNING' || car.pitPhase === 'REQUESTED') {
          car = { ...car, ...telemetry }
          const nextProgress = car.visualProgress + ((car.speed / 3.6) / LOOP_LENGTH_METERS) * dt
          const wrapped = nextProgress >= 1

          if (car.pitPhase === 'REQUESTED' && wrapped) {
            car.pitPhase = 'ENTRY'
            car.pitPhaseElapsed = 0
            car.pitElapsed = 0
            car.visualProgress = 0
            activePitCarId = car.id
            const msg = pitTransitionMessage(car, 'ENTRY', elapsed)
            if (msg) newMessages.push(msg)
          } else {
            car.visualProgress = wrapped ? nextProgress - 1 : nextProgress
          }

          car.lapElapsed += dt
          const baseLap = car.class === 'HYPERCAR' ? 204.2 + car.seed * 2.4 : 220.1 + car.seed * 3.2
          const conditionMultiplier = state.conditions.safetyCar ? 1.55 : state.conditions.yellow ? 1.22 : state.conditions.rain ? 1.12 : 1
          if (car.lapElapsed >= baseLap * conditionMultiplier) {
            const completedLap = car.lapElapsed
            const sector1 = completedLap * (0.319 + car.seed * 0.004)
            const sector2 = completedLap * (0.285 - car.seed * 0.002)
            car.lap += 1
            car.lastLap = completedLap
            car.bestLap = Math.min(car.bestLap, completedLap)
            car.sectors = [sector1, sector2, completedLap - sector1 - sector2]
            car.lapElapsed = 0
            car.tireAgeLaps += 1
            car.gapSeconds = car.position === 1 ? 0 : Math.max(0, car.gapSeconds + Math.sin(elapsed * 0.1 + car.seed) * 0.18)
          }
        } else {
          car.pitPhaseElapsed += dt
          car.pitElapsed += dt
          const currentPhase = car.pitPhase

          if (currentPhase === 'ENTRY') {
            const p = clamp(car.pitPhaseElapsed / PIT_DURATIONS.ENTRY, 0, 1)
            car.speed = lerp(188, 82, p)
            car.gear = p < 0.45 ? 4 : 2
            car.rpm = lerp(6900, 4100, p)
            car.throttle = 22
            car.brake = 18 + p * 36
            if (p >= 1) {
              car.pitPhase = 'BOX'
              car.pitPhaseElapsed = 0
              const msg = pitTransitionMessage(car, 'BOX', elapsed)
              if (msg) newMessages.push(msg)
            }
          } else if (currentPhase === 'BOX') {
            const p = clamp(car.pitPhaseElapsed / PIT_DURATIONS.BOX, 0, 1)
            car.speed = lerp(80, 0, p)
            car.gear = p > 0.85 ? 0 : 1
            car.rpm = lerp(4200, 1850, p)
            car.throttle = 0
            car.brake = 100
            if (p >= 1) {
              car.pitPhase = 'SERVICE'
              car.pitPhaseElapsed = 0
              car.speed = 0
              car.gear = 0
              const msg = pitTransitionMessage(car, 'SERVICE', elapsed)
              if (msg) newMessages.push(msg)
            }
          } else if (currentPhase === 'SERVICE') {
            const p = clamp(car.pitPhaseElapsed / PIT_DURATIONS.SERVICE, 0, 1)
            car.speed = 0
            car.gear = 0
            car.rpm = 1750 + Math.sin(elapsed * 7) * 80
            car.throttle = 0
            car.brake = 100
            car.fuel = clamp(car.fuel + dt * 7.1, 0, 94)
            car.energy = clamp(car.energy + dt * 8.4, 0, 96)
            car.tireWear = clamp(car.tireWear - dt * 13, 2, 100)
            car.brakeTemp = Math.max(430, car.brakeTemp - dt * 20)
            if (p >= 1) {
              car.pitPhase = 'RELEASE'
              car.pitPhaseElapsed = 0
              car.tireCompound = car.plannedCompound
              car.tireWear = 2
              car.tireAgeLaps = 0
              car.pitCount += 1
              const msg = pitTransitionMessage(car, 'RELEASE', elapsed)
              if (msg) newMessages.push(msg)
            }
          } else if (currentPhase === 'RELEASE') {
            const p = clamp(car.pitPhaseElapsed / PIT_DURATIONS.RELEASE, 0, 1)
            car.speed = lerp(0, 78, p)
            car.gear = p < 0.4 ? 1 : 2
            car.rpm = lerp(1800, 5200, p)
            car.throttle = 58 + p * 25
            car.brake = 0
            if (p >= 1) {
              car.pitPhase = 'EXIT'
              car.pitPhaseElapsed = 0
              const msg = pitTransitionMessage(car, 'EXIT', elapsed)
              if (msg) newMessages.push(msg)
            }
          } else if (currentPhase === 'EXIT') {
            const p = clamp(car.pitPhaseElapsed / PIT_DURATIONS.EXIT, 0, 1)
            const exitTarget = car.speedBase * (state.conditions.safetyCar ? 0.36 : state.conditions.yellow ? 0.62 : state.conditions.rain ? 0.82 : 1)
            car.speed = lerp(78, exitTarget, p)
            car.gear = p < 0.18 ? 2 : p < 0.4 ? 3 : p < 0.64 ? 4 : p < 0.82 ? 5 : 6
            car.rpm = 5200 + p * 2800
            car.throttle = 88
            car.brake = 0
            if (p >= 1) {
              car.pitPhase = 'RUNNING'
              car.pitPhaseElapsed = 0
              car.pitElapsed = 0
              car.visualProgress = 0.995
              activePitCarId = null
              const msg = pitTransitionMessage(car, 'RUNNING', elapsed)
              if (msg) newMessages.push(msg)
            }
          }
        }

        car.warnings = getWarnings(car, state.conditions.rain, state.conditions.pitWindow)
        return car
      })

      let nextAutoRadioAt = state.nextAutoRadioAt
      if (elapsed >= state.nextAutoRadioAt) {
        const selected = cars.find((car) => car.id === state.selectedCarId) ?? cars[0]
        const warning = selected.warnings[0]
        if (warning === 'TIRE DEG') {
          newMessages.push(makeRadio(elapsed, 'DRIVER', 'Rear traction is going away. We need to think about the tire.', 'warning', selected.number))
        } else if (warning === 'BRAKE HOT') {
          newMessages.push(makeRadio(elapsed, 'ENGINEER', 'Brake temperatures high. Lift ten meters earlier for two laps.', 'warning', selected.number))
        } else if (state.conditions.rain) {
          newMessages.push(makeRadio(elapsed, 'DRIVER', 'More rain at the far end. Standing water on the racing line.', 'warning', selected.number))
        } else {
          newMessages.push(makeRadio(elapsed, 'ENGINEER', 'Pace is good. Multi-class traffic ahead in eight seconds.', 'normal', selected.number))
        }
        nextAutoRadioAt = elapsed + 22 + selected.seed * 12
      }

      const radio = [...state.radio, ...newMessages].slice(-8)
      return { cars, elapsed, activePitCarId, radio, nextAutoRadioAt }
    })
  },

  selectCar: (id) => set((state) => ({
    selectedCarId: state.cars.some((car) => car.id === id) ? id : state.selectedCarId
  })),

  setCameraMode: (mode) => set({ cameraMode: mode, focusOnCar: mode === 'trackside' }),

  focusSelectedCar: () => set({ cameraMode: 'trackside', focusOnCar: true }),

  toggleCondition: (key) => set((state) => {
    const elapsed = state.elapsed
    const selected = state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0]
    const conditions = { ...state.conditions }
    const messages: RadioMessage[] = []

    if (key === 'safetyCar') {
      conditions.safetyCar = !conditions.safetyCar
      conditions.yellow = conditions.safetyCar
      messages.push(makeRadio(elapsed, 'RACE CONTROL', conditions.safetyCar ? 'Safety Car deployed. Maintain positive delta.' : 'Safety Car in this lap. Prepare for green.', 'control'))
    } else {
      conditions[key] = !conditions[key]
      if (key === 'rain') {
        messages.push(makeRadio(elapsed, 'ENGINEER', conditions.rain ? 'Rain increasing. Weather map shows a heavy cell in four minutes.' : 'Rain has stopped. Dry line beginning to form.', 'warning', selected.number))
      }
      if (key === 'yellow') messages.push(makeRadio(elapsed, 'RACE CONTROL', conditions.yellow ? 'Full-course yellow. Slow zones active.' : 'Green flag. Racing resumed.', 'control'))
      if (key === 'pitWindow') messages.push(makeRadio(elapsed, 'ENGINEER', conditions.pitWindow ? 'Pit window is open. Target plus two laps.' : 'Pit window closed. Extend the stint.', 'normal', selected.number))
      if (key === 'night') messages.push(makeRadio(elapsed, 'ENGINEER', conditions.night ? 'Night map active. Confirm visor and display brightness.' : 'Daylight map loaded. Track temperature rising.', 'normal', selected.number))
    }

    const plannedCompound = key === 'rain' ? (conditions.rain ? 'WET' : 'MEDIUM') : selected.plannedCompound
    const cars = state.cars.map((car) => car.id === selected.id ? { ...car, plannedCompound } : car)
    return { conditions, cars, radio: [...state.radio, ...messages].slice(-8) }
  }),

  triggerFastestLap: () => set((state) => {
    const selected = state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0]
    const newBest = Math.max(185, selected.bestLap - 0.417)
    const cars = state.cars.map((car) => car.id === selected.id ? {
      ...car,
      lastLap: newBest,
      bestLap: newBest,
      sectors: [newBest * 0.32, newBest * 0.285, newBest * 0.395] as [number, number, number]
    } : car)
    return {
      cars,
      conditions: { ...state.conditions, fastestLapUntil: state.elapsed + 8 },
      radio: [...state.radio, makeRadio(state.elapsed, 'ENGINEER', `Purple lap. ${newBest.toFixed(3)} seconds — fastest overall.`, 'confirm', selected.number)].slice(-8)
    }
  }),

  callPit: () => set((state) => {
    const selected = state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0]
    if (selected.pitPhase !== 'RUNNING') {
      return { radio: [...state.radio, makeRadio(state.elapsed, 'ENGINEER', `Pit sequence already active: ${selected.pitPhase}.`, 'warning', selected.number)].slice(-8) }
    }
    if (state.activePitCarId && state.activePitCarId !== selected.id) {
      return { radio: [...state.radio, makeRadio(state.elapsed, 'ENGINEER', 'Box occupied. Stay out one more lap.', 'warning', selected.number)].slice(-8) }
    }

    const target: TireCompound = state.conditions.rain ? 'WET' : selected.plannedCompound
    const cars = state.cars.map((car) => car.id === selected.id ? {
      ...car,
      pitPhase: 'REQUESTED' as const,
      pitPhaseElapsed: 0,
      pitElapsed: 0,
      plannedCompound: target,
      warnings: ['PIT REQUESTED']
    } : car)

    return {
      cars,
      activePitCarId: selected.id,
      cameraMode: 'pitstop' as const,
      focusOnCar: false,
      radio: [...state.radio,
        makeRadio(state.elapsed, 'ENGINEER', `Car ${selected.number}, box this lap. ${target} tires, fuel to ninety-four. Confirm.`, 'confirm', selected.number),
        makeRadio(state.elapsed + 0.1, 'DRIVER', 'Box this lap, confirmed.', 'confirm', selected.number)
      ].slice(-8)
    }
  }),

  setPlannedCompound: (compound) => set((state) => ({
    cars: state.cars.map((car) => car.id === state.selectedCarId ? { ...car, plannedCompound: compound } : car)
  })),

  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled }))
}))

export function getSelectedCar(state: SimulationState) {
  return state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0]
}
