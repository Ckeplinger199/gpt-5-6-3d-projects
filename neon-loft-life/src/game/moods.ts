import { getHighPhase } from './highSystem'
import { getNeedsAverage } from './needs'
import type { Character, Mood, Vibe } from './types'

export const deriveMood = (character: Character): { mood: Mood; vibe: Vibe } => {
  const phase = getHighPhase(character)
  const { needs } = character
  const anxious = character.traits.includes('Anxious')
  const creative = character.traits.includes('Creative')

  if (phase === 'Too high') {
    return anxious || character.tolerance < 35
      ? { mood: 'Anxious', vibe: 'Overdid it' }
      : { mood: 'Uncomfortable', vibe: 'Overdid it' }
  }
  if (phase === 'Very high') {
    if (anxious && (needs.stress > 48 || character.tolerance < 28)) return { mood: 'Anxious', vibe: 'Uneasy' }
    if (needs.hunger < 58) return { mood: 'Couch Locked', vibe: 'Munchies' }
    return { mood: 'Couch Locked', vibe: 'Couch locked' }
  }
  if (needs.energy < 22) return { mood: 'Tired', vibe: phase === 'Sober' ? 'Clear-headed' : 'Relaxed' }
  if (needs.stress > 78) return { mood: anxious ? 'Anxious' : 'Stressed', vibe: anxious ? 'Uneasy' : character.vibe }
  if (needs.hygiene < 25 || needs.comfort < 24 || needs.hunger < 20) return { mood: 'Uncomfortable', vibe: character.vibe }
  if (phase === 'High') {
    if (creative) return { mood: 'Inspired', vibe: 'Inspired' }
    if (character.traits.includes('Social')) return { mood: 'Silly', vibe: 'Chatty' }
    return { mood: 'Relaxed', vibe: 'Relaxed' }
  }
  if (phase === 'Light buzz') {
    return creative ? { mood: 'Inspired', vibe: 'Inspired' } : { mood: 'Relaxed', vibe: 'Relaxed' }
  }
  if (needs.focus > 78 && needs.stress < 52) return { mood: 'Focused', vibe: 'Clear-headed' }
  if (getNeedsAverage(needs) > 76 && needs.fun > 68) return { mood: 'Happy', vibe: 'Clear-headed' }
  if (needs.stress > 58) return { mood: anxious ? 'Anxious' : 'Stressed', vibe: anxious ? 'Uneasy' : 'Clear-headed' }
  return { mood: 'Neutral', vibe: 'Clear-headed' }
}

export const moodIcon = (mood: Mood) => {
  const icons: Record<Mood, string> = {
    Neutral: '•',
    Happy: '✦',
    Focused: '◇',
    Inspired: '✧',
    Stressed: '!',
    Tired: 'zZ',
    Uncomfortable: '…',
    Relaxed: '⌁',
    Anxious: '⁝',
    Silly: '☺',
    'Couch Locked': '▰',
  }
  return icons[mood]
}
