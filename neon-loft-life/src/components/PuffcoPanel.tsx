import { LED_COLORS } from '../game/constants'
import { useGameStore } from '../game/store'
import type { GameObject, LedColorName } from '../game/types'

export const PuffcoPanel = ({ object }: { object: GameObject }) => {
  const rig = object.state.puffco
  const activeCharacter = useGameStore((state) => state.characters[state.selectedCharacterId])
  const characters = useGameStore((state) => state.characters)
  const queueInteraction = useGameStore((state) => state.queueInteraction)
  const setToast = useGameStore((state) => state.setToast)
  if (!rig) return null

  const chooseLed = (color: LedColorName) => {
    const result = queueInteraction(activeCharacter.id, object.id, 'customizeLed', { payload: { ledColor: color } })
    if (!result.ok && result.reason) setToast(result.reason, 'warning')
  }

  return (
    <section className="puffco-panel" data-testid="puffco-panel">
      <div className="device-status-grid">
        <div>
          <span>Battery</span>
          <strong>{Math.round(rig.battery)}%</strong>
          <div className="device-track"><i style={{ width: `${rig.battery}%` }} /></div>
        </div>
        <div>
          <span>Cleanliness</span>
          <strong>{Math.round(rig.cleanliness)}%</strong>
          <div className={`device-track clean-${rig.condition}`}><i style={{ width: `${rig.cleanliness}%` }} /></div>
        </div>
      </div>
      <div className="device-badges">
        <span className={`condition-${rig.condition}`}>{rig.condition}</span>
        <span>{rig.charging ? 'Charging' : rig.displayMode ? 'Display pulsing' : 'Display idle'}</span>
        <span>{rig.location}</span>
      </div>
      <div className="led-picker">
        <div className="section-heading"><h3>LED color</h3><span>{rig.ledColor}</span></div>
        <div className="led-options">
          {(Object.keys(LED_COLORS) as LedColorName[]).map((color) => (
            <button
              key={color}
              className={rig.ledColor === color ? 'active' : ''}
              style={{ '--led-color': LED_COLORS[color] } as React.CSSProperties}
              title={`Queue LED change: ${color}`}
              aria-label={`Set LED to ${color}`}
              onClick={() => chooseLed(color)}
              data-testid={`led-${color.toLowerCase().replaceAll(' ', '-')}`}
            >
              <i />
              <span>{color}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="recent-users">
        <span>Recent users</span>
        <strong>{rig.recentUsers.some((id) => characters[id]) ? rig.recentUsers.filter((id) => characters[id]).map((id) => characters[id].name).join(' · ') : 'None yet'}</strong>
      </div>
      <p className="fictional-note">Fictional adult gameplay mechanic. No real-world preparation, dosing, or optimization is depicted.</p>
    </section>
  )
}
