import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { BankAssembly } from './BankAssembly'
import { CrankshaftAssembly } from './CrankshaftAssembly'
import { IntakeAssembly } from './IntakeAssembly'
import { ExhaustAssembly } from './ExhaustAssembly'
import { AncillarySystems } from './AncillarySystems'

export function EngineAssembly() {
  const explodeRef = useRef(0)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const target = state.selectedCamera === 'exploded' ? 1 : 0
    explodeRef.current += (target - explodeRef.current) * 0.08
  })

  return (
    <group position={[0, 0.35, 0]}>
      <EngineCore />
      <CrankshaftAssembly explodeRef={explodeRef} />
      <BankAssembly sign={-1} explodeRef={explodeRef} />
      <BankAssembly sign={1} explodeRef={explodeRef} />
      <IntakeAssembly explodeRef={explodeRef} />
      <ExhaustAssembly explodeRef={explodeRef} />
      <AncillarySystems explodeRef={explodeRef} />
    </group>
  )
}

function EngineCore() {
  const sideMaterialLeft = useRef<THREE.MeshStandardMaterial>(null)
  const sideMaterialRight = useRef<THREE.MeshStandardMaterial>(null)
  const sumpMaterial = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const cutaway = state.selectedCamera === 'crankshaft' || state.selectedCamera === 'exploded'
    const opacity = cutaway ? 0.12 : 0.72
    if (sideMaterialLeft.current) sideMaterialLeft.current.opacity = opacity
    if (sideMaterialRight.current) sideMaterialRight.current.opacity = opacity
    if (sumpMaterial.current) sumpMaterial.current.opacity = cutaway ? 0.16 : 0.78
  })

  return (
    <group>
      {[-1, 1].map((sign) => (
        <RoundedBox
          key={sign}
          args={[0.3, 1.2, 4.95]}
          radius={0.08}
          smoothness={3}
          position={[sign * 0.66, 0.12, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            ref={sign < 0 ? sideMaterialLeft : sideMaterialRight}
            color="#8e959a"
            metalness={0.88}
            roughness={0.28}
            transparent
            opacity={0.72}
          />
        </RoundedBox>
      ))}

      <RoundedBox args={[1.48, 0.58, 4.8]} radius={0.14} smoothness={4} position={[0, -0.61, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          ref={sumpMaterial}
          color="#565e64"
          metalness={0.82}
          roughness={0.34}
          transparent
          opacity={0.78}
        />
      </RoundedBox>

      {[-2.49, 2.49].map((z) => (
        <mesh key={z} position={[0, 0.06, z]} castShadow receiveShadow>
          <boxGeometry args={[1.62, 1.46, 0.12]} />
          <meshStandardMaterial color="#a4a9ad" metalness={0.91} roughness={0.25} transparent opacity={0.84} />
        </mesh>
      ))}

      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2
        return (
          <mesh key={index} position={[Math.cos(angle) * 0.61, Math.sin(angle) * 0.52 + 0.06, -2.57]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.07, 9]} />
            <meshStandardMaterial color="#373d42" metalness={0.88} roughness={0.24} />
          </mesh>
        )
      })}

      <Html position={[0, -1.04, -1.45]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <CoreLabel />
      </Html>
    </group>
  )
}

function CoreLabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">90° V10 CRANKCASE · 2,997 CC</div>
}
