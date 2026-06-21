import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { WarehouseEngine } from './engine'
import type { InjectedEvent, OverlaySettings, SimulationSnapshot } from './types'

interface SimulationActions {
  toggleRunning: () => void
  resetSimulation: () => void
  setSpeed: (speed: number) => void
  toggleOverlay: (key: keyof OverlaySettings) => void
  selectRobot: (robotId: string | null) => void
  selectOrder: (orderId: string | null) => void
  injectEvent: (type: InjectedEvent) => void
  refresh: () => void
}

interface SimulationContextValue {
  engine: WarehouseEngine
  snapshot: SimulationSnapshot
  actions: SimulationActions
}

const SimulationContext = createContext<SimulationContextValue | null>(null)

export function SimulationProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<WarehouseEngine | null>(null)
  if (!engineRef.current) engineRef.current = new WarehouseEngine()
  const engine = engineRef.current
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => engine.snapshot())

  const refresh = useCallback(() => setSnapshot(engine.snapshot()), [engine])

  useEffect(() => {
    let lastTick = performance.now()
    let frameId = 0
    const simulationLoop = (now: number) => {
      engine.tick((now - lastTick) / 1000)
      lastTick = now
      frameId = window.requestAnimationFrame(simulationLoop)
    }
    frameId = window.requestAnimationFrame(simulationLoop)
    return () => window.cancelAnimationFrame(frameId)
  }, [engine])

  useEffect(() => {
    const interval = window.setInterval(refresh, 220)
    return () => window.clearInterval(interval)
  }, [refresh])

  const actions = useMemo<SimulationActions>(() => ({
    toggleRunning: () => {
      engine.toggleRunning()
      refresh()
    },
    resetSimulation: () => {
      engine.reset()
      refresh()
    },
    setSpeed: (speed) => {
      engine.setSpeed(speed)
      refresh()
    },
    toggleOverlay: (key) => {
      engine.toggleOverlay(key)
      refresh()
    },
    selectRobot: (robotId) => {
      engine.selectRobot(robotId)
      refresh()
    },
    selectOrder: (orderId) => {
      engine.selectOrder(orderId)
      refresh()
    },
    injectEvent: (type) => {
      engine.injectEvent(type)
      refresh()
    },
    refresh,
  }), [engine, refresh])

  const value = useMemo(() => ({ engine, snapshot, actions }), [engine, snapshot, actions])
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
}

export function useSimulation(): SimulationContextValue {
  const context = useContext(SimulationContext)
  if (!context) throw new Error('useSimulation must be used inside SimulationProvider')
  return context
}
