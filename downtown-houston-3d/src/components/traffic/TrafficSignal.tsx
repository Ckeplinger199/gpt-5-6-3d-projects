
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CityMaterials } from '../useCityMaterials'

export function TrafficSignal({
  position,
  phase,
  materials,
  simulationTime,
}: {
  position: [number, number]
  phase: number
  materials: CityMaterials
  simulationTime: MutableRefObject<number>
}) {
  const redMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#341416', emissive: '#ff3644', emissiveIntensity: 0.08 }),
    [],
  )
  const amberMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#392a10', emissive: '#ffb52c', emissiveIntensity: 0.06 }),
    [],
  )
  const greenMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#123421', emissive: '#39f17b', emissiveIntensity: 0.06 }),
    [],
  )

  useFrame(() => {
    const cycle = (simulationTime.current + phase) % 16
    const green = cycle < 6.3
    const amber = cycle >= 6.3 && cycle < 8
    redMaterial.emissiveIntensity = green || amber ? 0.06 : 4.2
    amberMaterial.emissiveIntensity = amber ? 4.4 : 0.06
    greenMaterial.emissiveIntensity = green ? 3.8 : 0.06
  })

  useEffect(
    () => () => {
      redMaterial.dispose()
      amberMaterial.dispose()
      greenMaterial.dispose()
    },
    [amberMaterial, greenMaterial, redMaterial],
  )

  return (
    <group position={[position[0] + 7, 0.5, position[1] + 7]}>
      <mesh position={[0, 5.8, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.24, 11, 8]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[-3.5, 11.1, 0]}>
        <boxGeometry args={[7.2, 0.28, 0.28]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <group position={[-6.4, 10.5, 0]}>
        <mesh>
          <boxGeometry args={[1.5, 4.3, 1.35]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 1.25, -0.71]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.42, 16]} />
          <primitive object={redMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 0, -0.71]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.42, 16]} />
          <primitive object={amberMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -1.25, -0.71]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.42, 16]} />
          <primitive object={greenMaterial} attach="material" />
        </mesh>
      </group>
    </group>
  )
}
