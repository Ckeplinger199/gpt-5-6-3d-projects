import { useMemo } from 'react'
import * as THREE from 'three'
import { setObjectBetween } from './layout'

interface BeamProps {
  start: [number, number, number]
  end: [number, number, number]
  radius?: number
  color?: string
  metalness?: number
  roughness?: number
  opacity?: number
}

export function Beam({
  start,
  end,
  radius = 0.07,
  color = '#66717b',
  metalness = 0.78,
  roughness = 0.3,
  opacity = 1,
}: BeamProps) {
  const transform = useMemo(() => {
    const object = new THREE.Object3D()
    setObjectBetween(object, new THREE.Vector3(...start), new THREE.Vector3(...end))
    return {
      position: object.position.toArray() as [number, number, number],
      quaternion: object.quaternion.toArray() as [number, number, number, number],
      length: new THREE.Vector3(...end).distanceTo(new THREE.Vector3(...start)),
    }
  }, [start, end])

  return (
    <mesh position={transform.position} quaternion={transform.quaternion} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, transform.length, 12]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  )
}

interface TubeProps {
  points: THREE.Vector3[]
  radius: number
  color: string
  metalness?: number
  roughness?: number
  opacity?: number
  emissive?: string
  emissiveIntensity?: number
  tubularSegments?: number
}

export function StaticTube({
  points,
  radius,
  color,
  metalness = 0.2,
  roughness = 0.35,
  opacity = 1,
  emissive = '#000000',
  emissiveIntensity = 0,
  tubularSegments = 42,
}: TubeProps) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, tubularSegments, radius, 9, false)
  }, [points, radius, tubularSegments])

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        transparent={opacity < 1}
        opacity={opacity}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  )
}
