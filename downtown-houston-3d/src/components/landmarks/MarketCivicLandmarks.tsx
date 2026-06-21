
import { landmarkSelections } from '../../data/city'
import { SelectableLandmark, type LandmarkPieceProps } from './SelectableLandmark'
import { postSelection } from './localSelections'

export function MarketSquareTower(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.marketTower
  return (
    <SelectableLandmark
      selection={selection}
      position={[-180, 1.05, -210]}
      labelHeight={176}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[46, 168, 43]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 8, 0]} castShadow>
        <boxGeometry args={[43, 16, 40]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 89, 0]} castShadow receiveShadow>
        <boxGeometry args={[34, 146, 32]} />
        <primitive object={materials.facades.residential} attach="material" />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => (
        <mesh key={`market-balcony-${index}`} position={[0, 27 + index * 13.2, 17]}>
          <boxGeometry args={[30, 0.55, 3.2]} />
          <primitive object={materials.metal} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 156, 19]} castShadow>
        <boxGeometry args={[21, 1.2, 8]} />
        <meshStandardMaterial color="#54a9b4" emissive="#42b8c9" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>
    </SelectableLandmark>
  )
}

export function CityHall(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.cityHall
  return (
    <SelectableLandmark
      selection={selection}
      position={[-300, 1.05, 30]}
      labelHeight={74}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[64, 68, 60]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 8, 0]} castShadow>
        <boxGeometry args={[60, 16, 56]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <mesh position={[0, 37, 0]} castShadow receiveShadow>
        <boxGeometry args={[38, 46, 38]} />
        <primitive object={materials.facades.stone} attach="material" />
      </mesh>
      <mesh position={[0, 63, 0]} castShadow>
        <boxGeometry args={[28, 7, 28]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <mesh position={[0, 5, 29]}>
        <boxGeometry args={[28, 6, 1]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function PostHouston(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  return (
    <SelectableLandmark
      selection={postSelection}
      position={[-300, 1.05, -270]}
      labelHeight={48}
      labels={labels}
      selected={selectedId === postSelection.id}
      highlight={[96, 38, 58]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 14, 0]} castShadow receiveShadow>
        <boxGeometry args={[90, 26, 52]} />
        <primitive object={materials.facades.brick} attach="material" />
      </mesh>
      {[-34, -17, 0, 17, 34].map((x) => (
        <mesh key={`post-roof-${x}`} position={[x, 29, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
          <boxGeometry args={[18, 4, 54]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 30.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[72, 34]} />
        <primitive object={materials.grass} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}
