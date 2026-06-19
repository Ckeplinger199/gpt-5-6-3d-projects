import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AircraftScene } from './components/scene/AircraftScene'
import { CameraDock } from './components/ui/CameraDock'
import { ControlPanel } from './components/ui/ControlPanel'
import { PartTooltip, SelectionPanel } from './components/ui/PartOverlay'
import { StatusPanel } from './components/ui/StatusPanel'
import { useAircraftStore } from './store/aircraftStore'
import { deriveInspectionMode } from './utils/inspection'
import './styles.css'

class SceneErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('AETHER 738 scene failed:', error, info) }
  render() {
    if (this.state.error) {
      return (
        <div className="scene-error"><span>RENDER SYSTEM OFFLINE</span><h1>The 3D scene could not initialize.</h1><p>{this.state.error.message}</p><button type="button" onClick={() => window.location.reload()}>Reload visualizer</button></div>
      )
    }
    return this.props.children
  }
}

function AppChrome() {
  const panelOpen = useAircraftStore((state) => state.controlPanelOpen)
  const setPanelOpen = useAircraftStore((state) => state.setControlPanelOpen)
  const exploded = useAircraftStore((state) => state.exploded)
  const cutaway = useAircraftStore((state) => state.cutaway)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)
  const modeLabel = inspectionMode === 'engine'
    ? 'PROPULSION / INSPECTION'
    : inspectionMode === 'gear'
      ? 'LANDING GEAR / INSPECTION'
      : exploded
        ? 'EXPLODED ASSEMBLY'
        : cutaway
          ? 'CUTAWAY / INTERNAL'
          : 'AIRFRAME / EXTERIOR'
  return (
    <>
      <header className="brand-lockup"><div className="brand-mark"><i /><i /><i /></div><div><span>AETHER AEROSPACE</span><strong>738 SYSTEMS VISUALIZER</strong></div></header>
      {!panelOpen && <button type="button" className="open-controls" onClick={() => setPanelOpen(true)}><span>☰</span> Systems</button>}
      <div className="mode-chip"><span>{modeLabel}</span><i>PROCEDURAL MODEL</i></div>
      <div className="interaction-hint"><span>Drag to orbit</span><span>Scroll to zoom</span><span>Tap a component</span></div>
      <StatusPanel />
      <button
        type="button"
        className={`control-scrim ${panelOpen ? 'is-visible' : ''}`}
        aria-label="Close systems console"
        tabIndex={-1}
        onClick={() => setPanelOpen(false)}
      />
      <ControlPanel />
      <CameraDock />
      <PartTooltip />
      <SelectionPanel />
    </>
  )
}

export default function App() {
  return (
    <main className="app-shell">
      <div className="scene-viewport"><SceneErrorBoundary><AircraftScene /></SceneErrorBoundary></div>
      <AppChrome />
    </main>
  )
}
