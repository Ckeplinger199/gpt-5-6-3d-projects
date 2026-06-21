import { NEED_LABELS } from '../game/constants'
import type { Character, NeedKey } from '../game/types'

const needHints: Record<NeedKey, string> = {
  energy: 'Sleep and naps restore Energy.',
  hunger: 'Meals and snacks restore Hunger. High phases can accelerate its decay.',
  hygiene: 'Showering and sink actions restore Hygiene.',
  fun: 'Entertainment, music, creativity, and social actions restore Fun.',
  social: 'Roommate interactions restore Social.',
  comfort: 'Seating, ambience, and rest restore Comfort.',
  focus: 'Reading and rest support Focus; very high phases reduce it.',
  stress: 'Higher Stress is worse. Relaxation and wellness actions lower it.',
}

export const NeedsPanel = ({ character }: { character: Character }) => (
  <div className="needs-grid">
    {(Object.keys(NEED_LABELS) as NeedKey[]).map((key) => {
      const value = character.needs[key]
      const displayValue = key === 'stress' ? 100 - value : value
      return (
        <div className={`need-row ${key === 'stress' ? 'is-stress' : ''}`} key={key} title={needHints[key]}>
          <span>{NEED_LABELS[key]}</span>
          <div className="need-track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
            <i style={{ width: `${displayValue}%` }} />
          </div>
          <strong>{Math.round(value)}</strong>
        </div>
      )
    })}
  </div>
)
