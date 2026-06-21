
import { CarFront, Footprints, Map, Route, Tags, type LucideIcon } from 'lucide-react'
import type { CameraMode, OverlayState, SimulationSpeed } from '../../types'

export const compactControlsQuery = '(max-width: 820px), (max-height: 520px)'

export const cameraModes: Array<{ value: CameraMode; label: string }> = [
  { value: 'skyline', label: 'Skyline' },
  { value: 'street', label: 'Street walk' },
  { value: 'drone', label: 'Drone orbit' },
  { value: 'transit', label: 'Transit follow' },
  { value: 'night', label: 'Night flyover' },
]

export const modeHints: Record<CameraMode, string> = {
  skyline: 'Drag to orbit · right-drag to pan · wheel to zoom',
  street: 'WASD / arrows to walk · Shift to move faster · drag to look',
  drone: 'Automatic low-speed orbit around the downtown core',
  transit: 'Camera follows the moving Main Street light rail train',
  night: 'Automatic cinematic flyover with city lights active',
}

export const overlayItems: Array<{
  key: keyof OverlayState
  label: string
  icon: LucideIcon
}> = [
  { key: 'traffic', label: 'Traffic flow', icon: CarFront },
  { key: 'transit', label: 'Transit routes', icon: Route },
  { key: 'pedestrians', label: 'Pedestrian density', icon: Footprints },
  { key: 'labels', label: 'Landmark labels', icon: Tags },
  { key: 'districts', label: 'District boundaries', icon: Map },
]

export const simulationSpeeds: SimulationSpeed[] = [0.5, 1, 2]
