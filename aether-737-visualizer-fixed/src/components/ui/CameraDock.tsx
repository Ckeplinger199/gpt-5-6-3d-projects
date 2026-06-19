import { useAircraftStore } from '../../store/aircraftStore'
import type { CameraView } from '../../types'

const cameraViews: Array<{ id: CameraView; label: string; code: string }> = [
  { id: 'front-quarter', label: 'Front ¾', code: 'F3' },
  { id: 'rear-quarter', label: 'Rear ¾', code: 'R3' },
  { id: 'side-profile', label: 'Profile', code: 'SP' },
  { id: 'top-down', label: 'Top', code: 'TD' },
  { id: 'cockpit', label: 'Cockpit', code: 'CP' },
  { id: 'cabin', label: 'Cabin', code: 'CB' },
  { id: 'engine', label: 'Engine', code: 'EN' },
  { id: 'landing-gear', label: 'Gear', code: 'LG' },
]

export function CameraDock() {
  const current = useAircraftStore((state) => state.cameraView)
  const setCameraView = useAircraftStore((state) => state.setCameraView)
  const resetCamera = useAircraftStore((state) => state.resetCamera)
  const panelOpen = useAircraftStore((state) => state.controlPanelOpen)
  return (
    <nav className={`camera-dock ${panelOpen ? 'is-panel-open' : ''}`} aria-label="Camera presets">
      <div className="camera-dock-scroll">
        {cameraViews.map((view) => (
          <button key={view.id} type="button" className={current === view.id ? 'is-active' : ''} onClick={() => setCameraView(view.id)} title={view.label}>
            <span>{view.code}</span><small>{view.label}</small>
          </button>
        ))}
        <button type="button" onClick={resetCamera} title="Reset camera"><span>↺</span><small>Reset</small></button>
      </div>
    </nav>
  )
}
