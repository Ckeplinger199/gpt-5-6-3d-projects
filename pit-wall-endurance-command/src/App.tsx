import { useEffect, useRef, useState } from 'react'
import { PitWallScene } from './components/scene/PitWallScene'
import { HUD, RainLens } from './components/ui/HUD'
import { LoadingOverlay } from './components/ui/LoadingOverlay'
import { useRaceStore } from './store'
import { carWorldPosition, clamp } from './utils'
import * as THREE from 'three'

function SimulationTicker() {
  const frame = useRef<number | null>(null)
  const previous = useRef(performance.now())
  const accumulator = useRef(0)

  useEffect(() => {
    const loop = (now: number) => {
      const delta = Math.min(0.08, (now - previous.current) / 1000)
      previous.current = now
      accumulator.current += delta
      if (accumulator.current >= 1 / 30) {
        useRaceStore.getState().tick(accumulator.current)
        accumulator.current = 0
      }
      frame.current = requestAnimationFrame(loop)
    }
    frame.current = requestAnimationFrame(loop)
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [])
  return null
}

function EngineAudio() {
  const enabled = useRaceStore((state) => state.audioEnabled)
  useEffect(() => {
    if (!enabled) return
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const master = context.createGain()
    const compressor = context.createDynamicsCompressor()
    const filter = context.createBiquadFilter()
    const pan = context.createStereoPanner()
    const engine = context.createOscillator()
    const harmonic = context.createOscillator()
    const engineGain = context.createGain()
    const harmonicGain = context.createGain()
    const worldPosition = new THREE.Vector3()

    master.gain.value = 0.0001
    filter.type = 'lowpass'
    filter.frequency.value = 950
    filter.Q.value = 1.8
    engine.type = 'sawtooth'
    harmonic.type = 'triangle'
    engine.frequency.value = 120
    harmonic.frequency.value = 240
    engineGain.gain.value = 0.7
    harmonicGain.gain.value = 0.28

    engine.connect(engineGain).connect(filter)
    harmonic.connect(harmonicGain).connect(filter)
    filter.connect(pan).connect(compressor).connect(master).connect(context.destination)
    engine.start()
    harmonic.start()
    context.resume().catch(() => undefined)
    master.gain.exponentialRampToValueAtTime(0.055, context.currentTime + 0.18)

    const update = window.setInterval(() => {
      const state = useRaceStore.getState()
      const selected = state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0]
      carWorldPosition(selected, worldPosition)
      const passDistance = Math.abs(worldPosition.x)
      const proximity = clamp(1 - passDistance / 45, 0.12, 1)
      const baseFrequency = 54 + selected.rpm * 0.033
      const doppler = worldPosition.x < 0 ? 1.12 : 0.88
      engine.frequency.setTargetAtTime(baseFrequency * doppler, context.currentTime, 0.055)
      harmonic.frequency.setTargetAtTime(baseFrequency * 2.02 * doppler, context.currentTime, 0.055)
      filter.frequency.setTargetAtTime(520 + selected.throttle * 10 + proximity * 480, context.currentTime, 0.08)
      pan.pan.setTargetAtTime(clamp(worldPosition.x / 28, -1, 1), context.currentTime, 0.06)
      master.gain.setTargetAtTime(0.018 + proximity * 0.05, context.currentTime, 0.08)
    }, 50)

    return () => {
      window.clearInterval(update)
      const now = context.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(0.0001, now, 0.04)
      window.setTimeout(() => {
        try { engine.stop(); harmonic.stop() } catch { /* already stopped */ }
        context.close().catch(() => undefined)
      }, 180)
    }
  }, [enabled])
  return null
}

export default function App() {
  const [sceneReady, setSceneReady] = useState(false)
  const [loadingVisible, setLoadingVisible] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoadingVisible(false), sceneReady ? 850 : 1500)
    return () => window.clearTimeout(timeout)
  }, [sceneReady])

  useEffect(() => {
    const failSafe = window.setTimeout(() => setLoadingVisible(false), 2200)
    return () => window.clearTimeout(failSafe)
  }, [])

  return (
    <main className="app-shell">
      <SimulationTicker />
      <EngineAudio />
      <PitWallScene onReady={() => setSceneReady(true)} />
      <HUD />
      <RainLens />
      <LoadingOverlay visible={loadingVisible} />
    </main>
  )
}
