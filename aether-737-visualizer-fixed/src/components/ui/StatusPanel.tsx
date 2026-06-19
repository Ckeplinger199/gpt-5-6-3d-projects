import { useAircraftStore } from '../../store/aircraftStore'

const cameraNames = {
  'front-quarter': 'FRONT ¾',
  'rear-quarter': 'REAR ¾',
  'side-profile': 'PROFILE',
  'top-down': 'TOP',
  cockpit: 'COCKPIT',
  cabin: 'CABIN',
  engine: 'ENGINE',
  'landing-gear': 'GEAR',
} as const

export function StatusPanel() {
  const state = useAircraftStore()
  const n1 = state.engineOn ? Math.round(18 + state.thrust * 79) : 0
  const exteriorCount = Object.values(state.exteriorLights).filter(Boolean).length
  const interiorCount = Object.values(state.interiorLights).filter(Boolean).length
  const mode = state.exploded ? 'EXPLODED' : state.cutaway ? 'CUTAWAY' : state.simulationMode ? 'SIMULATION' : 'EXTERIOR'

  return (
    <aside className="status-panel" aria-label="Aircraft status">
      <div className="status-heading"><span>LIVE AIRCRAFT STATE</span><i className={state.paused ? 'paused' : ''} /></div>
      <div className="status-primary">
        <div><small>ENG 1 N1</small><strong>{n1}<em>%</em></strong><span style={{ '--value': `${n1}%` } as React.CSSProperties} /></div>
        <div><small>ENG 2 N1</small><strong>{Math.max(0, n1 - (state.engineOn ? 1 : 0))}<em>%</em></strong><span style={{ '--value': `${Math.max(0, n1 - 1)}%` } as React.CSSProperties} /></div>
      </div>
      <div className="status-grid">
        <div><small>FLAPS</small><strong>{state.flapStage}</strong></div>
        <div><small>GEAR</small><strong>{state.gearDeployed ? 'DOWN' : 'UP'}</strong></div>
        <div><small>SPOILERS</small><strong>{state.spoilersRaised ? 'UP' : 'ARM'}</strong></div>
        <div><small>LIGHTS</small><strong>{exteriorCount} EXT</strong></div>
        <div><small>CABIN</small><strong>{interiorCount} SYS</strong></div>
        <div><small>VIEW</small><strong>{cameraNames[state.cameraView]}</strong></div>
      </div>
      <div className="status-flight">
        <div><small>SIM ALT</small><strong>{state.altitude.toLocaleString()} <em>FT</em></strong></div>
        <div><small>SIM IAS</small><strong>{state.airspeed} <em>KT</em></strong></div>
      </div>
      <div className="status-mode"><span>{mode}</span><i>{state.environment.replace('-', ' ').toUpperCase()}</i></div>
    </aside>
  )
}
