import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { CRANK_RADIUS, crankPinPhase, cylinderBankSign, cylinderZ } from './layout'

interface CrankshaftAssemblyProps {
  explodeRef: MutableRefObject<number>
}

export function CrankshaftAssembly({ explodeRef }: CrankshaftAssemblyProps) {
  const carrierRef = useRef<THREE.Group>(null)
  const rotatingRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    if (carrierRef.current) {
      const target = -explodeRef.current * 1.1
      carrierRef.current.position.y += (target - carrierRef.current.position.y) * 0.12
    }
    if (rotatingRef.current) rotatingRef.current.rotation.z = state.crankAngle
  })

  return (
    <group ref={carrierRef}>
      <group ref={rotatingRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.115, 0.115, 5.62, 20]} />
          <meshStandardMaterial color="#7f878e" metalness={0.98} roughness={0.16} />
        </mesh>

        {Array.from({ length: 6 }, (_, index) => {
          const z = -2.35 + index * 0.94
          return (
            <group key={`web-${index}`} position={[0, 0, z]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.47, 0.47, 0.085, 24]} />
                <meshStandardMaterial color="#4f575e" metalness={0.95} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.32, 0]} scale={[1.25, 0.72, 1]} castShadow>
                <sphereGeometry args={[0.28, 16, 10]} />
                <meshStandardMaterial color="#697178" metalness={0.94} roughness={0.22} />
              </mesh>
            </group>
          )
        })}

        {Array.from({ length: 10 }, (_, index) => {
          const cylinder = index + 1
          const phase = crankPinPhase(cylinder)
          const z = cylinderZ(cylinder) + cylinderBankSign(cylinder) * 0.09
          return (
            <group key={`pin-${cylinder}`} position={[Math.cos(phase) * CRANK_RADIUS, Math.sin(phase) * CRANK_RADIUS, z]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.095, 0.095, 0.28, 16]} />
                <meshStandardMaterial color="#c1c5c8" metalness={0.98} roughness={0.13} />
              </mesh>
              <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.13, 0.02, 8, 18]} />
                <meshStandardMaterial color="#30363b" metalness={0.9} roughness={0.22} />
              </mesh>
            </group>
          )
        })}

        <Flywheel />
      </group>

      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.78, 0.78, 5.05, 24, 1, true]} />
        <meshPhysicalMaterial
          color="#4b6870"
          transparent
          opacity={0.055}
          roughness={0.15}
          metalness={0.2}
          clearcoat={0.28}
          clearcoatRoughness={0.24}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Html position={[0, -0.86, -0.1]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <CrankLabel />
      </Html>
    </group>
  )
}

function Flywheel() {
  return (
    <group position={[0, 0, 2.76]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.18, 36]} />
        <meshStandardMaterial color="#4f555b" metalness={0.96} roughness={0.19} />
      </mesh>
      {Array.from({ length: 18 }, (_, index) => {
        const angle = (index / 18) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.57, Math.sin(angle) * 0.57, 0.11]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.036, 0.036, 0.06, 9]} />
            <meshStandardMaterial color="#b8bdc1" metalness={0.98} roughness={0.14} />
          </mesh>
        )
      })}
      {[0.18, 0.29, 0.4].map((offset, index) => (
        <mesh key={offset} position={[0, 0, offset]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.55 - index * 0.035, 0.55 - index * 0.035, 0.08, 30]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? '#262c31' : '#90979d'}
            metalness={0.9}
            roughness={index % 2 === 0 ? 0.42 : 0.21}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.42, 20]} />
        <meshStandardMaterial color="#9ca2a7" metalness={0.95} roughness={0.19} />
      </mesh>
    </group>
  )
}

function CrankLabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">NITRIDED CRANK · 10 ROD JOURNALS</div>
}
