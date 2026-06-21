import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, N8AO, SMAA } from '@react-three/postprocessing'
import { Suspense, useLayoutEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { Aircraft } from '../aircraft/Aircraft'
import { CameraController } from './CameraController'
import { ProceduralEnvironment } from './Environment'


function ViewportSynchronizer() {
  const { gl, setSize } = useThree()

  useLayoutEffect(() => {
    const canvas = gl.domElement
    const viewport = canvas.closest('.scene-viewport') as HTMLElement | null
    const host = viewport ?? canvas.parentElement
    if (!host) return
    let frame = 0
    let lastWidth = 0
    let lastHeight = 0

    const synchronize = () => {
      const rect = host.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      if (width === lastWidth && height === lastHeight) return
      lastWidth = width
      lastHeight = height
      setSize(width, height, rect.top, rect.left)
    }

    synchronize()
    frame = window.requestAnimationFrame(synchronize)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(synchronize)
    observer?.observe(host)
    window.addEventListener('resize', synchronize, { passive: true })
    window.visualViewport?.addEventListener('resize', synchronize, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', synchronize)
      window.visualViewport?.removeEventListener('resize', synchronize)
    }
  }, [gl, setSize])

  return null
}

function SceneContents({ premiumEffects }: { premiumEffects: boolean }) {
  return (
    <>
      <ViewportSynchronizer />
      <ProceduralEnvironment premium={premiumEffects} />
      <Aircraft />
      <CameraController />
      <AdaptiveDpr pixelated />
      {premiumEffects && (
        <EffectComposer multisampling={0}>
          <N8AO quality="performance" halfRes aoRadius={4.2} distanceFalloff={1.2} intensity={1.1} denoiseRadius={7} color="#071016" />
          <Bloom mipmapBlur intensity={0.16} luminanceThreshold={1.45} luminanceSmoothing={0.2} />
          <SMAA />
        </EffectComposer>
      )}
    </>
  )
}

function hasUsableWebGL() {
  if (typeof document === 'undefined') return true

  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function AircraftScene() {
  const webglAvailable = useMemo(hasUsableWebGL, [])
  const premiumEligible = useMemo(() => {
    const cores = typeof navigator === 'undefined' ? 8 : navigator.hardwareConcurrency || 4
    const touchTablet = typeof window !== 'undefined' && window.matchMedia('(max-width: 1180px), (pointer: coarse)').matches
    return cores >= 6 && !touchTablet
  }, [])
  const [premiumEffects, setPremiumEffects] = useState(premiumEligible)
  const selectPart = useAircraftStore((state) => state.selectPart)
  const hoverPart = useAircraftStore((state) => state.hoverPart)
  const dpr = useMemo<[number, number]>(() => premiumEffects ? [1, 1.8] : [0.75, 1.2], [premiumEffects])

  if (!webglAvailable) {
    return (
      <div className="webgl-fallback" role="alert">
        <span>WEBGL UNAVAILABLE</span>
        <h1>The 3D scene could not initialize.</h1>
        <p>Enable WebGL or open the visualizer in a browser with hardware-accelerated WebGL support.</p>
      </div>
    )
  }

  return (
    <Canvas
      className="aircraft-canvas"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      resize={{ scroll: false, debounce: 0 }}
      shadows={premiumEffects}
      dpr={dpr}
      camera={{ fov: 34, near: 0.08, far: 900, position: [56, 21, 58] }}
      gl={{ antialias: premiumEffects, alpha: false, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl, scene }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
        gl.shadowMap.enabled = premiumEffects
        gl.shadowMap.type = THREE.PCFShadowMap
        gl.localClippingEnabled = true
        scene.matrixWorldAutoUpdate = true
        gl.domElement.style.width = '100%'
        gl.domElement.style.height = '100%'
        gl.domElement.style.display = 'block'
      }}
      onPointerMissed={() => { selectPart(null); hoverPart(null) }}
      fallback={<div className="webgl-fallback">WebGL is unavailable in this browser.</div>}
    >
      <Suspense fallback={null}>
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setPremiumEffects(false)}
          onIncline={() => { if (premiumEligible) setPremiumEffects(true) }}
          onFallback={() => setPremiumEffects(false)}
        >
          <SceneContents premiumEffects={premiumEffects} />
        </PerformanceMonitor>
      </Suspense>
    </Canvas>
  )
}
