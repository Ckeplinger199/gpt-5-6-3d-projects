import { MAX_HOUSEHOLD_SIZE } from '../game/characterCreator'
import { getNeedsAverage } from '../game/needs'
import { useGameStore } from '../game/store'
import { HighMeter } from './HighMeter'

export const HouseholdPanel = () => {
  const characters = useGameStore((state) => state.characters)
  const selectedId = useGameStore((state) => state.selectedCharacterId)
  const selectCharacter = useGameStore((state) => state.selectCharacter)
  const openCreator = useGameStore((state) => state.openCharacterCreator)
  const ids = Object.keys(characters)

  return (
    <aside className="household-panel glass-panel" aria-label="Household">
      <div className="panel-title-row">
        <div><span className="eyebrow">Household</span><h2>Loftmates</h2></div>
        <span className="occupancy">{ids.length}/{MAX_HOUSEHOLD_SIZE} adults · 21+</span>
      </div>
      <div className="household-list">
        {ids.map((id) => {
          const character = characters[id]
          const average = getNeedsAverage(character.needs)
          return (
            <button
              key={id}
              className={`household-card ${selectedId === id ? 'is-selected' : ''}`}
              onClick={() => selectCharacter(id)}
              data-testid={`character-${id}`}
            >
              <span className="portrait" style={{ '--portrait-color': character.color, '--portrait-accent': character.accent } as React.CSSProperties}>
                <i className={`portrait-hair hair-${character.appearance.hairStyle}`} style={{ background: character.hair }} />
                <i className="portrait-face" style={{ background: character.skin }} />
              </span>
              <span className="household-card-main">
                <span className="card-title"><strong>{character.name}</strong><em>{character.mood}</em></span>
                <span className="current-line">{character.currentAction?.label ?? 'Idle · choosing their next move'}</span>
                <HighMeter character={character} compact />
                <span className="needs-summary"><i style={{ width: `${average}%` }} /> Needs {Math.round(average)} · {character.autonomy ? 'Auto' : 'Manual'}</span>
              </span>
            </button>
          )
        })}
      </div>
      <button className="add-household-button" onClick={() => openCreator()} data-testid="open-character-creator">
        <span>＋</span>
        <span><strong>Create a resident</strong><small>{ids.length >= MAX_HOUSEHOLD_SIZE ? 'Household full · replace a loftmate' : `${MAX_HOUSEHOLD_SIZE - ids.length} open household slot${MAX_HOUSEHOLD_SIZE - ids.length === 1 ? '' : 's'}`}</small></span>
      </button>
    </aside>
  )
}
