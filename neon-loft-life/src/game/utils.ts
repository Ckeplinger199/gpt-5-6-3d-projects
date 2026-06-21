export const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value))

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const formatClock = (totalMinutes: number) => {
  const minutes = Math.floor(totalMinutes % 1440)
  const hour24 = Math.floor(minutes / 60)
  const minute = minutes % 60
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour = hour24 % 12 || 12
  return `${hour}:${minute.toString().padStart(2, '0')} ${suffix}`
}

export const getDay = (totalMinutes: number) => Math.floor(totalMinutes / 1440) + 1

export const distance2D = (a: [number, number], b: [number, number]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1])

export const rotateOffset = (offset: [number, number], rotation: number): [number, number] => {
  const cos = Math.cos(rotation)
  const sin = Math.sin(rotation)
  return [offset[0] * cos - offset[1] * sin, offset[0] * sin + offset[1] * cos]
}

export const timeOfDay = (totalMinutes: number) => {
  const hour = (totalMinutes % 1440) / 60
  if (hour >= 5 && hour < 11) return 'morning'
  if (hour >= 11 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 22) return 'evening'
  return 'night'
}
