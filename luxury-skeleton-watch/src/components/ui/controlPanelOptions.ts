import type { CaseFinish, CrownMode, StrapColor } from '../../types'

export const finishes: Array<{ value: CaseFinish; label: string }> = [
  { value: 'steel', label: 'Steel' },
  { value: 'rose', label: 'Rose' },
  { value: 'dlc', label: 'DLC' },
]

export const straps: Array<{ value: StrapColor; label: string; swatch: string }> = [
  { value: 'obsidian', label: 'Obsidian', swatch: '#161616' },
  { value: 'tobacco', label: 'Tobacco', swatch: '#6f3820' },
  { value: 'navy', label: 'Navy', swatch: '#17243a' },
  { value: 'oxblood', label: 'Oxblood', swatch: '#4a171d' },
]

export const crownModes: Array<{ value: CrownMode; label: string }> = [
  { value: 'wind', label: 'Wind' },
  { value: 'set-time', label: 'Set time' },
]

export const inspectionTargets = [
  { id: 'tourbillon', label: 'Tourbillon' },
  { id: 'gear-train', label: 'Gear train' },
  { id: 'rotor', label: 'Rotor' },
  { id: 'date-wheel', label: 'Date wheel' },
  { id: 'chronograph', label: 'Chronograph' },
]

export function formatOffset(minutes: number) {
  if (minutes === 0) return 'Local'
  const sign = minutes > 0 ? '+' : '−'
  const absolute = Math.abs(minutes)
  const hours = Math.floor(absolute / 60)
  const remainder = absolute % 60
  return `${sign}${hours}:${String(remainder).padStart(2, '0')}`
}
