import { Html, useCursor } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { forwardRef, type ReactNode, useMemo, useState } from 'react'
import { Quaternion, Vector3 } from 'three'
import { useSelectedObject, useSimulation, useSimulationActions } from '../simulation/SimulationContext'
import type { SelectedObject } from '../types'

type Vec3Tuple = [number, number, number]

interface SelectableGroupProps extends Omit<ThreeElements['group'], 'children'> {
  object: SelectedObject
  children: ReactNode
  highlightRadius?: number
  labelOffset?: Vec3Tuple
}

export const SelectableGroup = forwardRef<import('three').Group, SelectableGroupProps>(function SelectableGroup({
  object,
  children,
  highlightRadius = 1.4,
  labelOffset = [0, highlightRadius + 0.5, 0],
  ...props
}, forwardedRef) {
  const selectedObject = useSelectedObject()
  const { selectObject } = useSimulationActions()
  const [hovered, setHovered] = useState(false)
  const selected = selectedObject?.id === object.id
  useCursor(hovered)

  return (
    <group
      ref={forwardedRef}
      {...props}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        setHovered(false)
      }}
      onClick={(event) => {
        event.stopPropagation()
        selectObject(object)
      }}
    >
      {children}
      {(selected || hovered) && (
        <mesh scale={highlightRadius * (selected ? 1 : 0.96)}>
          <sphereGeometry args={[1, 24, 18]} />
          <meshBasicMaterial
            color={selected ? '#72e3ff' : '#ffc85c'}
            transparent
            opacity={selected ? 0.12 : 0.055}
            wireframe
            depthWrite={false}
          />
        </mesh>
      )}
      {selected && (
        <Html position={labelOffset} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="scene-selection-label">
            <span>{object.kind.replace('-', ' ')}</span>
            <strong>{object.name}</strong>
          </div>
        </Html>
      )}
    </group>
  )
})

interface BeamBetweenProps {
  start: Vec3Tuple | Vector3
  end: Vec3Tuple | Vector3
  radius?: number
  color?: string
  metalness?: number
  roughness?: number
  emissive?: string
  emissiveIntensity?: number
}

export function BeamBetween({
  start,
  end,
  radius = 0.08,
  color = '#65717a',
  metalness = 0.75,
  roughness = 0.34,
  emissive = '#000000',
  emissiveIntensity = 0,
}: BeamBetweenProps) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const startVector = start instanceof Vector3 ? start.clone() : new Vector3(...start)
    const endVector = end instanceof Vector3 ? end.clone() : new Vector3(...end)
    const direction = endVector.clone().sub(startVector)
    const lengthValue = direction.length()
    const midpointValue = startVector.clone().add(endVector).multiplyScalar(0.5)
    const quaternionValue = new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      direction.normalize(),
    )
    return { midpoint: midpointValue, quaternion: quaternionValue, length: lengthValue }
  }, [start, end])

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  )
}

interface SolarPanelProps {
  width?: number
  height?: number
  position?: Vec3Tuple
  rotation?: Vec3Tuple
  hot?: boolean
}

export function SolarPanel({
  width = 8,
  height = 3,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  hot = false,
}: SolarPanelProps) {
  const columns = 8
  const rows = 3
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[width, 0.1, height]} />
        <meshStandardMaterial
          color={hot ? '#553333' : '#102f4f'}
          emissive={hot ? '#9f2d16' : '#071b33'}
          emissiveIntensity={hot ? 0.8 : 0.35}
          metalness={0.35}
          roughness={0.32}
        />
      </mesh>
      {Array.from({ length: columns + 1 }, (_, index) => {
        const x = -width / 2 + (index / columns) * width
        return (
          <mesh key={`c-${index}`} position={[x, 0.065, 0]}>
            <boxGeometry args={[0.025, 0.02, height]} />
            <meshBasicMaterial color="#5f88a4" transparent opacity={0.65} />
          </mesh>
        )
      })}
      {Array.from({ length: rows + 1 }, (_, index) => {
        const z = -height / 2 + (index / rows) * height
        return (
          <mesh key={`r-${index}`} position={[0, 0.066, z]}>
            <boxGeometry args={[width, 0.02, 0.025]} />
            <meshBasicMaterial color="#5f88a4" transparent opacity={0.65} />
          </mesh>
        )
      })}
      <mesh position={[0, -0.09, 0]}>
        <boxGeometry args={[width + 0.14, 0.07, height + 0.14]} />
        <meshStandardMaterial color="#8b9295" metalness={0.8} roughness={0.28} />
      </mesh>
    </group>
  )
}

interface WarningBeaconProps {
  position?: Vec3Tuple
  phase?: number
  critical?: boolean
  withLight?: boolean
}

export function WarningBeacon({ position = [0, 0, 0], phase = 0, critical = false, withLight = false }: WarningBeaconProps) {
  const { state } = useSimulation()
  const pulse = 0.45 + Math.max(0, Math.sin(state.orbitalTime * 4.5 + phase)) * 1.8
  const color = critical ? '#ff3d2e' : '#ff9f2f'
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.16, 0.2, 0.2, 12]} />
        <meshStandardMaterial color="#4b4f51" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.16, 0]} scale={0.85 + pulse * 0.08}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {withLight && <pointLight position={[0, 0.18, 0]} color={color} intensity={pulse} distance={3.8} decay={2} />}
    </group>
  )
}
