
import { landmarkSelections } from '../../data/city'
import { SelectableLandmark, type LandmarkPieceProps } from './SelectableLandmark'
import { hobbySelection, jonesSelection } from './localSelections'

export function TheaterBuildings(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  return (
    <group>
      <SelectableLandmark
        selection={landmarkSelections.wortham}
        position={[-240, 1.05, -150]}
        labelHeight={58}
        labels={labels}
        selected={selectedId === landmarkSelections.wortham.id}
        highlight={[86, 52, 58]}
        onSelect={onSelect}
        materials={materials}
      >
        <mesh position={[0, 22, 0]} castShadow receiveShadow>
          <boxGeometry args={[78, 42, 50]} />
          <primitive object={materials.paleStone} attach="material" />
        </mesh>
        <mesh position={[0, 18, 25.4]}>
          <boxGeometry args={[47, 27, 1.1]} />
          <primitive object={materials.warmGlass} attach="material" />
        </mesh>
        {[-27, -9, 9, 27].map((x) => (
          <mesh key={`wortham-column-${x}`} position={[x, 21, 27]} castShadow>
            <boxGeometry args={[4, 38, 4]} />
            <primitive object={materials.paleStone} attach="material" />
          </mesh>
        ))}
      </SelectableLandmark>

      <SelectableLandmark
        selection={jonesSelection}
        position={[-180, 1.05, -150]}
        labelHeight={49}
        labels={labels}
        selected={selectedId === jonesSelection.id}
        highlight={[48, 42, 50]}
        onSelect={onSelect}
        materials={materials}
      >
        <mesh position={[0, 18, 0]} castShadow receiveShadow>
          <boxGeometry args={[42, 34, 44]} />
          <primitive object={materials.paleStone} attach="material" />
        </mesh>
        {[-16, -8, 0, 8, 16].map((x) => (
          <mesh key={`jones-fin-${x}`} position={[x, 19, 23]} castShadow>
            <boxGeometry args={[2.5, 35, 3.5]} />
            <primitive object={materials.paleStone} attach="material" />
          </mesh>
        ))}
        <mesh position={[0, 11, 22.4]}>
          <boxGeometry args={[34, 15, 1]} />
          <primitive object={materials.warmGlass} attach="material" />
        </mesh>
      </SelectableLandmark>

      <SelectableLandmark
        selection={hobbySelection}
        position={[-300, 1.05, -90]}
        labelHeight={68}
        labels={labels}
        selected={selectedId === hobbySelection.id}
        highlight={[58, 63, 54]}
        onSelect={onSelect}
        materials={materials}
      >
        <mesh position={[7, 27, 0]} castShadow receiveShadow>
          <boxGeometry args={[38, 52, 48]} />
          <primitive object={materials.facades.stone} attach="material" />
        </mesh>
        <mesh position={[-19, 21, 0]} castShadow>
          <boxGeometry args={[18, 38, 42]} />
          <primitive object={materials.warmGlass} attach="material" />
        </mesh>
        <mesh position={[-29, 7, 0]} castShadow>
          <boxGeometry args={[9, 13, 50]} />
          <primitive object={materials.paleStone} attach="material" />
        </mesh>
      </SelectableLandmark>
    </group>
  )
}
