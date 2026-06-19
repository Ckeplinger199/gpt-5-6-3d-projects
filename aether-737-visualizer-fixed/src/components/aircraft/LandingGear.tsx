import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

function Wheel({ position, radius = 0.48, width = 0.26 }: { position: [number, number, number]; radius?: number; width?: number }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 28]} />
        <meshStandardMaterial color="#111516" roughness={0.92} metalness={0.02} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.48, radius * 0.48, width * 1.05, 24]} />
        <meshStandardMaterial color="#a6afb2" metalness={0.84} roughness={0.24} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.15, radius * 0.15, width * 1.12, 16]} />
        <meshStandardMaterial color="#455157" metalness={0.88} roughness={0.25} />
      </mesh>
    </group>
  )
}

function NoseGearDoors({ progress }: { progress: React.MutableRefObject<number> }) {
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const paused = useAircraftStore((state) => state.paused)
  useFrame(() => {
    if (paused) return
    const open = Math.sin(Math.min(1, Math.max(0, progress.current)) * Math.PI) * 1.15
    if (left.current) left.current.rotation.x = open
    if (right.current) right.current.rotation.x = -open
  })
  return (
    <AnimatedAssembly offset={[0, -1.2, 1.6]} rotationOffset={[0.08, 0, 0]}>
      <group position={[0.2, -0.28, 0]}>
        <group ref={left} position={[0, 0, -0.42]}>
          <mesh position={[0, 0, -0.28]} castShadow>
            <boxGeometry args={[1.85, 0.08, 0.58]} />
            <meshPhysicalMaterial color="#d6dde0" metalness={0.72} roughness={0.28} clearcoat={0.25} />
          </mesh>
        </group>
        <group ref={right} position={[0, 0, 0.42]}>
          <mesh position={[0, 0, 0.28]} castShadow>
            <boxGeometry args={[1.85, 0.08, 0.58]} />
            <meshPhysicalMaterial color="#d6dde0" metalness={0.72} roughness={0.28} clearcoat={0.25} />
          </mesh>
        </group>
      </group>
    </AnimatedAssembly>
  )
}

function NoseGear() {
  const gear = useRef<THREE.Group>(null)
  const progress = useRef(1)
  const deployed = useAircraftStore((state) => state.gearDeployed)
  const paused = useAircraftStore((state) => state.paused)

  useFrame((_, delta) => {
    if (paused) return
    progress.current = THREE.MathUtils.damp(progress.current, deployed ? 1 : 0, 2.8, delta)
    const motion = THREE.MathUtils.smoothstep(progress.current, 0.12, 0.88)
    if (gear.current) {
      gear.current.rotation.z = (1 - motion) * -1.48
      gear.current.position.y = (1 - motion) * 0.78
      gear.current.position.x = (1 - motion) * 0.28
    }
  })

  return (
    <AnimatedAssembly offset={[3.2, -3.7, 0]} rotationOffset={[0, 0, 0.08]}>
      <group position={[11.8, -1.44, 0]}>
        <NoseGearDoors progress={progress} />
        <group ref={gear}>
          <CylinderBetween start={[0, 0, 0]} end={[0, -1.65, 0]} radius={0.105} color="#bdc5c7" />
          <CylinderBetween start={[0, -0.72, 0]} end={[0.58, -1.34, 0]} radius={0.055} color="#7f8a8e" />
          <CylinderBetween start={[0.58, -1.34, 0]} end={[0.08, -1.76, 0]} radius={0.045} color="#7f8a8e" />
          <CylinderBetween start={[-0.13, -0.9, -0.11]} end={[0.13, -1.15, -0.11]} radius={0.032} color="#59666b" />
          <CylinderBetween start={[0.13, -1.15, -0.11]} end={[-0.1, -1.38, -0.11]} radius={0.032} color="#59666b" />
          <CylinderBetween start={[0, -1.68, -0.36]} end={[0, -1.68, 0.36]} radius={0.065} color="#59656a" />
          <Wheel position={[0, -1.72, -0.28]} radius={0.35} width={0.2} />
          <Wheel position={[0, -1.72, 0.28]} radius={0.35} width={0.2} />
          <mesh position={[0.08, -0.52, 0.13]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.12, 0.42, 0.08]} />
            <meshStandardMaterial color="#f2d14f" metalness={0.32} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </AnimatedAssembly>
  )
}

function MainGearDoors({ side, progress }: { side: number; progress: React.MutableRefObject<number> }) {
  const inner = useRef<THREE.Group>(null)
  const outer = useRef<THREE.Group>(null)
  const paused = useAircraftStore((state) => state.paused)
  useFrame(() => {
    if (paused) return
    const open = Math.sin(Math.min(1, Math.max(0, progress.current)) * Math.PI) * 1.04
    if (inner.current) inner.current.rotation.x = -side * open
    if (outer.current) outer.current.rotation.x = side * open * 0.8
  })
  return (
    <AnimatedAssembly offset={[-0.5, -1.4, side * 1.7]} rotationOffset={[0, side * 0.08, 0]}>
      <group position={[0, -0.2, -side * 1.15]}>
        <group ref={inner} position={[0, 0, -side * 0.62]}>
          <mesh position={[0, 0, -side * 0.48]} castShadow>
            <boxGeometry args={[2.35, 0.1, 0.95]} />
            <meshPhysicalMaterial color="#d2dadd" metalness={0.7} roughness={0.29} clearcoat={0.24} />
          </mesh>
        </group>
        <group ref={outer} position={[0, 0, side * 0.62]}>
          <mesh position={[0, 0, side * 0.35]} castShadow>
            <boxGeometry args={[1.8, 0.09, 0.7]} />
            <meshPhysicalMaterial color="#c7d0d3" metalness={0.7} roughness={0.31} clearcoat={0.22} />
          </mesh>
        </group>
      </group>
    </AnimatedAssembly>
  )
}

function MainGearSide({ side }: { side: number }) {
  const gear = useRef<THREE.Group>(null)
  const progress = useRef(1)
  const deployed = useAircraftStore((state) => state.gearDeployed)
  const paused = useAircraftStore((state) => state.paused)

  useFrame((_, delta) => {
    if (paused) return
    progress.current = THREE.MathUtils.damp(progress.current, deployed ? 1 : 0, 2.45, delta)
    const motion = THREE.MathUtils.smoothstep(progress.current, 0.14, 0.86)
    if (gear.current) {
      gear.current.rotation.x = side * (1 - motion) * 1.42
      gear.current.position.y = (1 - motion) * 0.52
      gear.current.position.z = -side * (1 - motion) * 1.72
    }
  })

  return (
    <AnimatedAssembly offset={[-0.6, -4.2, side * 2.3]} rotationOffset={[0, 0, side * 0.04]}>
      <group position={[-1.2, -1.32, side * 3.55]}>
        <MainGearDoors side={side} progress={progress} />
        <group ref={gear}>
          <CylinderBetween start={[0, 0, 0]} end={[0, -1.72, 0]} radius={0.13} color="#c3cbcd" />
          <CylinderBetween start={[0, -0.35, 0]} end={[1.1, -1.15, -side * 0.08]} radius={0.072} color="#7f8b8f" />
          <CylinderBetween start={[1.1, -1.15, -side * 0.08]} end={[0.1, -1.8, 0]} radius={0.06} color="#7f8b8f" />
          <CylinderBetween start={[-0.18, -0.82, side * 0.12]} end={[0.18, -1.1, side * 0.12]} radius={0.038} color="#59666a" />
          <CylinderBetween start={[0.18, -1.1, side * 0.12]} end={[-0.16, -1.4, side * 0.12]} radius={0.038} color="#59666a" />
          <CylinderBetween start={[0, -1.76, -0.5]} end={[0, -1.76, 0.5]} radius={0.08} color="#566268" />
          <Wheel position={[0, -1.82, -0.36]} />
          <Wheel position={[0, -1.82, 0.36]} />
          <mesh position={[-0.12, -0.55, side * 0.16]} rotation={[0, 0, 0.15]}>
            <boxGeometry args={[0.12, 0.48, 0.09]} />
            <meshStandardMaterial color="#e0c34d" metalness={0.32} roughness={0.42} />
          </mesh>
        </group>
      </group>
    </AnimatedAssembly>
  )
}

export function LandingGear() {
  return (
    <group>
      <mesh position={[11.95, -1.86, 0]}>
        <boxGeometry args={[2.25, 0.22, 1.2]} />
        <meshStandardMaterial color="#172126" metalness={0.46} roughness={0.55} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[-1.2, -1.74, side * 2.35]}>
          <boxGeometry args={[2.8, 0.24, 1.35]} />
          <meshStandardMaterial color="#172126" metalness={0.48} roughness={0.55} />
        </mesh>
      ))}
      <SelectablePart id="nose-gear"><NoseGear /></SelectablePart>
      <SelectablePart id="main-gear">
        <MainGearSide side={-1} />
        <MainGearSide side={1} />
      </SelectablePart>
    </group>
  )
}
