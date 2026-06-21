import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../game/store'

export const NavigationPath = () => {
  const character = useGameStore((state) => state.characters[state.selectedCharacterId])
  const visible = useGameStore((state) => state.settings.showNavigationPaths)
  const action = character?.currentAction
  if (!visible || !character || action?.status !== 'walking' || !action.path.length) return null

  const points: Array<[number, number, number]> = [
    [character.position[0], 0.075, character.position[1]],
    ...action.path.map(([x, z]) => [x, 0.075, z] as [number, number, number]),
  ]
  const endpoint = action.path[action.path.length - 1]

  return (
    <group>
      <Line points={points} color={character.accent} lineWidth={1.6} transparent opacity={0.68} dashed dashSize={0.18} gapSize={0.12} />
      {action.path.slice(0, -1).map(([x, z], index) => (
        <mesh key={`${x}-${z}-${index}`} position={[x, 0.08, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.055, 12]} />
          <meshBasicMaterial color={character.accent} transparent opacity={0.65} depthWrite={false} />
        </mesh>
      ))}
      <mesh position={[endpoint[0], 0.085, endpoint[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.24, 28]} />
        <meshBasicMaterial color={character.accent} transparent opacity={0.78} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}
