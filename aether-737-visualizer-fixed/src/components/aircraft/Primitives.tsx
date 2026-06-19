import { useFrame } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'

export function AnimatedAssembly({
  children,
  offset = [0, 0, 0],
  rotationOffset = [0, 0, 0],
  speed = 4.2,
}: {
  children: ReactNode
  offset?: [number, number, number]
  rotationOffset?: [number, number, number]
  speed?: number
}) {
  const ref = useRef<THREE.Group>(null)
  const exploded = useAircraftStore((state) => state.exploded)
  const paused = useAircraftStore((state) => state.paused)

  useFrame((_, delta) => {
    if (!ref.current || paused) return
    const factor = exploded ? 1 : 0
    ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, offset[0] * factor, speed, delta)
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, offset[1] * factor, speed, delta)
    ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, offset[2] * factor, speed, delta)
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, rotationOffset[0] * factor, speed, delta)
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, rotationOffset[1] * factor, speed, delta)
    ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, rotationOffset[2] * factor, speed, delta)
  })

  return <group ref={ref}>{children}</group>
}

export function CylinderBetween({
  start,
  end,
  radius,
  color,
  radialSegments = 12,
  metalness = 0.72,
  roughness = 0.3,
}: {
  start: [number, number, number]
  end: [number, number, number]
  radius: number
  color: string
  radialSegments?: number
  metalness?: number
  roughness?: number
}) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...start)
    const b = new THREE.Vector3(...end)
    const direction = b.clone().sub(a)
    const lengthValue = direction.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    return { midpoint: a.add(b).multiplyScalar(0.5), quaternion: q, length: lengthValue }
  }, [end, start])

  return (
    <mesh position={midpoint} quaternion={quaternion} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, length, radialSegments]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  )
}

export function FastenerRing({
  position,
  rotation = [0, 0, 0],
  radius,
  color = '#6e7b80',
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  radius: number
  color?: string
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <torusGeometry args={[radius, 0.012, 6, 80]} />
      <meshStandardMaterial color={color} metalness={0.75} roughness={0.35} />
    </mesh>
  )
}

export function EmissiveLens({
  position,
  color,
  intensity = 4,
  scale = 0.12,
  visible = true,
}: {
  position: [number, number, number]
  color: string
  intensity?: number
  scale?: number
  visible?: boolean
}) {
  return (
    <mesh position={position} visible={visible}>
      <sphereGeometry args={[scale, 14, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
    </mesh>
  )
}
