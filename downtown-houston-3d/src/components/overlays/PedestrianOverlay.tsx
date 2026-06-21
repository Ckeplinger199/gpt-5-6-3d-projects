
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { pedestrianDensityForHour } from '../../utils/math'
import type { OverlayClockProps } from './types'

function DensityPulse({
  position,
  radius,
  phase,
  density,
  simulationTime,
}: {
  position: [number, number, number]
  radius: number
  phase: number
  density: number
  simulationTime: MutableRefObject<number>
}) {
  const groupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    const pulse = (Math.sin(simulationTime.current * 1.6 + phase) + 1) / 2
    if (groupRef.current) groupRef.current.scale.setScalar(0.68 + density * 0.24 + pulse * 0.18)
    if (materialRef.current) materialRef.current.opacity = 0.06 + density * 0.13 + pulse * 0.1
  })
  return (
    <group ref={groupRef} position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 48]} />
        <meshBasicMaterial
          ref={materialRef}
          color="#f4b95e"
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.76, radius * 0.84, 48]} />
        <meshBasicMaterial color="#fff0bf" transparent opacity={0.35 + density * 0.35} depthWrite={false} />
      </mesh>
    </group>
  )
}

export function PedestrianOverlay({
  simulationTime,
  timeOfDay,
}: OverlayClockProps) {
  const density = pedestrianDensityForHour(timeOfDay)
  const hotspots = useMemo(
    () => [
      { position: [150, 3, 45] as [number, number, number], radius: 42 },
      { position: [-30, 3, -10] as [number, number, number], radius: 34 },
      { position: [-245, 3, -145] as [number, number, number], radius: 30 },
      { position: [180, 3, 155] as [number, number, number], radius: 33 },
      { position: [-150, 3, -240] as [number, number, number], radius: 25 },
    ],
    [],
  )
  return (
    <group>
      {hotspots.map((hotspot, index) => (
        <DensityPulse
          key={`pedestrian-hotspot-${index}`}
          position={hotspot.position}
          radius={hotspot.radius}
          phase={index * 0.9}
          density={density}
          simulationTime={simulationTime}
        />
      ))}
      <Html position={[150, 25, 45]} center distanceFactor={260} style={{ pointerEvents: 'none' }}>
        <div className="overlay-callout">
          <strong>{Math.round(density * 100)}%</strong>
          <span>foot traffic</span>
        </div>
      </Html>
    </group>
  )
}
