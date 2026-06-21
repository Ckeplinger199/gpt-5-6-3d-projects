import { useGameStore } from '../game/store'

export const CameraDock = () => {
  const follow = useGameStore((state) => state.settings.followSelected)
  const rotateCamera = useGameStore((state) => state.rotateCamera)
  const zoomCamera = useGameStore((state) => state.zoomCamera)
  const resetCamera = useGameStore((state) => state.resetCamera)
  const toggleSetting = useGameStore((state) => state.toggleSetting)
  return (
    <div className="camera-dock glass-panel" aria-label="Camera controls">
      <button onClick={() => rotateCamera(-1)} title="Rotate left (Q)">↶</button>
      <button onClick={() => rotateCamera(1)} title="Rotate right (E)">↷</button>
      <button onClick={() => zoomCamera(5)} title="Zoom in">＋</button>
      <button onClick={() => zoomCamera(-5)} title="Zoom out">−</button>
      <button onClick={resetCamera} title="Reset camera">⌂</button>
      <button className={follow ? 'active' : ''} onClick={() => toggleSetting('followSelected')} title="Follow selected character">◎</button>
    </div>
  )
}
