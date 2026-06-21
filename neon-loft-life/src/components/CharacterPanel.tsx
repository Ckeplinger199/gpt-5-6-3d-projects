import { useMemo, useState } from 'react'
import { useGameStore } from '../game/store'
import type { CharacterId, SkillKey } from '../game/types'
import { ActionQueue } from './ActionQueue'
import { HighMeter } from './HighMeter'
import { NeedsPanel } from './NeedsPanel'

const skillLabels: Record<SkillKey, string> = {
  coding: 'Coding',
  cooking: 'Cooking',
  wellness: 'Wellness',
  creativity: 'Creativity',
  social: 'Social',
}

const socialActions = [
  ['chat', 'Chat'],
  ['joke', 'Joke'],
  ['vent', 'Vent'],
  ['comfortCharacter', 'Comfort'],
  ['danceTogether', 'Dance'],
] as const

export const CharacterPanel = () => {
  const character = useGameStore((state) => state.characters[state.selectedCharacterId])
  const characters = useGameStore((state) => state.characters)
  const achievements = useGameStore((state) => state.achievements)
  const toggleAutonomy = useGameStore((state) => state.toggleCharacterAutonomy)
  const queueSocial = useGameStore((state) => state.queueSocial)
  const setToast = useGameStore((state) => state.setToast)
  const openCreator = useGameStore((state) => state.openCharacterCreator)
  const removeCharacter = useGameStore((state) => state.removeCharacter)
  const [subtab, setSubtab] = useState<'needs' | 'skills' | 'social'>('needs')
  const others = useMemo(
    () => (Object.keys(characters) as CharacterId[]).filter((id) => id !== character.id),
    [characters, character.id],
  )
  const unlocked = achievements.filter((achievement) => achievement.unlockedAt !== null)

  return (
    <div className="inspector-content character-panel" data-testid="character-panel">
      <header className="character-hero">
        <div className="hero-avatar" style={{ '--hero-color': character.color, '--hero-accent': character.accent } as React.CSSProperties}>
          <i style={{ background: character.skin }} /><b className={`hair-${character.appearance.hairStyle}`} style={{ background: character.hair }} />
        </div>
        <div className="character-identity">
          <span className="eyebrow">Selected character</span>
          <h2>{character.name}</h2>
          <p>{character.pronouns} · {character.age} · {character.mood}</p>
        </div>
        <button className={`toggle-pill ${character.autonomy ? 'is-on' : ''}`} onClick={() => toggleAutonomy(character.id)} title="Toggle this character’s autonomy">
          {character.autonomy ? 'Auto' : 'Manual'}
        </button>
      </header>

      <div className="character-profile-card">
        <div><span>Aspiration</span><strong>{character.aspiration}</strong></div>
        <p>{character.bio}</p>
        <div className="profile-actions">
          <button onClick={() => openCreator(character.id)}>Customize</button>
          <button
            className="subtle-danger"
            disabled={Object.keys(characters).length <= 1}
            onClick={() => {
              if (!window.confirm(`Move ${character.name} out of the Neon Loft? Their current actions and relationships will be removed.`)) return
              const result = removeCharacter(character.id)
              if (!result.ok && result.reason) setToast(result.reason, 'warning')
            }}
          >Move out</button>
        </div>
      </div>

      <HighMeter character={character} />
      <div className="reaction-card">
        <span>Recent reaction</span>
        <p>{character.recentReaction}</p>
      </div>
      <div className="trait-row">{character.traits.map((trait) => <span key={trait}>{trait}</span>)}</div>

      <div className="subtabs" role="tablist">
        <button className={subtab === 'needs' ? 'active' : ''} onClick={() => setSubtab('needs')}>Needs</button>
        <button className={subtab === 'skills' ? 'active' : ''} onClick={() => setSubtab('skills')}>Skills</button>
        <button className={subtab === 'social' ? 'active' : ''} onClick={() => setSubtab('social')}>Social</button>
      </div>

      {subtab === 'needs' && <NeedsPanel character={character} />}
      {subtab === 'skills' && (
        <div className="skills-list">
          {(Object.keys(skillLabels) as SkillKey[]).map((key) => (
            <div className="skill-row" key={key}>
              <span>{skillLabels[key]}</span>
              <div><i style={{ width: `${character.skills[key] * 10}%` }} /></div>
              <strong>{character.skills[key].toFixed(1)}</strong>
            </div>
          ))}
        </div>
      )}
      {subtab === 'social' && (
        <div className="social-list">
          {others.length === 0 && <div className="empty-state compact">Create another resident to unlock social actions.</div>}
          {others.map((targetId) => {
            const target = characters[targetId]
            const relationship = character.relationships[targetId] ?? 50
            return (
              <div className="social-card" key={targetId}>
                <div className="social-heading">
                  <strong>{target.name}</strong>
                  <span>Relationship {Math.round(relationship)}</span>
                </div>
                <div className="relationship-track"><i style={{ width: `${relationship}%` }} /></div>
                <div className="social-actions">
                  {socialActions.map(([kind, label]) => (
                    <button key={kind} onClick={() => {
                      const result = queueSocial(character.id, targetId, kind)
                      if (!result.ok && result.reason) setToast(result.reason, 'warning')
                    }}>{label}</button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ActionQueue character={character} />
      <section className="achievement-summary">
        <span>Achievements</span>
        <strong>{unlocked.length}/{achievements.length}</strong>
        <p>{unlocked[0]?.name ?? 'Complete a meaningful first action to unlock one.'}</p>
      </section>
    </div>
  )
}
