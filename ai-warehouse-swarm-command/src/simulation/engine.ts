import {
  CHARGER_POSITIONS,
  CROSS_Z,
  INNER_AISLE_X,
  NAV_NODES,
  PACK_STATIONS,
  SHELF_LOCATIONS,
  distance,
  getBaseNeighbors,
  keyOf,
  manhattan,
  nearestNavNode,
} from './layout'
import type {
  BlockedAisle,
  ChargerState,
  HeatCell,
  InjectedEvent,
  Metrics,
  OperationalEvent,
  OrderState,
  OverlaySettings,
  RobotPhase,
  RobotState,
  RobotStatus,
  SimulationSnapshot,
  Vec2,
} from './types'

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))
const lerp = (from: number, to: number, alpha: number): number => from + (to - from) * alpha
const DEFAULT_OVERLAYS: OverlaySettings = {
  routes: true,
  heatmap: false,
  robotIds: false,
  batteries: true,
  assignments: false,
  grid: false,
}

function lerpAngle(from: number, to: number, alpha: number): number {
  let delta = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (delta < -Math.PI) delta += Math.PI * 2
  return from + delta * alpha
}

function mulberry32(seed: number): () => number {
  return () => {
    let value = (seed += 0x6d2b79f5)
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export class WarehouseEngine {
  robots: RobotState[] = []
  orders: OrderState[] = []
  chargers: ChargerState[] = []
  blockedAisles: BlockedAisle[] = []
  events: OperationalEvent[] = []
  heatCells: HeatCell[] = []

  time = 8 * 3600
  running = true
  speedMultiplier = 1
  selectedRobotId: string | null = null
  selectedOrderId: string | null = null
  surgeUntil = 0

  overlays: OverlaySettings = { ...DEFAULT_OVERLAYS }

  private random = mulberry32(20260619)
  private orderCounter = 1000
  private eventCounter = 1
  private spawnAccumulator = 0
  private schedulerAccumulator = 0
  private heatAccumulator = 0
  private metricsAccumulator = 0
  private metricsCache!: Metrics
  private heatByKey = new Map<string, number>()
  private completionTimes: Array<{ completedAt: number; duration: number }> = []
  private totalCompleted = 0
  private failureRecovery = new Map<string, number>()
  private lastRerouteLog = 0
  private surgeWasActive = false

  constructor() {
    this.initialize(false)
  }

  reset(): void {
    this.initialize(true)
  }

  private initialize(operatorReset: boolean): void {
    const overlays = operatorReset ? { ...this.overlays } : { ...DEFAULT_OVERLAYS }

    this.robots = []
    this.orders = []
    this.chargers = []
    this.blockedAisles = []
    this.events = []
    this.heatCells = []
    this.time = 8 * 3600
    this.running = true
    this.speedMultiplier = 1
    this.selectedRobotId = null
    this.selectedOrderId = null
    this.surgeUntil = 0
    this.overlays = overlays
    this.random = mulberry32(20260619)
    this.orderCounter = 1000
    this.eventCounter = 1
    this.spawnAccumulator = 0
    this.schedulerAccumulator = 0
    this.heatAccumulator = 0
    this.metricsAccumulator = 0
    this.heatByKey = new Map<string, number>()
    this.completionTimes = []
    this.totalCompleted = 0
    this.failureRecovery = new Map<string, number>()
    this.lastRerouteLog = 0
    this.surgeWasActive = false

    this.chargers = CHARGER_POSITIONS.map((position, index) => ({
      id: `CHG-${String(index + 1).padStart(2, '0')}`,
      position: { ...position },
      active: true,
      occupiedBy: null,
      outageUntil: 0,
    }))

    this.createRobots()
    for (let i = 0; i < 12; i += 1) this.createOrder(i < 2 ? 4 : undefined, false, false)
    this.computeHeat()

    this.logEvent('success', 'Swarm online', '36 autonomous mobile robots connected; scheduler and traffic reservations are active.')
    this.logEvent('info', 'Wave released', 'Initial fulfillment wave loaded with 12 multi-stop orders.')

    for (const robot of this.robots) {
      if (robot.battery < 28) this.sendToCharge(robot, false, 'Initial battery dispatch')
    }
    this.assignPendingOrders()
    this.metricsCache = this.computeMetrics()

    if (operatorReset) {
      this.logEvent('info', 'Scenario reset', 'Robots, orders, disruptions, and the simulation clock returned to the baseline operating state.')
    }
  }

  tick(realDelta: number): void {
    if (!this.running) return

    const dt = Math.min(realDelta, 0.08) * this.speedMultiplier
    this.time += dt
    const surgeActive = this.time < this.surgeUntil

    if (this.surgeWasActive && !surgeActive) {
      this.logEvent('success', 'Demand normalized', 'Peak-demand injection ended; order arrival rate returned to baseline.')
    }
    this.surgeWasActive = surgeActive

    this.processExpirations()

    this.spawnAccumulator += dt
    const spawnInterval = surgeActive ? 1.2 : 5.2
    while (this.spawnAccumulator >= spawnInterval) {
      this.spawnAccumulator -= spawnInterval
      if (this.orders.filter((order) => order.status !== 'Completed').length < 70) {
        this.createOrder(undefined, false, false)
      }
    }

    for (const robot of this.robots) this.updateRobot(robot, dt)

    this.schedulerAccumulator += dt
    if (this.schedulerAccumulator >= 0.55) {
      this.schedulerAccumulator = 0
      this.assignPendingOrders()
    }

    this.heatAccumulator += dt
    if (this.heatAccumulator >= 0.45) {
      this.heatAccumulator = 0
      this.computeHeat()
    }

    this.metricsAccumulator += dt
    if (this.metricsAccumulator >= 0.5) {
      this.metricsAccumulator = 0
      this.metricsCache = this.computeMetrics()
    }
  }

  snapshot(): SimulationSnapshot {
    for (const order of this.orders) {
      if (order.status === 'Completed') {
        order.eta = 0
        continue
      }
      const robot = order.assignedRobotId
        ? this.robots.find((candidate) => candidate.id === order.assignedRobotId)
        : undefined
      if (robot) {
        const routeDistance = this.routeLength(robot.position, robot.route)
        const remainingStops = Math.max(0, order.shelfLocations.length - robot.currentStop)
        order.eta = Math.max(2, routeDistance / Math.max(0.7, robot.maxSpeed) + remainingStops * 3.2 + 2)
      } else {
        order.eta = 0
      }
    }

    return {
      time: this.time,
      running: this.running,
      speedMultiplier: this.speedMultiplier,
      selectedRobotId: this.selectedRobotId,
      selectedOrderId: this.selectedOrderId,
      overlays: { ...this.overlays },
      robots: this.robots.map((robot) => ({
        ...robot,
        position: { ...robot.position },
        velocity: { ...robot.velocity },
        route: robot.route.map((point) => ({ ...point })),
        goal: robot.goal ? { ...robot.goal } : null,
        statusHistory: robot.statusHistory.map((entry) => ({ ...entry })),
      })),
      orders: this.orders.map((order) => ({
        ...order,
        shelfIds: [...order.shelfIds],
        shelfLocations: order.shelfLocations.map((point) => ({ ...point })),
        packPosition: { ...order.packPosition },
      })),
      chargers: this.chargers.map((charger) => ({ ...charger, position: { ...charger.position } })),
      blockedAisles: this.blockedAisles.map((aisle) => ({ ...aisle })),
      events: this.events.slice(0, 40).map((event) => ({ ...event })),
      metrics: { ...this.metricsCache },
      heatCells: this.heatCells.map((cell) => ({ position: { ...cell.position }, intensity: cell.intensity })),
      surgeRemaining: Math.max(0, this.surgeUntil - this.time),
    }
  }

  toggleRunning(): void {
    this.running = !this.running
    this.logEvent('info', this.running ? 'Simulation resumed' : 'Simulation paused', this.running
      ? `Swarm clock resumed at ${this.speedMultiplier}×.`
      : 'All robot motion and order arrivals are paused.')
  }

  setSpeed(multiplier: number): void {
    if (this.speedMultiplier === multiplier) return
    this.speedMultiplier = multiplier
    this.logEvent('info', 'Clock rate changed', `Simulation is now running at ${multiplier}× real-time.`)
  }

  toggleOverlay(key: keyof OverlaySettings): void {
    this.overlays[key] = !this.overlays[key]
  }

  selectRobot(robotId: string | null): void {
    this.selectedRobotId = robotId
    if (robotId) {
      const robot = this.robots.find((candidate) => candidate.id === robotId)
      this.selectedOrderId = robot?.orderId ?? null
    }
  }

  selectOrder(orderId: string | null): void {
    this.selectedOrderId = orderId
    if (orderId) {
      const order = this.orders.find((candidate) => candidate.id === orderId)
      this.selectedRobotId = order?.assignedRobotId ?? null
    }
  }

  injectEvent(type: InjectedEvent): void {
    switch (type) {
      case 'rush-order': {
        const order = this.createOrder(5, true, false)
        this.selectedOrderId = order.id
        this.logEvent('warning', 'Rush order injected', `${order.id} entered at priority P5 with ${order.shelfIds.length} pick stops.`)
        break
      }
      case 'block-aisle': {
        const available = INNER_AISLE_X.filter(
          (x) => !this.blockedAisles.some((blocked) => blocked.x === x),
        )
        const x = available.length > 0 ? this.pick(available) : this.pick(INNER_AISLE_X)
        const blocked: BlockedAisle = {
          id: `BLK-${Math.round(this.time)}`,
          x,
          zMin: -10.5,
          zMax: 10.5,
          expiresAt: this.time + 42,
        }
        this.blockedAisles.push(blocked)
        let rerouted = 0
        for (const robot of this.robots) {
          if (robot.failure || !robot.goal || robot.phase === 'IDLE' || robot.phase === 'CHARGING') continue
          if (robot.route.some((point) => Math.abs(point.x - x) < 0.1 && point.z > blocked.zMin && point.z < blocked.zMax)) {
            this.replanRobot(robot, 'Aisle closure detected')
            rerouted += 1
          }
        }
        this.logEvent('critical', 'Aisle blocked', `Aisle at X ${x} closed for inspection; ${rerouted} robot${rerouted === 1 ? '' : 's'} rerouted through cross-aisles.`)
        break
      }
      case 'charger-outage': {
        const candidates = this.chargers.filter((charger) => charger.active)
        if (candidates.length === 0) {
          this.logEvent('warning', 'No healthy charger available', 'All charging bays are already offline; no additional outage was injected.')
          break
        }
        const charger = this.pick(candidates)
        charger.active = false
        charger.outageUntil = this.time + 46
        const affected = charger.occupiedBy
        if (affected) {
          const robot = this.robots.find((candidate) => candidate.id === affected)
          charger.occupiedBy = null
          if (robot && !robot.failure) this.sendToCharge(robot, robot.orderId !== null, 'Charger outage reroute')
        }
        this.logEvent('critical', 'Charger outage', `${charger.id} dropped offline; charging demand is being redistributed across the remaining bays.`)
        break
      }
      case 'robot-failure': {
        const candidates = this.robots.filter((robot) => !robot.failure && robot.phase !== 'CHARGING')
        const activeCandidates = candidates.filter((candidate) => candidate.orderId)
        const pool = activeCandidates.length > 0 ? activeCandidates : candidates
        if (pool.length === 0) {
          this.logEvent('warning', 'Failure injection skipped', 'No eligible robot was available for the failure event.')
          break
        }
        const robot = this.pick(pool)
        this.failRobot(robot)
        break
      }
      case 'demand-surge': {
        this.surgeUntil = Math.max(this.surgeUntil, this.time + 50)
        for (let i = 0; i < 14; i += 1) this.createOrder(i < 4 ? 4 : undefined, false, false)
        this.logEvent('warning', 'Peak demand surge', 'Fourteen orders released immediately; arrival rate increased 4.3× for the next 50 simulated seconds.')
        break
      }
    }
    this.metricsCache = this.computeMetrics()
  }

  getOrderHighlightPath(orderId: string): Vec2[] {
    const order = this.orders.find((candidate) => candidate.id === orderId)
    if (!order) return []
    const points: Vec2[] = []
    const robot = order.assignedRobotId
      ? this.robots.find((candidate) => candidate.id === order.assignedRobotId)
      : undefined
    let cursor = robot ? robot.position : { x: -24, z: 18 }

    for (const shelf of order.shelfLocations) {
      const segment = this.planRoute(cursor, shelf, robot?.id)
      points.push(...segment)
      cursor = shelf
    }
    points.push(...this.planRoute(cursor, order.packPosition, robot?.id))
    return points
  }

  private createRobots(): void {
    const spawnPoints: Vec2[] = [
      ...CHARGER_POSITIONS,
      ...[-24, -21, -15, -9, -3, 3, 9, 15, 21, 24].map((x) => ({ x, z: -14 })),
      ...[-24, -21, -15, -9, -3, 3, 9, 15, 21, 24].map((x) => ({ x, z: 0 })),
      ...INNER_AISLE_X.map((x) => ({ x, z: 14 })),
    ]

    this.robots = spawnPoints.slice(0, 36).map((position, index) => {
      const battery = index < 4 ? 12 + index * 3 : 42 + this.random() * 57
      return {
        id: `AMR-${String(index + 1).padStart(2, '0')}`,
        position: { ...position },
        velocity: { x: 0, z: 0 },
        heading: index % 2 === 0 ? 0 : Math.PI,
        speed: 0,
        maxSpeed: 1.85 + this.random() * 0.45,
        status: 'Idle' as RobotStatus,
        phase: 'IDLE' as RobotPhase,
        battery,
        orderId: null,
        resumePhase: null,
        route: [],
        goal: null,
        goalLabel: 'Awaiting task',
        currentStop: 0,
        dwell: 0,
        blockedFor: 0,
        rerouteTimer: 0,
        chargerId: null,
        failure: false,
        completedCount: 0,
        waitingSince: this.time - this.random() * 30,
        statusHistory: [{ time: this.time, status: 'Idle', note: 'Connected to swarm' }],
      }
    })
  }

  private createOrder(priority?: number, rush = false, log = true): OrderState {
    const stopCount = 1 + Math.floor(this.random() * 3)
    const shelves = new Set<number>()
    while (shelves.size < stopCount) shelves.add(Math.floor(this.random() * SHELF_LOCATIONS.length))
    const shelfLocations = [...shelves].map((index) => SHELF_LOCATIONS[index])
    const pack = this.pick(PACK_STATIONS)
    const order: OrderState = {
      id: `ORD-${this.orderCounter++}`,
      priority: priority ?? (this.random() < 0.12 ? 4 : 1 + Math.floor(this.random() * 3)),
      rush,
      createdAt: this.time,
      startedAt: null,
      completedAt: null,
      shelfIds: shelfLocations.map((shelf) => shelf.id),
      shelfLocations: shelfLocations.map((shelf) => ({ ...shelf.position })),
      packStationId: pack.id,
      packPosition: { ...pack.position },
      status: 'Pending',
      assignedRobotId: null,
      eta: 0,
    }
    this.orders.push(order)
    if (log && order.priority >= 4) {
      this.logEvent('warning', 'High-priority order', `${order.id} entered the queue at P${order.priority}.`)
    }
    return order
  }

  private assignPendingOrders(): void {
    const pending = this.orders
      .filter((order) => order.status === 'Pending')
      .sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt)

    const available = this.robots.filter(
      (robot) => !robot.failure && robot.phase === 'IDLE' && robot.battery >= 28 && robot.orderId === null,
    )

    for (const order of pending) {
      if (available.length === 0) break
      let bestIndex = -1
      let bestScore = Number.POSITIVE_INFINITY
      for (let index = 0; index < available.length; index += 1) {
        const robot = available[index]
        const route = this.planRoute(robot.position, order.shelfLocations[0], robot.id)
        const score = this.routeLength(robot.position, route) + (100 - robot.battery) * 0.12 - order.priority * 2.4
        if (score < bestScore) {
          bestScore = score
          bestIndex = index
        }
      }
      if (bestIndex < 0) continue
      const [robot] = available.splice(bestIndex, 1)
      this.assignOrder(robot, order)
    }
  }

  private assignOrder(robot: RobotState, order: OrderState): void {
    robot.orderId = order.id
    robot.currentStop = 0
    robot.resumePhase = null
    order.assignedRobotId = robot.id
    order.startedAt = this.time
    order.status = 'Assigned'
    this.setGoal(robot, 'TO_PICK', order.shelfLocations[0], `Pick ${order.shelfIds[0]}`)
    this.setRobotStatus(robot, 'Picking', `${order.id} assigned`)
    if (order.priority >= 4 || order.rush) {
      this.logEvent('info', 'Priority task assigned', `${robot.id} claimed ${order.id}; route cost ${Math.round(this.routeLength(robot.position, robot.route))} m.`)
    }
  }

  private updateRobot(robot: RobotState, dt: number): void {
    if (robot.failure || robot.phase === 'FAILED') {
      robot.speed = lerp(robot.speed, 0, Math.min(1, dt * 6))
      robot.velocity = { x: 0, z: 0 }
      this.setRobotStatus(robot, 'Blocked', 'Awaiting maintenance recovery')
      return
    }

    if (robot.rerouteTimer > 0) robot.rerouteTimer = Math.max(0, robot.rerouteTimer - dt)

    if (robot.phase === 'IDLE') {
      robot.speed = lerp(robot.speed, 0, Math.min(1, dt * 5))
      robot.velocity = { x: 0, z: 0 }
      robot.goalLabel = robot.battery < 28 ? 'Seeking charger' : 'Awaiting task'
      if (robot.battery < 28) {
        this.sendToCharge(robot, false, 'Low-battery dispatch')
      } else {
        this.setRobotStatus(robot, 'Idle', 'Ready in task pool')
      }
      return
    }

    if (robot.phase === 'CHARGING') {
      robot.speed = 0
      robot.velocity = { x: 0, z: 0 }
      robot.battery = Math.min(100, robot.battery + dt * 7.5)
      this.setRobotStatus(robot, 'Charging', `${robot.chargerId ?? 'Charging bay'} connected`)
      if (robot.battery >= 92) this.finishCharging(robot)
      return
    }

    if (robot.phase === 'PICKING' || robot.phase === 'PACKING') {
      robot.speed = lerp(robot.speed, 0, Math.min(1, dt * 6))
      robot.velocity = { x: 0, z: 0 }
      robot.dwell -= dt
      this.setRobotStatus(robot, robot.phase === 'PICKING' ? 'Picking' : 'Delivering', robot.goalLabel)
      if (robot.dwell <= 0) this.finishDwell(robot)
      return
    }

    if (robot.phase === 'TO_CHARGE' && robot.chargerId) {
      const charger = this.chargers.find((candidate) => candidate.id === robot.chargerId)
      if (!charger?.active) {
        if (charger?.occupiedBy === robot.id) charger.occupiedBy = null
        robot.chargerId = null
        this.sendToCharge(robot, robot.orderId !== null, 'Charging route reassigned')
      }
    }

    if (robot.route.length === 0) {
      this.handleArrival(robot)
      return
    }

    const target = robot.route[0]
    const dx = target.x - robot.position.x
    const dz = target.z - robot.position.z
    const targetDistance = Math.hypot(dx, dz)

    if (targetDistance < 0.28) {
      robot.position.x = target.x
      robot.position.z = target.z
      robot.route.shift()
      if (robot.route.length === 0) this.handleArrival(robot)
      return
    }

    let dirX = dx / targetDistance
    let dirZ = dz / targetDistance
    let speedScale = targetDistance < 1.4 ? clamp(targetDistance / 1.4, 0.2, 1) : 1
    let hardBlocked = false
    let avoidX = 0
    let avoidZ = 0

    for (const other of this.robots) {
      if (other.id === robot.id) continue
      const ox = robot.position.x - other.position.x
      const oz = robot.position.z - other.position.z
      const separation = Math.hypot(ox, oz)
      if (separation > 2.25 || separation < 0.001) continue

      const forward = ((other.position.x - robot.position.x) * dirX + (other.position.z - robot.position.z) * dirZ)
      const repulsion = Math.max(0, (1.75 - separation) / 1.75)
      avoidX += (ox / separation) * repulsion * 1.15
      avoidZ += (oz / separation) * repulsion * 1.15

      if (forward > 0.05 && separation < 1.85) {
        const yieldFactor = robot.id > other.id || other.failure ? 0.42 : 0.68
        speedScale *= clamp((separation - 0.62) / 1.2, 0, 1) * yieldFactor
      }
      if (separation < 0.72 && (robot.id > other.id || other.failure)) hardBlocked = true
    }

    const steeringMagnitude = Math.hypot(dirX + avoidX, dirZ + avoidZ)
    if (steeringMagnitude > 0.001) {
      dirX = (dirX + avoidX) / steeringMagnitude
      dirZ = (dirZ + avoidZ) / steeringMagnitude
    }

    const desiredSpeed = hardBlocked ? 0 : robot.maxSpeed * clamp(speedScale, 0, 1)
    const acceleration = desiredSpeed > robot.speed ? 2.8 : 4.2
    const speedDelta = clamp(desiredSpeed - robot.speed, -acceleration * dt, acceleration * dt)
    robot.speed = Math.max(0, robot.speed + speedDelta)

    if (desiredSpeed < 0.12) {
      robot.blockedFor += dt
    } else {
      robot.blockedFor = Math.max(0, robot.blockedFor - dt * 1.6)
    }

    if (robot.blockedFor > 1.15) {
      this.setRobotStatus(robot, 'Blocked', 'Yielding to local traffic')
    } else if (robot.rerouteTimer > 0) {
      this.setRobotStatus(robot, 'Rerouting', 'Congestion-aware route update')
    } else {
      this.setRobotStatus(robot, this.baseStatusForPhase(robot.phase), robot.goalLabel)
    }

    if (robot.blockedFor > 2.35 && robot.goal) {
      this.replanRobot(robot, 'Local traffic deadlock avoided')
      robot.blockedFor = 0
      if (this.time - this.lastRerouteLog > 7) {
        this.lastRerouteLog = this.time
        this.logEvent('warning', 'Traffic conflict resolved', `${robot.id} switched corridors after a local reservation conflict.`)
      }
    }

    robot.heading = lerpAngle(robot.heading, Math.atan2(dirX, dirZ), Math.min(1, dt * 6))
    robot.velocity = { x: dirX * robot.speed, z: dirZ * robot.speed }
    robot.position.x += robot.velocity.x * dt
    robot.position.z += robot.velocity.z * dt

    const drain = (0.045 + 0.07 * (robot.speed / robot.maxSpeed)) * dt
    robot.battery = Math.max(0, robot.battery - drain)

    if (robot.battery < 10 && robot.phase !== 'TO_CHARGE') {
      this.sendToCharge(robot, robot.orderId !== null, 'Critical battery reserve')
      this.logEvent('warning', 'Battery protection route', `${robot.id} interrupted its task at ${Math.round(robot.battery)}% and reserved the nearest healthy charger.`)
    }
  }

  private finishDwell(robot: RobotState): void {
    const order = robot.orderId ? this.orders.find((candidate) => candidate.id === robot.orderId) : undefined
    if (!order) {
      this.releaseRobot(robot)
      return
    }

    if (robot.phase === 'PICKING') {
      robot.currentStop += 1
      order.status = 'In Transit'
      if (robot.currentStop < order.shelfLocations.length) {
        this.setGoal(
          robot,
          'TO_PICK',
          order.shelfLocations[robot.currentStop],
          `Pick ${order.shelfIds[robot.currentStop]}`,
        )
      } else {
        this.setGoal(robot, 'TO_PACK', order.packPosition, `Deliver to ${order.packStationId}`)
      }
      return
    }

    if (robot.phase === 'PACKING') {
      order.status = 'Completed'
      order.completedAt = this.time
      order.eta = 0
      this.totalCompleted += 1
      const duration = this.time - order.createdAt
      this.completionTimes.push({ completedAt: this.time, duration })
      this.completionTimes = this.completionTimes.filter((entry) => this.time - entry.completedAt < 900)
      robot.completedCount += 1
      if (order.priority >= 4 || duration > 55) {
        this.logEvent(
          duration > 55 ? 'warning' : 'success',
          'Order completed',
          `${robot.id} closed ${order.id} in ${Math.round(duration)} simulated seconds at ${order.packStationId}.`,
        )
      }
      robot.orderId = null
      robot.currentStop = 0
      robot.resumePhase = null
      robot.goal = null
      robot.route = []
      robot.phase = 'IDLE'
      robot.goalLabel = 'Awaiting task'
      robot.waitingSince = this.time
      this.setRobotStatus(robot, 'Idle', `${order.id} completed`)
      if (this.selectedOrderId === order.id && this.selectedRobotId === robot.id) this.selectedRobotId = null
      this.pruneCompletedOrders()
    }
  }

  private handleArrival(robot: RobotState): void {
    robot.speed = 0
    robot.velocity = { x: 0, z: 0 }
    switch (robot.phase) {
      case 'TO_PICK':
        robot.phase = 'PICKING'
        robot.dwell = 1.15 + this.random() * 0.7
        robot.goalLabel = `Acquiring inventory at stop ${robot.currentStop + 1}`
        this.setRobotStatus(robot, 'Picking', robot.goalLabel)
        break
      case 'TO_PACK':
        robot.phase = 'PACKING'
        robot.dwell = 1.5 + this.random() * 0.6
        robot.goalLabel = 'Packing station handoff'
        this.setRobotStatus(robot, 'Delivering', robot.goalLabel)
        break
      case 'TO_CHARGE':
        robot.phase = 'CHARGING'
        robot.goalLabel = `${robot.chargerId ?? 'Charging bay'} connected`
        this.setRobotStatus(robot, 'Charging', robot.goalLabel)
        break
      default:
        break
    }
  }

  private finishCharging(robot: RobotState): void {
    const charger = robot.chargerId
      ? this.chargers.find((candidate) => candidate.id === robot.chargerId)
      : undefined
    if (charger?.occupiedBy === robot.id) charger.occupiedBy = null
    robot.chargerId = null
    robot.battery = Math.max(robot.battery, 92)

    const order = robot.orderId ? this.orders.find((candidate) => candidate.id === robot.orderId) : undefined
    if (order && order.status !== 'Completed') {
      const resume = robot.resumePhase ?? (robot.currentStop < order.shelfLocations.length ? 'TO_PICK' : 'TO_PACK')
      robot.resumePhase = null
      if (resume === 'TO_PICK' && robot.currentStop < order.shelfLocations.length) {
        this.setGoal(robot, 'TO_PICK', order.shelfLocations[robot.currentStop], `Resume pick ${order.shelfIds[robot.currentStop]}`)
      } else {
        this.setGoal(robot, 'TO_PACK', order.packPosition, `Resume delivery to ${order.packStationId}`)
      }
      robot.rerouteTimer = 1.1
      this.setRobotStatus(robot, 'Rerouting', `${order.id} resumed after charging`)
      this.logEvent('success', 'Task resumed', `${robot.id} reached ${Math.round(robot.battery)}% and resumed ${order.id}.`)
    } else {
      robot.orderId = null
      robot.resumePhase = null
      robot.phase = 'IDLE'
      robot.route = []
      robot.goal = null
      robot.goalLabel = 'Awaiting task'
      robot.waitingSince = this.time
      this.setRobotStatus(robot, 'Idle', 'Charge target reached')
    }
  }

  private sendToCharge(robot: RobotState, interruptTask: boolean, note: string): void {
    if (robot.failure) return
    if (interruptTask && robot.orderId && robot.phase !== 'TO_CHARGE' && robot.phase !== 'CHARGING') {
      robot.resumePhase = robot.phase === 'TO_PACK' || robot.phase === 'PACKING' ? 'TO_PACK' : 'TO_PICK'
    }

    if (robot.chargerId) {
      const old = this.chargers.find((candidate) => candidate.id === robot.chargerId)
      if (old?.occupiedBy === robot.id) old.occupiedBy = null
    }

    const charger = this.chooseCharger(robot)
    if (!charger) {
      robot.phase = 'IDLE'
      robot.goalLabel = 'Waiting for charger capacity'
      this.setRobotStatus(robot, 'Blocked', 'No charger capacity available')
      return
    }

    charger.occupiedBy = robot.id
    robot.chargerId = charger.id
    this.setGoal(robot, 'TO_CHARGE', charger.position, `Route to ${charger.id}`)
    robot.rerouteTimer = 0.8
    this.setRobotStatus(robot, 'Charging', note)
  }

  private chooseCharger(robot: RobotState): ChargerState | undefined {
    const candidates = this.chargers.filter(
      (charger) => charger.active && (charger.occupiedBy === null || charger.occupiedBy === robot.id),
    )
    let best: ChargerState | undefined
    let bestScore = Number.POSITIVE_INFINITY
    for (const charger of candidates) {
      const route = this.planRoute(robot.position, charger.position, robot.id)
      const score = this.routeLength(robot.position, route) + (charger.occupiedBy && charger.occupiedBy !== robot.id ? 35 : 0)
      if (score < bestScore) {
        bestScore = score
        best = charger
      }
    }
    return best
  }

  private setGoal(robot: RobotState, phase: RobotPhase, goal: Vec2, label: string): void {
    robot.phase = phase
    robot.goal = { ...goal }
    robot.goalLabel = label
    robot.route = this.planRoute(robot.position, goal, robot.id)
    if (robot.route.length === 0) this.handleArrival(robot)
  }

  private replanRobot(robot: RobotState, note: string): void {
    if (!robot.goal) return
    robot.route = this.planRoute(robot.position, robot.goal, robot.id)
    robot.rerouteTimer = 1.5
    this.setRobotStatus(robot, 'Rerouting', note)
  }

  private releaseRobot(robot: RobotState): void {
    robot.orderId = null
    robot.resumePhase = null
    robot.phase = 'IDLE'
    robot.route = []
    robot.goal = null
    robot.goalLabel = 'Awaiting task'
    robot.waitingSince = this.time
    this.setRobotStatus(robot, 'Idle', 'Returned to task pool')
  }

  private failRobot(robot: RobotState): void {
    if (robot.chargerId) {
      const charger = this.chargers.find((candidate) => candidate.id === robot.chargerId)
      if (charger?.occupiedBy === robot.id) charger.occupiedBy = null
    }

    if (robot.orderId) {
      const order = this.orders.find((candidate) => candidate.id === robot.orderId)
      if (order && order.status !== 'Completed') {
        order.status = 'Pending'
        order.assignedRobotId = null
        order.startedAt = null
      }
    }

    robot.orderId = null
    robot.route = []
    robot.goal = null
    robot.chargerId = null
    robot.resumePhase = null
    robot.failure = true
    robot.phase = 'FAILED'
    robot.speed = 0
    robot.velocity = { x: 0, z: 0 }
    robot.goalLabel = 'Maintenance lockout'
    this.failureRecovery.set(robot.id, this.time + 48)
    this.setRobotStatus(robot, 'Blocked', 'Injected drive-controller failure')
    this.selectedRobotId = robot.id
    this.logEvent('critical', 'Robot failure', `${robot.id} stopped in place; its order was returned to the priority queue and nearby routes were repriced.`)

    for (const other of this.robots) {
      if (!other.failure && other.goal && other.route.some((point) => distance(point, robot.position) < 1.6)) {
        this.replanRobot(other, `Avoiding disabled ${robot.id}`)
      }
    }
  }

  private processExpirations(): void {
    const expiredAisles = this.blockedAisles.filter((aisle) => aisle.expiresAt <= this.time)
    if (expiredAisles.length > 0) {
      this.blockedAisles = this.blockedAisles.filter((aisle) => aisle.expiresAt > this.time)
      for (const aisle of expiredAisles) {
        this.logEvent('success', 'Aisle reopened', `${aisle.id} cleared; normal reservations restored at X ${aisle.x}.`)
      }
    }

    for (const charger of this.chargers) {
      if (!charger.active && charger.outageUntil <= this.time) {
        charger.active = true
        charger.outageUntil = 0
        this.logEvent('success', 'Charger restored', `${charger.id} passed diagnostics and returned to the charging pool.`)
      }
    }

    for (const [robotId, recoveryTime] of [...this.failureRecovery.entries()]) {
      if (recoveryTime > this.time) continue
      const robot = this.robots.find((candidate) => candidate.id === robotId)
      if (robot) {
        robot.failure = false
        robot.phase = 'IDLE'
        robot.battery = Math.max(robot.battery, 36)
        robot.goalLabel = 'Post-maintenance ready'
        robot.waitingSince = this.time
        this.setRobotStatus(robot, 'Idle', 'Maintenance recovery complete')
        this.logEvent('success', 'Robot recovered', `${robot.id} passed self-test and rejoined the assignment pool.`)
      }
      this.failureRecovery.delete(robotId)
    }
  }

  private planRoute(start: Vec2, goal: Vec2, robotId?: string): Vec2[] {
    const startNode = nearestNavNode(start)
    const goalNode = nearestNavNode(goal)
    const startKey = keyOf(startNode)
    const goalKey = keyOf(goalNode)
    if (startKey === goalKey) return distance(start, goal) > 0.22 ? [{ ...goal }] : []

    const open = new Set<string>([startKey])
    const cameFrom = new Map<string, string>()
    const gScore = new Map<string, number>([[startKey, 0]])
    const fScore = new Map<string, number>([[startKey, manhattan(startNode, goalNode)]])
    const nodes = new Map(NAV_NODES.map((node) => [keyOf(node), node]))

    while (open.size > 0) {
      let currentKey = ''
      let currentScore = Number.POSITIVE_INFINITY
      for (const key of open) {
        const score = fScore.get(key) ?? Number.POSITIVE_INFINITY
        if (score < currentScore) {
          currentScore = score
          currentKey = key
        }
      }

      if (currentKey === goalKey) {
        const pathKeys = [currentKey]
        while (cameFrom.has(pathKeys[0])) pathKeys.unshift(cameFrom.get(pathKeys[0])!)
        const path = pathKeys.slice(1).map((key) => ({ ...nodes.get(key)! }))
        if (path.length > 0) path[path.length - 1] = { ...goal }
        return path
      }

      open.delete(currentKey)
      const current = nodes.get(currentKey)!
      for (const neighbor of getBaseNeighbors(current)) {
        if (this.edgeBlocked(current, neighbor)) continue
        const neighborKey = keyOf(neighbor)
        let edgeCost = distance(current, neighbor)
        edgeCost *= this.directionalPenalty(current, neighbor)
        edgeCost += (this.heatByKey.get(neighborKey) ?? 0) * 5.5

        for (const failed of this.robots) {
          if (!failed.failure || failed.id === robotId) continue
          const proximity = distance(neighbor, failed.position)
          if (proximity < 1.5) edgeCost += 45
          else if (proximity < 3.2) edgeCost += 8
        }

        const tentative = (gScore.get(currentKey) ?? Number.POSITIVE_INFINITY) + edgeCost
        if (tentative < (gScore.get(neighborKey) ?? Number.POSITIVE_INFINITY)) {
          cameFrom.set(neighborKey, currentKey)
          gScore.set(neighborKey, tentative)
          fScore.set(neighborKey, tentative + manhattan(neighbor, goalNode))
          open.add(neighborKey)
        }
      }
    }

    return [{ ...goal }]
  }

  private edgeBlocked(a: Vec2, b: Vec2): boolean {
    if (a.x !== b.x) return false
    const midpoint = (a.z + b.z) / 2
    return this.blockedAisles.some(
      (blocked) => Math.abs(blocked.x - a.x) < 0.1 && midpoint > blocked.zMin && midpoint < blocked.zMax,
    )
  }

  private directionalPenalty(a: Vec2, b: Vec2): number {
    if (a.z !== b.z || !CROSS_Z.has(a.z)) return 1
    const eastbound = b.x > a.x
    if (a.z === 0) return eastbound ? 0.72 : 1.65
    if (a.z === -14) return eastbound ? 1.45 : 0.78
    if (a.z === 14) return eastbound ? 0.84 : 1.18
    return 1
  }

  private computeHeat(): void {
    const raw = NAV_NODES.map((node) => {
      let density = 0
      for (const robot of this.robots) {
        const d = distance(node, robot.position)
        density += Math.exp(-(d * d) / 12)
      }
      return { position: { ...node }, density }
    })
    const maxDensity = Math.max(1.4, ...raw.map((cell) => cell.density))
    this.heatCells = raw.map((cell) => ({
      position: cell.position,
      intensity: clamp(cell.density / maxDensity, 0, 1),
    }))
    this.heatByKey = new Map(this.heatCells.map((cell) => [keyOf(cell.position), cell.intensity]))
  }

  private computeMetrics(): Metrics {
    const completed = this.totalCompleted
    const pending = this.orders.filter((order) => order.status !== 'Completed').length
    const active = this.robots.filter(
      (robot) => !robot.failure && !['IDLE', 'CHARGING'].includes(robot.phase),
    ).length
    const charging = this.robots.filter((robot) => robot.phase === 'CHARGING' || robot.phase === 'TO_CHARGE').length
    const blocked = this.robots.filter((robot) => robot.failure || robot.status === 'Blocked').length
    const batteryRisk = this.robots.filter(
      (robot) => robot.battery < 20 && robot.phase !== 'CHARGING' && robot.phase !== 'TO_CHARGE',
    ).length

    const recent = this.completionTimes.filter((entry) => this.time - entry.completedAt <= 120)
    const window = Math.max(30, Math.min(120, this.time - 8 * 3600))
    const throughput = (recent.length / window) * 3600
    const averageFulfillment = this.completionTimes.length > 0
      ? this.completionTimes.slice(-25).reduce((sum, entry) => sum + entry.duration, 0) /
        Math.min(25, this.completionTimes.length)
      : 0

    let closePairs = 0
    for (let i = 0; i < this.robots.length; i += 1) {
      for (let j = i + 1; j < this.robots.length; j += 1) {
        if (distance(this.robots[i].position, this.robots[j].position) < 2.15) closePairs += 1
      }
    }
    const meanHeat = this.heatCells.length > 0
      ? this.heatCells.reduce((sum, cell) => sum + cell.intensity, 0) / this.heatCells.length
      : 0
    const congestion = clamp(closePairs * 2.3 + meanHeat * 42 + this.blockedAisles.length * 4, 0, 100)

    const idle = this.robots.filter((robot) => robot.phase === 'IDLE').length
    const queuePressure = clamp(pending / 35, 0, 1)
    const unnecessaryIdle = idle * queuePressure
    const oldestPending = this.orders
      .filter((order) => order.status !== 'Completed')
      .reduce((oldest, order) => Math.max(oldest, this.time - order.createdAt), 0)
    const latencyPenalty = clamp((oldestPending - 20) * 0.35, 0, 18)
    const health = clamp(
      100 - congestion * 0.34 - blocked * 4.5 - batteryRisk * 2.8 - unnecessaryIdle * 0.7 - latencyPenalty,
      0,
      100,
    )

    return {
      ordersCompleted: completed,
      ordersPending: pending,
      averageFulfillmentTime: averageFulfillment,
      robotsActive: active,
      robotsCharging: charging,
      robotsBlocked: blocked,
      throughputPerHour: throughput,
      congestionIndex: congestion,
      swarmHealth: health,
      batteryRiskCount: batteryRisk,
    }
  }

  private routeLength(start: Vec2, route: Vec2[]): number {
    let total = 0
    let cursor = start
    for (const point of route) {
      total += distance(cursor, point)
      cursor = point
    }
    return total
  }

  private pruneCompletedOrders(): void {
    if (this.orders.length <= 220) return
    const selectedOrderId = this.selectedOrderId
    const openOrders = this.orders.filter((order) => order.status !== 'Completed')
    const completedOrders = this.orders
      .filter((order) => order.status === 'Completed')
      .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
      .filter((order, index) => order.id === selectedOrderId || index < 80)
    this.orders = [...openOrders, ...completedOrders]
  }

  private baseStatusForPhase(phase: RobotPhase): RobotStatus {
    if (phase === 'TO_PICK' || phase === 'PICKING') return 'Picking'
    if (phase === 'TO_PACK' || phase === 'PACKING') return 'Delivering'
    if (phase === 'TO_CHARGE' || phase === 'CHARGING') return 'Charging'
    if (phase === 'FAILED') return 'Blocked'
    return 'Idle'
  }

  private setRobotStatus(robot: RobotState, status: RobotStatus, note: string): void {
    if (robot.status === status) return
    robot.status = status
    robot.statusHistory.unshift({ time: this.time, status, note })
    robot.statusHistory = robot.statusHistory.slice(0, 12)
  }

  private logEvent(
    severity: OperationalEvent['severity'],
    title: string,
    message: string,
  ): void {
    this.events.unshift({
      id: `EVT-${this.eventCounter++}`,
      time: this.time,
      severity,
      title,
      message,
    })
    this.events = this.events.slice(0, 80)
  }

  private pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.random() * items.length)]
  }
}
