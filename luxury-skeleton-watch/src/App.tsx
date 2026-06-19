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
  mechanicsSpeed: 1,
  timeOffsetMinutes: 0,
  powerReserve: 78,
  crownMode: 'wind',
  chronographRunning: false,
  chronographResetKey: 0,
  cameraResetKey: 0,
  windPulse: 0,
}

const inspectionTargets: HoverInfo[] = [
  {
    id: 'keyless-works',
    label: 'Crown keyless works',
    detail: 'Stem, sliding pinion, castle wheel, yoke, and setting lever switch between winding and hand-setting.',
    x: 0,
    y: 0,
  },
  {
    id: 'barrel-assembly',
    label: 'Open mainspring barrel',
    detail: 'Ratchet teeth, click spring, coiled mainspring, and arbor jewel show where stored torque enters the train.',
    x: 0,
    y: 0,
  },
  {
    id: 'chronograph-works',
    label: 'Column wheel chronograph works',
    detail: 'Column wheel, coupling clutch, brake lever, and drive wheel show how the pusher engages the register.',
    x: 0,
    y: 0,
  },
  {
    id: 'tourbillon',
    label: 'Flying tourbillon cage',
    detail: 'Balance, hairspring, pallet fork, escape wheel, banking pins, and cage bridge regulate the watch at 6 o’clock.',
    x: 0,
    y: 0,
  },
]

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

  const wind = useCallback(() => {
    setSettings((current) => ({
      ...current,
      powerReserve: current.crownMode === 'wind' ? Math.min(100, current.powerReserve + 9) : current.powerReserve,
      timeOffsetMinutes: current.timeOffsetMinutes >= 720 ? -720 : current.timeOffsetMinutes + 15,
      windPulse: current.windPulse + 1,
    }))
  }, [])

  const inspectPart = useCallback((id: string) => {
    const target = inspectionTargets.find((item) => item.id === id)
    if (!target) {
      setHoverInfo(null)
      return
    }
    setHoverInfo({
      ...target,
      x: window.innerWidth > 760 ? window.innerWidth * 0.44 : window.innerWidth * 0.5,
      y: window.innerHeight > 760 ? window.innerHeight * 0.34 : window.innerHeight * 0.28,
    })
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
            onWind={wind}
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
        onWind={wind}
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
