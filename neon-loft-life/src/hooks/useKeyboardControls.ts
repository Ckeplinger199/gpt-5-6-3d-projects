import { useEffect, useRef } from 'react'
import { useGameStore, type GameSpeed } from '../game/store'

export const useKeyboardControls = () => {
  const lastSpeed = useRef<GameSpeed>(1)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT' || target?.isContentEditable) return
      const state = useGameStore.getState()
      const key = event.key.toLowerCase()

      if (key === ' ') {
        event.preventDefault()
        if (state.speed === 0) state.setSpeed(lastSpeed.current || 1)
        else {
          lastSpeed.current = state.speed
          state.setSpeed(0)
        }
      } else if (['1', '2', '3', '4'].includes(key)) {
        const speedMap: Record<string, GameSpeed> = { '1': 0, '2': 1, '3': 2, '4': 4 }
        state.setSpeed(speedMap[key])
        if (speedMap[key] !== 0) lastSpeed.current = speedMap[key]
      } else if (key === 'q') {
        state.rotateCamera(-1)
      } else if (key === 'e') {
        state.rotateCamera(1)
      } else if (key === 'b') {
        state.toggleBuildMode()
      } else if (key === 'r' && state.buildPlacement) {
        state.rotatePlacement()
      } else if (key === 'escape') {
        if (state.characterCreatorOpen) state.closeCharacterCreator()
        else if (state.buildPlacement) state.cancelPlacement()
        else if (state.settingsOpen) state.setSettingsOpen(false)
        else if (state.helpOpen) state.setHelpOpen(false)
        else state.selectObject(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
