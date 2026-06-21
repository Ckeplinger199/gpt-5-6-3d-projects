import { Activity, Volume2, VolumeX } from 'lucide-react'
import { useEngineSnapshot } from '../engine/hooks'
import { engineSimulation } from '../engine/simulation'

export function TopBar() {
  const state = useEngineSnapshot()
  const statusClass = state.healthStatus.toLowerCase()
  const phaseLabel = state.simulationPaused ? 'PAUSED' : state.phase
  const phaseClass = state.simulationPaused ? 'paused' : state.phase.toLowerCase()

  return (
    <header className="top-bar glass-panel">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">V10</div>
        <div>
          <h1>F2004 V10 Engine Lab</h1>
          <p>TIPO 053-ERA · 90° · 2,997 CC · DIGITAL CUTAWAY</p>
        </div>
      </div>

      <div className="top-status-strip">
        <div className={`status-pill phase-${phaseClass}`} role="status" aria-live="polite">
          <span className="status-led" aria-hidden="true" />
          <span>{phaseLabel}</span>
        </div>
        <div className="top-readout rpm-top-readout">
          <span>RPM</span>
          <strong>{Math.round(state.rpm).toLocaleString()}</strong>
        </div>
        <div className="top-readout map-readout">
          <span>MAP</span>
          <strong>{state.mode.toUpperCase()}</strong>
        </div>
        <div className={`top-readout health-readout health-${statusClass}`}>
          <span>HEALTH</span>
          <strong>{state.engineHealth.toFixed(1)}%</strong>
        </div>
        <div className="top-readout firing-readout">
          <Activity size={14} aria-hidden="true" />
          <span>FIRING</span>
          <strong>C{state.currentFiringCylinder}</strong>
        </div>
        <button
          type="button"
          className={`icon-button audio-button ${state.muted ? 'is-active' : ''}`}
          onClick={() => engineSimulation.toggleMuted()}
          aria-label={state.muted ? 'Unmute engine audio' : 'Mute engine audio'}
          aria-pressed={state.muted}
          title={state.muted ? 'Unmute engine audio' : 'Mute engine audio'}
        >
          {state.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>
    </header>
  )
}
