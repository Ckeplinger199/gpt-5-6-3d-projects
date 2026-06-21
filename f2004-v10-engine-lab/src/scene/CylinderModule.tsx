import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { pulseWindow } from '../utils/math'
import {
  bankAxis,
  bankPerpendicular,
  crankPinPosition,
  cylinderBankSign,
  cylinderLabel,
  cylinderZ,
  firingOffsetDeg,
  orientAlongVector,
  pistonPinPosition,
  setObjectBetween,
} from './layout'

interface CylinderModuleProps {
  cylinder: number
}

interface ValveDefinition {
  type: 'intake' | 'exhaust'
  lateral: number
  longitudinal: number
}

const VALVES: ValveDefinition[] = [
  { type: 'intake', lateral: -0.13, longitudinal: -0.15 },
  { type: 'intake', lateral: 0.13, longitudinal: 0.15 },
  { type: 'exhaust', lateral: -0.13, longitudinal: 0.15 },
  { type: 'exhaust', lateral: 0.13, longitudinal: -0.15 },
]

export function CylinderModule({ cylinder }: CylinderModuleProps) {
  const sign = cylinderBankSign(cylinder)
  const z = cylinderZ(cylinder)
  const axis = useMemo(() => bankAxis(sign), [sign])
  const perpendicular = useMemo(() => bankPerpendicular(sign), [sign])
  const orientation = useMemo(() => {
    const object = new THREE.Object3D()
    orientAlongVector(object, axis)
    return object.quaternion.clone()
  }, [axis])
  const pistonRef = useRef<THREE.Group>(null)
  const rodRef = useRef<THREE.Mesh>(null)
  const sleeveMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null)
  const thermalMaterialRef = useRef<THREE.MeshBasicMaterial>(null)
  const sparkRef = useRef<THREE.Mesh>(null)
  const sparkMaterialRef = useRef<THREE.MeshStandardMaterial>(null)
  const combustionRef = useRef<THREE.Mesh>(null)
  const combustionMaterialRef = useRef<THREE.MeshStandardMaterial>(null)
  const selectedRingRef = useRef<THREE.Mesh>(null)
  const valveRefs = useRef<Array<THREE.Group | null>>([])
  const springRefs = useRef<Array<THREE.Group | null>>([])
  const valveBasePositions = useMemo(
    () =>
      VALVES.map((valve) =>
        axis
          .clone()
          .multiplyScalar(1.76)
          .add(perpendicular.clone().multiplyScalar(valve.lateral))
          .add(new THREE.Vector3(0, 0, z + valve.longitudinal)),
      ),
    [axis, perpendicular, z],
  )

  const sleevePosition = useMemo(() => axis.clone().multiplyScalar(1.31).setZ(z), [axis, z])
  const chamberPosition = useMemo(() => axis.clone().multiplyScalar(1.67).setZ(z), [axis, z])
  const labelPosition = useMemo(() => axis.clone().multiplyScalar(2.45).setZ(z), [axis, z])
  const selectedRingPosition = useMemo(() => axis.clone().multiplyScalar(1.95).setZ(z), [axis, z])

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const pistonPin = pistonPinPosition(cylinder, state.crankAngle)
    const crankPin = crankPinPosition(cylinder, state.crankAngle)

    if (pistonRef.current) pistonRef.current.position.copy(pistonPin)
    if (rodRef.current) setObjectBetween(rodRef.current, crankPin, pistonPin)

    const localCycle = ((state.cycleAngle - firingOffsetDeg(cylinder)) % 720 + 720) % 720
    const intakeLift = pulseWindow(localCycle, 475, 138, 720) * 0.115
    const exhaustLift = pulseWindow(localCycle, 255, 122, 720) * 0.11
    const valveFloat = (state.faults.valveFloat || state.rpm > 18700) && state.running
    const floatJitter = valveFloat ? Math.sin(state.nowMs * 0.095 + cylinder) * 0.018 : 0

    VALVES.forEach((valve, index) => {
      const lift = (valve.type === 'intake' ? intakeLift : exhaustLift) + floatJitter
      const valveGroup = valveRefs.current[index]
      if (valveGroup) {
        valveGroup.position.copy(valveBasePositions[index]).add(axis.clone().multiplyScalar(-lift))
      }
      const spring = springRefs.current[index]
      if (spring) spring.scale.y = Math.max(0.68, 1 - lift * 2.2)
    })

    const firingPulse = pulseWindow(state.cycleAngle, firingOffsetDeg(cylinder), 18, 720)
    const isMisfire = state.faults.misfireCylinder === cylinder
    const sparkStrength = firingPulse * (isMisfire ? 0.05 : 1)
    if (sparkRef.current) {
      const size = 0.018 + sparkStrength * 0.19
      sparkRef.current.scale.setScalar(size)
      sparkRef.current.visible = state.overlays.sparkTiming || sparkStrength > 0.25
    }
    if (sparkMaterialRef.current) {
      sparkMaterialRef.current.emissiveIntensity = 3 + sparkStrength * 16
      sparkMaterialRef.current.opacity = 0.2 + sparkStrength * 0.8
      sparkMaterialRef.current.color.set(isMisfire ? '#78405a' : '#d8f7ff')
    }
    if (combustionRef.current) {
      const size = 0.08 + sparkStrength * 0.32
      combustionRef.current.scale.set(size * 1.35, size, size * 1.35)
      combustionRef.current.visible = sparkStrength > 0.03
    }
    if (combustionMaterialRef.current) {
      combustionMaterialRef.current.emissiveIntensity = 2 + sparkStrength * 8
      combustionMaterialRef.current.color.set(isMisfire ? '#4a2432' : '#ffb23f')
      combustionMaterialRef.current.emissive.set(isMisfire ? '#5a2030' : '#ff3b00')
    }

    const selected = state.selectedCylinder === cylinder
    if (selectedRingRef.current) selectedRingRef.current.visible = selected
    if (sleeveMaterialRef.current) {
      sleeveMaterialRef.current.opacity = selected ? 0.27 : 0.13
      sleeveMaterialRef.current.color.set(selected ? '#d7fbff' : '#8fa6ad')
      sleeveMaterialRef.current.emissive.set(selected ? '#0b6170' : '#001016')
      sleeveMaterialRef.current.emissiveIntensity = selected ? 0.72 : 0.12
    }
    if (thermalMaterialRef.current) {
      const heat = Math.max(0, (state.exhaustGasTemperature - 520) / 600)
      thermalMaterialRef.current.opacity = state.overlays.thermalStress ? 0.08 + heat * 0.25 : 0
      thermalMaterialRef.current.color.setHSL(0.08 - heat * 0.08, 1, 0.5)
    }
  })

  return (
    <group
      onClick={(event) => {
        event.stopPropagation()
        engineSimulation.setSelectedCylinder(cylinder)
      }}
    >
      <mesh position={sleevePosition} quaternion={orientation}>
        <cylinderGeometry args={[0.38, 0.39, 1.78, 22, 1, true]} />
        <meshPhysicalMaterial
          ref={sleeveMaterialRef}
          color="#8fa6ad"
          metalness={0.12}
          roughness={0.16}
          transparent
          opacity={0.13}
          clearcoat={0.42}
          clearcoatRoughness={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={sleevePosition} quaternion={orientation}>
        <cylinderGeometry args={[0.405, 0.405, 1.82, 10, 1, true]} />
        <meshBasicMaterial ref={thermalMaterialRef} transparent opacity={0} wireframe depthWrite={false} />
      </mesh>

      <group ref={pistonRef} quaternion={orientation}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.315, 0.3, 24]} />
          <meshStandardMaterial color="#b8bcc0" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.155, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.31, 0.035, 24]} />
          <meshStandardMaterial color="#d4d7da" metalness={0.94} roughness={0.18} />
        </mesh>
        {[0.1, 0.035, -0.03].map((ring) => (
          <mesh key={ring} position={[0, ring, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.302, 0.012, 7, 28]} />
            <meshStandardMaterial color="#31363b" metalness={0.95} roughness={0.28} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.65, 14]} />
          <meshStandardMaterial color="#737b82" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      <mesh ref={rodRef} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.105, 1, 12]} />
        <meshStandardMaterial color="#82898f" metalness={0.93} roughness={0.22} />
      </mesh>

      <mesh position={chamberPosition} quaternion={orientation} castShadow>
        <cylinderGeometry args={[0.37, 0.34, 0.18, 24]} />
        <meshStandardMaterial color="#5d6267" metalness={0.88} roughness={0.29} />
      </mesh>

      <mesh ref={combustionRef} position={chamberPosition} visible={false}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial
          ref={combustionMaterialRef}
          color="#ffad3b"
          emissive="#ff3b00"
          emissiveIntensity={5}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={sparkRef} position={axis.clone().multiplyScalar(1.72).setZ(z)}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial
          ref={sparkMaterialRef}
          color="#e9fbff"
          emissive="#9eeaff"
          emissiveIntensity={8}
          transparent
          opacity={0.7}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {VALVES.map((valve, index) => (
        <group
          key={`${valve.type}-${index}`}
          ref={(element) => {
            valveRefs.current[index] = element
          }}
          position={valveBasePositions[index]}
          quaternion={orientation}
        >
          <mesh position={[0, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.42, 9]} />
            <meshStandardMaterial color="#b6bbc0" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.055, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.075, 0.035, 16]} />
            <meshStandardMaterial
              color={valve.type === 'intake' ? '#8eb6c6' : '#b98771'}
              metalness={0.9}
              roughness={0.24}
              emissive={valve.type === 'intake' ? '#092a3a' : '#3a1007'}
              emissiveIntensity={0.3}
            />
          </mesh>
          <group
            ref={(element) => {
              springRefs.current[index] = element
            }}
            position={[0, 0.38, 0]}
          >
            {Array.from({ length: 6 }, (_, springIndex) => (
              <mesh key={springIndex} position={[0, springIndex * 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.052, 0.009, 6, 14]} />
                <meshStandardMaterial color="#8a9298" metalness={0.92} roughness={0.27} />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      <mesh ref={selectedRingRef} position={selectedRingPosition} quaternion={orientation} visible={false}>
        <torusGeometry args={[0.4, 0.018, 8, 32]} />
        <meshStandardMaterial color="#7ef6ff" emissive="#26b9c6" emissiveIntensity={1.4} />
      </mesh>

      <Html
        position={labelPosition.toArray() as [number, number, number]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none' }}
      >
        <CylinderLabel cylinder={cylinder} />
      </Html>
    </group>
  )
}

function CylinderLabel({ cylinder }: { cylinder: number }) {
  const state = useEngineSnapshot()
  if (!state.overlays.firingOrder && !state.overlays.componentLabels) return null
  const selected = state.selectedCylinder === cylinder
  const firing = state.currentFiringCylinder === cylinder
  return (
    <div className={`scene-label cylinder-label ${selected ? 'is-selected' : ''} ${firing ? 'is-firing' : ''}`}>
      {cylinderLabel(cylinder)}
    </div>
  )
}
