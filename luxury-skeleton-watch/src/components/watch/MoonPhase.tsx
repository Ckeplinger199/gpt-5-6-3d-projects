import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { CanvasLabel, TickRing, usePartInteraction } from './WatchPrimitives'

interface MoonPhaseProps extends PartInteractionProps {
  finish: CaseFinish
  timeOffsetMinutes: number
}

export function MoonPhase({ finish, timeOffsetMinutes, activePart, onPartHover }: MoonPhaseProps) {
  const palette = getPalette(finish)
  const moon = useRef<THREE.Group>(null)
  const ring = useMemo(() => createAnnulusGeometry(0.91, 0.72, 0.1, 0.025, 72), [])
  const interaction = usePartInteraction(
    'moon-phase',
    'Astronomical moon phase',
    'A rotating two-tone lunar globe tracks the 29.53-day synodic cycle',
    activePart,
    onPartHover,
  )
  const stars = useMemo(
    () => [
      [-0.48, 0.28],
      [-0.28, 0.52],
      [0.05, 0.49],
      [0.42, 0.34],
      [0.53, -0.1],
      [-0.49, -0.28],
      [0.22, -0.5],
    ],
    [],
  )

  useEffect(() => () => ring.dispose(), [ring])

  useFrame(() => {
    if (!moon.current) return
    const newMoonEpoch = Date.UTC(2000, 0, 6, 18, 14)
    const cycleDays = 29.53058867
    const current = Date.now() + timeOffsetMinutes * 60_000
    const daysSinceEpoch = (current - newMoonEpoch) / 86_400_000
    const phase = (((daysSinceEpoch % cycleDays) + cycleDays) % cycleDays) / cycleDays
    moon.current.rotation.y = phase * Math.PI * 2
  })

  return (
    <group position={[-2.62, 2.05, 0.48]}>
      <mesh geometry={ring} castShadow {...interaction.events}>
        <meshPhysicalMaterial
          color={palette.case}
          emissive={interaction.active ? palette.accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.45 : 0}
          metalness={1}
          roughness={0.18}
          clearcoat={1}
          envMapIntensity={2.1}
        />
      </mesh>
      <mesh position-z={-0.03}>
        <circleGeometry args={[0.72, 72]} />
        <meshPhysicalMaterial color="#07101e" metalness={0.35} roughness={0.24} clearcoat={0.8} />
      </mesh>
      {stars.map(([x, y], index) => (
        <mesh key={index} position={[x, y, 0.035]}>
          <sphereGeometry args={[index % 3 === 0 ? 0.027 : 0.018, 12, 8]} />
          <meshBasicMaterial color="#8ac8ff" toneMapped={false} />
        </mesh>
      ))}
      <group ref={moon} position-z={0.1} rotation-x={0.18}>
        <mesh>
          <sphereGeometry args={[0.43, 40, 20, 0, Math.PI]} />
          <meshPhysicalMaterial
            color={palette.accentLight}
            metalness={0.65}
            roughness={0.28}
            clearcoat={0.65}
            envMapIntensity={1.9}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.431, 40, 20, Math.PI, Math.PI]} />
          <meshPhysicalMaterial color="#07101e" metalness={0.2} roughness={0.46} clearcoat={0.35} />
        </mesh>
      </group>
      <TickRing
        count={24}
        radius={0.83}
        z={0.07}
        majorEvery={6}
        minorLength={0.045}
        majorLength={0.085}
        width={0.012}
        depth={0.022}
        color="#8ca0ae"
        majorColor={palette.accentLight}
      />
      <CanvasLabel
        lines={['MOON']}
        position={[0, -0.59, 0.105]}
        size={[0.58, 0.14]}
        color="#c8d0d5"
        font="700 52px Inter, Arial, sans-serif"
        letterSpacing={5}
      />
    </group>
  )
}
