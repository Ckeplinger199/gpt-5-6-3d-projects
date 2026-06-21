import { useState } from 'react'
import { useGameStore } from '../game/store'
import { formatClock, getDay } from '../game/utils'

export const ActivityFeed = () => {
  const feed = useGameStore((state) => state.feed)
  const [expanded, setExpanded] = useState(false)
  const visible = feed.slice(0, expanded ? 14 : 4)

  return (
    <section className={`activity-feed glass-panel ${expanded ? 'is-expanded' : ''}`} aria-label="Activity feed">
      <header>
        <div><span className="live-dot" /><strong>Loft activity</strong></div>
        <button onClick={() => setExpanded((value) => !value)}>{expanded ? 'Collapse' : 'History'}</button>
      </header>
      <div className="feed-list">
        {visible.map((item) => (
          <article key={item.id} className={`tone-${item.tone}`}>
            <time>Day {getDay(item.time)} · {formatClock(item.time)}</time>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
