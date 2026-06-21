import { lazy, Suspense, useEffect, useState } from 'react'
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary'
import { installWindowHooks } from './engine/window-hooks'
import { BottomDock } from './ui/BottomDock'
import { ControlPanel } from './ui/ControlPanel'
import { MobileToolbar, type MobilePanel } from './ui/MobileToolbar'
import { TelemetryPanel } from './ui/TelemetryPanel'
import { TopBar } from './ui/TopBar'

const EngineScene = lazy(() =>
  import('./scene/EngineScene').then((module) => ({ default: module.EngineScene })),
)

const COMPACT_MEDIA = '(max-width: 1100px), (max-height: 620px)'

export default function App() {
  const [activePanel, setActivePanel] = useState<MobilePanel | null>(null)
  const [compact, setCompact] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(COMPACT_MEDIA).matches,
  )

  useEffect(() => {
    installWindowHooks()
  }, [])

  useEffect(() => {
    const media = window.matchMedia(COMPACT_MEDIA)
    const update = () => {
      setCompact(media.matches)
      if (!media.matches) setActivePanel(null)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!activePanel) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePanel(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activePanel])

  const togglePanel = (panel: MobilePanel) => {
    setActivePanel((current) => current === panel ? null : panel)
  }

  return (
    <main className={`app-shell ${activePanel ? 'has-open-panel' : ''}`}>
      <WebGLErrorBoundary>
        <Suspense fallback={<SceneLoadingState />}>
          <EngineScene />
        </Suspense>
      </WebGLErrorBoundary>

      {compact && activePanel && (
        <button
          className="panel-scrim"
          type="button"
          aria-label="Close open panel"
          onClick={() => setActivePanel(null)}
        />
      )}

      <div className="hud-layout">
        <TopBar />
        <ControlPanel
          compact={compact}
          isOpen={!compact || activePanel === 'controls'}
          onClose={() => setActivePanel(null)}
        />
        <TelemetryPanel
          compact={compact}
          isOpen={!compact || activePanel === 'telemetry'}
          onClose={() => setActivePanel(null)}
        />
        <BottomDock
          compact={compact}
          isOpen={!compact || activePanel === 'tools'}
          onClose={() => setActivePanel(null)}
        />
      </div>

      {compact && <MobileToolbar activePanel={activePanel} onSelect={togglePanel} />}
      <div className="corner-coordinate top-left">LAB / PU-053</div>
      <div className="corner-coordinate top-right">REAL-TIME MECHANICAL MODEL</div>
    </main>
  )
}

function SceneLoadingState() {
  return (
    <div className="scene-shell scene-loading" role="status" aria-live="polite">
      <div className="loading-ring" aria-hidden="true" />
      <span>INITIALIZING PU-053 DIGITAL TWIN</span>
    </div>
  )
}
