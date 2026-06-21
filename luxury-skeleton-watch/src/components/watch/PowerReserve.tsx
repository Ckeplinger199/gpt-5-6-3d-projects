import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { CanvasLabel, Jewel, TickRing, usePartInteraction } from './WatchPrimitives'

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
