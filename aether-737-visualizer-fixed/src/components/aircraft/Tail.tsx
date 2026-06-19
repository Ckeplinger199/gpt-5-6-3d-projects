import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { createPlanformGeometry, createVerticalPrismGeometry } from '../../utils/geometry'
import { liveryPalettes } from '../../utils/palette'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

function VerticalTail() {
  const livery = useAircraftStore((state) => state.livery)
  const cutaway = useAircraftStore((state) => state.cutaway)
  const palette = liveryPalettes[livery]
  const geometry = useMemo(() => createVerticalPrismGeometry([
    [-18.35, 1.05], [-17.22, 7.35], [-15.62, 7.35], [-13.72, 1.05],
  ], 0.38), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={palette.tail} metalness={0.62} roughness={0.25} clearcoat={0.4}
          transparent={cutaway} opacity={cutaway ? 0.46 : 1} depthWrite={!cutaway} side={THREE.DoubleSide}
        />
      </mesh>
      {[-1, 1].flatMap((side) => [0, 1, 2].map((stripe) => (
        <mesh key={`${side}-${stripe}`} position={[-16.2 + stripe * 0.16, 4.2 + stripe * 0.56, side * 0.205]} rotation={[0, 0, -0.34]}>
          <boxGeometry args={[1.75, 0.17, 0.025]} />
          <meshStandardMaterial color={stripe === 1 ? palette.accent : palette.pearl} emissive={stripe === 1 ? palette.accent : '#000000'} emissiveIntensity={stripe === 1 ? 0.12 : 0} metalness={0.42} roughness={0.3} />
        </mesh>
      )))}
    </group>
  )
}

function Rudder() {
  const ref = useRef<THREE.Group>(null)
  const rudder = useAircraftStore((state) => state.rudder)
  const paused = useAircraftStore((state) => state.paused)
  const livery = useAircraftStore((state) => state.livery)
  const palette = liveryPalettes[livery]
  const origin: [number, number] = [-17.45, 1.35]
  const geometry = useMemo(() => createVerticalPrismGeometry([
    [-18.32, 1.35], [-17.25, 6.98], [-16.72, 6.98], [-17.32, 1.35],
  ], 0.32, origin), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, delta) => {
    if (!ref.current || paused) return
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, rudder * 0.42, 6.2, delta)
  })
  return (
    <SelectablePart id="rudder">
      <group ref={ref} position={[origin[0], origin[1], 0]}>
        <mesh geometry={geometry} castShadow>
          <meshPhysicalMaterial color={palette.accent} metalness={0.52} roughness={0.3} clearcoat={0.3} side={THREE.DoubleSide} />
        </mesh>
        <CylinderBetween start={[-0.08, 0.25, 0]} end={[-0.08, 5.25, 0]} radius={0.035} color="#839095" />
      </group>
    </SelectablePart>
  )
}

const signed = (side: number, points: Array<[number, number]>) => {
  const mapped = points.map(([x, z]) => [x, side * z] as [number, number])
  return side < 0 ? mapped.reverse() : mapped
}

function Elevator({ side }: { side: number }) {
  const ref = useRef<THREE.Group>(null)
  const elevator = useAircraftStore((state) => state.elevator)
  const paused = useAircraftStore((state) => state.paused)
  const origin: [number, number] = [-17.78, 3.85]
  const geometry = useMemo(() => createPlanformGeometry(signed(side, [
    [-17.0, 1.25], [-17.35, 6.45], [-18.55, 6.45], [-18.62, 1.25],
  ]), 0.15, [origin[0], side * origin[1]]), [side])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, delta) => {
    if (!ref.current || paused) return
    ref.current.rotation.z = THREE.MathUtils.damp(ref.current.rotation.z, elevator * 0.38, 6.2, delta)
  })
  return (
    <group ref={ref} position={[origin[0], 1.62, side * origin[1]]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial color="#d4dcdf" metalness={0.67} roughness={0.27} clearcoat={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function HorizontalTailSide({ side }: { side: number }) {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)
  const geometry = useMemo(() => createPlanformGeometry(signed(side, [
    [-13.85, 0.85], [-15.9, 6.62], [-18.52, 6.62], [-18.75, 0.85],
  ]), 0.24), [side])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <AnimatedAssembly offset={[0, 0.8, side * 2.6]} rotationOffset={[-side * 0.04, 0, 0]}>
      <mesh geometry={geometry} position={[0, 1.62, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#e1e7e9" metalness={0.7} roughness={0.25} clearcoat={0.32} transparent={cutaway} opacity={cutaway ? 0.4 : 1} depthWrite={!cutaway} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 1.62, 0]} visible={cutaway || exploded}>
        <CylinderBetween start={[-14.7, 0, side * 1.1]} end={[-17.1, 0, side * 6.25]} radius={0.05} color="#9ba7aa" />
        <CylinderBetween start={[-17.3, 0, side * 1.1]} end={[-18.1, 0, side * 6.25]} radius={0.045} color="#8e999c" />
      </group>
      <AnimatedAssembly offset={[-0.8, 0.7, side * 1.25]} rotationOffset={[0, 0, side * 0.03]}>
        <SelectablePart id="elevators"><Elevator side={side} /></SelectablePart>
      </AnimatedAssembly>
    </AnimatedAssembly>
  )
}

export function Tail() {
  return (
    <AnimatedAssembly offset={[-3.2, 2.4, 0]} rotationOffset={[0, 0, -0.035]}>
      <VerticalTail />
      <AnimatedAssembly offset={[-1.2, 0.8, 1.5]} rotationOffset={[0, 0.08, 0]}>
        <Rudder />
      </AnimatedAssembly>
      <HorizontalTailSide side={-1} />
      <HorizontalTailSide side={1} />
    </AnimatedAssembly>
  )
}
