import { partCatalog } from '../../data/partCatalog'
import { useAircraftStore } from '../../store/aircraftStore'

export function PartTooltip() {
  const hovered = useAircraftStore((state) => state.hoveredPart)
  const pointer = useAircraftStore((state) => state.pointer)
  if (!hovered || !partCatalog[hovered]) return null
  const part = partCatalog[hovered]
  const left = Math.min(window.innerWidth - 220, pointer.x + 16)
  const top = Math.min(window.innerHeight - 85, pointer.y + 16)
  return (
    <div className="part-tooltip" style={{ left, top }}>
      <small>{part.system}</small><strong>{part.label}</strong><span>Tap to inspect</span>
    </div>
  )
}

export function SelectionPanel() {
  const selected = useAircraftStore((state) => state.selectedPart)
  const selectPart = useAircraftStore((state) => state.selectPart)
  if (!selected || !partCatalog[selected]) return null
  const part = partCatalog[selected]
  return (
    <aside className="selection-panel">
      <button type="button" onClick={() => selectPart(null)} aria-label="Close component details">×</button>
      <small>{part.system}</small>
      <h2>{part.label}</h2>
      <p>{part.description}</p>
      <div><span>TECHNICAL NOTE</span><strong>{part.spec}</strong></div>
    </aside>
  )
}
