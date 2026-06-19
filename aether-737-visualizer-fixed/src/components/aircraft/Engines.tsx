import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { createVerticalPrismGeometry } from '../../utils/geometry'
import { liveryPalettes } from '../../utils/palette'
import { deriveInspectionMode } from '../../utils/inspection'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

function FanModule({ side }: { side: number }) {
  const fan = useRef<THREE.Group>(null)
  const speed = useRef(0)
  const engineOn = useAircraftStore((state) => state.engineOn)
  const thrust = useAircraftStore((state) => state.thrust)
  const paused = useAircraftStore((state) => state.paused)

  useFrame((_, delta) => {
    const target = engineOn ? 4.5 + thrust * 34 : 0
    speed.current = THREE.MathUtils.damp(speed.current, target, engineOn ? 1.3 : 0.72, delta)
    if (fan.current && !paused) fan.current.rotation.x += speed.current * delta * (side > 0 ? 1.012 : 0.995)
  })

  return (
    <AnimatedAssembly offset={[2.8, 0, 0]} rotationOffset={[0.08, 0, 0]}>
      <SelectablePart id="fans">
        <group position={[1.72, 0, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.17, 0.085, 10, 72]} />
            <meshStandardMaterial color="#4d5a60" metalness={0.86} roughness={0.24} />
          </mesh>
          <group ref={fan}>
            {Array.from({ length: 24 }, (_, index) => {
              const angle = (index / 24) * Math.PI * 2
              return (
                <group key={index} rotation={[angle, 0, 0]}>
                  <mesh position={[0, 0.66, 0]} rotation={[0.12, 0, -0.31]} castShadow>
                    <boxGeometry args={[0.075, 0.94, 0.17]} />
                    <meshStandardMaterial color="#8f9ca2" metalness={0.93} roughness={0.17} />
                  </mesh>
                </group>
              )
            })}
            <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.14, 0, 0]}>
              <coneGeometry args={[0.34, 0.84, 36]} />
              <meshStandardMaterial color="#c3cbce" metalness={0.9} roughness={0.18} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.18, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.4, 24]} />
              <meshStandardMaterial color="#5c696f" metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </SelectablePart>
    </AnimatedAssembly>
  )
}

function CompressorModule() {
  return (
    <AnimatedAssembly offset={[0.7, 1.45, 0]} rotationOffset={[0, 0.08, 0]}>
      <group>
        {[0.95, 0.48, 0.02, -0.42].map((x, stage) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.75 - stage * 0.055, 0.72 - stage * 0.055, 0.18, 32, 1, true]} />
              <meshStandardMaterial color={stage % 2 ? '#707d82' : '#9ba7ab'} metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
            </mesh>
            {Array.from({ length: 12 }, (_, blade) => (
              <mesh key={blade} rotation={[(blade / 12) * Math.PI * 2, 0, 0]} position={[0.02, 0.48, 0]}>
                <boxGeometry args={[0.06, 0.46, 0.085]} />
                <meshStandardMaterial color="#9aa5a9" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.83, 0.83, 2.0, 36, 1, true]} />
          <meshStandardMaterial color="#39464b" metalness={0.78} roughness={0.28} transparent opacity={0.48} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </AnimatedAssembly>
  )
}

function TurbineModule() {
  return (
    <AnimatedAssembly offset={[-1.25, -1.2, 0]} rotationOffset={[-0.05, 0, 0]}>
      <group>
        <mesh position={[-0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.71, 0.77, 1.25, 36, 1, true]} />
          <meshStandardMaterial color="#4d3931" metalness={0.84} roughness={0.37} side={THREE.DoubleSide} />
        </mesh>
        {[-0.3, -0.72, -1.12].map((x, stage) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.61 - stage * 0.05, 0.61 - stage * 0.05, 0.11, 28, 1, true]} />
              <meshStandardMaterial color={stage === 0 ? '#8d6d5e' : '#554a45'} metalness={0.88} roughness={0.34} side={THREE.DoubleSide} />
            </mesh>
            {Array.from({ length: 14 }, (_, blade) => (
              <mesh key={blade} rotation={[(blade / 14) * Math.PI * 2, 0, 0]} position={[0, 0.41, 0]}>
                <boxGeometry args={[0.045, 0.34, 0.075]} />
                <meshStandardMaterial color="#74645c" metalness={0.88} roughness={0.32} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </AnimatedAssembly>
  )
}

function ExhaustModule() {
  return (
    <AnimatedAssembly offset={[-2.75, 0, 0]} rotationOffset={[0, 0, -0.06]}>
      <group>
        <mesh position={[-1.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.52, 0.82, 1.85, 42, 1, true]} />
          <meshPhysicalMaterial color="#393a39" metalness={0.91} roughness={0.38} clearcoat={0.08} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-1.58, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.36, 1.6, 32, 1, true]} />
          <meshStandardMaterial color="#5e554f" metalness={0.88} roughness={0.42} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-2.62, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.045, 8, 44]} />
          <meshStandardMaterial color="#2e3030" metalness={0.9} roughness={0.4} />
        </mesh>
      </group>
    </AnimatedAssembly>
  )
}

function Nacelle({ side }: { side: number }) {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const livery = useAircraftStore((state) => state.livery)
  const palette = liveryPalettes[livery]
  return (
    <AnimatedAssembly offset={[0, 0, side * 2.65]} rotationOffset={[0.04, 0, 0]}>
      <group>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.28, 1.48, 4.2, 56, 1, true]} />
          <meshPhysicalMaterial
            color={palette.shell} metalness={0.72} roughness={0.22} clearcoat={0.42}
            transparent={cutaway} opacity={cutaway ? 0.22 : 1} depthWrite={!cutaway} side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[2.1, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[1.48, 0.16, 16, 80]} />
          <meshPhysicalMaterial color="#dce3e5" metalness={0.86} roughness={0.16} clearcoat={0.34} />
        </mesh>
        <mesh position={[1.66, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.18, 1.2, 0.52, 48, 1, true]} />
          <meshStandardMaterial color="#263238" metalness={0.68} roughness={0.36} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.5, 1.5, 0.12, 56, 1, true]} />
          <meshStandardMaterial color={palette.accent} metalness={0.48} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 8 }, (_, index) => (
          <mesh key={index} position={[1.56 - index * 0.46, -1.43, 0]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.035, 0.12, 0.34]} />
            <meshStandardMaterial color="#5a676c" metalness={0.74} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </AnimatedAssembly>
  )
}

function Pylon() {
  const geometry = useMemo(() => createVerticalPrismGeometry([
    [-1.35, 1.15], [1.25, 1.15], [0.45, 2.65], [-0.88, 2.65],
  ], 0.64), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial color="#bbc4c7" metalness={0.66} roughness={0.29} clearcoat={0.24} />
      </mesh>
      <CylinderBetween start={[-0.65, 1.4, -0.24]} end={[-0.25, 2.45, -0.24]} radius={0.06} color="#7b898e" />
      <CylinderBetween start={[-0.65, 1.4, 0.24]} end={[-0.25, 2.45, 0.24]} radius={0.06} color="#7b898e" />
    </group>
  )
}

function Engine({ side }: { side: number }) {
  const id = side > 0 ? 'right-engine' : 'left-engine'
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)
  const focusedSide = selectedPart === 'left-engine' ? -1 : 1
  const visible = inspectionMode !== 'gear' && (
    inspectionMode !== 'engine' || selectedPart === 'fans' || side === focusedSide
  )

  if (!visible) return null

  return (
    <AnimatedAssembly offset={[0, -2.8, side * 3.6]} rotationOffset={[0, side * 0.05, 0]}>
      <group position={[1.8, -1.98, side * 6.25]}>
        <SelectablePart id={id}>
          <Nacelle side={side} />
          <Pylon />
          <FanModule side={side} />
          <CompressorModule />
          <TurbineModule />
          <ExhaustModule />
        </SelectablePart>
      </group>
    </AnimatedAssembly>
  )
}

export function Engines() {
  return (
    <group>
      <Engine side={-1} />
      <Engine side={1} />
    </group>
  )
}
