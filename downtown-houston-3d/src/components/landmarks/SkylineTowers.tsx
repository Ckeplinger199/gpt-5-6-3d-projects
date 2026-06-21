
import { RoundedBox } from '@react-three/drei'
import { landmarkSelections } from '../../data/city'
import { SelectableLandmark, type LandmarkPieceProps } from './SelectableLandmark'

export function ChaseTower(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  return (
    <SelectableLandmark
      selection={landmarkSelections.chase}
      position={[-120, 1.05, -90]}
      labelHeight={322}
      labels={labels}
      selected={selectedId === landmarkSelections.chase.id}
      highlight={[55, 315, 51]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 7, 0]} castShadow receiveShadow>
        <boxGeometry args={[53, 14, 49]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <mesh position={[0, 124, 0]} castShadow receiveShadow>
        <boxGeometry args={[44, 220, 40]} />
        <primitive object={materials.facades['silver-glass']} attach="material" />
      </mesh>
      <mesh position={[-2, 254, 0]} castShadow>
        <boxGeometry args={[39, 40, 36]} />
        <primitive object={materials.facades['silver-glass']} attach="material" />
      </mesh>
      <mesh position={[-5, 282, 0]} castShadow>
        <boxGeometry args={[31, 17, 30]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      {[-18.8, 18.8].map((x) => (
        <mesh key={`chase-fin-x-${x}`} position={[x, 137, 0]} castShadow>
          <boxGeometry args={[2.5, 246, 42]} />
          <primitive object={materials.paleStone} attach="material" />
        </mesh>
      ))}
      <mesh position={[-5, 307, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.7, 34, 10]} />
        <primitive object={materials.metal} attach="material" />
      </mesh>
      <mesh position={[0, 5.2, 25]}>
        <boxGeometry args={[31, 7.2, 1]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function HeritagePlaza(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.heritage
  return (
    <SelectableLandmark
      selection={selection}
      position={[-120, 1.05, 30]}
      labelHeight={258}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[54, 250, 49]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 6, 0]} castShadow>
        <boxGeometry args={[51, 12, 46]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 106, 0]} castShadow receiveShadow>
        <boxGeometry args={[44, 190, 39]} />
        <primitive object={materials.facades['green-glass']} attach="material" />
      </mesh>
      {[0, 1, 2, 3].map((level) => (
        <mesh key={`heritage-crown-${level}`} position={[0, 205 + level * 10, 0]} castShadow>
          <boxGeometry args={[42 - level * 7, 10, 37 - level * 6]} />
          <meshStandardMaterial color={level % 2 === 0 ? '#8a6539' : '#6e4c2d'} roughness={0.45} metalness={0.48} />
        </mesh>
      ))}
      <mesh position={[0, 5, 20.1]}>
        <boxGeometry args={[30, 6.5, 0.9]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function Main609(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.main609
  return (
    <SelectableLandmark
      selection={selection}
      position={[-60, 1.05, -30]}
      labelHeight={270}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[53, 260, 47]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 7, 0]} castShadow>
        <boxGeometry args={[50, 14, 44]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 119, 0]} castShadow receiveShadow>
        <boxGeometry args={[42, 210, 36]} />
        <primitive object={materials.facades['green-glass']} attach="material" />
      </mesh>
      {[-17, -10, -3, 4, 11, 18].map((x) => (
        <mesh key={`609-fin-${x}`} position={[x, 120, 18.25]} castShadow>
          <boxGeometry args={[0.7, 214, 1.1]} />
          <primitive object={materials.metal} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 238, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[27, 34, 4]} />
        <primitive object={materials.facades['green-glass']} attach="material" />
      </mesh>
      <mesh position={[0, 5, 19]}>
        <boxGeometry args={[32, 7, 0.9]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function WellsFargo(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.wells
  return (
    <SelectableLandmark
      selection={selection}
      position={[-180, 1.05, 30]}
      labelHeight={286}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[59, 276, 48]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 7, 0]} castShadow>
        <boxGeometry args={[57, 14, 46]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <RoundedBox args={[50, 240, 38]} radius={3.4} smoothness={3} position={[0, 134, 0]} castShadow receiveShadow>
        <primitive object={materials.facades['bronze-glass']} attach="material" />
      </RoundedBox>
      <RoundedBox args={[42, 17, 32]} radius={2.4} smoothness={3} position={[0, 263, 0]} castShadow>
        <primitive object={materials.darkMetal} attach="material" />
      </RoundedBox>
      <mesh position={[0, 5.5, 20]}>
        <boxGeometry args={[34, 7.5, 0.9]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function TCEnergy(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.tcEnergy
  return (
    <SelectableLandmark
      selection={selection}
      position={[-180, 1.05, -90]}
      labelHeight={240}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[55, 230, 50]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 8, 0]} castShadow>
        <boxGeometry args={[54, 16, 49]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <mesh position={[0, 92, 0]} castShadow receiveShadow>
        <boxGeometry args={[46, 152, 41]} />
        <primitive object={materials.facades.stone} attach="material" />
      </mesh>
      <mesh position={[-2, 179, 0]} castShadow>
        <boxGeometry args={[39, 30, 36]} />
        <primitive object={materials.facades.stone} attach="material" />
      </mesh>
      <mesh position={[-5, 205, 0]} castShadow>
        <boxGeometry args={[30, 22, 29]} />
        <primitive object={materials.facades['bronze-glass']} attach="material" />
      </mesh>
      <mesh position={[-8, 221, 0]} castShadow>
        <boxGeometry args={[20, 10, 20]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 5.5, 21]}>
        <boxGeometry args={[31, 7.2, 0.9]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}
