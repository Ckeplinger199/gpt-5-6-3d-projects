import { Stars } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { nightFactorForHour, smoothstep } from '../utils/math'

interface EnvironmentProps {
  timeOfDay: number
  allowShadows?: boolean
}

const colorAtTime = (hour: number) => {
  const wrapped = ((hour % 24) + 24) % 24
  const midnight = new THREE.Color('#07101c')
  const dawn = new THREE.Color('#6f7f98')
  const morning = new THREE.Color('#a9c6d6')
  const day = new THREE.Color('#9ebdc8')
  const gold = new THREE.Color('#d78b61')
  const dusk = new THREE.Color('#403853')

  if (wrapped < 5) return midnight
  if (wrapped < 7) return midnight.clone().lerp(dawn, smoothstep(5, 7, wrapped))
  if (wrapped < 9) return dawn.clone().lerp(morning, smoothstep(7, 9, wrapped))
  if (wrapped < 16.5) return morning.clone().lerp(day, smoothstep(9, 13, wrapped))
  if (wrapped < 18.6) return day.clone().lerp(gold, smoothstep(16.5, 18.6, wrapped))
  if (wrapped < 20.2) return gold.clone().lerp(dusk, smoothstep(18.6, 20.2, wrapped))
  if (wrapped < 22) return dusk.clone().lerp(midnight, smoothstep(20.2, 22, wrapped))
  return midnight
}

export function Environment({ timeOfDay, allowShadows = true }: EnvironmentProps) {
  const { scene, gl } = useThree()
  const skyColor = useMemo(() => colorAtTime(timeOfDay), [timeOfDay])
  const night = nightFactorForHour(timeOfDay)
  const wrapped = ((timeOfDay % 24) + 24) % 24
  const solarAngle = ((wrapped - 6) / 24) * Math.PI * 2
  const altitude = Math.sin(solarAngle)
  const azimuth = solarAngle * 0.72 + 0.35
  const sunPosition = useMemo<[number, number, number]>(
    () => [Math.cos(azimuth) * 520, Math.max(-90, altitude * 480 + 35), Math.sin(azimuth) * 420],
    [altitude, azimuth],
  )
  const daylight = Math.max(0, altitude)
  const golden = 1 - smoothstep(0.08, 0.55, daylight)
  const sunColor = useMemo(
    () => new THREE.Color('#fff4db').lerp(new THREE.Color('#ff9d5d'), golden * (1 - night)),
    [golden, night],
  )

  useEffect(() => {
    scene.background = skyColor.clone()
    scene.fog = new THREE.FogExp2(skyColor.clone().multiplyScalar(0.78), 0.0011 + night * 0.00035)
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 0.96 + daylight * 0.22 + night * 0.05
    gl.outputColorSpace = THREE.SRGBColorSpace
  }, [daylight, gl, night, scene, skyColor])

  return (
    <>
      <hemisphereLight args={['#b9d0dc', '#3d3029', 0.72 + daylight * 0.48]} />
      <ambientLight intensity={0.18 + night * 0.18} color={night > 0.5 ? '#6f83a8' : '#ffd6b2'} />
      <directionalLight
        position={sunPosition}
        color={sunColor}
        intensity={0.18 + daylight * 3.35 + golden * 0.35}
        castShadow={allowShadows}
        shadow-mapSize-width={allowShadows ? 2048 : 512}
        shadow-mapSize-height={allowShadows ? 2048 : 512}
        shadow-camera-near={20}
        shadow-camera-far={1100}
        shadow-camera-left={-440}
        shadow-camera-right={440}
        shadow-camera-top={440}
        shadow-camera-bottom={-440}
        shadow-bias={-0.00018}
      />
      {allowShadows && night > 0.05 && (
        <group rotation={[0, 0.35, 0]}>
          <Stars radius={850} depth={100} count={1500} factor={5} saturation={0.12} fade speed={0.2} />
        </group>
      )}
      <mesh position={sunPosition} visible={daylight > 0.02}>
        <sphereGeometry args={[13, 20, 20]} />
        <meshBasicMaterial color={sunColor} fog={false} toneMapped={false} />
      </mesh>
    </>
  )
}
