import { useFrame, useThree } from '@react-three/fiber'
import { lazy, useCallback, useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CameraMode, CitySelection, OverlayState, SimulationSpeed } from '../types'
import { Bayou } from './Bayou'
import { Buildings } from './Buildings'
import { CameraRig } from './CameraRig'
import { DistrictFeatures } from './DistrictFeatures'
import { Environment } from './Environment'
import { GroundNetwork } from './GroundNetwork'
import { Landmarks } from './Landmarks'
import { Overlays } from './Overlays'
import { Pedestrians } from './Pedestrians'
import { Traffic } from './Traffic'
import { Transit } from './Transit'
import { UrbanDetails } from './UrbanDetails'
import { useCityMaterials } from './useCityMaterials'

const PostEffects = lazy(() => import('./PostEffects'))

interface CitySceneProps {
  timeOfDay: number
  paused: boolean
  simulationSpeed: SimulationSpeed
  simulationResetKey: number
  cameraMode: CameraMode
  overlays: OverlayState
  selectedId: string | null
  onSelect: (selection: CitySelection) => void
  trainRef: MutableRefObject<THREE.Group | null>
  streetKeysRef: MutableRefObject<Set<string>>
  reducedQuality?: boolean
  reducedMotion?: boolean
  onReady: () => void
}

function ReducedFrameDriver({ enabled, reducedMotion }: { enabled: boolean; reducedMotion: boolean }) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    if (!enabled) return undefined
    let active = true
    let timer = 0
    const interval = reducedMotion ? 320 : 180

    const tick = () => {
      if (!active) return
      invalidate()
      timer = window.setTimeout(tick, interval)
    }

    tick()
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [enabled, invalidate, reducedMotion])

  return null
}

function SimulationClock({
  paused,
  speed,
  resetKey,
  simulationTime,
}: {
  paused: boolean
  speed: SimulationSpeed
  resetKey: number
  simulationTime: MutableRefObject<number>
}) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    simulationTime.current = 0
    invalidate()
  }, [invalidate, resetKey, simulationTime])

  useFrame((_, delta) => {
    if (!paused) simulationTime.current += Math.min(delta, 0.25) * speed
  })
  return null
}

function FirstFrameReady({ onReady }: { onReady: () => void }) {
  const reported = useRef(false)
  const report = useCallback(() => {
    if (reported.current) return
    reported.current = true
    window.requestAnimationFrame(onReady)
  }, [onReady])

  useEffect(() => {
    const frame = window.requestAnimationFrame(report)
    return () => window.cancelAnimationFrame(frame)
  }, [report])

  useFrame(report)
  return null
}

export function CityScene({
  timeOfDay,
  paused,
  simulationSpeed,
  simulationResetKey,
  cameraMode,
  overlays,
  selectedId,
  onSelect,
  trainRef,
  streetKeysRef,
  reducedQuality = false,
  reducedMotion = false,
  onReady,
}: CitySceneProps) {
  const simulationTime = useRef(0)
  const materials = useCityMaterials(timeOfDay, reducedQuality)

  return (
    <>
      <ReducedFrameDriver enabled={reducedQuality} reducedMotion={reducedMotion} />
      <SimulationClock
        paused={paused}
        speed={simulationSpeed}
        resetKey={simulationResetKey}
        simulationTime={simulationTime}
      />
      <FirstFrameReady onReady={onReady} />
      <Environment timeOfDay={timeOfDay} allowShadows={!reducedQuality} />
      <CameraRig
        mode={cameraMode}
        trainRef={trainRef}
        streetKeysRef={streetKeysRef}
        reducedMotion={reducedMotion}
      />

      <GroundNetwork materials={materials} />
      <DistrictFeatures materials={materials} selectedId={selectedId} onSelect={onSelect} />
      <Bayou materials={materials} simulationTime={simulationTime} />
      <Buildings materials={materials} selectedId={selectedId} onSelect={onSelect} reducedQuality={reducedQuality} />
      <Landmarks
        materials={materials}
        labels={overlays.labels}
        selectedId={selectedId}
        onSelect={onSelect}
      />
      <Transit materials={materials} simulationTime={simulationTime} trainRef={trainRef} />
      <Traffic
        materials={materials}
        simulationTime={simulationTime}
        timeOfDay={timeOfDay}
        reducedQuality={reducedQuality}
      />
      <Pedestrians simulationTime={simulationTime} timeOfDay={timeOfDay} reducedQuality={reducedQuality} />
      {!reducedQuality && <UrbanDetails materials={materials} timeOfDay={timeOfDay} simulationTime={simulationTime} />}
      <Overlays overlays={overlays} simulationTime={simulationTime} timeOfDay={timeOfDay} />

      {!reducedQuality && <PostEffects />}
    </>
  )
}
