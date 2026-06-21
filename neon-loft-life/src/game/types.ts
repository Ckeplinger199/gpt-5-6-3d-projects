export type CharacterId = string

export type NeedKey =
  | 'energy'
  | 'hunger'
  | 'hygiene'
  | 'fun'
  | 'social'
  | 'comfort'
  | 'focus'
  | 'stress'

export type SkillKey = 'coding' | 'cooking' | 'wellness' | 'creativity' | 'social'

export type Mood =
  | 'Neutral'
  | 'Happy'
  | 'Focused'
  | 'Inspired'
  | 'Stressed'
  | 'Tired'
  | 'Uncomfortable'
  | 'Relaxed'
  | 'Anxious'
  | 'Silly'
  | 'Couch Locked'

export type HighPhase = 'Sober' | 'Light buzz' | 'High' | 'Very high' | 'Too high'

export type Vibe =
  | 'Clear-headed'
  | 'Curious'
  | 'Relaxed'
  | 'Inspired'
  | 'Chatty'
  | 'Silly'
  | 'Munchies'
  | 'Couch locked'
  | 'Overdid it'
  | 'Uneasy'

export type Needs = Record<NeedKey, number>
export type Skills = Record<SkillKey, number>

export type HairStyle = 'buzz' | 'crop' | 'waves' | 'bob' | 'bun' | 'locs' | 'mohawk' | 'long'
export type BodyBuild = 'slim' | 'average' | 'soft' | 'athletic'
export type FaceShape = 'round' | 'oval' | 'square' | 'heart'
export type AccessoryStyle = 'none' | 'glasses' | 'earrings' | 'headphones'

export interface CharacterAppearance {
  hairStyle: HairStyle
  bodyBuild: BodyBuild
  faceShape: FaceShape
  accessory: AccessoryStyle
  height: number
  eyeColor: string
  bottomColor: string
  shoeColor: string
}

export interface CharacterCreatorInput {
  name: string
  pronouns: string
  age: number
  bio: string
  aspiration: string
  traits: string[]
  tolerance: number
  comfortableSolo: boolean
  comfortableSocial: boolean
  color: string
  accent: string
  skin: string
  hair: string
  appearance: CharacterAppearance
  skills: Skills
}

export type ActionStatus = 'queued' | 'walking' | 'performing'
export type ActionSource = 'player' | 'autonomy'

export interface GameAction {
  id: string
  kind: string
  label: string
  objectId?: string
  targetCharacterId?: CharacterId
  duration: number
  remaining: number
  status: ActionStatus
  source: ActionSource
  path: Array<[number, number]>
  payload?: Record<string, unknown>
  groupId?: string
  leaderId?: CharacterId
}

export interface Character {
  id: CharacterId
  name: string
  pronouns: string
  age: number
  bio: string
  aspiration: string
  traits: string[]
  color: string
  accent: string
  skin: string
  hair: string
  appearance: CharacterAppearance
  needs: Needs
  mood: Mood
  high: number
  tolerance: number
  vibe: Vibe
  lastSessionTime: number | null
  cooldownUntil: number
  recentReaction: string
  comfortableSolo: boolean
  comfortableSocial: boolean
  queue: GameAction[]
  currentAction: GameAction | null
  autonomy: boolean
  relationships: Record<CharacterId, number>
  skills: Skills
  position: [number, number]
  facing: number
  thought: string
  recentKinds: string[]
}

export type ObjectType =
  | 'bed'
  | 'fridge'
  | 'stove'
  | 'counter'
  | 'sofa'
  | 'tv'
  | 'desk'
  | 'shower'
  | 'sink'
  | 'toilet'
  | 'bookshelf'
  | 'plant'
  | 'speaker'
  | 'lamp'
  | 'coffeeTable'
  | 'rug'
  | 'chair'
  | 'sideTable'
  | 'displayStand'
  | 'erig'

export type LedColorName =
  | 'Glacier Blue'
  | 'Ember Red'
  | 'Neon Purple'
  | 'Mint Green'
  | 'Sunset Orange'
  | 'Pearl White'
  | 'Rainbow Cycle'

export type PuffcoCondition = 'pristine' | 'normal' | 'dirty' | 'neglected'

export interface PuffcoState {
  battery: number
  cleanliness: number
  ledColor: LedColorName
  displayMode: boolean
  charging: boolean
  condition: PuffcoCondition
  available: boolean
  recentUsers: CharacterId[]
  location: string
}

export interface GameObjectState {
  on?: boolean
  dirty?: boolean
  made?: boolean
  plantHealth?: number
  warmth?: number
  puffco?: PuffcoState
}

export interface GameObject {
  id: string
  type: ObjectType
  name: string
  description: string
  position: [number, number, number]
  rotation: number
  cost: number
  sellable: boolean
  builtIn?: boolean
  state: GameObjectState
}

export interface CatalogItem {
  catalogId: string
  type: ObjectType
  name: string
  description: string
  category: 'Seating' | 'Surfaces' | 'Electronics' | 'Wellness' | 'Decor' | 'Lights'
  cost: number
}

export interface FeedItem {
  id: string
  time: number
  text: string
  tone: 'neutral' | 'positive' | 'warning' | 'money' | 'high'
}

export interface FloatingText {
  id: string
  text: string
  position: [number, number, number]
  createdAt: number
}

export interface Achievement {
  id: string
  name: string
  description: string
  unlockedAt: number | null
}

export interface Settings {
  globalAutonomy: boolean
  followSelected: boolean
  wallCutaway: boolean
  showLabels: boolean
  showNavigationPaths: boolean
  reduceMotion: boolean
  compactHud: boolean
}

export interface BuildPlacement {
  catalogId: string
  position: [number, number, number]
  rotation: number
  valid: boolean
  movingObjectId?: string
}

export interface GameSnapshot {
  version: number
  characters: Record<CharacterId, Character>
  objects: GameObject[]
  selectedCharacterId: CharacterId
  money: number
  totalMinutes: number
  billsDue: boolean
  lastBilledDay: number
  achievements: Achievement[]
  settings: Settings
  feed: FeedItem[]
}

export interface InteractionDefinition {
  id: string
  label: string
  description: string
  duration: number
  default?: boolean
}

export interface Availability {
  available: boolean
  reason?: string
  warning?: string
}
