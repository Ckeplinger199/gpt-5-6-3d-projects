import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  Points,
  PointsMaterial,
  Quaternion,
  Vector3,
} from 'three'
import { useSimulation } from '../simulation/SimulationContext'
import { BeamBetween, SelectableGroup, WarningBeacon } from './Primitives'
import {
  assemblyNodes,
  cargoApproachCurve,
  DRONE_COUNT,
  droneRoutes,
  getCargoState,
  getDronePhase,
  getDronePosition,
  getDroneTask,
  tugCurve,
} from './sceneData'

const yAxis = new Vector3(0, 1, 0)
const tempPosition = new Vector3()
const tempTarget = new Vector3()
const tempQuaternion = new Quaternion()

export function ConstructionActors({ lowQuality = false }: { lowQuality?: boolean }) {
  return (
    <>
      <DroneFleet lowQuality={lowQuality} />
      <CargoTraffic lowQuality={lowQuality} />
      <TugModuleTransfer />
      <WeldingSystem lowQuality={lowQuality} />
      <InspectionBeam />
    </>
  )
}

function DroneFleet({ lowQuality }: { lowQuality: boolean }) {
  return (
    <group>
      {Array.from({ length: lowQuality ? 4 : DRONE_COUNT }, (_, index) => (
        <ConstructionDrone key={index} index={index} />
      ))}
    </group>
  )
}

function ConstructionDrone({ index }: { index: number }) {
  const root = useRef<Group>(null)
  const { state } = useSimulation()
  const disabled =
    state.modifiers.disabledDroneIndex === index &&
    state.modifiers.droneMalfunctionUntil > state.orbitalTime
  const phase = getDronePhase(index, state.orbitalTime)
  const carryingPart = phase > 0.08 && phase < 0.51
  const inspection = phase > 0.57 && phase < 0.69

  useFrame(() => {
    if (!root.current) return
    const current = getDronePosition(index, state.orbitalTime, tempPosition)
    const nextPhase = (getDronePhase(index, state.orbitalTime) + 0.008) % 1
    const next = droneRoutes[index].getPointAt(nextPhase, tempTarget)
    root.current.position.copy(current)
    root.current.lookAt(next)
    root.current.rotateZ(Math.sin(state.orbitalTime * 1.5 + index) * 0.08)
    if (disabled) {
      root.current.position.x += Math.sin(state.orbitalTime * 8.2) * 0.18
      root.current.position.y += Math.cos(state.orbitalTime * 6.8) * 0.13
      root.current.rotation.z += Math.sin(state.orbitalTime * 9) * 0.12
    }
  })

  const bodyColor = disabled ? '#6b3030' : index % 3 === 0 ? '#d18a35' : '#596a72'
  const lampColor = disabled ? '#ff3d32' : index % 2 === 0 ? '#60e5ff' : '#ffb446'

  return (
    <SelectableGroup
      ref={root}
      object={{
        id: `drone-${index}`,
        kind: 'drone',
        name: `DRONE C-${String(index + 1).padStart(2, '0')}`,
        status: disabled ? 'PROPULSION FAULT' : getDroneTask(index, state.orbitalTime),
        index,
        description: 'Autonomous construction drone with optical navigation, magnetic grapples, and modular tool pod.',
      }}
      highlightRadius={1.25}
      labelOffset={[0, 1.5, 0]}
    >
      <mesh castShadow>
        <boxGeometry args={[1.15, 0.48, 1.65]} />
        <meshStandardMaterial
          color={bodyColor}
          emissive={disabled ? '#5d0808' : '#061219'}
          emissiveIntensity={disabled ? 0.8 : 0.25}
          metalness={0.82}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.12, 0.84]}>
        <boxGeometry args={[0.52, 0.24, 0.18]} />
        <meshStandardMaterial
          color="#101c22"
          emissive={lampColor}
          emissiveIntensity={inspection ? 2.8 : 1.2}
          metalness={0.48}
          roughness={0.2}
        />
      </mesh>
      {[
        [-0.82, 0, -0.48],
        [0.82, 0, -0.48],
        [-0.82, 0, 0.48],
        [0.82, 0, 0.48],
      ].map((position, thruster) => (
        <group key={thruster} position={position as [number, number, number]}>
          <BeamBetween start={[0, 0, 0]} end={[-position[0] * 0.35, 0, -position[2] * 0.35]} radius={0.055} color="#6d787d" />
          <mesh>
            <cylinderGeometry args={[0.18, 0.22, 0.36, 12]} />
            <meshStandardMaterial color="#303a3f" metalness={0.86} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <coneGeometry args={[0.12, 0.62, 10]} />
            <meshBasicMaterial
              color={lampColor}
              transparent
              opacity={disabled ? 0.18 : 0.38}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      {carryingPart && (
        <group position={[0, -0.75, 0]}>
          <mesh>
            <boxGeometry args={[1.35, 0.62, 1.1]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? '#9d6537' : '#64777f'}
              metalness={0.65}
              roughness={0.36}
            />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <boxGeometry args={[0.9, 0.08, 0.7]} />
            <meshBasicMaterial color="#ffb642" toneMapped={false} />
          </mesh>
        </group>
      )}
      {(disabled || index % 4 === 0) && <pointLight color={lampColor} intensity={disabled ? 1.8 : 0.7} distance={2.8} decay={2} />}
    </SelectableGroup>
  )
}

function CargoTraffic({ lowQuality }: { lowQuality: boolean }) {
  return (
    <>
      <InboundCargoShip />
      {!lowQuality && <DockedServiceTender />}
      {!lowQuality && <CargoUnloadSequence />}
    </>
  )
}

function InboundCargoShip() {
  const root = useRef<Group>(null)
  const { state } = useSimulation()
  const delayed = state.modifiers.dockingDelayUntil > state.orbitalTime
  const cargo = getCargoState(state.orbitalTime, delayed)

  useFrame(() => {
    if (!root.current) return
    root.current.position.copy(cargo.position)
    if (cargo.phase === 'HOLDING') {
      root.current.lookAt(0, 0, 0)
    } else {
      const nextT = Math.min(1, cargo.curveT + 0.015)
      root.current.lookAt(cargoApproachCurve.getPointAt(nextT, tempTarget))
    }
  })

  return (
    <SelectableGroup
      ref={root}
      object={{
        id: 'cargo-kestrel-4',
        kind: 'cargo-ship',
        name: 'KESTREL-4',
        status: cargo.phase,
        description: 'Autonomous orbital freighter carrying pressure shells, avionics pallets, and cryogenic consumables.',
      }}
      highlightRadius={5.1}
      labelOffset={[0, 5.5, 0]}
    >
      <CargoShipModel warning={cargo.phase === 'HOLDING'} />
    </SelectableGroup>
  )
}

function CargoShipModel({ warning = false, compact = false }: { warning?: boolean; compact?: boolean }) {
  const scale = compact ? 0.62 : 1
  return (
    <group scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.75, 2.35, 7.4, 28, 2]} />
        <meshStandardMaterial color="#7d898d" metalness={0.85} roughness={0.27} />
      </mesh>
      <mesh position={[0, 0, 4.75]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[1.75, 2.4, 28]} />
        <meshStandardMaterial color="#a7aeac" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, -4.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.55, 2.35, 1.8, 28]} />
        <meshStandardMaterial color="#39444a" metalness={0.88} roughness={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.7, 0, -0.2]}>
          <mesh>
            <boxGeometry args={[1.55, 2.4, 5.3]} />
            <meshStandardMaterial
              color={side > 0 ? '#a85d37' : '#526f78'}
              metalness={0.62}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0, 2.7]}>
            <boxGeometry args={[1.1, 1.8, 0.08]} />
            <meshBasicMaterial color="#ffbc50" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-1.2, 0, 1.2].map((x, index) => (
        <group key={x} position={[x, 0, -5.65]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <coneGeometry args={[0.48, 1.45, 16]} />
            <meshStandardMaterial color="#4c5558" metalness={0.9} roughness={0.23} />
          </mesh>
          <mesh position={[0, -0.95, 0]}>
            <coneGeometry args={[0.25, 2.2, 12]} />
            <meshBasicMaterial color="#7ce7ff" transparent opacity={0.36} blending={AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.2, 4.2]}>
        <boxGeometry args={[1.2, 0.12, 0.72]} />
        <meshStandardMaterial color="#132734" emissive="#49c9e9" emissiveIntensity={1.1} />
      </mesh>
      <WarningBeacon position={[2.15, 1.45, -3.1]} phase={0.2} critical={warning} />
      <WarningBeacon position={[-2.15, 1.45, -3.1]} phase={1.7} critical={warning} />
    </group>
  )
}

function DockedServiceTender() {
  return (
    <SelectableGroup
      object={{
        id: 'service-tender-mako',
        kind: 'cargo-ship',
        name: 'MAKO SERVICE TENDER',
        status: 'Docked / umbilicals active',
        description: 'Permanent maintenance tender providing spares, crew transfer, and short-range rescue capability.',
      }}
      position={[-8, 9.9, -16.1]}
      rotation={[Math.PI / 2, 0, 0.35]}
      highlightRadius={3.7}
      labelOffset={[0, 4.2, 0]}
    >
      <CargoShipModel compact />
      <BeamBetween start={[0, 0, 3.2]} end={[0, 0, 5.5]} radius={0.12} color="#d47a35" />
    </SelectableGroup>
  )
}

function CargoUnloadSequence() {
  const { state } = useSimulation()
  const delayed = state.modifiers.dockingDelayUntil > state.orbitalTime
  const cargo = getCargoState(state.orbitalTime, delayed)
  if (cargo.phase !== 'DOCKED') return null

  return (
    <>
      {[0, 1, 2].map((index) => (
        <UnloadPod key={index} index={index} cargoPosition={cargo.position} orbitalTime={state.orbitalTime} />
      ))}
    </>
  )
}

function UnloadPod({
  index,
  cargoPosition,
  orbitalTime,
}: {
  index: number
  cargoPosition: Vector3
  orbitalTime: number
}) {
  const phase = ((orbitalTime * 0.08 + index * 0.31) % 1 + 1) % 1
  const start = cargoPosition.clone().add(new Vector3((index - 1) * 1.3, 0, 1.6))
  const end = new Vector3(-13 + index * 2.4, 7.7, 10.6)
  const control = start.clone().lerp(end, 0.5).add(new Vector3(0, 6, 3))
  const oneMinus = 1 - phase
  const position = start
    .clone()
    .multiplyScalar(oneMinus * oneMinus)
    .add(control.clone().multiplyScalar(2 * oneMinus * phase))
    .add(end.clone().multiplyScalar(phase * phase))

  return (
    <SelectableGroup
      object={{
        id: `unload-pod-${index}`,
        kind: 'module',
        name: `FREIGHT POD ${index + 1}`,
        status: 'Drone transfer in progress',
        index,
        description: 'Standardized autonomous freight pod being unloaded from Kestrel-4 to cargo bay alpha.',
      }}
      position={position}
      rotation={[phase * 0.4, phase * 1.2, 0]}
      highlightRadius={1.2}
    >
      <mesh>
        <boxGeometry args={[1.8, 1.1, 1.3]} />
        <meshStandardMaterial color={index % 2 === 0 ? '#a55f38' : '#536f78'} metalness={0.62} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[1.2, 0.05, 0.8]} />
        <meshBasicMaterial color="#ffbb42" toneMapped={false} />
      </mesh>
    </SelectableGroup>
  )
}

function TugModuleTransfer() {
  const root = useRef<Group>(null)
  const { state } = useSimulation()
  const phase = ((state.orbitalTime / 54) % 1 + 1) % 1

  useFrame(() => {
    if (!root.current) return
    const current = tugCurve.getPointAt(phase, tempPosition)
    const next = tugCurve.getPointAt((phase + 0.01) % 1, tempTarget)
    root.current.position.copy(current)
    root.current.lookAt(next)
    root.current.rotation.z = Math.sin(state.orbitalTime * 0.18) * 0.08
  })

  return (
    <group ref={root}>
      <SelectableGroup
        object={{
          id: 'propulsion-module-p9',
          kind: 'module',
          name: 'PROPULSION MODULE P-9',
          status: phase > 0.35 && phase < 0.62 ? 'Final alignment' : 'Tug transfer',
          description: 'Shielded fusion feed and magnetic nozzle module scheduled for installation in aft frame section.',
        }}
        highlightRadius={3.4}
        labelOffset={[0, 4.1, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 3.5, 28]} />
          <meshStandardMaterial color="#6e7c82" metalness={0.85} roughness={0.27} />
        </mesh>
        <mesh position={[0, 0, 1.8]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.22, 10, 32]} />
          <meshStandardMaterial color="#c77a35" metalness={0.67} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0, -1.8]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.22, 10, 32]} />
          <meshStandardMaterial color="#c77a35" metalness={0.67} roughness={0.34} />
        </mesh>
        {Array.from({ length: 8 }, (_, index) => {
          const angle = (index / 8) * Math.PI * 2
          return (
            <mesh key={index} position={[Math.cos(angle) * 1.7, Math.sin(angle) * 1.7, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 3.9, 8]} />
              <meshStandardMaterial color="#4b575d" metalness={0.82} roughness={0.3} />
            </mesh>
          )
        })}
      </SelectableGroup>
      <TugVehicle index={0} position={[-4.3, 0.5, -0.5]} />
      <TugVehicle index={1} position={[4.3, -0.5, 0.5]} />
      <BeamBetween start={[-3.1, 0.4, -0.4]} end={[-1.7, 0, 0]} radius={0.045} color="#d7a45d" />
      <BeamBetween start={[3.1, -0.4, 0.4]} end={[1.7, 0, 0]} radius={0.045} color="#d7a45d" />
    </group>
  )
}

function TugVehicle({ index, position }: { index: number; position: [number, number, number] }) {
  const { state } = useSimulation()
  const pulse = 0.7 + Math.max(0, Math.sin(state.orbitalTime * 4 + index * 1.4)) * 1.3
  return (
    <SelectableGroup
      object={{
        id: `tug-${index}`,
        kind: 'tug',
        name: `TUG VECTOR-${index + 2}`,
        status: 'Formation lock',
        index,
        description: 'High-authority orbital tug applying millimeter-scale translation and attitude corrections.',
      }}
      position={position}
      rotation={[0, index ? Math.PI : 0, 0]}
      highlightRadius={1.8}
    >
      <mesh>
        <boxGeometry args={[2.2, 1.25, 2.8]} />
        <meshStandardMaterial color={index === 0 ? '#d27834' : '#536f78'} metalness={0.78} roughness={0.31} />
      </mesh>
      <mesh position={[0, 0.72, 0.4]}>
        <boxGeometry args={[1.1, 0.26, 0.8]} />
        <meshStandardMaterial color="#172a35" emissive="#5bd3ee" emissiveIntensity={0.9} />
      </mesh>
      {[-0.75, 0.75].map((x) => (
        <group key={x} position={[x, 0, -1.6]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <coneGeometry args={[0.3, 0.8, 12]} />
            <meshStandardMaterial color="#3d474b" metalness={0.88} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.65, 0]}>
            <coneGeometry args={[0.18, 1.5, 10]} />
            <meshBasicMaterial color="#79e5ff" transparent opacity={0.28 * pulse} blending={AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.6, 0.6]} color="#65dfff" intensity={pulse} distance={3.5} decay={2} />
    </SelectableGroup>
  )
}

function WeldingSystem({ lowQuality }: { lowQuality: boolean }) {
  const { state } = useSimulation()
  const overloaded = state.modifiers.overloadUntil > state.orbitalTime
  if (overloaded) return null
  return (
    <>
      {assemblyNodes.slice(0, lowQuality ? 1 : 4).map((node, index) => (
        <WeldingSparks key={index} origin={node} index={index} />
      ))}
    </>
  )
}

function WeldingSparks({ origin, index }: { origin: Vector3; index: number }) {
  const pointsRef = useRef<Points<BufferGeometry, PointsMaterial>>(null)
  const flashRef = useRef<Mesh>(null)
  const { state } = useSimulation()
  const count = 52
  const particles = useMemo(() => {
    const directions: Vector3[] = []
    const seeds: number[] = []
    for (let i = 0; i < count; i += 1) {
      const theta = ((i * 2.3999 + index) % (Math.PI * 2))
      const z = -0.65 + ((i * 17) % count) / count * 1.3
      const radial = Math.sqrt(Math.max(0, 1 - z * z))
      directions.push(new Vector3(Math.cos(theta) * radial, z, Math.sin(theta) * radial).normalize())
      seeds.push(((i * 29 + index * 11) % count) / count)
    }
    return { directions, seeds }
  }, [index])
  const positions = useMemo(() => new Float32Array(count * 3), [])

  useFrame(() => {
    if (!pointsRef.current || !flashRef.current) return
    const cycle = ((state.orbitalTime * 0.72 + index * 0.21) % 1 + 1) % 1
    const active = cycle > 0.18 && cycle < 0.78
    pointsRef.current.visible = active
    flashRef.current.visible = active
    if (!active) return

    for (let i = 0; i < count; i += 1) {
      const age = ((state.orbitalTime * (1.7 + index * 0.09) + particles.seeds[i]) % 1 + 1) % 1
      const distance = age * (0.35 + (i % 9) * 0.12)
      const direction = particles.directions[i]
      positions[i * 3] = origin.x + direction.x * distance
      positions[i * 3 + 1] = origin.y + direction.y * distance
      positions[i * 3 + 2] = origin.z + direction.z * distance
    }
    const attribute = pointsRef.current.geometry.getAttribute('position') as BufferAttribute
    attribute.needsUpdate = true
    const pulse = 0.5 + Math.max(0, Math.sin(state.orbitalTime * 18 + index)) * 1.8
    pointsRef.current.material.opacity = Math.min(1, pulse)
    flashRef.current.scale.setScalar(0.7 + pulse * 0.16)
  })

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={index % 2 === 0 ? '#ff9b2f' : '#fff3bc'}
          size={0.11}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <mesh ref={flashRef} position={origin}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshBasicMaterial color="#fff1b4" transparent opacity={0.85} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      {index === 0 && <pointLight position={origin} color="#ff9b3b" intensity={4.5} distance={4.5} decay={2} />}
    </group>
  )
}

function InspectionBeam() {
  const beam = useRef<Mesh>(null)
  const { state } = useSimulation()
  const droneIndex = 3
  const phase = getDronePhase(droneIndex, state.orbitalTime)
  const active = phase > 0.54 && phase < 0.72
  const target = assemblyNodes[2]

  useFrame(() => {
    if (!beam.current) return
    beam.current.visible = active
    if (!active) return
    const start = getDronePosition(droneIndex, state.orbitalTime, tempPosition)
    const direction = target.clone().sub(start)
    const length = direction.length()
    beam.current.position.copy(start.clone().add(target).multiplyScalar(0.5))
    tempQuaternion.setFromUnitVectors(yAxis, direction.normalize())
    beam.current.quaternion.copy(tempQuaternion)
    beam.current.scale.set(1, length, 1)
  })

  return (
    <mesh ref={beam}>
      <coneGeometry args={[0.55, 1, 24, 1, true]} />
      <meshBasicMaterial
        color="#59d9f5"
        transparent
        opacity={0.11}
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}
