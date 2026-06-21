import { useEffect, useRef } from 'react'
import { useGameStore } from '../game/store'

export const useGameLoop = () => {
  const tick = useGameStore((state) => state.tick)
  const frameRef = useRef<number | null>(null)
  const lastRef = useRef<number | null>(null)
  const accumulatorRef = useRef(0)

  useEffect(() => {
    lastRef.current = performance.now()
    const loop = (now: number) => {
      const previous = lastRef.current ?? now
      const elapsed = Math.min((now - previous) / 1000, 0.5)
      lastRef.current = now
      accumulatorRef.current += elapsed
      if (accumulatorRef.current >= 0.18) {
        tick(accumulatorRef.current)
        accumulatorRef.current = 0
      }
      frameRef.current = requestAnimationFrame(loop)
    }
    frameRef.current = requestAnimationFrame(loop)
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    }
  }, [tick])
}
