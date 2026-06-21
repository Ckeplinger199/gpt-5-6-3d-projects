import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { LED_COLORS } from '../game/constants'
import { getDefaultInteraction } from '../game/objects'
import { selectActiveCharacter, useGameStore } from '../game/store'
import type { GameObject as GameObjectData } from '../game/types'

interface ModelProps {
  object: GameObjectData
  highlight?: boolean
  ghost?: boolean
  valid?: boolean
}

const Surface = ({
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
  ghost = false,
  roughness = 0.55,
  metalness = 0.05,
}: {
  color: string
  emissive?: string
  emissiveIntensity?: number
  ghost?: boolean
  roughness?: number
  metalness?: number
}) => (
  <meshStandardMaterial
    color={color}
    emissive={emissive}
    emissiveIntensity={emissiveIntensity}
    roughness={roughness}
    metalness={metalness}
    transparent={ghost}
    opacity={ghost ? 0.48 : 1}
  />
)

const BoxPart = ({
  args,
  position,
  rotation,
  color,
  emissive,
  emissiveIntensity,
  ghost,
  radius = 0.08,
  metalness,
  roughness,
}: {
  args: [number, number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
  color: string
  emissive?: string
  emissiveIntensity?: number
  ghost?: boolean
  radius?: number
  metalness?: number
  roughness?: number
}) => (
  <RoundedBox args={args} radius={radius} smoothness={2} position={position} rotation={rotation} castShadow receiveShadow>
    <Surface
      color={color}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
      ghost={ghost}
      metalness={metalness}
      roughness={roughness}
    />
  </RoundedBox>
)

const BedModel = ({ object, highlight, ghost }: ModelProps) => {
  const made = object.state.made ?? true
  return (
    <group>
      <BoxPart args={[3.1, 0.28, 2.05]} position={[0, 0.16, 0]} color="#24233a" ghost={ghost} />
      <BoxPart args={[2.9, 0.38, 1.9]} position={[0, 0.45, 0]} color="#d9d7e8" ghost={ghost} radius={0.14} />
      <BoxPart
        args={[2.82, made ? 0.12 : 0.22, 1.2]}
        position={[0, 0.7, made ? 0.28 : 0.12]}
        rotation={[made ? 0 : 0.08, 0, made ? 0 : -0.04]}
        color={highlight ? '#9083ff' : '#6155a8'}
        emissive={highlight ? '#5edfff' : '#000000'}
        emissiveIntensity={highlight ? 0.45 : 0}
        ghost={ghost}
        radius={0.1}
      />
      <BoxPart args={[1.05, 0.18, 0.55]} position={[-0.72, 0.72, -0.58]} rotation={[0.05, 0, 0.05]} color="#f1edf5" ghost={ghost} radius={0.16} />
      <BoxPart args={[1.05, 0.18, 0.55]} position={[0.72, 0.72, -0.58]} rotation={[0.05, 0, -0.05]} color="#f1edf5" ghost={ghost} radius={0.16} />
      <BoxPart args={[3.1, 1.45, 0.18]} position={[0, 0.82, 0.98]} color="#302c4b" ghost={ghost} radius={0.1} />
    </group>
  )
}

const SofaModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[2.9, 0.42, 1.25]} position={[0, 0.42, 0]} color={highlight ? '#675c9f' : '#45405f'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.34 : 0} ghost={ghost} radius={0.18} />
    <BoxPart args={[2.85, 0.82, 0.3]} position={[0, 0.93, 0.48]} rotation={[-0.08, 0, 0]} color="#343148" ghost={ghost} radius={0.15} />
    <BoxPart args={[0.25, 0.7, 1.18]} position={[-1.42, 0.62, 0]} color="#39364f" ghost={ghost} radius={0.12} />
    <BoxPart args={[0.25, 0.7, 1.18]} position={[1.42, 0.62, 0]} color="#39364f" ghost={ghost} radius={0.12} />
    <BoxPart args={[1.28, 0.18, 0.83]} position={[-0.68, 0.72, -0.07]} color="#595272" ghost={ghost} radius={0.13} />
    <BoxPart args={[1.28, 0.18, 0.83]} position={[0.68, 0.72, -0.07]} color="#514b6b" ghost={ghost} radius={0.13} />
    {[-1.13, 1.13].map((x) => <mesh key={x} position={[x, 0.12, 0.42]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.25, 10]} /><Surface color="#151522" metalness={0.65} ghost={ghost} /></mesh>)}
  </group>
)

const FridgeModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[1.08, 2.45, 1.02]} position={[0, 1.23, 0]} color={highlight ? '#63708a' : '#303746'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.35 : 0} ghost={ghost} radius={0.1} metalness={0.45} />
    <mesh position={[0, 1.42, -0.521]} castShadow><boxGeometry args={[1.0, 0.035, 0.02]} /><Surface color="#11151c" ghost={ghost} /></mesh>
    <BoxPart args={[0.055, 0.62, 0.05]} position={[0.37, 1.72, -0.55]} color="#c7d4dd" ghost={ghost} radius={0.02} metalness={0.8} />
    <BoxPart args={[0.055, 0.38, 0.05]} position={[0.37, 0.72, -0.55]} color="#c7d4dd" ghost={ghost} radius={0.02} metalness={0.8} />
  </group>
)

const KitchenModel = ({ object, highlight, ghost }: ModelProps) => {
  const dirty = object.state.dirty
  const stove = object.type === 'stove'
  return (
    <group>
      <BoxPart args={[stove ? 1.35 : 2.15, 0.92, 0.95]} position={[0, 0.46, 0]} color={highlight ? '#626b78' : '#3a404b'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.3 : 0} ghost={ghost} radius={0.06} />
      <BoxPart args={[stove ? 1.38 : 2.18, 0.09, 0.98]} position={[0, 0.96, 0]} color={dirty ? '#6b5c55' : '#c6c4c7'} ghost={ghost} radius={0.035} roughness={0.3} />
      {stove && [[-0.35, -0.18], [0.35, -0.18], [-0.35, 0.24], [0.35, 0.24]].map(([x, z], index) => (
        <mesh key={index} position={[x, 1.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.18, 0.025, 8, 20]} />
          <meshStandardMaterial color="#11131a" emissive={highlight ? '#ff6d72' : '#242630'} emissiveIntensity={highlight ? 0.6 : 0.15} transparent={ghost} opacity={ghost ? 0.48 : 1} />
        </mesh>
      ))}
      {dirty && <mesh position={[0.22, 1.025, 0.12]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.18, 18]} /><meshStandardMaterial color="#59433e" transparent opacity={ghost ? 0.3 : 0.55} /></mesh>}
    </group>
  )
}

const TvModel = ({ object, highlight, ghost }: ModelProps) => {
  const on = object.state.on
  return (
    <group>
      <BoxPart args={[2.25, 1.3, 0.16]} position={[0, 1.35, 0]} color="#151721" ghost={ghost} radius={0.06} metalness={0.35} />
      <mesh position={[0, 1.35, -0.091]}>
        <planeGeometry args={[2.05, 1.1]} />
        <meshStandardMaterial
          color={on ? '#4656a8' : '#11131b'}
          emissive={on ? '#6a72ff' : highlight ? '#46d8ff' : '#000000'}
          emissiveIntensity={on ? 1.25 : highlight ? 0.35 : 0}
          transparent={ghost}
          opacity={ghost ? 0.48 : 1}
        />
      </mesh>
      <BoxPart args={[0.9, 0.1, 0.38]} position={[0, 0.07, 0]} color="#20232e" ghost={ghost} radius={0.04} />
      <BoxPart args={[0.08, 0.75, 0.08]} position={[0, 0.45, 0]} color="#252834" ghost={ghost} radius={0.02} />
    </group>
  )
}

const DeskModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[2.35, 0.12, 1.0]} position={[0, 0.88, 0]} color={highlight ? '#66707d' : '#4a4e57'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.35 : 0} ghost={ghost} radius={0.05} />
    {[-0.95, 0.95].map((x) => <BoxPart key={x} args={[0.09, 0.82, 0.09]} position={[x, 0.42, 0.28]} color="#242832" ghost={ghost} radius={0.02} metalness={0.6} />)}
    {[-0.95, 0.95].map((x) => <BoxPart key={`${x}-b`} args={[0.09, 0.82, 0.09]} position={[x, 0.42, -0.28]} color="#242832" ghost={ghost} radius={0.02} metalness={0.6} />)}
    {[-0.55, 0.55].map((x) => (
      <group key={x} position={[x, 1.5, 0.1]} rotation={[0.02, x * 0.08, 0]}>
        <BoxPart args={[0.95, 0.62, 0.08]} color="#171a24" ghost={ghost} radius={0.04} />
        <mesh position={[0, 0, -0.045]}><planeGeometry args={[0.84, 0.5]} /><meshStandardMaterial color="#25405b" emissive={x < 0 ? '#4ed8ff' : '#a169ff'} emissiveIntensity={0.75} transparent={ghost} opacity={ghost ? 0.48 : 1} /></mesh>
        <BoxPart args={[0.06, 0.35, 0.06]} position={[0, -0.47, 0]} color="#242832" ghost={ghost} radius={0.02} />
      </group>
    ))}
    <BoxPart args={[0.7, 0.05, 0.25]} position={[0, 0.98, -0.25]} color="#242b35" ghost={ghost} radius={0.03} />
  </group>
)

const ShowerModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[1.55, 0.12, 1.55]} position={[0, 0.06, 0]} color="#868b91" ghost={ghost} radius={0.04} />
    {[[-0.74, 1.1, 0, 0, 0], [0.74, 1.1, 0, 0, 0], [0, 1.1, 0.74, 0, Math.PI / 2]].map((v, i) => (
      <mesh key={i} position={[v[0], v[1], v[2]]} rotation={[0, v[4], 0]}>
        <planeGeometry args={[1.48, 2.15]} />
        <meshPhysicalMaterial color={highlight ? '#8defff' : '#a5c7d1'} transparent opacity={ghost ? 0.2 : 0.19} roughness={0.08} metalness={0.1} depthWrite={false} />
      </mesh>
    ))}
    <mesh position={[0.48, 1.85, 0.55]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.65, 12]} /><Surface color="#b5bcc4" metalness={0.8} ghost={ghost} /></mesh>
    <mesh position={[0.15, 1.85, 0.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 0.06, 16]} /><Surface color="#cbd1d5" metalness={0.85} ghost={ghost} /></mesh>
  </group>
)

const SinkModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[1.1, 0.82, 0.72]} position={[0, 0.41, 0]} color="#454b55" ghost={ghost} radius={0.06} />
    <BoxPart args={[1.15, 0.12, 0.77]} position={[0, 0.87, 0]} color={highlight ? '#d9ffff' : '#c7c9ca'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.3 : 0} ghost={ghost} radius={0.05} />
    <mesh position={[0, 0.95, -0.02]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.08, 10, 24]} /><Surface color="#9ba1a5" ghost={ghost} /></mesh>
    <mesh position={[0, 1.2, 0.16]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.16, 0.025, 8, 20, Math.PI]} /><Surface color="#b8bec2" metalness={0.8} ghost={ghost} /></mesh>
    <mesh position={[0, 1.65, 0.38]}><planeGeometry args={[0.92, 0.9]} /><meshStandardMaterial color="#4b6573" emissive="#77dfff" emissiveIntensity={0.12} metalness={0.55} roughness={0.18} transparent={ghost} opacity={ghost ? 0.48 : 1} /></mesh>
  </group>
)

const ToiletModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[0.72, 0.82, 0.38]} position={[0, 0.82, 0.35]} color="#d8d9dc" ghost={ghost} radius={0.12} />
    <mesh position={[0, 0.48, -0.12]} scale={[1, 0.75, 1]}>
      <torusGeometry args={[0.36, 0.13, 12, 28]} />
      <meshStandardMaterial color={highlight ? '#eefeff' : '#e3e4e7'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.25 : 0} transparent={ghost} opacity={ghost ? 0.48 : 1} />
    </mesh>
    <BoxPart args={[0.7, 0.1, 0.76]} position={[0, 0.56, -0.1]} color="#eeeeef" ghost={ghost} radius={0.12} />
  </group>
)

const BookshelfModel = ({ highlight, ghost }: ModelProps) => {
  const books = useMemo(() => Array.from({ length: 18 }, (_, index) => ({
    x: -0.68 + (index % 6) * 0.27,
    y: 0.42 + Math.floor(index / 6) * 0.63,
    h: 0.32 + ((index * 7) % 5) * 0.035,
    color: ['#8c6bff', '#e5688e', '#5bcbb0', '#d3ad5d', '#627eb8'][index % 5],
  })), [])
  return (
    <group>
      <BoxPart args={[1.75, 2.15, 0.48]} position={[0, 1.08, 0]} color={highlight ? '#4c5265' : '#303440'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.32 : 0} ghost={ghost} radius={0.05} />
      {[0.38, 1.02, 1.66].map((y) => <BoxPart key={y} args={[1.62, 0.07, 0.5]} position={[0, y, -0.02]} color="#1e222c" ghost={ghost} radius={0.02} />)}
      {books.map((book, index) => <BoxPart key={index} args={[0.16, book.h, 0.25]} position={[book.x, book.y, -0.3]} color={book.color} ghost={ghost} radius={0.015} />)}
    </group>
  )
}

const PlantModel = ({ object, highlight, ghost }: ModelProps) => {
  const health = object.state.plantHealth ?? 70
  const droop = (100 - health) / 100
  return (
    <group>
      <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.34, 0.28, 0.55, 12]} /><Surface color={highlight ? '#75648f' : '#51465f'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.3 : 0} ghost={ghost} /></mesh>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.045, 0.065, 0.9, 8]} /><Surface color="#52725a" ghost={ghost} /></mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        const radius = 0.35 + (index % 2) * 0.18
        return (
          <mesh key={index} position={[Math.cos(angle) * radius, 1.05 + (index % 3) * 0.18 - droop * 0.18, Math.sin(angle) * radius]} rotation={[droop * 0.7, -angle, 0.45 + droop * 0.4]} castShadow>
            <sphereGeometry args={[0.36, 10, 8]} />
            <meshStandardMaterial color={health < 35 ? '#7e7650' : index % 2 ? '#4ea36f' : '#62b87a'} roughness={0.72} transparent={ghost} opacity={ghost ? 0.48 : 1} />
          </mesh>
        )
      })}
    </group>
  )
}

const SpeakerModel = ({ object, highlight, ghost }: ModelProps) => {
  const pulseRef = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!pulseRef.current) return
    const pulse = object.state.on ? 1 + Math.sin(clock.elapsedTime * 5) * 0.045 : 1
    pulseRef.current.scale.setScalar(pulse)
  })
  return (
    <group ref={pulseRef}>
      <BoxPart args={[0.68, 1.05, 0.58]} position={[0, 0.53, 0]} color="#222631" ghost={ghost} radius={0.09} />
      {[0.35, 0.72].map((y, index) => <mesh key={y} position={[0, y, -0.305]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[index ? 0.18 : 0.23, index ? 0.18 : 0.23, 0.04, 20]} /><meshStandardMaterial color="#151720" emissive={object.state.on ? (index ? '#b66cff' : '#5edfff') : highlight ? '#5edfff' : '#000000'} emissiveIntensity={object.state.on ? 1.4 : highlight ? 0.35 : 0} transparent={ghost} opacity={ghost ? 0.48 : 1} /></mesh>)}
    </group>
  )
}

const LampModel = ({ object, highlight, ghost }: ModelProps) => {
  const on = object.state.on
  const warmth = object.state.warmth ?? 70
  const lightColor = new THREE.Color().setHSL(0.08 + (100 - warmth) * 0.0013, 0.78, 0.68).getStyle()
  return (
    <group>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.34, 0.4, 0.12, 18]} /><Surface color="#292b35" metalness={0.55} ghost={ghost} /></mesh>
      <mesh position={[0, 0.94, 0]}><cylinderGeometry args={[0.045, 0.055, 1.75, 12]} /><Surface color="#3b3f48" metalness={0.65} ghost={ghost} /></mesh>
      <mesh position={[0, 1.82, 0]}><coneGeometry args={[0.48, 0.68, 18, 1, true]} /><meshStandardMaterial color={on ? '#e9c58c' : '#756b5e'} emissive={on ? lightColor : highlight ? '#5edfff' : '#000000'} emissiveIntensity={on ? 0.8 : highlight ? 0.3 : 0} side={THREE.DoubleSide} transparent={ghost} opacity={ghost ? 0.48 : 0.92} /></mesh>
      {on && !ghost && <pointLight position={[0, 1.55, 0]} color={lightColor} intensity={2.2} distance={5.2} decay={2} castShadow={false} />}
    </group>
  )
}

const CoffeeTableModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <RoundedBox args={[1.95, 0.09, 1.0]} radius={0.08} smoothness={2} position={[0, 0.72, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color={highlight ? '#8befff' : '#5e6a77'} transparent opacity={ghost ? 0.24 : 0.34} roughness={0.14} metalness={0.3} transmission={ghost ? 0 : 0.25} depthWrite={false} />
    </RoundedBox>
    {[[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]].map(([x, z], index) => <mesh key={index} position={[x, 0.36, z]}><cylinderGeometry args={[0.035, 0.035, 0.7, 10]} /><Surface color="#222632" metalness={0.8} ghost={ghost} /></mesh>)}
  </group>
)

const RugModel = ({ highlight, ghost }: ModelProps) => (
  <RoundedBox args={[3.55, 0.035, 2.45]} radius={0.16} smoothness={2} position={[0, 0.02, 0]} receiveShadow>
    <meshStandardMaterial color={highlight ? '#6866a8' : '#3f3d67'} emissive={highlight ? '#5edfff' : '#201d4a'} emissiveIntensity={highlight ? 0.25 : 0.15} roughness={0.95} transparent={ghost} opacity={ghost ? 0.4 : 1} />
  </RoundedBox>
)

const ChairModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[0.92, 0.22, 0.88]} position={[0, 0.58, 0]} color={highlight ? '#8d6cb0' : '#684c7d'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.3 : 0} ghost={ghost} radius={0.16} />
    <BoxPart args={[0.92, 0.82, 0.16]} position={[0, 1.03, 0.36]} rotation={[-0.12, 0, 0]} color="#584168" ghost={ghost} radius={0.14} />
    {[-0.34, 0.34].flatMap((x) => [-0.3, 0.3].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.27, z]}><cylinderGeometry args={[0.035, 0.035, 0.5, 8]} /><Surface color="#252735" metalness={0.65} ghost={ghost} /></mesh>))}
  </group>
)

const SideTableModel = ({ highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[0.9, 0.1, 0.9]} position={[0, 0.72, 0]} color={highlight ? '#77e8f5' : '#50636b'} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.35 : 0} ghost={ghost} radius={0.08} />
    <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.07, 0.09, 0.68, 12]} /><Surface color="#252a33" metalness={0.7} ghost={ghost} /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.38, 0.42, 0.08, 18]} /><Surface color="#252a33" metalness={0.6} ghost={ghost} /></mesh>
  </group>
)

const DisplayStandModel = ({ object, highlight, ghost }: ModelProps) => (
  <group>
    <BoxPart args={[1.15, 0.12, 0.72]} position={[0, 0.92, 0]} color={highlight ? '#68828f' : '#394550'} emissive={object.state.on ? '#75dfff' : highlight ? '#5edfff' : '#000000'} emissiveIntensity={object.state.on ? 0.45 : highlight ? 0.3 : 0} ghost={ghost} radius={0.06} />
    <BoxPart args={[0.72, 0.86, 0.5]} position={[0, 0.45, 0]} color="#252b36" ghost={ghost} radius={0.08} />
    <mesh position={[0, 0.995, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.22, 0.36, 30]} /><meshStandardMaterial color="#6adfff" emissive="#6adfff" emissiveIntensity={0.75} transparent opacity={ghost ? 0.35 : 0.8} /></mesh>
  </group>
)

const ERigModel = ({ object, highlight, ghost }: ModelProps) => {
  const rig = object.state.puffco!
  const ledRef = useRef<THREE.MeshStandardMaterial>(null)
  const groupRef = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ledRef.current) return
    const time = clock.elapsedTime
    const displayPulse = rig.displayMode ? 0.8 + Math.sin(time * 2.8) * 0.45 : 0.5
    const chargingPulse = rig.charging ? 1.1 + Math.sin(time * 5) * 0.55 : 0
    if (rig.ledColor === 'Rainbow Cycle') ledRef.current.color.setHSL((time * 0.12) % 1, 0.8, 0.62)
    else ledRef.current.color.set(LED_COLORS[rig.ledColor])
    ledRef.current.emissive.copy(ledRef.current.color)
    ledRef.current.emissiveIntensity = Math.max(displayPulse, chargingPulse, highlight ? 1.1 : 0.55)
    if (groupRef.current && rig.displayMode) {
      groupRef.current.rotation.y = Math.sin(time * 0.5) * 0.025
    }
  })
  const grime = rig.cleanliness < 45 ? (45 - rig.cleanliness) / 45 : 0
  return (
    <group ref={groupRef} scale={1.25}>
      <mesh position={[0, 0.22, 0]} castShadow><cylinderGeometry args={[0.25, 0.31, 0.44, 24]} /><meshStandardMaterial color={rig.condition === 'neglected' ? '#443d3d' : '#282a36'} roughness={0.35 + grime * 0.4} metalness={0.32} transparent={ghost} opacity={ghost ? 0.48 : 1} emissive={highlight ? '#5edfff' : '#000000'} emissiveIntensity={highlight ? 0.25 : 0} /></mesh>
      <mesh position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.255, 0.035, 12, 32]} /><meshStandardMaterial ref={ledRef} color={LED_COLORS[rig.ledColor]} emissive={LED_COLORS[rig.ledColor]} emissiveIntensity={0.9} transparent opacity={ghost ? 0.4 : 1} /></mesh>
      <mesh position={[0, 0.72, 0]} castShadow><sphereGeometry args={[0.27, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72]} /><meshPhysicalMaterial color={rig.cleanliness < 35 ? '#7b7770' : '#b8d8df'} transparent opacity={ghost ? 0.22 : 0.38 - grime * 0.1} roughness={0.06 + grime * 0.45} metalness={0.08} transmission={ghost ? 0 : 0.35} depthWrite={false} /></mesh>
      <mesh position={[0, 0.82, 0]}><cylinderGeometry args={[0.13, 0.19, 0.32, 18]} /><meshPhysicalMaterial color={rig.cleanliness < 35 ? '#8d837a' : '#d1e9ed'} transparent opacity={ghost ? 0.22 : 0.42} roughness={0.09 + grime * 0.5} transmission={ghost ? 0 : 0.3} depthWrite={false} /></mesh>
      <mesh position={[0, 1.02, 0]}><cylinderGeometry args={[0.09, 0.11, 0.12, 16]} /><Surface color="#353844" metalness={0.3} ghost={ghost} /></mesh>
      {rig.charging && !ghost && <pointLight position={[0, 0.25, 0]} color={LED_COLORS[rig.ledColor]} intensity={1.4} distance={2.2} />}
    </group>
  )
}

export const GameObjectModel = (props: ModelProps) => {
  switch (props.object.type) {
    case 'bed': return <BedModel {...props} />
    case 'sofa': return <SofaModel {...props} />
    case 'fridge': return <FridgeModel {...props} />
    case 'stove':
    case 'counter': return <KitchenModel {...props} />
    case 'tv': return <TvModel {...props} />
    case 'desk': return <DeskModel {...props} />
    case 'shower': return <ShowerModel {...props} />
    case 'sink': return <SinkModel {...props} />
    case 'toilet': return <ToiletModel {...props} />
    case 'bookshelf': return <BookshelfModel {...props} />
    case 'plant': return <PlantModel {...props} />
    case 'speaker': return <SpeakerModel {...props} />
    case 'lamp': return <LampModel {...props} />
    case 'coffeeTable': return <CoffeeTableModel {...props} />
    case 'rug': return <RugModel {...props} />
    case 'chair': return <ChairModel {...props} />
    case 'sideTable': return <SideTableModel {...props} />
    case 'displayStand': return <DisplayStandModel {...props} />
    case 'erig': return <ERigModel {...props} />
    default: return null
  }
}

const labelHeight: Record<GameObjectData['type'], number> = {
  bed: 2.2,
  fridge: 2.9,
  stove: 1.5,
  counter: 1.5,
  sofa: 1.8,
  tv: 2.4,
  desk: 2.4,
  shower: 2.7,
  sink: 2.3,
  toilet: 1.7,
  bookshelf: 2.7,
  plant: 2.3,
  speaker: 1.7,
  lamp: 2.7,
  coffeeTable: 1.4,
  rug: 0.5,
  chair: 1.8,
  sideTable: 1.4,
  displayStand: 1.8,
  erig: 1.8,
}

export const GameObject = ({ objectId }: { objectId: string }) => {
  const object = useGameStore((state) => state.objects.find((item) => item.id === objectId))
  const selected = useGameStore((state) => state.selectedObjectId === objectId)
  const buildMode = useGameStore((state) => state.buildMode)
  const movingObjectId = useGameStore((state) => state.buildPlacement?.movingObjectId)
  const showLabels = useGameStore((state) => state.settings.showLabels)
  const selectObject = useGameStore((state) => state.selectObject)
  const queueDefaultInteraction = useGameStore((state) => state.queueDefaultInteraction)
  const queueInteraction = useGameStore((state) => state.queueInteraction)
  const activeCharacter = useGameStore(selectActiveCharacter)
  const [hovered, setHovered] = useState(false)

  if (!object || movingObjectId === objectId) return null

  const onDoubleClick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation()
    if (buildMode) return
    const result = queueDefaultInteraction(objectId)
    if (result.warning && window.confirm(result.warning)) {
      const interaction = getDefaultInteraction(object.type)
      queueInteraction(activeCharacter.id, objectId, interaction.id, { forceWarning: true })
    }
  }

  return (
    <group
      position={object.position}
      rotation={[0, object.rotation, 0]}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'default'
      }}
      onClick={(event) => {
        event.stopPropagation()
        selectObject(objectId)
      }}
      onDoubleClick={onDoubleClick}
    >
      <GameObjectModel object={object} highlight={selected || hovered} />
      {(hovered || selected) && showLabels && (
        <Html position={[0, labelHeight[object.type], 0]} center zIndexRange={[45, 0]} style={{ pointerEvents: 'none' }}>
          <div className="world-label">
            <strong>{object.name}</strong>
            <span>{buildMode ? 'Select for build controls' : 'Double-click for default action'}</span>
          </div>
        </Html>
      )}
    </group>
  )
}
