import { useMemo } from 'react'
import * as THREE from 'three'

export const useCarbonTexture = (): THREE.CanvasTexture =>
  useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const context = canvas.getContext('2d')!
    context.fillStyle = '#090b0d'
    context.fillRect(0, 0, 128, 128)
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const even = (x + y) % 2 === 0
        context.fillStyle = even ? '#1b1f23' : '#0d1013'
        context.save()
        context.translate(x * 16 + 8, y * 16 + 8)
        context.rotate(even ? Math.PI / 4 : -Math.PI / 4)
        context.fillRect(-11, -3, 22, 6)
        context.restore()
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(5, 5)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [])

export const metalMaterialProps = {
  color: '#b8bdc3',
  metalness: 0.92,
  roughness: 0.22,
} as const
