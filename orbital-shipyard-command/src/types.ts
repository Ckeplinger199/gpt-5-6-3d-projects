export type CameraMode = 'overview' | 'drone' | 'inspection' | 'docking' | 'cinematic'

export type OverlayKey =
  | 'power'
  | 'routes'
  | 'assembly'
  | 'thermal'
  | 'collision'
  | 'docking'

export type Severity = 'nominal' | 'advisory' | 'warning' | 'critical'

export type InjectedEvent =
  | 'micrometeor'
  | 'drone-malfunction'
  | 'docking-delay'
  | 'power-overload'
  | 'coolant-leak'
  | 'priority-order'

export type SelectableKind =
  | 'drone'
  | 'robotic-arm'
  | 'starship'
  | 'cargo-ship'
  | 'tug'
  | 'module'
  | 'drydock'
  | 'solar-array'
  | 'radiator'
  | 'worker'

export interface SelectedObject {
  id: string
  kind: SelectableKind
  name: string
  status: string
  index?: number
  description: string
}

export interface EventLogEntry {
  id: number
  orbitalTime: number
  severity: Severity
  code: string
  message: string
}

export interface OverlayState {
  power: boolean
  routes: boolean
  assembly: boolean
  thermal: boolean
  collision: boolean
  docking: boolean
}

export interface SimulationModifiers {
  overloadUntil: number
  coolantLeakUntil: number
  priorityUntil: number
  dockingDelayUntil: number
  droneMalfunctionUntil: number
  disabledDroneIndex: number | null
}

export interface SimulationState {
  orbitalTime: number
  paused: boolean
  speed: number
  assemblyProgress: number
  activeDrones: number
  totalDrones: number
  dockedShips: number
  powerLoad: number
  thermalRisk: number
  hullIntegrity: number
  delayedTasks: number
  alertState: Severity
  alertLabel: string
  cameraMode: CameraMode
  resetRevision: number
  overlays: OverlayState
  selected: SelectedObject | null
  log: EventLogEntry[]
  modifiers: SimulationModifiers
}
