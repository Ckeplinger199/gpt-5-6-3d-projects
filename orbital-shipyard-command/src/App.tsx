import { lazy, Suspense } from 'react'
import { OperationsHUD } from './components/OperationsHUD'
import { SimulationProvider } from './simulation/SimulationContext'

const SceneRoot = lazy(() =>
  import('./scene/SceneRoot').then((module) => ({ default: module.SceneRoot })),
)

function SceneLoading() {
  return (
    <div className="scene-loading" role="status" aria-live="polite">
      <div className="scene-loading-orbit" aria-hidden="true"><i /><i /><i /></div>
      <strong>INITIALIZING ORBITAL VOLUME</strong>
      <span>Synchronizing drydock telemetry and construction traffic</span>
    </div>
  )
}

export default function App() {
  return (
    <SimulationProvider>
      <main className="app-shell">
        <Suspense fallback={<SceneLoading />}>
          <SceneRoot />
        </Suspense>
        <OperationsHUD />
        <div className="screen-grain" aria-hidden="true" />
      </main>
    </SimulationProvider>
  )
}
