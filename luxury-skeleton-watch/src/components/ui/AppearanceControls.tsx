import type { CaseFinish, StrapColor, WatchSettings } from '../../types'
import { finishes, straps } from './controlPanelOptions'

interface AppearanceControlsProps {
  settings: WatchSettings
  onFinishChange: (finish: CaseFinish) => void
  onStrapChange: (color: StrapColor) => void
}

export function AppearanceControls({ settings, onFinishChange, onStrapChange }: AppearanceControlsProps) {
  return (
    <>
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
    </>
  )
}
