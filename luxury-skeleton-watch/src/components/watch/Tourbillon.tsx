import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createGearGeometry, createSpiralGeometry } from '../../lib/geometry'
import type { PartInteractionProps } from '../../types'
import { KnotRelief } from './OpenAIMotif'
import { Jewel, Screw, usePartInteraction } from './WatchPrimitives'

interface TourbillonProps extends PartInteractionProps {
  paused: boolean
  mechanicsSpeed: number
  color: string
  accent: string
}

export function Tourbillon({ paused, mechanicsSpeed, color, accent, activePart, onPartHover }: TourbillonProps) {
  const cage = useRef<THREE.Group>(null)
  const balance = useRef<THREE.Group>(null)
  const escape = useRef<THREE.Group>(null)
  const pallet = useRef<THREE.Group>(null)
  const mechanicalTime = useRef(0)
  const spiral = useMemo(() => createSpiralGeometry(4.1, 0.48, 0.012), [])
  const escapeGeometry = useMemo(() => createGearGeometry(15, 0.43, 0.32, 0.16, 0.075), [])
  const interaction = usePartInteraction(
    'tourbillon',
    'Flying tourbillon cage',
    'Rotating cage, oscillating balance, hairspring, pallet fork, and 15-tooth escape wheel',
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      spiral.dispose()
      escapeGeometry.dispose()
    },
    [escapeGeometry, spiral],
  )

  useFrame((_, delta) => {
    if (paused) return
    mechanicalTime.current += delta * mechanicsSpeed
    const time = mechanicalTime.current
    if (cage.current) cage.current.rotation.z = time * 0.34
    if (balance.current) balance.current.rotation.z = Math.sin(time * 13.5) * 0.48
    if (pallet.current) pallet.current.rotation.z = Math.sin(time * 13.5) * 0.19
    if (escape.current) {
      const ticks = Math.floor(time * 7.5)
      escape.current.rotation.z = -(ticks / 15) * Math.PI * 2
    }
  })

  return (
    <group position={[0, -2.25, 0.12]}>
      <group ref={cage}>
        <mesh {...interaction.events} castShadow>
          <torusGeometry args={[1.03, 0.072, 12, 96]} />
          <meshPhysicalMaterial
            color={color}
            emissive={interaction.active ? accent : '#000000'}
            emissiveIntensity={interaction.active ? 0.5 : 0}
            metalness={1}
            roughness={0.16}
            clearcoat={1}
            envMapIntensity={2.3}
          />
        </mesh>
        <group position-z={0.015}>
          <KnotRelief
            radius={0.48}
            barLength={0.78}
            barWidth={0.075}
            depth={0.1}
            color={accent}
            emissive={interaction.active ? accent : '#000000'}
            emissiveIntensity={interaction.active ? 0.2 : 0}
          />
        </group>
        <mesh rotation-x={Math.PI / 2} position-z={0.04}>
          <cylinderGeometry args={[0.16, 0.16, 0.13, 28]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.12} />
        </mesh>
      </group>

      <group ref={balance} position-z={0.1}>
        <mesh castShadow>
          <torusGeometry args={[0.67, 0.052, 10, 80]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} envMapIntensity={2.2} />
        </mesh>
        {[0, Math.PI / 2].map((angle) => (
          <RoundedBox key={angle} args={[1.25, 0.06, 0.07]} radius={0.02} rotation-z={angle}>
            <meshPhysicalMaterial color={accent} metalness={1} roughness={0.19} />
          </RoundedBox>
        ))}
        <mesh geometry={spiral} position-z={0.05}>
          <meshPhysicalMaterial color="#87a6c2" metalness={1} roughness={0.28} envMapIntensity={1.5} />
        </mesh>
      </group>

      <group ref={escape} position={[0.48, 0.06, 0.02]}>
        <mesh geometry={escapeGeometry} castShadow>
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.17} clearcoat={1} />
        </mesh>
        <Jewel position={[0, 0, 0.09]} radius={0.075} />
      </group>

      <group ref={pallet} position={[-0.32, 0.35, 0.16]}>
        <RoundedBox args={[0.68, 0.08, 0.08]} radius={0.025} rotation-z={0.7}>
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.19} />
        </RoundedBox>
        <Jewel position={[-0.29, -0.22, 0.03]} radius={0.065} color="#ff345e" />
        <Jewel position={[0.24, 0.21, 0.03]} radius={0.065} color="#ff345e" />
      </group>

      <mesh position-z={-0.12}>
        <torusGeometry args={[1.17, 0.045, 10, 96]} />
        <meshPhysicalMaterial color="#2b3034" metalness={1} roughness={0.32} />
      </mesh>
      {[0, Math.PI * 0.67, Math.PI * 1.34].map((angle) => (
        <Screw
          key={angle}
          position={[Math.cos(angle) * 1.17, Math.sin(angle) * 1.17, 0.22]}
          radius={0.085}
          depth={0.07}
          color="#d8dde0"
          rotation={angle}
        />
      ))}
    </group>
  )
}
