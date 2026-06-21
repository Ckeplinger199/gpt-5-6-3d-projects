import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { compoundColor, formatLapTime } from '../../utils'

type ScreenType = 'systems' | 'strategy' | 'timing'

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill = '#071016', stroke = '#1b3440') {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#7e9aa7', size = 15, align: CanvasTextAlign = 'left') {
  ctx.fillStyle = color
  ctx.font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function value(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#eaf8ff', size = 28, align: CanvasTextAlign = 'left') {
  ctx.fillStyle = color
  ctx.font = `700 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function bar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, amount: number, color: string, marker?: number) {
  ctx.fillStyle = '#132129'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = color
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, amount)), h)
  if (marker !== undefined) {
    ctx.fillStyle = '#edf8fb'
    ctx.fillRect(x + w * marker - 1, y - 2, 2, h + 4)
  }
}

function drawTrace(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, elapsed: number, seed: number, color: string, scale = 1) {
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = 0; i <= 80; i += 1) {
    const p = i / 80
    const wave = Math.sin((p * 14 + elapsed * 1.8 + seed * 9)) * 0.24 + Math.sin(p * 38 + seed * 4) * 0.08
    const yy = y + h * (0.5 - wave * scale)
    const xx = x + p * w
    if (i === 0) ctx.moveTo(xx, yy)
    else ctx.lineTo(xx, yy)
  }
  ctx.stroke()
}

function drawSystems(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const state = useRaceStore.getState()
  const car = state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0]
  const time = state.elapsed

  ctx.fillStyle = '#03080b'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#07151c'
  ctx.fillRect(0, 0, width, 42)
  label(ctx, 'LIVE CAR SYSTEMS', 18, 27, '#52d8f2', 16)
  label(ctx, `${car.team.toUpperCase()}  //  ${car.number}`, width - 18, 27, '#d8eff5', 16, 'right')

  panel(ctx, 16, 56, 194, 132)
  label(ctx, 'SPEED', 30, 82)
  value(ctx, `${Math.round(car.speed)}`, 28, 133, '#effcff', 46)
  label(ctx, 'KM/H', 135, 132, '#5e8291', 13)
  label(ctx, 'GEAR', 31, 170)
  value(ctx, car.gear === 0 ? 'N' : String(car.gear), 105, 174, car.gear === 0 ? '#ffca48' : '#52e1ff', 35)

  panel(ctx, 222, 56, width - 238, 132)
  label(ctx, 'POWERTRAIN TRACE', 236, 80)
  drawTrace(ctx, 238, 93, width - 270, 72, time, car.seed, '#40d7ee', 1.05)
  drawTrace(ctx, 238, 93, width - 270, 72, time * 0.82, car.seed + 0.2, '#ec4f6c', 0.68)
  label(ctx, `${Math.round(car.rpm)} RPM`, width - 30, 177, '#d8f8ff', 16, 'right')

  const metrics = [
    ['FUEL', car.fuel / 100, `${car.fuel.toFixed(1)}%`, '#33cfa6'],
    ['ENERGY', car.energy / 100, `${Math.round(car.energy)}%`, '#41b8ff'],
    ['TIRE WEAR', car.tireWear / 100, `${Math.round(car.tireWear)}%`, car.tireWear > 62 ? '#ff566f' : '#f7c845'],
    ['BRAKE', car.brakeTemp / 900, `${Math.round(car.brakeTemp)}°`, car.brakeTemp > 735 ? '#ff4d5e' : '#e89042'],
    ['ENGINE', car.engineTemp / 120, `${Math.round(car.engineTemp)}°`, car.engineTemp > 105 ? '#ff4d5e' : '#8bc76e']
  ] as const

  metrics.forEach((metric, index) => {
    const y = 212 + index * 40
    label(ctx, metric[0], 20, y + 13, '#7f9aa5', 13)
    bar(ctx, 117, y, width - 225, 14, metric[1], metric[3])
    value(ctx, metric[2], width - 18, y + 14, '#e9f7fb', 15, 'right')
  })

  panel(ctx, 16, height - 76, width - 32, 58, '#081217')
  label(ctx, `${car.tireCompound}  //  ${car.tireAgeLaps} LAPS`, 30, height - 43, compoundColor(car.tireCompound), 17)
  const warning = car.warnings[0] ?? 'SYSTEMS NOMINAL'
  label(ctx, warning, width - 28, height - 43, car.warnings.length ? '#ffbf47' : '#6bddb7', 16, 'right')
}

function drawStrategy(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const state = useRaceStore.getState()
  const car = state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0]
  const { conditions, elapsed } = state
  ctx.fillStyle = '#03080b'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#0a141a'
  ctx.fillRect(0, 0, width, 42)
  label(ctx, 'RACE STRATEGY / WEATHER', 18, 27, '#52d8f2', 16)
  label(ctx, `LAP ${car.lap}  P${car.position}`, width - 18, 27, '#effcff', 16, 'right')

  panel(ctx, 16, 56, 318, 230)
  label(ctx, 'CIRCUIT MAP', 30, 80)
  ctx.strokeStyle = '#304955'
  ctx.lineWidth = 13
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(56, 205)
  ctx.bezierCurveTo(42, 119, 126, 87, 172, 118)
  ctx.bezierCurveTo(224, 151, 286, 90, 301, 145)
  ctx.bezierCurveTo(316, 202, 241, 253, 177, 237)
  ctx.bezierCurveTo(111, 220, 71, 268, 56, 205)
  ctx.stroke()
  ctx.strokeStyle = '#6f8994'
  ctx.lineWidth = 3
  ctx.stroke()

  state.cars.forEach((raceCar, index) => {
    const angle = raceCar.visualProgress * Math.PI * 2
    const x = 174 + Math.cos(angle) * (105 + Math.sin(angle * 2) * 22)
    const y = 177 + Math.sin(angle) * 63
    ctx.beginPath()
    ctx.fillStyle = raceCar.id === car.id ? '#ffffff' : raceCar.accent
    ctx.arc(x, y, raceCar.id === car.id ? 6 : 3.5, 0, Math.PI * 2)
    ctx.fill()
    if (raceCar.id === car.id) label(ctx, raceCar.number, x + 9, y + 4, '#eafaff', 12)
    if (index === 0) ctx.closePath()
  })

  panel(ctx, 346, 56, width - 362, 230)
  label(ctx, 'WEATHER RADAR', 360, 80)
  const radarX = 484
  const radarY = 171
  for (let radius = 30; radius <= 96; radius += 22) {
    ctx.strokeStyle = '#1e3a45'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(radarX, radarY, radius, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.strokeStyle = '#244955'
  ctx.beginPath(); ctx.moveTo(radarX - 100, radarY); ctx.lineTo(radarX + 100, radarY); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(radarX, radarY - 100); ctx.lineTo(radarX, radarY + 100); ctx.stroke()
  if (conditions.rain) {
    const sweep = (elapsed * 9) % 55
    ctx.fillStyle = 'rgba(41,132,255,0.24)'
    ctx.beginPath(); ctx.ellipse(radarX - 24 + sweep * 0.18, radarY - 22, 76, 43, -0.48, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(56,214,214,0.34)'
    ctx.beginPath(); ctx.ellipse(radarX + 15, radarY + 15, 44, 28, 0.3, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(238,206,60,0.48)'
    ctx.beginPath(); ctx.arc(radarX - 5, radarY + 8, 17, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = 'rgba(54,195,160,0.22)'
    ctx.beginPath(); ctx.arc(radarX + 40, radarY - 34, 24, 0, Math.PI * 2); ctx.fill()
  }
  ctx.strokeStyle = '#4cd9eb'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(radarX, radarY); ctx.lineTo(radarX + Math.cos(elapsed) * 98, radarY + Math.sin(elapsed) * 98); ctx.stroke()
  label(ctx, conditions.rain ? 'HEAVY CELL / 4 MIN' : 'TRACK DRY / 18.4°C', 360, 272, conditions.rain ? '#55a6ff' : '#65d9ba', 14)

  panel(ctx, 16, 300, width - 32, 100)
  label(ctx, 'STINT PLAN', 30, 324)
  const startX = 30
  const timelineY = 346
  const timelineW = width - 60
  ctx.fillStyle = '#17252c'; ctx.fillRect(startX, timelineY, timelineW, 19)
  ctx.fillStyle = compoundColor(car.tireCompound); ctx.fillRect(startX, timelineY, timelineW * 0.47, 19)
  ctx.fillStyle = compoundColor(car.plannedCompound); ctx.fillRect(startX + timelineW * 0.47, timelineY, timelineW * 0.36, 19)
  ctx.fillStyle = '#27343a'; ctx.fillRect(startX + timelineW * 0.83, timelineY, timelineW * 0.17, 19)
  label(ctx, `CURRENT ${car.tireCompound}`, startX, 388, '#d9edf3', 12)
  label(ctx, `NEXT ${car.plannedCompound}`, startX + timelineW * 0.49, 388, compoundColor(car.plannedCompound), 12)
  label(ctx, conditions.pitWindow ? 'WINDOW OPEN' : 'EXTEND', startX + timelineW, 388, conditions.pitWindow ? '#58e4b5' : '#ffbf47', 12, 'right')

  label(ctx, `LAST ${formatLapTime(car.lastLap)}`, 18, height - 16, '#8ca6b0', 13)
  label(ctx, conditions.safetyCar ? 'SAFETY CAR' : conditions.yellow ? 'FCY ACTIVE' : 'GREEN', width - 18, height - 16, conditions.yellow ? '#ffd03b' : '#4ee7a7', 13, 'right')
}

function drawTiming(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const state = useRaceStore.getState()
  ctx.fillStyle = '#020608'; ctx.fillRect(0, 0, width, height)
  label(ctx, 'RACE TIMING', 16, 28, '#51d9ef', 16)
  state.cars.forEach((car, index) => {
    const y = 51 + index * 40
    ctx.fillStyle = car.id === state.selectedCarId ? '#112c38' : index % 2 ? '#071015' : '#091319'
    ctx.fillRect(10, y - 20, width - 20, 34)
    value(ctx, String(car.position), 22, y + 5, '#7f9eaa', 17)
    ctx.fillStyle = car.color; ctx.fillRect(52, y - 15, 5, 24)
    value(ctx, car.number, 68, y + 6, '#f0fbff', 20)
    label(ctx, car.driverCode, 126, y + 5, '#a8c0c9', 15)
    label(ctx, car.class === 'HYPERCAR' ? 'HYP' : 'GT3', 196, y + 5, car.class === 'HYPERCAR' ? '#52dfff' : '#e9b95c', 13)
    label(ctx, car.position === 1 ? 'LEADER' : `+${car.gapSeconds.toFixed(1)}`, width - 18, y + 5, '#d8e8ed', 15, 'right')
  })
}

export function MonitorMaterial({ type }: { type: ScreenType }) {
  const canvas = useMemo(() => {
    const next = document.createElement('canvas')
    next.width = 640
    next.height = 400
    return next
  }, [])
  const texture = useMemo(() => {
    const next = new THREE.CanvasTexture(canvas)
    next.colorSpace = THREE.SRGBColorSpace
    next.minFilter = THREE.LinearFilter
    next.magFilter = THREE.LinearFilter
    next.generateMipmaps = false
    return next
  }, [canvas])
  const lastDraw = useRef(-1)

  useFrame(({ clock }) => {
    if (clock.elapsedTime - lastDraw.current < 0.09) return
    lastDraw.current = clock.elapsedTime
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (type === 'systems') drawSystems(ctx, canvas.width, canvas.height)
    else if (type === 'strategy') drawStrategy(ctx, canvas.width, canvas.height)
    else drawTiming(ctx, canvas.width, canvas.height)
    texture.needsUpdate = true
  })

  useEffect(() => () => texture.dispose(), [texture])
  return <meshBasicMaterial map={texture} toneMapped={false} />
}
