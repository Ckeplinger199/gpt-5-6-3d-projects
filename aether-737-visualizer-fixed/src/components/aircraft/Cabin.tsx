import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { liveryPalettes } from '../../utils/palette'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly } from './Primitives'

const rows = Array.from({ length: 23 }, (_, index) => 10.7 - index * 0.88)
const seatZ = [-1.36, -0.88, -0.4, 0.4, 0.88, 1.36]

function SeatInstances() {
  const backs = useRef<THREE.InstancedMesh>(null)
  const cushions = useRef<THREE.InstancedMesh>(null)
  const headrests = useRef<THREE.InstancedMesh>(null)
  const livery = useAircraftStore((state) => state.livery)
  const palette = liveryPalettes[livery]
  const count = rows.length * seatZ.length
  const backGeometry = useMemo(() => new THREE.BoxGeometry(0.2, 0.92, 0.43), [])
  const cushionGeometry = useMemo(() => new THREE.BoxGeometry(0.62, 0.17, 0.43), [])
  const headGeometry = useMemo(() => new THREE.BoxGeometry(0.16, 0.23, 0.39), [])

  useLayoutEffect(() => {
    const transform = new THREE.Object3D()
    let index = 0
    rows.forEach((x) => {
      seatZ.forEach((z) => {
        transform.position.set(x - 0.25, -0.44, z)
        transform.rotation.set(0, 0, -0.08)
        transform.updateMatrix()
        backs.current?.setMatrixAt(index, transform.matrix)
        transform.position.set(x, -0.86, z)
        transform.rotation.set(0, 0, 0)
        transform.updateMatrix()
        cushions.current?.setMatrixAt(index, transform.matrix)
        transform.position.set(x - 0.31, 0.02, z)
        transform.rotation.set(0, 0, -0.08)
        transform.updateMatrix()
        headrests.current?.setMatrixAt(index, transform.matrix)
        index += 1
      })
    })
    if (backs.current) backs.current.instanceMatrix.needsUpdate = true
    if (cushions.current) cushions.current.instanceMatrix.needsUpdate = true
    if (headrests.current) headrests.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <>
      <instancedMesh ref={backs} args={[backGeometry, undefined, count]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.seat} roughness={0.72} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={cushions} args={[cushionGeometry, undefined, count]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.seat} roughness={0.82} metalness={0.01} />
      </instancedMesh>
      <instancedMesh ref={headrests} args={[headGeometry, undefined, count]} castShadow>
        <meshStandardMaterial color={palette.accent} roughness={0.62} metalness={0.04} />
      </instancedMesh>
    </>
  )
}

function CabinLights() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const lightsOn = useAircraftStore((state) => state.interiorLights.cabin)
  const positions = useMemo(() => Array.from({ length: 18 }, (_, index) => 11.5 - index * 1.38), [])
  useLayoutEffect(() => {
    if (!mesh.current) return
    const transform = new THREE.Object3D()
    positions.forEach((x, index) => {
      transform.position.set(x, 1.66, 0)
      transform.updateMatrix()
      mesh.current?.setMatrixAt(index, transform.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [positions])
  return (
    <>
      <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]}>
        <boxGeometry args={[0.78, 0.055, 0.18]} />
        <meshStandardMaterial
          color={lightsOn ? '#fff4cf' : '#6f7675'}
          emissive={lightsOn ? '#fff0bd' : '#000000'}
          emissiveIntensity={lightsOn ? 3.4 : 0}
          toneMapped={!lightsOn}
        />
      </instancedMesh>
      {lightsOn && <pointLight position={[2, 1.25, 0]} color="#fff1c9" intensity={10} distance={18} decay={1.8} />}
    </>
  )
}

function OverheadBins() {
  const segments = Array.from({ length: 12 }, (_, index) => 11.1 - index * 1.88)
  return (
    <>
      {[-1, 1].flatMap((side) => segments.map((x) => (
        <group key={`${side}-${x}`} position={[x, 0.96, side * 1.45]} rotation={[0, 0, side * -0.08]}>
          <mesh castShadow>
            <boxGeometry args={[1.72, 0.48, 0.52]} />
            <meshStandardMaterial color="#d8dcda" roughness={0.48} metalness={0.04} />
          </mesh>
          <mesh position={[0, -0.18, side * 0.265]}>
            <boxGeometry args={[1.55, 0.035, 0.02]} />
            <meshStandardMaterial color="#7d8584" metalness={0.4} roughness={0.35} />
          </mesh>
        </group>
      )))}
    </>
  )
}

export function Cabin() {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const visible = cutaway || exploded || cameraView === 'cabin'

  return (
    <AnimatedAssembly offset={[0, 4.4, 0]}>
      <SelectablePart id="cabin">
        <group visible={visible}>
          <mesh position={[0.6, -1.28, 0]} receiveShadow>
            <boxGeometry args={[25.5, 0.14, 3.45]} />
            <meshStandardMaterial color="#585f60" roughness={0.92} metalness={0.05} />
          </mesh>
          <mesh position={[0.6, -1.19, 0]}>
            <boxGeometry args={[25.3, 0.035, 0.73]} />
            <meshStandardMaterial color="#9ca2a0" roughness={0.88} />
          </mesh>
          <mesh position={[0.6, 1.73, 0]}>
            <boxGeometry args={[25.4, 0.1, 2.35]} />
            <meshStandardMaterial color="#e3e6e3" roughness={0.5} metalness={0.03} side={THREE.DoubleSide} />
          </mesh>
          <SeatInstances />
          <OverheadBins />
          <CabinLights />
          {[-10.1, 12.0].map((x) => (
            <group key={x} position={[x, -0.05, 0]}>
              <mesh>
                <boxGeometry args={[0.55, 2.15, 3.3]} />
                <meshStandardMaterial color="#d4d8d5" roughness={0.5} metalness={0.04} />
              </mesh>
              <mesh position={[x > 0 ? -0.285 : 0.285, 0.15, 0]}>
                <boxGeometry args={[0.035, 1.65, 0.72]} />
                <meshStandardMaterial color="#717b7b" roughness={0.45} metalness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
      </SelectablePart>
    </AnimatedAssembly>
  )
}
