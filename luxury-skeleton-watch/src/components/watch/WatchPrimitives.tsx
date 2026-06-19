import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type PropsWithChildren } from 'react'
import * as THREE from 'three'
import { createTextTexture } from '../../lib/geometry'
import type { HoverInfo, PartInteractionProps } from '../../types'

interface AnimatedLayerProps extends PropsWithChildren {
  exploded: boolean
  separatedZ: number
  baseZ?: number
  speed?: number
}

export function AnimatedLayer({
  exploded,
  separatedZ,
  baseZ = 0,
  speed = 7,
  children,
}: AnimatedLayerProps) {
  const group = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!group.current) return
    const target = baseZ + (exploded ? separatedZ : 0)
    const alpha = 1 - Math.exp(-speed * delta)
    group.current.position.z = THREE.MathUtils.lerp(group.current.position.z, target, alpha)
  })

  return (
    <group ref={group} position-z={baseZ}>
      {children}
    </group>
  )
}

export function usePartInteraction(
  id: string,
  label: string,
  detail: string,
  activePart: PartInteractionProps['activePart'],
  onPartHover: PartInteractionProps['onPartHover'],
) {
  const showInfo = (x: number, y: number) => {
    const info: HoverInfo = {
      id,
      label,
      detail,
      x,
      y,
    }
    onPartHover(info)
  }

  const show = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (event.pointerType === 'touch') {
      showInfo(event.clientX, event.clientY)
      return
    }
    document.body.style.cursor = 'pointer'
    showInfo(event.clientX, event.clientY)
  }

  const hide = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    if (event.pointerType !== 'touch') document.body.style.cursor = 'default'
    onPartHover(null)
  }

  return {
    active: activePart === id,
    events: {
      onPointerOver: show,
      onPointerMove: show,
      onPointerOut: hide,
      onClick: (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation()
        showInfo(event.clientX, event.clientY)
      },
    },
  }
}

interface ScrewProps {
  position: [number, number, number]
  radius?: number
  depth?: number
  color?: string
  slotColor?: string
  rotation?: number
}

export function Screw({
  position,
  radius = 0.11,
  depth = 0.09,
  color = '#c6cdd1',
  slotColor = '#34383b',
  rotation = 0,
}: ScrewProps) {
  return (
    <group position={position} rotation-z={rotation}>
      <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 1.03, depth, 24]} />
        <meshPhysicalMaterial
          color={color}
          metalness={1}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.8}
        />
      </mesh>
      <mesh position-z={depth / 2 + 0.015}>
        <torusGeometry args={[radius * 0.72, radius * 0.045, 8, 34]} />
        <meshPhysicalMaterial color="#f2e2bc" metalness={1} roughness={0.18} envMapIntensity={1.75} />
      </mesh>
      <RoundedBox args={[radius * 1.25, radius * 0.18, 0.018]} radius={0.01} position-z={depth / 2 + 0.012}>
        <meshStandardMaterial color={slotColor} metalness={0.8} roughness={0.35} />
      </RoundedBox>
    </group>
  )
}

interface JewelProps {
  position: [number, number, number]
  radius?: number
  color?: string
  glow?: boolean
}

export function Jewel({ position, radius = 0.13, color = '#b4072d', glow = true }: JewelProps) {
  return (
    <group position={position}>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[radius * 1.25, radius * 1.25, 0.08, 32]} />
        <meshPhysicalMaterial color="#c79c53" metalness={1} roughness={0.16} envMapIntensity={2} />
      </mesh>
      <mesh position-z={0.055} castShadow>
        <sphereGeometry args={[radius, 24, 12]} />
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={glow ? 1.7 : 0.25}
          roughness={0.08}
          metalness={0.08}
          transmission={0.08}
          clearcoat={1}
          toneMapped={!glow}
        />
      </mesh>
    </group>
  )
}

interface CanvasLabelProps {
  lines: string[]
  position: [number, number, number]
  size: [number, number]
  color?: string
  font?: string
  opacity?: number
  letterSpacing?: number
  align?: CanvasTextAlign
  lineHeight?: number
  rotationZ?: number
  renderOrder?: number
}

export function CanvasLabel({
  lines,
  position,
  size,
  color = '#e8d5a8',
  font = '700 64px Inter, Arial, sans-serif',
  opacity = 1,
  letterSpacing = 3,
  align = 'center',
  lineHeight,
  rotationZ = 0,
  renderOrder = 20,
}: CanvasLabelProps) {
  const textKey = lines.join('\u0000')
  const texture = useMemo(
    () => createTextTexture(textKey.split('\u0000'), { color, font, letterSpacing, align, lineHeight }),
    [align, color, font, letterSpacing, lineHeight, textKey],
  )

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position} rotation-z={rotationZ} renderOrder={renderOrder}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

interface TickRingProps {
  count: number
  radius: number
  z: number
  majorEvery?: number
  minorLength?: number
  majorLength?: number
  width?: number
  depth?: number
  color?: string
  majorColor?: string
  startAngle?: number
  sweep?: number
}

export function TickRing({
  count,
  radius,
  z,
  majorEvery = 5,
  minorLength = 0.12,
  majorLength = 0.25,
  width = 0.025,
  depth = 0.035,
  color = '#bfc5c8',
  majorColor = '#d9ae63',
  startAngle = 0,
  sweep = Math.PI * 2,
}: TickRingProps) {
  const ticks = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const normalized = count === 1 ? 0 : index / (sweep === Math.PI * 2 ? count : count - 1)
        const angle = startAngle + normalized * sweep
        const major = index % majorEvery === 0
        return { angle, major, length: major ? majorLength : minorLength }
      }),
    [count, majorEvery, majorLength, minorLength, startAngle, sweep],
  )

  return (
    <group position-z={z}>
      {ticks.map(({ angle, major, length }, index) => (
        <mesh
          key={index}
          position={[Math.sin(angle) * (radius - length / 2), Math.cos(angle) * (radius - length / 2), 0]}
          rotation-z={-angle}
          castShadow
        >
          <boxGeometry args={[width * (major ? 1.45 : 1), length, depth]} />
          <meshPhysicalMaterial
            color={major ? majorColor : color}
            metalness={0.9}
            roughness={major ? 0.18 : 0.3}
            envMapIntensity={1.5}
          />
        </mesh>
      ))}
    </group>
  )
}
