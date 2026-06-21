import { Gauge, Pause, Play, Power, RefreshCcw, RotateCcw, Sparkles, X } from 'lucide-react'
import { MODE_CONFIG } from '../engine/constants'
import { v10Audio } from '../engine/audio'
import { useEngineSnapshot } from '../engine/hooks'
import { engineSimulation } from '../engine/simulation'
import type { EngineMode } from '../engine/types'

const MODES: EngineMode[] = ['idle', 'race', 'qualifying', 'dyno', 'diagnostic']
const SIMULATION_SPEEDS = [0.5, 1, 2]

interface ControlPanelProps {
  compact: boolean
  isOpen: boolean
  onClose: () => void
}

export function ControlPanel({ compact, isOpen, onClose }: ControlPanelProps) {
  const state = useEngineSnapshot()
  const config = MODE_CONFIG[state.mode]

  const start = () => {
    engineSimulation.requestStart()
    void v10Audio.ensureStarted()
  }

  const holdStarter = (held: boolean) => {
    engineSimulation.setStarterHeld(held)
    if (held) void v10Audio.ensureStarted()
  }

  return (
    <aside
      id="engine-control-panel"
      className={`left-panel glass-panel panel-scroll ${isOpen ? 'is-open' : ''}`}
      aria-hidden={compact && !isOpen}
      aria-label="Engine controls"
    >
      <PanelHeader eyebrow="Power unit control" title="Engine Control" onClose={onClose} />

      <div className="control-actions">
        <button type="button" className={`primary-control ${state.running || state.ignitionOn ? 'stop' : 'start'}`} onClick={start}>
          <Power size={18} />
          <span>{state.running || state.ignitionOn ? 'STOP ENGINE' : 'START ENGINE'}</span>
        </button>
        <button
          type="button"
          className={`starter-control ${state.starterActive ? 'is-held' : ''}`}
          aria-label="Hold external starter motor"
          aria-pressed={state.starterActive}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            void holdStarter(true)
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
            void holdStarter(false)
          }}
          onPointerCancel={() => void holdStarter(false)}
          onLostPointerCapture={() => void holdStarter(false)}
          onBlur={() => void holdStarter(false)}
          onKeyDown={(event) => {
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
              event.preventDefault()
              void holdStarter(true)
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault()
              void holdStarter(false)
            }
          }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <RotateCcw size={17} />
          HOLD STARTER
        </button>
      </div>

      <div className="system-line" aria-live="polite">
        <span>IGNITION</span>
        <strong className={state.ignitionOn ? 'value-good' : ''}>{state.ignitionOn ? 'ARMED' : 'OFF'}</strong>
        <span>STARTER</span>
        <strong className={state.starterActive ? 'value-warn' : ''}>{state.starterActive ? 'ENGAGED' : 'READY'}</strong>
      </div>

      <div className="simulation-controls" aria-label="Simulation playback">
        <button
          type="button"
          className={state.simulationPaused ? 'is-active' : ''}
          onClick={() => engineSimulation.toggleSimulationPaused()}
          aria-pressed={state.simulationPaused}
        >
          {state.simulationPaused ? <Play size={14} /> : <Pause size={14} />}
          {state.simulationPaused ? 'RESUME' : 'PAUSE'}
        </button>
        <div className="speed-control" aria-label="Simulation speed">
          {SIMULATION_SPEEDS.map((speed) => (
            <button
              key={speed}
              type="button"
              className={state.simulationSpeed === speed ? 'is-active' : ''}
              onClick={() => engineSimulation.setSimulationSpeed(speed)}
              aria-pressed={state.simulationSpeed === speed}
              aria-label={`Set simulation speed to ${speed} times`}
            >
              {speed}×
            </button>
          ))}
        </div>
        <button type="button" onClick={() => engineSimulation.resetSimulation()} title="Return the lab to a cold baseline">
          <RefreshCcw size={14} />
          RESET LAB
        </button>
      </div>

      <ControlSlider
        label="Throttle demand"
        value={state.throttle * 100}
        min={0}
        max={100}
        step={1}
        display={`${Math.round(state.throttle * 100)}%`}
        onChange={(value) => engineSimulation.setThrottle(value / 100)}
        accent="throttle"
      />

      <ControlSlider
        label="RPM governor"
        value={state.targetRpm}
        min={2500}
        max={config.maxTarget}
        step={100}
        display={`${Math.round(state.targetRpm).toLocaleString()} rpm`}
        onChange={(value) => engineSimulation.setTargetRpm(value)}
        accent="rpm"
      />

      <div className="section-block">
        <div className="section-label-row">
          <span>Operating map</span>
          <strong>{config.label}</strong>
        </div>
        <div className="mode-grid">
          {MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={state.mode === mode ? 'is-active' : ''}
              onClick={() => engineSimulation.setMode(mode)}
              aria-pressed={state.mode === mode}
            >
              {mode === 'qualifying' ? 'QUALI' : mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="section-block">
        <div className="section-label-row">
          <span>Selected cylinder</span>
          <strong>C{state.selectedCylinder}</strong>
        </div>
        <div className="cylinder-grid">
          {Array.from({ length: 10 }, (_, index) => index + 1).map((cylinder) => {
            const isFiring = state.currentFiringCylinder === cylinder
            const isMisfire = state.faults.misfireCylinder === cylinder
            return (
              <button
                key={cylinder}
                type="button"
                className={`${state.selectedCylinder === cylinder ? 'is-active' : ''} ${isFiring ? 'is-firing' : ''} ${isMisfire ? 'is-fault' : ''}`}
                onClick={() => engineSimulation.setSelectedCylinder(cylinder)}
                aria-pressed={state.selectedCylinder === cylinder}
                aria-label={`Select cylinder ${cylinder}${isMisfire ? ', misfiring' : ''}`}
              >
                {cylinder}
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className={`secondary-control misfire-button ${state.faults.misfireCylinder === state.selectedCylinder ? 'is-danger' : ''}`}
          aria-pressed={state.faults.misfireCylinder === state.selectedCylinder}
          onClick={() =>
            engineSimulation.setMisfireCylinder(
              state.faults.misfireCylinder === state.selectedCylinder ? null : state.selectedCylinder,
            )
          }
        >
          <Sparkles size={15} />
          {state.faults.misfireCylinder === state.selectedCylinder ? 'CLEAR SELECTED MISFIRE' : `MISFIRE CYLINDER ${state.selectedCylinder}`}
        </button>
      </div>

      <div className="control-note">
        <Gauge size={15} />
        <span>Dyno mode uses the RPM slider as a speed hold. In race and qualifying maps, throttle demand is capped by the governor.</span>
      </div>
    </aside>
  )
}

function PanelHeader({ eyebrow, title, onClose }: { eyebrow: string; title: string; onClose: () => void }) {
  return (
    <div className="panel-heading">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      <button type="button" className="panel-close" onClick={onClose} aria-label={`Close ${title}`}>
        <X size={17} />
      </button>
    </div>
  )
}

function ControlSlider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  accent,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (value: number) => void
  accent: 'throttle' | 'rpm'
}) {
  const percentage = ((value - min) / (max - min)) * 100
  return (
    <div className={`slider-control slider-${accent}`}>
      <div className="slider-heading">
        <span>{label}</span>
        <strong>{display}</strong>
      </div>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={display}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--range-progress': `${percentage}%` } as React.CSSProperties}
      />
      <div className="slider-ticks" aria-hidden="true">
        <span>{min.toLocaleString()}</span>
        <span>{max.toLocaleString()}</span>
      </div>
    </div>
  )
}
