import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { createPlanformGeometry, createVerticalPrismGeometry } from '../../utils/geometry'
import { liveryPalettes } from '../../utils/palette'
import { deriveInspectionMode } from '../../utils/inspection'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

const signedPoints = (side: number, points: Array<[number, number]>) => {
  const result = points.map(([x, z]) => [x, side * z] as [number, number])
  return side < 0 ? result.reverse() : result
}

function WingStructure({ side }: { side: number }) {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)
  const ribStations = useMemo(() => [3.1, 5.0, 7.0, 9.1, 11.2, 13.4, 15.6], [])
  return (
    <group visible={cutaway || exploded}>
      <CylinderBetween start={[2.7, -0.02, side * 2.0]} end={[-2.6, -0.02, side * 16.9]} radius={0.085} color="#c1c9cc" />
      <CylinderBetween start={[-2.3, -0.08, side * 2.0]} end={[-4.45, -0.08, side * 16.9]} radius={0.075} color="#aeb8bc" />
      {ribStations.map((z) => {
        const ratio = (z - 2) / 15
        const leading = THREE.MathUtils.lerp(4.55, -0.82, ratio)
        const trailing = THREE.MathUtils.lerp(-4.65, -5.05, ratio)
        return (
          <CylinderBetween
            key={z}
            start={[leading, 0, side * z]}
            end={[trailing, 0, side * z]}
            radius={0.045}
            color="#aeb8bc"
            radialSegments={9}
          />
        )
      })}
    </group>
  )
}

interface PanelProps {
  side: number
  points: Array<[number, number]>
  origin: [number, number]
  thickness?: number
  color?: string
  kind: 'flap' | 'slat' | 'spoiler' | 'aileron'
  index?: number
}

function AnimatedWingPanel({ side, points, origin, thickness = 0.16, color = '#d8e0e3', kind, index = 0 }: PanelProps) {
  const ref = useRef<THREE.Group>(null)
  const flapStage = useAircraftStore((state) => state.flapStage)
  const spoilersRaised = useAircraftStore((state) => state.spoilersRaised)
  const aileron = useAircraftStore((state) => state.aileron)
  const paused = useAircraftStore((state) => state.paused)
  const geometry = useMemo(
    () => createPlanformGeometry(signedPoints(side, points), thickness, [origin[0], side * origin[1]]),
    [origin, points, side, thickness],
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((_, delta) => {
    if (!ref.current || paused) return
    if (kind === 'flap') {
      const stage = flapStage / 3
      ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, stage * (0.36 + index * 0.05), 5.3, delta)
      ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, -stage * (0.25 + index * 0.05), 5.3, delta)
      ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, -stage * 0.16, 5.3, delta)
    } else if (kind === 'slat') {
      const stage = flapStage / 3
      ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, -stage * 0.1, 5.5, delta)
      ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, stage * 0.34, 5.5, delta)
      ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, -stage * 0.1, 5.5, delta)
    } else if (kind === 'spoiler') {
      ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, spoilersRaised ? -0.72 : 0, 6.2, delta)
    } else {
      ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, side * aileron * 0.36, 6.4, delta)
    }
  })

  return (
    <group ref={ref} position={[origin[0], kind === 'spoiler' ? 0.25 : 0, side * origin[1]]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} metalness={0.68} roughness={kind === 'spoiler' ? 0.34 : 0.27} clearcoat={0.3} side={THREE.DoubleSide} />
      </mesh>
      {kind === 'flap' && (
        <CylinderBetween start={[-0.15, -0.11, side * -1.3]} end={[-0.15, -0.11, side * 1.3]} radius={0.035} color="#77848a" radialSegments={9} />
      )}
    </group>
  )
}

function ControlSurfaces({ side, accent }: { side: number; accent: string }) {
  return (
    <>
      <SelectablePart id="flaps">
        <AnimatedWingPanel
          side={side} kind="flap" index={0}
          points={[[-2.15, 2.7], [-3.25, 7.25], [-5.16, 7.25], [-4.72, 2.7]]}
          origin={[-3.78, 4.98]} color="#d3dadd"
        />
        <AnimatedWingPanel
          side={side} kind="flap" index={1}
          points={[[-3.28, 7.5], [-4.18, 11.7], [-5.24, 11.7], [-5.14, 7.5]]}
          origin={[-4.47, 9.6]} color="#cbd4d8"
        />
      </SelectablePart>
      <SelectablePart id="slats">
        <AnimatedWingPanel side={side} kind="slat" points={[[4.8, 2.2], [3.3, 6.2], [2.85, 6.2], [4.35, 2.2]]} origin={[3.82, 4.2]} thickness={0.13} />
        <AnimatedWingPanel side={side} kind="slat" points={[[3.25, 6.4], [1.45, 11.2], [1.02, 11.2], [2.82, 6.4]]} origin={[2.13, 8.8]} thickness={0.12} />
        <AnimatedWingPanel side={side} kind="slat" points={[[1.38, 11.45], [-1.02, 17.2], [-1.38, 17.2], [0.95, 11.45]]} origin={[-0.02, 14.3]} thickness={0.105} />
      </SelectablePart>
      <SelectablePart id="spoilers">
        {[0, 1, 2].map((panelIndex) => {
          const z0 = 4.0 + panelIndex * 2.35
          const z1 = z0 + 1.95
          const leading0 = -0.62 - panelIndex * 0.55
          const leading1 = leading0 - 0.45
          return (
            <AnimatedWingPanel
              key={panelIndex} side={side} kind="spoiler"
              points={[[leading0, z0], [leading1, z1], [leading1 - 1.0, z1], [leading0 - 1.05, z0]]}
              origin={[leading0 - 0.52, (z0 + z1) / 2]} thickness={0.085}
              color={panelIndex === 1 ? accent : '#acb7bc'}
            />
          )
        })}
      </SelectablePart>
      <SelectablePart id="ailerons">
        <AnimatedWingPanel
          side={side} kind="aileron"
          points={[[-4.15, 11.95], [-4.72, 16.85], [-5.18, 16.85], [-5.25, 11.95]]}
          origin={[-4.82, 14.4]} thickness={0.12} color="#d6dee1"
        />
      </SelectablePart>
    </>
  )
}

function Winglet({ side, color, accent }: { side: number; color: string; accent: string }) {
  const geometry = useMemo(() => createVerticalPrismGeometry([
    [-4.98, 0], [-1.02, 0], [-2.58, 2.92], [-4.42, 3.35],
  ], 0.22, [-3.32, 0]), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <SelectablePart id={side > 0 ? 'right-winglet' : 'left-winglet'}>
      <group position={[-3.32, 0.13, side * 17.62]} rotation={[0, side * 0.04, 0]}>
        <mesh geometry={geometry} castShadow>
          <meshPhysicalMaterial color={color} metalness={0.62} roughness={0.25} clearcoat={0.42} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.1, 1.88, side * 0.12]}>
          <boxGeometry args={[0.16, 2.3, 0.025]} />
          <meshStandardMaterial color={accent} metalness={0.45} roughness={0.3} />
        </mesh>
      </group>
    </SelectablePart>
  )
}

function WingSide({ side }: { side: number }) {
  const flexGroup = useRef<THREE.Group>(null)
  const wingMaterial = useRef<THREE.MeshPhysicalMaterial>(null)
  const thrust = useAircraftStore((state) => state.thrust)
  const engineOn = useAircraftStore((state) => state.engineOn)
  const simulation = useAircraftStore((state) => state.simulationMode)
  const paused = useAircraftStore((state) => state.paused)
  const cutaway = useAircraftStore((state) => state.cutaway)
  const livery = useAircraftStore((state) => state.livery)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)
  const palette = liveryPalettes[livery]
  const geometry = useMemo(() => createPlanformGeometry(signedPoints(side, [
    [4.72, 1.72], [-0.95, 17.58], [-5.08, 17.58], [-4.72, 1.72],
  ]), 0.34), [side])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    if (wingMaterial.current) {
      const inspectionOpacity = inspectionMode ? 0 : 1
      const targetOpacity = (cutaway ? 0.35 : 1) * inspectionOpacity
      wingMaterial.current.opacity = paused ? targetOpacity : THREE.MathUtils.damp(wingMaterial.current.opacity, targetOpacity, 5.5, delta)
    }
    if (!flexGroup.current || paused) return
    const dynamic = engineOn ? thrust : 0
    const wave = simulation ? Math.sin(state.clock.elapsedTime * 1.6 + side) * 0.0035 : 0
    const target = -side * (dynamic * 0.026 + wave)
    flexGroup.current.rotation.x = THREE.MathUtils.damp(flexGroup.current.rotation.x, target, 2.8, delta)
  })

  return (
    <AnimatedAssembly offset={[0, 1.9, side * 4.0]} rotationOffset={[-side * 0.055, 0, side * 0.02]}>
      <group ref={flexGroup}>
        <SelectablePart id="wings">
          <mesh geometry={geometry} castShadow={!inspectionMode} receiveShadow raycast={inspectionMode ? () => undefined : undefined}>
            <meshPhysicalMaterial
              ref={wingMaterial}
              color={palette.pearl} metalness={0.72} roughness={0.24} clearcoat={0.32}
              transparent={cutaway || Boolean(inspectionMode)} depthWrite={!cutaway && !inspectionMode} side={THREE.DoubleSide}
            />
          </mesh>
          {!inspectionMode && (
            <group>
              <mesh position={[0.5, -0.18, side * 2.4]} scale={[5.7, 0.58, 2.25]}>
                <sphereGeometry args={[1, 30, 14]} />
                <meshPhysicalMaterial color={palette.shell} metalness={0.68} roughness={0.27} clearcoat={0.28} />
              </mesh>
              <CylinderBetween start={[4.68, 0.02, side * 1.76]} end={[-0.98, 0.02, side * 17.56]} radius={0.17} color={palette.pearl} radialSegments={18} metalness={0.7} roughness={0.24} />
              <CylinderBetween start={[-4.69, -0.02, side * 1.78]} end={[-5.05, -0.02, side * 17.5]} radius={0.07} color="#9aa6aa" radialSegments={10} metalness={0.72} roughness={0.3} />
              <WingStructure side={side} />
            </group>
          )}
        </SelectablePart>
        {!inspectionMode && (
          <group>
            <AnimatedAssembly offset={[-0.7, 1.35, side * 1.25]} rotationOffset={[0, 0, side * 0.035]}>
              <ControlSurfaces side={side} accent={palette.accent} />
            </AnimatedAssembly>
            <Winglet side={side} color={palette.tail} accent={palette.accent} />
          </group>
        )}
      </group>
    </AnimatedAssembly>
  )
}

export function Wings() {
  return (
    <group position={[-0.2, -0.03, 0]}>
      <WingSide side={-1} />
      <WingSide side={1} />
    </group>
  )
}
