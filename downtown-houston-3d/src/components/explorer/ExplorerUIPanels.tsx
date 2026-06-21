
import { Building2, Gauge, Layers3, Map, RotateCcw, SunMoon, TrainFront, X } from 'lucide-react'
import type { RefObject } from 'react'
import type { CitySelection, OverlayState, SimulationSpeed } from '../../types'
import { overlayItems, simulationSpeeds } from './ExplorerUIConfig'
import { ToggleRow } from './ExplorerUIControls'

interface SceneControlsPanelProps {
  paused: boolean
  overlays: OverlayState
  onOverlayChange: (key: keyof OverlayState) => void
  cycleEnabled: boolean
  onCycleEnabledChange: (enabled: boolean) => void
  simulationSpeed: SimulationSpeed
  onSimulationSpeedChange: (speed: SimulationSpeed) => void
  onResetSimulation: () => void
  onClose: () => void
}

export function SceneControlsPanel({
  paused,
  overlays,
  onOverlayChange,
  cycleEnabled,
  onCycleEnabledChange,
  simulationSpeed,
  onSimulationSpeedChange,
  onResetSimulation,
  onClose,
}: SceneControlsPanelProps) {
  return (
    <aside id="scene-controls-panel" className="overlay-panel glass-panel" aria-label="Scene controls">
      <div className="panel-heading">
        <span>
          <Layers3 size={15} aria-hidden="true" />
          Scene controls
        </span>
        <div className="panel-heading__actions">
          <small className={paused ? 'is-paused' : ''}>{paused ? 'PAUSED' : 'LIVE'}</small>
          <button type="button" className="panel-close" onClick={onClose} aria-label="Close scene controls">
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="panel-section-title">Overlays</p>
      <div className="toggle-list">
        {overlayItems.map((item) => (
          <ToggleRow
            key={item.key}
            active={overlays[item.key]}
            label={item.label}
            icon={item.icon}
            onClick={() => onOverlayChange(item.key)}
          />
        ))}
      </div>

      <div className="panel-divider" />
      <ToggleRow
        active={cycleEnabled}
        label="Day / night cycle"
        icon={SunMoon}
        onClick={() => onCycleEnabledChange(!cycleEnabled)}
      />

      <div className="panel-divider" />
      <div className="simulation-control">
        <div className="simulation-control__heading">
          <span>
            <Gauge size={15} aria-hidden="true" />
            Simulation speed
          </span>
          <strong>{simulationSpeed}×</strong>
        </div>
        <div className="speed-control" role="group" aria-label="Simulation speed">
          {simulationSpeeds.map((speed) => (
            <button
              key={speed}
              type="button"
              className={simulationSpeed === speed ? 'is-active' : ''}
              aria-pressed={simulationSpeed === speed}
              onClick={() => onSimulationSpeedChange(speed)}
              data-testid={`speed-${speed}`}
            >
              {speed}×
            </button>
          ))}
        </div>
        <button className="reset-simulation" type="button" onClick={onResetSimulation} data-testid="simulation-reset">
          <RotateCcw size={14} aria-hidden="true" />
          Reset motion
        </button>
      </div>
    </aside>
  )
}

export function SelectionDetails({
  selected,
  onCloseSelection,
  detailsRef,
}: {
  selected: CitySelection
  onCloseSelection: () => void
  detailsRef: RefObject<HTMLElement | null>
}) {
  return (
    <aside
      ref={detailsRef}
      className="details-panel glass-panel"
      tabIndex={-1}
      aria-live="polite"
      aria-labelledby="selection-title"
    >
      <div className="details-panel__header">
        <div className="details-icon" aria-hidden="true">
          {selected.type === 'district' ? (
            <Map size={18} />
          ) : selected.type === 'infrastructure' ? (
            <TrainFront size={18} />
          ) : (
            <Building2 size={18} />
          )}
        </div>
        <button type="button" className="close-button" onClick={onCloseSelection} aria-label="Close details">
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <p className="eyebrow">{selected.eyebrow}</p>
      <h2 id="selection-title">{selected.name}</h2>
      <p className="details-description">{selected.description}</p>
      <div className="facts-grid">
        {selected.facts.map((fact) => (
          <div key={`${selected.id}-${fact.label}`}>
            <span>{fact.label}</span>
            <strong>{fact.value}</strong>
          </div>
        ))}
      </div>
      <div className="tag-list">
        {selected.tags.map((tag) => (
          <span key={`${selected.id}-${tag}`}>{tag}</span>
        ))}
      </div>
    </aside>
  )
}
