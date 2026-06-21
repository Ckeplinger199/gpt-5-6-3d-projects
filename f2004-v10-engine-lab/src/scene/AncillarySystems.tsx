import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { Beam } from './MechanicalPrimitives'
import { useCarbonTexture } from './materials'

interface AncillarySystemsProps {
  explodeRef: MutableRefObject<number>
}

export function AncillarySystems({ explodeRef }: AncillarySystemsProps) {
  return (
    <group>
      <FluidSystems />
      <PumpModule />
      <SensorHarness />
      <GearboxSilhouette explodeRef={explodeRef} />
      <RearSubframe />
      <DynoStand />
    </group>
  )
}

function FluidSystems() {
  const oilCurves = useMemo(
    () => [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.72, 0.62, -2.25),
        new THREE.Vector3(-0.88, 1.02, -1.3),
        new THREE.Vector3(-0.9, 1.12, 0),
        new THREE.Vector3(-0.88, 1.0, 1.4),
        new THREE.Vector3(-0.68, 0.58, 2.25),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.72, 0.62, -2.25),
        new THREE.Vector3(0.88, 1.02, -1.3),
        new THREE.Vector3(0.9, 1.12, 0),
        new THREE.Vector3(0.88, 1.0, 1.4),
        new THREE.Vector3(0.68, 0.58, 2.25),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.52, -2.4),
        new THREE.Vector3(-0.18, -0.62, -0.9),
        new THREE.Vector3(0.18, -0.62, 0.9),
        new THREE.Vector3(0, -0.5, 2.48),
      ]),
    ],
    [],
  )

  const coolantCurves = useMemo(
    () => [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.22, 1.18, -2.28),
        new THREE.Vector3(-1.48, 1.42, -1.0),
        new THREE.Vector3(-1.48, 1.46, 1.05),
        new THREE.Vector3(-1.2, 1.18, 2.3),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.22, 1.18, -2.28),
        new THREE.Vector3(1.48, 1.42, -1.0),
        new THREE.Vector3(1.48, 1.46, 1.05),
        new THREE.Vector3(1.2, 1.18, 2.3),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, 1.18, -2.3),
        new THREE.Vector3(-0.62, 0.48, -2.62),
        new THREE.Vector3(0.62, 0.48, -2.62),
        new THREE.Vector3(1.2, 1.18, -2.3),
      ]),
    ],
    [],
  )

  return (
    <group>
      {oilCurves.map((curve, index) => (
        <FluidLine key={`oil-${index}`} curve={curve} type="oil" index={index} />
      ))}
      {coolantCurves.map((curve, index) => (
        <FluidLine key={`coolant-${index}`} curve={curve} type="coolant" index={index} />
      ))}
      <Html position={[-1.28, 1.02, -1.7]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <FluidLabel type="oil" />
      </Html>
      <Html position={[1.55, 1.55, -1.45]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <FluidLabel type="coolant" />
      </Html>
    </group>
  )
}

function FluidLine({ curve, type, index }: { curve: THREE.CatmullRomCurve3; type: 'oil' | 'coolant'; index: number }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 40, type === 'oil' ? 0.036 : 0.045, 7, false), [curve, type])
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const positions = useMemo(() => new Float32Array(9 * 3), [])

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const overlay = type === 'oil' ? state.overlays.oilPressure : state.overlays.coolantTemperature
    if (materialRef.current) {
      materialRef.current.opacity = overlay ? 0.88 : 0.16
      materialRef.current.emissiveIntensity = overlay ? 1.8 : 0.08
    }
    if (pointsRef.current) pointsRef.current.visible = overlay && (state.running || state.starterActive)
    const flow = type === 'oil' ? Math.max(0.08, state.oilPressure / 8) : Math.max(0.08, state.rpm / 19000)
    for (let i = 0; i < 9; i += 1) {
      const t = (state.nowMs * 0.00012 * flow + i / 9 + index * 0.13) % 1
      const point = curve.getPointAt(t)
      positions[i * 3] = point.x
      positions[i * 3 + 1] = point.y
      positions[i * 3 + 2] = point.z
    }
    const attribute = pointsRef.current?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined
    if (attribute) attribute.needsUpdate = true
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          ref={materialRef}
          color={type === 'oil' ? '#d4a72c' : '#56d9ff'}
          emissive={type === 'oil' ? '#9f6800' : '#007ea5'}
          emissiveIntensity={0.08}
          metalness={0.35}
          roughness={0.28}
          transparent
          opacity={0.16}
          depthWrite={false}
        />
      </mesh>
      <points ref={pointsRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={type === 'oil' ? '#ffd969' : '#8eeaff'}
          size={0.065}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  )
}

function PumpModule() {
  const oilRotor = useRef<THREE.Group>(null)
  const waterRotor = useRef<THREE.Group>(null)
  const oilIndicator = useRef<THREE.MeshStandardMaterial>(null)
  const waterIndicator = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const rotation = state.crankAngle * 1.65
    if (oilRotor.current) oilRotor.current.rotation.z = rotation
    if (waterRotor.current) waterRotor.current.rotation.z = -rotation * 0.92
    if (oilIndicator.current) {
      oilIndicator.current.color.set(state.oilPressure > 2 ? '#69ff98' : state.rpm > 1000 ? '#ff4b42' : '#575f63')
      oilIndicator.current.emissiveIntensity = state.oilPressure > 2 ? 2.4 : state.rpm > 1000 ? 3.6 : 0.1
    }
    if (waterIndicator.current) {
      const healthy = !state.faults.coolantLeak && state.coolantTemperature < 112
      waterIndicator.current.color.set(healthy ? '#6de6ff' : '#ff704f')
      waterIndicator.current.emissiveIntensity = state.running ? 2.2 : 0.1
    }
  })

  return (
    <group position={[0, 0.18, -2.72]}>
      <PumpHousing x={-0.55} label="OIL" rotorRef={oilRotor} indicatorRef={oilIndicator} />
      <PumpHousing x={0.55} label="H₂O" rotorRef={waterRotor} indicatorRef={waterIndicator} />
      <Html position={[0, -0.72, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <PumpLabel />
      </Html>
    </group>
  )
}

function PumpHousing({
  x,
  label,
  rotorRef,
  indicatorRef,
}: {
  x: number
  label: string
  rotorRef: React.RefObject<THREE.Group>
  indicatorRef: React.RefObject<THREE.MeshStandardMaterial>
}) {
  return (
    <group position={[x, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.2, 24]} />
        <meshStandardMaterial color="#aeb3b6" metalness={0.9} roughness={0.27} />
      </mesh>
      <group ref={rotorRef} position={[0, 0, -0.12]}>
        {Array.from({ length: 6 }, (_, index) => {
          const angle = (index / 6) * Math.PI * 2
          return (
            <mesh key={index} position={[Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0]} rotation={[0, 0, angle]}>
              <boxGeometry args={[0.18, 0.055, 0.05]} />
              <meshStandardMaterial color="#566169" metalness={0.88} roughness={0.25} />
            </mesh>
          )
        })}
      </group>
      <mesh position={[0.25, 0.25, -0.15]}>
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshStandardMaterial ref={indicatorRef} color="#596064" emissive="#31d46d" emissiveIntensity={0.1} toneMapped={false} />
      </mesh>
      <Html position={[0, -0.52, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div className="scene-label micro-label">{label} PUMP</div>
      </Html>
    </group>
  )
}

function SensorHarness() {
  const harnessCurves = useMemo(
    () => [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.7, 1.78, -2.2),
        new THREE.Vector3(-2.0, 2.1, -0.8),
        new THREE.Vector3(-1.92, 2.0, 1.2),
        new THREE.Vector3(-1.45, 1.45, 2.45),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.7, 1.78, -2.2),
        new THREE.Vector3(2.0, 2.1, -0.8),
        new THREE.Vector3(1.92, 2.0, 1.2),
        new THREE.Vector3(1.45, 1.45, 2.45),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, 1.45, 2.4),
        new THREE.Vector3(-0.7, 1.0, 2.65),
        new THREE.Vector3(0.7, 1.0, 2.65),
        new THREE.Vector3(1.5, 1.45, 2.4),
      ]),
    ],
    [],
  )

  return (
    <group>
      {harnessCurves.map((curve, index) => (
        <HarnessTube key={index} curve={curve} />
      ))}
      <RoundedBox args={[0.75, 0.42, 0.95]} radius={0.08} smoothness={3} position={[-2.0, 1.95, 2.14]} castShadow>
        <meshStandardMaterial color="#171d22" metalness={0.42} roughness={0.36} />
      </RoundedBox>
      {Array.from({ length: 4 }, (_, index) => (
        <mesh key={index} position={[-2.38 + index * 0.16, 1.88, 1.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.12, 9]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#e6c44a' : '#c14545'} metalness={0.45} roughness={0.38} />
        </mesh>
      ))}
      <Html position={[-2.0, 2.34, 2.15]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <ECULabel />
      </Html>
    </group>
  )
}

function HarnessTube({ curve }: { curve: THREE.CatmullRomCurve3 }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 32, 0.038, 7, false), [curve])
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = state.faults.sensorFailure ? 1.6 + Math.sin(state.nowMs * 0.02) : 0
      materialRef.current.emissive.set(state.faults.sensorFailure ? '#ff2500' : '#000000')
    }
  })

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial ref={materialRef} color="#1f252a" metalness={0.28} roughness={0.56} />
    </mesh>
  )
}

function GearboxSilhouette({ explodeRef }: { explodeRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null)
  const carbon = useCarbonTexture()

  useFrame(() => {
    if (!groupRef.current) return
    const target = explodeRef.current * 1.8
    groupRef.current.position.z += (target - groupRef.current.position.z) * 0.12
  })

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0.08, 3.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.82, 1.28, 24]} />
        <meshStandardMaterial color="#485158" metalness={0.78} roughness={0.32} transparent opacity={0.78} />
      </mesh>
      <RoundedBox args={[2.18, 1.48, 1.65]} radius={0.24} smoothness={4} position={[0, 0.18, 4.55]} castShadow receiveShadow>
        <meshStandardMaterial map={carbon} color="#11161a" metalness={0.36} roughness={0.3} transparent opacity={0.68} />
      </RoundedBox>
      <mesh position={[0, 0.16, 3.58]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.86, 20]} />
        <meshStandardMaterial color="#92999e" metalness={0.94} roughness={0.2} />
      </mesh>
      <Html position={[0, 1.1, 4.55]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <GearboxLabel />
      </Html>
    </group>
  )
}

function RearSubframe() {
  return (
    <group>
      <Beam start={[-2.8, -0.25, -1.9]} end={[-2.2, 1.8, 3.8]} radius={0.075} color="#292f34" metalness={0.55} />
      <Beam start={[2.8, -0.25, -1.9]} end={[2.2, 1.8, 3.8]} radius={0.075} color="#292f34" metalness={0.55} />
      <Beam start={[-2.8, -0.25, -1.9]} end={[-1.25, -0.42, 3.9]} radius={0.09} color="#343b40" metalness={0.62} />
      <Beam start={[2.8, -0.25, -1.9]} end={[1.25, -0.42, 3.9]} radius={0.09} color="#343b40" metalness={0.62} />
      <Beam start={[-2.2, 1.8, 3.8]} end={[2.2, 1.8, 3.8]} radius={0.08} color="#252b30" metalness={0.58} />
      <Beam start={[-2.8, -0.25, -1.9]} end={[2.8, -0.25, -1.9]} radius={0.08} color="#353c42" metalness={0.62} />
      {[-1, 1].map((sign) => (
        <group key={sign} position={[sign * 1.75, 0.15, -1.25]}>
          <mesh castShadow>
            <boxGeometry args={[0.55, 0.22, 0.35]} />
            <meshStandardMaterial color="#686f75" metalness={0.88} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, -0.23]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.38, 14]} />
            <meshStandardMaterial color="#bdc0c2" metalness={0.94} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function DynoStand() {
  return (
    <group position={[0, -1.15, 0]}>
      <Beam start={[-2.1, 0, -2.9]} end={[-2.1, 0, 3.4]} radius={0.11} color="#363e44" />
      <Beam start={[2.1, 0, -2.9]} end={[2.1, 0, 3.4]} radius={0.11} color="#363e44" />
      <Beam start={[-2.1, 0, -2.9]} end={[2.1, 0, -2.9]} radius={0.11} color="#363e44" />
      <Beam start={[-2.1, 0, 3.4]} end={[2.1, 0, 3.4]} radius={0.11} color="#363e44" />
      {[-1.35, 1.35].map((x) => (
        <group key={x}>
          <Beam start={[x, 0, -1.25]} end={[x * 0.72, 0.98, -0.75]} radius={0.08} color="#5c666e" />
          <Beam start={[x, 0, 1.75]} end={[x * 0.68, 0.88, 1.3]} radius={0.08} color="#5c666e" />
        </group>
      ))}
    </group>
  )
}

function FluidLabel({ type }: { type: 'oil' | 'coolant' }) {
  const state = useEngineSnapshot()
  const overlay = type === 'oil' ? state.overlays.oilPressure : state.overlays.coolantTemperature
  if (!state.overlays.componentLabels && !overlay) return null
  return (
    <div className={`scene-label ${type === 'oil' ? 'label-oil' : 'label-coolant'}`}>
      {type === 'oil' ? `DRY-SUMP GALLERY · ${state.oilPressure.toFixed(1)} BAR` : `COOLANT JACKET · ${state.coolantTemperature.toFixed(0)}°C`}
    </div>
  )
}

function PumpLabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">FRONT ACCESSORY DRIVE</div>
}

function ECULabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className={`scene-label ${state.faults.sensorFailure ? 'label-critical' : ''}`}>MAGNETI-STYLE ECU / SENSOR LOOM</div>
}

function GearboxLabel() {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">7-SPEED COUPLING SILHOUETTE</div>
}
