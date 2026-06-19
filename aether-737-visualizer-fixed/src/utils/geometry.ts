import * as THREE from 'three'

export interface LoftSection {
  x: number
  radiusY: number
  radiusZ: number
  centerY?: number
}

export function createLoftGeometry(sections: LoftSection[], radialSegments = 48, capped = true): THREE.BufferGeometry {
  if (sections.length < 2) throw new Error('Loft geometry needs at least two sections.')
  const vertices: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  sections.forEach((section, sectionIndex) => {
    for (let ringIndex = 0; ringIndex < radialSegments; ringIndex += 1) {
      const angle = (ringIndex / radialSegments) * Math.PI * 2
      vertices.push(
        section.x,
        (section.centerY ?? 0) + Math.cos(angle) * section.radiusY,
        Math.sin(angle) * section.radiusZ,
      )
      uvs.push(sectionIndex / (sections.length - 1), ringIndex / radialSegments)
    }
  })

  for (let sectionIndex = 0; sectionIndex < sections.length - 1; sectionIndex += 1) {
    const ring = sectionIndex * radialSegments
    const nextRing = (sectionIndex + 1) * radialSegments
    for (let ringIndex = 0; ringIndex < radialSegments; ringIndex += 1) {
      const next = (ringIndex + 1) % radialSegments
      const a = ring + ringIndex
      const b = nextRing + ringIndex
      const c = nextRing + next
      const d = ring + next
      indices.push(a, b, d, b, c, d)
    }
  }

  if (capped) {
    const firstCenter = vertices.length / 3
    const first = sections[0]
    vertices.push(first.x, first.centerY ?? 0, 0)
    uvs.push(0.5, 0.5)
    const lastCenter = vertices.length / 3
    const last = sections[sections.length - 1]
    vertices.push(last.x, last.centerY ?? 0, 0)
    uvs.push(0.5, 0.5)
    const lastRing = (sections.length - 1) * radialSegments
    for (let ringIndex = 0; ringIndex < radialSegments; ringIndex += 1) {
      const next = (ringIndex + 1) % radialSegments
      indices.push(firstCenter, next, ringIndex)
      indices.push(lastCenter, lastRing + ringIndex, lastRing + next)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

export function createPlanformGeometry(
  points: Array<[number, number]>,
  thickness: number,
  origin: [number, number] = [0, 0],
): THREE.BufferGeometry {
  if (points.length < 3) throw new Error('Planform geometry needs at least three points.')
  const local = points.map(([x, z]) => [x - origin[0], z - origin[1]] as const)
  const half = thickness / 2
  const vertices: number[] = []
  const indices: number[] = []
  const count = local.length

  local.forEach(([x, z]) => vertices.push(x, half, z))
  local.forEach(([x, z]) => vertices.push(x, -half, z))

  for (let i = 1; i < count - 1; i += 1) indices.push(0, i, i + 1)
  for (let i = 1; i < count - 1; i += 1) indices.push(count, count + i + 1, count + i)
  for (let i = 0; i < count; i += 1) {
    const next = (i + 1) % count
    indices.push(i, count + i, next, next, count + i, count + next)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

export function createVerticalPrismGeometry(
  points: Array<[number, number]>,
  thickness: number,
  origin: [number, number] = [0, 0],
): THREE.BufferGeometry {
  if (points.length < 3) throw new Error('Vertical prism geometry needs at least three points.')
  const local = points.map(([x, y]) => [x - origin[0], y - origin[1]] as const)
  const half = thickness / 2
  const vertices: number[] = []
  const indices: number[] = []
  const count = local.length

  local.forEach(([x, y]) => vertices.push(x, y, half))
  local.forEach(([x, y]) => vertices.push(x, y, -half))
  for (let i = 1; i < count - 1; i += 1) indices.push(0, i + 1, i)
  for (let i = 1; i < count - 1; i += 1) indices.push(count, count + i, count + i + 1)
  for (let i = 0; i < count; i += 1) {
    const next = (i + 1) % count
    indices.push(i, next, count + i, next, count + next, count + i)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

export function createRoundedRectGeometry(width: number, height: number, radius: number, depth = 0.035): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 })
}

export function createLabelTexture(
  lines: string[],
  options: { width?: number; height?: number; foreground?: string; background?: string; accent?: string } = {},
): THREE.CanvasTexture {
  const width = options.width ?? 1024
  const height = options.height ?? 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is unavailable.')
  context.clearRect(0, 0, width, height)
  if (options.background) {
    context.fillStyle = options.background
    context.fillRect(0, 0, width, height)
  }
  context.textBaseline = 'middle'
  context.fillStyle = options.foreground ?? '#123542'
  context.font = `700 ${Math.round(height * 0.42)}px Arial, sans-serif`
  context.letterSpacing = '8px'
  context.fillText(lines[0] ?? '', 24, height * 0.45)
  if (lines[1]) {
    context.fillStyle = options.accent ?? '#4ac9dd'
    context.font = `600 ${Math.round(height * 0.16)}px Arial, sans-serif`
    context.fillText(lines[1], 28, height * 0.78)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}
