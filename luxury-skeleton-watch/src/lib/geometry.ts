import * as THREE from 'three'

export function createAnnulusGeometry(
  outerRadius: number,
  innerRadius: number,
  depth: number,
  bevelSize = 0.04,
  curveSegments = 96,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false)

  const hole = new THREE.Path()
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true)
  shape.holes.push(hole)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelSegments: 3,
    bevelSize,
    bevelThickness: Math.min(bevelSize, depth * 0.3),
    curveSegments,
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

export function createGearGeometry(
  teeth: number,
  outerRadius: number,
  rootRadius: number,
  innerRadius: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const step = (Math.PI * 2) / teeth

  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const center = tooth * step
    const samples: Array<[number, number]> = [
      [center - step * 0.5, rootRadius],
      [center - step * 0.29, rootRadius],
      [center - step * 0.2, outerRadius],
      [center + step * 0.2, outerRadius],
      [center + step * 0.29, rootRadius],
      [center + step * 0.5, rootRadius],
    ]

    samples.forEach(([angle, radius], index) => {
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (tooth === 0 && index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })
  }
  shape.closePath()

  const hole = new THREE.Path()
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true)
  shape.holes.push(hole)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: Math.min(0.025, depth * 0.18),
    bevelThickness: Math.min(0.02, depth * 0.16),
    curveSegments: Math.max(32, teeth * 2),
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

export function createHandGeometry(
  length: number,
  width: number,
  tail: number,
  depth: number,
  skeletonized: boolean,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(-width * 0.22, -tail)
  shape.lineTo(-width * 0.52, 0.08)
  shape.lineTo(-width * 0.32, length * 0.78)
  shape.lineTo(0, length)
  shape.lineTo(width * 0.32, length * 0.78)
  shape.lineTo(width * 0.52, 0.08)
  shape.lineTo(width * 0.22, -tail)
  shape.closePath()

  if (skeletonized) {
    const opening = new THREE.Path()
    opening.moveTo(-width * 0.13, length * 0.2)
    opening.lineTo(-width * 0.1, length * 0.69)
    opening.lineTo(0, length * 0.83)
    opening.lineTo(width * 0.1, length * 0.69)
    opening.lineTo(width * 0.13, length * 0.2)
    opening.closePath()
    shape.holes.push(opening)
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.018,
    bevelThickness: 0.015,
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

export function createBridgeGeometry(
  points: THREE.Vector3[],
  radius: number,
  segments = 72,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points)
  return new THREE.TubeGeometry(curve, segments, radius, 10, false)
}

export function createSpiralGeometry(
  turns: number,
  maxRadius: number,
  tubeRadius: number,
): THREE.TubeGeometry {
  const points: THREE.Vector3[] = []
  const count = 180
  for (let index = 0; index <= count; index += 1) {
    const t = index / count
    const angle = t * Math.PI * 2 * turns
    const radius = 0.04 + t * maxRadius
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), count, tubeRadius, 6, false)
}

interface TextTextureOptions {
  width?: number
  height?: number
  color?: string
  font?: string
  background?: string
  align?: CanvasTextAlign
  letterSpacing?: number
  lineHeight?: number
  uppercase?: boolean
  stroke?: string
}

export function createTextTexture(
  lines: string[],
  options: TextTextureOptions = {},
): THREE.CanvasTexture {
  const width = options.width ?? 1024
  const height = options.height ?? 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  context.clearRect(0, 0, width, height)

  if (options.background) {
    context.fillStyle = options.background
    context.fillRect(0, 0, width, height)
  }

  const font = options.font ?? '700 64px Inter, Arial, sans-serif'
  const align = options.align ?? 'center'
  const lineHeight = options.lineHeight ?? 76
  context.font = font
  context.textAlign = align
  context.textBaseline = 'middle'
  context.fillStyle = options.color ?? '#f7e5bf'
  if (options.stroke) {
    context.strokeStyle = options.stroke
    context.lineWidth = 3
  }

  const anchorX = align === 'left' ? 24 : align === 'right' ? width - 24 : width / 2
  const blockHeight = (lines.length - 1) * lineHeight
  lines.forEach((raw, lineIndex) => {
    const text = options.uppercase === false ? raw : raw.toUpperCase()
    const y = height / 2 - blockHeight / 2 + lineIndex * lineHeight
    if (options.letterSpacing && options.letterSpacing > 0) {
      drawLetterSpacedText(context, text, anchorX, y, options.letterSpacing, align)
    } else {
      if (options.stroke) context.strokeText(text, anchorX, y)
      context.fillText(text, anchorX, y)
    }
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function drawLetterSpacedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: CanvasTextAlign,
) {
  const widths = [...text].map((character) => context.measureText(character).width)
  const totalWidth = widths.reduce((sum, width) => sum + width, 0) + spacing * Math.max(0, text.length - 1)
  let cursor = align === 'left' ? x : align === 'right' ? x - totalWidth : x - totalWidth / 2
  ;[...text].forEach((character, index) => {
    context.fillText(character, cursor + widths[index] / 2, y)
    cursor += widths[index] + spacing
  })
}

export function createDateWheelTexture(): THREE.CanvasTexture {
  const size = 1536
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')!
  const center = size / 2
  const outerRadius = size * 0.475
  const innerRadius = size * 0.365

  context.clearRect(0, 0, size, size)
  context.beginPath()
  context.arc(center, center, outerRadius, 0, Math.PI * 2)
  context.arc(center, center, innerRadius, 0, Math.PI * 2, true)
  context.fillStyle = '#ebe8df'
  context.fill()

  context.fillStyle = '#151719'
  context.font = '700 47px Inter, Arial, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  for (let day = 1; day <= 31; day += 1) {
    const angle = ((day - 1) / 31) * Math.PI * 2
    const radius = size * 0.42
    const x = center + Math.cos(angle) * radius
    const y = center + Math.sin(angle) * radius
    context.save()
    context.translate(x, y)
    context.rotate(angle)
    context.fillText(String(day).padStart(2, '0'), 0, 0)
    context.restore()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 12
  texture.needsUpdate = true
  return texture
}
