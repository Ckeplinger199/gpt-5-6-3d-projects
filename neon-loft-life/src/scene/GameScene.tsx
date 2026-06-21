import { Canvas } from '@react-three/fiber'
import { useGameStore } from '../game/store'
import { Apartment } from './Apartment'
import { Avatar } from './Avatar'
import { CameraController } from './CameraController'
import { Effects } from './Effects'
import { GameObject } from './GameObject'
import { Lighting } from './Lighting'
import { NavigationPath } from './NavigationPath'

export const GameScene = () => {
  const objects = useGameStore((state) => state.objects)
  const characters = useGameStore((state) => state.characters)
  const characterIds = Object.keys(characters)
  const totalMinutes = useGameStore((state) => state.totalMinutes)
  const zoomCamera = useGameStore((state) => state.zoomCamera)
  const hour = (totalMinutes % 1440) / 60
  const background = hour >= 6 && hour < 18 ? '#202638' : '#111321'

  return (
    <Canvas
      className="game-canvas"
      shadows="basic"
      orthographic
      dpr={[1, 1.5]}
      camera={{ position: [12, 13, 12], zoom: 52, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onWheel={(event) => zoomCamera(event.deltaY > 0 ? -3 : 3)}
    >
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, 20, 42]} />
      <CameraController />
      <Lighting />
      <Apartment />
      {objects.map((object) => <GameObject key={object.id} objectId={object.id} />)}
      {characterIds.map((characterId) => <Avatar key={characterId} characterId={characterId} />)}
      <NavigationPath />
      <Effects />
    </Canvas>
  )
}
