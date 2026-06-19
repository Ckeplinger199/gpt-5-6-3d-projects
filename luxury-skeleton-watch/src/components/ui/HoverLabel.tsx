import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { HoverInfo } from '../../types'

interface Point {
  left: number
  top: number
}

function overlapArea(a: DOMRect | { left: number; top: number; right: number; bottom: number }, b: DOMRect) {
  const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  return width * height
}

export function HoverLabel({ info }: { info: HoverInfo | null }) {
  const labelRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Point>({ left: 12, top: 12 })

  useLayoutEffect(() => {
    if (!info) return

    const place = () => {
      const label = labelRef.current
      if (!label) return

      const margin = 12
      const width = label.offsetWidth || 270
      const height = label.offsetHeight || 88
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const clampX = (value: number) => Math.min(viewportWidth - width - margin, Math.max(margin, value))
      const clampY = (value: number) => Math.min(viewportHeight - height - margin, Math.max(margin, value))

      const candidates: Point[] = [
        { left: info.x + 20, top: info.y + 18 },
        { left: info.x - width - 20, top: info.y + 18 },
        { left: info.x + 20, top: info.y - height - 18 },
        { left: info.x - width - 20, top: info.y - height - 18 },
        { left: margin, top: info.y - height / 2 },
        { left: viewportWidth - width - margin, top: info.y - height / 2 },
        { left: info.x - width / 2, top: margin },
      ].map(({ left, top }) => ({ left: clampX(left), top: clampY(top) }))

      const avoidRects = Array.from(
        document.querySelectorAll<HTMLElement>('.control-panel, .spec-plaque, .interaction-hint'),
      )
        .filter((element) => getComputedStyle(element).visibility !== 'hidden')
        .map((element) => element.getBoundingClientRect())

      const watchSafeZone = new DOMRect(
        viewportWidth * (viewportWidth > 760 ? 0.2 : 0.08),
        viewportHeight * 0.1,
        viewportWidth * (viewportWidth > 760 ? 0.6 : 0.84),
        viewportHeight * 0.78,
      )

      const score = (candidate: Point) => {
        const rect = {
          left: candidate.left,
          top: candidate.top,
          right: candidate.left + width,
          bottom: candidate.top + height,
        }
        const hardCollision = avoidRects.reduce((sum, avoid) => sum + overlapArea(rect, avoid), 0)
        const faceCollision = overlapArea(rect, watchSafeZone)
        const centerX = candidate.left + width / 2
        const centerY = candidate.top + height / 2
        const pointerDistance = Math.hypot(centerX - info.x, centerY - info.y)
        return hardCollision * 80 + faceCollision * 0.8 + pointerDistance * 0.25
      }

      const best = candidates.reduce((winner, candidate) => (score(candidate) < score(winner) ? candidate : winner))
      setPosition(best)
    }

    const frame = window.requestAnimationFrame(place)
    const settle = window.setTimeout(place, 280)
    const observer = new ResizeObserver(place)
    if (labelRef.current) observer.observe(labelRef.current)
    const panel = document.querySelector<HTMLElement>('.control-panel')
    if (panel) observer.observe(panel)
    window.addEventListener('resize', place)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [info])

  if (!info) return null

  const style: CSSProperties = { left: position.left, top: position.top }

  return (
    <div ref={labelRef} className="hover-label" style={style} role="status">
      <strong>{info.label}</strong>
      <span>{info.detail}</span>
    </div>
  )
}
