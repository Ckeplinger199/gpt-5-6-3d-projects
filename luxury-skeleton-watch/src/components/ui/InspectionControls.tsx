import { inspectionTargets } from './controlPanelOptions'

interface InspectionControlsProps {
  onInspectPart: (id: string) => void
}

export function InspectionControls({ onInspectPart }: InspectionControlsProps) {
  return (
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
  )
}
