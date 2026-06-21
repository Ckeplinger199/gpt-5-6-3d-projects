import type { CameraView, EngineMode, ModeConfig, OverlayKey } from './types'

export const CYLINDER_COUNT = 10
export const FIRING_ORDER = [1, 6, 5, 10, 2, 7, 3, 8, 4, 9] as const
export const FIRING_INTERVAL_DEG = 720 / CYLINDER_COUNT

export const MODE_CONFIG: Record<EngineMode, ModeConfig> = {
  idle: {
    label: 'Idle hold',
    idleRpm: 4100,
    redline: 7200,
    defaultTarget: 4600,
    maxTarget: 7200,
    response: 2.3,
  },
  race: {
    label: 'Race map',
    idleRpm: 4300,
    redline: 18300,
    defaultTarget: 17200,
    maxTarget: 18300,
    response: 3.7,
  },
  qualifying: {
    label: 'Qualifying map',
    idleRpm: 4700,
    redline: 19000,
    defaultTarget: 18800,
    maxTarget: 19000,
    response: 4.5,
  },
  dyno: {
    label: 'Dyno speed hold',
    idleRpm: 4000,
    redline: 18500,
    defaultTarget: 14000,
    maxTarget: 18500,
    response: 3.1,
  },
  diagnostic: {
    label: 'Diagnostic map',
    idleRpm: 3500,
    redline: 10500,
    defaultTarget: 7000,
    maxTarget: 10500,
    response: 1.8,
  },
}

export const CAMERA_LABELS: Record<CameraView, string> = {
  full: 'Full engine',
  intake: 'Top intake',
  crankshaft: 'Crank cutaway',
  valvetrain: 'Valve train',
  exhaust: 'Exhaust heat',
  dyno: 'Dyno cell',
  exploded: 'Exploded tech',
}

export const OVERLAY_LABELS: Record<OverlayKey, string> = {
  airflow: 'Airflow',
  fuelFlow: 'Fuel flow',
  sparkTiming: 'Spark timing',
  exhaustPulses: 'Exhaust pulses',
  oilPressure: 'Oil pressure',
  coolantTemperature: 'Coolant temp',
  thermalStress: 'Thermal stress',
  firingOrder: 'Firing order',
  componentLabels: 'Component labels',
}

export const AMBIENT_TEMPERATURE = 24
export const RACE_POWER_HP = 865
export const RACE_POWER_RPM = 18300
export const QUALIFYING_REDLINE = 19000
