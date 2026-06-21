import { CATALOG } from '../game/data'
import { useGameStore } from '../game/store'
import type { CatalogItem } from '../game/types'

const categories: Array<CatalogItem['category'] | 'All'> = ['All', 'Seating', 'Surfaces', 'Electronics', 'Wellness', 'Decor', 'Lights']

export const BuildBuyPanel = () => {
  const buildMode = useGameStore((state) => state.buildMode)
  const category = useGameStore((state) => state.buildCategory)
  const placement = useGameStore((state) => state.buildPlacement)
  const money = useGameStore((state) => state.money)
  const setCategory = useGameStore((state) => state.setBuildCategory)
  const beginPlacement = useGameStore((state) => state.beginPlacement)
  const rotatePlacement = useGameStore((state) => state.rotatePlacement)
  const confirmPlacement = useGameStore((state) => state.confirmPlacement)
  const cancelPlacement = useGameStore((state) => state.cancelPlacement)
  const toggleBuildMode = useGameStore((state) => state.toggleBuildMode)
  if (!buildMode) return null

  const items = category === 'All' ? CATALOG : CATALOG.filter((item) => item.category === category)
  const activeName = placement?.movingObjectId
    ? 'Moving selected object'
    : CATALOG.find((item) => item.catalogId === placement?.catalogId)?.name

  return (
    <section className="build-buy-panel glass-panel" data-testid="build-buy-panel">
      <header>
        <div><span className="eyebrow">Build / Buy</span><h2>Shape the loft</h2></div>
        <button className="close-button" onClick={toggleBuildMode} aria-label="Exit Build Buy">×</button>
      </header>
      {placement ? (
        <div className="placement-toolbar">
          <div><strong>{activeName}</strong><span>{placement.valid ? 'Valid placement' : 'Blocked placement'}</span></div>
          <button onClick={rotatePlacement} data-testid="rotate-placement">Rotate <kbd>R</kbd></button>
          <button onClick={confirmPlacement} disabled={!placement.valid} data-testid="confirm-placement">Place</button>
          <button onClick={cancelPlacement}>Cancel</button>
        </div>
      ) : (
        <>
          <div className="category-tabs">
            {categories.map((item) => <button key={item} className={item === category ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="catalog-grid">
            {items.map((item) => (
              <button
                key={item.catalogId}
                className="catalog-card"
                disabled={money < item.cost}
                onClick={() => beginPlacement(item.catalogId)}
                data-testid={`catalog-${item.catalogId}`}
                title={money < item.cost ? `Need $${item.cost - money} more` : item.description}
              >
                <span className={`catalog-icon type-${item.type}`}>{item.type === 'plant' ? '⌁' : item.type === 'lamp' ? '✦' : '◇'}</span>
                <strong>{item.name}</strong>
                <small>{item.description}</small>
                <em>${item.cost}</em>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
