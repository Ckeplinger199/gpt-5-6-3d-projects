import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { ControlPanel } from './components/ui/ControlPanel'
import { HoverLabel } from './components/ui/HoverLabel'
import type { CaseFinish, CrownMode, HoverInfo, StrapColor, WatchSettings } from './types'

const WatchScene = lazy(() =>
  import('./components/scene/WatchScene').then((module) => ({ default: module.WatchScene })),
)

const initialSettings: WatchSettings = {
  exploded: false,
  paused: false,
  finish: 'steel',
  strapColor: 'obsidian',
  crownMode: 'wind',
  mechanicsSpeed: 1,
  timeOffsetMinutes: 0,
  powerReserve: 78,
  chronographRunning: false,
  chronographResetKey: 0,
  cameraResetKey: 0,
  windPulse: 0,
}

const inspectionDetails: Record<string, Pick<HoverInfo, 'label' | 'detail'>> = {
  tourbillon: {
    label: 'Flying tourbillon cage',
    detail: 'Rotating cage, oscillating balance, hairspring, pallet fork, and 15-tooth escape wheel',
  },
  'gear-train': {
    label: 'Going train',
    detail: 'Meshed barrel, center, third, fourth, and escape wheels show the visible power path',
  },
  rotor: {
    label: 'Peripheral winding rotor',
    detail: 'A weighted 240-degree rotor winds the mainspring beneath the skeletonized bridges',
  },
  'date-wheel': {
    label: '31-day date wheel',
    detail: 'A complete rotating calendar ring sits below the polished date aperture',
  },
  chronograph: {
    label: '30-second chronograph',
    detail: 'Column-wheel-style register controlled by the case pushers and front-panel controls',
  },
}

function hasCoarsePointer() {
  return window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
}

function shouldOpenControlsOnLoad() {
  return !hasCoarsePointer() && window.innerWidth > 760
}

function KnotIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round">
        {Array.from({ length: 6 }, (_, index) => (
          <path
            key={index}
            d="M32 10 C43 10 50 18 50 28 C50 34 47 39 42 43"
            transform={`rotate(${index * 60} 32 32)`}
          />
        ))}
      </g>
    </svg>
  )
}

export default function App() {
  const [settings, setSettings] = useState<WatchSettings>(initialSettings)
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null)
  const [sceneReady, setSceneReady] = useState(false)
  const [touchMode, setTouchMode] = useState(hasCoarsePointer)
  const [controlsOpen, setControlsOpen] = useState(shouldOpenControlsOnLoad)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSettings((current) => {
        if (current.paused || current.powerReserve <= 0) return current
        const load = current.chronographRunning ? 0.035 : 0.02
        return {
          ...current,
          powerReserve: Math.max(0, current.powerReserve - load * current.mechanicsSpeed),
        }
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: coarse)')
    const updateInputMode = () => setTouchMode(pointerQuery.matches || navigator.maxTouchPoints > 0)
    pointerQuery.addEventListener('change', updateInputMode)
    window.addEventListener('resize', updateInputMode)
    return () => {
      pointerQuery.removeEventListener('change', updateInputMode)
      window.removeEventListener('resize', updateInputMode)
      document.body.style.cursor = 'default'
    }
  }, [])

  const update = useCallback(<Key extends keyof WatchSettings,>(key: Key, value: WatchSettings[Key]) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }, [])

  const operateCrown = useCallback(() => {
    setSettings((current) => ({
      ...current,
      powerReserve: current.crownMode === 'wind' ? Math.min(100, current.powerReserve + 9) : current.powerReserve,
      timeOffsetMinutes:
        current.crownMode === 'set-time'
          ? current.timeOffsetMinutes >= 720
            ? -720
            : current.timeOffsetMinutes + 15
          : current.timeOffsetMinutes,
      windPulse: current.windPulse + 1,
    }))
  }, [])

  const toggleChronograph = useCallback(() => {
    setSettings((current) => ({ ...current, chronographRunning: !current.chronographRunning }))
  }, [])

  const resetChronograph = useCallback(() => {
    setSettings((current) => ({
      ...current,
      chronographRunning: false,
      chronographResetKey: current.chronographResetKey + 1,
    }))
  }, [])

  const inspectPart = useCallback((id: string) => {
    const target = inspectionDetails[id]
    if (!target) return
    setHoverInfo({
      id,
      ...target,
      x: window.innerWidth > 760 ? window.innerWidth * 0.52 : window.innerWidth * 0.5,
      y: window.innerWidth > 760 ? window.innerHeight * 0.48 : window.innerHeight * 0.38,
    })
  }, [])

  const interactionCopy = useMemo(
    () =>
      touchMode
        ? ['Drag to rotate', 'Pinch to zoom', 'Tap crown & pushers']
        : ['Drag to orbit', 'Scroll to zoom', 'Click crown & pushers'],
    [touchMode],
  )

  return (
    <main className="app-shell">
      <div className="scene-shell">
        <Suspense fallback={null}>
          <WatchScene
            settings={settings}
            activePart={hoverInfo?.id ?? null}
            controlsOpen={controlsOpen}
            touchMode={touchMode}
            onPartHover={setHoverInfo}
            onWind={operateCrown}
            onToggleChronograph={toggleChronograph}
            onResetChronograph={resetChronograph}
            onReady={() => setSceneReady(true)}
          />
        </Suspense>
      </div>

      <div className={`loading-screen ${sceneReady ? 'is-hidden' : ''}`} aria-hidden={sceneReady}>
        <div className="loading-mark" />
        <span>Assembling Asterion calibre H-01</span>
      </div>

      <div className="spec-plaque" aria-hidden="true">
        <span className="knot-badge"><KnotIcon /></span>
        <div>
          <strong>Asterion Calibre H-01</strong>
          <small>31 jewels · flying tourbillon</small>
        </div>
      </div>

      <ControlPanel
        open={controlsOpen}
        settings={settings}
        onOpenChange={setControlsOpen}
        onToggleExploded={() => update('exploded', !settings.exploded)}
        onTogglePaused={() => update('paused', !settings.paused)}
        onFinishChange={(finish: CaseFinish) => update('finish', finish)}
        onStrapChange={(strapColor: StrapColor) => update('strapColor', strapColor)}
        onCrownModeChange={(crownMode: CrownMode) => update('crownMode', crownMode)}
        onSpeedChange={(mechanicsSpeed) => update('mechanicsSpeed', mechanicsSpeed)}
        onTimeOffsetChange={(timeOffsetMinutes) => update('timeOffsetMinutes', timeOffsetMinutes)}
        onWind={operateCrown}
        onToggleChronograph={toggleChronograph}
        onResetChronograph={resetChronograph}
        onInspectPart={inspectPart}
        onResetCamera={() =>
          setSettings((current) => ({ ...current, cameraResetKey: current.cameraResetKey + 1 }))
        }
      />

      <HoverLabel info={hoverInfo} />

      <div className="interaction-hint" aria-hidden="true">
        <span>{interactionCopy[0]}</span>
        <i />
        <span>{interactionCopy[1]}</span>
        <i />
        <span>{interactionCopy[2]}</span>
      </div>
    </main>
  )
}
