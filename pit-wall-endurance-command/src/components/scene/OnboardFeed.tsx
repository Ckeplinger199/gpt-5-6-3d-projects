import { useEffect, useMemo, useRef } from 'react'
import { PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { compoundColor, formatLapTime } from '../../utils'

function FeedRoad() {
  const markerRefs = useRef<THREE.Mesh[]>([])
  const lightRefs = useRef<THREE.Mesh[]>([])

  useFrame((_, delta) => {
    const state = useRaceStore.getState()
    const car = state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0]
    const movement = (car.speed / 3.6) * delta * 0.82
    markerRefs.current.forEach((marker) => {
      marker.position.z += movement
      if (marker.position.z > 3.2) marker.position.z -= 144
    })
    lightRefs.current.forEach((light) => {
      light.position.z += movement
      if (light.position.z > 4) light.position.z -= 150
    })
  })

  const rain = useRaceStore((state) => state.conditions.rain)
  const night = useRaceStore((state) => state.conditions.night)

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -66]}>
        <planeGeometry args={[14, 150]} />
        <meshStandardMaterial color={rain ? '#10171b' : '#171c1e'} roughness={rain ? 0.22 : 0.78} metalness={rain ? 0.45 : 0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8.5, -0.03, -66]}>
        <planeGeometry args={[3, 150]} />
        <meshStandardMaterial color="#303638" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8.5, -0.03, -66]}>
        <planeGeometry args={[3, 150]} />
        <meshStandardMaterial color="#303638" roughness={0.9} />
      </mesh>

      {Array.from({ length: 22 }, (_, index) => (
        <mesh
          key={`marker-${index}`}
          ref={(node) => { if (node) markerRefs.current[index] = node }}
          position={[0, 0.015, -4 - index * 6.6]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.12, 3.1]} />
          <meshBasicMaterial color="#d7dee0" />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 7.2, 0.44, -67]}>
            <boxGeometry args={[0.18, 0.88, 148]} />
            <meshStandardMaterial color="#727b7d" metalness={0.65} roughness={0.34} />
          </mesh>
          {Array.from({ length: 13 }, (_, index) => {
            const refIndex = side === -1 ? index : index + 13
            return (
              <group
                key={`light-${side}-${index}`}
                ref={(node) => { if (node) lightRefs.current[refIndex] = node as unknown as THREE.Mesh }}
                position={[side * 7.7, 0, -5 - index * 11.5]}
              >
                <mesh position={[0, 3.7, 0]}>
                  <boxGeometry args={[0.08, 7.4, 0.08]} />
                  <meshStandardMaterial color="#3c4549" metalness={0.7} roughness={0.45} />
                </mesh>
                <mesh position={[-side * 0.35, 7.2, 0]} rotation={[0, 0, side * 0.18]}>
                  <boxGeometry args={[0.95, 0.16, 0.45]} />
                  <meshBasicMaterial color={night ? '#d9f5ff' : '#bfc8ca'} toneMapped={false} />
                </mesh>
              </group>
            )
          })}
        </group>
      ))}
    </>
  )
}

function FeedTraffic() {
  const refs = useRef<THREE.Group[]>([])
  useFrame(() => {
    const { elapsed, conditions } = useRaceStore.getState()
    refs.current.forEach((group, index) => {
      const cycle = 42 + index * 18
      const z = -16 - ((elapsed * (4.5 + index * 0.65) + index * 31) % cycle)
      group.position.z = z
      group.position.x = index % 2 === 0 ? -2.4 : 2.1
      group.position.y = 0.35
      group.rotation.y = Math.sin(elapsed * 0.2 + index) * 0.018
      group.visible = !conditions.safetyCar || index < 2
    })
  })

  const colors = ['#f2a900', '#17ad9f', '#bd1836']
  return (
    <>
      {colors.map((color, index) => (
        <group key={color} ref={(node) => { if (node) refs.current[index] = node }}>
          <mesh>
            <boxGeometry args={[1.8, 0.55, 0.92]} />
            <meshStandardMaterial color={color} metalness={0.52} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.38, -0.03]}>
            <boxGeometry args={[0.85, 0.34, 0.75]} />
            <meshStandardMaterial color="#11191f" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[-0.86, 0.08, 0.34]}>
            <boxGeometry args={[0.08, 0.14, 0.2]} />
            <meshBasicMaterial color="#ff3347" toneMapped={false} />
          </mesh>
          <mesh position={[0.86, 0.08, 0.34]}>
            <boxGeometry args={[0.08, 0.14, 0.2]} />
            <meshBasicMaterial color="#ff3347" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function FeedRain() {
  const rain = useRaceStore((state) => state.conditions.rain)
  const pointsRef = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const array = new Float32Array(360 * 3)
    for (let i = 0; i < 360; i += 1) {
      array[i * 3] = (Math.sin(i * 97.3) * 0.5) * 16
      array[i * 3 + 1] = ((i * 2.17) % 8) + 0.5
      array[i * 3 + 2] = -((i * 7.3) % 90)
    }
    return array
  }, [])

  useFrame((_, delta) => {
    if (!rain || !pointsRef.current) return
    const attr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < attr.count; i += 1) {
      let y = attr.getY(i) - delta * 18
      let z = attr.getZ(i) + delta * 13
      if (y < 0) y += 8
      if (z > 3) z -= 90
      attr.setY(i, y)
      attr.setZ(i, z)
    }
    attr.needsUpdate = true
  })

  if (!rain) return null
  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#b8d9ff" size={0.045} transparent opacity={0.72} depthWrite={false} />
    </points>
  )
}

function OnboardHudPlane() {
  const canvas = useMemo(() => {
    const next = document.createElement('canvas')
    next.width = 1024
    next.height = 576
    return next
  }, [])
  const texture = useMemo(() => {
    const next = new THREE.CanvasTexture(canvas)
    next.colorSpace = THREE.SRGBColorSpace
    next.minFilter = THREE.LinearFilter
    next.magFilter = THREE.LinearFilter
    next.generateMipmaps = false
    return next
  }, [canvas])
  const lastDraw = useRef(-1)

  useFrame(({ clock }) => {
    if (clock.elapsedTime - lastDraw.current < 0.075) return
    lastDraw.current = clock.elapsedTime
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const state = useRaceStore.getState()
    const car = state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0]
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = 'rgba(3,9,12,0.72)'
    ctx.fillRect(24, 20, 360, 53)
    ctx.fillStyle = '#5ce8ff'
    ctx.font = '700 23px ui-monospace, monospace'
    ctx.fillText(`ONBOARD // CAR ${car.number}`, 42, 54)
    ctx.fillStyle = 'rgba(3,9,12,0.72)'
    ctx.fillRect(745, 20, 255, 53)
    ctx.fillStyle = '#e8f7fb'
    ctx.textAlign = 'right'
    ctx.fillText(`P${car.position}  LAP ${car.lap}`, 980, 54)

    ctx.fillStyle = 'rgba(3,9,12,0.8)'
    ctx.fillRect(24, 453, 976, 98)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#718f9b'
    ctx.font = '600 16px ui-monospace, monospace'
    ctx.fillText('GEAR', 45, 480)
    ctx.fillText('SPEED', 160, 480)
    ctx.fillText('RPM', 330, 480)
    ctx.fillText('THROTTLE', 510, 480)
    ctx.fillText('BRAKE', 690, 480)
    ctx.fillText('DELTA', 840, 480)

    ctx.fillStyle = car.gear === 0 ? '#ffd24c' : '#61e7ff'
    ctx.font = '700 48px ui-monospace, monospace'
    ctx.fillText(car.gear === 0 ? 'N' : String(car.gear), 46, 533)
    ctx.fillStyle = '#effcff'
    ctx.font = '700 34px ui-monospace, monospace'
    ctx.fillText(`${Math.round(car.speed)}`, 158, 528)
    ctx.fillStyle = '#9eb4bc'
    ctx.font = '600 15px ui-monospace, monospace'
    ctx.fillText('KM/H', 236, 528)
    ctx.fillStyle = '#effcff'
    ctx.font = '700 28px ui-monospace, monospace'
    ctx.fillText(`${Math.round(car.rpm)}`, 327, 527)

    const drawBar = (x: number, y: number, w: number, amount: number, color: string) => {
      ctx.fillStyle = '#14232a'; ctx.fillRect(x, y, w, 18)
      ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, amount)), 18)
    }
    drawBar(510, 505, 135, car.throttle / 100, '#53dda9')
    drawBar(690, 505, 105, car.brake / 100, '#ff5269')
    ctx.fillStyle = car.lastLap <= car.bestLap + 0.05 ? '#c56cff' : '#54e0b6'
    ctx.font = '700 28px ui-monospace, monospace'
    ctx.fillText(`${car.lastLap <= car.bestLap + 0.05 ? '-' : '+'}${Math.abs(Math.sin(state.elapsed * 0.27 + car.seed) * 0.61).toFixed(3)}`, 838, 528)

    ctx.fillStyle = 'rgba(3,9,12,0.64)'
    ctx.fillRect(24, 92, 222, 66)
    ctx.fillStyle = compoundColor(car.tireCompound)
    ctx.font = '700 18px ui-monospace, monospace'
    ctx.fillText(`${car.tireCompound}  ${car.tireAgeLaps}L`, 42, 121)
    ctx.fillStyle = '#b7ccd4'
    ctx.font = '600 15px ui-monospace, monospace'
    ctx.fillText(`BEST ${formatLapTime(car.bestLap)}`, 42, 146)
  })

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 1.35, 2.15]} renderOrder={50}>
      <planeGeometry args={[6.4, 3.6]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} depthTest={false} depthWrite={false} />
    </mesh>
  )
}

function CockpitHood() {
  const car = useRaceStore((state) => state.cars.find((item) => item.id === state.selectedCarId) ?? state.cars[0])
  return (
    <group position={[0, 0.2, 2.4]}>
      <mesh position={[0, 0.04, 0]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[3.7, 0.34, 2.3]} />
        <meshStandardMaterial color={car.color} metalness={0.72} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.31, -0.36]}>
        <boxGeometry args={[1.36, 0.27, 0.92]} />
        <meshStandardMaterial color="#0a1014" metalness={0.66} roughness={0.12} />
      </mesh>
      <mesh position={[-1.3, 0.22, -0.7]}>
        <boxGeometry args={[0.52, 0.12, 0.08]} />
        <meshBasicMaterial color="#f5fbff" toneMapped={false} />
      </mesh>
      <mesh position={[1.3, 0.22, -0.7]}>
        <boxGeometry args={[0.52, 0.12, 0.08]} />
        <meshBasicMaterial color="#f5fbff" toneMapped={false} />
      </mesh>
    </group>
  )
}

export function OnboardFeed() {
  const night = useRaceStore((state) => state.conditions.night)
  const rain = useRaceStore((state) => state.conditions.rain)
  return (
    <>
      <color attach="background" args={[night ? '#02070c' : '#58788e']} />
      <fog attach="fog" args={[night ? '#061017' : '#758a95', 18, rain ? 76 : 125]} />
      <PerspectiveCamera makeDefault position={[0, 1.25, 4]} fov={65} near={0.05} far={180} />
      <ambientLight intensity={night ? 0.45 : 1.45} />
      <directionalLight position={[6, 12, 2]} intensity={night ? 0.7 : 2.7} />
      <pointLight position={[0, 3, 2]} intensity={night ? 4 : 1} color="#dff7ff" distance={18} />
      <FeedRoad />
      <FeedTraffic />
      <FeedRain />
      <CockpitHood />
      <OnboardHudPlane />
    </>
  )
}
