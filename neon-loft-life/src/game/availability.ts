import { getHighPhase, getPuffcoAvailability } from './highSystem'
import type { Availability, Character, GameObject } from './types'

export const getInteractionAvailability = (
  character: Character,
  object: GameObject,
  interactionId: string,
  totalMinutes: number,
  billsDue: boolean,
): Availability => {
  if (interactionId === 'soloSession' || interactionId === 'groupSession') {
    return getPuffcoAvailability(character, object, totalMinutes)
  }
  if (interactionId === 'chargeRig') {
    const battery = object.state.puffco?.battery ?? 0
    if (battery >= 100) return { available: false, reason: 'The Peak is already fully charged.' }
  }
  if (interactionId === 'cleanRig') {
    const cleanliness = object.state.puffco?.cleanliness ?? 0
    if (cleanliness >= 99) return { available: false, reason: 'The glass is already pristine.' }
  }
  if (interactionId === 'makeBed' && object.state.made) {
    return { available: false, reason: 'The bed is already made.' }
  }
  if (interactionId === 'cleanCounter' && !object.state.dirty) {
    return { available: false, reason: 'This surface is already clean.' }
  }
  if (interactionId === 'payBills' && !billsDue) {
    return { available: false, reason: 'No household bills are due.' }
  }
  if (interactionId === 'waterPlant' && (object.state.plantHealth ?? 0) >= 98) {
    return { available: false, reason: 'This plant has had enough water for now.' }
  }
  if (interactionId === 'stopMusic' && !object.state.on) {
    return { available: false, reason: 'The speaker is already off.' }
  }
  if (interactionId === 'workGig' || interactionId === 'practiceCoding' || interactionId === 'payBills') {
    if (getHighPhase(character) === 'Too high') {
      return { available: false, reason: `${character.name} is too high for a serious task right now.` }
    }
    if (getHighPhase(character) === 'Very high') {
      return { available: true, warning: `${character.name} is very high. Focus and payout will suffer.` }
    }
    if (character.needs.focus < 18) {
      return { available: true, warning: `${character.name} is running on very little Focus.` }
    }
  }
  if (interactionId === 'cookMeal' || interactionId === 'cookSimple') {
    if (getHighPhase(character) === 'Too high') {
      return { available: false, reason: `${character.name} should recover before cooking.` }
    }
  }
  return { available: true }
}
