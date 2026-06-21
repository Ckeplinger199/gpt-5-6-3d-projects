import {
  Activity,
  AlertTriangle,
  Bot,
  Box,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Eye,
  Film,
  Gauge,
  Navigation,
  Orbit,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Route,
  Shield,
  Ship,
  Thermometer,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getCargoState, getDroneTask } from '../scene/sceneData'
import { useSelectedObject, useSimulation } from '../simulation/SimulationContext'
import type { CameraMode, InjectedEvent, OverlayKey, Severity } from '../types'
import { formatOrbitalTime } from '../utils/format'

const cameraModes: Array<{ id: CameraMode; label: string; compact: string; icon: typeof Orbit }> = [
  { id: 'overview', label: 'Command overview', compact: 'Overview', icon: Orbit },
  { id: 'drone', label: 'Follow selected drone', compact: 'Drone', icon: Bot },
  { id: 'inspection', label: 'Hull inspection orbit', compact: 'Inspect', icon: Eye },
  { id: 'docking', label: 'Docking approach and free fly', compact: 'Approach', icon: Navigation },
  { id: 'cinematic', label: 'Cinematic flyby', compact: 'Flyby', icon: Film },
]

const overlayDefinitions: Array<{ id: OverlayKey; label: string; icon: typeof Zap }> = [
  { id: 'power', label: 'Power grid', icon: Zap },
  { id: 'routes', label: 'Drone routes', icon: Route },
  { id: 'assembly', label: 'Assembly progress', icon: Box },
  { id: 'thermal', label: 'Thermal load', icon: Thermometer },
  { id: 'collision', label: 'Collision zones', icon: Shield },
  { id: 'docking', label: 'Docking paths', icon: Navigation },
]

const eventDefinitions: Array<{
  id: InjectedEvent
  label: string
  code: string
  icon: typeof AlertTriangle
  tone: 'warn' | 'critical' | 'positive'
}> = [
  { id: 'micrometeor', label: 'Micrometeor strike', code: 'MMX', icon: AlertTriangle, tone: 'warn' },
  { id: 'drone-malfunction', label: 'Drone malfunction', code: 'DRN', icon: Bot, tone: 'warn' },
  { id: 'docking-delay', label: 'Docking delay', code: 'DCK', icon: Navigation, tone: 'warn' },
  { id: 'power-overload', label: 'Power bus overload', code: 'PWR', icon: Zap, tone: 'critical' },
  { id: 'coolant-leak', label: 'Coolant leak', code: 'THM', icon: Thermometer, tone: 'critical' },
  { id: 'priority-order', label: 'Priority build order', code: 'ORD', icon: Radio, tone: 'positive' },
]

type CompactPanel = 'operations' | 'inspector' | 'log'

export function OperationsHUD() {
  const selected = useSelectedObject()
  const previousSelectedId = useRef(selected?.id ?? null)
  const [activePanel, setActivePanel] = useState<CompactPanel | null>(null)

  useEffect(() => {
    const selectedId = selected?.id ?? null
    if (selectedId && selectedId !== previousSelectedId.current && window.matchMedia('(max-width: 1100px)').matches) {
      setActivePanel('inspector')
    }
    previousSelectedId.current = selectedId
  }, [selected])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePanel(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const togglePanel = (panel: CompactPanel) => setActivePanel((current) => current === panel ? null : panel)

  return (
    <div className="hud-root">
      <TopBar />
      <LeftOperationsPanel isOpen={activePanel === 'operations'} onClose={() => setActivePanel(null)} />
      <RightInspectorPanel isOpen={activePanel === 'inspector'} onClose={() => setActivePanel(null)} />
      <CameraDock />
      <EventLog isOpen={activePanel === 'log'} onClose={() => setActivePanel(null)} />
      <PanelSwitcher activePanel={activePanel} onToggle={togglePanel} />
      <ViewportReticle />
    </div>
  )
}

function TopBar() {
  const { state, togglePause, resetSimulation, setSpeed } = useSimulation()
  return (
    <header className="top-bar glass-panel">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
        <div>
          <div className="eyebrow">KESSLER YARD // LEO NODE 03</div>
          <h1 aria-label="Orbital Shipyard Command"><span className="title-full" aria-hidden="true">ORBITAL SHIPYARD COMMAND</span><span className="title-compact" aria-hidden="true">SHIPYARD COMMAND</span></h1>
        </div>
      </div>

      <div className="orbital-clock">
        <Clock size={15} />
        <div>
          <span>ORBITAL TIME</span>
          <strong data-testid="orbital-time" data-orbital-seconds={state.orbitalTime.toFixed(3)}>{formatOrbitalTime(state.orbitalTime)}</strong>
        </div>
        <i>ALT 412.8 KM</i>
      </div>

      <div className="top-controls">
        <div className={`alert-chip ${state.alertState}`} role="status" aria-label={`Alert state: ${state.alertLabel}`}>
          <span className="alert-pulse" />
          <div><small>ALERT STATE</small><strong>{state.alertLabel}</strong></div>
        </div>
        <button className="icon-button reset-button" type="button" onClick={resetSimulation} aria-label="Reset simulation" title="Reset simulation" data-testid="reset-simulation">
          <RotateCcw size={17} />
        </button>
        <button className="icon-button pause-button" type="button" onClick={togglePause} aria-label={state.paused ? 'Resume simulation' : 'Pause simulation'} title={state.paused ? 'Resume simulation' : 'Pause simulation'} data-testid="pause-toggle">
          {state.paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <div className="speed-control" aria-label="Simulation speed">
          {[0.25, 1, 4, 16].map((speed) => (
            <button key={speed} type="button" className={state.speed === speed ? 'active' : ''} onClick={() => setSpeed(speed)} aria-label={`Set simulation speed to ${speed} times`} aria-pressed={state.speed === speed} data-speed={speed}>
              {speed}×
            </button>
          ))}
        </div>
        <label className="mobile-speed-control">
          <span className="sr-only">Simulation speed</span>
          <Gauge size={15} aria-hidden="true" />
          <select value={state.speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-label="Simulation speed" data-testid="mobile-speed">
            {[0.25, 1, 4, 16].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
          </select>
        </label>
      </div>
    </header>
  )
}

function LeftOperationsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { state, toggleOverlay } = useSimulation()
  return (
    <aside className={`left-panel glass-panel${isOpen ? ' is-open' : ''}`} aria-label="Yard operations panel">
      <div className="panel-heading">
        <div><span>LIVE TELEMETRY</span><strong>YARD OPERATIONS</strong></div>
        <div className="panel-heading-actions">
          <Activity size={18} />
          <button className="mini-icon-button compact-only" type="button" onClick={onClose} aria-label="Close operations panel"><ChevronLeft size={18} /></button>
        </div>
      </div>

      <div className="assembly-card">
        <div className="progress-orbit" style={{ '--progress': `${state.assemblyProgress * 3.6}deg` } as React.CSSProperties} role="progressbar" aria-label="Starship assembly progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(state.assemblyProgress.toFixed(1))}>
          <div><strong>{state.assemblyProgress.toFixed(1)}%</strong><span>ASSEMBLED</span></div>
        </div>
        <div className="assembly-copy">
          <span>AURORA // BUILD 07</span><strong>PRIMARY HULL CLOSURE</strong><p>Next milestone: propulsion module hard-dock</p>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiRow icon={Bot} label="Active drones" value={`${state.activeDrones} / ${state.totalDrones}`} progress={(state.activeDrones / state.totalDrones) * 100} tone={state.activeDrones < state.totalDrones ? 'warning' : 'nominal'} />
        <KpiRow icon={Ship} label="Docked ships" value={state.dockedShips.toString()} progress={state.dockedShips * 34} tone="nominal" />
        <KpiRow icon={Zap} label="Power load" value={`${state.powerLoad.toFixed(0)}%`} progress={state.powerLoad} tone={metricTone(state.powerLoad, 80, 94)} />
        <KpiRow icon={Thermometer} label="Thermal risk" value={`${state.thermalRisk.toFixed(0)}%`} progress={state.thermalRisk} tone={metricTone(state.thermalRisk, 64, 86)} />
        <KpiRow icon={Shield} label="Hull integrity" value={`${state.hullIntegrity.toFixed(1)}%`} progress={state.hullIntegrity} tone={state.hullIntegrity < 92 ? 'critical' : state.hullIntegrity < 97 ? 'warning' : 'nominal'} />
        <KpiRow icon={Clock} label="Delayed tasks" value={state.delayedTasks.toString()} progress={Math.min(100, state.delayedTasks * 14)} tone={state.delayedTasks > 5 ? 'critical' : state.delayedTasks > 2 ? 'warning' : 'nominal'} />
      </div>

      <div className="section-divider"><span>TACTICAL OVERLAYS</span><small>{Object.values(state.overlays).filter(Boolean).length} ACTIVE</small></div>
      <div className="overlay-grid" data-testid="overlay-controls">
        {overlayDefinitions.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={state.overlays[id] ? 'overlay-toggle active' : 'overlay-toggle'} onClick={() => toggleOverlay(id)} aria-label={`${state.overlays[id] ? 'Hide' : 'Show'} ${label.toLowerCase()} overlay`} aria-pressed={state.overlays[id]} title={`Toggle ${label}`} data-overlay={id}>
            <Icon size={15} /><span>{label}</span><i />
          </button>
        ))}
      </div>
    </aside>
  )
}

function KpiRow({ icon: Icon, label, value, progress, tone }: { icon: typeof Bot; label: string; value: string; progress: number; tone: 'nominal' | 'warning' | 'critical' }) {
  const normalized = Math.min(100, Math.max(0, progress))
  return (
    <div className={`kpi-row ${tone}`}>
      <div className="kpi-icon"><Icon size={15} /></div>
      <div className="kpi-body">
        <div><span>{label}</span><strong>{value}</strong></div>
        <div className="metric-track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(normalized.toFixed(1))}><i style={{ width: `${normalized}%` }} /></div>
      </div>
    </div>
  )
}

function RightInspectorPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { state, selectObject, injectEvent } = useSimulation()
  const telemetry = useMemo(() => getTelemetry(state), [state])
  return (
    <aside className={`right-panel glass-panel${isOpen ? ' is-open' : ''}`} aria-label="Object inspector and event controls">
      <div className="panel-heading">
        <div><span>OBJECT INSPECTOR</span><strong>{state.selected ? 'SELECTION LOCKED' : 'NO SELECTION'}</strong></div>
        <div className="panel-heading-actions">
          {state.selected ? <button type="button" className="mini-icon-button" onClick={() => selectObject(null)} aria-label="Clear selection" title="Clear selection"><X size={16} /></button> : <Crosshair size={18} />}
          <button className="mini-icon-button compact-only" type="button" onClick={onClose} aria-label="Close inspector panel"><ChevronRight size={18} /></button>
        </div>
      </div>

      {state.selected ? (
        <div className="selection-content" data-testid="selected-object">
          <div className="selection-identity">
            <div className="selection-icon">{selectedIcon(state.selected.kind)}</div>
            <div><span>{state.selected.kind.replace('-', ' ').toUpperCase()}</span><h2>{state.selected.name}</h2><p className={`live-status ${telemetry.tone}`}><i />{telemetry.status}</p></div>
          </div>
          <p className="selection-description">{state.selected.description}</p>
          <div className="telemetry-list">{telemetry.rows.map((row) => <div key={row.label}><span>{row.label}</span><strong>{row.value}</strong></div>)}</div>
          <div className="signal-strip" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ height: `${22 + ((index * 19 + Math.floor(state.orbitalTime)) % 76)}%` }} />)}</div>
        </div>
      ) : (
        <div className="empty-selection"><Crosshair size={34} /><strong>Select a yard asset</strong><span>Click a drone, arm, ship, tug, worker, module, or station subsystem.</span></div>
      )}

      <div className="section-divider command-divider"><span>EVENT INJECTION</span><small>SIM CONTROL</small></div>
      <div className="event-command-grid" data-testid="event-injection-controls">
        {eventDefinitions.map(({ id, label, code, icon: Icon, tone }) => {
          const remaining = eventRemainingSeconds(state, id)
          const active = remaining > 0
          return (
            <button key={id} type="button" className={`event-command ${tone}${active ? ' active' : ''}`} onClick={() => injectEvent(id)} title={active ? `${label} active for ${Math.ceil(remaining)} more orbital seconds; inject again to restart` : `Inject ${label}`} aria-label={active ? `${label}, active for ${Math.ceil(remaining)} more orbital seconds. Inject again.` : `Inject ${label}`} data-event={id} data-active={active}>
              <Icon size={15} /><span><strong>{code}{active ? ` · ${Math.ceil(remaining)}s` : ''}</strong>{label}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}

function CameraDock() {
  const { state, setCameraMode } = useSimulation()
  return (
    <nav className="camera-dock glass-panel" data-testid="camera-controls" aria-label="Camera modes">
      <div className="camera-dock-label"><Camera size={14} /><span>CAMERA</span></div>
      {cameraModes.map(({ id, compact, label, icon: Icon }) => (
        <button key={id} type="button" className={state.cameraMode === id ? 'active' : ''} onClick={() => setCameraMode(id)} aria-label={label} aria-pressed={state.cameraMode === id} title={label} data-camera={id}>
          <Icon size={16} /><span>{compact}</span>
        </button>
      ))}
      {state.cameraMode === 'docking' && <div className="fly-hint"><strong>FREE FLY</strong> WASD · R/F · DRAG</div>}
    </nav>
  )
}

function EventLog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { state } = useSimulation()
  return (
    <section className={`event-log glass-panel${isOpen ? ' is-open' : ''}`} aria-live="polite" aria-label="Operations event stream">
      <div className="log-heading">
        <div><Radio size={15} /><strong>OPERATIONS EVENT STREAM</strong></div>
        <div className="log-heading-actions"><span><i />LIVE TELEMETRY</span><button className="mini-icon-button compact-only" type="button" onClick={onClose} aria-label="Close event log"><ChevronDown size={18} /></button></div>
      </div>
      <div className="log-rows" data-testid="event-log">
        {state.log.slice(0, 8).map((entry) => <div className={`log-row ${entry.severity}`} key={entry.id}><time>{formatOrbitalTime(entry.orbitalTime)}</time><b>{entry.code}</b><span>{entry.message}</span><i>{entry.severity.toUpperCase()}</i></div>)}
      </div>
    </section>
  )
}

function PanelSwitcher({ activePanel, onToggle }: { activePanel: CompactPanel | null; onToggle: (panel: CompactPanel) => void }) {
  const panels: Array<{ id: CompactPanel; label: string; icon: typeof Activity }> = [
    { id: 'operations', label: 'Operations', icon: Activity },
    { id: 'inspector', label: 'Inspector', icon: Crosshair },
    { id: 'log', label: 'Event log', icon: Radio },
  ]
  return (
    <nav className="panel-switcher glass-panel compact-only" aria-label="Command panels" data-testid="panel-switcher">
      {panels.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={activePanel === id ? 'active' : ''} onClick={() => onToggle(id)} aria-label={`${activePanel === id ? 'Close' : 'Open'} ${label.toLowerCase()} panel`} aria-pressed={activePanel === id} data-panel={id}><Icon size={17} /><span>{label}</span></button>)}
    </nav>
  )
}

function ViewportReticle() {
  const { state } = useSimulation()
  return (
    <div className="viewport-reticle" aria-hidden="true">
      <span className="reticle-corner tl" /><span className="reticle-corner tr" /><span className="reticle-corner bl" /><span className="reticle-corner br" />
      <div className="view-mode-readout"><Crosshair size={12} /><span>{state.cameraMode.toUpperCase()} / TRACKING</span></div>
    </div>
  )
}

function eventRemainingSeconds(state: ReturnType<typeof useSimulation>['state'], event: InjectedEvent): number {
  const until = (() => {
    switch (event) {
      case 'drone-malfunction': return state.modifiers.droneMalfunctionUntil
      case 'docking-delay': return state.modifiers.dockingDelayUntil
      case 'power-overload': return state.modifiers.overloadUntil
      case 'coolant-leak': return state.modifiers.coolantLeakUntil
      case 'priority-order': return state.modifiers.priorityUntil
      case 'micrometeor': return 0
    }
  })()
  return Math.max(0, until - state.orbitalTime)
}

function metricTone(value: number, warning: number, critical: number): 'nominal' | 'warning' | 'critical' {
  if (value >= critical) return 'critical'
  if (value >= warning) return 'warning'
  return 'nominal'
}

function selectedIcon(kind: string) {
  const props = { size: 22 }
  switch (kind) {
    case 'drone': return <Bot {...props} />
    case 'robotic-arm': return <Wrench {...props} />
    case 'cargo-ship':
    case 'starship': return <Ship {...props} />
    case 'worker': return <Users {...props} />
    case 'solar-array': return <Zap {...props} />
    case 'radiator': return <Thermometer {...props} />
    case 'drydock': return <Orbit {...props} />
    default: return <Box {...props} />
  }
}

function getTelemetry(state: ReturnType<typeof useSimulation>['state']) {
  const selected = state.selected
  const defaultRows = [
    { label: 'Telemetry link', value: 'LOCKED' },
    { label: 'Relative range', value: '12.4 m' },
    { label: 'Control authority', value: 'AUTONOMOUS' },
    { label: 'Maintenance tier', value: 'A' },
  ]
  if (!selected) return { status: 'No target', tone: 'nominal' as Severity, rows: defaultRows }

  const index = selected.index ?? 0
  switch (selected.kind) {
    case 'starship':
      return {
        status: state.modifiers.priorityUntil > state.orbitalTime ? 'Surge assembly cadence' : 'Primary hull closure in progress',
        tone: state.hullIntegrity < 96 ? 'warning' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Assembly', value: `${state.assemblyProgress.toFixed(2)}%` },
          { label: 'Hull integrity', value: `${state.hullIntegrity.toFixed(1)}%` },
          { label: 'Current mass', value: '18,420 t' },
          { label: 'Active weld cells', value: state.modifiers.overloadUntil > state.orbitalTime ? '3 / 11' : '9 / 11' },
          { label: 'Next operation', value: 'P-9 HARD-DOCK' },
          { label: 'Launch window', value: 'T−184 DAYS' },
        ],
      }
    case 'drone': {
      const disabled = state.modifiers.disabledDroneIndex === index && state.modifiers.droneMalfunctionUntil > state.orbitalTime
      const battery = 71 + Math.sin(state.orbitalTime * 0.12 + index) * 18
      return {
        status: disabled ? 'Propulsion fault / recovery requested' : getDroneTask(index, state.orbitalTime),
        tone: disabled ? 'critical' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Task route', value: `C-${(index % 4) + 1} → H-${14 + (index % 5)}` },
          { label: 'Battery reserve', value: `${battery.toFixed(0)}%` },
          { label: 'Payload', value: index % 2 ? 'FASTENER PACK' : 'HULL PANEL' },
          { label: 'Relative velocity', value: `${(2.8 + (index % 4) * 0.7).toFixed(1)} m/s` },
          { label: 'Nav residual', value: `${(0.4 + (index % 5) * 0.13).toFixed(2)} mm` },
          { label: 'Mesh link', value: disabled ? 'DEGRADED' : '98.8%' },
        ],
      }
    }
    case 'robotic-arm': {
      const overload = state.modifiers.overloadUntil > state.orbitalTime
      return {
        status: overload ? 'Fabrication bus load-shed hold' : 'Automated fabrication cycle',
        tone: overload ? 'warning' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Tool head', value: index > 1 ? 'MIG / LASER' : 'LIFT GRAPPLE' },
          { label: 'Joint torque', value: `${(42 + Math.sin(state.orbitalTime * 0.3 + index) * 17).toFixed(0)}%` },
          { label: 'Weld current', value: overload ? '0 A' : `${(392 + index * 21).toFixed(0)} A` },
          { label: 'Joint temp', value: `${(48 + state.thermalRisk * 0.22).toFixed(0)} °C` },
          { label: 'Cycle accuracy', value: '±0.42 mm' },
          { label: 'Service due', value: `${42 + index * 11} h` },
        ],
      }
    }
    case 'cargo-ship': {
      const delayed = state.modifiers.dockingDelayUntil > state.orbitalTime
      const cargo = getCargoState(state.orbitalTime, delayed)
      return {
        status: selected.id.includes('mako') ? 'Docked / umbilicals active' : cargo.phase,
        tone: cargo.phase === 'HOLDING' ? 'warning' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Manifest', value: '48 STANDARD UNITS' },
          { label: 'Dock assignment', value: selected.id.includes('mako') ? 'BERTH D' : 'BERTH C' },
          { label: 'Relative speed', value: cargo.phase === 'DOCKED' ? '0.00 m/s' : '4.8 m/s' },
          { label: 'Propellant', value: '64%' },
          { label: 'Cargo secure', value: 'YES' },
          { label: 'Departure queue', value: delayed ? 'DELAYED' : 'CLEAR' },
        ],
      }
    }
    case 'tug':
      return {
        status: 'Formation lock / precision translation',
        tone: 'nominal' as Severity,
        rows: [
          { label: 'Assigned module', value: 'PROPULSION P-9' },
          { label: 'Thrust authority', value: '18.2 kN' },
          { label: 'Formation error', value: '1.4 mm' },
          { label: 'Reaction mass', value: '78%' },
          { label: 'Capture field', value: 'LOCKED' },
          { label: 'Abort vector', value: 'CLEAR' },
        ],
      }
    case 'radiator': {
      const leak = state.modifiers.coolantLeakUntil > state.orbitalTime && index === 1
      return {
        status: leak ? 'Coolant loop isolated' : 'Heat rejection nominal',
        tone: leak ? 'critical' as Severity : state.thermalRisk > 70 ? 'warning' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Loop temperature', value: `${(61 + state.thermalRisk * 0.58).toFixed(0)} °C` },
          { label: 'Coolant pressure', value: leak ? '0.8 MPa' : '4.6 MPa' },
          { label: 'Panel angle', value: `${(22 + state.thermalRisk * 0.42).toFixed(0)}°` },
          { label: 'Heat rejection', value: `${(3.4 + state.powerLoad * 0.032).toFixed(1)} MW` },
          { label: 'Pump state', value: leak ? 'ISOLATED' : 'NOMINAL' },
          { label: 'Micropunctures', value: index === 2 ? '1 SEALED' : 'NONE' },
        ],
      }
    }
    case 'solar-array':
      return {
        status: 'Orbital sun tracking',
        tone: state.powerLoad > 92 ? 'warning' as Severity : 'nominal' as Severity,
        rows: [
          { label: 'Generation', value: `${(18.6 + Math.sin(state.orbitalTime * 0.06) * 1.8).toFixed(1)} MW` },
          { label: 'Bus demand', value: `${state.powerLoad.toFixed(0)}%` },
          { label: 'Cell efficiency', value: '31.8%' },
          { label: 'Tracking error', value: '0.07°' },
          { label: 'String faults', value: '2 BYPASSED' },
          { label: 'Shadow ingress', value: 'T+18:42' },
        ],
      }
    case 'worker':
      return {
        status: 'EVA task active / tether secured',
        tone: 'nominal' as Severity,
        rows: [
          { label: 'Suit reserve', value: `${82 - index * 3}%` },
          { label: 'Task', value: index % 2 ? 'FASTENER QA' : 'SEAM INSPECTION' },
          { label: 'Tether load', value: '0.6 kN' },
          { label: 'Radiation dose', value: '0.14 mSv' },
          { label: 'Biometrics', value: 'NOMINAL' },
          { label: 'EVA elapsed', value: `01:${32 + index * 4}:18` },
        ],
      }
    case 'drydock':
      return {
        status: 'Synchronized rotation nominal',
        tone: 'nominal' as Severity,
        rows: [
          { label: 'Ring rate', value: '0.42 RPM' },
          { label: 'Clamp load', value: '7.8 MN' },
          { label: 'Bearing vibration', value: '0.13 mm/s' },
          { label: 'Utility trunks', value: '6 / 6 ONLINE' },
          { label: 'Attitude drift', value: '0.002°/h' },
          { label: 'Keep-out radius', value: '18.5 m' },
        ],
      }
    default:
      return {
        status: selected.status,
        tone: 'nominal' as Severity,
        rows: defaultRows,
      }
  }
}
