import { Activity, Droplets, Flame, Fuel, Gauge, Thermometer, Wind, X } from 'lucide-react'
import { MODE_CONFIG } from '../engine/constants'
import { useEngineSnapshot } from '../engine/hooks'

interface TelemetryPanelProps {
  compact: boolean
  isOpen: boolean
  onClose: () => void
}

export function TelemetryPanel({ compact, isOpen, onClose }: TelemetryPanelProps) {
  const state = useEngineSnapshot()
  const sensorError = state.faults.sensorFailure

  return (
    <aside
      id="telemetry-panel"
      className={`right-panel glass-panel panel-scroll ${isOpen ? 'is-open' : ''}`}
      aria-hidden={compact && !isOpen}
      aria-label="Power unit telemetry"
    >
      <div className="panel-heading telemetry-heading">
        <span>Live power unit data</span>
        <h2>Telemetry</h2>
        <button type="button" className="panel-close" onClick={onClose} aria-label="Close telemetry">
          <X size={17} />
        </button>
      </div>

      <RpmGauge />

      <div className="telemetry-grid primary-metrics">
        <Metric label="Throttle" value={`${Math.round(state.throttle * 100)}`} unit="%" />
        <Metric label="Power" value={Math.round(state.horsepower).toString()} unit="hp" emphasis />
        <Metric label="Torque" value={Math.round(state.torque).toString()} unit="N·m" />
        <Metric label="Lambda" value={state.lambda.toFixed(2)} unit="λ" />
      </div>

      <div className="metric-section">
        <h3>Fluids & thermal</h3>
        <div className="telemetry-list">
          <TelemetryRow icon={<Droplets size={15} />} label="Oil pressure" value={sensorError ? 'SENSOR ERR' : state.oilPressure.toFixed(1)} unit={sensorError ? '' : 'bar'} warning={state.oilPressure < 2 && state.rpm > 5000} />
          <TelemetryRow icon={<Thermometer size={15} />} label="Oil temperature" value={sensorError ? '—' : state.oilTemperature.toFixed(0)} unit={sensorError ? '' : '°C'} warning={state.oilTemperature > 125} />
          <TelemetryRow icon={<Thermometer size={15} />} label="Coolant temperature" value={sensorError ? 'SENSOR ERR' : state.coolantTemperature.toFixed(0)} unit={sensorError ? '' : '°C'} warning={state.coolantTemperature > 112} />
          <TelemetryRow icon={<Flame size={15} />} label="Exhaust gas temp" value={sensorError ? '—' : state.exhaustGasTemperature.toFixed(0)} unit={sensorError ? '' : '°C'} warning={state.exhaustGasTemperature > 1030} />
          <TelemetryRow icon={<Wind size={15} />} label="Airflow" value={state.airflow.toFixed(0)} unit="g/s" />
          <TelemetryRow icon={<Fuel size={15} />} label="Fuel rate" value={state.fuelRate.toFixed(1)} unit="kg/h" />
        </div>
      </div>

      <div className="metric-section">
        <div className="section-label-row">
          <h3>Cylinder balance</h3>
          <strong>{state.faults.misfireCylinder ? `MISFIRE C${state.faults.misfireCylinder}` : 'BALANCED'}</strong>
        </div>
        <div className="balance-grid">
          {state.cylinderBalance.map((balance, index) => (
            <div key={index} className={`balance-cell ${balance < 70 ? 'is-fault' : ''}`} title={`Cylinder ${index + 1}: ${balance.toFixed(1)}%`}>
              <span>C{index + 1}</span>
              <div><i style={{ height: `${balance}%` }} /></div>
              <b>{balance.toFixed(0)}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="metric-section trend-section">
        <h3>Rolling traces</h3>
        <Sparkline label="RPM" values={state.history.rpm} max={19000} value={Math.round(state.rpm).toLocaleString()} />
        <Sparkline label="Oil P" values={state.history.oilPressure} max={9} value={`${state.oilPressure.toFixed(1)} bar`} />
        <Sparkline label="Coolant" values={state.history.coolant} min={20} max={145} value={`${state.coolantTemperature.toFixed(0)}°C`} />
      </div>

      <div className={`health-card health-${state.healthStatus.toLowerCase()}`}>
        <div>
          <Activity size={16} />
          <span>ENGINE HEALTH</span>
          <strong>{state.healthStatus}</strong>
        </div>
        <div className="health-track"><i style={{ width: `${state.engineHealth}%` }} /></div>
        <small>Vibration index {state.vibrationIndex.toFixed(1)} / 100</small>
      </div>
    </aside>
  )
}

function RpmGauge() {
  const state = useEngineSnapshot()
  const redline = MODE_CONFIG[state.mode].redline
  const max = 20000
  const progress = Math.min(1, state.rpm / max)
  const start = 225
  const sweep = 270
  const progressEnd = start + sweep * progress
  const needleAngle = (start + sweep * progress) * (Math.PI / 180)
  const needleX = 100 + Math.cos(needleAngle) * 58
  const needleY = 100 + Math.sin(needleAngle) * 58

  return (
    <div className={`rpm-gauge ${state.limiterActive ? 'is-limiter' : ''}`}>
      <svg viewBox="0 0 200 132" role="img" aria-label={`${Math.round(state.rpm)} revolutions per minute`}>
        <path d={arcPath(100, 100, 76, start, start + sweep)} className="gauge-arc gauge-bg" />
        <path d={arcPath(100, 100, 76, start, progressEnd)} className="gauge-arc gauge-value" />
        <path d={arcPath(100, 100, 68, start + sweep * (redline / max), start + sweep)} className="gauge-arc gauge-redline" />
        {Array.from({ length: 11 }, (_, index) => {
          const angle = (start + (sweep / 10) * index) * (Math.PI / 180)
          const x1 = 100 + Math.cos(angle) * 62
          const y1 = 100 + Math.sin(angle) * 62
          const x2 = 100 + Math.cos(angle) * 69
          const y2 = 100 + Math.sin(angle) * 69
          return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} className="gauge-tick" />
        })}
        <line x1="100" y1="100" x2={needleX} y2={needleY} className="gauge-needle" />
        <circle cx="100" cy="100" r="5" className="gauge-hub" />
      </svg>
      <div className="rpm-digital">
        <Gauge size={16} />
        <strong>{Math.round(state.rpm).toLocaleString()}</strong>
        <span>RPM</span>
      </div>
      <div className="rpm-subline">
        <span>GOV {Math.round(state.targetRpm).toLocaleString()}</span>
        <span>LIMIT {redline.toLocaleString()}</span>
      </div>
    </div>
  )
}

function arcPath(cx: number, cy: number, radius: number, startAngle: number, endAngle: number): string {
  const start = polar(cx, cy, radius, endAngle)
  const end = polar(cx, cy, radius, startAngle)
  const largeArc = Math.abs(endAngle - startAngle) <= 180 ? 0 : 1
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`
}

function polar(cx: number, cy: number, radius: number, angleDeg: number) {
  const angle = (angleDeg - 90) * (Math.PI / 180)
  return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) }
}

function Metric({ label, value, unit, emphasis = false }: { label: string; value: string; unit: string; emphasis?: boolean }) {
  return (
    <div className={`metric-card ${emphasis ? 'emphasis' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{unit}</small>
    </div>
  )
}

function TelemetryRow({
  icon,
  label,
  value,
  unit,
  warning = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  unit: string
  warning?: boolean
}) {
  return (
    <div className={`telemetry-row ${warning ? 'is-warning' : ''}`}>
      <div>{icon}<span>{label}</span></div>
      <strong>{value} <small>{unit}</small></strong>
    </div>
  )
}

function Sparkline({ label, values, min = 0, max, value }: { label: string; values: number[]; min?: number; max: number; value: string }) {
  const width = 210
  const height = 42
  const points = values
    .map((entry, index) => {
      const x = (index / Math.max(1, values.length - 1)) * width
      const normalized = Math.max(0, Math.min(1, (entry - min) / (max - min)))
      const y = height - normalized * height
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <div className="sparkline-row">
      <div><span>{label}</span><strong>{value}</strong></div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline points={points} fill="none" />
      </svg>
    </div>
  )
}
