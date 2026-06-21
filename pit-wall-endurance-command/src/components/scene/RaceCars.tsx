import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INITIAL_CARS } from '../../data'
import { useRaceStore } from '../../store'
import type { CarState } from '../../types'
import { carWorldPosition } from '../../utils'

function useNumberTexture(number: string, accent: string) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#f4f7f7'; ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = accent; ctx.fillRect(0, 0, 18, canvas.height)
      ctx.strokeStyle = '#101619'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10)
      ctx.fillStyle = '#0b1114'; ctx.font = '900 104px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(number, 133, 84)
    }
    const next = new THREE.CanvasTexture(canvas)
    next.colorSpace = THREE.SRGBColorSpace
    next.minFilter = THREE.LinearFilter
    return next
  }, [number, accent])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function Wheel({ position, refs, index }: { position: [number, number, number], refs: React.MutableRefObject<THREE.Mesh[]>, index: number }) {
  return (
    <group position={position}>
      <mesh ref={(node) => { if (node) refs.current[index] = node }} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.25, 18]} />
        <meshStandardMaterial color="#06090a" roughness={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.265, 18]} />
        <meshStandardMaterial color="#8b969a" metalness={0.82} roughness={0.24} />
      </mesh>
    </group>
  )
}

function HypercarBody({ car, brakeMaterial }: { car: CarState, brakeMaterial: React.MutableRefObject<THREE.MeshBasicMaterial | null> }) {
  const plate = useNumberTexture(car.number, car.accent)
  return (
    <>
      <mesh position={[0, 0.47, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.35, 0.38, 1.82]} />
        <meshStandardMaterial color={car.color} metalness={0.68} roughness={0.27} />
      </mesh>
      <mesh position={[1.58, 0.54, 0]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[1.45, 0.27, 1.68]} />
        <meshStandardMaterial color={car.color} metalness={0.7} roughness={0.23} />
      </mesh>
      <mesh position={[-0.14, 0.85, 0]} castShadow>
        <boxGeometry args={[1.52, 0.54, 1.12]} />
        <meshPhysicalMaterial color="#09141b" metalness={0.76} roughness={0.12} transmission={0.06} clearcoat={1} />
      </mesh>
      <mesh position={[-0.65, 1.09, 0]}>
        <boxGeometry args={[1.28, 0.06, 0.08]} />
        <meshStandardMaterial color={car.accent} metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[-2.03, 0.95, 0]} castShadow>
        <boxGeometry args={[0.2, 0.78, 0.08]} />
        <meshStandardMaterial color="#101619" metalness={0.7} roughness={0.32} />
      </mesh>
      <mesh position={[-2.05, 1.2, 0]} castShadow>
        <boxGeometry args={[0.72, 0.09, 2.18]} />
        <meshStandardMaterial color="#11171a" metalness={0.76} roughness={0.26} />
      </mesh>
      <mesh position={[2.14, 0.23, 0]}>
        <boxGeometry args={[0.42, 0.11, 2.06]} />
        <meshStandardMaterial color="#0b1013" metalness={0.68} roughness={0.31} />
      </mesh>
      <mesh position={[0.25, 0.58, 0.923]}>
        <planeGeometry args={[0.8, 0.48]} />
        <meshBasicMaterial map={plate} toneMapped={false} />
      </mesh>
      <mesh position={[2.18, 0.59, 0.56]}>
        <boxGeometry args={[0.06, 0.16, 0.46]} />
        <meshBasicMaterial color="#eafaff" toneMapped={false} />
      </mesh>
      <mesh position={[2.18, 0.59, -0.56]}>
        <boxGeometry args={[0.06, 0.16, 0.46]} />
        <meshBasicMaterial color="#eafaff" toneMapped={false} />
      </mesh>
      <mesh position={[-2.2, 0.57, 0.55]}>
        <boxGeometry args={[0.06, 0.14, 0.39]} />
        <meshBasicMaterial ref={brakeMaterial} color="#ff203d" toneMapped={false} transparent />
      </mesh>
      <mesh position={[-2.2, 0.57, -0.55]}>
        <boxGeometry args={[0.06, 0.14, 0.39]} />
        <meshBasicMaterial color="#ff203d" toneMapped={false} transparent opacity={0.82} />
      </mesh>
    </>
  )
}

function GTBody({ car, brakeMaterial }: { car: CarState, brakeMaterial: React.MutableRefObject<THREE.MeshBasicMaterial | null> }) {
  const plate = useNumberTexture(car.number, car.accent)
  return (
    <>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.25, 0.62, 1.88]} />
        <meshStandardMaterial color={car.color} metalness={0.62} roughness={0.31} />
      </mesh>
      <mesh position={[-0.34, 1.0, 0]} castShadow>
        <boxGeometry args={[1.85, 0.62, 1.48]} />
        <meshPhysicalMaterial color="#111a20" metalness={0.68} roughness={0.14} clearcoat={1} />
      </mesh>
      <mesh position={[1.68, 0.53, 0]} rotation={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[1.1, 0.38, 1.78]} />
        <meshStandardMaterial color={car.color} metalness={0.66} roughness={0.28} />
      </mesh>
      <mesh position={[-1.88, 1.08, 0]}>
        <boxGeometry args={[0.16, 0.62, 0.1]} />
        <meshStandardMaterial color="#101619" metalness={0.72} />
      </mesh>
      <mesh position={[-1.9, 1.31, 0]} castShadow>
        <boxGeometry args={[0.64, 0.1, 2.18]} />
        <meshStandardMaterial color="#111619" metalness={0.74} roughness={0.29} />
      </mesh>
      <mesh position={[0.2, 0.68, 0.953]}>
        <planeGeometry args={[0.84, 0.5]} />
        <meshBasicMaterial map={plate} toneMapped={false} />
      </mesh>
      <mesh position={[2.15, 0.62, 0.58]}>
        <boxGeometry args={[0.05, 0.2, 0.45]} />
        <meshBasicMaterial color="#f1fbff" toneMapped={false} />
      </mesh>
      <mesh position={[2.15, 0.62, -0.58]}>
        <boxGeometry args={[0.05, 0.2, 0.45]} />
        <meshBasicMaterial color="#f1fbff" toneMapped={false} />
      </mesh>
      <mesh position={[-2.16, 0.65, 0.57]}>
        <boxGeometry args={[0.05, 0.16, 0.42]} />
        <meshBasicMaterial ref={brakeMaterial} color="#ff203d" toneMapped={false} transparent />
      </mesh>
      <mesh position={[-2.16, 0.65, -0.57]}>
        <boxGeometry args={[0.05, 0.16, 0.42]} />
        <meshBasicMaterial color="#ff203d" toneMapped={false} transparent opacity={0.82} />
      </mesh>
    </>
  )
}

function RaceCar({ id }: { id: string }) {
  const meta = useMemo(() => INITIAL_CARS.find((car) => car.id === id) ?? INITIAL_CARS[0], [id])
  const groupRef = useRef<THREE.Group>(null)
  const wheelRefs = useRef<THREE.Mesh[]>([])
  const brakeMaterial = useRef<THREE.MeshBasicMaterial | null>(null)
  const target = useMemo(() => new THREE.Vector3(), [])
  const initialized = useRef(false)
  const night = useRaceStore((state) => state.conditions.night)
  const rain = useRaceStore((state) => state.conditions.rain)
  const selectedId = useRaceStore((state) => state.selectedCarId)
  const selectCar = useRaceStore((state) => state.selectCar)

  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const car = state.cars.find((item) => item.id === id)
    const group = groupRef.current
    if (!car || !group) return
    carWorldPosition(car, target)
    if (!initialized.current || group.position.distanceTo(target) > 28) {
      group.position.copy(target)
      initialized.current = true
    } else {
      group.position.x = THREE.MathUtils.damp(group.position.x, target.x, 8, delta)
      group.position.y = THREE.MathUtils.damp(group.position.y, target.y + Math.sin(state.elapsed * 7 + car.seed) * 0.012, 8, delta)
      group.position.z = THREE.MathUtils.damp(group.position.z, target.z, 8, delta)
    }
    const yaw = car.pitPhase === 'ENTRY' ? -0.12 : car.pitPhase === 'EXIT' ? 0.12 : 0
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, yaw, 7, delta)
    const wheelSpin = (car.speed / 3.6 / 0.36) * delta
    wheelRefs.current.forEach((wheel) => { wheel.rotation.z -= wheelSpin })
    if (brakeMaterial.current) {
      brakeMaterial.current.opacity = 0.62 + car.brake / 100 * 0.38
      brakeMaterial.current.color.set(car.brake > 25 ? '#ff7180' : '#ff203d')
    }
  })

  const selected = selectedId === id
  return (
    <group
      ref={groupRef}
      onClick={(event) => {
        event.stopPropagation()
        selectCar(id)
      }}
    >
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 2.55]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.27} depthWrite={false} />
      </mesh>
      {meta.class === 'HYPERCAR' ? <HypercarBody car={meta} brakeMaterial={brakeMaterial} /> : <GTBody car={meta} brakeMaterial={brakeMaterial} />}
      <Wheel position={[1.42, 0.31, 0.93]} refs={wheelRefs} index={0} />
      <Wheel position={[1.42, 0.31, -0.93]} refs={wheelRefs} index={1} />
      <Wheel position={[-1.44, 0.31, 0.93]} refs={wheelRefs} index={2} />
      <Wheel position={[-1.44, 0.31, -0.93]} refs={wheelRefs} index={3} />

      <mesh position={[-4.1, 0.57, 0.54]}>
        <boxGeometry args={[4.2, 0.06, 0.15]} />
        <meshBasicMaterial color="#ff1f3f" transparent opacity={night ? 0.26 : 0.08} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[-4.1, 0.57, -0.54]}>
        <boxGeometry args={[4.2, 0.06, 0.15]} />
        <meshBasicMaterial color="#ff1f3f" transparent opacity={night ? 0.26 : 0.08} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[4.6, 0.62, 0.48]}>
        <boxGeometry args={[5.2, 0.045, 0.22]} />
        <meshBasicMaterial color="#d9f6ff" transparent opacity={night || rain ? 0.16 : 0.025} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[4.6, 0.62, -0.48]}>
        <boxGeometry args={[5.2, 0.045, 0.22]} />
        <meshBasicMaterial color="#d9f6ff" transparent opacity={night || rain ? 0.16 : 0.025} depthWrite={false} toneMapped={false} />
      </mesh>

      {(night || rain) && <pointLight position={[2.5, 0.62, 0]} color="#dff7ff" intensity={3.2} distance={8} decay={2} />}
      {rain && (
        <group position={[-2.8, 0.25, 0]}>
          <mesh position={[-1.3, 0.2, 0.54]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.55, 3.8, 12, 1, true]} />
            <meshBasicMaterial color="#d9edff" transparent opacity={0.08} depthWrite={false} />
          </mesh>
          <mesh position={[-1.3, 0.2, -0.54]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.55, 3.8, 12, 1, true]} />
            <meshBasicMaterial color="#d9edff" transparent opacity={0.08} depthWrite={false} />
          </mesh>
        </group>
      )}
      {selected && (
        <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.45, 2.58, 48]} />
          <meshBasicMaterial color="#58e6ff" transparent opacity={0.78} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

export function RaceTraffic() {
  return (
    <group>
      {INITIAL_CARS.map((car) => <RaceCar key={car.id} id={car.id} />)}
    </group>
  )
}
