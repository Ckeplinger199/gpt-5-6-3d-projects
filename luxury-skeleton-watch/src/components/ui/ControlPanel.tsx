import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { CaseFinish, CrownMode, StrapColor, WatchSettings } from '../../types'
import { AppearanceControls } from './AppearanceControls'
import { InspectionControls } from './InspectionControls'
import { MechanicsControls } from './MechanicsControls'
import { PanelHeader } from './PanelHeader'
import { PanelQuickActions } from './PanelQuickActions'

interface ControlPanelProps {
  open: boolean
  settings: WatchSettings
  onOpenChange: (open: boolean) => void
  onToggleExploded: () => void
  onTogglePaused: () => void
  onFinishChange: (finish: CaseFinish) => void
  onStrapChange: (color: StrapColor) => void
  onCrownModeChange: (mode: CrownMode) => void
  onSpeedChange: (speed: number) => void
  onTimeOffsetChange: (minutes: number) => void
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
  onInspectPart: (id: string) => void
  onResetCamera: () => void
}

export function ControlPanel({
  open,
  settings,
  onOpenChange,
  onToggleExploded,
  onTogglePaused,
  onFinishChange,
  onStrapChange,
  onCrownModeChange,
  onSpeedChange,
  onTimeOffsetChange,
  onWind,
  onToggleChronograph,
  onResetChronograph,
  onInspectPart,
  onResetCamera,
}: ControlPanelProps) {
  const [now, setNow] = useState(() => Date.now())
  const [showScrollCue, setShowScrollCue] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [])

  const updateScrollCue = useCallback(() => {
    const body = bodyRef.current
    if (!body || !open) {
      setShowScrollCue(false)
      return
    }
    setShowScrollCue(body.scrollHeight - body.scrollTop - body.clientHeight > 14)
  }, [open])

  const handlePanelKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const body = bodyRef.current
      if (!body) return

      const maxScroll = body.scrollHeight - body.clientHeight
      const pageStep = body.clientHeight * 0.86
      const lineStep = 48
      let nextScroll: number | null = null

      if (event.key === 'End') nextScroll = maxScroll
      if (event.key === 'Home') nextScroll = 0
      if (event.key === 'PageDown') nextScroll = body.scrollTop + pageStep
      if (event.key === 'PageUp') nextScroll = body.scrollTop - pageStep
      if (event.key === 'ArrowDown') nextScroll = body.scrollTop + lineStep
      if (event.key === 'ArrowUp') nextScroll = body.scrollTop - lineStep

      if (nextScroll === null) return
      event.preventDefault()
      body.scrollTop = Math.max(0, Math.min(maxScroll, nextScroll))
      window.requestAnimationFrame(updateScrollCue)
    },
    [updateScrollCue],
  )

  useEffect(() => {
    const body = bodyRef.current
    if (!body || !open) return
    const frame = window.requestAnimationFrame(updateScrollCue)
    const observer = new ResizeObserver(updateScrollCue)
    observer.observe(body)
    window.addEventListener('resize', updateScrollCue)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', updateScrollCue)
    }
  }, [open, updateScrollCue])

  const displayedTime = useMemo(() => {
    const date = new Date(now + settings.timeOffsetMinutes * 60_000)
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date)
  }, [now, settings.timeOffsetMinutes])
  const outOfPower = settings.powerReserve <= 0.01
  const movementStopped = settings.paused || outOfPower
  const chronographStatus = settings.chronographRunning
    ? outOfPower
      ? 'Out of power'
      : settings.paused
        ? 'Paused'
        : 'Running'
    : 'Stopped'
  const chronographButtonLabel = settings.chronographRunning
    ? 'Stop'
    : movementStopped
      ? 'Arm'
      : 'Start'
  const crownActionLabel = settings.crownMode === 'wind' ? 'Wind crown · +9%' : 'Set hands · +15 min'
  const beatRate = Math.round(28_800 * settings.mechanicsSpeed)
  const amplitude = movementStopped
    ? 0
    : Math.round(236 + settings.powerReserve * 0.42 - Math.max(0, settings.mechanicsSpeed - 1) * 12)
  const torqueState = outOfPower ? 'Empty' : settings.powerReserve < 28 ? 'Low' : settings.powerReserve > 82 ? 'High' : 'Stable'


  return (
    <aside
      className={`control-panel ${open ? 'is-open' : 'is-closed'} ${showScrollCue ? 'has-scroll-cue' : ''}`}
      aria-label="Watch controls"
    >
      <PanelHeader open={open} onOpenChange={onOpenChange} />

      <div
        ref={bodyRef}
        className="panel-body"
        onScroll={updateScrollCue}
        onKeyDown={handlePanelKeyDown}
        aria-hidden={!open}
        aria-label="Detailed watch controls"
        inert={!open}
        tabIndex={open ? 0 : -1}
      >
        <PanelQuickActions
          settings={settings}
          displayedTime={displayedTime}
          beatRate={beatRate}
          amplitude={amplitude}
          torqueState={torqueState}
          onToggleExploded={onToggleExploded}
          onTogglePaused={onTogglePaused}
          onResetCamera={onResetCamera}
        />
        <AppearanceControls
          settings={settings}
          onFinishChange={onFinishChange}
          onStrapChange={onStrapChange}
        />
        <MechanicsControls
          settings={settings}
          crownActionLabel={crownActionLabel}
          chronographStatus={chronographStatus}
          chronographButtonLabel={chronographButtonLabel}
          onCrownModeChange={onCrownModeChange}
          onSpeedChange={onSpeedChange}
          onTimeOffsetChange={onTimeOffsetChange}
          onWind={onWind}
          onToggleChronograph={onToggleChronograph}
          onResetChronograph={onResetChronograph}
        />
        <InspectionControls onInspectPart={onInspectPart} />
      </div>
      <div className="panel-scroll-cue" aria-hidden={!showScrollCue}>
        <span>More controls below</span>
        <b>↓</b>
      </div>
    </aside>
  )
}
