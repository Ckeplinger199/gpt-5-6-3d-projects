import { formatClock, getDay } from '../game/utils'
import { useGameStore, type GameSpeed } from '../game/store'

const speeds: Array<{ value: GameSpeed; label: string; glyph: string }> = [
  { value: 0, label: 'Pause', glyph: 'Ⅱ' },
  { value: 1, label: '1×', glyph: '▶' },
  { value: 2, label: '2×', glyph: '▶▶' },
  { value: 4, label: '4×', glyph: '▶▶▶' },
]

export const TopBar = () => {
  const totalMinutes = useGameStore((state) => state.totalMinutes)
  const speed = useGameStore((state) => state.speed)
  const money = useGameStore((state) => state.money)
  const billsDue = useGameStore((state) => state.billsDue)
  const buildMode = useGameStore((state) => state.buildMode)
  const setSpeed = useGameStore((state) => state.setSpeed)
  const saveGame = useGameStore((state) => state.saveGame)
  const loadGame = useGameStore((state) => state.loadGame)
  const resetGame = useGameStore((state) => state.resetGame)
  const toggleBuildMode = useGameStore((state) => state.toggleBuildMode)
  const setSettingsOpen = useGameStore((state) => state.setSettingsOpen)
  const setHelpOpen = useGameStore((state) => state.setHelpOpen)
  const openCreator = useGameStore((state) => state.openCharacterCreator)

  return (
    <header className="top-bar glass-panel">
      <div className="brand-lockup">
        <span className="brand-mark">NL</span>
        <div><h1>NEON LOFT LIFE</h1><small>Urban life simulation</small></div>
      </div>
      <div className="clock-block" data-testid="game-clock">
        <span>Day {getDay(totalMinutes)}</span>
        <strong>{formatClock(totalMinutes)}</strong>
        {billsDue && <em>Bills due</em>}
      </div>
      <div className="speed-controls" aria-label="Game speed">
        {speeds.map((item) => (
          <button
            key={item.value}
            className={speed === item.value ? 'active' : ''}
            onClick={() => setSpeed(item.value)}
            aria-label={item.label}
            title={`${item.label} · keyboard ${item.value === 0 ? 1 : item.value === 1 ? 2 : item.value === 2 ? 3 : 4}`}
            data-testid={`speed-${item.value}`}
          >
            <span>{item.glyph}</span><small>{item.label}</small>
          </button>
        ))}
      </div>
      <div className="money-block" data-testid="money">
        <span>Household</span>
        <strong>${Math.round(money).toLocaleString()}</strong>
      </div>
      <nav className="top-actions">
        <button onClick={() => openCreator()} title="Create or replace a resident" data-testid="creator-button"><span>♙</span><small>Create</small></button>
        <button className={buildMode ? 'active' : ''} onClick={toggleBuildMode} title="Build / Buy (B)" data-testid="build-toggle"><span>▦</span><small>Build</small></button>
        <button onClick={saveGame} title="Save to local storage" data-testid="save-button"><span>↓</span><small>Save</small></button>
        <button onClick={loadGame} title="Load local save" data-testid="load-button"><span>↑</span><small>Load</small></button>
        <button onClick={() => {
          if (window.confirm('Reset the household, loft, economy, High meters, and achievements?')) resetGame()
        }} title="Reset game" data-testid="reset-button"><span>↺</span><small>Reset</small></button>
        <button onClick={() => setHelpOpen(true)} title="Controls and help"><span>?</span><small>Help</small></button>
        <button onClick={() => setSettingsOpen(true)} title="Settings" data-testid="settings-button"><span>⚙</span><small>Settings</small></button>
      </nav>
    </header>
  )
}
