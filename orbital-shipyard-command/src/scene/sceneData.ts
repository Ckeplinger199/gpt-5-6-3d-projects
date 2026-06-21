import { CatmullRomCurve3, Vector3 } from 'three'

export const DRONE_COUNT = 12

export const droneRoutes = Array.from({ length: DRONE_COUNT }, (_, index) => {
  const lane = index % 4
  const side = index % 2 === 0 ? 1 : -1
  const vertical = index % 3 === 0 ? 1 : index % 3 === 1 ? 0.2 : -0.8
  const pickup = new Vector3(-18 + lane * 3.1, 9.5 * side, 12 * vertical)
  const deliveryAngle = (index / DRONE_COUNT) * Math.PI * 2 + 0.35
  const delivery = new Vector3(
    -8 + (index % 6) * 3.25,
    Math.cos(deliveryAngle) * 5.7,
    Math.sin(deliveryAngle) * 5.7,
  )
  const midA = pickup.clone().multiplyScalar(0.7).add(new Vector3(4, side * 4, 0))
  const midB = new Vector3(delivery.x - 3, delivery.y * 1.85, delivery.z * 1.85)
  const returnLane = new Vector3(-10 + lane * 2.5, -pickup.y * 0.7, pickup.z * 0.75)

  return new CatmullRomCurve3([pickup, midA, midB, delivery, returnLane, pickup], true, 'catmullrom', 0.42)
})

export function getDronePhase(index: number, orbitalTime: number) {
  const cycle = 25 + (index % 4) * 3.5
  return ((orbitalTime / cycle + index * 0.113) % 1 + 1) % 1
}

export function getDronePosition(index: number, orbitalTime: number, target = new Vector3()) {
  return droneRoutes[index].getPointAt(getDronePhase(index, orbitalTime), target)
}

export function getDroneTask(index: number, orbitalTime: number) {
  const phase = getDronePhase(index, orbitalTime)
  if (phase < 0.13) return 'Collecting component'
  if (phase < 0.42) return 'Outbound transfer'
  if (phase < 0.57) return 'Precision placement'
  if (phase < 0.7) return 'Optical inspection'
  if (phase < 0.9) return 'Returning to parts bay'
  return 'Charge / task sync'
}

export const cargoApproachCurve = new CatmullRomCurve3(
  [
    new Vector3(72, 22, -48),
    new Vector3(45, 14, -34),
    new Vector3(27, 7, -26),
    new Vector3(12, -1.5, -21),
    new Vector3(2, -3, -20),
  ],
  false,
  'catmullrom',
  0.4,
)

export function getCargoState(orbitalTime: number, dockingDelayed: boolean) {
  const cycle = ((orbitalTime % 110) + 110) % 110
  if (dockingDelayed && cycle < 72) {
    const holdPhase = (orbitalTime * 0.025) % 1
    return {
      phase: 'HOLDING' as const,
      position: new Vector3(
        34 + Math.cos(holdPhase * Math.PI * 2) * 4,
        11 + Math.sin(holdPhase * Math.PI * 2) * 2,
        -31 + Math.sin(holdPhase * Math.PI * 2) * 3,
      ),
      curveT: 0.55,
    }
  }
  if (cycle < 34) {
    const t = cycle / 34
    return { phase: 'APPROACH' as const, position: cargoApproachCurve.getPointAt(t), curveT: t }
  }
  if (cycle < 72) {
    return { phase: 'DOCKED' as const, position: cargoApproachCurve.getPointAt(1), curveT: 1 }
  }
  const t = (cycle - 72) / 38
  return { phase: 'DEPARTING' as const, position: cargoApproachCurve.getPointAt(1 - t), curveT: 1 - t }
}

export const tugCurve = new CatmullRomCurve3(
  [
    new Vector3(-30, -7, 18),
    new Vector3(-20, -3, 14),
    new Vector3(-14, 1, 10),
    new Vector3(-7, 3.5, 7),
    new Vector3(-2, 4.1, 6.2),
    new Vector3(-12, 10, 10),
    new Vector3(-30, -7, 18),
  ],
  true,
  'catmullrom',
  0.4,
)

export function getTugPosition(index: number, orbitalTime: number, target = new Vector3()) {
  const phase = ((orbitalTime / 54 + index * 0.09) % 1 + 1) % 1
  return tugCurve.getPointAt(phase, target)
}

export const assemblyNodes = [
  new Vector3(-9.5, 4.8, 1.4),
  new Vector3(-4.5, -4.7, -1.8),
  new Vector3(1.5, 3.4, 4.2),
  new Vector3(6.5, -2.7, 4.7),
  new Vector3(10.2, 2.1, -3.6),
]
