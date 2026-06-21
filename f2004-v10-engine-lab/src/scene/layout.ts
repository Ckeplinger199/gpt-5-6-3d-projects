import * as THREE from 'three'
import { FIRING_INTERVAL_DEG, FIRING_ORDER } from '../engine/constants'
import { mod } from '../utils/math'

export const BANK_ANGLE = Math.PI / 4
export const CRANK_RADIUS = 0.34
export const ROD_LENGTH = 1.25
export const CYLINDER_SPACING = 0.94
export const ENGINE_LENGTH = 4.8

export const cylinderBankSign = (cylinder: number): -1 | 1 => (cylinder <= 5 ? -1 : 1)
export const cylinderIndexInBank = (cylinder: number): number => (cylinder - 1) % 5
export const cylinderZ = (cylinder: number): number => (cylinderIndexInBank(cylinder) - 2) * CYLINDER_SPACING

export const bankAxis = (sign: -1 | 1): THREE.Vector3 =>
  new THREE.Vector3(sign * Math.SQRT1_2, Math.SQRT1_2, 0)

export const bankPerpendicular = (sign: -1 | 1): THREE.Vector3 =>
  new THREE.Vector3(Math.SQRT1_2, -sign * Math.SQRT1_2, 0)

export const firingIndexForCylinder = (cylinder: number): number => FIRING_ORDER.indexOf(cylinder as (typeof FIRING_ORDER)[number])
export const firingOffsetDeg = (cylinder: number): number => firingIndexForCylinder(cylinder) * FIRING_INTERVAL_DEG
export const crankPinPhase = (cylinder: number): number => -THREE.MathUtils.degToRad(mod(firingOffsetDeg(cylinder), 360))

export const pistonDistance = (theta: number): number => {
  const sin = Math.sin(theta)
  return CRANK_RADIUS * Math.cos(theta) + Math.sqrt(ROD_LENGTH ** 2 - (CRANK_RADIUS * sin) ** 2)
}

export const crankPinPosition = (cylinder: number, crankAngle: number): THREE.Vector3 => {
  const sign = cylinderBankSign(cylinder)
  const axis = bankAxis(sign)
  const perpendicular = bankPerpendicular(sign)
  const theta = crankAngle + crankPinPhase(cylinder)
  return axis
    .clone()
    .multiplyScalar(CRANK_RADIUS * Math.cos(theta))
    .add(perpendicular.clone().multiplyScalar(CRANK_RADIUS * Math.sin(theta)))
    .setZ(cylinderZ(cylinder) + sign * 0.09)
}

export const pistonPinPosition = (cylinder: number, crankAngle: number): THREE.Vector3 => {
  const sign = cylinderBankSign(cylinder)
  const axis = bankAxis(sign)
  const theta = crankAngle + crankPinPhase(cylinder)
  return axis.multiplyScalar(pistonDistance(theta)).setZ(cylinderZ(cylinder))
}

export const orientAlongVector = (object: THREE.Object3D, direction: THREE.Vector3): void => {
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
}

export const setObjectBetween = (
  object: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3,
  lengthScale = 1,
): void => {
  const midpoint = start.clone().add(end).multiplyScalar(0.5)
  const direction = end.clone().sub(start)
  const length = direction.length()
  object.position.copy(midpoint)
  orientAlongVector(object, direction)
  object.scale.set(1, length * lengthScale, 1)
}

export const cylinderLabel = (cylinder: number): string => {
  const index = firingIndexForCylinder(cylinder)
  return `C${cylinder} · #${index + 1}`
}
