import { Edges } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { genericBuildings } from '../data/city'
import type { BuildingData, CitySelection } from '../types'
import { seeded } from '../utils/math'
import type { CityMaterials } from './useCityMaterials'

interface BuildingsProps {
  materials: CityMaterials
  selectedId: string | null
  onSelect: (selection: CitySelection) => void
  reducedQuality?: boolean
}

const fallbackSelection = (building: BuildingData): CitySelection => ({
  id: building.id,
  type: 'building',
  name: building.name,
  eyebrow: building.district.replaceAll('-', ' '),
  description: 'A detailed procedural downtown building with patterned facade, lobby glazing and rooftop mechanical equipment.',
  facts: [
    { label: 'Modeled height', value: `${Math.round(building.height)} units` },
    { label: 'Facade', value: building.style.replaceAll('-', ' ') },
    { label: 'District', value: building.district.replaceAll('-', ' ') },
  ],
  tags: ['Downtown infill', building.style.replaceAll('-', ' ')],
})

function GenericBuilding({
  building,
  materials,
  selected,
  onSelect,
}: {
  building: BuildingData
  materials: CityMaterials
  selected: boolean
  onSelect: (selection: CitySelection) => void
}) {
  const [width, depth] = building.size
  const podium = building.podiumHeight ?? 6
  const top = podium + building.height
  const facade = materials.facades[building.style]
  const selection = building.selection ?? fallbackSelection(building)
  const roofDetails = useMemo(() => {
    const numericSeed = building.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
    return Array.from({ length: building.height > 95 ? 4 : 2 }, (_, index) => ({
      x: (seeded(numericSeed + index * 13) - 0.5) * width * 0.55,
      z: (seeded(numericSeed + index * 29) - 0.5) * depth * 0.55,
      w: 2.3 + seeded(numericSeed + index * 41) * 3,
      d: 2.3 + seeded(numericSeed + index * 53) * 3,
      h: 1.4 + seeded(numericSeed + index * 71) * 2.2,
    }))
  }, [building.height, building.id, depth, width])

  const pointerHandlers = {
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
    <group
      position={[building.position[0], 1.05, building.position[1]]}
      rotation={[0, building.rotation ?? 0, 0]}
      {...pointerHandlers}
    >
      <mesh position={[0, podium / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 3, podium, depth + 3]} />
        <primitive
          object={building.style === 'brick' ? materials.brick : building.style === 'stone' ? materials.paleStone : materials.concrete}
          attach="material"
        />
      </mesh>

      <mesh position={[0, podium + building.height / 2, 0]} castShadow={building.height > 45} receiveShadow>
        <boxGeometry args={[width, building.height, depth]} />
        <primitive object={facade} attach="material" />
        {selected && <Edges color="#7ee9ff" linewidth={1.5} threshold={15} />}
      </mesh>

      <mesh position={[0, 4.4, depth / 2 + 1.7]}>
        <boxGeometry args={[Math.max(6, width * 0.68), 6.2, 0.75]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
      <mesh position={[0, 7.8, depth / 2 + 2.05]}>
        <boxGeometry args={[Math.max(7, width * 0.76), 0.55, 2.2]} />
        <primitive object={building.style === 'brick' ? materials.redAccent : materials.darkMetal} attach="material" />
      </mesh>

      <mesh position={[0, top + 0.65, 0]} castShadow>
        <boxGeometry args={[width + 1.4, 1.3, depth + 1.4]} />
        <primitive object={materials.roof} attach="material" />
      </mesh>

      {building.crown === 'mechanical' && (
        <mesh position={[0, top + 4.5, 0]} castShadow>
          <boxGeometry args={[width * 0.72, 7.5, depth * 0.72]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      )}
      {building.crown === 'step' && (
        <>
          <mesh position={[0, top + 3, 0]} castShadow>
            <boxGeometry args={[width * 0.78, 5, depth * 0.78]} />
            <primitive object={facade} attach="material" />
          </mesh>
          <mesh position={[0, top + 6.2, 0]} castShadow>
            <boxGeometry args={[width * 0.52, 2.1, depth * 0.52]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        </>
      )}
      {building.crown === 'antenna' && (
        <>
          <mesh position={[0, top + 3.8, 0]} castShadow>
            <boxGeometry args={[width * 0.55, 6, depth * 0.55]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
          <mesh position={[0, top + 13, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.5, 15, 8]} />
            <primitive object={materials.metal} attach="material" />
          </mesh>
        </>
      )}

      {roofDetails.map((detail, index) => (
        <mesh key={`${building.id}-hvac-${index}`} position={[detail.x, top + detail.h / 2 + 1.2, detail.z]} castShadow>
          <boxGeometry args={[detail.w, detail.h, detail.d]} />
          <primitive object={materials.hvac} attach="material" />
        </mesh>
      ))}

      {building.height > 145 && seeded(building.height + width + depth) > 0.52 && (
        <group position={[width * 0.18, top + 1.4, depth * 0.12]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[5.6, 36]} />
            <meshStandardMaterial color="#586363" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.8, 3.4, 36]} />
            <meshBasicMaterial color="#e8e1c5" />
          </mesh>
        </group>
      )}

      {selected && (
        <mesh position={[0, podium + building.height / 2, 0]}>
          <boxGeometry args={[width + 3, building.height + 3, depth + 3]} />
          <primitive object={materials.selected} attach="material" />
        </mesh>
      )}
    </group>
  )
}

export function Buildings({ materials, selectedId, onSelect, reducedQuality = false }: BuildingsProps) {
  return (
    <group>
      {genericBuildings.filter((_, index) => !reducedQuality || index % 3 === 0).map((building) => (
        <GenericBuilding
          key={building.id}
          building={building}
          materials={materials}
          selected={selectedId === building.id}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}
