import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { EmissiveLens } from './Primitives'


function BeamLight({
  position,
  target,
  color,
  intensity,
  distance,
  angle,
}: {
  position: [number, number, number]
  target: [number, number, number]
  color: string
  intensity: number
  distance: number
  angle: number
}) {
  const targetObject = useRef(new THREE.Object3D())
  targetObject.current.position.set(...target)
  return (
    <>
      <primitive object={targetObject.current} />
      <spotLight
        position={position}
        target={targetObject.current}
        color={color}
        intensity={intensity}
        distance={distance}
        angle={angle}
        penumbra={0.55}
        decay={1.65}
        castShadow={false}
      />
    </>
  )
}

export function AircraftLights() {
  const exterior = useAircraftStore((state) => state.exteriorLights)
  const gearDeployed = useAircraftStore((state) => state.gearDeployed)
  const paused = useAircraftStore((state) => state.paused)
  const strobeGroup = useRef<THREE.Group>(null)
  const beaconGroup = useRef<THREE.Group>(null)
  const strobeLightLeft = useRef<THREE.PointLight>(null)
  const strobeLightRight = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    if (paused) return
    const time = state.clock.elapsedTime
    const strobePulse = Math.sin(time * 7.4) > 0.92 || Math.sin(time * 7.4 + 0.55) > 0.96
    const beaconPulse = Math.sin(time * 3.15) > 0.1
    if (strobeGroup.current) strobeGroup.current.visible = exterior.strobe && strobePulse
    if (beaconGroup.current) beaconGroup.current.visible = exterior.beacon && beaconPulse
    if (strobeLightLeft.current) strobeLightLeft.current.intensity = exterior.strobe && strobePulse ? 10 : 0
    if (strobeLightRight.current) strobeLightRight.current.intensity = exterior.strobe && strobePulse ? 10 : 0
  })

  return (
    <group>
      <group visible={exterior.navigation}>
        <EmissiveLens position={[-4.9, 0.24, -17.7]} color="#ff2c3f" intensity={7} scale={0.13} />
        <EmissiveLens position={[-4.9, 0.24, 17.7]} color="#31ff76" intensity={7} scale={0.13} />
        <EmissiveLens position={[-19.45, 0.38, 0]} color="#f5fbff" intensity={6} scale={0.11} />
        <pointLight position={[-4.9, 0.25, -17.7]} color="#ff2842" intensity={4} distance={5} decay={2} />
        <pointLight position={[-4.9, 0.25, 17.7]} color="#36ff7a" intensity={4} distance={5} decay={2} />
      </group>
      <group ref={strobeGroup}>
        <EmissiveLens position={[-4.85, 0.38, -17.76]} color="#ffffff" intensity={8} scale={0.11} />
        <EmissiveLens position={[-4.85, 0.38, 17.76]} color="#ffffff" intensity={8} scale={0.11} />
      </group>
      <pointLight ref={strobeLightLeft} position={[-4.85, 0.4, -17.76]} color="#e8f7ff" intensity={0} distance={16} decay={2} />
      <pointLight ref={strobeLightRight} position={[-4.85, 0.4, 17.76]} color="#e8f7ff" intensity={0} distance={16} decay={2} />
      <group ref={beaconGroup}>
        <EmissiveLens position={[0.1, 2.08, 0]} color="#ff2638" intensity={11} scale={0.17} />
        <EmissiveLens position={[0.1, -2.08, 0]} color="#ff2638" intensity={11} scale={0.15} />
        <pointLight position={[0.1, 2.15, 0]} color="#ff2638" intensity={7} distance={8} decay={2} />
      </group>
      <group visible={exterior.landing}>
        {[-1, 1].map((side) => (
          <group key={side} position={[1.65, -0.32, side * 3.05]} rotation={[0, 0, 0]}>
            <EmissiveLens position={[0, 0, 0]} color="#fff8dd" intensity={10} scale={0.16} />
            <BeamLight position={[0, 0, 0]} target={[16, -7, side * 2]} color="#fff3d1" intensity={78} distance={55} angle={0.22} />
          </group>
        ))}
      </group>
      <group visible={exterior.taxi && gearDeployed}>
        <EmissiveLens position={[11.85, -2.55, 0]} color="#fff6dc" intensity={9} scale={0.13} />
        <BeamLight position={[11.85, -2.55, 0]} target={[25, -3.5, 0]} color="#fff2cc" intensity={44} distance={40} angle={0.24} />
      </group>
    </group>
  )
}
