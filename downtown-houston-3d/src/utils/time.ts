export const formatHour = (hour: number) => {
  const wrapped = ((hour % 24) + 24) % 24
  const totalMinutes = Math.round(wrapped * 60) % (24 * 60)
  const whole = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const suffix = whole >= 12 ? 'PM' : 'AM'
  const displayHour = whole % 12 || 12
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${suffix}`
}
