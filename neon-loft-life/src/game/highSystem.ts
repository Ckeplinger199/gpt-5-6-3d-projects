import { clamp } from './utils'
import type {
  Availability,
  Character,
  CharacterId,
  GameObject,
  HighPhase,
  LedColorName,
  Mood,
  Needs,
  PuffcoState,
  Vibe,
} from './types'

export interface HighMoodModifier {
  mood: Mood
  vibe: Vibe
  funDelta: number
  comfortDelta: number
  stressDelta: number
  focusDelta: number
  hungerDelta: number
  thought: string
}

export interface SessionEffect {
  highDelta: number
  mood: Mood
  vibe: Vibe
  needs: Partial<Needs>
  reaction: string
  thought: string
  harsh: boolean
  toleranceDelta: number
}

export interface SessionResult {
  character: Character
  puffco: PuffcoState
  effect: SessionEffect
}

const asHigh = (characterOrHigh: Character | number) =>
  typeof characterOrHigh === 'number' ? characterOrHigh : characterOrHigh.high

export const getHighPhase = (characterOrHigh: Character | number): HighPhase => {
  const high = asHigh(characterOrHigh)
  if (high <= 0.5) return 'Sober'
  if (high <= 20) return 'Light buzz'
  if (high <= 50) return 'High'
  if (high <= 75) return 'Very high'
  return 'Too high'
}

export const getHighMoodModifier = (character: Character): HighMoodModifier => {
  const phase = getHighPhase(character)
  const anxious = character.traits.includes('Anxious')
  const creative = character.traits.includes('Creative')
  const social = character.traits.includes('Social')

  if (phase === 'Sober') {
    return {
      mood: character.mood,
      vibe: 'Clear-headed',
      funDelta: 0,
      comfortDelta: 0,
      stressDelta: 0,
      focusDelta: 0,
      hungerDelta: 0,
      thought: character.thought || 'Clear-headed',
    }
  }

  if (phase === 'Light buzz') {
    return {
      mood: creative ? 'Inspired' : 'Relaxed',
      vibe: creative ? 'Inspired' : 'Relaxed',
      funDelta: 3,
      comfortDelta: 4,
      stressDelta: -4,
      focusDelta: creative ? 1 : -1,
      hungerDelta: -1,
      thought: creative ? 'Ideas are connecting' : 'Easy does it',
    }
  }

  if (phase === 'High') {
    return {
      mood: creative ? 'Inspired' : social ? 'Silly' : 'Relaxed',
      vibe: social ? 'Chatty' : creative ? 'Inspired' : 'Relaxed',
      funDelta: 8,
      comfortDelta: 8,
      stressDelta: -8,
      focusDelta: creative ? -3 : -7,
      hungerDelta: -4,
      thought: social ? 'Everyone is suddenly hilarious' : creative ? 'That color needs a soundtrack' : 'The sofa gets it',
    }
  }

  if (phase === 'Very high') {
    return {
      mood: anxious && character.tolerance < 35 ? 'Anxious' : 'Couch Locked',
      vibe: anxious && character.tolerance < 35 ? 'Uneasy' : character.needs.hunger < 55 ? 'Munchies' : 'Couch locked',
      funDelta: anxious ? 2 : 10,
      comfortDelta: anxious ? -4 : 8,
      stressDelta: anxious ? 8 : -4,
      focusDelta: -18,
      hungerDelta: -8,
      thought: anxious ? 'This is a little much' : character.needs.hunger < 55 ? 'Snack logistics' : 'Standing is overrated',
    }
  }

  return {
    mood: anxious || character.tolerance < 35 ? 'Anxious' : 'Uncomfortable',
    vibe: 'Overdid it',
    funDelta: -2,
    comfortDelta: -10,
    stressDelta: anxious ? 18 : 10,
    focusDelta: -28,
    hungerDelta: -10,
    thought: anxious ? 'Slow breaths. Quiet room.' : 'Water, couch, no decisions.',
  }
}

export const calculateSessionEffect = (character: Character, puffcoObject: GameObject): SessionEffect => {
  const rig = puffcoObject.state.puffco
  if (!rig) throw new Error('calculateSessionEffect requires an e-rig object')

  const toleranceFactor = 1 + (50 - character.tolerance) / 125
  const cleanFactor = rig.cleanliness >= 80 ? 1 : rig.cleanliness >= 45 ? 0.9 : rig.cleanliness >= 20 ? 0.72 : 0.58
  const conditionFactor = rig.condition === 'pristine' ? 1.06 : rig.condition === 'normal' ? 1 : rig.condition === 'dirty' ? 0.84 : 0.68
  const highDelta = clamp(29 * toleranceFactor * cleanFactor * conditionFactor, 12, 48)
  const projectedHigh = clamp(character.high + highDelta)
  const projected = { ...character, high: projectedHigh }
  const modifier = getHighMoodModifier(projected)
  const harsh = rig.cleanliness < 24
  const anxiousRisk = character.traits.includes('Anxious') && projectedHigh > 46
  const mood = harsh ? 'Uncomfortable' : anxiousRisk ? 'Anxious' : modifier.mood
  const vibe: Vibe = harsh ? 'Uneasy' : anxiousRisk ? 'Uneasy' : modifier.vibe

  let reaction = `${character.name} feels ${vibe.toLowerCase()} after a quiet session.`
  if (harsh) reaction = `${character.name} got uncomfortable. The rig needs cleaning.`
  else if (anxiousRisk) reaction = `${character.name} is trying to settle an anxious spike.`
  else if (projectedHigh > 75) reaction = `${character.name} overdid it and needs a low-key recovery plan.`
  else if (character.traits.includes('Creative')) reaction = `${character.name} feels relaxed, with a bright little creative spark.`
  else if (character.traits.includes('Social')) reaction = `${character.name} is chatty, amused, and already thinking about snacks.`

  return {
    highDelta,
    mood,
    vibe,
    needs: {
      fun: modifier.funDelta + (harsh ? -5 : 7),
      comfort: modifier.comfortDelta + (harsh ? -8 : 5),
      stress: modifier.stressDelta + (harsh ? 10 : -7),
      focus: modifier.focusDelta,
      hunger: modifier.hungerDelta,
    },
    reaction,
    thought: modifier.thought,
    harsh,
    toleranceDelta: 0.45 + highDelta / 100,
  }
}

export const applyHighDelta = (character: Character, amount: number): Character => {
  const high = clamp(character.high + amount)
  const modifier = getHighMoodModifier({ ...character, high })
  return {
    ...character,
    high,
    mood: modifier.mood,
    vibe: modifier.vibe,
    thought: modifier.thought,
  }
}

export const decayHighOverTime = (character: Character, deltaGameMinutes: number): Character => {
  if (character.high <= 0) return character
  const toleranceScale = 1 + character.tolerance / 250
  const decayRate = 0.09 * toleranceScale
  const high = clamp(character.high - decayRate * deltaGameMinutes)
  const modifier = getHighMoodModifier({ ...character, high })
  return {
    ...character,
    high,
    vibe: modifier.vibe,
    thought: modifier.thought,
  }
}

export const updateTolerance = (character: Character, delta = 0.5): Character => ({
  ...character,
  tolerance: clamp(character.tolerance + delta),
})

export const getPuffcoAvailability = (
  character: Character,
  puffcoObject: GameObject,
  totalMinutes = 0,
): Availability => {
  const rig = puffcoObject.state.puffco
  if (!rig) return { available: false, reason: 'This object is not an e-rig.' }
  if (!rig.available) return { available: false, reason: 'The CloudDock Peak is currently in use.' }
  if (rig.battery < 12) return { available: false, reason: 'Battery too low. Charge it first.' }
  if (character.cooldownUntil > totalMinutes) return { available: false, reason: `${character.name} is taking a “no more for now” break.` }
  if (character.high >= 90) return { available: false, reason: `${character.name} is already far too high for another session.` }

  if (rig.cleanliness < 18) {
    return { available: true, warning: 'The rig is neglected. This is likely to feel uncomfortable.' }
  }
  if (character.high >= 68) {
    return { available: true, warning: `${character.name} might overdo it. Continue?` }
  }
  if (character.traits.includes('Anxious') && (character.high > 24 || character.needs.stress > 55)) {
    return { available: true, warning: `This could make ${character.name} uncomfortable.` }
  }
  if (rig.cleanliness < 40 && character.traits.includes('Neat')) {
    return { available: true, warning: `${character.name} dislikes how dirty the rig looks.` }
  }
  return { available: true }
}

export const cleanPuffco = (puffco: PuffcoState): PuffcoState => ({
  ...puffco,
  cleanliness: 100,
  condition: 'pristine',
})

export const chargePuffco = (puffco: PuffcoState): PuffcoState => ({
  ...puffco,
  charging: puffco.battery < 100,
})

export const setPuffcoLedColor = (puffco: PuffcoState, color: LedColorName): PuffcoState => ({
  ...puffco,
  ledColor: color,
})

export const runSoloSession = (
  character: Character,
  puffcoObject: GameObject,
  totalMinutes: number,
): SessionResult => {
  const rig = puffcoObject.state.puffco
  if (!rig) throw new Error('runSoloSession requires an e-rig object')
  const effect = calculateSessionEffect(character, puffcoObject)
  const nextNeeds = { ...character.needs }
  for (const [key, value] of Object.entries(effect.needs)) {
    if (typeof value === 'number') {
      const needKey = key as keyof Needs
      nextNeeds[needKey] = clamp(nextNeeds[needKey] + value)
    }
  }

  const nextHigh = clamp(character.high + effect.highDelta)
  const nextCharacter: Character = {
    ...character,
    needs: nextNeeds,
    high: nextHigh,
    tolerance: clamp(character.tolerance + effect.toleranceDelta),
    mood: effect.mood,
    vibe: effect.vibe,
    lastSessionTime: totalMinutes,
    cooldownUntil: totalMinutes + 90,
    recentReaction: effect.reaction,
    thought: effect.thought,
  }

  const cleanlinessLoss = 7 + effect.highDelta * 0.04
  const batteryLoss = 9 + effect.highDelta * 0.05
  const nextCleanliness = clamp(rig.cleanliness - cleanlinessLoss)
  const condition: PuffcoState['condition'] =
    nextCleanliness >= 82 ? 'pristine' : nextCleanliness >= 45 ? 'normal' : nextCleanliness >= 18 ? 'dirty' : 'neglected'
  const recentUsers: CharacterId[] = [character.id, ...rig.recentUsers.filter((id) => id !== character.id)].slice(0, 3)

  return {
    character: nextCharacter,
    puffco: {
      ...rig,
      battery: clamp(rig.battery - batteryLoss),
      cleanliness: nextCleanliness,
      condition,
      recentUsers,
    },
    effect,
  }
}

export const runGroupSession = (
  characters: Character[],
  puffcoObject: GameObject,
  totalMinutes: number,
): { characters: Character[]; puffco: PuffcoState; effects: SessionEffect[] } => {
  const rig = puffcoObject.state.puffco
  if (!rig) throw new Error('runGroupSession requires an e-rig object')
  let workingObject: GameObject = { ...puffcoObject, state: { ...puffcoObject.state, puffco: { ...rig } } }
  const updated: Character[] = []
  const effects: SessionEffect[] = []

  for (const character of characters) {
    const result = runSoloSession(character, workingObject, totalMinutes)
    updated.push(result.character)
    effects.push(result.effect)
    workingObject = { ...workingObject, state: { ...workingObject.state, puffco: result.puffco } }
  }

  return { characters: updated, puffco: workingObject.state.puffco!, effects }
}

export const getMunchiesMultiplier = (high: number) => {
  if (high <= 20) return 1
  if (high <= 50) return 1.35
  if (high <= 75) return 1.75
  return 1.95
}

export const getWorkEfficiency = (character: Character) => {
  const phase = getHighPhase(character)
  const focusFactor = 0.55 + character.needs.focus / 180
  const moodFactor = character.mood === 'Focused' ? 1.2 : character.mood === 'Inspired' ? 1.08 : character.mood === 'Tired' ? 0.75 : 1
  const highFactor =
    phase === 'Sober' || phase === 'Light buzz'
      ? 1
      : phase === 'High'
        ? character.tolerance >= 55
          ? 0.92
          : 0.82
        : phase === 'Very high'
          ? character.tolerance >= 65
            ? 0.72
            : 0.52
          : 0.25
  return Math.max(0.18, focusFactor * moodFactor * highFactor)
}
