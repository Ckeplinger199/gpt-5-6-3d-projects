import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CitySceneError } from './components/CitySceneError'
import { ExplorerUI } from './components/ExplorerUI'
import { SceneErrorBoundary } from './components/SceneErrorBoundary'
import type { CameraMode, CitySelection, OverlayState, SimulationSpeed } from './types'
import { detectRenderQuality, hasWebGL2Support, prefersReducedMotion } from './utils/performance'

const CityViewport = lazy(() => import('./components/CityViewport'))

const initialOverlays: OverlayState = {
  traffic: false,
  transit: false,
  pedestrians: false,
  labels: false,
  districts: false,
}

export default function App() {
  const reducedQuality = useMemo(() => detectRenderQuality() === 'reduced', [])
  const reducedMotion = useMemo(prefersReducedMotion, [])
  const webglAvailable = useMemo(hasWebGL2Support, [])
  const [timeOfDay, setTimeOfDay] = useState(18.15)
  const [paused, setPaused] = useState(reducedMotion)
  const [simulationSpeed, setSimulationSpeed] = useState<SimulationSpeed>(1)
  const [simulationResetKey, setSimulationResetKey] = useState(0)
  const [cycleEnabled, setCycleEnabled] = useState(false)
  const [cameraMode, setCameraMode] = useState<CameraMode>('skyline')
  const [overlays, setOverlays] = useState<OverlayState>(initialOverlays)
  const [selected, setSelected] = useState<CitySelection | null>(null)
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneError, setSceneError] = useState<string | null>(null)
  const streetKeysRef = useRef(new Set<string>())

  useEffect(() => {
    if (!cycleEnabled || paused) return undefined
    const interval = window.setInterval(() => {
      setTimeOfDay((current) => (current + 0.02 * simulationSpeed) % 24)
    }, 100)
    return () => window.clearInterval(interval)
  }, [cycleEnabled, paused, simulationSpeed])

  useEffect(() => {
    streetKeysRef.current.clear()
  }, [cameraMode])

  const changeCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode)
    setSelected(null)
    if (mode === 'night') setTimeOfDay(21.2)
  }, [])

  const changeTime = useCallback((value: number) => {
    setCycleEnabled(false)
    setTimeOfDay(value)
  }, [])

  const toggleOverlay = useCallback((key: keyof OverlayState) => {
    setOverlays((current) => ({ ...current, [key]: !current[key] }))
  }, [])

  const resetSimulation = useCallback(() => {
    setSimulationResetKey((current) => current + 1)
    setPaused(false)
  }, [])

  const setStreetKey = useCallback((code: string, active: boolean) => {
    if (active) streetKeysRef.current.add(code)
    else streetKeysRef.current.delete(code)
  }, [])

  const handleSceneError = useCallback((message: string) => {
    setSceneError(message)
    setSceneReady(true)
  }, [])

  return (
    <main className="app-shell" data-quality={reducedQuality ? 'reduced' : 'full'}>
      {webglAvailable ? (
        <SceneErrorBoundary
          onError={handleSceneError}
          fallback={<CitySceneError reducedQuality={reducedQuality} />}
        >
          <Suspense fallback={null}>
            <CityViewport
              timeOfDay={timeOfDay}
              paused={paused}
              simulationSpeed={simulationSpeed}
              simulationResetKey={simulationResetKey}
              cameraMode={cameraMode}
              overlays={overlays}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              onClearSelection={() => setSelected(null)}
              onReady={() => setSceneReady(true)}
              streetKeysRef={streetKeysRef}
              reducedQuality={reducedQuality}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        <CitySceneError reducedQuality={reducedQuality} webglUnavailable />
      )}

      {webglAvailable && !sceneError && <ExplorerUI
        cameraMode={cameraMode}
        onCameraModeChange={changeCameraMode}
        timeOfDay={timeOfDay}
        onTimeOfDayChange={changeTime}
        paused={paused}
        onPausedChange={setPaused}
        simulationSpeed={simulationSpeed}
        onSimulationSpeedChange={setSimulationSpeed}
        onResetSimulation={resetSimulation}
        cycleEnabled={cycleEnabled}
        onCycleEnabledChange={setCycleEnabled}
        overlays={overlays}
        onOverlayChange={toggleOverlay}
        selected={selected}
        onCloseSelection={() => setSelected(null)}
        onStreetKeyChange={setStreetKey}
      />}

      <div
        className={`loading-screen ${sceneReady || sceneError || !webglAvailable ? 'is-hidden' : ''}`}
        aria-hidden={sceneReady || Boolean(sceneError) || !webglAvailable}
        role="status"
        aria-live="polite"
      >
        <div className="loading-mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <p>Building downtown Houston…</p>
      </div>
      <div className="screen-vignette" aria-hidden="true" />
    </main>
  )
}
