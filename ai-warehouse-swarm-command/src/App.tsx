import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import {
  EventTimeline,
  InspectorPanel,
  KpiPanel,
  MobilePanelDock,
  SceneLegend,
  SceneToolbar,
  TopBar,
  type MobilePanel,
} from './components/CommandInterface'
import { SimulationProvider } from './simulation/SimulationContext'

const WarehouseScene = lazy(() => import('./components/WarehouseScene').then((module) => ({
  default: module.WarehouseScene,
})))

function SceneLoading() {
  return (
    <div className="scene-loading" role="status">
      <span />
      <strong>Initializing warehouse twin</strong>
    </div>
  )
}

function App() {
  const [openPanel, setOpenPanel] = useState<MobilePanel | null>(null)
  const [cameraResetToken, setCameraResetToken] = useState(0)

  const closePanel = useCallback(() => setOpenPanel(null), [])
  const togglePanel = useCallback((panel: MobilePanel) => {
    setOpenPanel((current) => current === panel ? null : panel)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closePanel])

  const handleRobotInspect = useCallback(() => {
    if (window.matchMedia('(max-width: 1100px)').matches) setOpenPanel('inspector')
  }, [])

  return (
    <SimulationProvider>
      <main className="app-shell">
        <TopBar />
        <KpiPanel mobileOpen={openPanel === 'operations'} onClose={closePanel} />
        <section className="scene-viewport" aria-label="Interactive 3D warehouse simulator">
          <Suspense fallback={<SceneLoading />}>
            <WarehouseScene cameraResetToken={cameraResetToken} onRobotInspect={handleRobotInspect} />
          </Suspense>
          <SceneToolbar onResetCamera={() => setCameraResetToken((token) => token + 1)} />
          <SceneLegend />
          <div className="scene-hint" aria-hidden="true">Drag to orbit · Scroll to zoom · Right-drag to pan</div>
          <MobilePanelDock openPanel={openPanel} onToggle={togglePanel} />
        </section>
        <InspectorPanel mobileOpen={openPanel === 'inspector'} onClose={closePanel} />
        <EventTimeline mobileOpen={openPanel === 'events'} onClose={closePanel} />
        {openPanel && (
          <button
            className="mobile-panel-backdrop"
            type="button"
            onClick={closePanel}
            aria-label="Close command panel"
          />
        )}
      </main>
    </SimulationProvider>
  )
}

export default App
