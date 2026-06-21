import { useMemo } from 'react'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { PIT_BOX_X, PIT_Z, TRACK_Z } from '../../utils'

function Floodlight({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  const night = useRaceStore((state) => state.conditions.night)
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 4.8, 0]} castShadow>
        <boxGeometry args={[0.16, 9.6, 0.16]} />
        <meshStandardMaterial color="#3b4549" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 9.45, 0]}>
        <boxGeometry args={[2.25, 0.15, 0.72]} />
        <meshStandardMaterial color="#303a3e" metalness={0.72} roughness={0.34} />
      </mesh>
      {[-0.78, -0.26, 0.26, 0.78].map((x) => (
        <mesh key={x} position={[x, 9.38, 0.4]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.38, 0.2, 0.12]} />
          <meshBasicMaterial color={night ? '#dff8ff' : '#bec7ca'} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 8.4, 1.1]} intensity={night ? 58 : 7} color="#dcefff" distance={24} decay={2} />
    </group>
  )
}

function TireStack({ position, accent = '#22282b' }: { position: [number, number, number], accent?: string }) {
  return (
    <group position={position}>
      {[0, 0.28, 0.56].map((y, index) => (
        <group key={y} position={[0, y, 0]} rotation={[Math.PI / 2, index * 0.12, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.32, 0.13, 12, 28]} />
            <meshStandardMaterial color="#090c0e" roughness={0.88} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.17, 0.17, 0.1, 18]} />
            <meshStandardMaterial color={accent} metalness={0.7} roughness={0.34} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function TimingTower() {
  const selectedId = useRaceStore((state) => state.selectedCarId)
  const cars = useRaceStore((state) => state.cars)
  return (
    <group position={[-13.8, 0, -17.4]}>
      <mesh position={[0, 4.6, 0]} castShadow>
        <boxGeometry args={[2.2, 9.2, 0.5]} />
        <meshStandardMaterial color="#080d10" metalness={0.6} roughness={0.32} />
      </mesh>
      <mesh position={[0, 8.78, 0.29]}>
        <planeGeometry args={[1.92, 0.56]} />
        <meshBasicMaterial color="#173a44" toneMapped={false} />
      </mesh>
      {cars.map((car, index) => (
        <group key={car.id} position={[0, 8.02 - index * 0.92, 0.29]}>
          <mesh>
            <planeGeometry args={[1.9, 0.72]} />
            <meshBasicMaterial color={car.id === selectedId ? '#183b49' : index % 2 ? '#0b151a' : '#0e1b21'} toneMapped={false} />
          </mesh>
          <mesh position={[-0.76, 0, 0.01]}>
            <planeGeometry args={[0.15, 0.52]} />
            <meshBasicMaterial color={car.color} toneMapped={false} />
          </mesh>
          <mesh position={[0.52, 0, 0.01]}>
            <planeGeometry args={[0.48, 0.1]} />
            <meshBasicMaterial color={car.id === selectedId ? '#84ecff' : '#5b737c'} toneMapped={false} />
          </mesh>
          <mesh position={[-0.32, 0.12, 0.01]}>
            <planeGeometry args={[0.46, 0.09]} />
            <meshBasicMaterial color="#e6f3f7" toneMapped={false} />
          </mesh>
          <mesh position={[-0.32, -0.12, 0.01]}>
            <planeGeometry args={[0.3, 0.06]} />
            <meshBasicMaterial color="#6d8994" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function PitBoard() {
  const selected = useRaceStore((state) => state.cars.find((car) => car.id === state.selectedCarId) ?? state.cars[0])
  const canvas = useMemo(() => {
    const next = document.createElement('canvas')
    next.width = 256
    next.height = 384
    const ctx = next.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#070b0d'; ctx.fillRect(0, 0, 256, 384)
      ctx.strokeStyle = '#e6f1f4'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, 244, 372)
      ctx.fillStyle = '#f4fbfd'; ctx.font = '800 102px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillText(selected.number, 128, 130)
      ctx.fillStyle = '#4de5ff'; ctx.font = '800 48px ui-monospace, monospace'; ctx.fillText('BOX', 128, 210)
      ctx.fillStyle = '#f4fbfd'; ctx.font = '800 45px ui-monospace, monospace'; ctx.fillText(`P${selected.position}`, 128, 282)
      ctx.fillStyle = '#ffce44'; ctx.font = '700 30px ui-monospace, monospace'; ctx.fillText('+2 LAPS', 128, 336)
    }
    return next
  }, [selected.number, selected.position])
  const texture = useMemo(() => {
    const next = new THREE.CanvasTexture(canvas)
    next.colorSpace = THREE.SRGBColorSpace
    return next
  }, [canvas])

  return (
    <group position={[6.8, 1.15, -3.02]} rotation={[0.08, -0.18, -0.04]}>
      <mesh>
        <boxGeometry args={[1.05, 1.54, 0.09]} />
        <meshStandardMaterial color="#111619" metalness={0.45} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0, 0.051]}>
        <planeGeometry args={[0.94, 1.4]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.22, -0.02]}>
        <boxGeometry args={[0.08, 0.92, 0.08]} />
        <meshStandardMaterial color="#4c565a" metalness={0.72} />
      </mesh>
    </group>
  )
}

function MarshalLight() {
  const yellow = useRaceStore((state) => state.conditions.yellow)
  const safety = useRaceStore((state) => state.conditions.safetyCar)
  return (
    <group position={[10.8, 0, -14.1]}>
      <mesh position={[0, 2.25, 0]}>
        <boxGeometry args={[0.14, 4.5, 0.14]} />
        <meshStandardMaterial color="#515b5f" metalness={0.72} />
      </mesh>
      <mesh position={[0, 4.45, 0]}>
        <boxGeometry args={[0.92, 0.58, 0.28]} />
        <meshStandardMaterial color="#161d20" metalness={0.62} />
      </mesh>
      {[-0.24, 0.24].map((x) => (
        <mesh key={x} position={[x, 4.45, 0.16]}>
          <circleGeometry args={[0.16, 18]} />
          <meshBasicMaterial color={yellow ? '#ffd52b' : '#34dc8e'} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 4.45, 0.5]} intensity={yellow ? 8 : 3} color={yellow ? '#ffd52b' : '#34dc8e'} distance={5} />
      {safety && (
        <mesh position={[0, 5.0, 0.06]}>
          <boxGeometry args={[0.64, 0.12, 0.05]} />
          <meshBasicMaterial color="#ff9f2f" toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

function Grandstand() {
  const night = useRaceStore((state) => state.conditions.night)
  return (
    <group position={[0, 0, -22]}>
      <mesh position={[0, 4.3, 0]}>
        <boxGeometry args={[75, 8.6, 4]} />
        <meshStandardMaterial color={night ? '#0b1115' : '#3f4c53'} roughness={0.72} />
      </mesh>
      {Array.from({ length: 34 }, (_, index) => (
        <mesh key={index} position={[-35.5 + index * 2.15, 5.6 + (index % 2) * 0.58, 2.05]}>
          <planeGeometry args={[1.32, 0.5]} />
          <meshBasicMaterial color={night ? (index % 4 === 0 ? '#f2dba4' : '#60818a') : '#78909a'} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 8.8, 1.9]} rotation={[0.12, 0, 0]}>
        <boxGeometry args={[76, 0.34, 5.8]} />
        <meshStandardMaterial color="#252e32" metalness={0.55} roughness={0.42} />
      </mesh>
    </group>
  )
}

export function SceneLighting() {
  const night = useRaceStore((state) => state.conditions.night)
  const rain = useRaceStore((state) => state.conditions.rain)
  return (
    <>
      <ambientLight intensity={night ? 0.34 : 0.82} color={night ? '#80a5bc' : '#e9f3f7'} />
      <hemisphereLight args={[night ? '#31506b' : '#a8d4ef', '#101316', night ? 0.42 : 1.1]} />
      <directionalLight
        position={[18, 22, 10]}
        intensity={night ? 0.48 : 2.4}
        color={night ? '#90b9dc' : '#fff5df'}
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={28}
        shadow-camera-bottom={-20}
      />
      <pointLight position={[0, 3.4, 4.5]} intensity={night ? 5.2 : 1.3} color="#4eddf5" distance={10} />
      <pointLight position={[PIT_BOX_X, 6.6, PIT_Z]} intensity={night ? 72 : 10} color={rain ? '#d7ecff' : '#fff1d1'} distance={32} />
      <pointLight position={[0, 8.5, TRACK_Z]} intensity={night ? 38 : 5} color="#cfe9ff" distance={42} />
    </>
  )
}

export function PitLaneEnvironment() {
  const night = useRaceStore((state) => state.conditions.night)
  const rain = useRaceStore((state) => state.conditions.rain)
  const sky = night ? '#02060a' : rain ? '#354953' : '#63889d'
  const fog = night ? '#071019' : rain ? '#455a63' : '#718d99'

  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[fog, rain ? 26 : 42, rain ? 94 : 132]} />
      <SceneLighting />

      <mesh position={[0, -0.13, -2]} receiveShadow>
        <boxGeometry args={[120, 0.22, 46]} />
        <meshStandardMaterial color={rain ? '#11191d' : '#171d20'} roughness={rain ? 0.25 : 0.82} metalness={rain ? 0.38 : 0.04} />
      </mesh>

      <mesh position={[0, 0, TRACK_Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 6.2]} />
        <meshPhysicalMaterial color={rain ? '#0e1519' : '#24292b'} roughness={rain ? 0.18 : 0.7} metalness={rain ? 0.42 : 0.08} clearcoat={rain ? 0.92 : 0.08} clearcoatRoughness={rain ? 0.12 : 0.5} />
      </mesh>
      <mesh position={[0, 0.005, PIT_Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 3.8]} />
        <meshPhysicalMaterial color={rain ? '#111a1e' : '#2b3032'} roughness={rain ? 0.2 : 0.74} metalness={rain ? 0.35 : 0.06} clearcoat={rain ? 0.85 : 0.04} />
      </mesh>

      <mesh position={[0, 0.018, TRACK_Z + 1.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 0.1]} />
        <meshBasicMaterial color="#e6ecee" />
      </mesh>
      <mesh position={[0, 0.019, TRACK_Z - 1.52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 0.1]} />
        <meshBasicMaterial color="#e6ecee" />
      </mesh>
      <mesh position={[0, 0.02, PIT_Z - 1.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 0.08]} />
        <meshBasicMaterial color="#f1d149" />
      </mesh>

      {Array.from({ length: 25 }, (_, index) => (
        <mesh key={index} position={[-48 + index * 4, 0.025, TRACK_Z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.8, 0.1]} />
          <meshBasicMaterial color="#cbd2d4" />
        </mesh>
      ))}

      <group position={[PIT_BOX_X, 0.027, PIT_Z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.25, 2.34, 4, 1]} />
          <meshBasicMaterial color="#f5f6f6" />
        </mesh>
        <mesh position={[0, 0, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 3.1]} />
          <meshBasicMaterial color="#57e4ff" />
        </mesh>
        {[-1.35, 1.35].map((x) => [-0.82, 0.82].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.56, 0.12]} />
            <meshBasicMaterial color="#f5f6f6" />
          </mesh>
        )))}
      </group>

      <mesh position={[0, 0.54, -3.35]} castShadow receiveShadow>
        <boxGeometry args={[110, 1.08, 0.42]} />
        <meshStandardMaterial color="#bcc3c4" metalness={0.15} roughness={0.64} />
      </mesh>
      <mesh position={[0, 0.93, -3.55]}>
        <boxGeometry args={[110, 0.14, 0.15]} />
        <meshStandardMaterial color="#252d30" metalness={0.65} roughness={0.38} />
      </mesh>

      <mesh position={[0, 1.05, -14.7]}>
        <boxGeometry args={[110, 0.14, 0.14]} />
        <meshStandardMaterial color="#6a7377" metalness={0.7} />
      </mesh>
      {Array.from({ length: 29 }, (_, index) => (
        <mesh key={index} position={[-52 + index * 3.8, 1.25, -14.7]}>
          <boxGeometry args={[0.07, 2.5, 0.07]} />
          <meshStandardMaterial color="#737c7f" metalness={0.72} />
        </mesh>
      ))}

      <Floodlight position={[-34, 0, -7.9]} />
      <Floodlight position={[-11.5, 0, -7.9]} />
      <Floodlight position={[11.5, 0, -7.9]} />
      <Floodlight position={[34, 0, -7.9]} />

      <TimingTower />
      <PitBoard />
      <MarshalLight />
      <Grandstand />

      <TireStack position={[3.9, 0.32, -4.9]} accent="#d5dce0" />
      <TireStack position={[4.72, 0.32, -4.9]} accent="#d5dce0" />
      <TireStack position={[-4.2, 0.32, -4.82]} accent="#f3c23c" />

      <group position={[0, 4.9, 0.4]}>
        <mesh>
          <boxGeometry args={[11.2, 0.22, 7.6]} />
          <meshStandardMaterial color="#131a1e" metalness={0.48} roughness={0.46} />
        </mesh>
        {[-4.1, -1.36, 1.36, 4.1].map((x) => (
          <mesh key={x} position={[x, -0.13, -1.8]}>
            <boxGeometry args={[1.8, 0.08, 0.38]} />
            <meshBasicMaterial color={night ? '#d9f5ff' : '#c4ccce'} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </>
  )
}
