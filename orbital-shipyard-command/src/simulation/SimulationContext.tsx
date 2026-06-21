import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type {
  CameraMode,
  EventLogEntry,
  InjectedEvent,
  OverlayKey,
  SelectedObject,
  Severity,
  SimulationState,
} from '../types'

interface SimulationActions {
  togglePause: () => void
  resetSimulation: () => void
  setSpeed: (speed: number) => void
  setCameraMode: (mode: CameraMode) => void
  toggleOverlay: (overlay: OverlayKey) => void
  selectObject: (object: SelectedObject | null) => void
  injectEvent: (event: InjectedEvent, automatic?: boolean) => void
}

interface SimulationApi extends SimulationActions {
  state: SimulationState
}

const initialLog: EventLogEntry[] = [
  { id: 1, orbitalTime: 28_468, severity: 'nominal', code: 'SYS', message: 'Shift control transferred to autonomous construction watch.' },
  { id: 2, orbitalTime: 28_462, severity: 'advisory', code: 'ASM', message: 'Frame section H-17 aligned within 0.8 millimeters.' },
  { id: 3, orbitalTime: 28_455, severity: 'nominal', code: 'LOG', message: 'Cargo tender Kestrel-4 completed pallet handoff at berth C.' },
  { id: 4, orbitalTime: 28_441, severity: 'nominal', code: 'PWR', message: 'Solar wing beta synchronized to orbital sun track.' },
]

function createInitialState(): SimulationState {
  return {
    orbitalTime: 28_468,
    paused: false,
    speed: 1,
    assemblyProgress: 63.4,
    activeDrones: 12,
    totalDrones: 12,
    dockedShips: 2,
    powerLoad: 68,
    thermalRisk: 37,
    hullIntegrity: 98.7,
    delayedTasks: 1,
    alertState: 'nominal',
    alertLabel: 'ALL SYSTEMS NOMINAL',
    cameraMode: 'overview',
    resetRevision: 0,
    overlays: {
      power: false,
      routes: true,
      assembly: true,
      thermal: false,
      collision: false,
      docking: false,
    },
    selected: {
      id: 'starship-aurora',
      kind: 'starship',
      name: 'AURORA // BUILD 07',
      status: 'Assembly in progress',
      description: 'Long-range fusion survey vessel undergoing primary hull closure and propulsion integration.',
    },
    log: initialLog.map((entry) => ({ ...entry })),
    modifiers: {
      overloadUntil: 0,
      coolantLeakUntil: 0,
      priorityUntil: 0,
      dockingDelayUntil: 0,
      droneMalfunctionUntil: 0,
      disabledDroneIndex: null,
    },
  }
}

const eventDefinitions: Record<InjectedEvent, { severity: Severity; code: string; message: string }> = {
  micrometeor: {
    severity: 'warning',
    code: 'MMX',
    message: 'Micrometeor impact registered on frame quadrant 3. Inspection drones rerouted.',
  },
  'drone-malfunction': {
    severity: 'warning',
    code: 'DRN',
    message: 'Construction drone propulsion fault. Recovery tug dispatched.',
  },
  'docking-delay': {
    severity: 'advisory',
    code: 'DCK',
    message: 'Inbound cargo traffic placed in hold due to approach corridor congestion.',
  },
  'power-overload': {
    severity: 'critical',
    code: 'PWR',
    message: 'Main fabrication bus overload. Nonessential loads automatically shed.',
  },
  'coolant-leak': {
    severity: 'critical',
    code: 'THM',
    message: 'Coolant pressure loss detected on radiator loop beta. Isolation valves closing.',
  },
  'priority-order': {
    severity: 'advisory',
    code: 'ORD',
    message: 'Priority build order accepted. Assembly cells escalating to surge cadence.',
  },
}

const SimulationStateContext = createContext<SimulationState | null>(null)
const SimulationActionsContext = createContext<SimulationActions | null>(null)
const SelectedObjectContext = createContext<SelectedObject | null>(null)

function deriveAlert(
  powerLoad: number,
  thermalRisk: number,
  hullIntegrity: number,
  conditions: {
    disabledDrone: boolean
    overloadActive: boolean
    coolantActive: boolean
    dockingDelayed: boolean
    priorityActive: boolean
  },
): { state: Severity; label: string } {
  if (conditions.overloadActive || conditions.coolantActive || powerLoad >= 96 || thermalRisk >= 88 || hullIntegrity < 91) {
    return { state: 'critical', label: 'CRITICAL RESPONSE ACTIVE' }
  }
  if (powerLoad >= 84 || thermalRisk >= 70 || hullIntegrity < 96 || conditions.disabledDrone) {
    return { state: 'warning', label: 'OPERATIONAL WARNING' }
  }
  if (conditions.dockingDelayed || conditions.priorityActive || powerLoad >= 76 || thermalRisk >= 56) {
    return { state: 'advisory', label: 'ADVISORY CONDITIONS' }
  }
  return { state: 'nominal', label: 'ALL SYSTEMS NOMINAL' }
}

export function SimulationProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SimulationState>(() => createInitialState())
  const logId = useRef(10)
  const nextAutoEventAt = useRef(28_468 + 64)

  const prependLog = useCallback((
    log: EventLogEntry[],
    severity: Severity,
    code: string,
    message: string,
    orbitalTime: number,
  ) => {
    const entry: EventLogEntry = { id: logId.current++, orbitalTime, severity, code, message }
    return [entry, ...log].slice(0, 50)
  }, [])

  const injectEvent = useCallback((event: InjectedEvent, automatic = false) => {
    setState((current) => {
      const definition = eventDefinitions[event]
      const t = current.orbitalTime
      const modifiers = { ...current.modifiers }
      let hullIntegrity = current.hullIntegrity
      let delayedTasks = current.delayedTasks
      let powerLoad = current.powerLoad
      let thermalRisk = current.thermalRisk
      let activeDrones = current.activeDrones
      let dockedShips = current.dockedShips

      switch (event) {
        case 'micrometeor':
          hullIntegrity = Math.max(84, current.hullIntegrity - 2.2)
          delayedTasks = Math.min(9, current.delayedTasks + 1)
          break
        case 'drone-malfunction':
          modifiers.disabledDroneIndex = Math.floor((t * 0.73) % current.totalDrones)
          modifiers.droneMalfunctionUntil = t + 42
          activeDrones = Math.max(0, current.totalDrones - 1)
          delayedTasks = Math.min(9, current.delayedTasks + 1)
          break
        case 'docking-delay':
          modifiers.dockingDelayUntil = t + 52
          dockedShips = Math.max(0, current.dockedShips - 1)
          delayedTasks = Math.min(9, current.delayedTasks + 2)
          break
        case 'power-overload':
          modifiers.overloadUntil = t + 34
          powerLoad = 100
          delayedTasks = Math.min(9, current.delayedTasks + 1)
          break
        case 'coolant-leak':
          modifiers.coolantLeakUntil = t + 46
          thermalRisk = Math.min(100, current.thermalRisk + 28)
          delayedTasks = Math.min(9, current.delayedTasks + 2)
          break
        case 'priority-order':
          modifiers.priorityUntil = t + 58
          break
      }

      const source = automatic ? 'AUTONOMOUS EVENT' : 'COMMAND INJECTION'
      const immediateAlert = deriveAlert(powerLoad, thermalRisk, hullIntegrity, {
        disabledDrone: modifiers.droneMalfunctionUntil > t,
        overloadActive: modifiers.overloadUntil > t,
        coolantActive: modifiers.coolantLeakUntil > t,
        dockingDelayed: modifiers.dockingDelayUntil > t,
        priorityActive: modifiers.priorityUntil > t,
      })

      return {
        ...current,
        hullIntegrity,
        powerLoad,
        thermalRisk,
        activeDrones,
        dockedShips,
        delayedTasks,
        modifiers,
        alertState: immediateAlert.state,
        alertLabel: immediateAlert.label,
        log: prependLog(current.log, definition.severity, definition.code, `${source}: ${definition.message}`, t),
      }
    })
  }, [prependLog])

  const togglePause = useCallback(() => setState((current) => ({ ...current, paused: !current.paused })), [])
  const setSpeed = useCallback((speed: number) => {
    const nextSpeed = [0.25, 1, 4, 16].includes(speed) ? speed : 1
    setState((current) => ({ ...current, speed: nextSpeed }))
  }, [])
  const setCameraMode = useCallback((cameraMode: CameraMode) => setState((current) => ({ ...current, cameraMode })), [])
  const toggleOverlay = useCallback((overlay: OverlayKey) => setState((current) => ({
    ...current,
    overlays: { ...current.overlays, [overlay]: !current.overlays[overlay] },
  })), [])
  const selectObject = useCallback((selected: SelectedObject | null) => setState((current) => ({ ...current, selected })), [])
  const resetSimulation = useCallback(() => {
    const fresh = createInitialState()
    logId.current = 10
    nextAutoEventAt.current = fresh.orbitalTime + 64
    setState((current) => ({ ...fresh, resetRevision: current.resetRevision + 1 }))
  }, [])

  useEffect(() => {
    let previous = performance.now()
    const lowQuality = new URLSearchParams(window.location.search).get('quality') === 'low'
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tickInterval = lowQuality || reducedMotion ? 200 : 100

    const interval = window.setInterval(() => {
      const now = performance.now()
      const elapsed = Math.min(0.5, (now - previous) / 1000)
      previous = now

      setState((current) => {
        if (current.paused) return current

        const dt = elapsed * current.speed
        const orbitalTime = current.orbitalTime + dt
        const malfunctionActive = current.modifiers.droneMalfunctionUntil > orbitalTime
        const overloadActive = current.modifiers.overloadUntil > orbitalTime
        const coolantActive = current.modifiers.coolantLeakUntil > orbitalTime
        const priorityActive = current.modifiers.priorityUntil > orbitalTime
        const dockingDelayed = current.modifiers.dockingDelayUntil > orbitalTime

        const activeDrones = current.totalDrones - (malfunctionActive ? 1 : 0)
        const assemblyRate = 0.0065 *
          (priorityActive ? 2.8 : 1) *
          (overloadActive ? 0.25 : 1) *
          (coolantActive ? 0.65 : 1) *
          (activeDrones / current.totalDrones)
        const assemblyProgress = Math.min(100, current.assemblyProgress + dt * assemblyRate)

        const powerWave = 6 * Math.sin(orbitalTime * 0.09) + 3 * Math.sin(orbitalTime * 0.27)
        const powerLoad = Math.min(100, Math.max(38,
          65 + powerWave + (priorityActive ? 12 : 0) + (overloadActive ? 31 : 0) + (coolantActive ? 5 : 0),
        ))

        const targetThermal = 14 + powerLoad * 0.28 + (coolantActive ? 31 : 0) + (overloadActive ? 7 : 0)
        const thermalRisk = Math.min(100, Math.max(18,
          current.thermalRisk + (targetThermal - current.thermalRisk) * Math.min(1, dt * 0.16),
        ))

        const dockCycle = orbitalTime % 110
        const dockedShips = dockingDelayed ? 1 : dockCycle > 22 && dockCycle < 76 ? 2 : 1

        let delayedTasks = current.delayedTasks
        if (
          !malfunctionActive && !overloadActive && !coolantActive && !dockingDelayed && delayedTasks > 1 &&
          Math.floor(orbitalTime) !== Math.floor(current.orbitalTime) && Math.floor(orbitalTime) % 19 === 0
        ) delayedTasks = Math.max(1, delayedTasks - 1)

        const maintenanceRate = !overloadActive && !coolantActive ? 0.0014 * (activeDrones / current.totalDrones) : 0
        const hullIntegrity = Math.min(98.7, current.hullIntegrity + dt * maintenanceRate)

        let log = current.log
        const crossed = (until: number) => until > current.orbitalTime && until <= orbitalTime
        if (crossed(current.modifiers.droneMalfunctionUntil)) {
          log = prependLog(log, 'nominal', 'DRN', 'RECOVERY COMPLETE: Disabled construction drone returned to service.', orbitalTime)
        }
        if (crossed(current.modifiers.dockingDelayUntil)) {
          log = prependLog(log, 'nominal', 'DCK', 'CORRIDOR CLEAR: Cargo approach traffic released from hold.', orbitalTime)
        }
        if (crossed(current.modifiers.overloadUntil)) {
          log = prependLog(log, 'nominal', 'PWR', 'BUS STABLE: Fabrication loads restored after overload isolation.', orbitalTime)
        }
        if (crossed(current.modifiers.coolantLeakUntil)) {
          log = prependLog(log, 'nominal', 'THM', 'LOOP SECURED: Radiator beta coolant pressure restored.', orbitalTime)
        }
        if (crossed(current.modifiers.priorityUntil)) {
          log = prependLog(log, 'advisory', 'ORD', 'PRIORITY COMPLETE: Assembly cells returning to standard cadence.', orbitalTime)
        }

        const alert = deriveAlert(powerLoad, thermalRisk, hullIntegrity, {
          disabledDrone: malfunctionActive,
          overloadActive,
          coolantActive,
          dockingDelayed,
          priorityActive,
        })

        return {
          ...current,
          orbitalTime,
          assemblyProgress,
          activeDrones,
          dockedShips,
          powerLoad,
          thermalRisk,
          hullIntegrity,
          delayedTasks,
          alertState: alert.state,
          alertLabel: alert.label,
          log,
          modifiers: {
            ...current.modifiers,
            disabledDroneIndex: malfunctionActive ? current.modifiers.disabledDroneIndex : null,
          },
        }
      })
    }, tickInterval)

    return () => window.clearInterval(interval)
  }, [prependLog])

  useEffect(() => {
    if (state.paused || state.orbitalTime < nextAutoEventAt.current) return
    const candidates: InjectedEvent[] = [
      'micrometeor', 'drone-malfunction', 'docking-delay', 'power-overload', 'coolant-leak', 'priority-order',
    ]
    const event = candidates[Math.floor(Math.random() * candidates.length)]
    nextAutoEventAt.current = state.orbitalTime + 68 + Math.random() * 62
    injectEvent(event, true)
  }, [injectEvent, state.orbitalTime, state.paused])

  const actions = useMemo<SimulationActions>(() => ({
    togglePause,
    resetSimulation,
    setSpeed,
    setCameraMode,
    toggleOverlay,
    selectObject,
    injectEvent,
  }), [injectEvent, resetSimulation, selectObject, setCameraMode, setSpeed, toggleOverlay, togglePause])

  return (
    <SimulationActionsContext.Provider value={actions}>
      <SimulationStateContext.Provider value={state}>
        <SelectedObjectContext.Provider value={state.selected}>
          {children}
        </SelectedObjectContext.Provider>
      </SimulationStateContext.Provider>
    </SimulationActionsContext.Provider>
  )
}

export function useSimulation() {
  const state = useContext(SimulationStateContext)
  const actions = useContext(SimulationActionsContext)
  if (!state || !actions) throw new Error('useSimulation must be used within SimulationProvider')
  return { state, ...actions }
}

export function useSimulationActions() {
  const actions = useContext(SimulationActionsContext)
  if (!actions) throw new Error('useSimulationActions must be used within SimulationProvider')
  return actions
}

export function useSelectedObject() {
  return useContext(SelectedObjectContext)
}
