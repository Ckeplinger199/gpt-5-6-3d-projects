import { NON_BLOCKING_OBJECTS, OBJECT_FOOTPRINTS, ROOM_BOUNDS } from './constants'
import type { GameObject, ObjectType } from './types'
import { distance2D, rotateOffset } from './utils'

export const NAV_CELL_SIZE = 0.35
const AGENT_RADIUS = 0.24
const OBSTACLE_BUFFER = 0.06
const CLEARANCE = AGENT_RADIUS + OBSTACLE_BUFFER
const INTERACTION_GAP = 0.48
const ARRIVAL_DISTANCE = 0.42

interface GridNode {
  x: number
  z: number
}

interface QueueEntry {
  node: GridNode
  priority: number
}

export interface NavigationRoute {
  path: Array<[number, number]>
  target: [number, number]
  cost: number
}

interface DividerRect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

const STATIC_DIVIDERS: DividerRect[] = [
  // Bathroom privacy wall. The doorway remains open on the room-center side.
  { minX: 4.16, maxX: 7.4, minZ: 1.72, maxZ: 1.98 },
  // Sleeping-nook divider.
  { minX: -7.4, maxX: -5.48, minZ: 1.72, maxZ: 1.98 },
]

const GRID_WIDTH = Math.floor((ROOM_BOUNDS.maxX - ROOM_BOUNDS.minX) / NAV_CELL_SIZE) + 1
const GRID_DEPTH = Math.floor((ROOM_BOUNDS.maxZ - ROOM_BOUNDS.minZ) / NAV_CELL_SIZE) + 1

const nodeKey = (node: GridNode) => `${node.x},${node.z}`

const worldToGrid = ([x, z]: [number, number]): GridNode => ({
  x: Math.round((x - ROOM_BOUNDS.minX) / NAV_CELL_SIZE),
  z: Math.round((z - ROOM_BOUNDS.minZ) / NAV_CELL_SIZE),
})

const gridToWorld = ({ x, z }: GridNode): [number, number] => [
  ROOM_BOUNDS.minX + x * NAV_CELL_SIZE,
  ROOM_BOUNDS.minZ + z * NAV_CELL_SIZE,
]

const nodeInBounds = (node: GridNode) =>
  node.x >= 0 && node.x < GRID_WIDTH && node.z >= 0 && node.z < GRID_DEPTH


const getGridRing = (center: GridNode, radius: number) => {
  if (radius === 0) return [center]
  const nodes: GridNode[] = []
  for (let dx = -radius; dx <= radius; dx += 1) {
    nodes.push({ x: center.x + dx, z: center.z - radius })
    nodes.push({ x: center.x + dx, z: center.z + radius })
  }
  for (let dz = -radius + 1; dz < radius; dz += 1) {
    nodes.push({ x: center.x - radius, z: center.z + dz })
    nodes.push({ x: center.x + radius, z: center.z + dz })
  }
  return nodes
}

export const getRotatedFootprint = (object: Pick<GameObject, 'type' | 'rotation'>): [number, number] => {
  const [width, depth] = OBJECT_FOOTPRINTS[object.type]
  const quarterTurns = ((Math.round(object.rotation / (Math.PI / 2)) % 4) + 4) % 4
  return quarterTurns % 2 === 1 ? [depth, width] : [width, depth]
}

const pointInsideRect = ([x, z]: [number, number], rect: DividerRect, padding = 0) =>
  x >= rect.minX - padding && x <= rect.maxX + padding && z >= rect.minZ - padding && z <= rect.maxZ + padding

const pointInsideObject = (point: [number, number], object: GameObject, padding = CLEARANCE) => {
  if (NON_BLOCKING_OBJECTS.includes(object.type)) return false
  const [width, depth] = getRotatedFootprint(object)
  const [x, , z] = object.position
  return Math.abs(point[0] - x) <= width / 2 + padding && Math.abs(point[1] - z) <= depth / 2 + padding
}

export const isPointWalkable = (
  point: [number, number],
  objects: GameObject[],
  ignoreObjectId?: string,
) => {
  const [x, z] = point
  if (
    x < ROOM_BOUNDS.minX + AGENT_RADIUS ||
    x > ROOM_BOUNDS.maxX - AGENT_RADIUS ||
    z < ROOM_BOUNDS.minZ + AGENT_RADIUS ||
    z > ROOM_BOUNDS.maxZ - AGENT_RADIUS
  ) return false
  if (STATIC_DIVIDERS.some((divider) => pointInsideRect(point, divider, AGENT_RADIUS))) return false
  return !objects.some((object) => object.id !== ignoreObjectId && pointInsideObject(point, object))
}

export const findNearestWalkablePoint = (
  target: [number, number],
  objects: GameObject[],
  ignoreObjectId?: string,
  maxRadius = 3.5,
): [number, number] | null => {
  if (isPointWalkable(target, objects, ignoreObjectId)) return target
  const targetNode = worldToGrid(target)
  const maxCells = Math.ceil(maxRadius / NAV_CELL_SIZE)
  for (let radius = 1; radius <= maxCells; radius += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const edgeNodes: GridNode[] = [
        { x: targetNode.x + dx, z: targetNode.z - radius },
        { x: targetNode.x + dx, z: targetNode.z + radius },
      ]
      for (const node of edgeNodes) {
        if (!nodeInBounds(node)) continue
        const point = gridToWorld(node)
        if (isPointWalkable(point, objects, ignoreObjectId)) return point
      }
    }
    for (let dz = -radius + 1; dz < radius; dz += 1) {
      const edgeNodes: GridNode[] = [
        { x: targetNode.x - radius, z: targetNode.z + dz },
        { x: targetNode.x + radius, z: targetNode.z + dz },
      ]
      for (const node of edgeNodes) {
        if (!nodeInBounds(node)) continue
        const point = gridToWorld(node)
        if (isPointWalkable(point, objects, ignoreObjectId)) return point
      }
    }
  }
  return null
}

class MinHeap {
  private entries: QueueEntry[] = []

  get size() { return this.entries.length }

  push(entry: QueueEntry) {
    this.entries.push(entry)
    let index = this.entries.length - 1
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2)
      if (this.entries[parent].priority <= entry.priority) break
      this.entries[index] = this.entries[parent]
      index = parent
    }
    this.entries[index] = entry
  }

  pop(): QueueEntry | undefined {
    if (!this.entries.length) return undefined
    const first = this.entries[0]
    const last = this.entries.pop()!
    if (this.entries.length) {
      let index = 0
      while (true) {
        const left = index * 2 + 1
        const right = left + 1
        if (left >= this.entries.length) break
        const smaller = right < this.entries.length && this.entries[right].priority < this.entries[left].priority ? right : left
        if (this.entries[smaller].priority >= last.priority) break
        this.entries[index] = this.entries[smaller]
        index = smaller
      }
      this.entries[index] = last
    }
    return first
  }
}

const heuristic = (a: GridNode, b: GridNode) => {
  const dx = Math.abs(a.x - b.x)
  const dz = Math.abs(a.z - b.z)
  // Octile distance: admissible for eight-direction movement.
  return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz)
}

const nearbyObstaclePenalty = (point: [number, number], objects: GameObject[], ignoreObjectId?: string) => {
  let blockedSamples = 0
  const sampleDistance = NAV_CELL_SIZE * 1.15
  const offsets: Array<[number, number]> = [
    [sampleDistance, 0], [-sampleDistance, 0], [0, sampleDistance], [0, -sampleDistance],
  ]
  offsets.forEach(([dx, dz]) => {
    if (!isPointWalkable([point[0] + dx, point[1] + dz], objects, ignoreObjectId)) blockedSamples += 1
  })
  return blockedSamples * 0.055
}

export const lineWalkable = (
  a: [number, number],
  b: [number, number],
  objects: GameObject[],
  ignoreObjectId?: string,
) => {
  const distance = distance2D(a, b)
  const steps = Math.max(1, Math.ceil(distance / 0.12))
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps
    const point: [number, number] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (!isPointWalkable(point, objects, ignoreObjectId)) return false
  }
  return true
}


const findConnectedGridNode = (
  point: [number, number],
  objects: GameObject[],
  ignoreObjectId?: string,
): GridNode | null => {
  const center = worldToGrid(point)
  for (let radius = 0; radius <= 6; radius += 1) {
    const candidates = getGridRing(center, radius)
      .filter(nodeInBounds)
      .sort((a, b) => distance2D(gridToWorld(a), point) - distance2D(gridToWorld(b), point))
    const match = candidates.find((node) => {
      const world = gridToWorld(node)
      return isPointWalkable(world, objects, ignoreObjectId) && lineWalkable(point, world, objects, ignoreObjectId)
    })
    if (match) return match
  }
  return null
}

const simplifyPath = (
  path: Array<[number, number]>,
  objects: GameObject[],
  ignoreObjectId?: string,
) => {
  if (path.length <= 2) return path
  const simplified: Array<[number, number]> = [path[0]]
  let anchor = 0
  while (anchor < path.length - 1) {
    let furthest = anchor + 1
    for (let candidate = path.length - 1; candidate > anchor + 1; candidate -= 1) {
      if (lineWalkable(path[anchor], path[candidate], objects, ignoreObjectId)) {
        furthest = candidate
        break
      }
    }
    simplified.push(path[furthest])
    anchor = furthest
  }
  return simplified
}

export const getPathLength = (start: [number, number], path: Array<[number, number]>) => {
  let length = 0
  let cursor = start
  path.forEach((point) => {
    length += distance2D(cursor, point)
    cursor = point
  })
  return length
}

export const findPath = (
  rawStart: [number, number],
  rawTarget: [number, number],
  objects: GameObject[],
  ignoreObjectId?: string,
): Array<[number, number]> => {
  const start = findNearestWalkablePoint(rawStart, objects, ignoreObjectId, 2)
  const target = findNearestWalkablePoint(rawTarget, objects, ignoreObjectId)
  if (!start || !target) return []
  if (distance2D(start, target) < 0.02) return distance2D(rawStart, target) < 0.02 ? [] : [target]
  if (lineWalkable(start, target, objects, ignoreObjectId)) {
    return distance2D(rawStart, start) > 0.05 ? [start, target] : [target]
  }

  const startNode = findConnectedGridNode(start, objects, ignoreObjectId)
  const targetNode = findConnectedGridNode(target, objects, ignoreObjectId)
  if (!startNode || !targetNode) return []
  const startKey = nodeKey(startNode)
  const targetKey = nodeKey(targetNode)
  const open = new MinHeap()
  const cameFrom = new Map<string, string>()
  const nodeByKey = new Map<string, GridNode>([[startKey, startNode]])
  const gScore = new Map<string, number>([[startKey, 0]])
  const closed = new Set<string>()
  open.push({ node: startNode, priority: heuristic(startNode, targetNode) })

  const neighbors: Array<[number, number]> = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ]

  let visited = 0
  while (open.size && visited < GRID_WIDTH * GRID_DEPTH * 2) {
    const entry = open.pop()
    if (!entry) break
    const current = entry.node
    const currentKey = nodeKey(current)
    if (closed.has(currentKey)) continue
    closed.add(currentKey)
    visited += 1

    if (currentKey === targetKey) {
      const nodes: GridNode[] = [current]
      let cursor = currentKey
      while (cameFrom.has(cursor)) {
        cursor = cameFrom.get(cursor)!
        nodes.unshift(nodeByKey.get(cursor)!)
      }
      const route: Array<[number, number]> = [rawStart]
      if (distance2D(rawStart, start) > 0.025) route.push(start)
      nodes.map(gridToWorld).forEach((point) => {
        if (distance2D(route[route.length - 1], point) > 0.025) route.push(point)
      })
      if (distance2D(route[route.length - 1], target) > 0.025) route.push(target)
      return simplifyPath(route, objects, ignoreObjectId).slice(1)
    }

    for (const [dx, dz] of neighbors) {
      const neighbor: GridNode = { x: current.x + dx, z: current.z + dz }
      if (!nodeInBounds(neighbor)) continue
      const neighborWorld = gridToWorld(neighbor)
      if (!isPointWalkable(neighborWorld, objects, ignoreObjectId)) continue

      if (dx !== 0 && dz !== 0) {
        const horizontal = gridToWorld({ x: current.x + dx, z: current.z })
        const vertical = gridToWorld({ x: current.x, z: current.z + dz })
        if (!isPointWalkable(horizontal, objects, ignoreObjectId) || !isPointWalkable(vertical, objects, ignoreObjectId)) continue
      }

      const neighborKey = nodeKey(neighbor)
      if (closed.has(neighborKey)) continue
      const stepCost = Math.hypot(dx, dz) + nearbyObstaclePenalty(neighborWorld, objects, ignoreObjectId)
      const tentative = (gScore.get(currentKey) ?? Number.POSITIVE_INFINITY) + stepCost
      if (tentative >= (gScore.get(neighborKey) ?? Number.POSITIVE_INFINITY)) continue

      cameFrom.set(neighborKey, currentKey)
      nodeByKey.set(neighborKey, neighbor)
      gScore.set(neighborKey, tentative)
      open.push({ node: neighbor, priority: tentative + heuristic(neighbor, targetNode) })
    }
  }

  return []
}

const SIDE_ORDERS: Record<ObjectType, Array<'north' | 'south' | 'east' | 'west'>> = {
  bed: ['south', 'east', 'west', 'north'],
  fridge: ['west', 'south', 'north', 'east'],
  stove: ['west', 'north', 'south', 'east'],
  counter: ['north', 'west', 'east', 'south'],
  sofa: ['south', 'east', 'west', 'north'],
  tv: ['north', 'east', 'west', 'south'],
  desk: ['north', 'east', 'west', 'south'],
  shower: ['west', 'south', 'north', 'east'],
  sink: ['west', 'south', 'north', 'east'],
  toilet: ['west', 'south', 'north', 'east'],
  bookshelf: ['north', 'east', 'west', 'south'],
  plant: ['east', 'west', 'north', 'south'],
  speaker: ['east', 'west', 'north', 'south'],
  lamp: ['east', 'west', 'north', 'south'],
  coffeeTable: ['east', 'west', 'south', 'north'],
  rug: ['south', 'north', 'east', 'west'],
  chair: ['south', 'east', 'west', 'north'],
  sideTable: ['east', 'west', 'north', 'south'],
  displayStand: ['north', 'east', 'west', 'south'],
  erig: ['east', 'west', 'south', 'north'],
}

const objectContainsPoint = (object: GameObject, [x, z]: [number, number], padding = 0.12) => {
  if (NON_BLOCKING_OBJECTS.includes(object.type)) return false
  const [width, depth] = getRotatedFootprint(object)
  return Math.abs(x - object.position[0]) <= width / 2 + padding && Math.abs(z - object.position[2]) <= depth / 2 + padding
}

const getInteractionAnchor = (object: GameObject, objects: GameObject[]) => {
  if (object.type !== 'erig') return object
  return objects
    .filter((candidate) => candidate.id !== object.id && ['coffeeTable', 'sideTable', 'displayStand', 'desk', 'counter'].includes(candidate.type))
    .find((candidate) => objectContainsPoint(candidate, [object.position[0], object.position[2]])) ?? object
}

export const getInteractionCandidates = (object: GameObject, objects: GameObject[]): Array<[number, number]> => {
  const anchor = getInteractionAnchor(object, objects)
  const [width, depth] = OBJECT_FOOTPRINTS[anchor.type]
  const gap = INTERACTION_GAP + (anchor.type === 'sofa' || anchor.type === 'bed' ? 0.12 : 0)
  const sideOrder = SIDE_ORDERS[object.type]
  const candidates: Array<[number, number]> = []

  sideOrder.forEach((side) => {
    const alongValues = [0, -0.28, 0.28]
    alongValues.forEach((along) => {
      let local: [number, number]
      if (side === 'north') local = [width * along, depth / 2 + gap]
      else if (side === 'south') local = [width * along, -(depth / 2 + gap)]
      else if (side === 'east') local = [width / 2 + gap, depth * along]
      else local = [-(width / 2 + gap), depth * along]
      const offset = rotateOffset(local, anchor.rotation)
      candidates.push([anchor.position[0] + offset[0], anchor.position[2] + offset[1]])
    })
  })

  return candidates.filter((candidate, index) =>
    candidates.findIndex((other) => distance2D(candidate, other) < 0.08) === index,
  )
}

const occupiedPenalty = (point: [number, number], occupiedPoints: Array<[number, number]>) =>
  occupiedPoints.reduce((penalty, occupied) => {
    const distance = distance2D(point, occupied)
    if (distance < 0.58) return penalty + 50
    if (distance < 1.1) return penalty + (1.1 - distance) * 1.4
    return penalty
  }, 0)

export const findInteractionRoute = (
  start: [number, number],
  object: GameObject,
  objects: GameObject[],
  occupiedPoints: Array<[number, number]> = [],
): NavigationRoute | null => {
  const candidates = getInteractionCandidates(object, objects)
  let best: NavigationRoute | null = null

  candidates.forEach((candidate, index) => {
    if (!isPointWalkable(candidate, objects)) return
    const occupancy = occupiedPenalty(candidate, occupiedPoints)
    if (occupancy >= 50) return
    const alreadyThere = distance2D(start, candidate) <= ARRIVAL_DISTANCE && lineWalkable(start, candidate, objects)
    const path = alreadyThere ? [] : findPath(start, candidate, objects)
    if (!alreadyThere && !path.length) return
    const cost = getPathLength(start, path) + index * 0.035 + occupancy
    if (!best || cost < best.cost) best = { path, target: candidate, cost }
  })

  if (best) return best

  // All preferred slots may be occupied. Try the nearest geometrically valid slot before declaring failure.
  candidates.forEach((candidate, index) => {
    if (!isPointWalkable(candidate, objects)) return
    const alreadyThere = distance2D(start, candidate) <= ARRIVAL_DISTANCE && lineWalkable(start, candidate, objects)
    const path = alreadyThere ? [] : findPath(start, candidate, objects)
    if (!alreadyThere && !path.length) return
    const cost = getPathLength(start, path) + index * 0.035 + occupiedPenalty(candidate, occupiedPoints) * 0.2
    if (!best || cost < best.cost) best = { path, target: candidate, cost }
  })

  return best
}

export const findApproachRoute = (
  start: [number, number],
  targetPosition: [number, number],
  objects: GameObject[],
  occupiedPoints: Array<[number, number]> = [],
): NavigationRoute | null => {
  let best: NavigationRoute | null = null
  const radii = [0.95, 1.2]
  radii.forEach((radius) => {
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2
      const candidate: [number, number] = [targetPosition[0] + Math.cos(angle) * radius, targetPosition[1] + Math.sin(angle) * radius]
      if (!isPointWalkable(candidate, objects)) continue
      const occupancy = occupiedPenalty(candidate, occupiedPoints)
      if (occupancy >= 50) continue
      const alreadyThere = distance2D(start, candidate) <= ARRIVAL_DISTANCE && lineWalkable(start, candidate, objects)
      const path = alreadyThere ? [] : findPath(start, candidate, objects)
      if (!alreadyThere && !path.length) continue
      const cost = getPathLength(start, path) + occupancy + radius * 0.05
      if (!best || cost < best.cost) best = { path, target: candidate, cost }
    }
  })
  return best
}

export const isPathWalkable = (
  currentPosition: [number, number],
  path: Array<[number, number]>,
  objects: GameObject[],
) => {
  if (!path.length) return true
  let cursor = currentPosition
  for (const point of path) {
    if (!lineWalkable(cursor, point, objects)) return false
    cursor = point
  }
  return true
}

export const getInteractionPoint = (object: GameObject, objects: GameObject[] = [object]): [number, number] =>
  getInteractionCandidates(object, objects)[0] ?? [object.position[0], object.position[2]]

const rectanglesOverlap = (
  a: { x: number; z: number; width: number; depth: number },
  b: { x: number; z: number; width: number; depth: number },
  padding = 0,
) =>
  Math.abs(a.x - b.x) < a.width / 2 + b.width / 2 + padding &&
  Math.abs(a.z - b.z) < a.depth / 2 + b.depth / 2 + padding

const footprintIntersectsDivider = (x: number, z: number, width: number, depth: number) =>
  STATIC_DIVIDERS.some((divider) => rectanglesOverlap(
    { x, z, width, depth },
    {
      x: (divider.minX + divider.maxX) / 2,
      z: (divider.minZ + divider.maxZ) / 2,
      width: divider.maxX - divider.minX,
      depth: divider.maxZ - divider.minZ,
    },
    0.04,
  ))

export const isPlacementValid = (
  position: [number, number, number],
  type: ObjectType,
  rotation: number,
  objects: GameObject[],
  movingObjectId?: string,
) => {
  const fake: GameObject = {
    id: '__preview__',
    type,
    name: '',
    description: '',
    position,
    rotation,
    cost: 0,
    sellable: true,
    state: {},
  }
  const [width, depth] = getRotatedFootprint(fake)
  const [x, , z] = position
  if (
    x - width / 2 < ROOM_BOUNDS.minX ||
    x + width / 2 > ROOM_BOUNDS.maxX ||
    z - depth / 2 < ROOM_BOUNDS.minZ ||
    z + depth / 2 > ROOM_BOUNDS.maxZ
  ) return false
  if (footprintIntersectsDivider(x, z, width, depth)) return false
  if (NON_BLOCKING_OBJECTS.includes(type)) return true

  return !objects.some((object) => {
    if (object.id === movingObjectId || NON_BLOCKING_OBJECTS.includes(object.type)) return false
    const [otherWidth, otherDepth] = getRotatedFootprint(object)
    return rectanglesOverlap(
      { x, z, width, depth },
      { x: object.position[0], z: object.position[2], width: otherWidth, depth: otherDepth },
      0.14,
    )
  })
}

export const findSpawnPoint = (
  objects: GameObject[],
  occupiedPoints: Array<[number, number]>,
): [number, number] | null => {
  const preferred: Array<[number, number]> = [
    [0, 2.45], [1.8, 1.15], [-1.1, 1.3], [2.35, -2.2], [-5.3, -2.4], [0.3, -2.8],
  ]
  const candidates = [
    ...preferred,
    ...Array.from({ length: 48 }, (_, index): [number, number] => {
      const ring = 1.2 + Math.floor(index / 12) * 0.85
      const angle = (index % 12) / 12 * Math.PI * 2
      return [Math.cos(angle) * ring, Math.sin(angle) * ring]
    }),
  ]
  const isSafeSpawn = (candidate: [number, number]) =>
    isPointWalkable(candidate, objects) &&
    occupiedPoints.every((occupied) => distance2D(candidate, occupied) >= 0.9) &&
    (distance2D(candidate, [0, 0]) < ARRIVAL_DISTANCE || findPath(candidate, [0, 0], objects).length > 0)

  const preferredSpawn = candidates.find(isSafeSpawn)
  if (preferredSpawn) return preferredSpawn

  // Exhaust the walkable navigation grid before conceding. This keeps a newly
  // created resident out of walls, furniture, and other residents even in a
  // heavily customized loft instead of falling back to an occupied origin.
  let bestFallback: [number, number] | null = null
  let bestScore = Number.POSITIVE_INFINITY
  for (let gridZ = 0; gridZ < GRID_DEPTH; gridZ += 1) {
    for (let gridX = 0; gridX < GRID_WIDTH; gridX += 1) {
      const candidate = gridToWorld({ x: gridX, z: gridZ })
      if (!isSafeSpawn(candidate)) continue
      const nearestResident = occupiedPoints.length
        ? Math.min(...occupiedPoints.map((occupied) => distance2D(candidate, occupied)))
        : 3
      const score = distance2D(candidate, [0, 0]) - Math.min(nearestResident, 3) * 0.18
      if (score < bestScore) {
        bestScore = score
        bestFallback = candidate
      }
    }
  }
  return bestFallback
}
