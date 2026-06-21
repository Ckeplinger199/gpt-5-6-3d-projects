import { Grid, RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { CATALOG } from '../game/data'
import { useGameStore } from '../game/store'
import type { GameObject } from '../game/types'
import { GameObjectModel } from './GameObject'

const Wall = ({
  position,
  size,
  color = '#242536',
}: {
  position: [number, number, number]
  size: [number, number, number]
  color?: string
}) => (
  <RoundedBox args={size} radius={0.04} smoothness={2} position={position} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.78} />
  </RoundedBox>
)

const Window = ({ x, width }: { x: number; width: number }) => (
  <group position={[x, 2.45, -5.73]}>
    <mesh rotation={[0, 0, 0]}>
      <planeGeometry args={[width, 3.9]} />
      <meshPhysicalMaterial color="#6b8fa5" transparent opacity={0.14} roughness={0.08} metalness={0.12} transmission={0.3} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <RoundedBox args={[width + 0.13, 0.08, 0.08]} radius={0.02} smoothness={2} position={[0, 1.98, 0]}><meshStandardMaterial color="#353846" metalness={0.55} /></RoundedBox>
    <RoundedBox args={[width + 0.13, 0.08, 0.08]} radius={0.02} smoothness={2} position={[0, -1.98, 0]}><meshStandardMaterial color="#353846" metalness={0.55} /></RoundedBox>
    <RoundedBox args={[0.08, 4.0, 0.08]} radius={0.02} smoothness={2} position={[-width / 2, 0, 0]}><meshStandardMaterial color="#353846" metalness={0.55} /></RoundedBox>
    <RoundedBox args={[0.08, 4.0, 0.08]} radius={0.02} smoothness={2} position={[width / 2, 0, 0]}><meshStandardMaterial color="#353846" metalness={0.55} /></RoundedBox>
    <RoundedBox args={[0.055, 4.0, 0.055]} radius={0.015} smoothness={2} position={[0, 0, 0]}><meshStandardMaterial color="#353846" metalness={0.55} /></RoundedBox>
  </group>
)

const Skyline = () => {
  const buildings = useMemo(
    () => Array.from({ length: 24 }, (_, index) => {
      const lane = index % 2
      const x = -11 + (index % 12) * 2.0 + lane * 0.42
      const height = 2.2 + ((index * 17) % 8) * 0.52
      const width = 1.0 + ((index * 5) % 4) * 0.24
      return {
        x,
        z: -9.5 - lane * 2.1,
        height,
        width,
        color: ['#352b55', '#26344c', '#3b2b47', '#223b49'][index % 4],
        glow: ['#5fdcff', '#b266ff', '#ff6b8f', '#67efbd'][index % 4],
      }
    }),
    [],
  )

  return (
    <group>
      {buildings.map((building, index) => (
        <group key={index} position={[building.x, building.height / 2 - 0.2, building.z]}>
          <mesh><boxGeometry args={[building.width, building.height, 1.15]} /><meshStandardMaterial color={building.color} roughness={0.88} /></mesh>
          {Array.from({ length: Math.max(2, Math.floor(building.height / 0.75)) }, (_, row) => (
            <mesh key={row} position={[0, -building.height / 2 + 0.55 + row * 0.72, 0.581]}>
              <planeGeometry args={[building.width * 0.56, 0.12]} />
              <meshStandardMaterial color={building.glow} emissive={building.glow} emissiveIntensity={0.75} transparent opacity={0.48} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.55, -8.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 8]} /><meshStandardMaterial color="#111321" emissive="#27204d" emissiveIntensity={0.32} /></mesh>
    </group>
  )
}

const PlacementGhost = () => {
  const placement = useGameStore((state) => state.buildPlacement)
  const objects = useGameStore((state) => state.objects)
  if (!placement) return null
  const moving = placement.movingObjectId ? objects.find((object) => object.id === placement.movingObjectId) : undefined
  const item = CATALOG.find((catalogItem) => catalogItem.catalogId === placement.catalogId)
  const type = moving?.type ?? item?.type
  if (!type) return null
  const preview: GameObject = moving
    ? { ...moving, position: placement.position, rotation: placement.rotation }
    : {
        id: '__preview__',
        type,
        name: item!.name,
        description: item!.description,
        position: placement.position,
        rotation: placement.rotation,
        cost: item!.cost,
        sellable: true,
        state:
          type === 'plant'
            ? { plantHealth: 100 }
            : type === 'lamp' || type === 'speaker' || type === 'displayStand'
              ? { on: true, warmth: 70 }
              : {},
      }
  return (
    <group position={placement.position} rotation={[0, placement.rotation, 0]}>
      <GameObjectModel object={preview} ghost highlight={placement.valid} valid={placement.valid} />
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.76, 32]} />
        <meshBasicMaterial color={placement.valid ? '#65efc0' : '#ff6478'} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export const Apartment = () => {
  const buildMode = useGameStore((state) => state.buildMode)
  const placement = useGameStore((state) => state.buildPlacement)
  const wallCutaway = useGameStore((state) => state.settings.wallCutaway)
  const updatePlacement = useGameStore((state) => state.updatePlacement)
  const confirmPlacement = useGameStore((state) => state.confirmPlacement)
  const selectObject = useGameStore((state) => state.selectObject)

  return (
    <group>
      <Skyline />
      <RoundedBox args={[15.8, 0.18, 11.5]} radius={0.08} smoothness={2} position={[0, -0.1, 0]} receiveShadow>
        <meshStandardMaterial color="#1d1e2a" roughness={0.86} />
      </RoundedBox>
      <mesh
        position={[0, 0.001, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerMove={(event) => {
          if (!placement) return
          event.stopPropagation()
          updatePlacement([event.point.x, 0, event.point.z])
        }}
        onClick={(event) => {
          event.stopPropagation()
          if (placement) confirmPlacement()
          else selectObject(null)
        }}
      >
        <planeGeometry args={[15.6, 11.3]} />
        <meshStandardMaterial color="#20212c" roughness={0.88} />
      </mesh>

      <mesh position={[4.7, 0.012, 3.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 3.4]} />
        <meshStandardMaterial color="#252936" roughness={0.74} />
      </mesh>
      <mesh position={[4.65, 0.018, -1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.3, 3.4]} />
        <meshStandardMaterial color="#26262d" roughness={0.8} />
      </mesh>

      <Wall position={[-7.75, 2.65, 0]} size={[0.25, 5.5, 11.65]} />
      <Wall position={[-6.15, 4.85, -5.73]} size={[3.0, 1.05, 0.25]} />
      <Wall position={[-1.15, 4.85, -5.73]} size={[1.6, 1.05, 0.25]} />
      <Wall position={[3.15, 4.85, -5.73]} size={[2.2, 1.05, 0.25]} />
      <Wall position={[6.55, 4.85, -5.73]} size={[2.25, 1.05, 0.25]} />
      <Wall position={[0, 0.45, -5.73]} size={[15.7, 0.8, 0.25]} />
      <Window x={-4.35} width={3.2} />
      <Window x={1.0} width={2.65} />
      <Window x={5.05} width={2.55} />

      <Wall position={[5.78, 1.35, 1.85]} size={[3.2, 2.7, 0.16]} color="#292b38" />
      <Wall position={[-6.58, 1.25, 1.85]} size={[2.15, 2.5, 0.16]} color="#292b38" />
      <Wall position={[7.55, 1.45, 3.62]} size={[0.18, 2.9, 3.65]} color="#292b38" />

      {!wallCutaway && (
        <>
          <Wall position={[7.75, 2.65, -0.05]} size={[0.25, 5.5, 11.55]} />
          <Wall position={[0, 0.95, 5.73]} size={[15.7, 1.9, 0.25]} />
        </>
      )}

      <group position={[0, 4.95, -5.52]}>
        <mesh><boxGeometry args={[15.2, 0.055, 0.08]} /><meshStandardMaterial color="#6f4cff" emissive="#6f4cff" emissiveIntensity={0.8} /></mesh>
      </group>
      <group position={[7.47, 2.05, 1.84]} rotation={[0, 0, Math.PI / 2]}>
        <mesh><boxGeometry args={[3.8, 0.045, 0.06]} /><meshStandardMaterial color="#57dfff" emissive="#57dfff" emissiveIntensity={0.55} /></mesh>
      </group>

      {buildMode && (
        <Grid
          position={[0, 0.035, 0]}
          args={[15.4, 11.1]}
          cellSize={0.5}
          cellThickness={0.55}
          cellColor="#44607a"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#6e5fd4"
          fadeDistance={25}
          infiniteGrid={false}
        />
      )}
      <PlacementGhost />
    </group>
  )
}
