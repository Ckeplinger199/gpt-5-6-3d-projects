import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { clamp, PIT_DURATIONS, PIT_Z, smoothstep } from '../../utils'

interface CrewMemberProps {
  index: number
  standby: [number, number, number]
  working: [number, number, number]
  accent?: string
  facing?: number
}

function CrewMember({ index, standby, working, accent = '#44d7ee', facing = 0 }: CrewMemberProps) {
  const groupRef = useRef<THREE.Group>(null)
  const armLeft = useRef<THREE.Group>(null)
  const armRight = useRef<THREE.Group>(null)
  const target = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const active = state.cars.find((car) => car.id === state.activePitCarId)
    let deploy = 0
    let action = 0
    if (active) {
      if (active.pitPhase === 'ENTRY') deploy = smoothstep(clamp(active.pitPhaseElapsed / PIT_DURATIONS.ENTRY * 1.4, 0, 1)) * 0.45
      if (active.pitPhase === 'BOX') deploy = 0.55 + smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.BOX) * 0.45
      if (active.pitPhase === 'SERVICE') {
        deploy = 1
        action = Math.sin(active.pitPhaseElapsed * (5.4 + index * 0.13))
      }
      if (active.pitPhase === 'RELEASE') deploy = 1 - smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.RELEASE) * 0.72
      if (active.pitPhase === 'EXIT') deploy = 0.28 * (1 - smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.EXIT))
    }
    target.set(
      THREE.MathUtils.lerp(standby[0], working[0], deploy),
      THREE.MathUtils.lerp(standby[1], working[1], deploy),
      THREE.MathUtils.lerp(standby[2], working[2], deploy)
    )
    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, target.x, 8, delta)
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, target.y, 8, delta)
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, target.z, 8, delta)
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, facing, 7, delta)
    }
    if (armLeft.current) armLeft.current.rotation.z = -0.26 + action * 0.22
    if (armRight.current) armRight.current.rotation.z = 0.26 - action * 0.22
  })

  return (
    <group ref={groupRef} position={standby}>
      <mesh position={[0, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.31, 0.92, 12]} />
        <meshStandardMaterial color="#10191d" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 10]} />
        <meshStandardMaterial color="#172126" metalness={0.34} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.52, 0.17]}>
        <boxGeometry args={[0.34, 0.11, 0.12]} />
        <meshBasicMaterial color={accent} transparent opacity={0.82} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.03, 0.29]}>
        <planeGeometry args={[0.32, 0.16]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <group ref={armLeft} position={[-0.27, 1.12, 0]} rotation={[0, 0, -0.26]}>
        <mesh position={[0, -0.3, 0]}>
          <capsuleGeometry args={[0.07, 0.48, 5, 8]} />
          <meshStandardMaterial color="#111b1f" />
        </mesh>
      </group>
      <group ref={armRight} position={[0.27, 1.12, 0]} rotation={[0, 0, 0.26]}>
        <mesh position={[0, -0.3, 0]}>
          <capsuleGeometry args={[0.07, 0.48, 5, 8]} />
          <meshStandardMaterial color="#111b1f" />
        </mesh>
      </group>
      <mesh position={[-0.14, 0.37, 0]}>
        <capsuleGeometry args={[0.09, 0.52, 5, 8]} />
        <meshStandardMaterial color="#0d1518" />
      </mesh>
      <mesh position={[0.14, 0.37, 0]}>
        <capsuleGeometry args={[0.09, 0.52, 5, 8]} />
        <meshStandardMaterial color="#0d1518" />
      </mesh>
    </group>
  )
}

function PitTire({ index, rack, wheel }: { index: number, rack: [number, number, number], wheel: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null)
  const oldRef = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const active = state.cars.find((car) => car.id === state.activePitCarId)
    let moveIn = 0
    let moveOut = 0
    if (active?.pitPhase === 'BOX') moveIn = smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.BOX) * 0.38
    if (active?.pitPhase === 'SERVICE') {
      const normalized = active.pitPhaseElapsed / PIT_DURATIONS.SERVICE
      moveIn = smoothstep(clamp(normalized / 0.32, 0, 1))
      moveOut = smoothstep(clamp((normalized - 0.45) / 0.34, 0, 1))
    }
    if (active?.pitPhase === 'RELEASE') {
      moveIn = 1 - smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.RELEASE)
      moveOut = 1
    }
    const newTireTarget = new THREE.Vector3(
      THREE.MathUtils.lerp(rack[0], wheel[0], moveIn),
      THREE.MathUtils.lerp(rack[1], wheel[1], moveIn) + Math.sin(moveIn * Math.PI) * 0.45,
      THREE.MathUtils.lerp(rack[2], wheel[2], moveIn)
    )
    const oldTarget = new THREE.Vector3(
      THREE.MathUtils.lerp(wheel[0], rack[0] + (index % 2 ? 0.42 : -0.42), moveOut),
      THREE.MathUtils.lerp(wheel[1], rack[1], moveOut) + Math.sin(moveOut * Math.PI) * 0.34,
      THREE.MathUtils.lerp(wheel[2], rack[2] + 0.35, moveOut)
    )
    if (groupRef.current) {
      groupRef.current.position.lerp(newTireTarget, 1 - Math.exp(-delta * 12))
      groupRef.current.rotation.z -= delta * moveIn * 6
      groupRef.current.visible = Boolean(active && active.pitPhase !== 'EXIT')
    }
    if (oldRef.current) {
      oldRef.current.position.lerp(oldTarget, 1 - Math.exp(-delta * 12))
      oldRef.current.rotation.z += delta * moveOut * 5
      oldRef.current.visible = Boolean(active && active.pitPhase === 'SERVICE' && moveOut > 0.02)
    }
  })

  const tire = (ref: React.RefObject<THREE.Group | null>, position: [number, number, number], opacity = 1) => (
    <group ref={ref} position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.35, 0.13, 12, 26]} />
        <meshStandardMaterial color="#06090a" roughness={0.9} transparent opacity={opacity} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.17, 0.17, 0.12, 18]} />
        <meshStandardMaterial color="#aeb9bd" metalness={0.82} roughness={0.24} />
      </mesh>
    </group>
  )

  return (
    <>
      {tire(groupRef, rack)}
      {tire(oldRef, wheel)}
    </>
  )
}

function PitJack({ front }: { front: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const active = state.cars.find((car) => car.id === state.activePitCarId)
    let deploy = 0
    if (active?.pitPhase === 'BOX') deploy = smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.BOX)
    if (active?.pitPhase === 'SERVICE') deploy = 1
    if (active?.pitPhase === 'RELEASE') deploy = 1 - smoothstep(active.pitPhaseElapsed / PIT_DURATIONS.RELEASE)
    if (groupRef.current) {
      groupRef.current.rotation.z = THREE.MathUtils.damp(groupRef.current.rotation.z, deploy * (front ? -0.18 : 0.18), 8, delta)
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, deploy * 0.12, 8, delta)
    }
  })
  const x = front ? 2.4 : -2.4
  return (
    <group ref={groupRef} position={[x, 0.18, PIT_Z]}>
      <mesh>
        <boxGeometry args={[0.72, 0.16, 0.62]} />
        <meshStandardMaterial color="#edb12c" metalness={0.56} roughness={0.42} />
      </mesh>
      <mesh position={[front ? 0.92 : -0.92, 0.5, 0]} rotation={[0, 0, front ? -0.72 : 0.72]}>
        <boxGeometry args={[1.68, 0.08, 0.08]} />
        <meshStandardMaterial color="#d5dfe1" metalness={0.72} roughness={0.3} />
      </mesh>
    </group>
  )
}

function ReleaseSignal() {
  const discMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const groupRef = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const active = state.cars.find((car) => car.id === state.activePitCarId)
    const releasing = active?.pitPhase === 'RELEASE' || active?.pitPhase === 'EXIT'
    if (discMaterial.current) discMaterial.current.color.set(releasing ? '#45f0a7' : '#ff4058')
    if (groupRef.current) {
      const target = releasing ? 2.8 : active ? 2.05 : 1.55
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, target, 7, delta)
    }
  })
  return (
    <group ref={groupRef} position={[3.2, 1.55, PIT_Z + 1.45]}>
      <mesh position={[0, -0.86, 0]}>
        <boxGeometry args={[0.07, 1.72, 0.07]} />
        <meshStandardMaterial color="#c8d1d3" metalness={0.72} />
      </mesh>
      <mesh rotation={[0, 0, 0]}>
        <circleGeometry args={[0.34, 24]} />
        <meshBasicMaterial ref={discMaterial} color="#ff4058" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.04]}>
        <circleGeometry args={[0.4, 24]} />
        <meshStandardMaterial color="#0c1114" />
      </mesh>
    </group>
  )
}

function FuelRig() {
  const nozzle = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const active = state.cars.find((car) => car.id === state.activePitCarId)
    const deploy = active?.pitPhase === 'SERVICE' ? smoothstep(clamp(active.pitPhaseElapsed / 1.1, 0, 1)) : 0
    if (nozzle.current) {
      nozzle.current.position.x = THREE.MathUtils.damp(nozzle.current.position.x, THREE.MathUtils.lerp(-4.0, -1.7, deploy), 8, delta)
      nozzle.current.position.z = THREE.MathUtils.damp(nozzle.current.position.z, THREE.MathUtils.lerp(PIT_Z + 2.1, PIT_Z + 0.7, deploy), 8, delta)
      nozzle.current.rotation.z = THREE.MathUtils.damp(nozzle.current.rotation.z, -0.5 * deploy, 8, delta)
    }
  })
  return (
    <>
      <group position={[-4.4, 0, PIT_Z + 1.8]}>
        <mesh position={[0, 1.42, 0]}>
          <cylinderGeometry args={[0.46, 0.54, 2.84, 16]} />
          <meshStandardMaterial color="#20292d" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[0, 2.55, 0]}>
          <boxGeometry args={[0.78, 0.42, 0.72]} />
          <meshStandardMaterial color="#354147" metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.28, 0.5]}>
          <planeGeometry args={[0.42, 0.68]} />
          <meshBasicMaterial color="#17404a" toneMapped={false} />
        </mesh>
      </group>
      <group ref={nozzle} position={[-4.0, 1.05, PIT_Z + 2.1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.14, 0.64, 12]} />
          <meshStandardMaterial color="#d1dadd" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[-0.28, -0.22, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.08, 0.52, 0.08]} />
          <meshStandardMaterial color="#161e22" />
        </mesh>
      </group>
    </>
  )
}

export function PitCrew() {
  const members: CrewMemberProps[] = [
    { index: 0, standby: [-3.5, 0, -4.2], working: [1.45, 0, PIT_Z + 1.45], facing: -0.9, accent: '#51def3' },
    { index: 1, standby: [-2.8, 0, -4.2], working: [1.45, 0, PIT_Z - 1.45], facing: 0.9, accent: '#51def3' },
    { index: 2, standby: [-2.1, 0, -4.2], working: [-1.45, 0, PIT_Z + 1.45], facing: -0.9, accent: '#f1c541' },
    { index: 3, standby: [-1.4, 0, -4.2], working: [-1.45, 0, PIT_Z - 1.45], facing: 0.9, accent: '#f1c541' },
    { index: 4, standby: [1.4, 0, -4.15], working: [2.65, 0, PIT_Z + 0.1], facing: -1.55, accent: '#ff4f6d' },
    { index: 5, standby: [2.15, 0, -4.15], working: [-2.65, 0, PIT_Z + 0.15], facing: 1.55, accent: '#ff4f6d' },
    { index: 6, standby: [2.9, 0, -4.15], working: [-1.85, 0, PIT_Z + 1.85], facing: -1.0, accent: '#74e8af' }
  ]
  const wheelPositions: [number, number, number][] = [
    [1.42, 0.38, PIT_Z + 0.96],
    [1.42, 0.38, PIT_Z - 0.96],
    [-1.44, 0.38, PIT_Z + 0.96],
    [-1.44, 0.38, PIT_Z - 0.96]
  ]
  const racks: [number, number, number][] = [
    [4.15, 0.42, -4.9], [4.75, 0.42, -4.9], [-4.05, 0.42, -4.85], [-4.65, 0.42, -4.85]
  ]

  return (
    <group>
      {members.map((member) => <CrewMember key={member.index} {...member} />)}
      {wheelPositions.map((wheel, index) => <PitTire key={index} index={index} wheel={wheel} rack={racks[index]} />)}
      <PitJack front />
      <PitJack front={false} />
      <FuelRig />
      <ReleaseSignal />
    </group>
  )
}
