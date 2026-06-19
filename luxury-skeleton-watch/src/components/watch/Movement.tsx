import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  createAnnulusGeometry,
  createBridgeGeometry,
  createDateWheelTexture,
  createGearGeometry,
  createSpiralGeometry,
} from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, CrownMode, PartInteractionProps } from '../../types'
import { KnotMedallion, KnotRelief } from './OpenAIMotif'
import { AnimatedLayer, CanvasLabel, Jewel, Screw, usePartInteraction } from './WatchPrimitives'

interface GearProps extends PartInteractionProps {
  id: string
  label: string
  teeth: number
  radius: number
  position: [number, number, number]
  speed: number
  spokes: number
  color: string
  accent: string
  paused: boolean
  mechanicsSpeed: number
  phase?: number
  pinion?: boolean
}

function Gear({
  id,
  label,
  teeth,
  radius,
  position,
  speed,
  spokes,
  color,
  accent,
  paused,
  mechanicsSpeed,
  phase = 0,
  pinion = true,
  activePart,
  onPartHover,
}: GearProps) {
  const depth = Math.max(0.1, radius * 0.105)
  const innerRadius = radius * 0.54
  const rootRadius = radius * 0.84
  const geometry = useMemo(
    () => createGearGeometry(teeth, radius, rootRadius, innerRadius, depth),
    [depth, innerRadius, radius, rootRadius, teeth],
  )
  const pinionGeometry = useMemo(
    () =>
      pinion
        ? createGearGeometry(
            Math.max(8, Math.round(teeth * 0.34)),
            radius * 0.37,
            radius * 0.3,
            radius * 0.13,
            depth * 0.74,
          )
        : null,
    [depth, pinion, radius, teeth],
  )
  const gear = useRef<THREE.Group>(null)
  const interaction = usePartInteraction(
    id,
    label,
    `${teeth}-tooth wheel with ${spokes} skeletonized spokes and a jeweled pinion`,
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      geometry.dispose()
      pinionGeometry?.dispose()
    },
    [geometry, pinionGeometry],
  )

  useFrame((_, delta) => {
    if (!gear.current || paused) return
    gear.current.rotation.z += delta * speed * mechanicsSpeed
  })

  return (
    <group ref={gear} position={position} rotation-z={phase}>
      <mesh geometry={geometry} castShadow receiveShadow {...interaction.events}>
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.55 : 0}
          metalness={1}
          roughness={0.2}
          clearcoat={0.72}
          clearcoatRoughness={0.1}
          envMapIntensity={2.1}
        />
      </mesh>

      {Array.from({ length: spokes }, (_, index) => {
        const angle = (index / spokes) * Math.PI * 2
        return (
          <RoundedBox
            key={index}
            args={[innerRadius * 0.92, Math.max(0.075, radius * 0.075), depth * 0.78]}
            radius={Math.min(0.035, radius * 0.025)}
            smoothness={3}
            position={[Math.cos(angle) * innerRadius * 0.46, Math.sin(angle) * innerRadius * 0.46, 0]}
            rotation-z={angle}
            castShadow
          >
            <meshPhysicalMaterial color={color} metalness={1} roughness={0.22} envMapIntensity={1.9} />
          </RoundedBox>
        )
      })}

      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[radius * 0.2, radius * 0.2, depth * 1.15, 32]} />
        <meshPhysicalMaterial color={accent} metalness={1} roughness={0.17} clearcoat={1} envMapIntensity={2.1} />
      </mesh>
      {pinionGeometry && (
        <mesh geometry={pinionGeometry} position-z={depth * 0.9} castShadow>
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} clearcoat={1} envMapIntensity={2.2} />
        </mesh>
      )}
      {[0.45, 0.68].map((ringRadius) => (
        <mesh key={ringRadius} position-z={depth * 0.72}>
          <torusGeometry args={[radius * ringRadius, Math.max(0.009, radius * 0.01), 8, 72]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.13} transparent opacity={0.72} envMapIntensity={2.2} />
        </mesh>
      ))}
      {Array.from({ length: Math.min(8, spokes + 2) }, (_, index) => {
        const angle = (index / Math.min(8, spokes + 2)) * Math.PI * 2 + phase
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * radius * 0.62, Math.sin(angle) * radius * 0.62, depth * 1.02]}
            rotation-x={Math.PI / 2}
            castShadow
          >
            <cylinderGeometry args={[Math.max(0.025, radius * 0.032), Math.max(0.025, radius * 0.032), depth * 0.28, 18]} />
            <meshPhysicalMaterial color="#f0d28f" metalness={1} roughness={0.15} clearcoat={1} envMapIntensity={2.1} />
          </mesh>
        )
      })}
      <Jewel position={[0, 0, depth * 1.48]} radius={Math.max(0.075, radius * 0.07)} />
    </group>
  )
}

interface DateWheelProps extends PartInteractionProps {
  timeOffsetMinutes: number
}

function DateWheel({ timeOffsetMinutes, activePart, onPartHover }: DateWheelProps) {
  const texture = useMemo(() => createDateWheelTexture(), [])
  const wheel = useRef<THREE.Mesh>(null)
  const interaction = usePartInteraction(
    'date-wheel',
    '31-day date wheel',
    'A complete rotating calendar ring visible through the skeletonized calibre',
    activePart,
    onPartHover,
  )

  useEffect(() => () => texture.dispose(), [texture])

  useFrame(() => {
    if (!wheel.current) return
    const date = new Date(Date.now() + timeOffsetMinutes * 60_000)
    const target = -((date.getDate() - 1) / 31) * Math.PI * 2
    wheel.current.rotation.z = THREE.MathUtils.lerp(wheel.current.rotation.z, target, 0.08)
  })

  return (
    <mesh ref={wheel} position-z={-0.47} {...interaction.events}>
      <circleGeometry args={[3.94, 128]} />
      <meshPhysicalMaterial
        map={texture}
        transparent
        alphaTest={0.08}
        roughness={0.45}
        metalness={0.05}
        clearcoat={0.2}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

interface PeripheralRotorProps extends PartInteractionProps {
  color: string
  accent: string
  paused: boolean
  mechanicsSpeed: number
}

function PeripheralRotor({ color, accent, paused, mechanicsSpeed, activePart, onPartHover }: PeripheralRotorProps) {
  const rotor = useRef<THREE.Group>(null)
  const rotorTime = useRef(0)
  const interaction = usePartInteraction(
    'rotor',
    'Peripheral winding rotor',
    'A weighted 240-degree rotor winds the mainspring beneath the gear train',
    activePart,
    onPartHover,
  )

  useFrame((_, delta) => {
    if (!rotor.current || paused) return
    rotorTime.current += delta * mechanicsSpeed
    const sway = Math.sin(rotorTime.current * 0.72) * 0.6
    rotor.current.rotation.z += delta * 0.08 * mechanicsSpeed
    rotor.current.rotation.z += (sway - rotor.current.rotation.z * 0.08) * delta * 0.06
  })

  return (
    <group ref={rotor} position-z={-0.71}>
      <mesh rotation-z={-Math.PI * 0.2} castShadow {...interaction.events}>
        <torusGeometry args={[3.42, 0.24, 12, 120, Math.PI * 1.35]} />
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.32 : 0}
          metalness={1}
          roughness={0.25}
          envMapIntensity={1.9}
        />
      </mesh>
      <RoundedBox args={[2.7, 0.24, 0.18]} radius={0.07} position={[-1.25, 0, 0]} rotation-z={0.18} castShadow>
        <meshPhysicalMaterial color={color} metalness={1} roughness={0.24} />
      </RoundedBox>
      <group position-z={0.12}>
        <KnotMedallion
          diskColor={color}
          color={accent}
          radius={0.34}
          barLength={0.45}
          barWidth={0.075}
          depth={0.08}
          scale={0.58}
        />
      </group>
    </group>
  )
}

interface BarrelHardwareProps extends PartInteractionProps {
  springGeometry: THREE.BufferGeometry
  color: string
  accent: string
  polished: string
  powerReserve: number
  paused: boolean
  mechanicsSpeed: number
}

function BarrelHardware({
  springGeometry,
  color,
  accent,
  polished,
  powerReserve,
  paused,
  mechanicsSpeed,
  activePart,
  onPartHover,
}: BarrelHardwareProps) {
  const ratchet = useRef<THREE.Group>(null)
  const reserve = THREE.MathUtils.clamp(powerReserve / 100, 0, 1)
  const interaction = usePartInteraction(
    'barrel-assembly',
    'Open mainspring barrel',
    'Skeleton barrel with visible coiled spring, ratchet wheel, click spring, and arbor jewel',
    activePart,
    onPartHover,
  )

  useFrame((_, delta) => {
    if (!ratchet.current || paused) return
    ratchet.current.rotation.z += delta * mechanicsSpeed * (0.05 + reserve * 0.16)
  })

  return (
    <group position={[-1.62, 0.35, -0.13]} {...interaction.events}>
      <mesh position-z={-0.035}>
        <cylinderGeometry args={[1.04, 1.04, 0.16, 72]} />
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.28 : 0}
          metalness={1}
          roughness={0.22}
          clearcoat={0.7}
          envMapIntensity={1.8}
        />
      </mesh>
      <mesh geometry={springGeometry} position-z={0.08} rotation-z={reserve * Math.PI * 1.6}>
        <meshPhysicalMaterial color="#54616c" metalness={1} roughness={0.32} envMapIntensity={1.3} />
      </mesh>
      <group ref={ratchet} position-z={0.14}>
        <mesh>
          <torusGeometry args={[0.98, 0.055, 10, 80]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.2} clearcoat={1} />
        </mesh>
        {Array.from({ length: 24 }, (_, index) => {
          const angle = (index / 24) * Math.PI * 2
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 0.98, Math.sin(angle) * 0.98, 0.02]}
              rotation-z={angle - 0.26}
              castShadow
            >
              <boxGeometry args={[0.16, 0.045, 0.075]} />
              <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} clearcoat={1} />
            </mesh>
          )
        })}
      </group>
      <RoundedBox args={[0.78, 0.07, 0.075]} radius={0.022} position={[1.02, -0.3, 0.2]} rotation-z={0.5} castShadow>
        <meshPhysicalMaterial color={polished} metalness={1} roughness={0.18} clearcoat={1} />
      </RoundedBox>
      <mesh position={[1.36, -0.08, 0.2]} rotation-z={0.5} castShadow>
        <coneGeometry args={[0.085, 0.22, 3]} />
        <meshPhysicalMaterial color={polished} metalness={1} roughness={0.17} />
      </mesh>
      <Screw position={[-0.38, 0.58, 0.24]} radius={0.075} depth={0.06} color={polished} rotation={0.72} />
      <Screw position={[0.52, -0.52, 0.24]} radius={0.075} depth={0.06} color={polished} rotation={-0.24} />
      <Jewel position={[0, 0, 0.28]} radius={0.115} color="#2347b9" />
    </group>
  )
}

interface KeylessWorksProps extends PartInteractionProps {
  color: string
  accent: string
  polished: string
  paused: boolean
  mechanicsSpeed: number
  windingPulse: number
  crownMode: CrownMode
}

function KeylessWorks({
  color,
  accent,
  polished,
  paused,
  mechanicsSpeed,
  windingPulse,
  crownMode,
  activePart,
  onPartHover,
}: KeylessWorksProps) {
  const crownWheel = useRef<THREE.Group>(null)
  const castleWheel = useRef<THREE.Group>(null)
  const crownWheelGeometry = useMemo(() => createGearGeometry(24, 0.46, 0.38, 0.15, 0.075), [])
  const castleWheelGeometry = useMemo(() => createGearGeometry(12, 0.31, 0.25, 0.09, 0.07), [])
  const interaction = usePartInteraction(
    'keyless-works',
    'Crown keyless works',
    'Stem, sliding pinion, castle wheel, yoke, and setting lever translate crown input into winding or hand-setting',
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      crownWheelGeometry.dispose()
      castleWheelGeometry.dispose()
    },
    [castleWheelGeometry, crownWheelGeometry],
  )

  useFrame((_, delta) => {
    if (paused) return
    const pulseSpeed = 0.35 + windingPulse * 0.015
    if (crownWheel.current) crownWheel.current.rotation.z -= delta * mechanicsSpeed * pulseSpeed
    if (castleWheel.current) castleWheel.current.rotation.z += delta * mechanicsSpeed * pulseSpeed * 1.8
  })

  return (
    <group position-z={0.19}>
      <group {...interaction.events}>
        <mesh position={[4.76, 0, 0]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 1.72, 24]} />
          <meshPhysicalMaterial
            color={polished}
            emissive={interaction.active ? accent : '#000000'}
            emissiveIntensity={interaction.active ? 0.35 : 0}
            metalness={1}
            roughness={0.13}
            clearcoat={1}
          />
        </mesh>
        <group ref={crownWheel} position={[3.72, 0, 0.02]}>
          <mesh geometry={crownWheelGeometry} castShadow>
            <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} clearcoat={1} envMapIntensity={2} />
          </mesh>
          <Jewel position={[0, 0, 0.105]} radius={0.065} color="#2458c7" />
        </group>
        <group ref={castleWheel} position={[3.18, crownMode === 'wind' ? 0.42 : 0.64, 0.035]}>
          <mesh geometry={castleWheelGeometry} castShadow>
            <meshPhysicalMaterial color={polished} metalness={1} roughness={0.14} clearcoat={1} envMapIntensity={2} />
          </mesh>
        </group>
        <RoundedBox args={[0.64, 0.11, 0.08]} radius={0.03} position={[3.43, crownMode === 'wind' ? -0.39 : -0.23, 0.055]} rotation-z={-0.2} castShadow>
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.085, 0.07]} radius={0.026} position={[3.0, crownMode === 'wind' ? 0.86 : 1.04, 0.07]} rotation-z={0.48} castShadow>
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.21} clearcoat={0.7} />
        </RoundedBox>
        <RoundedBox args={[0.78, 0.065, 0.06]} radius={0.02} position={[3.18, 1.2, 0.08]} rotation-z={-0.38} castShadow>
          <meshPhysicalMaterial color={polished} metalness={1} roughness={0.16} clearcoat={1} />
        </RoundedBox>
        <mesh position={[2.76, 1.52, 0.075]} rotation-z={0.98} castShadow>
          <coneGeometry args={[0.08, 0.22, 3]} />
          <meshPhysicalMaterial color={polished} metalness={1} roughness={0.16} />
        </mesh>
      </group>
      <CanvasLabel
        lines={['KEYLESS', crownMode === 'wind' ? 'WIND' : 'SET']}
        position={[3.25, -0.88, 0.16]}
        size={[0.82, 0.22]}
        color="#8bbddd"
        font="800 38px Inter, Arial, sans-serif"
        letterSpacing={2.4}
        opacity={0.6}
      />
    </group>
  )
}

interface ChronographWorksProps extends PartInteractionProps {
  running: boolean
  resetKey: number
  paused: boolean
  mechanicsSpeed: number
  color: string
  accent: string
  polished: string
}

function ChronographWorks({
  running,
  resetKey,
  paused,
  mechanicsSpeed,
  color,
  accent,
  polished,
  activePart,
  onPartHover,
}: ChronographWorksProps) {
  const column = useRef<THREE.Group>(null)
  const clutch = useRef<THREE.Group>(null)
  const drive = useRef<THREE.Group>(null)
  const resetPulse = useRef(0)
  const columnGeometry = useMemo(() => createGearGeometry(8, 0.38, 0.3, 0.11, 0.08), [])
  const driveGeometry = useMemo(() => createGearGeometry(18, 0.46, 0.36, 0.12, 0.07), [])
  const clutchGeometry = useMemo(() => createGearGeometry(14, 0.34, 0.27, 0.1, 0.06), [])
  const interaction = usePartInteraction(
    'chronograph-works',
    'Column wheel chronograph works',
    'Column wheel, coupling clutch, brake lever, and drive wheel mechanically engage the 30-second register',
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      columnGeometry.dispose()
      driveGeometry.dispose()
      clutchGeometry.dispose()
    },
    [clutchGeometry, columnGeometry, driveGeometry],
  )

  useEffect(() => {
    resetPulse.current = 1
  }, [resetKey])

  useFrame((_, delta) => {
    resetPulse.current = Math.max(0, resetPulse.current - delta * 3.2)
    const engaged = running && !paused
    if (column.current) {
      const target = running ? Math.PI / 8 : 0
      column.current.rotation.z = THREE.MathUtils.lerp(column.current.rotation.z, target + resetPulse.current * 0.2, 1 - Math.exp(-10 * delta))
    }
    if (clutch.current) {
      clutch.current.position.x = THREE.MathUtils.lerp(clutch.current.position.x, engaged ? 2.16 : 1.96, 1 - Math.exp(-9 * delta))
      if (engaged) clutch.current.rotation.z -= delta * mechanicsSpeed * 1.25
    }
    if (drive.current && engaged) drive.current.rotation.z += delta * mechanicsSpeed * 0.95
  })

  return (
    <group position-z={0.24}>
      <group {...interaction.events}>
        <group ref={drive} position={[2.7, -0.86, 0]}>
          <mesh geometry={driveGeometry} castShadow>
            <meshPhysicalMaterial
              color={color}
              emissive={interaction.active ? accent : '#000000'}
              emissiveIntensity={interaction.active ? 0.35 : 0}
              metalness={1}
              roughness={0.18}
              clearcoat={1}
              envMapIntensity={2}
            />
          </mesh>
          <Jewel position={[0, 0, 0.1]} radius={0.067} color="#b4072d" />
        </group>
        <group ref={clutch} position={[running && !paused ? 2.16 : 1.96, -0.96, 0.08]}>
          <mesh geometry={clutchGeometry} castShadow>
            <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} clearcoat={1} envMapIntensity={2.1} />
          </mesh>
        </group>
        <group ref={column} position={[2.18, -2.45, 0.03]}>
          <mesh geometry={columnGeometry} castShadow>
            <meshPhysicalMaterial color={polished} metalness={1} roughness={0.14} clearcoat={1} envMapIntensity={2.2} />
          </mesh>
          {Array.from({ length: 8 }, (_, index) => {
            const angle = (index / 8) * Math.PI * 2
            return (
              <mesh key={index} position={[Math.cos(angle) * 0.25, Math.sin(angle) * 0.25, 0.085]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.12, 12]} />
                <meshPhysicalMaterial color={accent} metalness={1} roughness={0.13} />
              </mesh>
            )
          })}
        </group>
        <RoundedBox args={[0.92, 0.07, 0.075]} radius={0.024} position={[2.22, -1.76, 0.13]} rotation-z={1.38} castShadow>
          <meshPhysicalMaterial color={running ? accent : color} metalness={1} roughness={0.19} clearcoat={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.065, 0.07]} radius={0.022} position={[3.0, -1.52, 0.12]} rotation-z={-0.72} castShadow>
          <meshPhysicalMaterial color={running ? color : polished} metalness={1} roughness={0.18} clearcoat={0.8} />
        </RoundedBox>
        <mesh position={[2.68, -1.66, 0.17]} castShadow>
          <sphereGeometry args={[0.052, 16, 8]} />
          <meshPhysicalMaterial color={running ? '#ff3158' : '#50202a'} emissive={running ? '#ff3158' : '#000000'} emissiveIntensity={running ? 0.8 : 0} roughness={0.08} />
        </mesh>
      </group>
      <CanvasLabel
        lines={['COLUMN', running ? 'ENGAGED' : 'READY']}
        position={[2.9, -2.42, 0.18]}
        size={[0.86, 0.22]}
        color="#e2b66f"
        font="800 36px Inter, Arial, sans-serif"
        letterSpacing={2.4}
        opacity={0.62}
      />
    </group>
  )
}

interface TourbillonProps extends PartInteractionProps {
  paused: boolean
  mechanicsSpeed: number
  color: string
  accent: string
}

function Tourbillon({ paused, mechanicsSpeed, color, accent, activePart, onPartHover }: TourbillonProps) {
  const cage = useRef<THREE.Group>(null)
  const balance = useRef<THREE.Group>(null)
  const escape = useRef<THREE.Group>(null)
  const pallet = useRef<THREE.Group>(null)
  const mechanicalTime = useRef(0)
  const spiral = useMemo(() => createSpiralGeometry(4.1, 0.48, 0.012), [])
  const escapeGeometry = useMemo(() => createGearGeometry(15, 0.43, 0.32, 0.16, 0.075), [])
  const interaction = usePartInteraction(
    'tourbillon',
    'Flying tourbillon cage',
    'Rotating cage, oscillating balance, hairspring, pallet fork, and 15-tooth escape wheel',
    activePart,
    onPartHover,
  )

  useEffect(
    () => () => {
      spiral.dispose()
      escapeGeometry.dispose()
    },
    [escapeGeometry, spiral],
  )

  useFrame((_, delta) => {
    if (paused) return
    mechanicalTime.current += delta * mechanicsSpeed
    const time = mechanicalTime.current
    if (cage.current) cage.current.rotation.z = time * 0.34
    if (balance.current) balance.current.rotation.z = Math.sin(time * 13.5) * 0.48
    if (pallet.current) pallet.current.rotation.z = Math.sin(time * 13.5) * 0.19
    if (escape.current) {
      const ticks = Math.floor(time * 7.5)
      escape.current.rotation.z = -(ticks / 15) * Math.PI * 2
    }
  })

  return (
    <group position={[0, -2.25, 0.12]}>
      <group ref={cage}>
        <mesh {...interaction.events} castShadow>
          <torusGeometry args={[1.03, 0.072, 12, 96]} />
          <meshPhysicalMaterial
            color={color}
            emissive={interaction.active ? accent : '#000000'}
            emissiveIntensity={interaction.active ? 0.5 : 0}
            metalness={1}
            roughness={0.16}
            clearcoat={1}
            envMapIntensity={2.3}
          />
        </mesh>
        <group position-z={0.015}>
          <KnotRelief
            radius={0.48}
            barLength={0.78}
            barWidth={0.075}
            depth={0.1}
            color={accent}
            emissive={interaction.active ? accent : '#000000'}
            emissiveIntensity={interaction.active ? 0.2 : 0}
          />
        </group>
        {[0.32, Math.PI + 0.32].map((angle) => (
          <RoundedBox
            key={angle}
            args={[1.58, 0.065, 0.075]}
            radius={0.025}
            position-z={0.075}
            rotation-z={angle}
            castShadow
          >
            <meshPhysicalMaterial color={color} metalness={1} roughness={0.18} clearcoat={1} envMapIntensity={2} />
          </RoundedBox>
        ))}
        <mesh rotation-x={Math.PI / 2} position-z={0.04}>
          <cylinderGeometry args={[0.16, 0.16, 0.13, 28]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.12} />
        </mesh>
        <Jewel position={[0, 0, 0.16]} radius={0.088} color="#2458c7" />
      </group>

      <group ref={balance} position-z={0.1}>
        <mesh castShadow>
          <torusGeometry args={[0.67, 0.052, 10, 80]} />
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.16} envMapIntensity={2.2} />
        </mesh>
        {[0, Math.PI / 2].map((angle) => (
          <RoundedBox key={angle} args={[1.25, 0.06, 0.07]} radius={0.02} rotation-z={angle}>
            <meshPhysicalMaterial color={accent} metalness={1} roughness={0.19} />
          </RoundedBox>
        ))}
        <mesh geometry={spiral} position-z={0.05}>
          <meshPhysicalMaterial color="#87a6c2" metalness={1} roughness={0.28} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, 0.43, 0.1]} castShadow>
          <sphereGeometry args={[0.045, 16, 8]} />
          <meshPhysicalMaterial color="#ff355c" emissive="#ff355c" emissiveIntensity={0.8} roughness={0.08} />
        </mesh>
      </group>

      <group ref={escape} position={[0.48, 0.06, 0.02]}>
        <mesh geometry={escapeGeometry} castShadow>
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.17} clearcoat={1} />
        </mesh>
        <Jewel position={[0, 0, 0.09]} radius={0.075} />
      </group>

      <group ref={pallet} position={[-0.32, 0.35, 0.16]}>
        <RoundedBox args={[0.68, 0.08, 0.08]} radius={0.025} rotation-z={0.7}>
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.19} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.055, 0.06]} radius={0.018} position={[-0.31, -0.18, 0.035]} rotation-z={1.02}>
          <meshPhysicalMaterial color="#ff3158" emissive="#ff3158" emissiveIntensity={0.55} roughness={0.08} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.055, 0.06]} radius={0.018} position={[0.27, 0.2, 0.035]} rotation-z={1.02}>
          <meshPhysicalMaterial color="#ff3158" emissive="#ff3158" emissiveIntensity={0.55} roughness={0.08} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.035, 0.05]} radius={0.012} position={[0.11, -0.1, 0.05]} rotation-z={-0.7}>
          <meshPhysicalMaterial color={accent} metalness={1} roughness={0.14} />
        </RoundedBox>
        <Jewel position={[-0.29, -0.22, 0.03]} radius={0.065} color="#ff345e" />
        <Jewel position={[0.24, 0.21, 0.03]} radius={0.065} color="#ff345e" />
      </group>

      <mesh position-z={-0.12}>
        <torusGeometry args={[1.17, 0.045, 10, 96]} />
        <meshPhysicalMaterial color="#2b3034" metalness={1} roughness={0.32} />
      </mesh>
      {[
        [-0.62, 0.13, 0.17],
        [-0.06, 0.72, 0.17],
      ].map((position, index) => (
        <mesh key={index} position={position as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 16]} />
          <meshPhysicalMaterial color="#d9e1e7" metalness={1} roughness={0.14} />
        </mesh>
      ))}
      {[0, Math.PI * 0.67, Math.PI * 1.34].map((angle) => (
        <Screw
          key={angle}
          position={[Math.cos(angle) * 1.17, Math.sin(angle) * 1.17, 0.22]}
          radius={0.085}
          depth={0.07}
          color="#d8dde0"
          rotation={angle}
        />
      ))}
    </group>
  )
}

interface MovementProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  paused: boolean
  mechanicsSpeed: number
  timeOffsetMinutes: number
  powerReserve: number
  windingPulse: number
  crownMode: CrownMode
  chronographRunning: boolean
  chronographResetKey: number
}

export function Movement({
  exploded,
  finish,
  paused,
  mechanicsSpeed,
  timeOffsetMinutes,
  powerReserve,
  windingPulse,
  crownMode,
  chronographRunning,
  chronographResetKey,
  activePart,
  onPartHover,
}: MovementProps) {
  const palette = getPalette(finish)
  const movementRing = useMemo(() => createAnnulusGeometry(4.29, 3.83, 0.21, 0.035, 112), [])
  const barrelSpring = useMemo(() => createSpiralGeometry(5.5, 0.82, 0.018), [])
  const bridgeGeometries = useMemo(
    () => [
      createBridgeGeometry(
        [new THREE.Vector3(-3.25, 1.55, -0.43), new THREE.Vector3(-2.1, 2.95, -0.36), new THREE.Vector3(-0.15, 3.36, -0.36)],
        0.13,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(0.85, 3.2, -0.34), new THREE.Vector3(2.55, 2.65, -0.34), new THREE.Vector3(3.4, 1.1, -0.42)],
        0.12,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(-3.45, -0.8, -0.42), new THREE.Vector3(-2.72, -2.56, -0.38), new THREE.Vector3(-1.3, -3.25, -0.36)],
        0.14,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(1.35, -3.25, -0.4), new THREE.Vector3(2.65, -2.8, -0.38), new THREE.Vector3(3.5, -1.15, -0.42)],
        0.12,
      ),
    ],
    [],
  )

  useEffect(
    () => () => {
      movementRing.dispose()
      barrelSpring.dispose()
      bridgeGeometries.forEach((geometry) => geometry.dispose())
    },
    [barrelSpring, bridgeGeometries, movementRing],
  )

  return (
    <AnimatedLayer exploded={exploded} separatedZ={-1.48}>
      <group>
        <PeripheralRotor
          color={palette.caseSecondary}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <mesh geometry={movementRing} position-z={-0.56} castShadow receiveShadow>
          <meshPhysicalMaterial color={palette.shadowMetal} metalness={1} roughness={0.34} envMapIntensity={1.55} />
        </mesh>
        <mesh position-z={-0.43}>
          <torusGeometry args={[4.03, 0.06, 10, 112]} />
          <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.2} envMapIntensity={1.8} />
        </mesh>

        {bridgeGeometries.map((geometry, index) => (
          <mesh key={index} geometry={geometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={index % 2 === 0 ? palette.caseSecondary : palette.shadowMetal}
              metalness={1}
              roughness={0.29}
              clearcoat={0.45}
              envMapIntensity={1.7}
            />
          </mesh>
        ))}
        {[
          [-2.05, 2.58, -0.17, 0.7, 0.7],
          [2.18, 2.36, -0.16, -0.42, 0.66],
          [-2.58, -2.18, -0.17, -0.72, 0.72],
          [2.38, -2.42, -0.17, 0.46, 0.66],
        ].map(([x, y, z, rotation, length], index) =>
          Array.from({ length: 4 }, (_, stripe) => (
            <RoundedBox
              key={`${index}-${stripe}`}
              args={[length, 0.03, 0.018]}
              radius={0.01}
              position={[x + (stripe - 1.5) * 0.17, y + (stripe - 1.5) * 0.07, z]}
              rotation-z={rotation}
            >
              <meshPhysicalMaterial
                color={index % 2 === 0 ? palette.polished : palette.accentLight}
                metalness={1}
                roughness={0.12}
                transparent
                opacity={0.4}
                envMapIntensity={2}
              />
            </RoundedBox>
          )),
        )}

        <DateWheel
          timeOffsetMinutes={timeOffsetMinutes}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <BarrelHardware
          springGeometry={barrelSpring}
          color={palette.caseSecondary}
          accent={palette.accent}
          polished={palette.polished}
          powerReserve={powerReserve}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <Gear
          id="barrel-wheel"
          label="Mainspring barrel"
          teeth={48}
          radius={1.43}
          position={[-1.62, 0.35, -0.03]}
          speed={-0.17}
          spokes={6}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.05}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="center-wheel"
          label="Center wheel"
          teeth={36}
          radius={1.06}
          position={[0.62, 0.68, 0.0]}
          speed={0.31}
          spokes={5}
          color={palette.case}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.13}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="third-wheel"
          label="Third wheel"
          teeth={27}
          radius={0.78}
          position={[2.08, 0.02, 0.03]}
          speed={-0.62}
          spokes={5}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.22}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="fourth-wheel"
          label="Fourth wheel"
          teeth={21}
          radius={0.61}
          position={[1.68, -1.32, 0.06]}
          speed={1.14}
          spokes={4}
          color={palette.case}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.31}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="winding-wheel"
          label="Crown winding wheel"
          teeth={18}
          radius={0.56}
          position={[2.75, 1.74, -0.02]}
          speed={-0.88}
          spokes={4}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.08}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <KeylessWorks
          color={palette.caseSecondary}
          accent={palette.accent}
          polished={palette.polished}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          windingPulse={windingPulse}
          crownMode={crownMode}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="auxiliary-wheel"
          label="Calendar corrector"
          teeth={16}
          radius={0.49}
          position={[-2.92, -1.48, -0.03]}
          speed={0.74}
          spokes={4}
          color={palette.caseSecondary}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.29}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <ChronographWorks
          running={chronographRunning}
          resetKey={chronographResetKey}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          color={palette.caseSecondary}
          accent={palette.accent}
          polished={palette.polished}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        {[
          { id: 'barrel', position: [-1.62, 0.35, 0.2], screw: [-1.18, 0.98, 0.24] },
          { id: 'center', position: [0.62, 0.68, 0.2], screw: [0.22, 1.18, 0.24] },
          { id: 'third', position: [2.08, 0.02, 0.23], screw: [2.52, 0.52, 0.25] },
          { id: 'fourth', position: [1.68, -1.32, 0.26], screw: [2.14, -1.7, 0.28] },
          { id: 'winding', position: [2.75, 1.74, 0.19], screw: [3.12, 2.2, 0.22] },
        ].map(({ id, position, screw }, index) => (
          <group key={id}>
            <Jewel
              position={position as [number, number, number]}
              radius={index === 0 ? 0.115 : 0.085}
              color={index === 1 ? '#2458c7' : '#b4072d'}
            />
            <Screw
              position={screw as [number, number, number]}
              radius={0.068}
              depth={0.055}
              color={index % 2 ? palette.accentLight : palette.polished}
              rotation={index * 0.47}
            />
          </group>
        ))}

        <Tourbillon
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          color={palette.case}
          accent={palette.accent}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        {[
          [-3.45, 1.6, -0.24],
          [-2.52, 2.76, -0.2],
          [-0.15, 3.3, -0.2],
          [1.15, 3.15, -0.2],
          [3.28, 1.2, -0.24],
          [3.34, -1.14, -0.23],
          [2.46, -2.82, -0.21],
          [-2.66, -2.63, -0.21],
          [-3.42, -0.72, -0.23],
        ].map((position, index) => (
          <Screw
            key={index}
            position={position as [number, number, number]}
            radius={0.09}
            depth={0.07}
            color={index % 3 === 0 ? palette.accentLight : palette.polished}
            rotation={index * 0.61}
          />
        ))}

        {[
          [-0.65, 2.48, -0.15],
          [2.72, 0.82, -0.09],
          [-2.82, 0.34, -0.08],
          [0.92, -0.72, 0.13],
          [-2.08, -1.78, -0.06],
          [1.92, 2.06, -0.08],
          [2.96, -0.44, -0.07],
          [-3.02, 1.12, -0.1],
          [-1.08, -2.82, -0.05],
          [0.1, 2.98, -0.06],
        ].map((position, index) => (
          <Jewel
            key={index}
            position={position as [number, number, number]}
            radius={index === 3 ? 0.12 : index > 4 ? 0.075 : 0.1}
            color={index > 6 ? '#2458c7' : '#b4072d'}
            glow={index <= 4}
          />
        ))}
      </group>
    </AnimatedLayer>
  )
}
