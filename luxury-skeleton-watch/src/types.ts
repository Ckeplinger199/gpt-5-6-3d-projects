export type CaseFinish = 'steel' | 'rose' | 'dlc'
export type StrapColor = 'obsidian' | 'tobacco' | 'navy' | 'oxblood'
export type CrownMode = 'wind' | 'set-time'

export interface HoverInfo {
  id: string
  label: string
  detail: string
  x: number
  y: number
}

export interface WatchSettings {
  exploded: boolean
  paused: boolean
  finish: CaseFinish
  strapColor: StrapColor
  crownMode: CrownMode
  mechanicsSpeed: number
  timeOffsetMinutes: number
  powerReserve: number
  chronographRunning: boolean
  chronographResetKey: number
  cameraResetKey: number
  windPulse: number
}

export interface PartInteractionProps {
  activePart: string | null
  onPartHover: (info: HoverInfo | null) => void
}
