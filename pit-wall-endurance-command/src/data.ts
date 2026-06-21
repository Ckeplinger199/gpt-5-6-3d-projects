import type { CarState, RadioMessage } from './types'

export const INITIAL_CARS: CarState[] = [
  {
    id: 'veloce-07', number: '07', team: 'Veloce Racing', class: 'HYPERCAR', classPosition: 1,
    driver: 'Mateo Serrano', driverCode: 'SER', color: '#b80f2f', accent: '#4de4ff', position: 1,
    gapSeconds: 0, lap: 214, visualProgress: 0.47, lapElapsed: 92.8, lastLap: 203.842, bestLap: 201.716,
    sectors: [65.402, 58.188, 80.252], speedBase: 326, speed: 312, gear: 7, rpm: 8810, throttle: 93, brake: 0,
    fuel: 42.8, energy: 71, tireCompound: 'MEDIUM', plannedCompound: 'HARD', tireAgeLaps: 18, tireWear: 38,
    brakeTemp: 618, engineTemp: 96, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 8, seed: 0.13, warnings: []
  },
  {
    id: 'nordwerk-20', number: '20', team: 'Nordwerk Performance', class: 'HYPERCAR', classPosition: 2,
    driver: 'Mika Keller', driverCode: 'KEL', color: '#0864d9', accent: '#f8c93e', position: 2,
    gapSeconds: 6.382, lap: 214, visualProgress: 0.19, lapElapsed: 99.1, lastLap: 204.194, bestLap: 202.004,
    sectors: [65.621, 58.220, 80.353], speedBase: 323, speed: 304, gear: 7, rpm: 8560, throttle: 88, brake: 2,
    fuel: 37.2, energy: 63, tireCompound: 'MEDIUM', plannedCompound: 'MEDIUM', tireAgeLaps: 20, tireWear: 44,
    brakeTemp: 641, engineTemp: 98, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 8, seed: 0.31, warnings: []
  },
  {
    id: 'titan-83', number: '83', team: 'Titan Competition', class: 'HYPERCAR', classPosition: 3,
    driver: 'Amélie Moreau', driverCode: 'MOR', color: '#f5a000', accent: '#ffffff', position: 3,
    gapSeconds: 19.447, lap: 214, visualProgress: 0.64, lapElapsed: 112.3, lastLap: 204.830, bestLap: 202.188,
    sectors: [65.742, 58.499, 80.589], speedBase: 321, speed: 318, gear: 7, rpm: 8990, throttle: 97, brake: 0,
    fuel: 53.4, energy: 48, tireCompound: 'HARD', plannedCompound: 'MEDIUM', tireAgeLaps: 24, tireWear: 55,
    brakeTemp: 670, engineTemp: 101, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 7, seed: 0.48, warnings: ['TRAFFIC AHEAD']
  },
  {
    id: 'scuderia-51', number: '51', team: 'Scuderia Italia', class: 'HYPERCAR', classPosition: 4,
    driver: 'Luca Bianchi', driverCode: 'BIA', color: '#cc152d', accent: '#f2f2f2', position: 4,
    gapSeconds: 28.901, lap: 214, visualProgress: 0.91, lapElapsed: 121.7, lastLap: 205.112, bestLap: 202.351,
    sectors: [65.810, 58.601, 80.701], speedBase: 320, speed: 287, gear: 6, rpm: 7780, throttle: 66, brake: 14,
    fuel: 28.2, energy: 34, tireCompound: 'MEDIUM', plannedCompound: 'HARD', tireAgeLaps: 27, tireWear: 66,
    brakeTemp: 713, engineTemp: 104, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 8, seed: 0.62, warnings: ['TIRE DEG']
  },
  {
    id: 'apex-06', number: '06', team: 'Apex Dynamics', class: 'HYPERCAR', classPosition: 5,
    driver: 'Kei Tanaka', driverCode: 'TAN', color: '#eceff1', accent: '#ff314f', position: 5,
    gapSeconds: 41.066, lap: 214, visualProgress: 0.34, lapElapsed: 133.9, lastLap: 205.488, bestLap: 202.740,
    sectors: [65.921, 58.734, 80.833], speedBase: 318, speed: 300, gear: 7, rpm: 8310, throttle: 82, brake: 0,
    fuel: 61.7, energy: 79, tireCompound: 'HARD', plannedCompound: 'HARD', tireAgeLaps: 13, tireWear: 28,
    brakeTemp: 590, engineTemp: 95, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 7, seed: 0.76, warnings: []
  },
  {
    id: 'falkenhaus-92', number: '92', team: 'Falkenhaus GT', class: 'LMGT3', classPosition: 1,
    driver: 'Rolf Weber', driverCode: 'WEB', color: '#121820', accent: '#7ef21a', position: 6,
    gapSeconds: 82.341, lap: 207, visualProgress: 0.55, lapElapsed: 77.2, lastLap: 221.294, bestLap: 218.992,
    sectors: [71.288, 63.922, 86.084], speedBase: 286, speed: 278, gear: 6, rpm: 7350, throttle: 91, brake: 0,
    fuel: 46.2, energy: 56, tireCompound: 'MEDIUM', plannedCompound: 'MEDIUM', tireAgeLaps: 21, tireWear: 49,
    brakeTemp: 655, engineTemp: 99, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 8, seed: 0.21, warnings: []
  },
  {
    id: 'velocita-46', number: '46', team: 'Velocità Corse', class: 'LMGT3', classPosition: 2,
    driver: 'Nico Rossi', driverCode: 'ROS', color: '#ffd21c', accent: '#1733d2', position: 7,
    gapSeconds: 96.715, lap: 207, visualProgress: 0.78, lapElapsed: 91.6, lastLap: 221.840, bestLap: 219.431,
    sectors: [71.501, 64.101, 86.238], speedBase: 283, speed: 264, gear: 6, rpm: 7040, throttle: 72, brake: 5,
    fuel: 33.8, energy: 42, tireCompound: 'SOFT', plannedCompound: 'MEDIUM', tireAgeLaps: 16, tireWear: 58,
    brakeTemp: 694, engineTemp: 102, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 8, seed: 0.42, warnings: ['LOW ENERGY']
  },
  {
    id: 'union-27', number: '27', team: 'Union Motorsport', class: 'LMGT3', classPosition: 3,
    driver: 'Elliot Brooks', driverCode: 'BRO', color: '#19b7a5', accent: '#f6f7f8', position: 8,
    gapSeconds: 111.228, lap: 207, visualProgress: 0.05, lapElapsed: 106.1, lastLap: 222.118, bestLap: 219.889,
    sectors: [71.672, 64.220, 86.226], speedBase: 281, speed: 274, gear: 6, rpm: 7210, throttle: 86, brake: 0,
    fuel: 69.3, energy: 67, tireCompound: 'HARD', plannedCompound: 'HARD', tireAgeLaps: 9, tireWear: 19,
    brakeTemp: 576, engineTemp: 94, pitPhase: 'RUNNING', pitPhaseElapsed: 0, pitElapsed: 0, pitCount: 7, seed: 0.88, warnings: []
  }
]

export const INITIAL_RADIO: RadioMessage[] = [
  { id: 1, time: 0, source: 'ENGINEER', carNumber: '07', text: 'Gap stable. Traffic in twelve seconds. Use energy on exit.', tone: 'normal' },
  { id: 2, time: 4, source: 'DRIVER', carNumber: '07', text: 'Copy. Front-left starting to move in the high-speed.', tone: 'warning' },
  { id: 3, time: 8, source: 'RACE CONTROL', text: 'Track clear. Sector three green.', tone: 'control' }
]
