import type { LedColorName, NeedKey, ObjectType } from './types'

export const GAME_MINUTES_PER_REAL_SECOND = 5
export const MAX_QUEUE = 5
export const DAILY_BILLS = 120
export const STARTING_MONEY = 850
export const SAVE_KEY = 'neon-loft-life-save-v1'
export const SAVE_VERSION = 2

export const NEED_LABELS: Record<NeedKey, string> = {
  energy: 'Energy',
  hunger: 'Hunger',
  hygiene: 'Hygiene',
  fun: 'Fun',
  social: 'Social',
  comfort: 'Comfort',
  focus: 'Focus',
  stress: 'Stress',
}

export const NEED_DECAY_PER_GAME_MINUTE: Record<NeedKey, number> = {
  energy: 0.027,
  hunger: 0.045,
  hygiene: 0.024,
  fun: 0.032,
  social: 0.022,
  comfort: 0.018,
  focus: 0.025,
  stress: -0.022,
}

export const LED_COLORS: Record<LedColorName, string> = {
  'Glacier Blue': '#67d9ff',
  'Ember Red': '#ff5d68',
  'Neon Purple': '#b678ff',
  'Mint Green': '#66ffbd',
  'Sunset Orange': '#ff9b57',
  'Pearl White': '#f6f3ff',
  'Rainbow Cycle': '#d875ff',
}

export const OBJECT_FOOTPRINTS: Record<ObjectType, [number, number]> = {
  bed: [3.2, 2.2],
  fridge: [1.1, 1.1],
  stove: [1.4, 1.0],
  counter: [2.2, 1.0],
  sofa: [3.0, 1.35],
  tv: [2.3, 0.65],
  desk: [2.4, 1.1],
  shower: [1.65, 1.65],
  sink: [1.15, 0.85],
  toilet: [0.9, 1.15],
  bookshelf: [1.8, 0.6],
  plant: [0.9, 0.9],
  speaker: [0.75, 0.75],
  lamp: [0.75, 0.75],
  coffeeTable: [2.0, 1.05],
  rug: [3.6, 2.5],
  chair: [1.0, 1.0],
  sideTable: [0.95, 0.95],
  displayStand: [1.2, 0.8],
  erig: [0.35, 0.35],
}

export const NON_BLOCKING_OBJECTS: ObjectType[] = ['rug', 'erig']

export const ROOM_BOUNDS = {
  minX: -7.4,
  maxX: 7.4,
  minZ: -5.4,
  maxZ: 5.4,
}
