import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { pulseWindow } from '../utils/math'
import { firingOffsetDeg, cylinderZ, cylinderBankSign } from './layout'
import { useCarbonTexture } from './materials'

interface IntakeAssemblyProps {
  explodeRef: MutableRefObject<number>
}

export function IntakeAssembly({ explodeRef }: IntakeAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null)
  const carbonTexture = useCarbonTexture()

  useFrame(() => {
    if (!groupRef.current) return
    const target = explodeRef.current * 1.55
    groupRef.current.position.y += (target - groupRef.current.position.y) * 0.12
  })

  return (
    <group ref={groupRef}>
      <RoundedBox args={[1.68, 0.17, 4.96]} radius={0.08} smoothness={3} position={[0, 2.18, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={carbonTexture} color="#171b1f" metalness={0.32} roughness={0.32} />
      </RoundedBox>

      {[-1, 1].map((sign) => (
        <RoundedBox
          key={sign}
          args={[0.15, 1.22, 5.02]}
          radius={0.07}
          smoothness={3}
          position={[sign * 0.93, 2.73, 0]}
          rotation={[0, 0, -sign * 0.08]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={carbonTexture}
            color="#101317"
            metalness={0.4}
            roughness={0.27}
            transparent
            opacity={0.92}
          />
        </RoundedBox>
      ))}

      {[-2.46, 2.46].map((z) => (
        <RoundedBox key={z} args={[1.94, 1.1, 0.14]} radius={0.06} smoothness={3} position={[0, 2.72, z]} castShadow>
          <meshStandardMaterial map={carbonTexture} color="#111419" metalness={0.38} roughness={0.3} />
        </RoundedBox>
      ))}

      <RoundedBox args={[1.92, 0.16, 5.0]} radius={0.08} smoothness={3} position={[0, 3.32, 0]} castShadow>
        <meshStandardMaterial map={carbonTexture} color="#0d1014" metalness={0.42} roughness={0.25} />
      </RoundedBox>

      {Array.from({ length: 10 }, (_, index) => (
        <IntakeTrumpet key={index + 1} cylinder={index + 1} />
      ))}

      <FuelRails />
      <AirflowParticles />
      <FuelParticles />

      <Html position={[0, 3.68, -0.15]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <IntakeLabel />
      </Html>
    </group>
  )
}

function IntakeTrumpet({ cylinder }: { cylinder: number }) {
  const sign = cylinderBankSign(cylinder)
  const z = cylinderZ(cylinder)
  const groupRef = useRef<THREE.Group>(null)
  const throttleRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const injectorMaterialRef = useRef<THREE.MeshStandardMaterial>(null)
  const x = sign * 0.48

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const localCycle = ((state.cycleAngle - firingOffsetDeg(cylinder)) % 720 + 720) % 720
    const intakePulse = pulseWindow(localCycle, 475, 145, 720)
    if (groupRef.current) {
      const pulse = state.running ? 1 + intakePulse * 0.032 + Math.sin(state.nowMs * 0.018 + cylinder) * 0.006 : 1
      groupRef.current.scale.set(pulse, 1 + intakePulse * 0.022, pulse)
    }
    if (throttleRef.current) throttleRef.current.rotation.x = 0.06 + state.throttle * 1.36
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = state.overlays.airflow ? 0.15 + intakePulse * 0.75 : 0.04
    }
    if (injectorMaterialRef.current) {
      injectorMaterialRef.current.emissiveIntensity = state.overlays.fuelFlow && state.running ? 1.2 + state.throttle * 2.2 : 0.2
    }
  })

  return (
    <group ref={groupRef} position={[x, 2.73, z]} rotation={[0, 0, sign * 0.055]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.235, 0.12, 0.82, 20, 1, true]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#c5b177"
          metalness={0.9}
          roughness={0.2}
          emissive="#22444a"
          emissiveIntensity={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.415, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.235, 0.025, 7, 22]} />
        <meshStandardMaterial color="#e1d49a" metalness={0.92} roughness={0.17} />
      </mesh>
      <mesh ref={throttleRef} position={[0, -0.31, 0]} castShadow>
        <cylinderGeometry args={[0.115, 0.115, 0.018, 16]} />
        <meshStandardMaterial color="#8e9498" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.31, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.34, 9]} />
        <meshStandardMaterial color="#343a40" metalness={0.9} roughness={0.25} />
      </mesh>
      <group position={[sign * -0.19, -0.08, 0]} rotation={[0, 0, sign * 0.38]}>
        <mesh>
          <cylinderGeometry args={[0.035, 0.045, 0.24, 12]} />
          <meshStandardMaterial color="#56616a" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.13, 0]}>
          <sphereGeometry args={[0.045, 12, 8]} />
          <meshStandardMaterial
            ref={injectorMaterialRef}
            color="#99ffb0"
            emissive="#2dff75"
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>
      <mesh position={[0, -0.49, 0]}>
        <cylinderGeometry args={[0.14, 0.145, 0.16, 16]} />
        <meshStandardMaterial color="#4c545a" metalness={0.86} roughness={0.26} />
      </mesh>
    </group>
  )
}

function FuelRails() {
  return (
    <group>
      {[-0.71, 0.71].map((x) => (
        <group key={x} position={[x, 2.58, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 4.74, 14]} />
            <meshStandardMaterial color="#adb5bb" metalness={0.93} roughness={0.2} />
          </mesh>
          {Array.from({ length: 5 }, (_, index) => (
            <mesh key={index} position={[0, 0, (index - 2) * 0.94]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.34, 9]} />
              <meshStandardMaterial color="#384149" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function AirflowParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.PointsMaterial>(null)
  const count = 80
  const positions = useMemo(() => new Float32Array(count * 3), [])

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const active = state.overlays.airflow && (state.running || state.starterActive)
    if (pointsRef.current) pointsRef.current.visible = active
    if (!active) return
    const speed = 0.00035 + state.rpm / 19000 * 0.0012
    for (let i = 0; i < count; i += 1) {
      const cylinder = (i % 10) + 1
      const sign = cylinderBankSign(cylinder)
      const z = cylinderZ(cylinder)
      const row = Math.floor(i / 10)
      const phase = (state.nowMs * speed + row / 8 + cylinder * 0.07) % 1
      positions[i * 3] = sign * 0.48 + Math.sin(phase * Math.PI * 4 + cylinder) * 0.055
      positions[i * 3 + 1] = 3.68 - phase * 1.72
      positions[i * 3 + 2] = z + Math.cos(phase * Math.PI * 3 + row) * 0.045
    }
    const attribute = pointsRef.current?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined
    if (attribute) attribute.needsUpdate = true
    if (materialRef.current) materialRef.current.opacity = 0.35 + state.throttle * 0.55
  })

  return (
    <points ref={pointsRef} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        color="#78dfff"
        size={0.055}
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

function FuelParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const count = 50
  const positions = useMemo(() => new Float32Array(count * 3), [])

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const active = state.overlays.fuelFlow && state.running
    if (pointsRef.current) pointsRef.current.visible = active
    if (!active) return
    for (let i = 0; i < count; i += 1) {
      const cylinder = (i % 10) + 1
      const sign = cylinderBankSign(cylinder)
      const z = cylinderZ(cylinder)
      const phase = (state.nowMs * (0.0013 + state.throttle * 0.002) + Math.floor(i / 10) * 0.18) % 1
      positions[i * 3] = sign * (0.67 - phase * 0.2) + Math.sin(i * 2.3) * 0.018
      positions[i * 3 + 1] = 2.62 - phase * 0.68
      positions[i * 3 + 2] = z + Math.cos(i * 1.8) * 0.025
    }
    const attribute = pointsRef.current?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined
    if (attribute) attribute.needsUpdate = true
  })

  return (
    <points ref={pointsRef} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#78ff9c"
        size={0.045}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

function IntakeLabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">CARBON AIRBOX · 10 INDIVIDUAL THROTTLES</div>
}
