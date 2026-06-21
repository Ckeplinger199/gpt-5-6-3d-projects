import type { ThreeEvent } from '@react-three/fiber'
import { districts, landmarkSelections } from '../data/city'
import type { CitySelection } from '../types'
import type { CityMaterials } from './useCityMaterials'

const marketSquareSelection = districts.find((district) => district.id === 'market-square')?.selection

interface DistrictFeaturesProps {
  materials: CityMaterials
  selectedId: string | null
  onSelect: (selection: CitySelection) => void
}

const interactionHandlers = (selection: CitySelection, onSelect: (selection: CitySelection) => void) => ({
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
})

function DiscoveryGreen({ materials, selectedId, onSelect }: DistrictFeaturesProps) {
  const selection = landmarkSelections.discovery
  return (
    <group {...interactionHandlers(selection, onSelect)}>
      <mesh position={[150, 1.1, 45]} receiveShadow>
        <boxGeometry args={[108, 1.35, 144]} />
        <primitive object={materials.grass} attach="material" />
      </mesh>
      <mesh position={[150, 1.82, 45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 128]} />
        <meshStandardMaterial color="#c3b99f" roughness={0.92} />
      </mesh>
      <mesh position={[150, 1.84, 45]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[8, 92]} />
        <meshStandardMaterial color="#c3b99f" roughness={0.92} />
      </mesh>
      <mesh position={[181, 1.91, 45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[35, 48]} />
        <meshPhysicalMaterial
          color="#3c8d9b"
          emissive="#4ea5ad"
          emissiveIntensity={0.13}
          roughness={0.18}
          metalness={0.15}
          transparent
          opacity={0.88}
        />
      </mesh>
      <mesh position={[181, 2.02, 45]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8, 9, 48]} />
        <meshBasicMaterial color="#d4f1ef" transparent opacity={0.55} />
      </mesh>
      <group position={[118, 2, 78]}>
        <mesh position={[0, 5, 0]} castShadow>
          <cylinderGeometry args={[7, 9, 2.2, 24]} />
          <primitive object={materials.redAccent} attach="material" />
        </mesh>
        {[-5, 5].map((x) => (
          <mesh key={`park-pavilion-${x}`} position={[x, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.42, 5, 10]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        ))}
      </group>
      <group position={[120, 2, 15]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7, 0.8, 14, 48]} />
          <primitive object={materials.redAccent} attach="material" />
        </mesh>
        <mesh position={[0, 6.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4, 0.45, 12, 40]} />
          <primitive object={materials.yellowAccent} attach="material" />
        </mesh>
      </group>
      <group position={[118, 2, 45]}>
        <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[8, 40]} />
          <meshStandardMaterial color="#8da4a6" roughness={0.65} />
        </mesh>
        {[-4, -2, 0, 2, 4].map((x, index) => (
          <mesh key={`fountain-jet-${x}`} position={[x, 2.4 + (index % 2) * 1.3, 0]}>
            <cylinderGeometry args={[0.08, 0.14, 4.6 + (index % 2) * 2.6, 8]} />
            <meshBasicMaterial color="#b6e6eb" transparent opacity={0.62} />
          </mesh>
        ))}
      </group>
      {selectedId === selection.id && (
        <mesh position={[150, 2.05, 45]}>
          <boxGeometry args={[112, 1.2, 148]} />
          <primitive object={materials.selected} attach="material" />
        </mesh>
      )}
    </group>
  )
}

export function DistrictFeatures({ materials, selectedId, onSelect }: DistrictFeaturesProps) {
  return (
    <group>
      <DiscoveryGreen materials={materials} selectedId={selectedId} onSelect={onSelect} />

      {marketSquareSelection && (
        <group position={[-150, 0, -240]} {...interactionHandlers(marketSquareSelection, onSelect)}>
          <mesh position={[0, 1.1, 0]} receiveShadow>
            <boxGeometry args={[44, 1.25, 44]} />
            <primitive object={materials.grass} attach="material" />
          </mesh>
          <mesh position={[0, 1.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5, 39]} />
            <meshStandardMaterial color="#b7aa91" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.8, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
            <planeGeometry args={[5, 39]} />
            <meshStandardMaterial color="#b7aa91" roughness={0.95} />
          </mesh>
          <mesh position={[10, 4.5, -10]}>
            <cylinderGeometry args={[4, 5.2, 1.4, 20]} />
            <primitive object={materials.redAccent} attach="material" />
          </mesh>
        </group>
      )}

      <group position={[-248, 0, -150]}>
        <mesh position={[0, 1.05, 0]} receiveShadow>
          <boxGeometry args={[176, 0.85, 176]} />
          <meshStandardMaterial color="#705950" roughness={0.92} />
        </mesh>
        {[-55, 0, 55].map((x) => (
          <mesh key={`theater-paver-${x}`} position={[x, 1.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.3, 166]} />
            <meshBasicMaterial color="#b68a70" />
          </mesh>
        ))}
      </group>

      <group position={[249, 0, 32]}>
        <mesh position={[0, 1.14, 0]} receiveShadow>
          <boxGeometry args={[46, 1.1, 245]} />
          <meshStandardMaterial color="#b69a78" roughness={0.86} />
        </mesh>
        {[-82, -28, 28, 82].map((z, index) => (
          <group key={`avenida-art-${z}`} position={[0, 2, z]}>
            <mesh position={[0, 8, 0]} rotation={[Math.PI / 2, index * 0.4, 0]}>
              <torusGeometry args={[5.5, 0.65, 12, 42]} />
              <primitive object={index % 2 === 0 ? materials.redAccent : materials.yellowAccent} attach="material" />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[-270, 0, 30]}>
        <mesh position={[0, 1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[42, 85]} />
          <meshStandardMaterial color="#a99a82" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.73, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 48]} />
          <meshPhysicalMaterial color="#597f87" roughness={0.18} metalness={0.1} transparent opacity={0.86} />
        </mesh>
      </group>

      <group position={[180, 0, 145]}>
        <mesh position={[0, 1.23, 0]} receiveShadow>
          <boxGeometry args={[105, 1.2, 34]} />
          <meshStandardMaterial color="#8d8175" roughness={0.9} />
        </mesh>
        {[-36, -12, 12, 36].map((x) => (
          <mesh key={`arena-bollard-${x}`} position={[x, 3.3, -11]}>
            <cylinderGeometry args={[0.35, 0.5, 4.2, 10]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        ))}
      </group>

      {districts.map((district) => {
        const selected = selectedId === district.selection.id
        return (
          <group key={`district-hit-${district.id}`}>
            <mesh
              position={[district.center[0], 1.64, district.center[1]]}
              rotation={[-Math.PI / 2, 0, 0]}
              {...interactionHandlers(district.selection, onSelect)}
            >
              <planeGeometry args={district.size} />
              <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
            </mesh>
            {selected && district.id !== 'discovery-green' && (
              <mesh position={[district.center[0], 1.58, district.center[1]]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={district.size} />
                <primitive object={materials.selected} attach="material" />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}
