import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { usePartInteraction } from './WatchPrimitives'

export function BezelNotches({ color }: { color: string }) {
  const notches = useMemo(() => Array.from({ length: 72 }, (_, index) => (index / 72) * Math.PI * 2), [])

  return (
    <group position-z={0.94}>
      {notches.map((angle, index) => (
        <mesh
          key={index}
          position={[Math.cos(angle) * 5.08, Math.sin(angle) * 5.08, 0]}
          rotation-z={angle}
          castShadow
        >
          <boxGeometry args={[0.18, 0.055, 0.22]} />
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.24} envMapIntensity={1.7} />
        </mesh>
      ))}
    </group>
  )
}

export function Lug({ position, rotation, color }: { position: [number, number, number]; rotation: number; color: string }) {
  return (
    <group position={position} rotation-z={rotation}>
      <RoundedBox args={[1.12, 2.05, 1.2]} radius={0.27} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={1}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={2.2}
        />
      </RoundedBox>
      <RoundedBox args={[0.58, 1.65, 0.16]} radius={0.12} smoothness={4} position={[0, 0.06, 0.61]}>
        <meshPhysicalMaterial color="#15191d" metalness={0.75} roughness={0.35} envMapIntensity={1.2} />
      </RoundedBox>
    </group>
  )
}

interface CrownProps extends PartInteractionProps {
  finish: CaseFinish
  windPulse: number
  onWind: () => void
}

export function Crown({ finish, windPulse, onWind, activePart, onPartHover }: CrownProps) {
  const palette = getPalette(finish)
  const crown = useRef<THREE.Group>(null)
  const rotationTarget = useRef(0)
  const interaction = usePartInteraction(
    'crown',
    'Twin-position crown',
    'Wind mode adds reserve; Set time mode advances the hands by 15 minutes',
    activePart,
    onPartHover,
  )

  useEffect(() => {
    rotationTarget.current += Math.PI * 1.65
  }, [windPulse])

  useFrame((_, delta) => {
    if (!crown.current) return
    crown.current.rotation.x = THREE.MathUtils.lerp(
      crown.current.rotation.x,
      rotationTarget.current,
      1 - Math.exp(-8 * delta),
    )
  })

  const knurls = useMemo(() => Array.from({ length: 28 }, (_, index) => (index / 28) * Math.PI * 2), [])

  return (
    <group
      ref={crown}
      position={[5.72, 0, 0.02]}
      {...interaction.events}
      onClick={(event) => {
        event.stopPropagation()
        onWind()
      }}
    >
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.68, 0.68, 0.64, 48]} />
        <meshPhysicalMaterial
          color={palette.case}
          emissive={interaction.active ? palette.accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.38 : 0}
          metalness={1}
          roughness={0.18}
          clearcoat={1}
          envMapIntensity={2.2}
        />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position-x={0.34} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.12, 40]} />
        <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.16} clearcoat={1} />
      </mesh>
      {knurls.map((angle, index) => (
        <RoundedBox
          key={index}
          args={[0.66, 0.075, 0.15]}
          radius={0.025}
          position={[0, Math.cos(angle) * 0.67, Math.sin(angle) * 0.67]}
          rotation-x={angle}
          castShadow
        >
          <meshPhysicalMaterial color={palette.polished} metalness={1} roughness={0.21} />
        </RoundedBox>
      ))}
      <mesh position-x={-0.54} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.16, 0.16, 0.72, 24]} />
        <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  )
}

interface PusherProps extends PartInteractionProps {
  y: number
  label: string
  detail: string
  id: string
  color: string
  accent: string
  onPress: () => void
}

export function Pusher({ y, label, detail, id, color, accent, onPress, activePart, onPartHover }: PusherProps) {
  const interaction = usePartInteraction(id, label, detail, activePart, onPartHover)
  const button = useRef<THREE.Group>(null)
  const press = useRef(0)

  useFrame((_, delta) => {
    press.current = Math.max(0, press.current - delta * 4.5)
    if (button.current) button.current.position.x = 5.48 - press.current * 0.12
  })

  return (
    <group
      ref={button}
      position={[5.48, y, 0]}
      rotation-z={Math.PI / 2}
      {...interaction.events}
      onClick={(event) => {
        event.stopPropagation()
        press.current = 1
        onPress()
      }}
    >
      <mesh castShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.54, 32]} />
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.42 : 0}
          metalness={1}
          roughness={0.17}
          clearcoat={1}
        />
      </mesh>
      <mesh position-y={0.29} castShadow>
        <cylinderGeometry args={[0.23, 0.23, 0.08, 32]} />
        <meshPhysicalMaterial color={accent} metalness={1} roughness={0.14} />
      </mesh>
    </group>
  )
}
