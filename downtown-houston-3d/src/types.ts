export type CameraMode = 'skyline' | 'street' | 'drone' | 'transit' | 'night'

export type SimulationSpeed = 0.5 | 1 | 2

export type DistrictId =
  | 'skyline-core'
  | 'theater'
  | 'market-square'
  | 'convention'
  | 'discovery-green'
  | 'sports'
  | 'main-street'
  | 'bayou'
  | 'south-downtown'

export interface OverlayState {
  traffic: boolean
  transit: boolean
  pedestrians: boolean
  labels: boolean
  districts: boolean
}

export interface CitySelection {
  id: string
  type: 'building' | 'district' | 'infrastructure' | 'landmark'
  name: string
  eyebrow: string
  description: string
  facts: Array<{ label: string; value: string }>
  tags: string[]
}

export type BuildingStyle =
  | 'blue-glass'
  | 'green-glass'
  | 'bronze-glass'
  | 'silver-glass'
  | 'stone'
  | 'brick'
  | 'residential'
  | 'garage'
  | 'hotel'

export interface BuildingData {
  id: string
  name: string
  district: DistrictId
  position: [number, number]
  size: [number, number]
  height: number
  rotation?: number
  style: BuildingStyle
  podiumHeight?: number
  crown?: 'flat' | 'step' | 'antenna' | 'mechanical'
  selection?: CitySelection
}

export interface CameraPreset {
  position: [number, number, number]
  target: [number, number, number]
}
