import { ContactShadows } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'

function StudioHangar({ premium, portrait }: { premium: boolean; portrait: boolean }) {
  return (
    <group>
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 120]} />
        <meshStandardMaterial color="#202a2f" metalness={0.32} roughness={0.58} />
      </mesh>
      <mesh position={[-36, 18, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[90, 42]} />
        <meshStandardMaterial color="#172127" metalness={0.2} roughness={0.75} />
      </mesh>
      <mesh position={[0, 18, -44]} receiveShadow>
        <planeGeometry args={[88, 42]} />
        <meshStandardMaterial color="#111b21" metalness={0.18} roughness={0.78} />
      </mesh>
      {!portrait && [-38, -28, 28, 38].map((z) => (
        <group key={z}>
          <mesh position={[-16, 24, z]}>
            <boxGeometry args={[54, 0.16, 0.2]} />
            <meshStandardMaterial color="#34444b" metalness={0.58} roughness={0.56} />
          </mesh>
          <mesh position={[-34, 8.5, z]}>
            <boxGeometry args={[0.22, 19, 0.22]} />
            <meshStandardMaterial color="#314149" metalness={0.54} roughness={0.58} />
          </mesh>
        </group>
      ))}
      {!portrait && [-34, 34].map((z) => (
        <group key={z}>
          <mesh position={[-2, 21.5, z]}>
            <boxGeometry args={[7, 0.06, 0.24]} />
            <meshStandardMaterial color="#c9e7f0" emissive="#83c8df" emissiveIntensity={0.28} toneMapped={false} />
          </mesh>
          <pointLight position={[-2, 19.5, z]} color="#d9f2ff" intensity={1.8} distance={20} decay={1.9} />
        </group>
      ))}
      {portrait && (
        <pointLight position={[-8, 17, -18]} color="#d9f2ff" intensity={1.4} distance={34} decay={2} />
      )}
      {Array.from({ length: 17 }, (_, index) => (
        <mesh key={index} position={[-30 + index * 4, -1.465, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 0.08]} />
          <meshBasicMaterial color="#65747a" />
        </mesh>
      ))}
      {premium && <ContactShadows position={[0, -1.46, 0]} opacity={0.5} scale={70} blur={2.4} far={12} resolution={512} color="#05090b" />}
    </group>
  )
}

function Apron({ premium }: { premium: boolean }) {
  return (
    <group>
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 180]} />
        <meshStandardMaterial color="#697174" metalness={0.08} roughness={0.88} />
      </mesh>
      {[-36, 0, 36].map((z) => (
        <mesh key={z} position={[0, -1.46, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[150, 0.18]} />
          <meshBasicMaterial color="#e6cf64" />
        </mesh>
      ))}
      {Array.from({ length: 20 }, (_, index) => (
        <mesh key={index} position={[-55 + index * 5.8, -1.45, -19]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.1, 0.26]} />
          <meshBasicMaterial color="#e8e9e5" />
        </mesh>
      ))}
      <group position={[-48, 7, -58]}>
        <mesh>
          <boxGeometry args={[95, 17, 11]} />
          <meshStandardMaterial color="#c0c7c9" metalness={0.34} roughness={0.46} />
        </mesh>
        {Array.from({ length: 12 }, (_, index) => (
          <mesh key={index} position={[-41 + index * 7.4, 1.5, 5.55]}>
            <planeGeometry args={[5.5, 5.8]} />
            <meshPhysicalMaterial color="#18303b" metalness={0.32} roughness={0.14} clearcoat={0.5} />
          </mesh>
        ))}
      </group>
      {premium && <ContactShadows position={[0, -1.46, 0]} opacity={0.38} scale={72} blur={2.2} far={13} resolution={512} color="#1c2427" />}
    </group>
  )
}

function Runway() {
  return (
    <group>
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 72]} />
        <meshStandardMaterial color="#111518" metalness={0.08} roughness={0.94} />
      </mesh>
      {Array.from({ length: 23 }, (_, index) => (
        <mesh key={index} position={[-105 + index * 9.5, -1.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.4, 0.72]} />
          <meshBasicMaterial color="#d9dedb" />
        </mesh>
      ))}
      {[-18, 18].flatMap((z) => Array.from({ length: 32 }, (_, index) => (
        <group key={`${z}-${index}`} position={[-116 + index * 7.5, -1.25, z]}>
          <mesh>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshStandardMaterial color="#b9e7ff" emissive="#74cfff" emissiveIntensity={8} toneMapped={false} />
          </mesh>
          <pointLight color="#75cfff" intensity={3} distance={7} decay={2} />
        </group>
      )))}
      {[-8, 8].flatMap((z) => Array.from({ length: 10 }, (_, index) => (
        <mesh key={`${z}-${index}`} position={[68 + index * 3.2, -1.28, z]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#fff3b0" emissive="#ffd95f" emissiveIntensity={8} toneMapped={false} />
        </mesh>
      )))}
    </group>
  )
}

function Clouds() {
  const clouds = useMemo(() => Array.from({ length: 28 }, (_, index) => ({
    x: -90 + ((index * 37) % 180),
    y: -18 + ((index * 13) % 10),
    z: -85 + ((index * 53) % 170),
    scale: 3.5 + (index % 5) * 1.2,
  })), [])
  return (
    <group>
      <mesh scale={300}>
        <sphereGeometry args={[1, 32, 18]} />
        <meshBasicMaterial color="#8fc8e9" side={THREE.BackSide} />
      </mesh>
      {clouds.map((cloud, index) => (
        <group key={index} position={[cloud.x, cloud.y, cloud.z]} scale={cloud.scale}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#f4f7f7" transparent opacity={0.76} roughness={1} />
          </mesh>
          <mesh position={[1.25, 0.15, 0.25]} scale={0.8}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#f4f7f7" transparent opacity={0.72} roughness={1} />
          </mesh>
          <mesh position={[-1.1, -0.05, -0.2]} scale={0.7}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#edf3f4" transparent opacity={0.7} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function ProceduralEnvironment({ premium }: { premium: boolean }) {
  const environment = useAircraftStore((state) => state.environment)
  const dayMode = useAircraftStore((state) => state.dayMode)
  const { scene, size } = useThree()

  useEffect(() => {
    const colors = {
      studio: dayMode ? '#0e1b22' : '#05090d',
      apron: dayMode ? '#99bfd1' : '#111a25',
      'night-runway': '#03070d',
      'in-flight': '#78bce4',
    }
    const color = new THREE.Color(colors[environment])
    scene.background = color
    scene.fog = environment === 'in-flight'
      ? new THREE.FogExp2(color, 0.004)
      : new THREE.Fog(color, 75, environment === 'night-runway' ? 190 : 230)
    return () => { scene.fog = null }
  }, [dayMode, environment, scene])

  const night = !dayMode || environment === 'night-runway'
  return (
    <>
      <ambientLight intensity={night ? 0.16 : 0.55} color={night ? '#5f78a0' : '#dcecff'} />
      <hemisphereLight args={[night ? '#41618c' : '#e9f5ff', night ? '#0c1016' : '#4f5d58', night ? 0.5 : 1.15]} />
      <directionalLight
        position={[35, 48, 28]}
        color={night ? '#8eb9ff' : '#fff4df'}
        intensity={night ? 2.4 : 4.3}
        castShadow={premium}
        shadow-mapSize={[premium ? 2048 : 1024, premium ? 2048 : 1024]}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.00012}
      />
      <directionalLight position={[-34, 16, -42]} color={night ? '#4869a3' : '#8fd7f0'} intensity={night ? 1.6 : 2.2} />
      <spotLight position={[-18, 28, 35]} color="#b6eaff" intensity={night ? 8 : 5} distance={120} angle={0.48} penumbra={0.8} />
      {environment === 'studio' && <StudioHangar premium={premium} portrait={size.height > size.width * 1.08} />}
      {environment === 'apron' && <Apron premium={premium} />}
      {environment === 'night-runway' && <Runway />}
      {environment === 'in-flight' && <Clouds />}
    </>
  )
}
