import type {
  Character,
  CharacterAppearance,
  CharacterCreatorInput,
  CharacterId,
  Needs,
  Skills,
} from './types'
import { clamp, uid } from './utils'

export const MAX_HOUSEHOLD_SIZE = 6
export const CREATOR_SKILL_BUDGET = 12

export const TRAIT_OPTIONS = [
  { id: 'Creative', description: 'Builds Creativity faster and finds inspiration more easily.' },
  { id: 'Techie', description: 'Prefers the computer and gains Coding skill quickly.' },
  { id: 'Cozy', description: 'Gets more Comfort from beds, sofas, lamps, and quiet nights.' },
  { id: 'Social', description: 'Builds relationships faster and seeks company when idle.' },
  { id: 'Music Lover', description: 'Gets stronger Fun and mood gains from music and dancing.' },
  { id: 'Chill', description: 'Stress rises more slowly and relaxing actions work better.' },
  { id: 'Ambitious', description: 'Prefers productive actions and earns a small work bonus.' },
  { id: 'Neat', description: 'Enjoys cleaning, notices dirty objects, and values Hygiene.' },
  { id: 'Anxious', description: 'Can become uneasy under stress or at a high High level.' },
  { id: 'Foodie', description: 'Enjoys cooking and gets more Fun from good meals.' },
  { id: 'Bookworm', description: 'Prefers reading and gains Focus from books faster.' },
  { id: 'Night Owl', description: 'Keeps Energy and Focus longer during late-night hours.' },
] as const

export const ASPIRATION_OPTIONS = [
  'Creative Luminary',
  'Remote Work Royalty',
  'Loft Socialite',
  'Wellness Architect',
  'Culinary Minimalist',
  'Cozy Life Curator',
] as const

export const PRONOUN_OPTIONS = ['she/her', 'he/him', 'they/them', 'she/they', 'he/they'] as const

export const SKIN_SWATCHES = ['#5b3829', '#7b4b35', '#956247', '#b87c59', '#d29b76', '#e3b28e', '#f0c8aa']
export const HAIR_SWATCHES = ['#111118', '#24203a', '#3b211c', '#5a3828', '#8a5b38', '#c68a54', '#d8c4ad', '#7b4fc6']
export const OUTFIT_SWATCHES = ['#8f6bff', '#ff6b8b', '#59d9ac', '#61dcff', '#ffc760', '#ed795f', '#d9d8e6', '#3e465e']
export const ACCENT_SWATCHES = ['#61dcff', '#ffc760', '#f7f29a', '#ff8db3', '#8affd3', '#c69cff', '#ffffff']
export const EYE_SWATCHES = ['#241811', '#4f3526', '#5e7b60', '#557a9d', '#7d5a8f', '#9b8567']
export const BOTTOM_SWATCHES = ['#171a25', '#242837', '#34425b', '#4c374e', '#3f4a3d', '#6a5142']

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  hairStyle: 'crop',
  bodyBuild: 'average',
  faceShape: 'oval',
  accessory: 'none',
  height: 1,
  eyeColor: '#241811',
  bottomColor: '#242837',
  shoeColor: '#151721',
}

const defaultNeeds = (): Needs => ({
  energy: 82,
  hunger: 76,
  hygiene: 86,
  fun: 72,
  social: 68,
  comfort: 76,
  focus: 72,
  stress: 26,
})

export const defaultCreatorSkills = (): Skills => ({
  coding: 2,
  cooking: 2,
  wellness: 2,
  creativity: 3,
  social: 3,
})

export const createDefaultCreatorInput = (): CharacterCreatorInput => ({
  name: '',
  pronouns: 'they/them',
  age: 25,
  bio: 'New to the loft and ready to make it feel like home.',
  aspiration: 'Cozy Life Curator',
  traits: ['Cozy', 'Creative', 'Chill'],
  tolerance: 35,
  comfortableSolo: true,
  comfortableSocial: true,
  color: '#8f6bff',
  accent: '#61dcff',
  skin: '#b87c59',
  hair: '#24203a',
  appearance: { ...DEFAULT_APPEARANCE },
  skills: defaultCreatorSkills(),
})

export const normalizeAppearance = (appearance?: Partial<CharacterAppearance>): CharacterAppearance => ({
  ...DEFAULT_APPEARANCE,
  ...appearance,
  height: clamp(appearance?.height ?? DEFAULT_APPEARANCE.height, 0.88, 1.12),
})

export const normalizeCharacter = (character: Character): Character => ({
  ...character,
  pronouns: character.pronouns || 'they/them',
  age: clamp(Number(character.age) || 25, 21, 90),
  bio: character.bio || 'A resident of the Neon Loft.',
  aspiration: character.aspiration || 'Cozy Life Curator',
  appearance: normalizeAppearance(character.appearance),
  relationships: { ...character.relationships, [character.id]: 100 },
})

export const characterToCreatorInput = (character: Character): CharacterCreatorInput => ({
  name: character.name,
  pronouns: character.pronouns,
  age: character.age,
  bio: character.bio,
  aspiration: character.aspiration,
  traits: [...character.traits],
  tolerance: character.tolerance,
  comfortableSolo: character.comfortableSolo,
  comfortableSocial: character.comfortableSocial,
  color: character.color,
  accent: character.accent,
  skin: character.skin,
  hair: character.hair,
  appearance: { ...character.appearance },
  skills: { ...character.skills },
})

export const validateCharacterInput = (
  input: CharacterCreatorInput,
  existingNames: string[],
  options: { validateSkills?: boolean } = {},
): Record<string, string> => {
  const errors: Record<string, string> = {}
  const name = input.name.trim()
  if (name.length < 2) errors.name = 'Use at least 2 characters.'
  else if (name.length > 18) errors.name = 'Keep the name to 18 characters.'
  else if (existingNames.some((item) => item.trim().toLowerCase() === name.toLowerCase())) errors.name = 'That name already lives here.'
  if (!input.pronouns.trim()) errors.pronouns = 'Add pronouns or a preferred form of address.'
  if (!Number.isFinite(input.age) || input.age < 21 || input.age > 90) errors.age = 'Residents must be between 21 and 90.'
  if (input.bio.trim().length > 180) errors.bio = 'Keep the bio under 180 characters.'
  if (input.traits.length !== 3) errors.traits = 'Choose exactly three traits.'
  if (options.validateSkills !== false) {
    const skillTotal = Object.values(input.skills).reduce((sum, value) => sum + value, 0)
    if (skillTotal > CREATOR_SKILL_BUDGET) errors.skills = `Spend no more than ${CREATOR_SKILL_BUDGET} starting points.`
    if (Object.values(input.skills).some((value) => value < 0 || value > 5 || !Number.isFinite(value))) errors.skills = 'Starting skills must be between 0 and 5.'
  }
  return errors
}

export const createCharacterId = (name: string, existingIds: CharacterId[]): CharacterId => {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resident'
  if (!existingIds.includes(base)) return base
  let suffix = 2
  while (existingIds.includes(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

export const createCharacterFromInput = (
  input: CharacterCreatorInput,
  id: CharacterId,
  position: [number, number],
  relationships: Record<CharacterId, number>,
): Character => ({
  id,
  name: input.name.trim(),
  pronouns: input.pronouns.trim(),
  age: clamp(Math.round(input.age), 21, 90),
  bio: input.bio.trim(),
  aspiration: input.aspiration,
  traits: [...input.traits],
  color: input.color,
  accent: input.accent,
  skin: input.skin,
  hair: input.hair,
  appearance: normalizeAppearance(input.appearance),
  needs: defaultNeeds(),
  mood: 'Neutral',
  high: 0,
  tolerance: clamp(input.tolerance),
  vibe: 'Clear-headed',
  lastSessionTime: null,
  cooldownUntil: 0,
  recentReaction: `${input.name.trim()} is settling into the rhythm of the loft.`,
  comfortableSolo: input.comfortableSolo,
  comfortableSocial: input.comfortableSocial,
  queue: [],
  currentAction: null,
  autonomy: true,
  relationships: { ...relationships, [id]: 100 },
  skills: { ...input.skills },
  position,
  facing: Math.PI,
  thought: input.aspiration,
  recentKinds: [],
})

export const makeRandomCreatorInput = (): CharacterCreatorInput => {
  const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]
  const shuffledTraits = [...TRAIT_OPTIONS].sort(() => Math.random() - 0.5).slice(0, 3).map((trait) => trait.id)
  const skills = { coding: 0, cooking: 0, wellness: 0, creativity: 0, social: 0 } satisfies Skills
  let points = CREATOR_SKILL_BUDGET
  const skillKeys = Object.keys(skills) as Array<keyof Skills>
  while (points > 0) {
    const key = pick(skillKeys)
    if (skills[key] < 5) {
      skills[key] += 1
      points -= 1
    }
  }
  return {
    ...createDefaultCreatorInput(),
    name: pick(['Avery', 'Riley', 'Sage', 'Lena', 'Micah', 'Zuri', 'Elio', 'Cam', 'Noor', 'Remy']),
    pronouns: pick(PRONOUN_OPTIONS),
    age: 21 + Math.floor(Math.random() * 24),
    bio: pick([
      'A maker with too many tabs open and a soft spot for city lights.',
      'Here for good food, better playlists, and a reasonably clean counter.',
      'A calm presence with a competitive streak and excellent lamp opinions.',
      'Trying to balance ambition, friendship, and one more episode.',
    ]),
    aspiration: pick(ASPIRATION_OPTIONS),
    traits: shuffledTraits,
    tolerance: 15 + Math.floor(Math.random() * 56),
    comfortableSolo: Math.random() > 0.15,
    comfortableSocial: Math.random() > 0.3,
    color: pick(OUTFIT_SWATCHES),
    accent: pick(ACCENT_SWATCHES),
    skin: pick(SKIN_SWATCHES),
    hair: pick(HAIR_SWATCHES),
    appearance: {
      hairStyle: pick(['buzz', 'crop', 'waves', 'bob', 'bun', 'locs', 'mohawk', 'long'] as const),
      bodyBuild: pick(['slim', 'average', 'soft', 'athletic'] as const),
      faceShape: pick(['round', 'oval', 'square', 'heart'] as const),
      accessory: pick(['none', 'glasses', 'earrings', 'headphones'] as const),
      height: 0.9 + Math.random() * 0.2,
      eyeColor: pick(EYE_SWATCHES),
      bottomColor: pick(BOTTOM_SWATCHES),
      shoeColor: pick(BOTTOM_SWATCHES),
    },
    skills,
  }
}

export const createCreatorSessionId = () => uid('creator')
