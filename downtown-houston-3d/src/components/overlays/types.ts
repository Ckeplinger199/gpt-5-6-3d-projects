
import type { MutableRefObject } from 'react'

export interface OverlayClockProps {
  simulationTime: MutableRefObject<number>
  timeOfDay: number
}
