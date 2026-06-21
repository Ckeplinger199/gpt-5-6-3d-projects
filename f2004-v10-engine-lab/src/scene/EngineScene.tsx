import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { v10Audio } from '../engine/audio'
import type { CameraView } from '../engine/types'
import { EngineAssembly } from './EngineAssembly'

const CAMERA_PRESETS: Record<CameraView, { position: THREE.Vector3; target: THREE.Vector3; fov: number }> = {
  full: { position: new THREE.Vector3(9.2, 6.1, 10.5), target: new THREE.Vector3(0, 0.8, 0.45), fov: 38 },
  intake: { position: new THREE.Vector3(0.2, 10.8, 1.1), target: new THREE.Vector3(0, 1.8, 0), fov: 34 },
  crankshaft: { position: new THREE.Vector3(7.2, 1.75, 3.6), target: new THREE.Vector3(0, 0.05, 0), fov: 32 },
  valvetrain: { position: new THREE.Vector3(-5.4, 4.25, -0.55), target: new THREE.Vector3(-1.05, 1.85, -0.35), fov: 30 },
  exhaust: { position: new THREE.Vector3(8.0, 3.7, 5.2), target: new THREE.Vector3(1.55, 0.9, 0.8), fov: 35 },
  dyno: { position: new THREE.Vector3(12.8, 7.8, 15.3), target: new THREE.Vector3(0, 0.35, 0.8), fov: 42 },
  exploded: { position: new THREE.Vector3(12.5, 7.6, 12.5), target: new THREE.Vector3(0, 0.8, 0.2), fov: 40 },
}

export function EngineScene() {
  const compact = useCompactViewport()
  const captureMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('capture')

  return (
    <div className="scene-shell" data-testid="engine-scene">
      <Canvas
        shadows={compact ? false : 'percentage'}
        dpr={compact ? [0.75, 1] : [1, 1.35]}
        aria-label="Interactive 3D cutaway of a running Formula 1 V10 engine"
        camera={{ position: CAMERA_PRESETS.full.position.toArray(), fov: CAMERA_PRESETS.full.fov, near: 0.1, far: 80 }}
        gl={{ antialias: !compact, alpha: false, stencil: false, preserveDrawingBuffer: captureMode, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.12
          gl.shadowMap.type = THREE.PCFShadowMap
        }}
      >
        <Suspense fallback={null}>
          <SceneContent compact={compact} captureMode={captureMode} />
        </Suspense>
      </Canvas>
      <div className="scene-vignette" />
      <div className="scene-scanlines" />
    </div>
  )
}

function SceneContent({ compact, captureMode }: { compact: boolean; captureMode: boolean }) {
  return (
    <>
      <color attach="background" args={['#06090c']} />
      <fog attach="fog" args={['#06090c', 14, 34]} />
      <ambientLight intensity={0.44} />
      <hemisphereLight args={['#bedbff', '#17120f', 0.72]} />
      <spotLight
        position={[7, 10, 5]}
        angle={0.42}
        penumbra={0.75}
        intensity={150}
        color="#d7e8ff"
        castShadow={!compact}
        shadow-mapSize-width={compact ? 512 : 1024}
        shadow-mapSize-height={compact ? 512 : 1024}
        shadow-bias={-0.00015}
      />
      <spotLight position={[-8, 5, 1]} angle={0.55} penumbra={0.8} intensity={95} color="#ff334a" />
      <pointLight position={[3, 2, -4]} intensity={45} color="#60d9ff" distance={14} />
      <pointLight position={[-3, 1, 4]} intensity={30} color="#ff843e" distance={11} />
      <SceneTicker />
      <CameraRig />
      <CaptureBridge enabled={captureMode} />
      <EngineAssembly />
      <DynoCellEnvironment />
      {!compact && <ContactShadows position={[0, -1.05, 0]} opacity={0.46} scale={18} blur={2.4} far={8} frames={1} resolution={512} />}
    </>
  )
}

function useCompactViewport(): boolean {
  const query = '(max-width: 1100px), (max-height: 620px)'
  const [compact, setCompact] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return compact
}

function CaptureBridge({ enabled }: { enabled: boolean }) {
  const { gl, scene, camera } = useThree()

  useEffect(() => {
    if (!enabled) return
    const targetWindow = window as Window & { capture_engine_frame?: () => string }
    targetWindow.capture_engine_frame = () => {
      gl.render(scene, camera)
      return gl.domElement.toDataURL('image/png')
    }
    return () => {
      delete targetWindow.capture_engine_frame
    }
  }, [camera, enabled, gl, scene])

  return null
}

function SceneTicker() {
  useFrame((_state, delta) => {
    engineSimulation.tick(delta)
    v10Audio.update(engineSimulation.getLiveState())
  }, -100)
  return null
}

function CameraRig() {
  const snapshot = useEngineSnapshot()
  const { camera, size } = useThree()
  const controlsRef = useRef<{ target: THREE.Vector3; update: () => void } | null>(null)
  const transitionRef = useRef(1)
  const desiredPosition = useRef(new THREE.Vector3())
  const desiredTarget = useRef(new THREE.Vector3())
  const reducedMotion = useRef(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      reducedMotion.current = media.matches
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    transitionRef.current = 1
  }, [snapshot.selectedCamera, size.width, size.height])

  useFrame(() => {
    if (transitionRef.current < 0.002 || !controlsRef.current) return
    const preset = CAMERA_PRESETS[snapshot.selectedCamera]
    const aspect = size.width / Math.max(1, size.height)
    const compact = size.width <= 1100 || size.height <= 620
    const responsiveFov = preset.fov + (compact ? aspect < 0.65 ? 12 : aspect < 1 ? 8 : 3 : 0)

    // Keep approximately the same horizontal subject framing as the 16:10 desktop view.
    // Vertical-FOV-only scaling makes the engine crop badly on portrait screens.
    const referenceAspect = 16 / 10
    const referenceHorizontalSpan = Math.tan(THREE.MathUtils.degToRad(preset.fov / 2)) * referenceAspect
    const currentHorizontalSpan = Math.tan(THREE.MathUtils.degToRad(responsiveFov / 2)) * aspect
    const horizontalFitScale = clampNumber(referenceHorizontalSpan / Math.max(currentHorizontalSpan, 0.001), 1, 2.45)
    const shortViewportScale = compact && size.height < 620 ? 1.08 : 1
    const distanceScale = compact ? horizontalFitScale * shortViewportScale : 1

    desiredTarget.current.copy(preset.target)
    desiredPosition.current
      .copy(preset.position)
      .sub(preset.target)
      .multiplyScalar(distanceScale)
      .add(preset.target)
    const alpha = reducedMotion.current ? 1 : 0.075
    camera.position.lerp(desiredPosition.current, alpha)
    controlsRef.current.target.lerp(desiredTarget.current, alpha)
    if ('fov' in camera) {
      const perspective = camera as THREE.PerspectiveCamera
      perspective.fov += (responsiveFov - perspective.fov) * alpha
      perspective.updateProjectionMatrix()
    }
    controlsRef.current.update()
    const positionError = camera.position.distanceTo(desiredPosition.current)
    const targetError = controlsRef.current.target.distanceTo(desiredTarget.current)
    transitionRef.current = Math.max(positionError, targetError)
  })

  return (
    <OrbitControls
      ref={controlsRef as never}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={3.6}
      maxDistance={28}
      maxPolarAngle={Math.PI * 0.89}
      minPolarAngle={0.08}
      onStart={() => {
        transitionRef.current = 0
      }}
    />
  )
}

function clampNumber(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

function DynoCellEnvironment() {
  const floorMaterial = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    if (floorMaterial.current) {
      floorMaterial.current.emissiveIntensity = state.selectedCamera === 'dyno' ? 0.16 : 0.04
    }
  })

  return (
    <group>
      <mesh position={[0, -1.18, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial ref={floorMaterial} color="#10161b" roughness={0.66} metalness={0.34} emissive="#102733" emissiveIntensity={0.04} />
      </mesh>
      <gridHelper args={[32, 32, '#33434e', '#1a252c']} position={[0, -1.17, 1]} />
      <mesh position={[0, 5.8, -8.5]} receiveShadow>
        <planeGeometry args={[28, 14]} />
        <meshStandardMaterial color="#0c1115" roughness={0.58} metalness={0.22} />
      </mesh>
      {[-7, 7].map((x) => (
        <group key={x} position={[x, 3.6, -7.9]}>
          <mesh>
            <boxGeometry args={[0.22, 6.4, 0.22]} />
            <meshStandardMaterial color="#202a30" metalness={0.5} roughness={0.4} />
          </mesh>
          {Array.from({ length: 5 }, (_, index) => (
            <mesh key={index} position={[0, -2.4 + index * 1.2, 0.14]}>
              <boxGeometry args={[0.75, 0.055, 0.08]} />
              <meshStandardMaterial color="#7b1b24" emissive="#5e1118" emissiveIntensity={0.35} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
