import type { Vec2 } from './types'

export const WAREHOUSE_WIDTH = 56
export const WAREHOUSE_DEPTH = 40

export const NAV_X = [-24, -21, -15, -9, -3, 3, 9, 15, 21, 24] as const
export const NAV_Z = [-18, -14, -10, -6, -2, 0, 2, 6, 10, 14, 18] as const
export const CROSS_Z = new Set([-14, 0, 14, 18])
export const INNER_AISLE_X = [-21, -15, -9, -3, 3, 9, 15, 21] as const
export const SHELF_Z = [-10, -6, -2, 2, 6, 10] as const

export interface ShelfLocation {
  id: string
  aisle: string
  position: Vec2
  rackX: number
}

export interface PackStation {
  id: string
  position: Vec2
}

export interface RackSegment {
  id: string
  x: number
  z: number
  width: number
  depth: number
}

export const RACK_SEGMENTS: RackSegment[] = [-18, -12, -6, 0, 6, 12, 18].flatMap(
  (x, index) => [
    { id: `R${index + 1}N`, x, z: -6.75, width: 3.6, depth: 10.5 },
    { id: `R${index + 1}S`, x, z: 6.75, width: 3.6, depth: 10.5 },
  ],
)

export const SHELF_LOCATIONS: ShelfLocation[] = INNER_AISLE_X.flatMap((x, aisleIndex) =>
  SHELF_Z.map((z, slotIndex) => ({
    id: `A${String(aisleIndex + 1).padStart(2, '0')}-${String(slotIndex + 1).padStart(2, '0')}`,
    aisle: `Aisle ${aisleIndex + 1}`,
    position: { x, z },
    rackX: x < 0 ? x + 3 : x - 3,
  })),
)

export const PACK_STATIONS: PackStation[] = [
  { id: 'PACK-01', position: { x: -15, z: 18 } },
  { id: 'PACK-02', position: { x: -3, z: 18 } },
  { id: 'PACK-03', position: { x: 3, z: 18 } },
  { id: 'PACK-04', position: { x: 15, z: 18 } },
]

export const CHARGER_POSITIONS: Vec2[] = INNER_AISLE_X.map((x) => ({ x, z: -18 }))

export const RECEIVING_DOCK: Vec2 = { x: -24, z: 18 }
export const SHIPPING_DOCK: Vec2 = { x: 24, z: 18 }

export const NAV_NODES: Vec2[] = NAV_X.flatMap((x) => NAV_Z.map((z) => ({ x, z })))

export const keyOf = (position: Vec2): string => `${position.x},${position.z}`

export const distance = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z)

export const manhattan = (a: Vec2, b: Vec2): number => Math.abs(a.x - b.x) + Math.abs(a.z - b.z)

export function nearestNavNode(position: Vec2): Vec2 {
  let nearest = NAV_NODES[0]
  let best = Number.POSITIVE_INFINITY
  for (const node of NAV_NODES) {
    const d = distance(position, node)
    if (d < best) {
      best = d
      nearest = node
    }
  }
  return { ...nearest }
}

export function getBaseNeighbors(node: Vec2): Vec2[] {
  const neighbors: Vec2[] = []
  const xIndex = NAV_X.indexOf(node.x as (typeof NAV_X)[number])
  const zIndex = NAV_Z.indexOf(node.z as (typeof NAV_Z)[number])

  if (zIndex > 0) neighbors.push({ x: node.x, z: NAV_Z[zIndex - 1] })
  if (zIndex < NAV_Z.length - 1) neighbors.push({ x: node.x, z: NAV_Z[zIndex + 1] })

  if (CROSS_Z.has(node.z)) {
    if (xIndex > 0) neighbors.push({ x: NAV_X[xIndex - 1], z: node.z })
    if (xIndex < NAV_X.length - 1) neighbors.push({ x: NAV_X[xIndex + 1], z: node.z })
  }

  return neighbors
}

export function formatSimTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600) % 24
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
