
import type { MutableRefObject } from 'react'
import type { OverlayState } from '../types'
import { PedestrianOverlay } from './overlays/PedestrianOverlay'
import { DistrictOverlay, TransitOverlay } from './overlays/TransitDistrictOverlays'
import { TrafficOverlay } from './overlays/TrafficOverlay'

interface OverlaysProps {
  overlays: OverlayState
  simulationTime: MutableRefObject<number>
  timeOfDay: number
}

export function Overlays({ overlays, simulationTime, timeOfDay }: OverlaysProps) {
  return (
    <group>
      {overlays.traffic && <TrafficOverlay simulationTime={simulationTime} timeOfDay={timeOfDay} />}
      {overlays.transit && <TransitOverlay />}
      {overlays.pedestrians && <PedestrianOverlay simulationTime={simulationTime} timeOfDay={timeOfDay} />}
      {overlays.districts && <DistrictOverlay />}
    </group>
  )
}
