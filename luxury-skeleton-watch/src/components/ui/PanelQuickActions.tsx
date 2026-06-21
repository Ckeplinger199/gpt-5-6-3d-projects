import type { WatchSettings } from '../../types'
import { formatOffset } from './controlPanelOptions'

interface PanelQuickActionsProps {
  settings: WatchSettings
  displayedTime: string
  beatRate: number
  amplitude: number
  torqueState: string
  onToggleExploded: () => void
  onTogglePaused: () => void
  onResetCamera: () => void
}

export function PanelQuickActions({
  settings,
  displayedTime,
  beatRate,
  amplitude,
  torqueState,
  onToggleExploded,
  onTogglePaused,
  onResetCamera,
}: PanelQuickActionsProps) {
  return (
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
          <span className="button-icon" aria-hidden="true">↕</span>
          Exploded
        </button>
        <button
          type="button"
          className={settings.paused ? 'active' : ''}
          aria-pressed={settings.paused}
          onClick={onTogglePaused}
        >
          <span className="button-icon" aria-hidden="true">{settings.paused ? '▶' : 'Ⅱ'}</span>
          {settings.paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={onResetCamera}>
          <span className="button-icon" aria-hidden="true">◎</span>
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
  )
}
