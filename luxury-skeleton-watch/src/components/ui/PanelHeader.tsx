interface PanelHeaderProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PanelHeader({ open, onOpenChange }: PanelHeaderProps) {
  return (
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
  )
}
