import { getInteractionAvailability } from '../game/availability'
import { INTERACTIONS } from '../game/objects'
import { selectActiveCharacter, selectSelectedObject, useGameStore } from '../game/store'
import { PuffcoPanel } from './PuffcoPanel'

export const ObjectPanel = () => {
  const object = useGameStore(selectSelectedObject)
  const character = useGameStore(selectActiveCharacter)
  const totalMinutes = useGameStore((state) => state.totalMinutes)
  const billsDue = useGameStore((state) => state.billsDue)
  const buildMode = useGameStore((state) => state.buildMode)
  const placement = useGameStore((state) => state.buildPlacement)
  const queueInteraction = useGameStore((state) => state.queueInteraction)
  const setToast = useGameStore((state) => state.setToast)
  const moveSelectedObject = useGameStore((state) => state.moveSelectedObject)
  const sellSelectedObject = useGameStore((state) => state.sellSelectedObject)

  if (!object) {
    return (
      <div className="inspector-content object-panel empty-object" data-testid="object-panel">
        <div className="empty-orb">◇</div>
        <h2>{buildMode ? 'Pick a placed object' : 'Select an object'}</h2>
        <p>{buildMode ? 'Select furniture to move or sell it, or choose something new from the catalog.' : 'Click furniture in the loft to inspect its state and queue real interactions.'}</p>
        <div className="control-hint"><kbd>Double click</kbd><span>Default interaction</span></div>
        <div className="control-hint"><kbd>Esc</kbd><span>Close selection</span></div>
      </div>
    )
  }

  const interactions = INTERACTIONS[object.type]
  const requestAction = (interactionId: string) => {
    if (interactionId === 'customizeLed') {
      document.querySelector('.led-picker')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      return
    }
    const result = queueInteraction(character.id, object.id, interactionId)
    if (result.warning) {
      if (window.confirm(result.warning)) queueInteraction(character.id, object.id, interactionId, { forceWarning: true })
      return
    }
    if (!result.ok && result.reason) setToast(result.reason, 'warning')
  }

  const stateSummary = [
    object.state.on !== undefined ? (object.state.on ? 'On' : 'Off') : null,
    object.state.dirty !== undefined ? (object.state.dirty ? 'Dirty' : 'Clean') : null,
    object.state.made !== undefined ? (object.state.made ? 'Made' : 'Unmade') : null,
    object.state.plantHealth !== undefined ? `Plant health ${Math.round(object.state.plantHealth)}` : null,
  ].filter(Boolean)

  return (
    <div className="inspector-content object-panel" data-testid="object-panel">
      <header className="object-hero">
        <span className={`object-icon type-${object.type}`}>{object.type === 'erig' ? '◉' : object.type === 'plant' ? '⌁' : '◇'}</span>
        <div>
          <span className="eyebrow">Selected object</span>
          <h2>{object.name}</h2>
          <p>{object.description}</p>
        </div>
      </header>
      {stateSummary.length > 0 && <div className="object-state-row">{stateSummary.map((summary) => <span key={summary}>{summary}</span>)}</div>}

      {object.type === 'erig' && <PuffcoPanel object={object} />}

      {buildMode ? (
        <section className="build-object-actions">
          <h3>Build controls</h3>
          <p>{object.sellable ? `Move freely or sell for a $${Math.round(object.cost * 0.55)} refund.` : 'This is a built-in fixture. It can be inspected, but not sold or freely moved.'}</p>
          <div className="button-row">
            <button onClick={moveSelectedObject} disabled={!object.sellable || Boolean(placement)}>Move</button>
            <button className="danger-button" onClick={() => {
              if (window.confirm(`Sell ${object.name} for $${Math.round(object.cost * 0.55)}?`)) sellSelectedObject()
            }} disabled={!object.sellable}>Sell</button>
          </div>
        </section>
      ) : (
        <section className="interaction-list">
          <div className="section-heading"><h3>Interactions</h3><span>For {character.name}</span></div>
          {interactions.map((interaction) => {
            const availability = getInteractionAvailability(character, object, interaction.id, totalMinutes, billsDue)
            const customLed = interaction.id === 'customizeLed'
            return (
              <button
                key={interaction.id}
                className={`interaction-button ${availability.warning ? 'has-warning' : ''}`}
                onClick={() => requestAction(interaction.id)}
                disabled={!availability.available}
                title={availability.reason ?? availability.warning ?? interaction.description}
                data-testid={`interaction-${interaction.id}`}
              >
                <span className="interaction-glyph">{customLed ? '✦' : interaction.default ? '→' : '+'}</span>
                <span><strong>{interaction.label}</strong><small>{availability.reason ?? availability.warning ?? interaction.description}</small></span>
                <em>{customLed ? 'Choose' : `${interaction.duration}m`}</em>
              </button>
            )
          })}
        </section>
      )}
    </div>
  )
}
