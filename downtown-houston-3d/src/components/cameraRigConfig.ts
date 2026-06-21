
import type { CameraPreset } from '../types'

export const movementCodes = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
])

export const streetPreset: CameraPreset = {
  position: [-27, 7.2, 196],
  target: [-27, 7.2, 148],
}

export const skylinePresetForViewport = (width: number, height: number): CameraPreset => {
  const aspect = width / Math.max(height, 1)
  if (aspect < 0.72) return { position: [655, 420, 645], target: [-38, 58, -8] }
  if (aspect > 2) return { position: [565, 300, 540], target: [-42, 54, -5] }
  return { position: [515, 330, 510], target: [-45, 62, -5] }
}
