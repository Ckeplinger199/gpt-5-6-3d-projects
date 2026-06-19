import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createHandGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { AnimatedLayer, Jewel, usePartInteraction } from './WatchPrimitives'

interface HandsProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  paused: boolean
  timeOffsetMinutes: number
}

export function Hands({
  exploded,
  finish,
  paused,
  timeOffsetMinutes,
  activePart,
  onPartHover,
}: HandsProps) {
  const palette = getPalette(finish)
  const hour = useRef<THREE.Group>(null)
  const minute = useRef<THREE.Group>(null)
  const second = useRef<THREE.Group>(null)
  const gmt = useRef<THREE.Group>(null)
  const hourGeometry = useMemo(() => createHandGeometry(2.05, 0.36, 0.42, 0.09, true), [])
  const minuteGeometry = useMemo(() => createHandGeometry(3.08, 0.29, 0.5, 0.085, true), [])
  const interaction = usePartInteraction(
    'hands',
    'Skeletonized handset',
    'Real-time hour, minute, sweep seconds, and independent 24-hour GMT indications',
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      hourGeometry.dispose()
      minuteGeometry.dispose()
    },
    [hourGeometry, minuteGeometry],
  )

  useFrame(() => {
    if (paused) return
    const date = new Date(Date.now() + timeOffsetMinutes * 60_000)
    const seconds = date.getSeconds() + date.getMilliseconds() / 1000
    const minutes = date.getMinutes() + seconds / 60
    const hours = (date.getHours() % 12) + minutes / 60
    const hours24 = date.getHours() + minutes / 60

    if (hour.current) hour.current.rotation.z = -(hours / 12) * Math.PI * 2
    if (minute.current) minute.current.rotation.z = -(minutes / 60) * Math.PI * 2
    if (second.current) second.current.rotation.z = -(seconds / 60) * Math.PI * 2
    if (gmt.current) gmt.current.rotation.z = -(hours24 / 24) * Math.PI * 2
  })

  return (
    <AnimatedLayer exploded={exploded} separatedZ={1.78}>
      <group position-z={0.66}>
        <group ref={gmt} position-z={0.0}>
          <RoundedBox args={[0.09, 3.35, 0.05]} radius={0.025} position-y={1.42} castShadow>
            <meshPhysicalMaterial color="#3e88b8" metalness={1} roughness={0.18} clearcoat={0.9} />
          </RoundedBox>
          <mesh position-y={3.1} rotation-z={Math.PI}>
            <coneGeometry args={[0.22, 0.38, 3]} />
            <meshPhysicalMaterial color="#77c9ef" emissive="#123f5e" emissiveIntensity={0.65} metalness={0.8} roughness={0.16} />
          </mesh>
          <RoundedBox args={[0.11, 0.64, 0.05]} radius={0.025} position-y={-0.32}>
            <meshPhysicalMaterial color="#3e88b8" metalness={1} roughness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.16, 0.42, 0.052]} radius={0.035} position-y={-0.7}>
            <meshPhysicalMaterial color="#77c9ef" metalness={1} roughness={0.16} clearcoat={0.7} />
          </RoundedBox>
        </group>

        <group ref={hour} position-z={0.07}>
          <mesh geometry={hourGeometry} castShadow {...interaction.events}>
            <meshPhysicalMaterial
              color={palette.polished}
              emissive={interaction.active ? palette.accent : '#000000'}
              emissiveIntensity={interaction.active ? 0.42 : 0}
              metalness={1}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={2.5}
            />
          </mesh>
          <RoundedBox args={[0.105, 1.25, 0.035]} radius={0.025} position-y={1.02} position-z={-0.012}>
            <meshStandardMaterial color="#c5f5db" emissive="#83f0bf" emissiveIntensity={2.2} toneMapped={false} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.5, 0.035]} radius={0.035} position-y={-0.43} position-z={0.012}>
            <meshPhysicalMaterial color={palette.accentLight} metalness={1} roughness={0.15} clearcoat={0.8} />
          </RoundedBox>
        </group>

        <group ref={minute} position-z={0.16}>
          <mesh geometry={minuteGeometry} castShadow {...interaction.events}>
            <meshPhysicalMaterial
              color={palette.polished}
              emissive={interaction.active ? palette.accent : '#000000'}
              emissiveIntensity={interaction.active ? 0.42 : 0}
              metalness={1}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.035}
              envMapIntensity={2.6}
            />
          </mesh>
          <RoundedBox args={[0.08, 2.04, 0.032]} radius={0.022} position-y={1.46} position-z={-0.012}>
            <meshStandardMaterial color="#c5f5db" emissive="#83f0bf" emissiveIntensity={2.1} toneMapped={false} />
          </RoundedBox>
          <RoundedBox args={[0.14, 0.58, 0.034]} radius={0.032} position-y={-0.5} position-z={0.012}>
            <meshPhysicalMaterial color={palette.accentLight} metalness={1} roughness={0.15} clearcoat={0.8} />
          </RoundedBox>
        </group>

        <group ref={second} position-z={0.27}>
          <RoundedBox args={[0.045, 3.83, 0.04]} radius={0.015} position-y={1.63} castShadow {...interaction.events}>
            <meshPhysicalMaterial
              color="#d94236"
              emissive={interaction.active ? '#ff5244' : '#4a0805'}
              emissiveIntensity={interaction.active ? 1.15 : 0.35}
              metalness={0.78}
              roughness={0.14}
            />
          </RoundedBox>
          <mesh position-y={3.52} rotation-z={Math.PI}>
            <coneGeometry args={[0.105, 0.26, 3]} />
            <meshPhysicalMaterial color="#f05a4d" metalness={0.72} roughness={0.15} />
          </mesh>
          <mesh position-y={-0.32}>
            <torusGeometry args={[0.23, 0.048, 10, 36]} />
            <meshPhysicalMaterial color="#d94236" metalness={0.75} roughness={0.16} />
          </mesh>
        </group>

        <mesh position-z={0.33} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.24, 40]} />
          <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.12} clearcoat={1} envMapIntensity={2.4} />
        </mesh>
        <Jewel position={[0, 0, 0.48]} radius={0.095} color="#1647b9" />
      </group>
    </AnimatedLayer>
  )
}
