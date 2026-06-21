import { HUD } from './components/HUD'
import { useGameLoop } from './hooks/useGameLoop'
import { useKeyboardControls } from './hooks/useKeyboardControls'
import { GameScene } from './scene/GameScene'

function App() {
  useGameLoop()
  useKeyboardControls()

  return (
    <main className="app-shell">
      <section className="scene-shell" aria-label="Neon Loft Life 3D apartment">
        <GameScene />
      </section>
      <HUD />
    </main>
  )
}

export default App
