import { describe, expect, it } from 'vitest'
import { createInitialObjects } from './data'
import {
  findInteractionRoute,
  findPath,
  findSpawnPoint,
  getPathLength,
  isPathWalkable,
  isPlacementValid,
  isPointWalkable,
  lineWalkable,
} from './pathfinding'
import type { GameObject, ObjectType } from './types'

const makeObject = (
  id: string,
  type: ObjectType,
  x: number,
  z: number,
  rotation = 0,
): GameObject => ({
  id,
  type,
  name: id,
  description: '',
  position: [x, 0, z],
  rotation,
  cost: 0,
  sellable: true,
  state: {},
})

describe('navigation and interaction routing', () => {
  it('routes around blocking furniture without cutting corners', () => {
    const start: [number, number] = [-4, 0]
    const target: [number, number] = [4, 0]
    const objects = [makeObject('barrier', 'sofa', 0, 0)]

    expect(lineWalkable(start, target, objects)).toBe(false)
    const path = findPath(start, target, objects)

    expect(path.length).toBeGreaterThan(1)
    expect(path.at(-1)?.[0]).toBeCloseTo(target[0], 4)
    expect(path.at(-1)?.[1]).toBeCloseTo(target[1], 4)
    expect(isPathWalkable(start, path, objects)).toBe(true)
    expect(getPathLength(start, path)).toBeGreaterThan(8)
    expect(path.every((point) => isPointWalkable(point, objects))).toBe(true)
  })

  it('uses an alternate interaction side when preferred slots are blocked', () => {
    const desk = makeObject('desk', 'desk', 0, 0)
    const northBlocker = makeObject('north-blocker', 'bookshelf', 0, 1.55)
    const objects = [desk, northBlocker]

    const route = findInteractionRoute([0, -3], desk, objects)

    expect(route).not.toBeNull()
    expect(route!.target[1]).toBeLessThan(0)
    expect(isPathWalkable([0, -3], route!.path, objects)).toBe(true)
  })

  it('detects a newly blocked route and finds a clean re-route', () => {
    const start: [number, number] = [-4, 0]
    const target: [number, number] = [4, 0]
    const original = findPath(start, target, [])
    expect(original).toEqual([target])

    const changedWorld = [makeObject('new-sofa', 'sofa', 0, 0)]
    expect(isPathWalkable(start, original, changedWorld)).toBe(false)

    const replanned = findPath(start, target, changedWorld)
    expect(replanned.length).toBeGreaterThan(1)
    expect(isPathWalkable(start, replanned, changedWorld)).toBe(true)
  })

  it('keeps placement and spawn points clear of walls, furniture, and residents', () => {
    expect(isPlacementValid([5.5, 0, 1.85], 'chair', 0, [])).toBe(false)

    const objects = createInitialObjects()
    const occupied: Array<[number, number]> = [[0, 2.45], [1.8, 1.15], [-1.1, 1.3]]
    const spawn = findSpawnPoint(objects, occupied)

    expect(spawn).not.toBeNull()
    expect(isPointWalkable(spawn!, objects)).toBe(true)
    expect(occupied.every(([x, z]) => Math.hypot(spawn![0] - x, spawn![1] - z) >= 0.9)).toBe(true)
  })
})
