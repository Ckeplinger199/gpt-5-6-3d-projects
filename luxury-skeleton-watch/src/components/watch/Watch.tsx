import type { HoverInfo, WatchSettings } from '../../types'
import { CaseAssembly } from './CaseAssembly'
import { DialAssembly } from './DialAssembly'
import { Hands } from './Hands'
import { Movement } from './Movement'
import { Strap } from './Strap'

interface WatchProps {
  settings: WatchSettings
  activePart: string | null
  onPartHover: (info: HoverInfo | null) => void
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
}

export function Watch({
  settings,
  activePart,
  onPartHover,
  onWind,
  onToggleChronograph,
  onResetChronograph,
}: WatchProps) {
  const shared = { activePart, onPartHover }
  const movementPaused = settings.paused || settings.powerReserve <= 0.01
  const effectiveChronographRunning = settings.chronographRunning && !movementPaused

  return (
    <group rotation-x={0.035}>
      <Strap color={settings.strapColor} finish={settings.finish} />

      <Movement
        {...shared}
        exploded={settings.exploded}
        finish={settings.finish}
        paused={movementPaused}
        mechanicsSpeed={settings.mechanicsSpeed}
        timeOffsetMinutes={settings.timeOffsetMinutes}
        powerReserve={settings.powerReserve}
        windingPulse={settings.windPulse}
        crownMode={settings.crownMode}
        chronographRunning={settings.chronographRunning}
        chronographResetKey={settings.chronographResetKey}
      />

      <DialAssembly
        {...shared}
        exploded={settings.exploded}
        finish={settings.finish}
        powerReserve={settings.powerReserve}
        timeOffsetMinutes={settings.timeOffsetMinutes}
        chronographRunning={effectiveChronographRunning}
        chronographResetKey={settings.chronographResetKey}
        paused={movementPaused}
      />

      <Hands
        {...shared}
        exploded={settings.exploded}
        finish={settings.finish}
        paused={movementPaused}
        timeOffsetMinutes={settings.timeOffsetMinutes}
      />

      <CaseAssembly
        {...shared}
        exploded={settings.exploded}
        finish={settings.finish}
        crownMode={settings.crownMode}
        windPulse={settings.windPulse}
        onWind={onWind}
        onToggleChronograph={onToggleChronograph}
        onResetChronograph={onResetChronograph}
      />
    </group>
  )
}
