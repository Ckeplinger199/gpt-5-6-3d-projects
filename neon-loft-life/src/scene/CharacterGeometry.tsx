import { RoundedBox } from '@react-three/drei'
import type { RefObject } from 'react'
import * as THREE from 'three'
import type { Character, HighPhase, Mood } from '../game/types'

type VisualCharacter = Pick<Character, 'color' | 'accent' | 'skin' | 'hair' | 'appearance'>

interface CharacterGeometryProps {
  character: VisualCharacter
  mood?: Mood
  phase?: HighPhase
  high?: number
  selected?: boolean
  bodyRef?: RefObject<THREE.Group | null>
  leftArmRef?: RefObject<THREE.Group | null>
  rightArmRef?: RefObject<THREE.Group | null>
  leftLegRef?: RefObject<THREE.Group | null>
  rightLegRef?: RefObject<THREE.Group | null>
}

const buildScale = {
  slim: [0.88, 0.94] as const,
  average: [1, 1] as const,
  soft: [1.12, 1.08] as const,
  athletic: [1.08, 1.02] as const,
}

const faceScale = {
  round: [1.06, 1.04, 1.02] as const,
  oval: [0.98, 1.08, 1] as const,
  square: [1.06, 0.98, 1.02] as const,
  heart: [1.03, 1.03, 0.96] as const,
}

const Hair = ({ character }: { character: VisualCharacter }) => {
  const { hairStyle } = character.appearance
  const material = <meshStandardMaterial color={character.hair} roughness={0.88} />
  return (
    <group>
      {hairStyle !== 'mohawk' && (
        <mesh position={[0, 2.18, 0.03]} scale={[1.04, hairStyle === 'buzz' ? 0.5 : 0.72, 1.02]} castShadow>
          <sphereGeometry args={[0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          {material}
        </mesh>
      )}
      {hairStyle === 'waves' && (
        <group position={[0, 2.31, 0.02]}>
          {[-0.22, 0, 0.22].map((x, index) => (
            <mesh key={x} position={[x, index === 1 ? 0.05 : 0, -0.03]} castShadow>
              <sphereGeometry args={[0.16, 12, 10]} />
              <meshStandardMaterial color={character.hair} roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}
      {hairStyle === 'bob' && (
        <group>
          <RoundedBox args={[0.18, 0.48, 0.24]} radius={0.08} smoothness={2} position={[-0.32, 2.05, 0.08]} castShadow>{material}</RoundedBox>
          <RoundedBox args={[0.18, 0.48, 0.24]} radius={0.08} smoothness={2} position={[0.32, 2.05, 0.08]} castShadow>{material}</RoundedBox>
        </group>
      )}
      {hairStyle === 'bun' && (
        <mesh position={[0, 2.43, 0.22]} castShadow>
          <sphereGeometry args={[0.2, 14, 12]} />
          <meshStandardMaterial color={character.hair} roughness={0.9} />
        </mesh>
      )}
      {hairStyle === 'locs' && (
        <group>
          {[-0.3, -0.18, 0.18, 0.3].map((x, index) => (
            <mesh key={`${x}-${index}`} position={[x, 1.94 - (index % 2) * 0.06, 0.12]} castShadow>
              <capsuleGeometry args={[0.045, 0.46, 5, 8]} />
              <meshStandardMaterial color={character.hair} roughness={0.92} />
            </mesh>
          ))}
        </group>
      )}
      {hairStyle === 'mohawk' && (
        <group>
          {[-0.22, -0.08, 0.08, 0.22].map((z, index) => (
            <RoundedBox key={z} args={[0.12, 0.34 + index * 0.025, 0.16]} radius={0.05} smoothness={2} position={[0, 2.36 + index * 0.012, z]} castShadow>{material}</RoundedBox>
          ))}
        </group>
      )}
      {hairStyle === 'long' && (
        <RoundedBox args={[0.62, 0.92, 0.18]} radius={0.14} smoothness={3} position={[0, 1.83, 0.19]} castShadow>{material}</RoundedBox>
      )}
    </group>
  )
}

const Accessories = ({ character }: { character: VisualCharacter }) => {
  const accessory = character.appearance.accessory
  if (accessory === 'glasses') {
    return (
      <group position={[0, 2.05, -0.337]}>
        <mesh position={[-0.14, 0, 0]}><torusGeometry args={[0.095, 0.014, 6, 18]} /><meshStandardMaterial color={character.accent} metalness={0.35} /></mesh>
        <mesh position={[0.14, 0, 0]}><torusGeometry args={[0.095, 0.014, 6, 18]} /><meshStandardMaterial color={character.accent} metalness={0.35} /></mesh>
        <mesh><boxGeometry args={[0.09, 0.018, 0.018]} /><meshStandardMaterial color={character.accent} metalness={0.35} /></mesh>
      </group>
    )
  }
  if (accessory === 'earrings') {
    return (
      <group>
        <mesh position={[-0.36, 1.98, 0]}><sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color={character.accent} emissive={character.accent} emissiveIntensity={0.25} /></mesh>
        <mesh position={[0.36, 1.98, 0]}><sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color={character.accent} emissive={character.accent} emissiveIntensity={0.25} /></mesh>
      </group>
    )
  }
  if (accessory === 'headphones') {
    return (
      <group position={[0, 2.1, 0.03]}>
        <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.39, 0.045, 8, 28, Math.PI]} /><meshStandardMaterial color={character.accent} roughness={0.4} /></mesh>
        <RoundedBox args={[0.1, 0.3, 0.18]} radius={0.04} smoothness={2} position={[-0.38, -0.02, 0]}><meshStandardMaterial color={character.accent} /></RoundedBox>
        <RoundedBox args={[0.1, 0.3, 0.18]} radius={0.04} smoothness={2} position={[0.38, -0.02, 0]}><meshStandardMaterial color={character.accent} /></RoundedBox>
      </group>
    )
  }
  return null
}

export const CharacterGeometry = ({
  character,
  mood = 'Neutral',
  phase = 'Sober',
  high = 0,
  selected = false,
  bodyRef,
  leftArmRef,
  rightArmRef,
  leftLegRef,
  rightLegRef,
}: CharacterGeometryProps) => {
  const [widthScale, depthScale] = buildScale[character.appearance.bodyBuild]
  const height = character.appearance.height
  const headScale = faceScale[character.appearance.faceShape]

  return (
    <group ref={bodyRef} scale={[widthScale, height, depthScale]}>
      <group ref={leftLegRef} position={[-0.21, 0.78, 0]}>
        <mesh position={[0, -0.38, 0]} castShadow><capsuleGeometry args={[0.11, 0.52, 6, 10]} /><meshStandardMaterial color={character.appearance.bottomColor} roughness={0.7} /></mesh>
        <RoundedBox args={[0.26, 0.16, 0.42]} radius={0.06} smoothness={2} position={[0, -0.78, -0.08]} castShadow><meshStandardMaterial color={character.appearance.shoeColor} roughness={0.75} /></RoundedBox>
      </group>
      <group ref={rightLegRef} position={[0.21, 0.78, 0]}>
        <mesh position={[0, -0.38, 0]} castShadow><capsuleGeometry args={[0.11, 0.52, 6, 10]} /><meshStandardMaterial color={character.appearance.bottomColor} roughness={0.7} /></mesh>
        <RoundedBox args={[0.26, 0.16, 0.42]} radius={0.06} smoothness={2} position={[0, -0.78, -0.08]} castShadow><meshStandardMaterial color={character.appearance.shoeColor} roughness={0.75} /></RoundedBox>
      </group>

      <RoundedBox args={[0.82, 0.92, 0.46]} radius={0.18} smoothness={3} position={[0, 1.35, 0]} castShadow>
        <meshStandardMaterial color={character.color} emissive={selected ? character.accent : '#000000'} emissiveIntensity={selected ? 0.22 : 0} roughness={0.58} />
      </RoundedBox>
      <RoundedBox args={[0.72, 0.2, 0.5]} radius={0.08} smoothness={2} position={[0, 0.9, 0]} castShadow><meshStandardMaterial color={character.appearance.bottomColor} /></RoundedBox>

      <group ref={leftArmRef} position={[-0.52, 1.62, 0]} rotation={[0, 0, -0.12]}>
        <mesh position={[0, -0.35, 0]} castShadow><capsuleGeometry args={[0.095, 0.48, 6, 10]} /><meshStandardMaterial color={character.color} roughness={0.6} /></mesh>
        <mesh position={[0, -0.68, 0]} castShadow><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color={character.skin} roughness={0.7} /></mesh>
      </group>
      <group ref={rightArmRef} position={[0.52, 1.62, 0]} rotation={[0, 0, 0.12]}>
        <mesh position={[0, -0.35, 0]} castShadow><capsuleGeometry args={[0.095, 0.48, 6, 10]} /><meshStandardMaterial color={character.color} roughness={0.6} /></mesh>
        <mesh position={[0, -0.68, 0]} castShadow><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color={character.skin} roughness={0.7} /></mesh>
      </group>

      <mesh position={[0, 2.02, 0]} scale={headScale} castShadow><sphereGeometry args={[0.34, 18, 14]} /><meshStandardMaterial color={character.skin} roughness={0.72} /></mesh>
      <Hair character={character} />
      <mesh position={[-0.13, 2.04, -0.31]}><sphereGeometry args={[0.038, 10, 8]} /><meshStandardMaterial color={character.appearance.eyeColor} /></mesh>
      <mesh position={[0.13, 2.04, -0.31]}><sphereGeometry args={[0.038, 10, 8]} /><meshStandardMaterial color={character.appearance.eyeColor} /></mesh>
      <mesh position={[0, 1.92, -0.33]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.012, 6, 14, mood === 'Happy' || mood === 'Silly' || mood === 'Inspired' ? Math.PI : Math.PI * 0.82]} />
        <meshStandardMaterial color="#8c4b4b" />
      </mesh>
      <Accessories character={character} />

      {phase !== 'Sober' && (
        <mesh position={[0, 2.07, 0.34]}>
          <ringGeometry args={[0.27, 0.34, 24]} />
          <meshStandardMaterial color={character.accent} emissive={character.accent} emissiveIntensity={0.65} transparent opacity={0.25 + high / 180} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}
