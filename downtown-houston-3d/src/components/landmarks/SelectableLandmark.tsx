
import { Edges, Html } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { ReactNode } from 'react'
import type { CitySelection } from '../../types'
import type { CityMaterials } from '../useCityMaterials'

export interface LandmarksProps {
  materials: CityMaterials
  labels: boolean
  selectedId: string | null
  onSelect: (selection: CitySelection) => void
}

interface SelectableLandmarkProps {
  selection: CitySelection
  position: [number, number, number]
  labelHeight: number
  labels: boolean
  selected: boolean
  highlight: [number, number, number]
  onSelect: (selection: CitySelection) => void
  materials: CityMaterials
  children: ReactNode
  rotation?: [number, number, number]
}

export type LandmarkPieceProps = Omit<LandmarksProps, 'labels'> & { labels: boolean }

export function SelectableLandmark({
  selection,
  position,
  labelHeight,
  labels,
  selected,
  highlight,
  onSelect,
  materials,
  children,
  rotation = [0, 0, 0],
}: SelectableLandmarkProps) {
  const handlers = {
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      onSelect(selection)
    },
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      document.body.style.cursor = 'default'
    },
  }

  return (
    <group position={position} rotation={rotation} {...handlers}>
      {children}
      {selected && (
        <mesh position={[0, highlight[1] / 2, 0]}>
          <boxGeometry args={[highlight[0], highlight[1], highlight[2]]} />
          <primitive object={materials.selected} attach="material" />
          <Edges color="#7ee9ff" linewidth={1.5} />
        </mesh>
      )}
      {labels && (
        <Html position={[0, labelHeight, 0]} center distanceFactor={290} style={{ pointerEvents: 'none' }}>
          <div className="scene-label">
            <span>{selection.name}</span>
          </div>
        </Html>
      )}
    </group>
  )
}
