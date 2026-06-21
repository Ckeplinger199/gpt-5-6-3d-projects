import { Canvas } from '@react-three/fiber'
import { Suspense, useRef, type MutableRefObject } from 'react'
import type { Group } from 'three'
import type { CameraMode, CitySelection, OverlayState, SimulationSpeed } from '../types'
import { CityScene } from './CityScene'

interface CityViewportProps {
  timeOfDay: number
  paused: boolean
  simulationSpeed: SimulationSpeed
  simulationResetKey: number
  cameraMode: CameraMode
  overlays: OverlayState
  selectedId: string | null
  onSelect: (selection: CitySelection) => void
  onClearSelection: () => void
  onReady: () => void
  streetKeysRef: MutableRefObject<Set<string>>
  reducedQuality: boolean
  reducedMotion: boolean
}

export default function CityViewport({
  timeOfDay,
  paused,
  simulationSpeed,
  simulationResetKey,
  cameraMode,
  overlays,
  selectedId,
  onSelect,
  onClearSelection,
  onReady,
  streetKeysRef,
  reducedQuality,
  reducedMotion,
}: CityViewportProps) {
  const trainRef = useRef<Group | null>(null)

  return (
    <div
      className="scene-canvas"
      data-testid="city-canvas"
      data-quality={reducedQuality ? 'reduced' : 'full'}
      aria-label="Interactive three-dimensional model of downtown Houston"
      role="application"
    >
      <Canvas
        shadows={!reducedQuality}
        dpr={reducedQuality ? 0.5 : [1, 1.5]}
        frameloop={reducedQuality ? 'demand' : 'always'}
        camera={{ position: [515, 330, 510], fov: 48, near: 0.5, far: 1800 }}
        gl={{
          antialias: !reducedQuality,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
        }}
        performance={{ min: 0.5 }}
        onPointerMissed={onClearSelection}
      >
        <Suspense fallback={null}>
          <CityScene
            timeOfDay={timeOfDay}
            paused={paused}
            simulationSpeed={simulationSpeed}
            simulationResetKey={simulationResetKey}
            cameraMode={cameraMode}
            overlays={overlays}
            selectedId={selectedId}
            onSelect={onSelect}
            trainRef={trainRef}
            streetKeysRef={streetKeysRef}
            reducedQuality={reducedQuality}
            reducedMotion={reducedMotion}
            onReady={onReady}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
