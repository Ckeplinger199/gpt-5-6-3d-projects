import { useGameStore } from '../game/store'
import type { Settings } from '../game/types'

const settingRows: Array<{ key: keyof Settings; title: string; description: string }> = [
  { key: 'globalAutonomy', title: 'Global autonomy', description: 'Idle characters choose actions from needs, mood, traits, time, and High phase.' },
  { key: 'followSelected', title: 'Follow selected character', description: 'Smoothly center the isometric camera on the active loftmate.' },
  { key: 'wallCutaway', title: 'Wall cutaway', description: 'Hide front walls for a cleaner dollhouse view.' },
  { key: 'showLabels', title: 'World labels', description: 'Show names, moods, and object hover labels in the scene.' },
  { key: 'showNavigationPaths', title: 'Navigation paths', description: 'Draw the selected resident’s live route and interaction destination.' },
  { key: 'reduceMotion', title: 'Reduce motion', description: 'Tone down avatar idle, walk, and interaction animation.' },
  { key: 'compactHud', title: 'Compact HUD', description: 'Tighten panels to preserve more canvas space.' },
]

export const SettingsPanel = () => {
  const open = useGameStore((state) => state.settingsOpen)
  const settings = useGameStore((state) => state.settings)
  const achievements = useGameStore((state) => state.achievements)
  const toggleSetting = useGameStore((state) => state.toggleSetting)
  const setOpen = useGameStore((state) => state.setSettingsOpen)
  if (!open) return null

  return (
    <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="settings-modal glass-panel" onMouseDown={(event) => event.stopPropagation()}>
        <header><div><span className="eyebrow">Simulation</span><h2>Settings & achievements</h2></div><button className="close-button" onClick={() => setOpen(false)}>×</button></header>
        <div className="settings-grid">
          <div className="settings-column">
            <h3>Preferences</h3>
            {settingRows.map((row) => (
              <button key={row.key} className="setting-row" onClick={() => toggleSetting(row.key)}>
                <span><strong>{row.title}</strong><small>{row.description}</small></span>
                <i className={settings[row.key] ? 'is-on' : ''}><b /></i>
              </button>
            ))}
          </div>
          <div className="achievements-column">
            <div className="section-heading"><h3>Achievements</h3><span>{achievements.filter((item) => item.unlockedAt !== null).length}/{achievements.length}</span></div>
            <div className="achievement-list">
              {achievements.map((achievement) => (
                <article key={achievement.id} className={achievement.unlockedAt !== null ? 'unlocked' : ''}>
                  <span>{achievement.unlockedAt !== null ? '✦' : '◇'}</span>
                  <div><strong>{achievement.name}</strong><small>{achievement.description}</small></div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
