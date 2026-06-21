import { describe, expect, it } from 'vitest'
import { createInitialCharacters, createInitialObjects } from './data'
import {
  decayHighOverTime,
  getHighPhase,
  getMunchiesMultiplier,
  getPuffcoAvailability,
  runGroupSession,
  runSoloSession,
} from './highSystem'

const getRig = () => createInitialObjects().find((object) => object.type === 'erig')!

describe('per-character High and CloudDock systems', () => {
  it('changes only the selected character during a solo session', () => {
    const characters = createInitialCharacters()
    const result = runSoloSession(characters.nova, getRig(), 600)
    expect(result.character.high).toBeGreaterThan(0)
    expect(characters.jax.high).toBe(0)
    expect(characters.maya.high).toBe(0)
  })

  it('updates each group participant separately based on tolerance', () => {
    const characters = createInitialCharacters()
    const result = runGroupSession([characters.nova, characters.jax, characters.maya], getRig(), 600)
    const [nova, jax, maya] = result.characters
    expect(nova.high).not.toBe(jax.high)
    expect(maya.high).toBeGreaterThan(jax.high)
    expect(result.puffco.battery).toBeLessThan(76)
  })

  it('blocks use at low battery', () => {
    const rig = getRig()
    rig.state.puffco!.battery = 5
    const availability = getPuffcoAvailability(createInitialCharacters().nova, rig, 600)
    expect(availability.available).toBe(false)
    expect(availability.reason).toContain('Battery too low')
  })

  it('decays High over simulated time and exposes phases', () => {
    const nova = { ...createInitialCharacters().nova, high: 62 }
    const decayed = decayHighOverTime(nova, 120)
    expect(decayed.high).toBeLessThan(62)
    expect(getHighPhase(nova)).toBe('Very high')
  })

  it('accelerates hunger decay through munchies', () => {
    expect(getMunchiesMultiplier(60)).toBeGreaterThan(getMunchiesMultiplier(0))
  })
})
