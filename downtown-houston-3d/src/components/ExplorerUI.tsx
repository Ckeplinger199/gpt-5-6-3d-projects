
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Camera,
  Clock3,
  Info,
  Layers3,
  MousePointer2,
  Navigation,
  Orbit,
  Pause,
  Play,
  SunMoon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CameraMode, CitySelection, OverlayState, SimulationSpeed } from '../types'
import { formatHour } from '../utils/time'
import { cameraModes, compactControlsQuery, modeHints } from './explorer/ExplorerUIConfig'
import { StreetControlButton } from './explorer/ExplorerUIControls'
import { SceneControlsPanel, SelectionDetails } from './explorer/ExplorerUIPanels'

interface ExplorerUIProps {
  cameraMode: CameraMode
  onCameraModeChange: (mode: CameraMode) => void
  timeOfDay: number
  onTimeOfDayChange: (value: number) => void
  paused: boolean
  onPausedChange: (paused: boolean) => void
  simulationSpeed: SimulationSpeed
  onSimulationSpeedChange: (speed: SimulationSpeed) => void
  onResetSimulation: () => void
  cycleEnabled: boolean
  onCycleEnabledChange: (enabled: boolean) => void
  overlays: OverlayState
  onOverlayChange: (key: keyof OverlayState) => void
  selected: CitySelection | null
  onCloseSelection: () => void
  onStreetKeyChange: (code: string, active: boolean) => void
}

export function ExplorerUI({
  cameraMode,
  onCameraModeChange,
  timeOfDay,
  onTimeOfDayChange,
  paused,
  onPausedChange,
  simulationSpeed,
  onSimulationSpeedChange,
  onResetSimulation,
  cycleEnabled,
  onCycleEnabledChange,
  overlays,
  onOverlayChange,
  selected,
  onCloseSelection,
  onStreetKeyChange,
}: ExplorerUIProps) {
  const [compactControls, setCompactControls] = useState(() => window.matchMedia(compactControlsQuery).matches)
  const [controlsOpen, setControlsOpen] = useState(() => !window.matchMedia(compactControlsQuery).matches)
  const manuallyToggledControls = useRef(false)
  const detailsRef = useRef<HTMLElement>(null)
  const panelOpen = controlsOpen

  useEffect(() => {
    const media = window.matchMedia(compactControlsQuery)
    const handleChange = (event: MediaQueryListEvent) => {
      setCompactControls(event.matches)
      if (!manuallyToggledControls.current) setControlsOpen(!event.matches)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (selected) {
      if (compactControls) setControlsOpen(false)
      window.requestAnimationFrame(() => detailsRef.current?.focus())
    }
  }, [compactControls, selected])

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (selected) onCloseSelection()
      else if (controlsOpen) setControlsOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [controlsOpen, onCloseSelection, selected])

  useEffect(
    () => () => {
      ;['KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach((code) => onStreetKeyChange(code, false))
    },
    [cameraMode, onStreetKeyChange],
  )

  const toggleControls = () => {
    manuallyToggledControls.current = true
    setControlsOpen((current) => !current)
  }

  return (
    <div className={`explorer-ui ${selected ? 'has-selection' : ''} ${panelOpen ? 'controls-open' : ''}`}>
      <header className="topbar glass-panel">
        <div className="brand-block">
          <span className="brand-mark" aria-hidden="true">
            <Building2 size={19} />
          </span>
          <div className="brand-copy">
            <h1>
              <span className="title-long">Downtown Houston 3D City Explorer</span>
              <span className="title-short">Houston 3D</span>
            </h1>
            <p>
              <span className={`live-dot ${paused ? 'is-paused' : ''}`} />
              {paused ? 'Simulation paused' : `Live city · ${simulationSpeed}×`}
            </p>
          </div>
        </div>

        <div className="topbar-controls">
          <button
            className={`icon-action mobile-overlay-action ${panelOpen ? 'is-active' : ''}`}
            type="button"
            onClick={toggleControls}
            aria-label={panelOpen ? 'Close scene controls' : 'Open scene controls'}
            aria-controls="scene-controls-panel"
            aria-expanded={panelOpen}
            data-testid="controls-toggle"
          >
            <Layers3 size={17} aria-hidden="true" />
          </button>

          <label className="select-control">
            <Camera size={15} aria-hidden="true" />
            <span className="sr-only">Camera mode</span>
            <select
              value={cameraMode}
              onChange={(event) => onCameraModeChange(event.target.value as CameraMode)}
              aria-label="Camera mode"
              data-testid="camera-mode"
            >
              {cameraModes.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </select>
          </label>

          <div className="time-chip" title="Scene time">
            <Clock3 size={15} aria-hidden="true" />
            <span>{formatHour(timeOfDay)}</span>
          </div>

          <button
            className={`icon-action ${paused ? 'is-active' : ''}`}
            type="button"
            onClick={() => onPausedChange(!paused)}
            aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
            title={paused ? 'Resume simulation' : 'Pause simulation'}
            data-testid="simulation-playback"
          >
            {paused ? <Play size={17} fill="currentColor" aria-hidden="true" /> : <Pause size={17} fill="currentColor" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {panelOpen && (
        <SceneControlsPanel
          paused={paused}
          overlays={overlays}
          onOverlayChange={onOverlayChange}
          cycleEnabled={cycleEnabled}
          onCycleEnabledChange={onCycleEnabledChange}
          simulationSpeed={simulationSpeed}
          onSimulationSpeedChange={onSimulationSpeedChange}
          onResetSimulation={onResetSimulation}
          onClose={toggleControls}
        />
      )}

      {selected && <SelectionDetails selected={selected} onCloseSelection={onCloseSelection} detailsRef={detailsRef} />}

      <div className="time-controller glass-panel">
        <div className="time-controller__top">
          <span>
            <SunMoon size={15} aria-hidden="true" />
            Time of day
          </span>
          <strong>{formatHour(timeOfDay)}</strong>
        </div>
        <input
          type="range"
          min="0"
          max="24"
          step="0.05"
          value={timeOfDay}
          onChange={(event) => onTimeOfDayChange(Number(event.target.value))}
          aria-label="Time of day"
          aria-valuetext={formatHour(timeOfDay)}
          data-testid="time-slider"
        />
        <div className="time-scale" aria-hidden="true">
          <span>12 AM</span>
          <span>6 AM</span>
          <span>NOON</span>
          <span>6 PM</span>
          <span>12 AM</span>
        </div>
      </div>

      {cameraMode === 'street' && !selected && (!compactControls || !panelOpen) && (
        <div className="street-controls glass-panel" aria-label="Street walk controls">
          <StreetControlButton code="KeyW" label="Walk forward" icon={ArrowUp} onStreetKeyChange={onStreetKeyChange} />
          <StreetControlButton code="KeyA" label="Walk left" icon={ArrowLeft} onStreetKeyChange={onStreetKeyChange} />
          <StreetControlButton code="KeyS" label="Walk backward" icon={ArrowDown} onStreetKeyChange={onStreetKeyChange} />
          <StreetControlButton code="KeyD" label="Walk right" icon={ArrowRight} onStreetKeyChange={onStreetKeyChange} />
        </div>
      )}

      <div className="camera-hint glass-panel">
        <span className="camera-hint__icon" aria-hidden="true">
          {cameraMode === 'street' ? (
            <Navigation size={15} />
          ) : cameraMode === 'skyline' ? (
            <MousePointer2 size={15} />
          ) : (
            <Orbit size={15} />
          )}
        </span>
        <span>{modeHints[cameraMode]}</span>
      </div>

      <div className="inspection-hint glass-panel">
        <Info size={14} aria-hidden="true" />
        Click a landmark, building or district to inspect it
      </div>
    </div>
  )
}
