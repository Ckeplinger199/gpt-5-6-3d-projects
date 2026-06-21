import { getHighMoodModifier, getHighPhase } from '../game/highSystem'
import type { Character } from '../game/types'

export const HighMeter = ({ character, compact = false }: { character: Character; compact?: boolean }) => {
  const phase = getHighPhase(character)
  const modifier = getHighMoodModifier(character)
  const tooltip = `${character.name} is ${phase}: ${modifier.funDelta >= 0 ? '+' : ''}Fun, ${modifier.comfortDelta >= 0 ? '+' : ''}Comfort, ${modifier.stressDelta > 0 ? '+' : ''}${modifier.stressDelta} Stress, ${modifier.focusDelta} Focus. Tolerance ${Math.round(character.tolerance)}.`

  return (
    <div className={`high-meter ${compact ? 'is-compact' : ''}`} title={tooltip} data-testid={`high-${character.id}`}>
      <div className="meter-heading">
        <span>High</span>
        <strong>{Math.round(character.high)}</strong>
        <small>{phase}</small>
      </div>
      <div className="meter-track high-track" role="meter" aria-label={`${character.name} High meter`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(character.high)}>
        <span style={{ width: `${character.high}%` }} />
        <i className="phase-mark one" />
        <i className="phase-mark two" />
        <i className="phase-mark three" />
      </div>
      {!compact && (
        <div className="meter-meta">
          <span>{character.vibe}</span>
          <span>Tolerance {Math.round(character.tolerance)}</span>
        </div>
      )}
    </div>
  )
}
