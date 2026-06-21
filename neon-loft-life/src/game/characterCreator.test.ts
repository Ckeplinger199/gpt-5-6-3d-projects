import { beforeEach, describe, expect, it } from 'vitest'
import {
  CREATOR_SKILL_BUDGET,
  characterToCreatorInput,
  createDefaultCreatorInput,
  validateCharacterInput,
} from './characterCreator'
import { SAVE_KEY } from './constants'
import { useGameStore } from './store'

class MemoryStorage implements Storage {
  private values = new Map<string, string>()
  get length() { return this.values.size }
  clear() { this.values.clear() }
  getItem(key: string) { return this.values.get(key) ?? null }
  key(index: number) { return [...this.values.keys()][index] ?? null }
  removeItem(key: string) { this.values.delete(key) }
  setItem(key: string, value: string) { this.values.set(key, String(value)) }
}

const storage = new MemoryStorage()
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })

beforeEach(() => {
  storage.clear()
  useGameStore.getState().resetGame()
})

describe('full character creator', () => {
  it('validates adult identity, unique names, traits, and the starting skill budget', () => {
    const input = createDefaultCreatorInput()
    input.name = 'N'
    input.age = 20
    input.traits = ['Creative', 'Cozy']
    input.skills = { coding: 5, cooking: 5, wellness: 5, creativity: 5, social: 5 }

    const errors = validateCharacterInput(input, ['Nova'])
    expect(errors).toMatchObject({
      name: expect.any(String),
      age: expect.any(String),
      traits: expect.any(String),
      skills: expect.stringContaining(String(CREATOR_SKILL_BUDGET)),
    })

    input.name = 'Nova'
    expect(validateCharacterInput(input, ['Nova']).name).toContain('already')
  })

  it('creates a dynamic resident with appearance, relationships, and independent simulation state', () => {
    const input = createDefaultCreatorInput()
    input.name = 'Riven'
    input.pronouns = 'they/she'
    input.appearance.hairStyle = 'mohawk'
    input.appearance.accessory = 'glasses'
    input.tolerance = 47

    const result = useGameStore.getState().commitCharacter(input)
    expect(result.ok).toBe(true)

    const state = useGameStore.getState()
    const resident = state.characters.riven
    expect(Object.keys(state.characters)).toHaveLength(4)
    expect(resident).toMatchObject({ name: 'Riven', pronouns: 'they/she', high: 0, tolerance: 47 })
    expect(resident.appearance).toMatchObject({ hairStyle: 'mohawk', accessory: 'glasses' })
    expect(resident.relationships.riven).toBe(100)
    expect(state.characters.nova.relationships.riven).toBeGreaterThan(0)
    expect(resident.relationships.nova).toBe(state.characters.nova.relationships.riven)
  })

  it('customizes an existing resident without resetting earned gameplay progress', () => {
    useGameStore.setState((state) => ({
      characters: {
        ...state.characters,
        nova: {
          ...state.characters.nova,
          high: 63,
          tolerance: 58,
          position: [2.2, -2.4],
          needs: { ...state.characters.nova.needs, energy: 31 },
          skills: { ...state.characters.nova.skills, coding: 7.4 },
        },
      },
    }))
    useGameStore.getState().openCharacterCreator('nova')
    const input = characterToCreatorInput(useGameStore.getState().characters.nova)
    input.name = 'Nova Ray'
    input.appearance.hairStyle = 'long'
    input.tolerance = 5
    input.skills.coding = 0

    const result = useGameStore.getState().commitCharacter(input)
    expect(result.ok).toBe(true)

    const nova = useGameStore.getState().characters.nova
    expect(nova.name).toBe('Nova Ray')
    expect(nova.appearance.hairStyle).toBe('long')
    expect(nova.high).toBe(63)
    expect(nova.tolerance).toBe(58)
    expect(nova.position).toEqual([2.2, -2.4])
    expect(nova.needs.energy).toBe(31)
    expect(nova.skills.coding).toBe(7.4)
  })

  it('replaces a resident cleanly and persists custom residents through save/load', () => {
    const input = createDefaultCreatorInput()
    input.name = 'Sol'
    input.appearance.faceShape = 'square'
    input.color = '#123456'

    expect(useGameStore.getState().commitCharacter(input, 'jax').ok).toBe(true)
    let state = useGameStore.getState()
    expect(state.characters.jax).toBeUndefined()
    expect(state.characters.sol).toBeDefined()
    expect(Object.values(state.characters).every((character) => character.relationships.jax === undefined)).toBe(true)

    state.saveGame()
    expect(storage.getItem(SAVE_KEY)).not.toBeNull()
    useGameStore.getState().resetGame()
    useGameStore.getState().loadGame()

    state = useGameStore.getState()
    expect(state.characters.sol).toMatchObject({ name: 'Sol', color: '#123456' })
    expect(state.characters.sol.appearance.faceShape).toBe('square')
    expect(state.characters.jax).toBeUndefined()
  })
})
