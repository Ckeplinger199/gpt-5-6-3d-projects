import { useGameStore } from '../game/store'
import type { Character } from '../game/types'

export const ActionQueue = ({ character }: { character: Character }) => {
  const cancelCurrentAction = useGameStore((state) => state.cancelCurrentAction)
  const clearQueue = useGameStore((state) => state.clearQueue)
  const removeQueuedAction = useGameStore((state) => state.removeQueuedAction)
  const current = character.currentAction
  const progress = current ? Math.max(0, Math.min(100, (1 - current.remaining / current.duration) * 100)) : 0

  return (
    <section className="panel-section action-section">
      <div className="section-heading">
        <h3>Action queue</h3>
        {character.queue.length > 0 && <button className="text-button" onClick={() => clearQueue(character.id)}>Clear queued</button>}
      </div>
      {current ? (
        <div className="current-action-card">
          <div>
            <span className={`status-dot ${current.status}`} />
            <strong>{current.label}</strong>
            <small>{current.status === 'walking' ? 'Walking there' : `${Math.ceil(current.remaining)} game min left`}</small>
          </div>
          <button className="icon-button" aria-label="Cancel current action" title="Cancel current action" onClick={() => cancelCurrentAction(character.id)}>×</button>
          <div className="action-progress"><span style={{ width: `${current.status === 'walking' ? 8 : progress}%` }} /></div>
        </div>
      ) : (
        <div className="empty-state compact">Idle. Autonomy may choose something sensible.</div>
      )}
      {character.queue.length > 0 && (
        <ol className="queue-list">
          {character.queue.map((action, index) => (
            <li key={action.id}>
              <span>{index + 1}</span>
              <div><strong>{action.label}</strong><small>{action.source === 'autonomy' ? 'Autonomous' : 'Player queued'}</small></div>
              <button className="icon-button" aria-label={`Remove ${action.label}`} onClick={() => removeQueuedAction(character.id, action.id)}>×</button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
