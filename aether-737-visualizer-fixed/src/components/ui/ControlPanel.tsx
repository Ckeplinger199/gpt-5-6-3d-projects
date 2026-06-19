import type { ChangeEvent, ReactNode } from 'react'
import { useAircraftStore } from '../../store/aircraftStore'
import type { EnvironmentName, ExteriorLightName, InteriorLightName, LiveryName, SimulationPreset } from '../../types'

function Section({ title, eyebrow, children, open = false }: { title: string; eyebrow: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="control-section" open={open}>
      <summary><span><small>{eyebrow}</small>{title}</span><span className="summary-chevron" aria-hidden="true">⌄</span></summary>
      <div className="control-section-body">{children}</div>
    </details>
  )
}

function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (value: boolean) => void; hint?: string }) {
  return (
    <button type="button" className={`toggle-row ${value ? 'is-active' : ''}`} aria-pressed={value} onClick={() => onChange(!value)}>
      <span><strong>{label}</strong>{hint && <small>{hint}</small>}</span><span className="toggle-switch" aria-hidden="true"><i /></span>
    </button>
  )
}

function Slider({ label, value, min, max, step, unit, onChange, signed = false }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (value: number) => void; signed?: boolean
}) {
  const output = `${signed && value > 0 ? '+' : ''}${value.toFixed(step < 1 ? 2 : 0)}${unit}`
  return (
    <label className="slider-control">
      <span><strong>{label}</strong><output>{output}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

const environmentLabels: Record<EnvironmentName, string> = {
  studio: 'Technical studio', apron: 'Airport apron', 'night-runway': 'Night runway', 'in-flight': 'In-flight sky',
}
const liveryLabels: Record<LiveryName, string> = {
  aether: 'Aether Meridian', polar: 'Polar Vector', carbon: 'Vector Eight Test',
}
const presets: Array<{ id: SimulationPreset; label: string }> = [
  { id: 'takeoff', label: 'Takeoff' }, { id: 'landing', label: 'Landing' }, { id: 'cruise', label: 'Cruise' }, { id: 'night-approach', label: 'Night approach' },
]

export function ControlPanel() {
  const state = useAircraftStore()
  const setEnvironment = (event: ChangeEvent<HTMLSelectElement>) => state.setEnvironment(event.target.value as EnvironmentName)
  const setLivery = (event: ChangeEvent<HTMLSelectElement>) => state.setLivery(event.target.value as LiveryName)
  const exteriorLight = (name: ExteriorLightName) => state.setExteriorLight(name, !state.exteriorLights[name])
  const interiorLight = (name: InteriorLightName) => state.setInteriorLight(name, !state.interiorLights[name])

  return (
    <aside className={`control-panel ${state.controlPanelOpen ? 'is-open' : ''}`} aria-label="Aircraft controls">
      <div className="control-panel-header">
        <div><span className="panel-kicker">AETHER / 738</span><h2>Systems console</h2></div>
        <button className="icon-button panel-close" type="button" onClick={() => state.setControlPanelOpen(false)} aria-label="Close controls">×</button>
      </div>
      <div className="control-panel-scroll">
        <Section title="Visualization" eyebrow="Display" open>
          <div className="control-grid two-column">
            <button className={`action-tile ${state.exploded ? 'is-active' : ''}`} type="button" onClick={() => state.setExploded(!state.exploded)}><span className="tile-code">EXP</span><strong>Exploded</strong><small>Separate assemblies</small></button>
            <button className={`action-tile ${state.cutaway ? 'is-active' : ''}`} type="button" onClick={() => state.setCutaway(!state.cutaway)}><span className="tile-code">CUT</span><strong>Cutaway</strong><small>Reveal structure</small></button>
          </div>
          <label className="select-control"><span>Environment</span><select value={state.environment} onChange={setEnvironment}>{Object.entries(environmentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="select-control"><span>Livery / material</span><select value={state.livery} onChange={setLivery}>{Object.entries(liveryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <Toggle label={state.dayMode ? 'Day lighting' : 'Night lighting'} value={state.dayMode} onChange={state.setDayMode} hint="Switch key, fill, and ambient levels" />
          <Toggle label="Presentation orbit" value={state.autoPresent} onChange={state.setAutoPresent} hint="Slow autonomous camera movement" />
          <Toggle label="Pause mechanisms" value={state.paused} onChange={state.setPaused} hint="Camera orbit remains available" />
        </Section>
        <Section title="Propulsion & gear" eyebrow="Mechanical" open>
          <Toggle label="Turbofan engines" value={state.engineOn} onChange={state.setEngineOn} hint="Independent smooth fan spool" />
          <Slider label="Commanded thrust" value={Math.round(state.thrust * 100)} min={0} max={100} step={1} unit="%" onChange={(value) => state.setThrust(value / 100)} />
          <Toggle label="Landing gear extended" value={state.gearDeployed} onChange={state.setGearDeployed} hint="Sequenced doors and retraction" />
        </Section>
        <Section title="High-lift & drag" eyebrow="Wing systems">
          <div className="segmented-label"><span>Flap / slat stage</span><output>{state.flapStage}</output></div>
          <div className="segmented-control four">{([0, 1, 2, 3] as const).map((stage) => <button key={stage} type="button" className={state.flapStage === stage ? 'is-active' : ''} onClick={() => state.setFlapStage(stage)}>{stage}</button>)}</div>
          <Toggle label="Flight spoilers" value={state.spoilersRaised} onChange={state.setSpoilersRaised} hint="Raise upper-wing panels" />
        </Section>
        <Section title="Primary controls" eyebrow="Flight control">
          <Slider label="Aileron / roll" value={state.aileron} min={-1} max={1} step={0.01} unit="" signed onChange={state.setAileron} />
          <Slider label="Elevator / pitch" value={state.elevator} min={-1} max={1} step={0.01} unit="" signed onChange={state.setElevator} />
          <Slider label="Rudder / yaw" value={state.rudder} min={-1} max={1} step={0.01} unit="" signed onChange={state.setRudder} />
          <button type="button" className="secondary-button" onClick={() => { state.setAileron(0); state.setElevator(0); state.setRudder(0) }}>Center flight controls</button>
        </Section>
        <Section title="Doors & compartments" eyebrow="Ground service">
          <Toggle label="Forward passenger door" value={state.passengerDoorOpen} onChange={state.setPassengerDoorOpen} />
          <Toggle label="Forward cargo door" value={state.cargoDoorOpen} onChange={state.setCargoDoorOpen} />
        </Section>
        <Section title="Exterior lighting" eyebrow="Lighting">
          <div className="light-grid">{(Object.keys(state.exteriorLights) as ExteriorLightName[]).map((name) => <button key={name} type="button" className={state.exteriorLights[name] ? 'is-active' : ''} onClick={() => exteriorLight(name)}>{name}</button>)}</div>
        </Section>
        <Section title="Interior lighting" eyebrow="Lighting">
          <div className="light-grid three">{(Object.keys(state.interiorLights) as InteriorLightName[]).map((name) => <button key={name} type="button" className={state.interiorLights[name] ? 'is-active' : ''} onClick={() => interiorLight(name)}>{name}</button>)}</div>
        </Section>
        <Section title="Demonstration mode" eyebrow="Simulation">
          <Toggle label="Simulated flight state" value={state.simulationMode} onChange={state.setSimulationMode} hint="Adds bank, pitch, vibration, and flex" />
          <div className="preset-grid">{presets.map((preset) => <button key={preset.id} type="button" className={state.activePreset === preset.id ? 'is-active' : ''} onClick={() => state.applyPreset(preset.id)}>{preset.label}</button>)}</div>
          <Slider label="Simulated airspeed" value={state.airspeed} min={0} max={520} step={1} unit=" kt" onChange={state.setAirspeed} />
          <Slider label="Simulated altitude" value={state.altitude} min={0} max={45000} step={100} unit=" ft" onChange={state.setAltitude} />
        </Section>
        <div className="panel-footer-actions">
          <button type="button" className="secondary-button" onClick={state.resetCamera}>Reset camera</button>
          <button type="button" className="danger-button" onClick={state.resetAircraft}>Reset aircraft</button>
        </div>
      </div>
    </aside>
  )
}
