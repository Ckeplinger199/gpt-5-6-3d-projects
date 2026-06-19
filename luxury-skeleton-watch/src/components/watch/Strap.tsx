import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getPalette, strapColors } from '../../lib/palette'
import type { CaseFinish, StrapColor } from '../../types'

interface StrapProps {
  color: StrapColor
  finish: CaseFinish
}

function createLeatherBumpTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 768
  const context = canvas.getContext('2d')!
  const image = context.createImageData(canvas.width, canvas.height)

  let seed = 1847
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let index = 0; index < image.data.length; index += 4) {
    const grain = 112 + Math.floor(random() * 38)
    image.data[index] = grain
    image.data[index + 1] = grain
    image.data[index + 2] = grain
    image.data[index + 3] = 255
  }
  context.putImageData(image, 0, 0)

  context.globalAlpha = 0.18
  context.strokeStyle = '#f2f2f2'
  for (let line = 0; line < 95; line += 1) {
    const y = random() * canvas.height
    context.beginPath()
    context.moveTo(0, y)
    context.bezierCurveTo(
      canvas.width * 0.25,
      y + (random() - 0.5) * 16,
      canvas.width * 0.75,
      y + (random() - 0.5) * 16,
      canvas.width,
      y + (random() - 0.5) * 9,
    )
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(1.3, 3.8)
  texture.colorSpace = THREE.NoColorSpace
  return texture
}

interface StrapSectionProps {
  y: number
  length: number
  color: string
  direction: 1 | -1
  bumpMap: THREE.Texture
}

function StrapSection({ y, length, color, direction, bumpMap }: StrapSectionProps) {
  const stitchPositions = useMemo(
    () => Array.from({ length: 14 }, (_, index) => -length / 2 + 0.55 + index * ((length - 1.1) / 13)),
    [length],
  )

  return (
    <group position={[0, y, -0.72]}>
      <RoundedBox args={[3.45, length, 0.46]} radius={0.28} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          roughness={0.66}
          metalness={0.02}
          clearcoat={0.16}
          clearcoatRoughness={0.58}
          bumpMap={bumpMap}
          bumpScale={0.045}
        />
      </RoundedBox>

      <RoundedBox args={[2.72, length - 0.34, 0.075]} radius={0.22} smoothness={5} position-z={0.255}>
        <meshStandardMaterial color={color} roughness={0.76} metalness={0.01} bumpMap={bumpMap} bumpScale={0.025} />
      </RoundedBox>

      {[-1.68, 1.68].map((x) => (
        <RoundedBox key={`edge-${x}`} args={[0.08, length - 0.24, 0.09]} radius={0.04} position={[x, 0, 0.285]}>
          <meshStandardMaterial color="#050505" roughness={0.72} metalness={0.02} />
        </RoundedBox>
      ))}

      {[-1.42, 1.42].flatMap((x) =>
        stitchPositions.map((localY, index) => (
          <RoundedBox
            key={`${x}-${index}`}
            args={[0.055, 0.22, 0.032]}
            radius={0.02}
            position={[x, localY, 0.316]}
          >
            <meshStandardMaterial color="#d6c5a4" roughness={0.85} />
          </RoundedBox>
        )),
      )}

      {direction === -1 &&
        Array.from({ length: 6 }, (_, index) => (
          <group key={index} position={[0, -0.35 - index * 0.7, 0.32]}>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.15, 0.15, 0.035, 28]} />
              <meshStandardMaterial color="#090909" roughness={0.9} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-z={0.018}>
              <torusGeometry args={[0.15, 0.025, 8, 28]} />
              <meshStandardMaterial color="#8b6d53" roughness={0.75} />
            </mesh>
          </group>
        ))}
    </group>
  )
}

export function Strap({ color, finish }: StrapProps) {
  const palette = getPalette(finish)
  const leather = strapColors[color]
  const bumpMap = useMemo(() => createLeatherBumpTexture(), [])

  useEffect(() => () => bumpMap.dispose(), [bumpMap])

  return (
    <group>
      <StrapSection y={8.25} length={7.2} color={leather} direction={1} bumpMap={bumpMap} />
      <StrapSection y={-8.2} length={7.1} color={leather} direction={-1} bumpMap={bumpMap} />

      {[1, -1].map((side) => (
        <mesh key={`bar-${side}`} position={[0, side * 4.88, -0.45]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 3.8, 28]} />
          <meshPhysicalMaterial color={palette.polished} metalness={1} roughness={0.15} envMapIntensity={2} />
        </mesh>
      ))}

      <group position={[0, 12.0, -0.62]}>
        <RoundedBox args={[3.85, 0.34, 0.38]} radius={0.11} position-y={0.72} castShadow>
          <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.19} clearcoat={1} />
        </RoundedBox>
        <RoundedBox args={[3.85, 0.34, 0.38]} radius={0.11} position-y={-0.72} castShadow>
          <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.19} clearcoat={1} />
        </RoundedBox>
        {[-1.75, 1.75].map((x) => (
          <RoundedBox key={x} args={[0.34, 1.75, 0.38]} radius={0.11} position-x={x} castShadow>
            <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.19} clearcoat={1} />
          </RoundedBox>
        ))}
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.08]}>
          <cylinderGeometry args={[0.09, 0.09, 3.3, 24]} />
          <meshStandardMaterial color={palette.polished} metalness={1} roughness={0.2} />
        </mesh>
        <RoundedBox args={[0.18, 1.72, 0.09]} radius={0.045} position={[0, -0.12, 0.32]} castShadow>
          <meshPhysicalMaterial color={palette.accentLight} metalness={1} roughness={0.14} clearcoat={1} />
        </RoundedBox>
      </group>

      {[6.1, -5.72].map((y, index) => (
        <group key={y} position={[0, y, -0.38]}>
          <RoundedBox args={[3.74, 0.26, 0.34]} radius={0.08} position-y={0.34} castShadow>
            <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.24} clearcoat={0.7} />
          </RoundedBox>
          <RoundedBox args={[3.74, 0.26, 0.34]} radius={0.08} position-y={-0.34} castShadow>
            <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.24} clearcoat={0.7} />
          </RoundedBox>
          {index === 0 && (
            <RoundedBox args={[0.22, 0.78, 0.22]} radius={0.055} position-x={1.72} castShadow>
              <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.2} clearcoat={1} />
            </RoundedBox>
          )}
        </group>
      ))}
    </group>
  )
}
