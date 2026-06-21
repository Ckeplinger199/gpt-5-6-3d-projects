import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { CanvasLabel, Jewel, TickRing, usePartInteraction } from './WatchPrimitives'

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
