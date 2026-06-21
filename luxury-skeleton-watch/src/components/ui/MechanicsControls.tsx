import type { CrownMode, WatchSettings } from '../../types'
import { crownModes, formatOffset } from './controlPanelOptions'

interface MechanicsControlsProps {
  settings: WatchSettings
  crownActionLabel: string
  chronographStatus: string
  chronographButtonLabel: string
  onCrownModeChange: (mode: CrownMode) => void
  onSpeedChange: (speed: number) => void
  onTimeOffsetChange: (minutes: number) => void
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
}

export function MechanicsControls({
  settings,
  crownActionLabel,
  chronographStatus,
  chronographButtonLabel,
  onCrownModeChange,
  onSpeedChange,
  onTimeOffsetChange,
  onWind,
  onToggleChronograph,
  onResetChronograph,
}: MechanicsControlsProps) {
  return (
    <>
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
    </>
  )
}
