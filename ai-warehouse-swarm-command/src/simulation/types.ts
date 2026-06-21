export type Vec2 = { x: number; z: number }

export type RobotStatus =
  | 'Picking'
  | 'Delivering'
  | 'Charging'
  | 'Idle'
  | 'Rerouting'
  | 'Blocked'

export type RobotPhase =
  | 'IDLE'
  | 'TO_PICK'
  | 'PICKING'
  | 'TO_PACK'
  | 'PACKING'
  | 'TO_CHARGE'
  | 'CHARGING'
  | 'FAILED'

export type OrderStatus = 'Pending' | 'Assigned' | 'In Transit' | 'Completed'
export type EventSeverity = 'info' | 'success' | 'warning' | 'critical'
export type InjectedEvent =
  | 'rush-order'
  | 'block-aisle'
  | 'charger-outage'
  | 'robot-failure'
  | 'demand-surge'

export interface StatusHistoryEntry {
  time: number
  status: RobotStatus
  note: string
}

export interface RobotState {
  id: string
  position: Vec2
  velocity: Vec2
  heading: number
  speed: number
  maxSpeed: number
  status: RobotStatus
  phase: RobotPhase
  battery: number
  orderId: string | null
  resumePhase: 'TO_PICK' | 'TO_PACK' | null
  route: Vec2[]
  goal: Vec2 | null
  goalLabel: string
  currentStop: number
  dwell: number
  blockedFor: number
  rerouteTimer: number
  chargerId: string | null
  failure: boolean
  completedCount: number
  waitingSince: number
  statusHistory: StatusHistoryEntry[]
}

export interface OrderState {
  id: string
  priority: number
  rush: boolean
  createdAt: number
  startedAt: number | null
  completedAt: number | null
  shelfIds: string[]
  shelfLocations: Vec2[]
  packStationId: string
  packPosition: Vec2
  status: OrderStatus
  assignedRobotId: string | null
  eta: number
}

export interface ChargerState {
  id: string
  position: Vec2
  active: boolean
  occupiedBy: string | null
  outageUntil: number
}

export interface BlockedAisle {
  id: string
  x: number
  zMin: number
  zMax: number
  expiresAt: number
}

export interface OperationalEvent {
  id: string
  time: number
  severity: EventSeverity
  title: string
  message: string
}

export interface OverlaySettings {
  routes: boolean
  heatmap: boolean
  robotIds: boolean
  batteries: boolean
  assignments: boolean
  grid: boolean
}

export interface HeatCell {
  position: Vec2
  intensity: number
}

export interface Metrics {
  ordersCompleted: number
  ordersPending: number
  averageFulfillmentTime: number
  robotsActive: number
  robotsCharging: number
  robotsBlocked: number
  throughputPerHour: number
  congestionIndex: number
  swarmHealth: number
  batteryRiskCount: number
}

export interface SimulationSnapshot {
  time: number
  running: boolean
  speedMultiplier: number
  selectedRobotId: string | null
  selectedOrderId: string | null
  overlays: OverlaySettings
  robots: RobotState[]
  orders: OrderState[]
  chargers: ChargerState[]
  blockedAisles: BlockedAisle[]
  events: OperationalEvent[]
  metrics: Metrics
  heatCells: HeatCell[]
  surgeRemaining: number
}
