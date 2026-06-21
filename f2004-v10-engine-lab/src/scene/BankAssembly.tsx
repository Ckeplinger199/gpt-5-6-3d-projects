import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { bankAxis, bankPerpendicular, CYLINDER_SPACING } from './layout'
import { CylinderModule } from './CylinderModule'

interface BankAssemblyProps {
  sign: -1 | 1
  explodeRef: MutableRefObject<number>
}

export function BankAssembly({ sign, explodeRef }: BankAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null)
  const axis = useMemo(() => bankAxis(sign), [sign])
  const perpendicular = useMemo(() => bankPerpendicular(sign), [sign])
  const coverPosition = useMemo(() => axis.clone().multiplyScalar(2.13), [axis])
  const headPosition = useMemo(() => axis.clone().multiplyScalar(1.86), [axis])
  const blockPosition = useMemo(() => axis.clone().multiplyScalar(1.25), [axis])
  const rotationZ = -sign * Math.PI / 4
  const cylinders = sign < 0 ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]

  useFrame(() => {
    if (!groupRef.current) return
    const target = sign * explodeRef.current * 1.25
    groupRef.current.position.x += (target - groupRef.current.position.x) * 0.12
  })

  return (
    <group ref={groupRef}>
      <mesh position={blockPosition} rotation={[0, 0, rotationZ]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.62, 4.72]} />
        <meshStandardMaterial color="#747b81" metalness={0.88} roughness={0.3} />
      </mesh>

      <mesh position={headPosition} rotation={[0, 0, rotationZ]} castShadow receiveShadow>
        <boxGeometry args={[1.02, 0.42, 4.82]} />
        <meshStandardMaterial color="#b4b7b8" metalness={0.92} roughness={0.24} />
      </mesh>

      <RoundedBox
        args={[0.78, 0.34, 4.76]}
        radius={0.09}
        smoothness={3}
        position={coverPosition}
        rotation={[0, 0, rotationZ]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#b5151e" metalness={0.66} roughness={0.24} />
      </RoundedBox>

      {Array.from({ length: 12 }, (_, index) => {
        const along = -2.28 + (index % 6) * 0.91
        const side = index < 6 ? -0.31 : 0.31
        const bolt = coverPosition.clone().add(perpendicular.clone().multiplyScalar(side)).setZ(along)
        return (
          <mesh key={index} position={bolt} quaternion={new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rotationZ)}>
            <cylinderGeometry args={[0.035, 0.035, 0.05, 10]} />
            <meshStandardMaterial color="#d8d9da" metalness={0.95} roughness={0.2} />
          </mesh>
        )
      })}

      {cylinders.map((cylinder) => (
        <CylinderModule key={cylinder} cylinder={cylinder} />
      ))}

      <Camshaft sign={sign} type="intake" axis={axis} perpendicular={perpendicular} />
      <Camshaft sign={sign} type="exhaust" axis={axis} perpendicular={perpendicular} />

      <Html
        position={coverPosition.clone().add(perpendicular.clone().multiplyScalar(sign * -0.05)).setZ(0).toArray() as [number, number, number]}
        center
        transform
        sprite
        distanceFactor={7}
        style={{ pointerEvents: 'none' }}
      >
        <BankBadge sign={sign} />
      </Html>

      {Array.from({ length: 5 }, (_, index) => {
        const z = (index - 2) * CYLINDER_SPACING
        const port = axis.clone().multiplyScalar(1.72).add(new THREE.Vector3(sign * 0.29, -0.08, z))
        return (
          <mesh key={`port-${index}`} position={port} rotation={[0, Math.PI / 2, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.26, 16]} />
            <meshStandardMaterial color="#5d646a" metalness={0.9} roughness={0.26} />
          </mesh>
        )
      })}
    </group>
  )
}

interface CamshaftProps {
  sign: -1 | 1
  type: 'intake' | 'exhaust'
  axis: THREE.Vector3
  perpendicular: THREE.Vector3
}

function Camshaft({ sign, type, axis, perpendicular }: CamshaftProps) {
  const groupRef = useRef<THREE.Group>(null)
  const offset = type === 'intake' ? -0.23 : 0.23
  const position = axis.clone().multiplyScalar(2.01).add(perpendicular.clone().multiplyScalar(offset))

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    if (groupRef.current) {
      groupRef.current.rotation.z = state.crankAngle * 0.5 + (type === 'exhaust' ? Math.PI / 2 : 0) + sign * 0.15
    }
  })

  return (
    <group ref={groupRef} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 4.78, 14]} />
        <meshStandardMaterial color="#7d858c" metalness={0.96} roughness={0.18} />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => {
        const z = (Math.floor(index / 2) - 2) * CYLINDER_SPACING + (index % 2 === 0 ? -0.11 : 0.11)
        return (
          <mesh key={index} position={[0.055, 0, z]} scale={[1.55, 0.85, 0.72]} castShadow>
            <sphereGeometry args={[0.105, 12, 8]} />
            <meshStandardMaterial
              color={type === 'intake' ? '#8fa5ad' : '#9b8178'}
              metalness={0.94}
              roughness={0.21}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function BankBadge({ sign }: { sign: -1 | 1 }) {
  const snapshot = useEngineSnapshot()
  if (!snapshot.overlays.componentLabels) return null
  return <div className="scene-label bank-badge">BANK {sign < 0 ? 'A · C1–5' : 'B · C6–10'} · 053</div>
}
