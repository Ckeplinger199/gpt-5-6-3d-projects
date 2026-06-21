import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { PartInteractionProps } from '../../types'
import { KnotMedallion } from './OpenAIMotif'
import { usePartInteraction } from './WatchPrimitives'

interface PeripheralRotorProps extends PartInteractionProps {
  color: string
  accent: string
  paused: boolean
  mechanicsSpeed: number
}

export function PeripheralRotor({ color, accent, paused, mechanicsSpeed, activePart, onPartHover }: PeripheralRotorProps) {
  const rotor = useRef<THREE.Group>(null)
  const rotorTime = useRef(0)
  const interaction = usePartInteraction(
    'rotor',
    'Peripheral winding rotor',
    'A weighted 240-degree rotor winds the mainspring beneath the gear train',
    activePart,
    onPartHover,
  )

  useFrame((_, delta) => {
    if (!rotor.current || paused) return
    rotorTime.current += delta * mechanicsSpeed
    const sway = Math.sin(rotorTime.current * 0.72) * 0.6
    rotor.current.rotation.z += delta * 0.08 * mechanicsSpeed
    rotor.current.rotation.z += (sway - rotor.current.rotation.z * 0.08) * delta * 0.06
  })

  return (
    <group ref={rotor} position-z={-0.71}>
      <mesh rotation-z={-Math.PI * 0.2} castShadow {...interaction.events}>
        <torusGeometry args={[3.42, 0.24, 12, 120, Math.PI * 1.35]} />
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.32 : 0}
          metalness={1}
          roughness={0.25}
          envMapIntensity={1.9}
        />
      </mesh>
      <RoundedBox args={[2.7, 0.24, 0.18]} radius={0.07} position={[-1.25, 0, 0]} rotation-z={0.18} castShadow>
        <meshPhysicalMaterial color={color} metalness={1} roughness={0.24} />
      </RoundedBox>
      <group position-z={0.12}>
        <KnotMedallion
          diskColor={color}
          color={accent}
          radius={0.34}
          barLength={0.45}
          barWidth={0.075}
          depth={0.08}
          scale={0.58}
        />
      </group>
    </group>
  )
}
