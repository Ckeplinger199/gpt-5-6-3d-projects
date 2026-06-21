import * as THREE from 'three'
import type { BuildingStyle } from '../types'
import { seeded } from './math'

const makeCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create 2D texture context')
  return { canvas, context }
}

const finalizeTexture = (
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4,
) => {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  texture.anisotropy = anisotropy
  texture.needsUpdate = true
  return texture
}

const palette: Record<BuildingStyle, { base: string; window: string; mullion: string; lit: string }> = {
  'blue-glass': { base: '#163b52', window: '#2f7895', mullion: '#75a9b8', lit: '#f4d79e' },
  'green-glass': { base: '#164944', window: '#2b8d7f', mullion: '#82c1b5', lit: '#f3db9f' },
  'bronze-glass': { base: '#49362b', window: '#745c48', mullion: '#b49b79', lit: '#ffd69a' },
  'silver-glass': { base: '#53626a', window: '#778d97', mullion: '#c1d0d4', lit: '#fff0c7' },
  stone: { base: '#a99f91', window: '#536671', mullion: '#d4cdc1', lit: '#ffd9a4' },
  brick: { base: '#74463b', window: '#263c47', mullion: '#b77c67', lit: '#ffc980' },
  residential: { base: '#364e59', window: '#5f7c86', mullion: '#aebdc1', lit: '#ffdd9d' },
  garage: { base: '#706e68', window: '#252b2e', mullion: '#97938a', lit: '#ffc97c' },
  hotel: { base: '#826f5a', window: '#49636d', mullion: '#c8b89f', lit: '#ffe1a8' },
}

export const createFacadeTextures = (style: BuildingStyle, seed = 1, reducedQuality = false) => {
  const colors = palette[style]
  const width = reducedQuality ? 128 : 256
  const height = reducedQuality ? 256 : 512
  const { canvas: dayCanvas, context: day } = makeCanvas(width, height)
  const { canvas: nightCanvas, context: night } = makeCanvas(width, height)

  const gradient = day.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, colors.window)
  gradient.addColorStop(0.55, colors.base)
  gradient.addColorStop(1, '#111820')
  day.fillStyle = gradient
  day.fillRect(0, 0, width, height)

  night.fillStyle = '#020303'
  night.fillRect(0, 0, width, height)

  const columns = style === 'residential' ? 10 : style === 'garage' ? 6 : 12
  const rows = reducedQuality ? (style === 'garage' ? 8 : 20) : style === 'garage' ? 12 : 32
  const cellW = width / columns
  const cellH = height / rows

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const random = seeded(seed * 101 + row * 17 + column * 29)
      const insetX = style === 'garage' ? Math.max(1, width / 128) : Math.max(1.5, width / 74)
      const insetY = style === 'garage' ? Math.max(2, height / 128) : Math.max(1.5, height / 170)
      const x = column * cellW + insetX
      const y = row * cellH + insetY
      const windowWidth = cellW - insetX * 2
      const windowHeight = cellH - insetY * 2

      if (style === 'stone' || style === 'brick' || style === 'hotel') {
        day.fillStyle = colors.base
        day.fillRect(column * cellW, row * cellH, cellW, cellH)
      }

      day.fillStyle = random > 0.91 ? '#8aa4ab' : colors.window
      day.globalAlpha = 0.72 + random * 0.2
      day.fillRect(x, y, windowWidth, windowHeight)
      day.globalAlpha = 1

      if (style === 'garage') {
        night.fillStyle = random > 0.72 ? '#7f755d' : '#151719'
        night.fillRect(x, y, windowWidth, windowHeight)
      } else if (random > 0.56) {
        night.fillStyle = random > 0.88 ? '#fff4d8' : colors.lit
        night.globalAlpha = 0.58 + random * 0.42
        night.fillRect(x, y, windowWidth, windowHeight)
        night.globalAlpha = 1
      }
    }
  }

  day.strokeStyle = colors.mullion
  day.globalAlpha = style === 'stone' || style === 'brick' ? 0.42 : 0.58
  day.lineWidth = style === 'garage' ? (reducedQuality ? 2.5 : 5) : reducedQuality ? 1 : 2
  for (let column = 0; column <= columns; column += 1) {
    day.beginPath()
    day.moveTo(column * cellW, 0)
    day.lineTo(column * cellW, height)
    day.stroke()
  }
  for (let row = 0; row <= rows; row += 1) {
    day.beginPath()
    day.moveTo(0, row * cellH)
    day.lineTo(width, row * cellH)
    day.stroke()
  }
  day.globalAlpha = 1

  const reflection = day.createLinearGradient(0, 0, width, 0)
  reflection.addColorStop(0, 'rgba(255,255,255,0.02)')
  reflection.addColorStop(0.45, 'rgba(255,255,255,0.18)')
  reflection.addColorStop(0.54, 'rgba(255,255,255,0.02)')
  reflection.addColorStop(1, 'rgba(255,255,255,0.10)')
  day.fillStyle = reflection
  day.fillRect(0, 0, width, height)

  return {
    map: finalizeTexture(dayCanvas, 1, 1, reducedQuality ? 2 : 4),
    emissiveMap: finalizeTexture(nightCanvas, 1, 1, reducedQuality ? 2 : 4),
  }
}

export const createAsphaltTexture = (reducedQuality = false) => {
  const size = reducedQuality ? 128 : 256
  const { canvas, context } = makeCanvas(size, size)
  context.fillStyle = '#2c3033'
  context.fillRect(0, 0, size, size)

  const speckles = reducedQuality ? 1900 : 7800
  for (let index = 0; index < speckles; index += 1) {
    const value = seeded(index + 9)
    const shade = Math.floor(36 + value * 35)
    context.fillStyle = `rgba(${shade},${shade + 2},${shade + 3},${0.08 + value * 0.13})`
    context.fillRect(seeded(index * 3.1) * size, seeded(index * 7.7) * size, 1, 1)
  }

  context.strokeStyle = 'rgba(10,12,13,0.22)'
  context.lineWidth = 1
  const cracks = reducedQuality ? 5 : 9
  for (let crack = 0; crack < cracks; crack += 1) {
    context.beginPath()
    const startX = seeded(crack * 44) * size
    const startY = seeded(crack * 71) * size
    context.moveTo(startX, startY)
    context.lineTo(
      startX + (seeded(crack * 91) - 0.5) * size * 0.27,
      startY + (seeded(crack * 111) - 0.5) * size * 0.27,
    )
    context.stroke()
  }

  return finalizeTexture(canvas, 18, 18, reducedQuality ? 2 : 4)
}

export const createSidewalkTexture = (reducedQuality = false) => {
  const size = reducedQuality ? 128 : 256
  const { canvas, context } = makeCanvas(size, size)
  context.fillStyle = '#9a968e'
  context.fillRect(0, 0, size, size)
  context.strokeStyle = 'rgba(54,55,54,0.3)'
  context.lineWidth = reducedQuality ? 1 : 2
  const tile = size / 8
  for (let x = 0; x <= size; x += tile) {
    context.beginPath()
    context.moveTo(x, 0)
    context.lineTo(x, size)
    context.stroke()
  }
  for (let y = 0; y <= size; y += tile) {
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(size, y)
    context.stroke()
  }
  const flecks = reducedQuality ? 180 : 600
  for (let index = 0; index < flecks; index += 1) {
    context.fillStyle = `rgba(255,255,255,${seeded(index) * 0.035})`
    context.fillRect(seeded(index * 3) * size, seeded(index * 7) * size, 2, 2)
  }
  return finalizeTexture(canvas, 8, 8, reducedQuality ? 2 : 4)
}

export const createGrassTexture = (reducedQuality = false) => {
  const size = reducedQuality ? 128 : 256
  const { canvas, context } = makeCanvas(size, size)
  context.fillStyle = '#3f6d45'
  context.fillRect(0, 0, size, size)
  const blades = reducedQuality ? 1500 : 6000
  for (let index = 0; index < blades; index += 1) {
    const value = seeded(index * 1.37)
    const r = Math.floor(42 + value * 30)
    const g = Math.floor(80 + value * 55)
    const b = Math.floor(42 + value * 24)
    context.fillStyle = `rgba(${r},${g},${b},0.35)`
    context.fillRect(seeded(index * 3.8) * size, seeded(index * 8.9) * size, 1, reducedQuality ? 1 : 2)
  }
  return finalizeTexture(canvas, 12, 12, reducedQuality ? 2 : 4)
}

export const createSignTexture = (text: string, background = '#173d45', foreground = '#f1f5f4') => {
  const { canvas, context } = makeCanvas(512, 128)
  context.fillStyle = background
  context.fillRect(0, 0, 512, 128)
  context.strokeStyle = 'rgba(255,255,255,0.8)'
  context.lineWidth = 8
  context.strokeRect(6, 6, 500, 116)
  context.fillStyle = foreground
  context.font = '700 54px Arial, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text.toUpperCase(), 256, 66)
  return finalizeTexture(canvas)
}
