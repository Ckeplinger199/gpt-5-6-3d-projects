
import { type LucideIcon } from 'lucide-react'
import type { PointerEvent as ReactPointerEvent } from 'react'

export function ToggleRow({
  active,
  label,
  icon: Icon,
  onClick,
}: {
  active: boolean
  label: string
  icon: LucideIcon
  onClick: () => void
}) {
  return (
    <button
      className={`toggle-row ${active ? 'is-active' : ''}`}
      type="button"
      role="switch"
      aria-checked={active}
      onClick={onClick}
    >
      <span className="toggle-row__label">
        <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
        {label}
      </span>
      <span className="switch" aria-hidden="true">
        <span />
      </span>
    </button>
  )
}

export function StreetControlButton({
  code,
  label,
  icon: Icon,
  onStreetKeyChange,
}: {
  code: string
  label: string
  icon: LucideIcon
  onStreetKeyChange: (code: string, active: boolean) => void
}) {
  const setPressed = (event: ReactPointerEvent<HTMLButtonElement>, active: boolean) => {
    event.preventDefault()
    if (active) event.currentTarget.setPointerCapture?.(event.pointerId)
    else if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    onStreetKeyChange(code, active)
  }

  return (
    <button
      className="street-control-button"
      type="button"
      aria-label={label}
      onPointerDown={(event) => setPressed(event, true)}
      onPointerUp={(event) => setPressed(event, false)}
      onPointerCancel={(event) => setPressed(event, false)}
      onLostPointerCapture={() => onStreetKeyChange(code, false)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onStreetKeyChange(code, true)
        }
      }}
      onKeyUp={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onStreetKeyChange(code, false)
      }}
      onBlur={() => onStreetKeyChange(code, false)}
      onContextMenu={(event) => event.preventDefault()}
      data-testid={`street-${code}`}
    >
      <Icon size={19} aria-hidden="true" />
    </button>
  )
}
