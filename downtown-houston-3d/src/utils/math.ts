import * as THREE from 'three'

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const smoothstep = (edge0: number, edge1: number, value: number) => {
  const x = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return x * x * (3 - 2 * x)
}

export const seeded = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

export const hash2 = (x: number, z: number) => seeded(x * 0.173 + z * 0.731)

export interface PolylineSample {
  position: THREE.Vector3
  tangent: THREE.Vector3
}

interface PolylineMetrics {
  lengths: number[]
  total: number
}

const polylineMetrics = new WeakMap<readonly THREE.Vector3[], PolylineMetrics>()

const getPolylineMetrics = (points: readonly THREE.Vector3[]) => {
  const cached = polylineMetrics.get(points)
  if (cached) return cached

  const lengths: number[] = []
  let total = 0
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]
    const next = points[(index + 1) % points.length]
    const length = current.distanceTo(next)
    lengths.push(length)
    total += length
  }

  const metrics = { lengths, total }
  polylineMetrics.set(points, metrics)
  return metrics
}

export const sampleClosedPolyline = (
  points: readonly THREE.Vector3[],
  normalizedDistance: number,
  result: PolylineSample = {
    position: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
  },
): PolylineSample => {
  const { lengths, total } = getPolylineMetrics(points)
  let target = ((normalizedDistance % 1) + 1) % 1
  target *= total

  let traversed = 0
  for (let index = 0; index < points.length; index += 1) {
    const segmentLength = lengths[index]
    if (target <= traversed + segmentLength || index === points.length - 1) {
      const current = points[index]
      const next = points[(index + 1) % points.length]
      const local = segmentLength === 0 ? 0 : (target - traversed) / segmentLength
      result.position.copy(current).lerp(next, local)
      result.tangent.copy(next).sub(current).normalize()
      return result
    }
    traversed += segmentLength
  }

  result.position.copy(points[0])
  result.tangent.copy(points[1]).sub(points[0]).normalize()
  return result
}

export const trafficDensityForHour = (hour: number) => {
  const wrapped = ((hour % 24) + 24) % 24
  const morningPeak = Math.exp(-Math.pow((wrapped - 8.15) / 1.65, 2))
  const eveningPeak = Math.exp(-Math.pow((wrapped - 17.35) / 1.9, 2))
  const lunch = 0.28 * Math.exp(-Math.pow((wrapped - 12.5) / 2.4, 2))
  const overnight = smoothstep(4.5, 6.5, wrapped) * (1 - smoothstep(21.5, 24, wrapped))
  return clamp(0.24 + 0.48 * morningPeak + 0.58 * eveningPeak + lunch + 0.18 * overnight, 0.2, 1)
}

export const pedestrianDensityForHour = (hour: number) => {
  const wrapped = ((hour % 24) + 24) % 24
  const morning = 0.5 * Math.exp(-Math.pow((wrapped - 8.2) / 1.8, 2))
  const lunch = 0.7 * Math.exp(-Math.pow((wrapped - 12.3) / 2.1, 2))
  const evening = 0.85 * Math.exp(-Math.pow((wrapped - 18.2) / 2.4, 2))
  return clamp(0.18 + morning + lunch + evening, 0.18, 1)
}

export const nightFactorForHour = (hour: number) => {
  const wrapped = ((hour % 24) + 24) % 24
  if (wrapped >= 19.5) return smoothstep(19.5, 22, wrapped)
  if (wrapped <= 6.5) return 1 - smoothstep(4.4, 6.5, wrapped)
  return 0
}
