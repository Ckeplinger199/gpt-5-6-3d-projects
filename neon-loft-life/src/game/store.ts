import { create } from 'zustand'
import { getInteractionAvailability } from './availability'
import { resolveCompletedAction, type ActionResolutionContext } from './actions'
import {
  DAILY_BILLS,
  GAME_MINUTES_PER_REAL_SECOND,
  MAX_QUEUE,
  NON_BLOCKING_OBJECTS,
  SAVE_KEY,
  SAVE_VERSION,
} from './constants'
import { CATALOG, createInitialSnapshot } from './data'
import {
  MAX_HOUSEHOLD_SIZE,
  createCharacterFromInput,
  createCharacterId,
  normalizeCharacter,
  validateCharacterInput,
} from './characterCreator'
import { getHighPhase, getPuffcoAvailability, decayHighOverTime } from './highSystem'
import { deriveMood } from './moods'
import { decayNeeds, getLowestNeed } from './needs'
import { getDefaultInteraction, INTERACTIONS } from './objects'
import {
  findApproachRoute,
  findInteractionRoute,
  findSpawnPoint,
  getRotatedFootprint,
  isPathWalkable,
  isPlacementValid,
} from './pathfinding'
import type {
  Achievement,
  BuildPlacement,
  CatalogItem,
  Character,
  CharacterId,
  CharacterCreatorInput,
  FeedItem,
  FloatingText,
  GameAction,
  GameObject,
  GameSnapshot,
  ObjectType,
  Settings,
} from './types'
import { clamp, distance2D, getDay, timeOfDay, uid } from './utils'

export type GameSpeed = 0 | 1 | 2 | 4

interface Toast {
  id: string
  text: string
  tone: 'neutral' | 'positive' | 'warning'
}

interface QueueOptions {
  payload?: Record<string, unknown>
  source?: 'player' | 'autonomy'
  forceWarning?: boolean
}

export interface CommandResult {
  ok: boolean
  warning?: string
  reason?: string
}

export interface GameState extends GameSnapshot {
  speed: GameSpeed
  selectedObjectId: string | null
  buildMode: boolean
  buildCategory: CatalogItem['category'] | 'All'
  buildPlacement: BuildPlacement | null
  floatingTexts: FloatingText[]
  toast: Toast | null
  settingsOpen: boolean
  helpOpen: boolean
  cameraAngle: number
  cameraZoom: number
  cameraResetNonce: number
  nextAutonomyAt: number
  lastSavedAt: number | null
  characterCreatorOpen: boolean
  editingCharacterId: CharacterId | null
  speedBeforeCreator: GameSpeed

  tick: (realSeconds: number) => void
  setSpeed: (speed: GameSpeed) => void
  selectCharacter: (characterId: CharacterId) => void
  selectObject: (objectId: string | null) => void
  queueInteraction: (
    characterId: CharacterId,
    objectId: string,
    interactionId: string,
    options?: QueueOptions,
  ) => CommandResult
  queueDefaultInteraction: (objectId: string) => CommandResult
  queueSocial: (characterId: CharacterId, targetId: CharacterId, kind: string) => CommandResult
  cancelCurrentAction: (characterId: CharacterId) => void
  clearQueue: (characterId: CharacterId) => void
  removeQueuedAction: (characterId: CharacterId, actionId: string) => void
  toggleCharacterAutonomy: (characterId: CharacterId) => void
  toggleSetting: (key: keyof Settings) => void
  setSettingsOpen: (open: boolean) => void
  setHelpOpen: (open: boolean) => void
  openCharacterCreator: (characterId?: CharacterId) => void
  closeCharacterCreator: () => void
  commitCharacter: (input: CharacterCreatorInput, replaceCharacterId?: CharacterId) => CommandResult
  removeCharacter: (characterId: CharacterId) => CommandResult
  setToast: (text: string, tone?: Toast['tone']) => void
  dismissToast: () => void
  addFeed: (text: string, tone?: FeedItem['tone']) => void
  saveGame: () => void
  loadGame: () => void
  resetGame: () => void
  toggleBuildMode: () => void
  setBuildCategory: (category: GameState['buildCategory']) => void
  beginPlacement: (catalogId: string) => void
  updatePlacement: (position: [number, number, number]) => void
  rotatePlacement: () => void
  confirmPlacement: () => void
  cancelPlacement: () => void
  moveSelectedObject: () => void
  sellSelectedObject: () => void
  rotateCamera: (direction: -1 | 1) => void
  zoomCamera: (delta: number) => void
  resetCamera: () => void
}

const getCharacterIds = (characters: Record<CharacterId, Character>) => Object.keys(characters) as CharacterId[]

const EXCLUSIVE_OBJECTS: ObjectType[] = ['bed', 'desk', 'shower', 'toilet', 'fridge', 'stove', 'erig']

const cloneAction = (action: GameAction): GameAction => ({
  ...action,
  path: action.path.map((point) => [...point] as [number, number]),
  payload: action.payload ? { ...action.payload } : undefined,
})

const cloneCharacter = (character: Character): Character => ({
  ...character,
  needs: { ...character.needs },
  skills: { ...character.skills },
  relationships: { ...character.relationships },
  queue: character.queue.map(cloneAction),
  currentAction: character.currentAction ? cloneAction(character.currentAction) : null,
  position: [...character.position],
  recentKinds: [...character.recentKinds],
  traits: [...character.traits],
  appearance: { ...character.appearance },
})

const cloneObject = (object: GameObject): GameObject => ({
  ...object,
  position: [...object.position],
  state: {
    ...object.state,
    puffco: object.state.puffco
      ? { ...object.state.puffco, recentUsers: [...object.state.puffco.recentUsers] }
      : undefined,
  },
})

const cloneAchievement = (achievement: Achievement): Achievement => ({ ...achievement })

const makeAction = (
  kind: string,
  label: string,
  duration: number,
  source: 'player' | 'autonomy',
  objectId?: string,
  payload?: Record<string, unknown>,
): GameAction => ({
  id: uid('action'),
  kind,
  label,
  objectId,
  duration,
  remaining: duration,
  status: 'queued',
  source,
  path: [],
  payload,
})

const addFeedMutable = (
  feed: FeedItem[],
  totalMinutes: number,
  text: string,
  tone: FeedItem['tone'] = 'neutral',
) => {
  feed.unshift({ id: uid('feed'), time: totalMinutes, text, tone })
  if (feed.length > 50) feed.length = 50
}

const unlockMutable = (
  achievements: Achievement[],
  feed: FeedItem[],
  totalMinutes: number,
  id: string,
) => {
  const achievement = achievements.find((item) => item.id === id)
  if (!achievement || achievement.unlockedAt !== null) return
  achievement.unlockedAt = totalMinutes
  addFeedMutable(feed, totalMinutes, `Achievement unlocked: ${achievement.name}.`, 'positive')
}

const createEphemeralState = () => ({
  speed: 1 as GameSpeed,
  selectedObjectId: null as string | null,
  buildMode: false,
  buildCategory: 'All' as GameState['buildCategory'],
  buildPlacement: null as BuildPlacement | null,
  floatingTexts: [] as FloatingText[],
  toast: null as Toast | null,
  settingsOpen: false,
  helpOpen: false,
  cameraAngle: Math.PI / 4,
  cameraZoom: 52,
  cameraResetNonce: 0,
  nextAutonomyAt: 552,
  lastSavedAt: null as number | null,
  characterCreatorOpen: false,
  editingCharacterId: null as CharacterId | null,
  speedBeforeCreator: 1 as GameSpeed,
})

const normalizeLoadedSnapshot = (value: unknown): GameSnapshot => {
  if (!value || typeof value !== 'object') throw new Error('Save data is not an object')
  const candidate = value as Partial<GameSnapshot>
  if (candidate.version !== 1 && candidate.version !== SAVE_VERSION) throw new Error('Unsupported save version')
  if (!candidate.characters || typeof candidate.characters !== 'object' || !Object.keys(candidate.characters).length) {
    throw new Error('Save is missing household characters')
  }
  if (!Array.isArray(candidate.objects) || !Array.isArray(candidate.achievements)) {
    throw new Error('Save is missing world data')
  }

  const initial = createInitialSnapshot()
  const rawCharacters = candidate.characters as Record<CharacterId, Partial<Character>>
  const characters = Object.fromEntries(Object.entries(rawCharacters).map(([id, raw]) => {
    const fallback = initial.characters[id] ?? initial.characters.nova
    const merged = normalizeCharacter({
      ...fallback,
      ...raw,
      id,
      needs: { ...fallback.needs, ...raw.needs },
      skills: { ...fallback.skills, ...raw.skills },
      relationships: { ...fallback.relationships, ...raw.relationships },
      appearance: { ...fallback.appearance, ...raw.appearance },
      queue: Array.isArray(raw.queue) ? raw.queue : [],
      currentAction: raw.currentAction ?? null,
      recentKinds: Array.isArray(raw.recentKinds) ? raw.recentKinds : [],
      traits: Array.isArray(raw.traits) ? raw.traits : fallback.traits,
    } as Character)
    return [id, merged]
  })) as Record<CharacterId, Character>
  const characterIds = getCharacterIds(characters)
  characterIds.forEach((id) => {
    const character = characters[id]
    character.relationships = Object.fromEntries(characterIds.map((otherId) => [
      otherId,
      otherId === id ? 100 : clamp(character.relationships[otherId] ?? characters[otherId].relationships[id] ?? 55),
    ]))
  })

  const selectedCharacterId = candidate.selectedCharacterId && characters[candidate.selectedCharacterId]
    ? candidate.selectedCharacterId
    : characterIds[0]

  return {
    version: SAVE_VERSION,
    characters,
    objects: candidate.objects.map(cloneObject),
    selectedCharacterId,
    money: typeof candidate.money === 'number' ? candidate.money : initial.money,
    totalMinutes: typeof candidate.totalMinutes === 'number' ? candidate.totalMinutes : initial.totalMinutes,
    billsDue: Boolean(candidate.billsDue),
    lastBilledDay: typeof candidate.lastBilledDay === 'number' ? candidate.lastBilledDay : 1,
    achievements: candidate.achievements,
    settings: { ...initial.settings, ...candidate.settings },
    feed: Array.isArray(candidate.feed) ? candidate.feed.slice(0, 50) : initial.feed,
  }
}

const getCatalogState = (type: ObjectType) => {
  if (type === 'plant') return { plantHealth: 100 }
  if (type === 'speaker' || type === 'lamp' || type === 'displayStand') return { on: false, warmth: type === 'lamp' ? 68 : undefined }
  return {}
}

const advanceAlongPath = (
  character: Character,
  action: GameAction,
  movementBudget: number,
): { arrived: boolean; position: [number, number]; path: Array<[number, number]>; facing: number } => {
  let position: [number, number] = [...character.position]
  const path = action.path.map((point) => [...point] as [number, number])
  let budget = movementBudget
  let facing = character.facing

  while (path.length && distance2D(position, path[0]) < 0.08) path.shift()
  while (path.length && budget > 0) {
    const target = path[0]
    const distance = distance2D(position, target)
    if (distance <= budget) {
      if (distance > 0.001) facing = Math.atan2(target[0] - position[0], target[1] - position[1])
      position = target
      budget -= distance
      path.shift()
    } else {
      const ratio = budget / distance
      facing = Math.atan2(target[0] - position[0], target[1] - position[1])
      position = [
        position[0] + (target[0] - position[0]) * ratio,
        position[1] + (target[1] - position[1]) * ratio,
      ]
      budget = 0
    }
  }

  return { arrived: path.length === 0, position, path, facing }
}

const isObjectBusy = (
  object: GameObject,
  characters: Record<CharacterId, Character>,
  requestingCharacterId: CharacterId,
  action: GameAction,
) => {
  if (!EXCLUSIVE_OBJECTS.includes(object.type)) return false
  return getCharacterIds(characters).some((id) => {
    if (id === requestingCharacterId) return false
    const current = characters[id].currentAction
    if (!current || current.objectId !== object.id) return false
    if (action.groupId && current.groupId === action.groupId) return false
    return true
  })
}

const isWorldPoint = (value: unknown): value is [number, number] =>
  Array.isArray(value) && value.length === 2 && value.every((item) => typeof item === 'number' && Number.isFinite(item))

const getReservedTargets = (
  characters: Record<CharacterId, Character>,
  requestingCharacterId: CharacterId,
) => getCharacterIds(characters).flatMap((id) => {
  if (id === requestingCharacterId) return []
  const character = characters[id]
  const target = character.currentAction?.payload?.targetAtStart
  return [isWorldPoint(target) ? target : character.position]
})

const planActionRoute = (
  character: Character,
  action: GameAction,
  characters: Record<CharacterId, Character>,
  objects: GameObject[],
) => {
  const occupied = getReservedTargets(characters, character.id)
  if (action.objectId) {
    const object = objects.find((item) => item.id === action.objectId)
    if (!object) return null
    return findInteractionRoute(character.position, object, objects, occupied)
  }
  if (action.targetCharacterId) {
    const target = characters[action.targetCharacterId]
    if (!target) return null
    return findApproachRoute(character.position, target.position, objects, occupied)
  }
  return { path: [] as Array<[number, number]>, target: [...character.position] as [number, number], cost: 0 }
}

const applyPlannedRoute = (
  action: GameAction,
  route: NonNullable<ReturnType<typeof planActionRoute>>,
  totalMinutes: number,
  object?: GameObject,
  targetCharacter?: Character,
) => {
  action.path = route.path.map((point) => [...point] as [number, number])
  action.status = action.path.length ? 'walking' : 'performing'
  action.payload = {
    ...action.payload,
    targetAtStart: [...route.target] as [number, number],
    objectPositionAtPlan: object ? [object.position[0], object.position[2]] : undefined,
    targetCharacterPositionAtPlan: targetCharacter ? [...targetCharacter.position] as [number, number] : undefined,
    routeCheckAt: totalMinutes + 2.5,
    routeAttempts: Number(action.payload?.routeAttempts ?? 0),
  }
}

const markRoutesDirty = (characters: Record<CharacterId, Character>) => {
  getCharacterIds(characters).forEach((id) => {
    const character = characters[id]
    if (!character.currentAction) return
    character.currentAction.payload = { ...character.currentAction.payload, routeCheckAt: 0 }
  })
}

const faceInteractionTarget = (
  character: Character,
  action: GameAction,
  characters: Record<CharacterId, Character>,
  objects: GameObject[],
) => {
  const object = action.objectId ? objects.find((item) => item.id === action.objectId) : undefined
  const target = action.targetCharacterId ? characters[action.targetCharacterId] : undefined
  const point: [number, number] | null = object
    ? [object.position[0], object.position[2]]
    : target
      ? target.position
      : null
  if (!point || distance2D(character.position, point) < 0.001) return
  character.facing = Math.atan2(point[0] - character.position[0], point[1] - character.position[1])
}


const enqueueAutonomyAction = (
  context: ActionResolutionContext,
  characterId: CharacterId,
  objectType: ObjectType,
  interactionId: string,
) => {
  const character = context.characters[characterId]
  const object = context.objects.find((item) => item.type === objectType)
  if (!object || character.queue.length >= MAX_QUEUE || character.currentAction) return false
  const interaction = INTERACTIONS[objectType].find((item) => item.id === interactionId) ?? getDefaultInteraction(objectType)
  const availability = getInteractionAvailability(character, object, interaction.id, context.totalMinutes, context.billsDue)
  if (!availability.available || availability.warning) return false
  if (character.recentKinds[0] === interaction.id) return false
  character.queue.push(makeAction(interaction.id, interaction.label, interaction.duration, 'autonomy', object.id))
  return true
}

const runAutonomy = (context: ActionResolutionContext, settings: Settings) => {
  if (!settings.globalAutonomy) return
  const tod = timeOfDay(context.totalMinutes)

  getCharacterIds(context.characters).forEach((id) => {
    const character = context.characters[id]
    if (!character.autonomy || character.currentAction || character.queue.length) return
    const phase = getHighPhase(character)
    const lowest = getLowestNeed(character.needs)[0]

    if (phase === 'Too high') {
      if (character.needs.hunger < 78 && enqueueAutonomyAction(context, id, 'fridge', 'snack')) return
      if (character.needs.hygiene < 58 && enqueueAutonomyAction(context, id, 'shower', 'shower')) return
      if (character.needs.energy < 44 && enqueueAutonomyAction(context, id, 'bed', 'sleep')) return
      enqueueAutonomyAction(context, id, 'sofa', 'relax')
      return
    }
    if (phase === 'Very high') {
      if (character.needs.hunger < 72 && enqueueAutonomyAction(context, id, 'fridge', 'snack')) return
      if (character.needs.fun < 82 && enqueueAutonomyAction(context, id, 'tv', 'watchTv')) return
      enqueueAutonomyAction(context, id, 'sofa', 'relax')
      return
    }

    if (lowest === 'hunger' && character.needs.hunger < 48) {
      if (enqueueAutonomyAction(context, id, 'fridge', character.skills.cooking >= 3 ? 'cookSimple' : 'snack')) return
    }
    if (lowest === 'energy' && character.needs.energy < 36) {
      if (enqueueAutonomyAction(context, id, 'bed', tod === 'night' ? 'sleep' : 'nap')) return
    }
    if (lowest === 'hygiene' && character.needs.hygiene < 42) {
      if (enqueueAutonomyAction(context, id, 'shower', 'shower')) return
    }
    if (character.needs.stress > 62) {
      const rig = context.objects.find((item) => item.type === 'erig')
      const suitableForSession =
        rig &&
        character.high < 12 &&
        character.cooldownUntil <= context.totalMinutes &&
        !(character.traits.includes('Anxious') && character.needs.stress > 72) &&
        getPuffcoAvailability(character, rig, context.totalMinutes).available &&
        (Math.floor(context.totalMinutes / 12) + id.length) % 3 === 0
      if (suitableForSession && enqueueAutonomyAction(context, id, 'erig', 'soloSession')) return
      if (enqueueAutonomyAction(context, id, 'sofa', 'relax')) return
      if (enqueueAutonomyAction(context, id, 'bookshelf', 'readBook')) return
    }
    if (character.needs.fun < 46) {
      if (character.traits.includes('Music Lover') && enqueueAutonomyAction(context, id, 'speaker', 'dance')) return
      if (enqueueAutonomyAction(context, id, 'tv', 'watchTv')) return
    }
    if (character.needs.social < 38) {
      const target = getCharacterIds(context.characters)
        .filter((otherId) => otherId !== id)
        .sort((a, b) => (character.relationships[b] ?? 50) - (character.relationships[a] ?? 50))[0]
      if (target) {
        const action = makeAction('chat', `Chat with ${context.characters[target].name}`, 18, 'autonomy')
        action.targetCharacterId = target
        character.queue.push(action)
        return
      }
    }
    if (tod === 'night' && character.needs.energy < 68) {
      if (enqueueAutonomyAction(context, id, 'bed', 'sleep')) return
    }
    if (tod === 'morning' && character.needs.hygiene < 74) {
      if (enqueueAutonomyAction(context, id, 'shower', 'shower')) return
    }
    if (tod === 'afternoon' && character.needs.focus > 58 && phase !== 'High') {
      if (enqueueAutonomyAction(context, id, 'desk', character.traits.includes('Techie') ? 'workGig' : 'practiceCoding')) return
    }
    if (tod === 'evening') {
      const rig = context.objects.find((item) => item.type === 'erig')
      const suitableForSession =
        rig &&
        character.high < 8 &&
        character.cooldownUntil <= context.totalMinutes &&
        getPuffcoAvailability(character, rig, context.totalMinutes).available &&
        (Math.floor(context.totalMinutes / 15) + id.charCodeAt(0)) % 5 === 0
      if (suitableForSession && enqueueAutonomyAction(context, id, 'erig', 'soloSession')) return
      if (character.traits.includes('Music Lover') && enqueueAutonomyAction(context, id, 'speaker', 'playMusic')) return
      enqueueAutonomyAction(context, id, 'sofa', 'relax')
      return
    }

    const fallback: Array<[ObjectType, string]> = [
      ['bookshelf', 'readBook'],
      ['plant', 'waterPlant'],
      ['sofa', 'relax'],
      ['desk', 'practiceCoding'],
    ]
    const choice = fallback[(Math.floor(context.totalMinutes / 20) + id.length) % fallback.length]
    enqueueAutonomyAction(context, id, choice[0], choice[1])
  })
}

const cloneCharactersRecord = (characters: Record<CharacterId, Character>) => Object.fromEntries(
  getCharacterIds(characters).map((id) => [id, cloneCharacter(characters[id])]),
) as Record<CharacterId, Character>

const actionReferencesCharacter = (action: GameAction, characterId: CharacterId) => {
  const participants = Array.isArray(action.payload?.participants) ? action.payload?.participants as CharacterId[] : []
  return action.targetCharacterId === characterId || action.leaderId === characterId || participants.includes(characterId)
}

const removeCharacterReferences = (
  characters: Record<CharacterId, Character>,
  removedId: CharacterId,
) => {
  getCharacterIds(characters).forEach((id) => {
    const character = characters[id]
    delete character.relationships[removedId]
    if (character.currentAction && actionReferencesCharacter(character.currentAction, removedId)) character.currentAction = null
    character.queue = character.queue.filter((action) => !actionReferencesCharacter(action, removedId))
  })
}

const updateCharacterFromCreator = (character: Character, input: CharacterCreatorInput): Character => normalizeCharacter({
  ...character,
  name: input.name.trim(),
  pronouns: input.pronouns.trim(),
  age: clamp(Math.round(input.age), 21, 90),
  bio: input.bio.trim(),
  aspiration: input.aspiration,
  traits: [...input.traits],
  tolerance: character.tolerance,
  comfortableSolo: input.comfortableSolo,
  comfortableSocial: input.comfortableSocial,
  color: input.color,
  accent: input.accent,
  skin: input.skin,
  hair: input.hair,
  appearance: { ...input.appearance },
  skills: { ...character.skills },
})

const isPlacementClearOfCharacters = (
  position: [number, number, number],
  type: ObjectType,
  rotation: number,
  characters: Record<CharacterId, Character>,
) => {
  if (NON_BLOCKING_OBJECTS.includes(type)) return true
  const [width, depth] = getRotatedFootprint({ type, rotation })
  return getCharacterIds(characters).every((id) => {
    const [x, z] = characters[id].position
    return Math.abs(x - position[0]) > width / 2 + 0.32 || Math.abs(z - position[2]) > depth / 2 + 0.32
  })
}

const createStoreState = () => ({ ...createInitialSnapshot(), ...createEphemeralState() })

export const useGameStore = create<GameState>((set, get) => ({
  ...createStoreState(),

  tick: (realSeconds) =>
    set((state) => {
      const floatingTexts = state.floatingTexts.filter((item) => Date.now() - item.createdAt < 1800)
      if (state.speed === 0 || realSeconds <= 0) {
        return floatingTexts.length === state.floatingTexts.length ? {} : { floatingTexts }
      }

      const deltaGameMinutes = realSeconds * GAME_MINUTES_PER_REAL_SECOND * state.speed
      const totalMinutes = state.totalMinutes + deltaGameMinutes
      const feed = state.feed.map((item) => ({ ...item }))
      const achievements = state.achievements.map(cloneAchievement)
      const objects = state.objects.map(cloneObject)
      const characters = Object.fromEntries(
        getCharacterIds(state.characters).map((id) => [id, cloneCharacter(state.characters[id])]),
      ) as Record<CharacterId, Character>
      const context: ActionResolutionContext = {
        characters,
        objects,
        money: state.money,
        billsDue: state.billsDue,
        totalMinutes,
        feed,
        floatingTexts: [...floatingTexts],
        achievements,
      }

      let lastBilledDay = state.lastBilledDay
      const day = getDay(totalMinutes)
      if (day > lastBilledDay) {
        lastBilledDay = day
        context.billsDue = true
        addFeedMutable(context.feed, totalMinutes, `Day ${day} started. Household bills are due: $${DAILY_BILLS}.`, 'money')
      }

      context.objects.forEach((object) => {
        if (object.state.puffco) {
          const rig = object.state.puffco
          const wasBelowFull = rig.battery < 100
          if (rig.charging) {
            rig.battery = clamp(rig.battery + deltaGameMinutes * 0.34)
            if (rig.battery >= 100) {
              rig.battery = 100
              rig.charging = false
              if (wasBelowFull) {
                addFeedMutable(context.feed, totalMinutes, 'The Peak is fully charged.', 'high')
                unlockMutable(context.achievements, context.feed, totalMinutes, 'fully-charged')
              }
            }
          } else if (rig.displayMode) {
            rig.battery = clamp(rig.battery - deltaGameMinutes * 0.009)
          }
          rig.condition =
            rig.cleanliness >= 82 ? 'pristine' : rig.cleanliness >= 45 ? 'normal' : rig.cleanliness >= 18 ? 'dirty' : 'neglected'
        }
        if (object.type === 'plant') {
          object.state.plantHealth = clamp((object.state.plantHealth ?? 70) - deltaGameMinutes * 0.007)
        }
      })

      getCharacterIds(context.characters).forEach((id) => {
        let character = context.characters[id]
        character.needs = decayNeeds(character, deltaGameMinutes)
        character = decayHighOverTime(character, deltaGameMinutes)
        if (character.lastSessionTime !== null && totalMinutes - character.lastSessionTime > 2880) {
          character.tolerance = clamp(character.tolerance - deltaGameMinutes * 0.002)
        }
        context.characters[id] = character

        if (!character.currentAction && character.queue.length) {
          const next = character.queue[0]
          const object = next.objectId ? context.objects.find((item) => item.id === next.objectId) : undefined
          const targetCharacter = next.targetCharacterId ? context.characters[next.targetCharacterId] : undefined
          if (next.objectId && !object) {
            character.queue.shift()
            addFeedMutable(context.feed, totalMinutes, `${character.name}'s queued action was canceled because the object is gone.`, 'warning')
          } else if (next.targetCharacterId && !targetCharacter) {
            character.queue.shift()
            addFeedMutable(context.feed, totalMinutes, `${character.name}'s social action was canceled because that loftmate is gone.`, 'warning')
          } else if (!object || !isObjectBusy(object, context.characters, id, next)) {
            character.queue.shift()
            const action: GameAction = {
              ...next,
              path: [],
              remaining: next.duration,
              status: 'queued',
              payload: { ...next.payload, routeAttempts: 0 },
            }
            const route = planActionRoute(character, action, context.characters, context.objects)
            if (!route) {
              addFeedMutable(
                context.feed,
                totalMinutes,
                `${object?.name ?? targetCharacter?.name ?? 'That interaction'} is blocked. Build/Buy may be closing every usable approach.`,
                'warning',
              )
              character.recentReaction = `No clear route to ${object?.name ?? targetCharacter?.name ?? 'that action'}.`
              character.thought = 'That route is blocked'
            } else {
              applyPlannedRoute(action, route, totalMinutes, object, targetCharacter)
              character.currentAction = action
              character.thought = action.status === 'walking' ? `Heading to ${action.label.toLowerCase()}` : action.label
            }
          }
        }

        const action = character.currentAction
        if (!action) return

        const object = action.objectId ? context.objects.find((item) => item.id === action.objectId) : undefined
        const targetCharacter = action.targetCharacterId ? context.characters[action.targetCharacterId] : undefined
        if (action.objectId && !object) {
          character.currentAction = null
          addFeedMutable(context.feed, totalMinutes, `${character.name}'s action was canceled because the object is gone.`, 'warning')
          return
        }
        if (action.targetCharacterId && !targetCharacter) {
          character.currentAction = null
          addFeedMutable(context.feed, totalMinutes, `${character.name}'s social action ended because that loftmate is gone.`, 'warning')
          return
        }

        const routeCheckAt = Number(action.payload?.routeCheckAt ?? 0)
        if (totalMinutes >= routeCheckAt) {
          const objectPositionAtPlan = action.payload?.objectPositionAtPlan
          const targetCharacterPositionAtPlan = action.payload?.targetCharacterPositionAtPlan
          const objectMoved = Boolean(
            object && isWorldPoint(objectPositionAtPlan) &&
            distance2D([object.position[0], object.position[2]], objectPositionAtPlan) > 0.24,
          )
          const targetMoved = Boolean(
            targetCharacter && isWorldPoint(targetCharacterPositionAtPlan) &&
            distance2D(targetCharacter.position, targetCharacterPositionAtPlan) > 0.62,
          )
          const routeBlocked = action.status === 'walking' && !isPathWalkable(character.position, action.path, context.objects)
          if (objectMoved || targetMoved || routeBlocked || action.payload?.routeDirty === true) {
            const route = planActionRoute(character, action, context.characters, context.objects)
            if (!route) {
              character.currentAction = null
              character.recentReaction = `${character.name} could not find another route.`
              character.thought = 'No way through'
              addFeedMutable(
                context.feed,
                totalMinutes,
                `${object?.name ?? targetCharacter?.name ?? action.label} became unreachable. ${character.name} canceled the action cleanly.`,
                'warning',
              )
              return
            }
            applyPlannedRoute(action, route, totalMinutes, object, targetCharacter)
            action.payload = {
              ...action.payload,
              routeDirty: false,
              routeAttempts: Number(action.payload?.routeAttempts ?? 0) + 1,
            }
            character.thought = action.status === 'walking' ? `Finding another way to ${action.label.toLowerCase()}` : action.label
          } else {
            action.payload = { ...action.payload, routeCheckAt: totalMinutes + 2.5 }
          }
        }

        if (action.status === 'walking') {
          const slow = getHighPhase(character) === 'Very high' || getHighPhase(character) === 'Too high'
          const movementBudget = realSeconds * state.speed * (slow ? 0.82 : 1.48)
          const movement = advanceAlongPath(character, action, movementBudget)
          character.position = movement.position
          character.facing = movement.facing
          action.path = movement.path
          if (movement.arrived) {
            action.status = 'performing'
            faceInteractionTarget(character, action, context.characters, context.objects)
            character.thought = action.label
          }
        } else if (action.status === 'performing') {
          faceInteractionTarget(character, action, context.characters, context.objects)
          action.remaining -= deltaGameMinutes
          if (action.remaining <= 0) {
            character.currentAction = null
            resolveCompletedAction(context, id, action)
          }
        }
      })

      getCharacterIds(context.characters).forEach((id) => {
        const character = context.characters[id]
        const oldPhase = getHighPhase(state.characters[id])
        const newPhase = getHighPhase(character)
        const derived = deriveMood(character)
        character.mood = derived.mood
        character.vibe = derived.vibe
        if (oldPhase !== newPhase && newPhase === 'Too high') {
          addFeedMutable(context.feed, totalMinutes, `${character.name} is too high and is prioritizing recovery.`, 'warning')
        }
        if (oldPhase !== newPhase && newPhase === 'Sober') {
          character.recentReaction = `${character.name} feels clear-headed again.`
        }
      })

      let nextAutonomyAt = state.nextAutonomyAt
      if (totalMinutes >= nextAutonomyAt) {
        runAutonomy(context, state.settings)
        nextAutonomyAt = totalMinutes + 13
      }

      const rigBusy = context.objects.find((object) => object.type === 'erig')
      if (rigBusy?.state.puffco) {
        rigBusy.state.puffco.available = !getCharacterIds(context.characters).some(
          (id) => context.characters[id].currentAction?.objectId === rigBusy.id,
        )
      }

      return {
        totalMinutes,
        characters: context.characters,
        objects: context.objects,
        money: context.money,
        billsDue: context.billsDue,
        lastBilledDay,
        feed: context.feed,
        achievements: context.achievements,
        floatingTexts: context.floatingTexts,
        nextAutonomyAt,
      }
    }),

  setSpeed: (speed) => set({ speed }),

  selectCharacter: (selectedCharacterId) => set((state) => state.characters[selectedCharacterId] ? { selectedCharacterId, selectedObjectId: null } : {}),

  selectObject: (selectedObjectId) => set({ selectedObjectId }),

  queueInteraction: (characterId, objectId, interactionId, options = {}) => {
    const state = get()
    if (state.buildMode) return { ok: false, reason: 'Exit Build/Buy mode before queuing life actions.' }
    const character = state.characters[characterId]
    const object = state.objects.find((item) => item.id === objectId)
    if (!character) return { ok: false, reason: 'That resident is no longer in the household.' }
    if (!object) return { ok: false, reason: 'That object is no longer available.' }
    const interaction = INTERACTIONS[object.type].find((item) => item.id === interactionId) ?? null
    if (!interaction) return { ok: false, reason: 'That interaction is unavailable.' }
    if (character.queue.length >= MAX_QUEUE) return { ok: false, reason: `${character.name}'s action queue is full.` }

    const availability = getInteractionAvailability(character, object, interactionId, state.totalMinutes, state.billsDue)
    if (!availability.available) {
      state.setToast(availability.reason ?? 'That action is unavailable.', 'warning')
      state.addFeed(availability.reason ?? 'That action is unavailable.', 'warning')
      return { ok: false, reason: availability.reason }
    }
    if (availability.warning && !options.forceWarning) return { ok: false, warning: availability.warning }

    if (interactionId === 'groupSession') {
      const candidates = getCharacterIds(state.characters).filter((id) => {
        if (id === characterId) return false
        const candidate = state.characters[id]
        const relationship = character.relationships[id] ?? 50
        return (
          !candidate.currentAction &&
          candidate.queue.length < MAX_QUEUE &&
          candidate.high < 76 &&
          candidate.cooldownUntil <= state.totalMinutes &&
          (candidate.comfortableSocial || relationship >= 70) &&
          getPuffcoAvailability(candidate, object, state.totalMinutes).available
        )
      })
      if (!candidates.length) {
        const message = 'No roommate is ready to join a group session right now.'
        state.setToast(message, 'warning')
        return { ok: false, reason: message }
      }
      const participants = [characterId, ...candidates]
      const groupId = uid('group')
      set((current) => {
        const characters = Object.fromEntries(
          getCharacterIds(current.characters).map((id) => [id, cloneCharacter(current.characters[id])]),
        ) as Record<CharacterId, Character>
        participants.forEach((id) => {
          const action = makeAction('groupSession', 'Group Session', 34, options.source ?? 'player', objectId, {
            participants,
          })
          action.groupId = groupId
          action.leaderId = characterId
          characters[id].queue.push(action)
        })
        const feed = [...current.feed]
        const sitOuts = getCharacterIds(current.characters).filter((id) => !participants.includes(id))
        sitOuts.forEach((id) => {
          addFeedMutable(feed, current.totalMinutes, `${characters[id].name} decided to sit this one out.`, 'neutral')
        })
        return { characters, feed }
      })
      return { ok: true }
    }

    set((current) => {
      const characters = { ...current.characters, [characterId]: cloneCharacter(current.characters[characterId]) }
      characters[characterId].queue.push(
        makeAction(
          interactionId,
          interaction.label,
          interaction.duration,
          options.source ?? 'player',
          objectId,
          options.payload,
        ),
      )
      return { characters }
    })
    return { ok: true }
  },

  queueDefaultInteraction: (objectId) => {
    const state = get()
    const object = state.objects.find((item) => item.id === objectId)
    if (!object) return { ok: false, reason: 'Object not found.' }
    const interaction = getDefaultInteraction(object.type)
    return state.queueInteraction(state.selectedCharacterId, objectId, interaction.id)
  },

  queueSocial: (characterId, targetId, kind) => {
    const state = get()
    const character = state.characters[characterId]
    const target = state.characters[targetId]
    if (!character || !target || characterId === targetId) return { ok: false, reason: 'Choose another roommate.' }
    if (character.queue.length >= MAX_QUEUE) return { ok: false, reason: `${character.name}'s queue is full.` }
    const definitions: Record<string, [string, number]> = {
      chat: [`Chat with ${target.name}`, 18],
      joke: [`Tell ${target.name} a Joke`, 16],
      vent: [`Vent to ${target.name}`, 24],
      comfortCharacter: [`Comfort ${target.name}`, 22],
      danceTogether: [`Dance with ${target.name}`, 30],
    }
    const definition = definitions[kind]
    if (!definition) return { ok: false, reason: 'Unknown social interaction.' }
    set((current) => {
      const characters = { ...current.characters, [characterId]: cloneCharacter(current.characters[characterId]) }
      const action = makeAction(kind, definition[0], definition[1], 'player')
      action.targetCharacterId = targetId
      characters[characterId].queue.push(action)
      return { characters }
    })
    return { ok: true }
  },

  cancelCurrentAction: (characterId) =>
    set((state) => {
      if (!state.characters[characterId]) return {}
      const characters = { ...state.characters, [characterId]: cloneCharacter(state.characters[characterId]) }
      const action = characters[characterId].currentAction
      if (!action) return {}
      characters[characterId].currentAction = null
      const feed = [...state.feed]
      addFeedMutable(feed, state.totalMinutes, `${characters[characterId].name} canceled ${action.label.toLowerCase()}.`, 'warning')
      return { characters, feed }
    }),

  clearQueue: (characterId) =>
    set((state) => {
      if (!state.characters[characterId]) return {}
      const characters = { ...state.characters, [characterId]: cloneCharacter(state.characters[characterId]) }
      characters[characterId].queue = []
      return { characters }
    }),

  removeQueuedAction: (characterId, actionId) =>
    set((state) => {
      if (!state.characters[characterId]) return {}
      const characters = { ...state.characters, [characterId]: cloneCharacter(state.characters[characterId]) }
      characters[characterId].queue = characters[characterId].queue.filter((action) => action.id !== actionId)
      return { characters }
    }),

  toggleCharacterAutonomy: (characterId) =>
    set((state) => {
      if (!state.characters[characterId]) return {}
      const characters = { ...state.characters, [characterId]: cloneCharacter(state.characters[characterId]) }
      characters[characterId].autonomy = !characters[characterId].autonomy
      return { characters }
    }),

  toggleSetting: (key) =>
    set((state) => ({ settings: { ...state.settings, [key]: !state.settings[key] } })),

  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),

  openCharacterCreator: (characterId) =>
    set((state) => ({
      characterCreatorOpen: true,
      editingCharacterId: characterId && state.characters[characterId] ? characterId : null,
      speedBeforeCreator: state.speed === 0 ? state.speedBeforeCreator || 1 : state.speed,
      speed: 0,
      settingsOpen: false,
      helpOpen: false,
      buildMode: false,
      buildPlacement: null,
      selectedObjectId: null,
    })),

  closeCharacterCreator: () =>
    set((state) => ({
      characterCreatorOpen: false,
      editingCharacterId: null,
      speed: state.speedBeforeCreator || 1,
    })),

  commitCharacter: (input, replaceCharacterId) => {
    const state = get()
    const editingId = state.editingCharacterId && state.characters[state.editingCharacterId]
      ? state.editingCharacterId
      : null
    const replaceId = editingId ? undefined : replaceCharacterId
    const excluded = new Set([editingId, replaceId].filter(Boolean) as CharacterId[])
    const existingNames = getCharacterIds(state.characters)
      .filter((id) => !excluded.has(id))
      .map((id) => state.characters[id].name)
    const errors = validateCharacterInput(input, existingNames, { validateSkills: !editingId })
    const firstError = Object.values(errors)[0]
    if (firstError) return { ok: false, reason: firstError }

    if (editingId) {
      set((current) => {
        const characters = cloneCharactersRecord(current.characters)
        characters[editingId] = updateCharacterFromCreator(characters[editingId], input)
        const feed = [...current.feed]
        addFeedMutable(feed, current.totalMinutes, `${input.name.trim()}'s character profile and look were updated.`, 'positive')
        return {
          characters,
          selectedCharacterId: editingId,
          characterCreatorOpen: false,
          editingCharacterId: null,
          speed: current.speedBeforeCreator || 1,
          feed,
          toast: { id: uid('toast'), text: `${input.name.trim()} is ready.`, tone: 'positive' },
        }
      })
      return { ok: true }
    }

    const characterIds = getCharacterIds(state.characters)
    if (replaceId && !state.characters[replaceId]) return { ok: false, reason: 'Choose a valid household member to replace.' }
    if (!replaceId && characterIds.length >= MAX_HOUSEHOLD_SIZE) {
      return { ok: false, reason: `The loft supports up to ${MAX_HOUSEHOLD_SIZE} residents. Choose someone to replace.` }
    }

    const occupied = characterIds.filter((id) => id !== replaceId).map((id) => state.characters[id].position)
    const spawn = replaceId ? state.characters[replaceId].position : findSpawnPoint(state.objects, occupied)
    if (!spawn) return { ok: false, reason: 'No safe spawn point is open. Move a little furniture and try again.' }

    const remainingIds = characterIds.filter((id) => id !== replaceId)
    const newId = createCharacterId(input.name, remainingIds)
    const relationshipBase = input.traits.includes('Social') ? 64 : input.traits.includes('Chill') ? 59 : 54
    const relationships = Object.fromEntries(remainingIds.map((id) => [id, relationshipBase]))
    const newCharacter = createCharacterFromInput(input, newId, [...spawn], relationships)

    set((current) => {
      const characters = cloneCharactersRecord(current.characters)
      let replacedName: string | null = null
      if (replaceId && characters[replaceId]) {
        replacedName = characters[replaceId].name
        delete characters[replaceId]
        removeCharacterReferences(characters, replaceId)
      }
      getCharacterIds(characters).forEach((id) => {
        characters[id].relationships[newId] = relationshipBase
      })
      characters[newId] = newCharacter
      markRoutesDirty(characters)
      const objects = current.objects.map((object) => {
        const clone = cloneObject(object)
        if (replaceId && clone.state.puffco) {
          clone.state.puffco.recentUsers = clone.state.puffco.recentUsers.filter((id) => id !== replaceId)
        }
        return clone
      })
      const feed = [...current.feed]
      addFeedMutable(
        feed,
        current.totalMinutes,
        replacedName
          ? `${replacedName} moved out; ${newCharacter.name} moved into the Neon Loft.`
          : `${newCharacter.name} joined the household. The loft just got more interesting.`,
        'positive',
      )
      return {
        characters,
        objects,
        selectedCharacterId: newId,
        characterCreatorOpen: false,
        editingCharacterId: null,
        speed: current.speedBeforeCreator || 1,
        feed,
        toast: { id: uid('toast'), text: `${newCharacter.name} joined the loft.`, tone: 'positive' },
      }
    })
    return { ok: true }
  },

  removeCharacter: (characterId) => {
    const state = get()
    const character = state.characters[characterId]
    if (!character) return { ok: false, reason: 'That resident is no longer in the household.' }
    const ids = getCharacterIds(state.characters)
    if (ids.length <= 1) return { ok: false, reason: 'The loft needs at least one resident.' }
    set((current) => {
      const characters = cloneCharactersRecord(current.characters)
      delete characters[characterId]
      removeCharacterReferences(characters, characterId)
      markRoutesDirty(characters)
      const objects = current.objects.map((object) => {
        const clone = cloneObject(object)
        if (clone.state.puffco) clone.state.puffco.recentUsers = clone.state.puffco.recentUsers.filter((id) => id !== characterId)
        return clone
      })
      const nextSelected = current.selectedCharacterId === characterId ? getCharacterIds(characters)[0] : current.selectedCharacterId
      const feed = [...current.feed]
      addFeedMutable(feed, current.totalMinutes, `${character.name} moved out of the Neon Loft.`, 'warning')
      return {
        characters,
        objects,
        selectedCharacterId: nextSelected,
        characterCreatorOpen: false,
        editingCharacterId: null,
        speed: current.speedBeforeCreator || 1,
        feed,
        toast: { id: uid('toast'), text: `${character.name} left the household.`, tone: 'neutral' },
      }
    })
    return { ok: true }
  },

  setToast: (text, tone = 'neutral') => set({ toast: { id: uid('toast'), text, tone } }),
  dismissToast: () => set({ toast: null }),

  addFeed: (text, tone = 'neutral') =>
    set((state) => {
      const feed = [...state.feed]
      addFeedMutable(feed, state.totalMinutes, text, tone)
      return { feed }
    }),

  saveGame: () => {
    const state = get()
    const achievements = state.achievements.map(cloneAchievement)
    const feed = [...state.feed]
    unlockMutable(achievements, feed, state.totalMinutes, 'first-save')
    const snapshot: GameSnapshot = {
      version: SAVE_VERSION,
      characters: Object.fromEntries(
        getCharacterIds(state.characters).map((id) => [id, cloneCharacter(state.characters[id])]),
      ) as Record<CharacterId, Character>,
      objects: state.objects.map(cloneObject),
      selectedCharacterId: state.selectedCharacterId,
      money: state.money,
      totalMinutes: state.totalMinutes,
      billsDue: state.billsDue,
      lastBilledDay: state.lastBilledDay,
      achievements,
      settings: { ...state.settings },
      feed,
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot))
      set({ achievements, feed, lastSavedAt: Date.now(), toast: { id: uid('toast'), text: 'Loft saved locally.', tone: 'positive' } })
    } catch {
      set({ toast: { id: uid('toast'), text: 'Save failed. Local storage may be unavailable.', tone: 'warning' } })
    }
  },

  loadGame: () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY)
      if (!raw) {
        get().setToast('No local save found yet.', 'warning')
        return
      }
      const snapshot = normalizeLoadedSnapshot(JSON.parse(raw))
      markRoutesDirty(snapshot.characters)
      set({
        ...snapshot,
        selectedObjectId: null,
        buildMode: false,
        buildPlacement: null,
        floatingTexts: [],
        speed: 1,
        speedBeforeCreator: 1,
        characterCreatorOpen: false,
        editingCharacterId: null,
        nextAutonomyAt: snapshot.totalMinutes + 13,
        toast: { id: uid('toast'), text: 'Loft loaded.', tone: 'positive' },
      })
    } catch {
      get().setToast('That save is corrupted or incompatible. The current loft was left untouched.', 'warning')
      get().addFeed('Load failed safely: corrupted save data was ignored.', 'warning')
    }
  },

  resetGame: () => {
    const initial = createStoreState()
    set({ ...initial, toast: { id: uid('toast'), text: 'A fresh loft has been created.', tone: 'positive' } })
  },

  toggleBuildMode: () =>
    set((state) => ({
      buildMode: !state.buildMode,
      buildPlacement: null,
      selectedObjectId: state.buildMode ? null : state.selectedObjectId,
    })),

  setBuildCategory: (buildCategory) => set({ buildCategory }),

  beginPlacement: (catalogId) => {
    const state = get()
    const item = CATALOG.find((catalogItem) => catalogItem.catalogId === catalogId)
    if (!item) return
    if (state.money < item.cost) {
      state.setToast(`Not enough money for ${item.name}.`, 'warning')
      state.addFeed(`Not enough money for that ${item.name.toLowerCase()}.`, 'warning')
      return
    }
    const position: [number, number, number] = [0, item.type === 'rug' ? 0.015 : 0, 0]
    set({
      buildMode: true,
      buildPlacement: {
        catalogId,
        position,
        rotation: 0,
        valid: isPlacementValid(position, item.type, 0, state.objects) && isPlacementClearOfCharacters(position, item.type, 0, state.characters),
      },
    })
  },

  updatePlacement: (position) =>
    set((state) => {
      if (!state.buildPlacement) return {}
      const movingObject = state.buildPlacement.movingObjectId
        ? state.objects.find((object) => object.id === state.buildPlacement!.movingObjectId)
        : undefined
      const item = movingObject ?? CATALOG.find((catalogItem) => catalogItem.catalogId === state.buildPlacement!.catalogId)
      if (!item) return {}
      const type = 'type' in item ? item.type : movingObject!.type
      const snapped: [number, number, number] = [
        Math.round(position[0] * 2) / 2,
        type === 'rug' ? 0.015 : 0,
        Math.round(position[2] * 2) / 2,
      ]
      return {
        buildPlacement: {
          ...state.buildPlacement,
          position: snapped,
          valid: isPlacementValid(
            snapped,
            type,
            state.buildPlacement.rotation,
            state.objects,
            state.buildPlacement.movingObjectId,
          ) && isPlacementClearOfCharacters(snapped, type, state.buildPlacement.rotation, state.characters),
        },
      }
    }),

  rotatePlacement: () =>
    set((state) => {
      if (!state.buildPlacement) return {}
      const movingObject = state.buildPlacement.movingObjectId
        ? state.objects.find((object) => object.id === state.buildPlacement!.movingObjectId)
        : undefined
      const item = movingObject ?? CATALOG.find((catalogItem) => catalogItem.catalogId === state.buildPlacement!.catalogId)
      if (!item) return {}
      const type = 'type' in item ? item.type : movingObject!.type
      const rotation = (state.buildPlacement.rotation + Math.PI / 2) % (Math.PI * 2)
      return {
        buildPlacement: {
          ...state.buildPlacement,
          rotation,
          valid: isPlacementValid(
            state.buildPlacement.position,
            type,
            rotation,
            state.objects,
            state.buildPlacement.movingObjectId,
          ) && isPlacementClearOfCharacters(state.buildPlacement.position, type, rotation, state.characters),
        },
      }
    }),

  confirmPlacement: () => {
    const state = get()
    const placement = state.buildPlacement
    if (!placement) return
    const movingObject = placement.movingObjectId
      ? state.objects.find((object) => object.id === placement.movingObjectId)
      : undefined
    const catalogItem = movingObject ? undefined : CATALOG.find((item) => item.catalogId === placement.catalogId)
    const placementType = movingObject?.type ?? catalogItem?.type
    const stillValid = placementType
      ? isPlacementValid(placement.position, placementType, placement.rotation, state.objects, placement.movingObjectId) &&
        isPlacementClearOfCharacters(placement.position, placementType, placement.rotation, state.characters)
      : false
    if (!placement.valid || !stillValid) {
      state.setToast('That placement is blocked. The room may have changed since the preview.', 'warning')
      set((current) => current.buildPlacement ? { buildPlacement: { ...current.buildPlacement, valid: false } } : {})
      return
    }

    if (placement.movingObjectId) {
      set((current) => {
        const objects = current.objects.map((object) =>
          object.id === placement.movingObjectId
            ? { ...cloneObject(object), position: [...placement.position] as [number, number, number], rotation: placement.rotation }
            : cloneObject(object),
        )
        const characters = cloneCharactersRecord(current.characters)
        markRoutesDirty(characters)
        const feed = [...current.feed]
        addFeedMutable(feed, current.totalMinutes, 'Object moved. Active routes are recalculating around the new layout.')
        return { objects, characters, feed, buildPlacement: null }
      })
      return
    }

    const item = catalogItem
    if (!item) return
    if (state.money < item.cost) {
      state.setToast(`Not enough money for ${item.name}.`, 'warning')
      return
    }
    const object: GameObject = {
      id: uid(item.type),
      type: item.type,
      name: item.name,
      description: item.description,
      position: [...placement.position],
      rotation: placement.rotation,
      cost: item.cost,
      sellable: true,
      state: getCatalogState(item.type),
    }
    set((current) => {
      const feed = [...current.feed]
      addFeedMutable(feed, current.totalMinutes, `Bought ${item.name}: -$${item.cost}.`, 'money')
      const characters = cloneCharactersRecord(current.characters)
      markRoutesDirty(characters)
      return {
        objects: [...current.objects.map(cloneObject), object],
        characters,
        money: current.money - item.cost,
        selectedObjectId: object.id,
        buildPlacement: null,
        feed,
      }
    })
  },

  cancelPlacement: () => set({ buildPlacement: null }),

  moveSelectedObject: () => {
    const state = get()
    const object = state.objects.find((item) => item.id === state.selectedObjectId)
    if (!object) return
    if (!object.sellable) {
      state.setToast('Built-in loft fixtures stay put. The CloudDock Peak has its own Move interaction.', 'warning')
      return
    }
    set({
      buildMode: true,
      buildPlacement: {
        catalogId: `move:${object.id}`,
        movingObjectId: object.id,
        position: [...object.position],
        rotation: object.rotation,
        valid: true,
      },
    })
  },

  sellSelectedObject: () => {
    const state = get()
    const object = state.objects.find((item) => item.id === state.selectedObjectId)
    if (!object) return
    if (!object.sellable) {
      state.setToast('That fixture belongs to the loft and cannot be sold.', 'warning')
      return
    }
    const refund = Math.round(object.cost * 0.55)
    set((current) => {
      const objects = current.objects.filter((item) => item.id !== object.id).map(cloneObject)
      const characters = cloneCharactersRecord(current.characters)
      getCharacterIds(characters).forEach((id) => {
        const character = characters[id]
        if (character.currentAction?.objectId === object.id) character.currentAction = null
        character.queue = character.queue.filter((action) => action.objectId !== object.id)
      })
      markRoutesDirty(characters)
      const feed = [...current.feed]
      addFeedMutable(feed, current.totalMinutes, `Sold ${object.name}: +$${refund}.`, 'money')
      return {
        objects,
        characters,
        money: current.money + refund,
        selectedObjectId: null,
        buildPlacement: null,
        feed,
      }
    })
  },

  rotateCamera: (direction) => set((state) => ({ cameraAngle: state.cameraAngle + direction * (Math.PI / 4) })),
  zoomCamera: (delta) => set((state) => ({ cameraZoom: clamp(state.cameraZoom + delta, 32, 80) })),
  resetCamera: () =>
    set((state) => ({ cameraAngle: Math.PI / 4, cameraZoom: 52, cameraResetNonce: state.cameraResetNonce + 1 })),
}))

export const selectActiveCharacter = (state: GameState) => state.characters[state.selectedCharacterId]
export const selectSelectedObject = (state: GameState) =>
  state.selectedObjectId ? state.objects.find((object) => object.id === state.selectedObjectId) ?? null : null
