import { Canvas, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Component, type ErrorInfo, type PropsWithChildren, useEffect, useState } from 'react'
import { ACESFilmicToneMapping, Color, SRGBColorSpace } from 'three'
import { useSimulation, useSimulationActions } from '../simulation/SimulationContext'
import { CameraRig } from './CameraRig'
import { ConstructionActors } from './ConstructionActors'
import { SpaceEnvironment } from './Environment'
import { OperationalOverlays } from './OperationalOverlays'
import { OrbitalShipyard } from './Shipyard'

function supportsWebGL2() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function getLowQualityPreference() {
  const requested = new URLSearchParams(window.location.search).get('quality')
  if (requested === 'high') return false
  if (requested === 'low') return true

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const compactViewport = window.innerWidth <= 760 || Math.min(window.innerWidth, window.innerHeight) <= 500
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return reducedMotion || compactViewport || (typeof deviceMemory === 'number' && deviceMemory <= 4)
}

function useLowQualityPreference() {
  const [lowQuality, setLowQuality] = useState(getLowQualityPreference)

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('quality')
    if (requested === 'high' || requested === 'low') return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timeout = 0
    const update = () => {
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => setLowQuality(getLowQualityPreference()), 120)
    }
    window.addEventListener('resize', update)
    media.addEventListener('change', update)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('resize', update)
      media.removeEventListener('change', update)
    }
  }, [])

  return lowQuality
}

export function SceneRoot() {
  const { selectObject } = useSimulationActions()
  const [webGLAvailable, setWebGLAvailable] = useState(supportsWebGL2)
  const lowQuality = useLowQualityPreference()

  if (!webGLAvailable) {
    return <SceneUnavailable onRetry={() => setWebGLAvailable(supportsWebGL2())} />
  }

  return (
    <SceneErrorBoundary onRetry={() => setWebGLAvailable(supportsWebGL2())}>
      <Canvas
        key={lowQuality ? 'low-quality' : 'high-quality'}
        className="shipyard-canvas"
        aria-label="Interactive orbital shipyard simulation"
        role="application"
        shadows={!lowQuality}
        frameloop={lowQuality ? 'demand' : 'always'}
        dpr={lowQuality ? 0.7 : [0.85, 1.3]}
        camera={{ position: [44, 30, 52], fov: 47, near: 0.1, far: 420 }}
        gl={{
          antialias: !lowQuality,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: ACESFilmicToneMapping,
          outputColorSpace: SRGBColorSpace,
        }}
        onPointerMissed={() => selectObject(null)}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(new Color('#020407'), 1)
          scene.background = new Color('#020407')
        }}
      >
        <ambientLight intensity={0.32} />
        <hemisphereLight args={['#a8d8ef', '#130d09', 0.42]} />
        <directionalLight
          position={[-55, 72, 48]}
          intensity={3.05}
          color="#fff3dd"
          castShadow={!lowQuality}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={170}
          shadow-camera-left={-52}
          shadow-camera-right={52}
          shadow-camera-top={52}
          shadow-camera-bottom={-52}
          shadow-bias={-0.00025}
        />
        <directionalLight position={[48, -15, -58]} intensity={0.58} color="#4c9fd8" />
        <pointLight position={[-18, 18, 16]} intensity={24} distance={65} color="#f2a24f" decay={2} />
        {lowQuality && <DemandFrameInvalidator />}
        <SpaceEnvironment lowQuality={lowQuality} />
        <OrbitalShipyard lowQuality={lowQuality} />
        <ConstructionActors lowQuality={lowQuality} />
        <OperationalOverlays lowQuality={lowQuality} />
        <CameraRig />
        {!lowQuality && (
          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.32} intensity={0.56} mipmapBlur />
            <Vignette eskil={false} offset={0.2} darkness={0.56} />
          </EffectComposer>
        )}
      </Canvas>
    </SceneErrorBoundary>
  )
}

function DemandFrameInvalidator() {
  const { invalidate } = useThree()
  const { state } = useSimulation()

  useEffect(() => {
    invalidate()
  }, [invalidate, state.cameraMode, state.orbitalTime, state.overlays, state.selected])

  return null
}

interface SceneErrorBoundaryProps extends PropsWithChildren {
  onRetry: () => void
}

interface SceneErrorBoundaryState {
  failed: boolean
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // A recoverable fallback is rendered instead of leaving a blank canvas.
  }

  render() {
    if (this.state.failed) {
      return (
        <SceneUnavailable
          onRetry={() => {
            this.setState({ failed: false })
            this.props.onRetry()
          }}
        />
      )
    }
    return this.props.children
  }
}

function SceneUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="scene-unavailable" role="alert">
      <div className="scene-unavailable-orbit" aria-hidden="true"><i /><i /><i /></div>
      <span>3D RENDERER OFFLINE</span>
      <strong>WebGL 2 acceleration is unavailable</strong>
      <p>Enable browser hardware acceleration, then retry the orbital volume.</p>
      <button type="button" onClick={onRetry}>Retry renderer</button>
    </section>
  )
}
