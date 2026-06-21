import { Activity, SlidersHorizontal, Wrench } from 'lucide-react'

export type MobilePanel = 'controls' | 'telemetry' | 'tools'

interface MobileToolbarProps {
  activePanel: MobilePanel | null
  onSelect: (panel: MobilePanel) => void
}

const ITEMS: Array<{ key: MobilePanel; label: string; controls: string; icon: React.ReactNode }> = [
  { key: 'controls', label: 'Control', controls: 'engine-control-panel', icon: <SlidersHorizontal size={18} /> },
  { key: 'telemetry', label: 'Data', controls: 'telemetry-panel', icon: <Activity size={18} /> },
  { key: 'tools', label: 'Inspect', controls: 'engineering-tools-panel', icon: <Wrench size={18} /> },
]

export function MobileToolbar({ activePanel, onSelect }: MobileToolbarProps) {
  return (
    <nav className="mobile-toolbar glass-panel" aria-label="Engine lab panels">
      {ITEMS.map((item) => {
        const active = activePanel === item.key
        return (
          <button
            key={item.key}
            type="button"
            className={active ? 'is-active' : ''}
            aria-expanded={active}
            aria-controls={item.controls}
            onClick={() => onSelect(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
