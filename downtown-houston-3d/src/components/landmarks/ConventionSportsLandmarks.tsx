
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { landmarkSelections } from '../../data/city'
import { SelectableLandmark, type LandmarkPieceProps } from './SelectableLandmark'
import { marriottSelection } from './localSelections'

export function MarriottMarquis(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  return (
    <SelectableLandmark
      selection={marriottSelection}
      position={[180, 1.05, -30]}
      labelHeight={158}
      labels={labels}
      selected={selectedId === marriottSelection.id}
      highlight={[66, 150, 62]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 9, 0]} castShadow>
        <boxGeometry args={[64, 18, 59]} />
        <primitive object={materials.paleStone} attach="material" />
      </mesh>
      <RoundedBox args={[54, 122, 49]} radius={7} smoothness={4} position={[0, 79, 0]} castShadow receiveShadow>
        <primitive object={materials.facades.hotel} attach="material" />
      </RoundedBox>
      <mesh position={[0, 142, 0]} castShadow>
        <boxGeometry args={[56, 5, 51]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[-3, 145, 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry
          args={[
            (() => {
              const shape = new THREE.Shape()
              shape.moveTo(-16, -6)
              shape.lineTo(13, -6)
              shape.lineTo(16, -1)
              shape.lineTo(8, 2)
              shape.lineTo(8, 7)
              shape.lineTo(2, 9)
              shape.lineTo(-1, 4)
              shape.lineTo(-10, 5)
              shape.lineTo(-16, 1)
              shape.closePath()
              return shape
            })(),
          ]}
        />
        <meshStandardMaterial color="#4cb5c4" emissive="#4cc6d7" emissiveIntensity={0.35} roughness={0.18} />
      </mesh>
      <mesh position={[0, 5.4, -25]}>
        <boxGeometry args={[34, 7, 0.9]} />
        <primitive object={materials.lobby} attach="material" />
      </mesh>
    </SelectableLandmark>
  )
}

export function ConventionCenter(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.grb
  return (
    <SelectableLandmark
      selection={selection}
      position={[304, 1.05, 30]}
      labelHeight={62}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[62, 52, 262]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 21, 0]} castShadow receiveShadow>
        <boxGeometry args={[52, 40, 250]} />
        <primitive object={materials.facades.stone} attach="material" />
      </mesh>
      <mesh position={[-26.4, 19, 0]}>
        <boxGeometry args={[1.2, 25, 228]} />
        <primitive object={materials.warmGlass} attach="material" />
      </mesh>
      {[-100, -50, 0, 50, 100].map((z) => (
        <group key={`grb-frame-${z}`} position={[-29, 0, z]}>
          <mesh position={[0, 18, -8]} castShadow>
            <boxGeometry args={[4.2, 36, 4.2]} />
            <primitive object={materials.redAccent} attach="material" />
          </mesh>
          <mesh position={[0, 18, 8]} castShadow>
            <boxGeometry args={[4.2, 36, 4.2]} />
            <primitive object={materials.redAccent} attach="material" />
          </mesh>
          <mesh position={[0, 35, 0]} castShadow>
            <boxGeometry args={[4.2, 4, 20]} />
            <primitive object={materials.redAccent} attach="material" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 43, 0]} castShadow>
        <boxGeometry args={[55, 4.5, 253]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      {[-84, -28, 28, 84].map((z) => (
        <mesh key={`grb-hvac-${z}`} position={[0, 48, z]} castShadow>
          <boxGeometry args={[18, 7, 18]} />
          <primitive object={materials.hvac} attach="material" />
        </mesh>
      ))}
    </SelectableLandmark>
  )
}

export function ToyotaCenter(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.toyota
  return (
    <SelectableLandmark
      selection={selection}
      position={[180, 1.05, 210]}
      labelHeight={72}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[122, 62, 104]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 26, 0]} scale={[56, 26, 44]} castShadow receiveShadow>
        <cylinderGeometry args={[1, 1, 1, 48, 1, false]} />
        <primitive object={materials.facades['silver-glass']} attach="material" />
      </mesh>
      <mesh position={[0, 52, 0]} scale={[50, 3.5, 39]} castShadow>
        <cylinderGeometry args={[1, 1, 1, 48]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[-55, 18, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[4, 28, 43]} />
        <primitive object={materials.warmGlass} attach="material" />
      </mesh>
      <mesh position={[-58, 39, 0]}>
        <boxGeometry args={[4, 4, 48]} />
        <primitive object={materials.redAccent} attach="material" />
      </mesh>
      <mesh position={[0, 56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[16, 19, 48]} />
        <meshBasicMaterial color="#d85858" />
      </mesh>
    </SelectableLandmark>
  )
}

export function DaikinPark(props: LandmarkPieceProps) {
  const { materials, labels, selectedId, onSelect } = props
  const selection = landmarkSelections.daikin
  return (
    <SelectableLandmark
      selection={selection}
      position={[275, 1.05, -210]}
      labelHeight={82}
      labels={labels}
      selected={selectedId === selection.id}
      highlight={[162, 72, 124]}
      onSelect={onSelect}
      materials={materials}
    >
      <mesh position={[0, 11, 0]} castShadow receiveShadow>
        <boxGeometry args={[150, 22, 110]} />
        <primitive object={materials.brick} attach="material" />
      </mesh>
      <mesh position={[-2, 23, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[104, 76]} />
        <primitive object={materials.field} attach="material" />
      </mesh>
      <mesh position={[-8, 23.2, 6]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial color="#b69663" roughness={1} />
      </mesh>
      <mesh position={[0, 30, -45]} rotation={[-0.13, 0, 0]} castShadow>
        <boxGeometry args={[112, 15, 16]} />
        <meshStandardMaterial color="#294f68" roughness={0.65} />
      </mesh>
      <mesh position={[0, 30, 45]} rotation={[0.13, 0, 0]} castShadow>
        <boxGeometry args={[112, 15, 16]} />
        <meshStandardMaterial color="#294f68" roughness={0.65} />
      </mesh>
      <mesh position={[-64, 30, 0]} rotation={[0, 0, -0.13]} castShadow>
        <boxGeometry args={[16, 15, 78]} />
        <meshStandardMaterial color="#294f68" roughness={0.65} />
      </mesh>
      {[-54, -27, 0, 27, 54].map((x) => (
        <mesh key={`stadium-truss-x-${x}`} position={[x, 54, 0]} castShadow>
          <boxGeometry args={[2.2, 3, 112]} />
          <primitive object={materials.metal} attach="material" />
        </mesh>
      ))}
      {[-45, 45].map((z) => (
        <mesh key={`stadium-roof-${z}`} position={[0, 56, z]} castShadow>
          <boxGeometry args={[142, 4, 20]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}
      <mesh position={[67, 47, -25]} castShadow>
        <boxGeometry args={[4, 31, 38]} />
        <meshStandardMaterial color="#151c20" emissive="#e2b347" emissiveIntensity={0.35} />
      </mesh>
    </SelectableLandmark>
  )
}
