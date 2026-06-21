import * as THREE from 'three'
import type { PartInteractionProps } from '../../types'
import { AnimatedLayer, CanvasLabel, Screw, usePartInteraction } from './WatchPrimitives'

interface CaseBackProps extends PartInteractionProps {
  exploded: boolean
  backRing: THREE.BufferGeometry
  caseSecondary: string
  accent: string
  polished: string
  accentLight: string
}

export function CaseBack({
  exploded,
  backRing,
  caseSecondary,
  accent,
  polished,
  accentLight,
  activePart,
  onPartHover,
}: CaseBackProps) {
  const backInteraction = usePartInteraction(
    'caseback',
    'Display case back',
    'Sapphire exhibition back secured by six polished screws',
    activePart,
    onPartHover,
  )

  return (
    <AnimatedLayer exploded={exploded} separatedZ={-3.35}>
      <group position-z={-0.92} {...backInteraction.events}>
        <mesh geometry={backRing} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={caseSecondary}
            emissive={backInteraction.active ? accent : '#000000'}
            emissiveIntensity={backInteraction.active ? 0.2 : 0}
            metalness={1}
            roughness={0.21}
            clearcoat={0.9}
            envMapIntensity={2}
          />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-z={-0.01}>
          <cylinderGeometry args={[3.94, 3.94, 0.14, 112]} />
          <meshPhysicalMaterial
            color="#a4c6d6"
            transmission={0.96}
            thickness={0.28}
            ior={1.46}
            roughness={0.05}
            transparent
            opacity={0.42}
            depthWrite={false}
            envMapIntensity={2}
          />
        </mesh>
        <mesh position-z={-0.18}>
          <torusGeometry args={[4.25, 0.055, 12, 112]} />
          <meshPhysicalMaterial color={polished} metalness={1} roughness={0.13} />
        </mesh>
        <CanvasLabel
          lines={['OPENAI • CALIBRE O-01 • 31 JEWELS']}
          position={[0, -3.38, 0.185]}
          size={[2.86, 0.27]}
          color={accentLight}
          font="700 52px Inter, Arial, sans-serif"
          letterSpacing={3}
          opacity={0.78}
        />
        {[0, 2, 4, 6, 8, 10].map((hour) => {
          const angle = (hour / 12) * Math.PI * 2 + Math.PI / 6
          return (
            <Screw
              key={hour}
              position={[Math.sin(angle) * 4.52, Math.cos(angle) * 4.52, 0.17]}
              radius={0.105}
              depth={0.09}
              color={polished}
              rotation={angle}
            />
          )
        })}
      </group>
    </AnimatedLayer>
  )
}
