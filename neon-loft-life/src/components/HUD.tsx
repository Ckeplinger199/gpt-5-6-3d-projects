import { useState } from 'react'
import { useGameStore } from '../game/store'
import { ActivityFeed } from './ActivityFeed'
import { BuildBuyPanel } from './BuildBuyPanel'
import { CameraDock } from './CameraDock'
import { CharacterCreator } from './CharacterCreator'
import { CharacterPanel } from './CharacterPanel'
import { HelpPanel } from './HelpPanel'
import { HouseholdPanel } from './HouseholdPanel'
import { ObjectPanel } from './ObjectPanel'
import { SettingsPanel } from './SettingsPanel'
import { Toast } from './Toast'
import { TopBar } from './TopBar'

export const HUD = () => {
  const selectedObjectId = useGameStore((state) => state.selectedObjectId)
  const compact = useGameStore((state) => state.settings.compactHud)
  const [inspectorTab, setInspectorTab] = useState<'character' | 'object'>('character')

  const selectObject = useGameStore((state) => state.selectObject)
  const activeTab = selectedObjectId ? 'object' : inspectorTab

  return (
    <div className={`hud ${compact ? 'is-compact' : ''}`}>
      <TopBar />
      <HouseholdPanel />
      <aside className="inspector glass-panel">
        <div className="inspector-tabs">
          <button className={activeTab === 'character' ? 'active' : ''} onClick={() => { selectObject(null); setInspectorTab('character') }}>Character</button>
          <button className={activeTab === 'object' ? 'active' : ''} onClick={() => setInspectorTab('object')}>Object{selectedObjectId ? ' · selected' : ''}</button>
        </div>
        {activeTab === 'character' ? <CharacterPanel /> : <ObjectPanel />}
      </aside>
      <BuildBuyPanel />
      <ActivityFeed />
      <CameraDock />
      <SettingsPanel />
      <HelpPanel />
      <CharacterCreator />
      <Toast />
    </div>
  )
}
