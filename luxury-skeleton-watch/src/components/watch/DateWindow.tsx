import { RoundedBox } from '@react-three/drei'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { usePartInteraction } from './WatchPrimitives'

interface DateWindowProps extends PartInteractionProps {
  finish: CaseFinish
}

export function DateWindow({ finish, activePart, onPartHover }: DateWindowProps) {
  const palette = getPalette(finish)
  const interaction = usePartInteraction(
    'date-window',
    'Instantaneous date aperture',
    'The polished frame exposes the physical 31-day calendar wheel below',
    activePart,
    onPartHover,
  )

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
    </group>
  )
}
