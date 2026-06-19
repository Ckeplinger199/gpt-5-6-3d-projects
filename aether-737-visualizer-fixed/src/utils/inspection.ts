import type { CameraView } from '../types'

export type InspectionMode = 'engine' | 'gear' | null

const engineParts = new Set(['left-engine', 'right-engine', 'fans'])
const gearParts = new Set(['nose-gear', 'main-gear'])

export function deriveInspectionMode(cameraView: CameraView, selectedPart: string | null): InspectionMode {
  if (selectedPart) {
    if (engineParts.has(selectedPart)) return 'engine'
    if (gearParts.has(selectedPart)) return 'gear'
    return null
  }
  if (cameraView === 'engine') return 'engine'
  if (cameraView === 'landing-gear') return 'gear'
  return null
}
