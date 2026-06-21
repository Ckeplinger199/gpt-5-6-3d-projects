import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { engineSimulation } from '../engine/simulation'
import { useEngineSnapshot } from '../engine/hooks'
import { mod } from '../utils/math'
import { bankAxis, cylinderBankSign, cylinderIndexInBank, cylinderZ, firingOffsetDeg } from './layout'

interface ExhaustAssemblyProps {
  explodeRef: MutableRefObject<number>
}

export function ExhaustAssembly({ explodeRef }: ExhaustAssemblyProps) {
  return (
    <group>
      <ExhaustBank sign={-1} explodeRef={explodeRef} />
      <ExhaustBank sign={1} explodeRef={explodeRef} />
    </group>
  )
}

function ExhaustBank({ sign, explodeRef }: { sign: -1 | 1; explodeRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null)
  const cylinders = sign < 0 ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]

  useFrame(() => {
    if (!groupRef.current) return
    const target = sign * explodeRef.current * 1.65
    groupRef.current.position.x += (target - groupRef.current.position.x) * 0.12
  })

  return (
    <group ref={groupRef}>
      {cylinders.map((cylinder) => (
        <HeaderPipe key={cylinder} cylinder={cylinder} />
      ))}
      <Collector sign={sign} />
      <Html position={[sign * 2.65, 1.2, 2.85]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <ExhaustLabel sign={sign} />
      </Html>
    </group>
  )
}

function headerCurveForCylinder(cylinder: number): THREE.CatmullRomCurve3 {
  const sign = cylinderBankSign(cylinder)
  const bankIndex = cylinderIndexInBank(cylinder)
  const axis = bankAxis(sign)
  const z = cylinderZ(cylinder)
  const start = axis.clone().multiplyScalar(1.72).add(new THREE.Vector3(sign * 0.42, -0.08, z))
  const points = [
    start,
    new THREE.Vector3(sign * (1.92 + bankIndex * 0.055), 1.02 - bankIndex * 0.06, z + sign * 0.04),
    new THREE.Vector3(sign * (2.32 + (bankIndex % 2) * 0.14), 0.47 + (bankIndex % 2) * 0.12, z + (2 - bankIndex) * 0.24),
    new THREE.Vector3(sign * 2.5, 0.29 + bankIndex * 0.035, 2.36 + (bankIndex - 2) * 0.06),
  ]
  return new THREE.CatmullRomCurve3(points)
}

function HeaderPipe({ cylinder }: { cylinder: number }) {
  const curve = useMemo(() => headerCurveForCylinder(cylinder), [cylinder])
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.09, 8, false), [curve])
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const pulseRef = useRef<THREE.Mesh>(null)
  const pulseMaterialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const heat = Math.max(0, (state.exhaustGasTemperature - 520) / 520)
    const heatView = state.selectedCamera === 'exhaust' || state.overlays.thermalStress
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = (0.05 + heat * 2.6) * (heatView ? 1.65 : 1)
      materialRef.current.color.setHSL(0.08 - heat * 0.06, 0.32 + heat * 0.58, 0.67 - heat * 0.24)
    }

    const localCycle = mod(state.cycleAngle - firingOffsetDeg(cylinder), 720)
    const pulsePhase = mod(localCycle - 145, 720)
    const active = pulsePhase < 215 && state.running && state.overlays.exhaustPulses
    const misfire = state.faults.misfireCylinder === cylinder
    if (pulseRef.current) {
      pulseRef.current.visible = active && !misfire
      if (active) {
        const t = Math.min(1, pulsePhase / 215)
        pulseRef.current.position.copy(curve.getPointAt(t))
        const size = 0.12 + state.throttle * 0.08
        pulseRef.current.scale.setScalar(size)
      }
    }
    if (pulseMaterialRef.current) {
      pulseMaterialRef.current.emissiveIntensity = 5 + state.throttle * 8
    }
  })

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          ref={materialRef}
          color="#b9b5ae"
          metalness={0.94}
          roughness={0.18}
          emissive="#ff3200"
          emissiveIntensity={0.08}
        />
      </mesh>
      <mesh ref={pulseRef} visible={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial
          ref={pulseMaterialRef}
          color="#fff2ad"
          emissive="#ff4b00"
          emissiveIntensity={8}
          transparent
          opacity={0.82}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function Collector({ sign }: { sign: -1 | 1 }) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 2.5, 0.36, 2.34),
        new THREE.Vector3(sign * 2.72, 0.4, 2.75),
        new THREE.Vector3(sign * 2.78, 0.72, 3.25),
        new THREE.Vector3(sign * 2.4, 0.92, 3.72),
      ]),
    [sign],
  )
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 36, 0.18, 10, false), [curve])
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(() => {
    const state = engineSimulation.getLiveState()
    const heat = Math.max(0, (state.exhaustGasTemperature - 500) / 560)
    if (materialRef.current) materialRef.current.emissiveIntensity = heat * (state.selectedCamera === 'exhaust' ? 3.2 : 1.9)
  })

  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial
          ref={materialRef}
          color="#aaa8a4"
          metalness={0.94}
          roughness={0.19}
          emissive="#ff2f00"
          emissiveIntensity={0}
        />
      </mesh>
      <mesh position={[sign * 2.4, 0.92, 3.72]} rotation={[0, 0, sign * 0.18]} castShadow>
        <cylinderGeometry args={[0.24, 0.19, 0.48, 20, 1, true]} />
        <meshStandardMaterial color="#8f8d89" metalness={0.96} roughness={0.17} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function ExhaustLabel({ sign }: { sign: -1 | 1 }) {
  const state = useEngineSnapshot()
  if (!state.overlays.componentLabels) return null
  return <div className="scene-label">{sign < 0 ? 'LEFT' : 'RIGHT'} 5–1 COLLECTOR · EGT {Math.round(state.exhaustGasTemperature)}°C</div>
}
