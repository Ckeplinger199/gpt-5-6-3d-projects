import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useRaceStore } from '../../store'

export function RainField() {
  const rain = useRaceStore((state) => state.conditions.rain)
  const pointsRef = useRef<THREE.Points>(null)
  const { camera } = useThree()
  const positions = useMemo(() => {
    const count = 1200
    const array = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      array[i * 3] = Math.sin(i * 91.17) * 46
      array[i * 3 + 1] = ((i * 3.71) % 15) + 0.5
      array[i * 3 + 2] = Math.cos(i * 63.41) * 38
    }
    return array
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current || !rain) return
    pointsRef.current.position.x = camera.position.x
    pointsRef.current.position.z = camera.position.z - 8
    const attribute = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < attribute.count; i += 1) {
      let y = attribute.getY(i) - delta * 27
      let x = attribute.getX(i) - delta * 2.5
      if (y < -0.2) y += 15.5
      if (x < -47) x += 94
      attribute.setY(i, y)
      attribute.setX(i, x)
    }
    attribute.needsUpdate = true
  })

  if (!rain) return null
  return (
    <points ref={pointsRef} frustumCulled={false} renderOrder={30}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#b9d8ec" size={0.045} transparent opacity={0.72} depthWrite={false} />
    </points>
  )
}

export function AmbientParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const night = useRaceStore((state) => state.conditions.night)
  const positions = useMemo(() => {
    const array = new Float32Array(180 * 3)
    for (let i = 0; i < 180; i += 1) {
      array[i * 3] = Math.sin(i * 31.7) * 24
      array[i * 3 + 1] = ((i * 1.93) % 8) + 0.4
      array[i * 3 + 2] = -18 + ((i * 8.11) % 30)
    }
    return array
  }, [])
  useFrame((state) => {
    if (pointsRef.current) pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.015
  })
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={night ? '#8fc4d4' : '#d9e4e6'} size={0.025} transparent opacity={night ? 0.28 : 0.12} depthWrite={false} />
    </points>
  )
}
