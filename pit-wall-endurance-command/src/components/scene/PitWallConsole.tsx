import { useMemo } from 'react'
import { RenderTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { MonitorMaterial } from './MonitorTextures'
import { OnboardFeed } from './OnboardFeed'

function MonitorFrame({
  position,
  rotation = [0, 0, 0],
  width = 2.52,
  height = 1.46,
  type,
  onboard = false
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  width?: number
  height?: number
  type?: 'systems' | 'strategy' | 'timing'
  onboard?: boolean
}) {
  const setCameraMode = useRaceStore((state) => state.setCameraMode)
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width + 0.18, height + 0.19, 0.16]} />
        <meshStandardMaterial color="#11181c" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh
        position={[0, 0, 0.086]}
        onClick={onboard ? (event) => {
          event.stopPropagation()
          setCameraMode('onboard')
        } : undefined}
      >
        <planeGeometry args={[width, height]} />
        {onboard ? (
          <meshBasicMaterial toneMapped={false}>
            <RenderTexture attach="map" frames={Infinity}>
              <OnboardFeed />
            </RenderTexture>
          </meshBasicMaterial>
        ) : (
          <MonitorMaterial type={type ?? 'systems'} />
        )}
      </mesh>
      <mesh position={[width * 0.44, -height * 0.56, 0.09]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color="#50e8bb" toneMapped={false} />
      </mesh>
      <mesh position={[0, -height * 0.62, -0.02]}>
        <boxGeometry args={[0.16, 0.34, 0.12]} />
        <meshStandardMaterial color="#252d31" metalness={0.7} roughness={0.34} />
      </mesh>
      <mesh position={[0, -height * 0.78, 0.03]}>
        <boxGeometry args={[0.88, 0.06, 0.38]} />
        <meshStandardMaterial color="#151d21" metalness={0.68} roughness={0.4} />
      </mesh>
    </group>
  )
}

function Cable({ points, color = '#090d0f' }: { points: [number, number, number][], color?: string }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points])
  return (
    <mesh>
      <tubeGeometry args={[curve, 28, 0.018, 7, false]} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
  )
}

function Keyboard({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[1.55, 0.08, 0.48]} />
        <meshStandardMaterial color="#11171a" metalness={0.42} roughness={0.48} />
      </mesh>
      {Array.from({ length: 7 }, (_, row) => Array.from({ length: 18 }, (__, col) => (
        <mesh key={`${row}-${col}`} position={[-0.7 + col * 0.082, 0.048, -0.2 + row * 0.062]}>
          <boxGeometry args={[0.06, 0.018, 0.042]} />
          <meshStandardMaterial color={row === 0 && col > 13 ? '#263944' : '#283136'} roughness={0.5} />
        </mesh>
      )))}
    </group>
  )
}

function Headset({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0.22, 0.18]}>
      <mesh>
        <torusGeometry args={[0.32, 0.035, 10, 32, Math.PI * 1.38]} />
        <meshStandardMaterial color="#111619" metalness={0.42} roughness={0.54} />
      </mesh>
      <mesh position={[-0.29, -0.08, 0]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.16, 0.27, 0.11]} />
        <meshStandardMaterial color="#222c31" metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh position={[0.29, -0.08, 0]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.16, 0.27, 0.11]} />
        <meshStandardMaterial color="#222c31" metalness={0.35} roughness={0.62} />
      </mesh>
      <Cable points={[[0.29, -0.17, 0], [0.52, -0.31, 0.04], [0.58, -0.43, 0.04]]} />
      <mesh position={[0.59, -0.44, 0.04]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.025, 0.12, 5, 8]} />
        <meshStandardMaterial color="#151a1d" />
      </mesh>
    </group>
  )
}

function RadioUnit({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.48, 0.24, 0.42]} />
        <meshStandardMaterial color="#1b2428" metalness={0.58} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.125, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.28, 0.08]} />
        <meshBasicMaterial color="#183b44" toneMapped={false} />
      </mesh>
      <mesh position={[-0.16, 0.15, -0.12]}>
        <cylinderGeometry args={[0.04, 0.04, 0.05, 12]} />
        <meshStandardMaterial color="#293238" />
      </mesh>
      <mesh position={[0.17, 0.34, -0.12]} rotation={[0.1, 0, -0.14]}>
        <cylinderGeometry args={[0.012, 0.015, 0.58, 8]} />
        <meshStandardMaterial color="#111619" metalness={0.55} />
      </mesh>
    </group>
  )
}

function Laptop() {
  return (
    <group position={[3.56, 1.34, 5.12]} rotation={[0, -0.16, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.28, 0.06, 0.8]} />
        <meshStandardMaterial color="#1c2428" metalness={0.7} roughness={0.3} />
      </mesh>
      <group position={[0, 0.46, -0.36]} rotation={[-0.12, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.28, 0.82, 0.05]} />
          <meshStandardMaterial color="#151b1e" metalness={0.68} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[1.14, 0.68]} />
          <MonitorMaterial type="systems" />
        </mesh>
      </group>
    </group>
  )
}

function StrategyNotes() {
  return (
    <group position={[-2.96, 1.38, 5.12]} rotation={[-Math.PI / 2, 0, -0.09]}>
      <mesh receiveShadow>
        <planeGeometry args={[1.22, 0.78]} />
        <meshStandardMaterial color="#d6d5c8" roughness={0.9} />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={index} position={[-0.34 + (index % 2) * 0.4, 0.25 - Math.floor(index / 2) * 0.15, 0.004]}>
          <planeGeometry args={[0.34, 0.025]} />
          <meshBasicMaterial color={index === 2 ? '#cc324e' : '#44545b'} />
        </mesh>
      ))}
      <mesh position={[0.42, -0.14, 0.01]} rotation={[0, 0, 0.55]}>
        <planeGeometry args={[0.08, 0.36]} />
        <meshBasicMaterial color="#f3d04b" />
      </mesh>
    </group>
  )
}

export function PitWallConsole() {
  return (
    <group>
      <mesh position={[0, 0.93, 4.7]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 0.34, 2.35]} />
        <meshStandardMaterial color="#151c20" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.72, 5.65]} castShadow>
        <boxGeometry args={[9.5, 1.1, 0.18]} />
        <meshStandardMaterial color="#101619" metalness={0.54} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.11, 3.6]} rotation={[-0.34, 0, 0]} castShadow>
        <boxGeometry args={[9.2, 0.62, 0.2]} />
        <meshStandardMaterial color="#172125" metalness={0.62} roughness={0.32} />
      </mesh>

      <MonitorFrame position={[-2.78, 1.44, 3.83]} rotation={[0.02, 0.08, 0]} type="systems" />
      <MonitorFrame position={[0, 1.48, 3.7]} type="strategy" />
      <MonitorFrame position={[2.78, 1.44, 3.83]} rotation={[0.02, -0.08, 0]} onboard />
      <MonitorFrame position={[-4.08, 2.02, 3.62]} rotation={[0, 0.12, Math.PI / 2]} width={1.65} height={0.7} type="timing" />

      <Keyboard position={[-1.0, 1.31, 4.86]} rotation={[0, 0.05, 0]} />
      <Keyboard position={[1.06, 1.31, 4.88]} rotation={[0, -0.04, 0]} />
      <Headset position={[2.46, 1.42, 5.08]} />
      <RadioUnit position={[-4.0, 1.42, 4.82]} />
      <RadioUnit position={[-3.45, 1.42, 4.82]} />
      <Laptop />
      <StrategyNotes />

      <Cable points={[[-1.85, 1.4, 5.35], [-1.6, 1.38, 5.68], [-0.8, 1.34, 5.72], [-0.4, 0.82, 5.73]]} />
      <Cable points={[[2.45, 1.4, 5.35], [2.78, 1.31, 5.68], [3.18, 1.18, 5.72], [3.35, 0.86, 5.72]]} color="#16242a" />
      <Cable points={[[-3.7, 1.34, 5.18], [-3.86, 1.31, 5.44], [-3.62, 1.2, 5.68], [-3.4, 0.82, 5.74]]} />

      <mesh position={[0, 0.12, 6.0]} receiveShadow>
        <boxGeometry args={[10.4, 0.18, 2.2]} />
        <meshStandardMaterial color="#0d1215" roughness={0.72} />
      </mesh>
      {[-4.1, -1.37, 1.37, 4.1].map((x) => (
        <mesh key={x} position={[x, 0.48, 5.05]} castShadow>
          <boxGeometry args={[0.18, 0.95, 0.18]} />
          <meshStandardMaterial color="#161e22" metalness={0.62} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}
