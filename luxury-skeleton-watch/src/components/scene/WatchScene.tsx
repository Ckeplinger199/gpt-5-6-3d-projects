import { AdaptiveDpr } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, SMAA, Vignette } from '@react-three/postprocessing'
import { Suspense, useRef } from 'react'
import * as THREE from 'three'
import type { HoverInfo, WatchSettings } from '../../types'
import { Watch } from '../watch/Watch'
import { CameraRig } from './CameraRig'
import { StudioLighting } from './StudioLighting'

function SceneReady({ onReady }: { onReady: () => void }) {
  const fired = useRef(false)
  useFrame(() => {
    if (fired.current) return
    fired.current = true
    window.setTimeout(onReady, 120)
  })
  return null
}

interface WatchSceneProps {
  settings: WatchSettings
  activePart: string | null
  controlsOpen: boolean
  touchMode: boolean
  onPartHover: (info: HoverInfo | null) => void
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
  onReady: () => void
}

export function WatchScene({
  settings,
  activePart,
  controlsOpen,
  touchMode,
  onPartHover,
  onWind,
  onToggleChronograph,
  onResetChronograph,
  onReady,
}: WatchSceneProps) {
  return (
    <Canvas
      className="watch-canvas"
      shadows={{ enabled: true, type: THREE.PCFShadowMap }}
      dpr={[1, 1.7]}
      camera={{ position: [10.5, -9, 18.5], fov: 37, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.12
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.setClearColor('#07090c', 1)
        gl.transmissionResolutionScale = touchMode ? 0.68 : 0.85
        window.setTimeout(onReady, 180)
      }}
      onPointerMissed={() => onPartHover(null)}
    >
      <color attach="background" args={['#07090c']} />
      <fog attach="fog" args={['#07090c', 20, 42]} />
      <Suspense fallback={null}>
        <StudioLighting />
        <Watch
          settings={settings}
          activePart={activePart}
          onPartHover={onPartHover}
          onWind={onWind}
          onToggleChronograph={onToggleChronograph}
          onResetChronograph={onResetChronograph}
        />
        <CameraRig
          resetKey={settings.cameraResetKey}
          exploded={settings.exploded}
          controlsOpen={controlsOpen}
          touchMode={touchMode}
          onInteractionStart={() => onPartHover(null)}
        />
        <SceneReady onReady={onReady} />
        <AdaptiveDpr pixelated />
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={1.05} luminanceSmoothing={0.24} />
          <Vignette eskil={false} offset={0.18} darkness={0.72} />
          <SMAA />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}
