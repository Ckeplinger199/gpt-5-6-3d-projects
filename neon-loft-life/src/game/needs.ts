import { NEED_DECAY_PER_GAME_MINUTE } from './constants'
import { getMunchiesMultiplier } from './highSystem'
import type { Character, NeedKey, Needs } from './types'
import { clamp } from './utils'

export const applyNeedDeltas = (needs: Needs, deltas: Partial<Needs>): Needs => {
  const next = { ...needs }
  for (const [key, value] of Object.entries(deltas)) {
    if (typeof value !== 'number') continue
    const needKey = key as NeedKey
    next[needKey] = clamp(next[needKey] + value)
  }
  return next
}

export const decayNeeds = (character: Character, deltaGameMinutes: number): Needs => {
  const next = { ...character.needs }
  const sleeping = character.currentAction?.kind === 'sleep'
  const showering = character.currentAction?.kind === 'shower'
  const working = ['workGig', 'practiceCoding'].includes(character.currentAction?.kind ?? '')
  const munchies = getMunchiesMultiplier(character.high)

  ;(Object.keys(next) as NeedKey[]).forEach((key) => {
    let rate = NEED_DECAY_PER_GAME_MINUTE[key]
    if (key === 'hunger') rate *= munchies
    if (key === 'energy' && sleeping) rate = -0.42
    if (key === 'hygiene' && showering) rate = -0.48
    if (key === 'focus' && working) rate *= 1.65
    if (key === 'stress' && sleeping) rate = -0.12
    if (key === 'comfort' && character.currentAction?.kind === 'relax') rate = -0.18

    if (key === 'stress') next[key] = clamp(next[key] - rate * deltaGameMinutes)
    else next[key] = clamp(next[key] - rate * deltaGameMinutes)
  })

  return next
}

export const getNeedsAverage = (needs: Needs) => {
  const positiveKeys: NeedKey[] = ['energy', 'hunger', 'hygiene', 'fun', 'social', 'comfort', 'focus']
  const positive = positiveKeys.reduce((sum, key) => sum + needs[key], 0) / positiveKeys.length
  return clamp((positive + (100 - needs.stress)) / 2)
}

export const getLowestNeed = (needs: Needs) => {
  const comparable: Array<[NeedKey, number]> = [
    ['energy', needs.energy],
    ['hunger', needs.hunger],
    ['hygiene', needs.hygiene],
    ['fun', needs.fun],
    ['social', needs.social],
    ['comfort', needs.comfort],
    ['focus', needs.focus],
    ['stress', 100 - needs.stress],
  ]
  return comparable.sort((a, b) => a[1] - b[1])[0]
}
