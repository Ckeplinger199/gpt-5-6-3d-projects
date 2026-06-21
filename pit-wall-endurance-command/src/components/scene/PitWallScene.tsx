import { Canvas } from '@react-three/fiber'
import { CameraRig } from './CameraRig'
import { PitLaneEnvironment } from './PitLaneEnvironment'
import { PitWallConsole } from './PitWallConsole'
import { RaceTraffic } from './RaceCars'
import { PitCrew } from './PitCrew'
import { AmbientParticles, RainField } from './Atmospherics'

function SceneContents() {
  return (
    <>
      <PitLaneEnvironment />
      <RaceTraffic />
      <PitCrew />
      <PitWallConsole />
      <AmbientParticles />
      <RainField />
      <CameraRig />
    </>
  )
}

export function PitWallScene({ onReady }: { onReady: () => void }) {
  return (
    <Canvas
      className="sim-canvas"
      shadows="percentage"
      dpr={[1, 1.65]}
      camera={{ position: [0, 3.42, 11.7], fov: 49, near: 0.08, far: 180 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = 'srgb'
        gl.toneMappingExposure = 0.92
        onReady()
      }}
    >
      <SceneContents />
    </Canvas>
  )
}
