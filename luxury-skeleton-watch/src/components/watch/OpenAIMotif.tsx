import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'

interface KnotReliefProps {
  radius?: number
  barLength?: number
  barWidth?: number
  depth?: number
  color: string
  emissive?: string
  emissiveIntensity?: number
}

export function KnotRelief({
  radius = 0.34,
  barLength = 0.45,
  barWidth = 0.075,
  depth = 0.08,
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
}: KnotReliefProps) {
  const segments = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2 + Math.PI / 6
        return {
          angle,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          z: index % 2 === 0 ? depth * 0.15 : -depth * 0.15,
        }
      }),
    [depth, radius],
  )

  return (
    <group>
      {segments.map(({ angle, x, y, z }, index) => (
        <RoundedBox
          key={index}
          args={[barLength, barWidth, depth]}
          radius={barWidth * 0.46}
          smoothness={5}
          position={[x, y, z]}
          rotation-z={angle + Math.PI / 2 + 0.34}
          castShadow
        >
          <meshPhysicalMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            metalness={1}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.06}
            envMapIntensity={2.2}
          />
        </RoundedBox>
      ))}
      <mesh position-z={-depth * 0.35}>
        <torusGeometry args={[radius * 0.68, barWidth * 0.32, 8, 48]} />
        <meshPhysicalMaterial color={color} metalness={1} roughness={0.2} envMapIntensity={1.8} />
      </mesh>
    </group>
  )
}

interface KnotMedallionProps extends KnotReliefProps {
  diskColor: string
  scale?: number
}

export function KnotMedallion({ diskColor, scale = 1, ...relief }: KnotMedallionProps) {
  return (
    <group scale={scale}>
      <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.12, 64]} />
        <meshPhysicalMaterial
          color={diskColor}
          metalness={0.72}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={2}
        />
      </mesh>
      <group position-z={0.075} scale={0.72}>
        <KnotRelief {...relief} />
      </group>
    </group>
  )
}

export function LuminousNodeRing({ radius = 3.46, z = 0.57 }: { radius?: number; z?: number }) {
  const nodes = useMemo(
    () => Array.from({ length: 6 }, (_, index) => (index / 6) * Math.PI * 2 + Math.PI / 6),
    [],
  )

  return (
    <group position-z={z}>
      {nodes.map((angle) => (
        <group key={angle} position={[Math.sin(angle) * radius, Math.cos(angle) * radius, 0]}>
          <mesh rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.052, 24]} />
            <meshPhysicalMaterial color="#cfa764" metalness={1} roughness={0.17} envMapIntensity={2} />
          </mesh>
          <mesh position-z={0.045}>
            <sphereGeometry args={[0.052, 20, 12]} />
            <meshStandardMaterial
              color="#c8f1dc"
              emissive="#8ef4c8"
              emissiveIntensity={2.4}
              roughness={0.34}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
