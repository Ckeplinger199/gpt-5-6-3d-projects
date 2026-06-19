import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CaseFinish, CrownMode, StrapColor, WatchSettings } from '../../types'

interface ControlPanelProps {
  open: boolean
  settings: WatchSettings
  onOpenChange: (open: boolean) => void
  onToggleExploded: () => void
  onTogglePaused: () => void
  onFinishChange: (finish: CaseFinish) => void
  onStrapChange: (color: StrapColor) => void
  onCrownModeChange: (mode: CrownMode) => void
  onSpeedChange: (speed: number) => void
  onTimeOffsetChange: (minutes: number) => void
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
  onInspectPart: (id: string) => void
  onResetCamera: () => void
}

const finishes: Array<{ value: CaseFinish; label: string }> = [
  { value: 'steel', label: 'Steel' },
  { value: 'rose', label: 'Rose' },
  { value: 'dlc', label: 'DLC' },
]

const straps: Array<{ value: StrapColor; label: string; swatch: string }> = [
  { value: 'obsidian', label: 'Obsidian', swatch: '#161616' },
  { value: 'tobacco', label: 'Tobacco', swatch: '#6f3820' },
  { value: 'navy', label: 'Navy', swatch: '#17243a' },
  { value: 'oxblood', label: 'Oxblood', swatch: '#4a171d' },
]

const crownModes: Array<{ value: CrownMode; label: string }> = [
  { value: 'wind', label: 'Wind' },
  { value: 'set', label: 'Set' },
]

const inspectionTargets = [
  { id: 'keyless-works', label: 'Keyless' },
  { id: 'barrel-assembly', label: 'Barrel' },
  { id: 'chronograph-works', label: 'Chrono' },
  { id: 'tourbillon', label: 'Escapement' },
]

function ButtonIcon({ name }: { name: 'explode' | 'pause' | 'play' | 'reframe' }) {
  return (
    <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true">
      {name === 'explode' && (
        <g>
          <path d="M12 3v18" />
          <path d="m8 7 4-4 4 4" />
          <path d="m8 17 4 4 4-4" />
          <path d="M4 12h16" />
          <path d="m7 8-3 4 3 4" />
          <path d="m17 8 3 4-3 4" />
        </g>
      )}
      {name === 'pause' && (
        <g>
          <path d="M8.5 6v12" />
          <path d="M15.5 6v12" />
        </g>
      )}
      {name === 'play' && <path d="M8 5.5v13l10-6.5-10-6.5Z" />}
      {name === 'reframe' && (
        <g>
          <circle cx="12" cy="12" r="6.75" />
          <circle cx="12" cy="12" r="2.25" />
          <path d="M12 2.5v3" />
          <path d="M12 18.5v3" />
          <path d="M2.5 12h3" />
          <path d="M18.5 12h3" />
        </g>
      )}
    </svg>
  )
}

function formatOffset(minutes: number) {
  if (minutes === 0) return 'Local'
  const sign = minutes > 0 ? '+' : '−'
  const absolute = Math.abs(minutes)
  const hours = Math.floor(absolute / 60)
  const remainder = absolute % 60
  return `${sign}${hours}:${String(remainder).padStart(2, '0')}`
}

export function ControlPanel({
  open,
  settings,
  onOpenChange,
  onToggleExploded,
  onTogglePaused,
  onFinishChange,
  onStrapChange,
  onCrownModeChange,
  onSpeedChange,
  onTimeOffsetChange,
  onWind,
  onToggleChronograph,
  onResetChronograph,
  onInspectPart,
  onResetCamera,
}: ControlPanelProps) {
  const [now, setNow] = useState(() => Date.now())
  const [showScrollCue, setShowScrollCue] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [])

  const updateScrollCue = useCallback(() => {
    const body = bodyRef.current
    if (!body || !open) {
      setShowScrollCue(false)
      return
    }
    setShowScrollCue(body.scrollHeight - body.scrollTop - body.clientHeight > 14)
  }, [open])

  useEffect(() => {
    const body = bodyRef.current
    if (!body || !open) return
    const frame = window.requestAnimationFrame(updateScrollCue)
    const observer = new ResizeObserver(updateScrollCue)
    observer.observe(body)
    window.addEventListener('resize', updateScrollCue)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', updateScrollCue)
    }
  }, [open, updateScrollCue])

  const displayedTime = useMemo(() => {
    const date = new Date(now + settings.timeOffsetMinutes * 60_000)
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date)
  }, [now, settings.timeOffsetMinutes])
  const outOfPower = settings.powerReserve <= 0.01
  const movementStopped = settings.paused || outOfPower
  const chronographStatus = settings.chronographRunning
    ? outOfPower
      ? 'Out of power'
      : settings.paused
        ? 'Paused'
        : 'Running'
    : 'Stopped'
  const chronographButtonLabel = settings.chronographRunning
    ? 'Stop'
    : movementStopped
      ? 'Arm'
      : 'Start'
  const crownActionLabel = settings.crownMode === 'wind' ? 'Wind crown · +9%' : 'Set hands · +15 min'
  const beatRate = Math.round(28_800 * settings.mechanicsSpeed)
  const amplitude = movementStopped
    ? 0
    : Math.round(236 + settings.powerReserve * 0.42 - Math.max(0, settings.mechanicsSpeed - 1) * 12)
  const torqueState = outOfPower ? 'Empty' : settings.powerReserve < 28 ? 'Low' : settings.powerReserve > 82 ? 'High' : 'Stable'

  return (
    <aside
      className={`control-panel ${open ? 'is-open' : 'is-closed'} ${showScrollCue ? 'has-scroll-cue' : ''}`}
      aria-label="Watch controls"
    >
      <div className="panel-header">
        {open ? (
          <div className="panel-brand panel-brand-full">
            <span className="eyebrow">Interactive calibre</span>
            <h1>Asterion H-01</h1>
          </div>
        ) : (
          <div className="panel-brand panel-brand-compact" aria-hidden="true">
            <span>H-01</span>
            <strong>Controls</strong>
          </div>
        )}
        <button
          className="panel-toggle"
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-label={open ? 'Hide watch controls' : 'Open watch controls'}
        >
          {open ? 'Hide' : 'Open'}
        </button>
      </div>

      <div
        ref={bodyRef}
        className="panel-body"
        onScroll={updateScrollCue}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="panel-quick">
          <div className="time-readout">
            <span>{displayedTime}</span>
            <small>{formatOffset(settings.timeOffsetMinutes)} offset</small>
          </div>

          <div className="primary-actions">
            <button
              type="button"
              className={settings.exploded ? 'active' : ''}
              aria-pressed={settings.exploded}
              onClick={onToggleExploded}
            >
              <ButtonIcon name="explode" />
              Exploded
            </button>
            <button
              type="button"
              className={settings.paused ? 'active' : ''}
              aria-pressed={settings.paused}
              onClick={onTogglePaused}
            >
              <ButtonIcon name={settings.paused ? 'play' : 'pause'} />
              {settings.paused ? 'Resume' : 'Pause'}
            </button>
            <button type="button" onClick={onResetCamera}>
              <ButtonIcon name="reframe" />
              Reframe
            </button>
          </div>

          <div className="telemetry-strip" aria-label="Live movement telemetry">
            <span>
              <strong>{beatRate.toLocaleString()}</strong>
              <small>vph</small>
            </span>
            <span>
              <strong>{amplitude}</strong>
              <small>deg</small>
            </span>
            <span>
              <strong>{torqueState}</strong>
              <small>torque</small>
            </span>
          </div>
        </div>

        <section className="control-section">
          <div className="section-heading">
            <span>Case finish</span>
            <strong>{finishes.find((finish) => finish.value === settings.finish)?.label}</strong>
          </div>
          <div className="segmented-control">
            {finishes.map((finish) => (
              <button
                key={finish.value}
                type="button"
                className={settings.finish === finish.value ? 'active' : ''}
                aria-pressed={settings.finish === finish.value}
                onClick={() => onFinishChange(finish.value)}
              >
                {finish.label}
              </button>
            ))}
          </div>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <span>Strap</span>
            <strong>{straps.find((strap) => strap.value === settings.strapColor)?.label}</strong>
          </div>
          <div className="swatch-row">
            {straps.map((strap) => (
              <button
                key={strap.value}
                type="button"
                className={settings.strapColor === strap.value ? 'active' : ''}
                aria-label={`${strap.label} strap`}
                aria-pressed={settings.strapColor === strap.value}
                onClick={() => onStrapChange(strap.value)}
              >
                <span style={{ backgroundColor: strap.swatch }} />
              </button>
            ))}
          </div>
        </section>

        <section className="control-section dual-slider-section">
          <div>
            <div className="section-heading">
              <span>Crown mode</span>
              <strong>{settings.crownMode === 'wind' ? 'Winding' : 'Hand-set'}</strong>
            </div>
            <div className="segmented-control mode-control">
              {crownModes.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  className={settings.crownMode === mode.value ? 'active' : ''}
                  aria-pressed={settings.crownMode === mode.value}
                  onClick={() => onCrownModeChange(mode.value)}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <label>
            <span className="section-heading">
              <span>Mechanics speed</span>
              <strong>{settings.mechanicsSpeed.toFixed(2)}×</strong>
            </span>
            <input
              type="range"
              min="0.25"
              max="3"
              step="0.05"
              value={settings.mechanicsSpeed}
              onChange={(event) => onSpeedChange(Number(event.currentTarget.value))}
            />
          </label>

          <label>
            <span className="section-heading">
              <span>Crown time offset</span>
              <strong>{formatOffset(settings.timeOffsetMinutes)}</strong>
            </span>
            <input
              type="range"
              min="-720"
              max="720"
              step="15"
              value={settings.timeOffsetMinutes}
              onChange={(event) => onTimeOffsetChange(Number(event.currentTarget.value))}
            />
          </label>
        </section>

        <section className="control-section reserve-section">
          <div className="section-heading">
            <span>Mainspring reserve</span>
            <strong>{Math.round(settings.powerReserve)}%</strong>
          </div>
          <div className="reserve-meter" aria-label={`${Math.round(settings.powerReserve)} percent power reserve`}>
            <span style={{ width: `${settings.powerReserve}%` }} />
          </div>
          <button type="button" className="full-width action-accent" onClick={onWind}>
            {crownActionLabel}
          </button>
        </section>

        <section className="control-section chronograph-controls">
          <div className="section-heading">
            <span>Chronograph</span>
            <strong>{chronographStatus}</strong>
          </div>
          <div>
            <button
              type="button"
              className={settings.chronographRunning ? 'active' : ''}
              aria-pressed={settings.chronographRunning}
              onClick={onToggleChronograph}
            >
              {chronographButtonLabel}
            </button>
            <button type="button" onClick={onResetChronograph}>Reset</button>
          </div>
        </section>

        <section className="control-section inspection-controls">
          <div className="section-heading">
            <span>Calibre tour</span>
            <strong>Inspect</strong>
          </div>
          <div>
            {inspectionTargets.map((target) => (
              <button key={target.id} type="button" onClick={() => onInspectPart(target.id)}>
                {target.label}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="panel-scroll-cue" aria-hidden={!showScrollCue}>
        <span>More controls below</span>
        <b>↓</b>
      </div>
    </aside>
  )
}
