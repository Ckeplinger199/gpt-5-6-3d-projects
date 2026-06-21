import {
  AudioLines,
  Camera,
  CloudRain,
  Crosshair,
  Disc3,
  Eye,
  Flag,
  Fuel,
  Gauge,
  Headphones,
  Moon,
  Navigation,
  Radio,
  Rotate3D,
  ShieldAlert,
  Sparkles,
  Sun,
  Thermometer,
  Timer,
  Volume2,
  VolumeX,
  Wrench,
  Zap
} from 'lucide-react'
import { useRaceStore } from '../../store'
import type { CameraMode, CarState, TireCompound } from '../../types'
import {
  compoundColor,
  formatGap,
  formatLapTime,
  formatRaceClock,
  formatRadioTime,
  formatSector,
  phaseLabel,
  phaseProgress
} from '../../utils'

function StatusDot({ active, tone = 'green' }: { active: boolean, tone?: 'green' | 'yellow' | 'red' | 'blue' | 'purple' }) {
  return <span className={`status-dot status-dot--${tone} ${active ? 'is-active' : ''}`} />
}

function TopBar() {
  const elapsed = useRaceStore((state) => state.elapsed)
  const conditions = useRaceStore((state) => state.conditions)
  const audioEnabled = useRaceStore((state) => state.audioEnabled)
  const toggleAudio = useRaceStore((state) => state.toggleAudio)
  const flagLabel = conditions.safetyCar ? 'SAFETY CAR' : conditions.yellow ? 'FULL COURSE YELLOW' : 'GREEN FLAG'
  return (
    <header className="top-bar panel-glass">
      <div className="brand-lockup">
        <div className="brand-mark"><span /><span /><span /></div>
        <div>
          <div className="brand-title">PIT WALL</div>
          <div className="brand-subtitle">ENDURANCE COMMAND</div>
        </div>
      </div>
      <div className="session-meta">
        <div className="session-chip"><StatusDot active tone={conditions.yellow ? 'yellow' : 'green'} /><strong>{flagLabel}</strong></div>
        <div className="session-copy"><span>CIRCUIT DE LA SARTHE</span><b>RACE · HOUR 15</b></div>
      </div>
      <div className="race-clock-block">
        <span>TIME REMAINING</span>
        <strong>{formatRaceClock(elapsed)}</strong>
      </div>
      <div className="weather-strip">
        <span><Thermometer size={13} /> {conditions.rain ? '14.2°' : '18.4°'}</span>
        <span><CloudRain size={13} /> {conditions.rain ? 'WET 82%' : 'DRY 06%'}</span>
        <span><AudioLines size={13} /> WIND 11</span>
      </div>
      <button className="icon-button audio-toggle" onClick={toggleAudio} aria-label="Toggle engine audio" title="Toggle synthesized engine audio">
        {audioEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
      </button>
    </header>
  )
}

function TimingTower() {
  const cars = useRaceStore((state) => state.cars)
  const selectedId = useRaceStore((state) => state.selectedCarId)
  const selectCar = useRaceStore((state) => state.selectCar)
  return (
    <aside className="timing-tower panel-glass">
      <div className="panel-header">
        <div><span className="eyebrow">LIVE TIMING</span><strong>OVERALL</strong></div>
        <span className="tower-lap">LAP {cars[0].lap}</span>
      </div>
      <div className="timing-columns"><span>POS / CAR</span><span>GAP</span></div>
      <div className="timing-list">
        {cars.map((car) => (
          <button
            key={car.id}
            className={`timing-row ${selectedId === car.id ? 'is-selected' : ''}`}
            onClick={() => selectCar(car.id)}
            data-testid={`car-${car.number}`}
          >
            <span className="position">{car.position}</span>
            <span className="livery-rail" style={{ background: car.color }} />
            <span className="car-identity">
              <span><b>{car.number}</b><em className={car.class === 'HYPERCAR' ? 'class-hyp' : 'class-gt'}>{car.class === 'HYPERCAR' ? 'HYP' : 'GT3'}</em></span>
              <small>{car.driverCode} · {car.team}</small>
            </span>
            <span className="timing-gap">
              <b>{formatGap(car.gapSeconds, car.position)}</b>
              <small>{formatLapTime(car.lastLap)}</small>
            </span>
            <span className="compound-dot" title={car.tireCompound} style={{ background: compoundColor(car.tireCompound) }} />
            {car.pitPhase !== 'RUNNING' && <span className="pit-badge">PIT</span>}
          </button>
        ))}
      </div>
      <div className="tower-footer"><span><StatusDot active tone="purple" /> PURPLE</span><span><StatusDot active tone="green" /> PERSONAL</span></div>
    </aside>
  )
}

function Meter({ label, value, display, tone = 'cyan', warning = false }: { label: string, value: number, display: string, tone?: string, warning?: boolean }) {
  return (
    <div className={`metric-meter ${warning ? 'is-warning' : ''}`}>
      <div><span>{label}</span><b>{display}</b></div>
      <div className="meter-track"><span className={`meter-fill meter-fill--${tone}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  )
}

function CompoundSelector({ current, disabled }: { current: TireCompound, disabled: boolean }) {
  const setCompound = useRaceStore((state) => state.setPlannedCompound)
  const compounds: TireCompound[] = ['SOFT', 'MEDIUM', 'HARD', 'WET']
  return (
    <div className="compound-selector">
      {compounds.map((compound) => (
        <button
          key={compound}
          disabled={disabled}
          className={current === compound ? 'is-selected' : ''}
          onClick={() => setCompound(compound)}
          title={`${compound} tire`}
        >
          <span style={{ background: compoundColor(compound) }} />
          {compound.slice(0, 1)}
        </button>
      ))}
    </div>
  )
}

function PitSequence({ phase, elapsed, progress }: { phase: CarState['pitPhase'], elapsed: number, progress: number }) {
  const phases: { key: CarState['pitPhase'], label: string }[] = [
    { key: 'REQUESTED', label: 'REQUEST' },
    { key: 'ENTRY', label: 'ENTRY' },
    { key: 'BOX', label: 'BOX' },
    { key: 'SERVICE', label: 'SERVICE' },
    { key: 'RELEASE', label: 'RELEASE' },
    { key: 'EXIT', label: 'EXIT' }
  ]
  const index = phases.findIndex((item) => item.key === phase)
  return (
    <div className="pit-sequence">
      <div className="pit-sequence-top"><span>{phase === 'REQUESTED' ? 'PIT REQUEST QUEUED' : 'LIVE PIT SEQUENCE'}</span><b>{elapsed.toFixed(1)}<small>S</small></b></div>
      <div className="phase-track">
        {phases.map((item, itemIndex) => (
          <div key={item.key} className={`${itemIndex < index ? 'is-complete' : ''} ${itemIndex === index ? 'is-active' : ''}`}>
            <span><i style={itemIndex === index ? { width: `${progress * 100}%` } : undefined} /></span>
            <small>{item.label}</small>
          </div>
        ))}
      </div>
    </div>
  )
}

function TelemetryPanel() {
  const selected = useRaceStore((state) => state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0])
  const conditions = useRaceStore((state) => state.conditions)
  const callPit = useRaceStore((state) => state.callPit)
  const pitActive = selected.pitPhase !== 'RUNNING'
  return (
    <aside className="telemetry-panel panel-glass">
      <div className="selected-car-header">
        <div className="selected-number" style={{ borderColor: selected.color }}><span>{selected.number}</span><small>{selected.class === 'HYPERCAR' ? 'HYPERCAR' : 'LMGT3'}</small></div>
        <div className="selected-driver"><span className="eyebrow">SELECTED CAR · P{selected.position}</span><strong>{selected.driver}</strong><small>{selected.team} · P{selected.classPosition} CLASS</small></div>
        <div className="live-indicator"><StatusDot active tone={pitActive ? 'yellow' : 'green'} /> {phaseLabel(selected.pitPhase)}</div>
      </div>

      <div className="primary-telemetry">
        <div className="speed-readout"><span>SPEED</span><strong>{Math.round(selected.speed)}</strong><small>KM/H</small></div>
        <div className="gear-readout"><span>GEAR</span><strong>{selected.gear === 0 ? 'N' : selected.gear}</strong></div>
        <div className="rpm-readout"><span>RPM</span><strong>{Math.round(selected.rpm)}</strong><div className="rpm-leds">{Array.from({ length: 12 }, (_, index) => <i key={index} className={index < selected.rpm / 780 ? 'is-on' : ''} />)}</div></div>
      </div>

      <div className="input-bars">
        <Meter label="THROTTLE" value={selected.throttle} display={`${Math.round(selected.throttle)}%`} tone="green" />
        <Meter label="BRAKE" value={selected.brake} display={`${Math.round(selected.brake)}%`} tone="red" />
      </div>

      <div className="lap-grid">
        <div><span>LAST LAP</span><b>{formatLapTime(selected.lastLap)}</b></div>
        <div><span>BEST LAP</span><b className={conditions.fastestLapUntil > useRaceStore.getState().elapsed ? 'purple' : ''}>{formatLapTime(selected.bestLap)}</b></div>
        <div><span>S1</span><b>{formatSector(selected.sectors[0])}</b></div>
        <div><span>S2</span><b>{formatSector(selected.sectors[1])}</b></div>
        <div><span>S3</span><b>{formatSector(selected.sectors[2])}</b></div>
        <div><span>GAP</span><b>{formatGap(selected.gapSeconds, selected.position)}</b></div>
      </div>

      <div className="systems-grid">
        <Meter label="FUEL" value={selected.fuel} display={`${selected.fuel.toFixed(1)}%`} tone="green" warning={selected.fuel < 20} />
        <Meter label="ERS / ENERGY" value={selected.energy} display={`${Math.round(selected.energy)}%`} tone="blue" warning={selected.energy < 27} />
        <Meter label={`TIRE WEAR · ${selected.tireAgeLaps}L`} value={selected.tireWear} display={`${Math.round(selected.tireWear)}%`} tone="yellow" warning={selected.tireWear > 62} />
        <Meter label="BRAKE TEMP" value={selected.brakeTemp / 8.5} display={`${Math.round(selected.brakeTemp)}°C`} tone="orange" warning={selected.brakeTemp > 735} />
        <Meter label="ENGINE TEMP" value={selected.engineTemp / 1.15} display={`${Math.round(selected.engineTemp)}°C`} tone="cyan" warning={selected.engineTemp > 105} />
      </div>

      <div className="warning-stack">
        {selected.warnings.length ? selected.warnings.map((warning) => <span key={warning}><ShieldAlert size={12} /> {warning}</span>) : <span className="nominal"><StatusDot active tone="green" /> SYSTEMS NOMINAL</span>}
      </div>

      {pitActive && <PitSequence phase={selected.pitPhase} elapsed={selected.pitElapsed} progress={phaseProgress(selected)} />}

      <div className="service-plan">
        <div className="service-plan-copy"><span className="eyebrow">NEXT SERVICE</span><b>{conditions.rain ? 'WET WEATHER' : `${selected.plannedCompound} TIRE SET`}</b><small>Fuel target 94% · Energy target 96%</small></div>
        <CompoundSelector current={selected.plannedCompound} disabled={pitActive || conditions.rain} />
      </div>
      <button
        className={`call-pit-button ${pitActive ? 'is-active' : ''}`}
        onClick={callPit}
        data-testid="call-pit"
      >
        <Wrench size={17} />
        <span>{pitActive ? `PIT: ${phaseLabel(selected.pitPhase)}` : 'CALL PIT STOP'}<small>{pitActive ? `${selected.pitElapsed.toFixed(1)} SECONDS` : `CAR ${selected.number} · BOX THIS LAP`}</small></span>
      </button>
    </aside>
  )
}

function RadioFeed() {
  const radio = useRaceStore((state) => state.radio)
  return (
    <section className="radio-feed panel-glass">
      <div className="panel-header compact"><div><span className="eyebrow">TEAM RADIO</span><strong>LIVE COMMS</strong></div><Radio size={15} /></div>
      <div className="radio-messages">
        {radio.slice(-4).reverse().map((message, index) => (
          <div key={message.id} className={`radio-message tone-${message.tone} ${index === 0 ? 'is-latest' : ''}`}>
            <span className="radio-time">{formatRadioTime(message.time)}</span>
            <div><b>{message.source}{message.carNumber ? ` · ${message.carNumber}` : ''}</b><p>{message.text}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

const cameraOptions: { mode: CameraMode, label: string, short: string, icon: typeof Camera }[] = [
  { mode: 'pitwall', label: 'Pit Wall View', short: 'PIT WALL', icon: Headphones },
  { mode: 'trackside', label: 'Trackside View', short: 'TRACKSIDE', icon: Camera },
  { mode: 'pitstop', label: 'Pit Stop View', short: 'PIT BOX', icon: Wrench },
  { mode: 'onboard', label: 'Onboard View', short: 'ONBOARD', icon: Navigation },
  { mode: 'free', label: 'Free Inspect View', short: 'INSPECT', icon: Rotate3D }
]

function CommandDeck() {
  const mode = useRaceStore((state) => state.cameraMode)
  const setMode = useRaceStore((state) => state.setCameraMode)
  const focus = useRaceStore((state) => state.focusSelectedCar)
  const conditions = useRaceStore((state) => state.conditions)
  const toggle = useRaceStore((state) => state.toggleCondition)
  const fastest = useRaceStore((state) => state.triggerFastestLap)
  return (
    <nav className="command-deck panel-glass">
      <div className="command-group camera-group">
        <span className="command-label">CAMERA</span>
        <div className="command-buttons">
          {cameraOptions.map((option) => {
            const Icon = option.icon
            return <button key={option.mode} title={option.label} className={mode === option.mode ? 'is-active' : ''} onClick={() => setMode(option.mode)} data-testid={`camera-${option.mode}`}><Icon size={15} /><span>{option.short}</span></button>
          })}
          <button title="Focus on selected car" onClick={focus}><Crosshair size={15} /><span>FOCUS CAR</span></button>
        </div>
      </div>
      <div className="deck-divider" />
      <div className="command-group event-group">
        <span className="command-label">RACE CONTROL</span>
        <div className="command-buttons">
          <button className={conditions.night ? 'is-active' : ''} onClick={() => toggle('night')} data-testid="toggle-night">{conditions.night ? <Moon size={15} /> : <Sun size={15} />}<span>NIGHT</span></button>
          <button className={conditions.rain ? 'is-active blue' : ''} onClick={() => toggle('rain')} data-testid="toggle-rain"><CloudRain size={15} /><span>RAIN</span></button>
          <button className={conditions.yellow ? 'is-active yellow' : ''} onClick={() => toggle('yellow')} data-testid="toggle-yellow"><Flag size={15} /><span>YELLOW</span></button>
          <button className={conditions.safetyCar ? 'is-active yellow' : ''} onClick={() => toggle('safetyCar')} data-testid="toggle-safety"><ShieldAlert size={15} /><span>SAFETY CAR</span></button>
          <button onClick={fastest} data-testid="fastest-lap"><Sparkles size={15} /><span>FASTEST LAP</span></button>
          <button className={conditions.pitWindow ? 'is-active green' : ''} onClick={() => toggle('pitWindow')} data-testid="toggle-pit-window"><Timer size={15} /><span>PIT WINDOW</span></button>
        </div>
      </div>
    </nav>
  )
}

function OnboardFullOverlay() {
  const mode = useRaceStore((state) => state.cameraMode)
  const car = useRaceStore((state) => state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0])
  if (mode !== 'onboard') return null
  return (
    <div className="onboard-full-overlay">
      <div className="onboard-top"><span><Eye size={14} /> LIVE ONBOARD</span><b>CAR {car.number} · {car.driverCode} · P{car.position}</b></div>
      <div className="onboard-reticle"><i /><i /></div>
      <div className="onboard-bottom">
        <div><span>GEAR</span><strong>{car.gear === 0 ? 'N' : car.gear}</strong></div>
        <div><span>SPEED</span><strong>{Math.round(car.speed)}<small> KM/H</small></strong></div>
        <div><span>RPM</span><strong>{Math.round(car.rpm)}</strong></div>
        <div className="ob-bar"><span>THROTTLE</span><i><b style={{ width: `${car.throttle}%` }} /></i></div>
        <div className="ob-bar brake"><span>BRAKE</span><i><b style={{ width: `${car.brake}%` }} /></i></div>
        <div><span>ENERGY</span><strong>{Math.round(car.energy)}<small>%</small></strong></div>
      </div>
    </div>
  )
}

function MobileSelectedStrip() {
  const car = useRaceStore((state) => state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0])
  const callPit = useRaceStore((state) => state.callPit)
  return (
    <div className="mobile-selected-strip panel-glass">
      <div><span style={{ borderColor: car.color }}>{car.number}</span><b>{car.driverCode}</b><small>P{car.position}</small></div>
      <div><small>SPEED</small><b>{Math.round(car.speed)}</b></div>
      <div><small>GEAR</small><b>{car.gear === 0 ? 'N' : car.gear}</b></div>
      <div><small>FUEL</small><b>{Math.round(car.fuel)}%</b></div>
      <div><small>TIRE</small><b style={{ color: compoundColor(car.tireCompound) }}>{car.tireCompound.slice(0, 1)} {Math.round(car.tireWear)}%</b></div>
      <button onClick={callPit}><Wrench size={14} />{car.pitPhase === 'RUNNING' ? 'BOX' : car.pitPhase}</button>
    </div>
  )
}

export function RainLens() {
  const rain = useRaceStore((state) => state.conditions.rain)
  if (!rain) return null
  return (
    <div className="rain-lens" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => <i key={index} style={{ left: `${(index * 37) % 97}%`, top: `${(index * 53) % 84}%`, animationDelay: `${(index % 7) * -0.31}s`, transform: `scale(${0.55 + (index % 5) * 0.18})` }} />)}
    </div>
  )
}

export function HUD() {
  const mode = useRaceStore((state) => state.cameraMode)
  return (
    <div className={`hud ${mode === 'onboard' ? 'is-onboard' : ''}`}>
      <TopBar />
      <TimingTower />
      <TelemetryPanel />
      <RadioFeed />
      <CommandDeck />
      <MobileSelectedStrip />
      <OnboardFullOverlay />
      <div className="screen-vignette" />
      <div className="scanlines" />
    </div>
  )
}
