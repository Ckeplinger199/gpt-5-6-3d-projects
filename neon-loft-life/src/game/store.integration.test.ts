import { beforeEach, describe, expect, it } from 'vitest'
import { SAVE_KEY } from './constants'
import { useGameStore } from './store'
import type { CharacterId, GameObject } from './types'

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

const getRig = () => useGameStore.getState().objects.find((object) => object.type === 'erig')!

const runUntilIdle = (ids: CharacterId[], maxTicks = 30) => {
  for (let index = 0; index < maxTicks; index += 1) {
    const state = useGameStore.getState()
    if (ids.every((id) => !state.characters[id].currentAction && state.characters[id].queue.length === 0)) return
    state.tick(1)
  }
  throw new Error(`Characters did not become idle: ${ids.join(', ')}`)
}

const setRigState = (update: Partial<NonNullable<GameObject['state']['puffco']>>) => {
  useGameStore.setState((state) => ({
    objects: state.objects.map((object) => object.type === 'erig'
      ? { ...object, state: { ...object.state, puffco: { ...object.state.puffco!, ...update } } }
      : object),
  }))
}

beforeEach(() => {
  storage.clear()
  useGameStore.getState().resetGame()
  if (useGameStore.getState().settings.globalAutonomy) useGameStore.getState().toggleSetting('globalAutonomy')
  useGameStore.getState().setSpeed(4)
})

describe('game store integration', () => {
  it('runs a solo session without changing other characters High meters', () => {
    const rig = getRig()
    expect(useGameStore.getState().queueInteraction('nova', rig.id, 'soloSession').ok).toBe(true)
    runUntilIdle(['nova'])

    const state = useGameStore.getState()
    expect(state.characters.nova.high).toBeGreaterThan(20)
    expect(state.characters.jax.high).toBe(0)
    expect(state.characters.maya.high).toBe(0)
    expect(getRig().state.puffco!.recentUsers).toContain('nova')
    expect(state.achievements.find((item) => item.id === 'first-session')?.unlockedAt).not.toBeNull()
  })

  it('resolves a group session independently for each participant', () => {
    const rig = getRig()
    expect(useGameStore.getState().queueInteraction('nova', rig.id, 'groupSession').ok).toBe(true)
    runUntilIdle(['nova', 'jax'])

    const state = useGameStore.getState()
    expect(state.characters.nova.high).toBeGreaterThan(0)
    expect(state.characters.jax.high).toBeGreaterThan(0)
    expect(state.characters.nova.high).not.toBe(state.characters.jax.high)
    expect(state.characters.maya.high).toBe(0)
    expect(state.feed.some((item) => item.text.includes('Maya decided to sit this one out'))).toBe(true)
    expect(state.achievements.find((item) => item.id === 'group-chill')?.unlockedAt).not.toBeNull()
  })

  it('charges, cleans, and recolors the e-rig through queued actions', () => {
    setRigState({ battery: 16, cleanliness: 22, condition: 'dirty', displayMode: false })
    const rigId = getRig().id

    expect(useGameStore.getState().queueInteraction('maya', rigId, 'cleanRig').ok).toBe(true)
    expect(useGameStore.getState().queueInteraction('nova', rigId, 'customizeLed', { payload: { ledColor: 'Glacier Blue' } }).ok).toBe(true)
    runUntilIdle(['maya', 'nova'])
    expect(getRig().state.puffco!.cleanliness).toBe(100)
    expect(getRig().state.puffco!.ledColor).toBe('Glacier Blue')

    expect(useGameStore.getState().queueInteraction('jax', rigId, 'chargeRig').ok).toBe(true)
    runUntilIdle(['jax'])
    expect(getRig().state.puffco!.charging).toBe(true)
    for (let index = 0; index < 30 && getRig().state.puffco!.battery < 100; index += 1) useGameStore.getState().tick(1)
    expect(getRig().state.puffco!.battery).toBe(100)
    expect(getRig().state.puffco!.charging).toBe(false)
    expect(useGameStore.getState().achievements.find((item) => item.id === 'fully-charged')?.unlockedAt).not.toBeNull()
  })

  it('persists independent High values and e-rig state, then rejects corrupted saves safely', () => {
    useGameStore.setState((state) => ({
      money: 1234,
      characters: {
        ...state.characters,
        nova: { ...state.characters.nova, high: 41, tolerance: 39 },
        jax: { ...state.characters.jax, high: 67, tolerance: 61 },
      },
    }))
    setRigState({ battery: 44, cleanliness: 52, ledColor: 'Mint Green', displayMode: false })
    useGameStore.getState().saveGame()
    expect(storage.getItem(SAVE_KEY)).not.toBeNull()

    useGameStore.setState((state) => ({
      money: 1,
      characters: {
        ...state.characters,
        nova: { ...state.characters.nova, high: 0, tolerance: 1 },
        jax: { ...state.characters.jax, high: 0, tolerance: 1 },
      },
    }))
    setRigState({ battery: 1, cleanliness: 1, ledColor: 'Ember Red', displayMode: true })
    useGameStore.getState().loadGame()

    let state = useGameStore.getState()
    expect(state.money).toBe(1234)
    expect(state.characters.nova.high).toBe(41)
    expect(state.characters.jax.high).toBe(67)
    expect(getRig().state.puffco).toMatchObject({ battery: 44, cleanliness: 52, ledColor: 'Mint Green', displayMode: false })

    storage.setItem(SAVE_KEY, '{not-json')
    const beforeMoney = state.money
    useGameStore.getState().loadGame()
    state = useGameStore.getState()
    expect(state.money).toBe(beforeMoney)
    expect(state.feed[0].text).toContain('corrupted save data was ignored')
  })

  it('places, rotates, and sells a catalog object with correct economy changes', () => {
    const initial = useGameStore.getState()
    const initialCount = initial.objects.length
    const initialMoney = initial.money
    initial.beginPlacement('chair-velvet')

    const candidates: Array<[number, number, number]> = [
      [2.5, 0, 0.8], [2.5, 0, -3.2], [-5.8, 0, 1.8], [2.2, 0, 1.8], [0, 0, 0],
    ]
    for (const position of candidates) {
      useGameStore.getState().updatePlacement(position)
      if (useGameStore.getState().buildPlacement?.valid) break
    }
    expect(useGameStore.getState().buildPlacement?.valid).toBe(true)
    useGameStore.getState().rotatePlacement()
    const rotation = useGameStore.getState().buildPlacement!.rotation
    useGameStore.getState().confirmPlacement()

    let state = useGameStore.getState()
    expect(state.objects).toHaveLength(initialCount + 1)
    expect(state.money).toBe(initialMoney - 145)
    const placed = state.objects.find((object) => object.id === state.selectedObjectId)!
    expect(placed.type).toBe('chair')
    expect(placed.rotation).toBe(rotation)

    state.sellSelectedObject()
    state = useGameStore.getState()
    expect(state.objects).toHaveLength(initialCount)
    expect(state.money).toBe(initialMoney - 145 + Math.round(145 * 0.55))
  })

  it('reduces remote-work payout at Very high while still permitting a warned command', () => {
    const runGig = (high: number) => {
      useGameStore.getState().resetGame()
      if (useGameStore.getState().settings.globalAutonomy) useGameStore.getState().toggleSetting('globalAutonomy')
      useGameStore.getState().setSpeed(4)
      useGameStore.setState((state) => ({
        characters: {
          ...state.characters,
          nova: { ...state.characters.nova, high, needs: { ...state.characters.nova.needs, focus: 90 }, mood: 'Focused' },
        },
      }))
      const desk = useGameStore.getState().objects.find((object) => object.type === 'desk')!
      const queued = useGameStore.getState().queueInteraction('nova', desk.id, 'workGig', { forceWarning: true })
      expect(queued.ok).toBe(true)
      const before = useGameStore.getState().money
      runUntilIdle(['nova'])
      return useGameStore.getState().money - before
    }

    const soberPayout = runGig(0)
    const veryHighPayout = runGig(64)
    expect(veryHighPayout).toBeLessThan(soberPayout)
  })
})
