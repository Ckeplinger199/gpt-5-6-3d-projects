export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const expApproach = (current: number, target: number, rate: number, dt: number): number =>
  lerp(current, target, 1 - Math.exp(-rate * dt))

export const mod = (value: number, divisor: number): number => ((value % divisor) + divisor) % divisor

export const angularDistanceDeg = (a: number, b: number, period = 360): number => {
  const half = period / 2
  return Math.abs(mod(a - b + half, period) - half)
}

export const pulseWindow = (angle: number, center: number, width: number, period = 720): number => {
  const distance = angularDistanceDeg(angle, center, period)
  if (distance >= width) return 0
  return 0.5 + 0.5 * Math.cos((distance / width) * Math.PI)
}

export const roundTo = (value: number, decimals = 0): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}
