import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createDateWheelTexture, createGearGeometry } from '../../lib/geometry'
import type { PartInteractionProps } from '../../types'
import { Jewel, usePartInteraction } from './WatchPrimitives'

interface GearProps extends PartInteractionProps {
  id: string
  label: string
  teeth: number
  radius: number
  position: [number, number, number]
  speed: number
  spokes: number
  color: string
  accent: string
  paused: boolean
  mechanicsSpeed: number
  phase?: number
  pinion?: boolean
}

export function Gear({
  id,
  label,
  teeth,
  radius,
  position,
  speed,
  spokes,
  color,
  accent,
  paused,
  mechanicsSpeed,
  phase = 0,
  pinion = true,
  activePart,
  onPartHover,
}: GearProps) {
  const depth = Math.max(0.1, radius * 0.105)
  const innerRadius = radius * 0.54
  const rootRadius = radius * 0.84
  const geometry = useMemo(
    () => createGearGeometry(teeth, radius, rootRadius, innerRadius, depth),
    [depth, innerRadius, radius, rootRadius, teeth],
  )
  const pinionGeometry = useMemo(
    () =>
      pinion
        ? createGearGeometry(
            Math.max(8, Math.round(teeth * 0.34)),
            radius * 0.37,
            radius * 0.3,
            radius * 0.13,
            depth * 0.74,
          )
        : null,
    [depth, pinion, radius, teeth],
  )
  const gear = useRef<THREE.Group>(null)
  const interaction = usePartInteraction(
    id,
    label,
    `${teeth}-tooth wheel with ${spokes} skeletonized spokes and a jeweled pinion`,
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      geometry.dispose()
      pinionGeometry?.dispose()
    },
    [geometry, pinionGeometry],
  )

  useFrame((_, delta) => {
    if (!gear.current || paused) return
    gear.current.rotation.z += delta * speed * mechanicsSpeed
  })

  return (
    <group ref={gear} position={position} rotation-z={phase}>
      <mesh geometry={geometry} castShadow receiveShadow {...interaction.events}>
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.55 : 0}
          metalness={1}
          roughness={0.2}
          clearcoat={0.72}
          clearcoatRoughness={0.1}
          envMapIntensity={2.1}
        />
      </mesh>

      {Array.from({ length: spokes }, (_, index) => {
        const angle = (index / spokes) * Math.PI * 2
        return (
          <RoundedBox
            key={index}
            args={[innerRadius * 0.92, Math.max(0.075, radius * 0.075), depth * 0.78]}
            radius={Math.min(0.035, radius * 0.025)}
            smoothness={3}
            position={[Math.cos(angle) * innerRadius * 0.46, Math.sin(angle) * innerRadius * 0.46, 0]}
            rotation-z={angle}
            castShadow
          >
            <meshPhysicalMaterial color={color} metalness={1} roughness={0.22} envMapIntensity={1.9} />
          </RoundedBox>
        )
      })}

      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[radius * 0.2, radius * 0.2, depth * 1.15, 32]} />
        <meshPhysicalMaterial color={accent} metalness={1} roughness={0.17} clearcoat={1} envMapIntensity={2.1} />
      </mesh>
      {pinionGeometry && (
        <mesh geometry={pinionGeometry} position-z={depth * 0.9} castShadow>
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} clearcoat={1} envMapIntensity={2.2} />
        </mesh>
      )}
      <Jewel position={[0, 0, depth * 1.48]} radius={Math.max(0.075, radius * 0.07)} />
    </group>
  )
}

interface DateWheelProps extends PartInteractionProps {
  timeOffsetMinutes: number
}

export function DateWheel({ timeOffsetMinutes, activePart, onPartHover }: DateWheelProps) {
  const texture = useMemo(() => createDateWheelTexture(), [])
  const wheel = useRef<THREE.Mesh>(null)
  const interaction = usePartInteraction(
    'date-wheel',
    '31-day date wheel',
    'A complete rotating calendar ring visible through the skeletonized calibre',
    activePart,
    onPartHover,
  )

  useEffect(() => () => texture.dispose(), [texture])

  useFrame(() => {
    if (!wheel.current) return
    const date = new Date(Date.now() + timeOffsetMinutes * 60_000)
    const target = -((date.getDate() - 1) / 31) * Math.PI * 2
    wheel.current.rotation.z = THREE.MathUtils.lerp(wheel.current.rotation.z, target, 0.08)
  })

  return (
    <mesh ref={wheel} position-z={-0.47} {...interaction.events}>
      <circleGeometry args={[3.94, 128]} />
      <meshPhysicalMaterial
        map={texture}
        transparent
        alphaTest={0.08}
        roughness={0.45}
        metalness={0.05}
        clearcoat={0.2}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
