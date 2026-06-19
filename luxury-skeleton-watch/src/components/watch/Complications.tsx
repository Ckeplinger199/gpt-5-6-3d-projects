import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { CanvasLabel, Jewel, TickRing, usePartInteraction } from './WatchPrimitives'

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

interface PowerReserveProps extends PartInteractionProps {
  finish: CaseFinish
  powerReserve: number
}

export function PowerReserve({ finish, powerReserve, activePart, onPartHover }: PowerReserveProps) {
  const palette = getPalette(finish)
  const ring = useMemo(() => createAnnulusGeometry(0.91, 0.72, 0.1, 0.025, 72), [])
  const hand = useRef<THREE.Group>(null)
  const interaction = usePartInteraction(
    'power-reserve',
    '72-hour power reserve',
    'The live reserve gauge rises when the crown is wound and drains while the movement runs',
    activePart,
    onPartHover,
  )

  useEffect(() => () => ring.dispose(), [ring])

  useFrame((_, delta) => {
    if (!hand.current) return
    const angle = -2.18 + THREE.MathUtils.clamp(powerReserve / 100, 0, 1) * 4.36
    const target = -angle
    const alpha = 1 - Math.exp(-8 * delta)
    hand.current.rotation.z = THREE.MathUtils.lerp(hand.current.rotation.z, target, alpha)
  })

  return (
    <group position={[2.62, 2.05, 0.48]}>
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
        <meshPhysicalMaterial color={palette.dial} metalness={0.55} roughness={0.34} clearcoat={0.45} />
      </mesh>
      <TickRing
        count={13}
        radius={0.72}
        z={0.08}
        majorEvery={3}
        minorLength={0.08}
        majorLength={0.13}
        width={0.017}
        depth={0.025}
        color="#939ca2"
        majorColor={palette.accentLight}
        startAngle={-2.18}
        sweep={4.36}
      />
      <group ref={hand} position-z={0.14}>
        <RoundedBox args={[0.075, 0.57, 0.055]} radius={0.025} position-y={0.24} castShadow>
          <meshPhysicalMaterial color={palette.accentLight} metalness={1} roughness={0.14} clearcoat={1} />
        </RoundedBox>
        <mesh position-y={0.56}>
          <coneGeometry args={[0.105, 0.2, 3]} />
          <meshPhysicalMaterial color={palette.accentLight} metalness={1} roughness={0.14} />
        </mesh>
      </group>
      <Jewel position={[0, 0, 0.18]} radius={0.095} color="#2347b9" />
      <CanvasLabel
        lines={['POWER', '72 HOURS']}
        position={[0, -0.34, 0.1]}
        size={[0.72, 0.27]}
        color="#c7cdd0"
        font="700 44px Inter, Arial, sans-serif"
        letterSpacing={3}
      />
    </group>
  )
}

interface ChronographProps extends PartInteractionProps {
  finish: CaseFinish
  running: boolean
  resetKey: number
  paused: boolean
}

export function Chronograph({
  finish,
  running,
  resetKey,
  paused,
  activePart,
  onPartHover,
}: ChronographProps) {
  const palette = getPalette(finish)
  const ring = useMemo(() => createAnnulusGeometry(0.89, 0.7, 0.1, 0.025, 72), [])
  const hand = useRef<THREE.Group>(null)
  const elapsed = useRef(0)
  const interaction = usePartInteraction(
    'chronograph',
    '30-second chronograph',
    'A dedicated column-wheel-style register controlled by the upper and lower case pushers',
    activePart,
    onPartHover,
  )

  useEffect(() => {
    elapsed.current = 0
  }, [resetKey])
  useEffect(() => () => ring.dispose(), [ring])

  useFrame((_, delta) => {
    if (running && !paused) elapsed.current += delta
    if (hand.current) hand.current.rotation.z = -((elapsed.current % 30) / 30) * Math.PI * 2
  })

  return (
    <group position={[2.65, -1.84, 0.48]}>
      <mesh geometry={ring} castShadow {...interaction.events}>
        <meshPhysicalMaterial
          color={palette.caseSecondary}
          emissive={interaction.active ? palette.accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.45 : 0}
          metalness={1}
          roughness={0.2}
          clearcoat={0.8}
          envMapIntensity={2}
        />
      </mesh>
      <mesh position-z={-0.03}>
        <circleGeometry args={[0.7, 72]} />
        <meshPhysicalMaterial color="#101317" metalness={0.45} roughness={0.34} clearcoat={0.4} />
      </mesh>
      <TickRing
        count={30}
        radius={0.77}
        z={0.08}
        majorEvery={5}
        minorLength={0.055}
        majorLength={0.11}
        width={0.013}
        depth={0.023}
        color="#879199"
        majorColor={palette.accentLight}
      />
      <group ref={hand} position-z={0.14}>
        <RoundedBox args={[0.045, 0.58, 0.045]} radius={0.015} position-y={0.25}>
          <meshPhysicalMaterial color="#e7493f" metalness={0.72} roughness={0.17} emissive="#4b0704" emissiveIntensity={0.5} />
        </RoundedBox>
        <mesh position-y={0.58}>
          <coneGeometry args={[0.07, 0.16, 3]} />
          <meshPhysicalMaterial color="#e7493f" metalness={0.7} roughness={0.18} />
        </mesh>
      </group>
      <Jewel position={[0, 0, 0.17]} radius={0.085} color={running ? '#ff244d' : '#8d0924'} />
      <CanvasLabel
        lines={['30']}
        position={[0, -0.31, 0.105]}
        size={[0.27, 0.15]}
        color="#cbd2d6"
        font="700 58px Inter, Arial, sans-serif"
        letterSpacing={2}
      />
      <mesh position={[0.48, 0.48, 0.1]}>
        <sphereGeometry args={[0.035, 14, 8]} />
        <meshBasicMaterial color={running ? '#ff345b' : '#3b1119'} toneMapped={false} />
      </mesh>
    </group>
  )
}

interface DateWindowProps extends PartInteractionProps {
  finish: CaseFinish
  timeOffsetMinutes: number
}

export function DateWindow({ finish, timeOffsetMinutes, activePart, onPartHover }: DateWindowProps) {
  const palette = getPalette(finish)
  const [day, setDay] = useState('01')
  const interaction = usePartInteraction(
    'date-window',
    'Instantaneous date aperture',
    'The polished frame exposes the physical 31-day calendar wheel below',
    activePart,
    onPartHover,
  )

  useEffect(() => {
    const updateDay = () => {
      const date = new Date(Date.now() + timeOffsetMinutes * 60_000)
      setDay(String(date.getDate()).padStart(2, '0'))
    }
    updateDay()
    const timer = window.setInterval(updateDay, 60_000)
    return () => window.clearInterval(timer)
  }, [timeOffsetMinutes])

  return (
    <group position={[3.31, 0, 0.51]} {...interaction.events}>
      <RoundedBox args={[0.72, 0.09, 0.1]} radius={0.035} position-y={0.3} castShadow>
        <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.14} />
      </RoundedBox>
      <RoundedBox args={[0.72, 0.09, 0.1]} radius={0.035} position-y={-0.3} castShadow>
        <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.14} />
      </RoundedBox>
      <RoundedBox args={[0.09, 0.69, 0.1]} radius={0.035} position-x={0.36} castShadow>
        <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.14} />
      </RoundedBox>
      <RoundedBox args={[0.09, 0.69, 0.1]} radius={0.035} position-x={-0.36} castShadow>
        <meshPhysicalMaterial
          color={palette.accent}
          emissive={interaction.active ? palette.accentLight : '#000000'}
          emissiveIntensity={interaction.active ? 0.55 : 0}
          metalness={1}
          roughness={0.14}
        />
      </RoundedBox>
      <mesh position-z={0.07}>
        <planeGeometry args={[0.62, 0.58]} />
        <meshPhysicalMaterial
          color="#c8e7f6"
          transmission={0.86}
          transparent
          opacity={0.17}
          roughness={0.04}
          thickness={0.12}
          depthWrite={false}
        />
      </mesh>
      <CanvasLabel
        lines={[day]}
        position={[0, 0, 0.112]}
        size={[0.42, 0.24]}
        color="#101820"
        font="900 78px Inter, Arial, sans-serif"
        letterSpacing={1.5}
      />
    </group>
  )
}
