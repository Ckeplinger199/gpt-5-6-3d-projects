import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CityMaterials } from './useCityMaterials'

interface TransitProps {
  materials: CityMaterials
  simulationTime: MutableRefObject<number>
  trainRef: MutableRefObject<THREE.Group | null>
}

const stationStops = [-240, -120, 0, 120, 240]

export function Transit({ materials, simulationTime, trainRef }: TransitProps) {
  const sleeperRef = useRef<THREE.InstancedMesh>(null)
  const poleRef = useRef<THREE.InstancedMesh>(null)
  const wireRef = useRef<THREE.InstancedMesh>(null)
  const sleepers = useMemo(() => Array.from({ length: 101 }, (_, index) => -300 + index * 6), [])
  const poles = useMemo(() => Array.from({ length: 23 }, (_, index) => -286 + index * 26), [])

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4()
    sleepers.forEach((z, index) => {
      matrix.makeTranslation(-30, 0.99, z)
      sleeperRef.current?.setMatrixAt(index, matrix)
    })
    if (sleeperRef.current) sleeperRef.current.instanceMatrix.needsUpdate = true

    poles.forEach((z, index) => {
      matrix.makeTranslation(-23.7, 7.8, z)
      poleRef.current?.setMatrixAt(index, matrix)
      matrix.makeTranslation(-30, 14.8, z)
      wireRef.current?.setMatrixAt(index, matrix)
    })
    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true
    if (wireRef.current) wireRef.current.instanceMatrix.needsUpdate = true
  }, [poles, sleepers])

  useFrame(() => {
    if (!trainRef.current) return
    const cycle = (simulationTime.current * 0.032) % 2
    const forward = cycle < 1
    const linear = forward ? cycle : 2 - cycle
    const eased = 0.5 - 0.5 * Math.cos(linear * Math.PI)
    const z = -285 + eased * 570
    trainRef.current.position.set(-30, 2.2, z)
    trainRef.current.rotation.y = forward ? 0 : Math.PI
  })

  return (
    <group>
      <mesh position={[-32.35, 1.05, 0]}>
        <boxGeometry args={[0.28, 0.25, 615]} />
        <primitive object={materials.rail} attach="material" />
      </mesh>
      <mesh position={[-27.65, 1.05, 0]}>
        <boxGeometry args={[0.28, 0.25, 615]} />
        <primitive object={materials.rail} attach="material" />
      </mesh>
      <instancedMesh ref={sleeperRef} args={[undefined, undefined, sleepers.length]}>
        <boxGeometry args={[7.3, 0.18, 0.45]} />
        <primitive object={materials.darkMetal} attach="material" />
      </instancedMesh>

      <instancedMesh ref={poleRef} args={[undefined, undefined, poles.length]}>
        <cylinderGeometry args={[0.18, 0.25, 14, 8]} />
        <primitive object={materials.darkMetal} attach="material" />
      </instancedMesh>
      <instancedMesh ref={wireRef} args={[undefined, undefined, poles.length]}>
        <boxGeometry args={[12.8, 0.16, 0.16]} />
        <primitive object={materials.darkMetal} attach="material" />
      </instancedMesh>
      <mesh position={[-30, 14.8, 0]}>
        <boxGeometry args={[0.1, 0.1, 610]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>

      {stationStops.map((z, index) => (
        <group key={`station-${z}`} position={[-30, 0, z]}>
          <mesh position={[-7.1, 1.15, 0]} receiveShadow>
            <boxGeometry args={[5.6, 0.75, 30]} />
            <primitive object={materials.sidewalk} attach="material" />
          </mesh>
          <mesh position={[7.1, 1.15, 0]} receiveShadow>
            <boxGeometry args={[5.6, 0.75, 30]} />
            <primitive object={materials.sidewalk} attach="material" />
          </mesh>
          <mesh position={[-8, 7.2, 0]}>
            <boxGeometry args={[0.5, 0.5, 24]} />
            <primitive object={materials.metal} attach="material" />
          </mesh>
          <mesh position={[8, 7.2, 0]}>
            <boxGeometry args={[0.5, 0.5, 24]} />
            <primitive object={materials.metal} attach="material" />
          </mesh>
          {[-11, 11].map((offset) => (
            <group key={`station-shelter-${offset}`} position={[index % 2 === 0 ? -8 : 8, 0, offset]}>
              <mesh position={[0, 4.1, 0]}>
                <cylinderGeometry args={[0.16, 0.18, 7, 8]} />
                <primitive object={materials.darkMetal} attach="material" />
              </mesh>
              <mesh position={[0, 7.5, 0]}>
                <boxGeometry args={[4.2, 0.35, 5.5]} />
                <primitive object={materials.warmGlass} attach="material" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <group ref={trainRef}>
        {[-18, 0, 18].map((offset, index) => (
          <group key={`train-car-${offset}`} position={[0, 0, offset]}>
            <mesh position={[0, 3.5, 0]} castShadow>
              <boxGeometry args={[7.2, 6.2, 16]} />
              <meshStandardMaterial color={index === 1 ? '#d9d8d1' : '#e6e4dc'} roughness={0.42} metalness={0.35} />
            </mesh>
            <mesh position={[0, 5.2, 0]}>
              <boxGeometry args={[7.34, 2.3, 12.8]} />
              <meshStandardMaterial color="#263d48" emissive="#92b9c1" emissiveIntensity={0.12} roughness={0.18} metalness={0.45} />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[7.35, 1.3, 15.4]} />
              <meshStandardMaterial color="#c83e42" roughness={0.5} metalness={0.12} />
            </mesh>
            {[-5.4, 5.4].map((wheelZ) => (
              <group key={`wheels-${wheelZ}`} position={[0, 0.45, wheelZ]}>
                <mesh position={[-3.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.72, 0.72, 0.5, 16]} />
                  <primitive object={materials.darkMetal} attach="material" />
                </mesh>
                <mesh position={[3.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.72, 0.72, 0.5, 16]} />
                  <primitive object={materials.darkMetal} attach="material" />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        <mesh position={[0, 7.2, 0]} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[2.5, 0.12, 8, 4]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 9.5, 0]}>
          <boxGeometry args={[0.15, 4.5, 0.15]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      </group>
    </group>
  )
}
