
import { useFrame } from '@react-three/fiber'
import { useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CityMaterials } from '../useCityMaterials'

export function StorefrontStrip({ z, side, materials, index }: { z: number; side: -1 | 1; materials: CityMaterials; index: number }) {
  const x = side === -1 ? -52.5 : -7.5
  const awningColor = index % 3 === 0 ? materials.redAccent : index % 3 === 1 ? materials.yellowAccent : materials.greenAccent
  return (
    <group position={[x, 1.15, z]} rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[22, 6.2, 0.65]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
      {[-7.2, 0, 7.2].map((xOffset) => (
        <mesh key={`store-mullion-${xOffset}`} position={[xOffset, 3.2, -0.4]}>
          <boxGeometry args={[0.35, 6.4, 0.55]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 6.8, -1.5]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[22.5, 0.55, 3.4]} />
        <primitive object={awningColor} attach="material" />
      </mesh>
    </group>
  )
}

export function FoodTruck({ position, color, materials }: { position: [number, number, number]; color: string; materials: CityMaterials }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <boxGeometry args={[4.2, 4.5, 9.2]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[-2.15, 2.9, 0]}>
        <boxGeometry args={[0.3, 2.2, 5.1]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
      <mesh position={[-2.6, 4.1, 0]} rotation={[0, 0, -0.28]}>
        <boxGeometry args={[1.4, 0.35, 6]} />
        <meshStandardMaterial color="#f3e0b8" roughness={0.75} />
      </mesh>
      {[-3.1, 3.1].map((z) => (
        <group key={`food-truck-wheels-${z}`} position={[0, 0.45, z]}>
          <mesh position={[-2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.7, 0.7, 0.4, 14]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
          <mesh position={[2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.7, 0.7, 0.4, 14]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Bench({ position, rotation = 0, materials }: { position: [number, number, number]; rotation?: number; materials: CityMaterials }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.3, 0]}>
        <boxGeometry args={[5.2, 0.45, 1.4]} />
        <meshStandardMaterial color="#6c4d2f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.1, 0.55]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[5.2, 1.25, 0.35]} />
        <meshStandardMaterial color="#6c4d2f" roughness={0.9} />
      </mesh>
      {[-1.8, 1.8].map((x) => (
        <mesh key={`bench-leg-${x}`} position={[x, 0.65, 0]}>
          <boxGeometry args={[0.32, 1.3, 1.1]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

export function ConstructionZone({ materials, simulationTime }: { materials: CityMaterials; simulationTime: MutableRefObject<number> }) {
  const craneTop = useRef<THREE.Group>(null)
  useFrame(() => {
    if (craneTop.current) craneTop.current.rotation.y = simulationTime.current * 0.055
  })

  return (
    <group position={[60, 1.05, 270]}>
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <boxGeometry args={[48, 1, 48]} />
        <meshStandardMaterial color="#6a594a" roughness={1} />
      </mesh>
      <mesh position={[-8, 4.5, -5]} castShadow>
        <boxGeometry args={[27, 8, 25]} />
        <meshStandardMaterial color="#858a86" roughness={0.9} />
      </mesh>
      {[-18, -6, 6, 18].map((x) => (
        <mesh key={`rebar-${x}`} position={[x, 10, 8]}>
          <cylinderGeometry args={[0.18, 0.18, 19, 8]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}
      <group position={[18, 0, -14]}>
        <mesh position={[0, 30, 0]} castShadow>
          <boxGeometry args={[2.2, 60, 2.2]} />
          <primitive object={materials.yellowAccent} attach="material" />
        </mesh>
        {Array.from({ length: 9 }, (_, index) => (
          <group key={`crane-brace-${index}`} position={[0, 6 + index * 6, 0]} rotation={[0, 0, index % 2 ? 0.72 : -0.72]}>
            <mesh>
              <boxGeometry args={[0.45, 7.8, 0.45]} />
              <primitive object={materials.darkMetal} attach="material" />
            </mesh>
          </group>
        ))}
        <group ref={craneTop} position={[0, 59, 0]}>
          <mesh position={[-15, 0, 0]}>
            <boxGeometry args={[32, 1.2, 1.2]} />
            <primitive object={materials.yellowAccent} attach="material" />
          </mesh>
          <mesh position={[10, 0, 0]}>
            <boxGeometry args={[20, 1.2, 1.2]} />
            <primitive object={materials.yellowAccent} attach="material" />
          </mesh>
          <mesh position={[-26, -8, 0]}>
            <boxGeometry args={[0.18, 16, 0.18]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
          <mesh position={[-26, -16.5, 0]}>
            <boxGeometry args={[2.2, 1.2, 1.2]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        </group>
      </group>
      {[-20, -12, -4, 4, 12, 20].map((x, index) => (
        <group key={`construction-barrier-${x}`} position={[x, 1.2, -23]}>
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[6, 1.2, 0.5]} />
            <meshStandardMaterial color={index % 2 ? '#f2f0df' : '#df7d26'} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[1, 0.3, 2.4]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
