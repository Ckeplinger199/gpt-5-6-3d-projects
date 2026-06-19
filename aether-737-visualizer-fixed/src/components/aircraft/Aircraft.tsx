import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { AircraftLights } from './AircraftLights'
import { Cabin } from './Cabin'
import { CargoHold } from './CargoHold'
import { Cockpit } from './Cockpit'
import { Engines } from './Engines'
import { Fuselage } from './Fuselage'
import { LandingGear } from './LandingGear'
import { Structures } from './Structures'
import { Tail } from './Tail'
import { Wings } from './Wings'
import { InspectionLighting } from '../scene/InspectionLighting'
import { deriveInspectionMode } from '../../utils/inspection'

export function Aircraft() {
  const group = useRef<THREE.Group>(null)
  const simulation = useAircraftStore((state) => state.simulationMode)
  const airspeed = useAircraftStore((state) => state.airspeed)
  const thrust = useAircraftStore((state) => state.thrust)
  const aileron = useAircraftStore((state) => state.aileron)
  const elevator = useAircraftStore((state) => state.elevator)
  const paused = useAircraftStore((state) => state.paused)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)

  useFrame((state, delta) => {
    if (!group.current || paused) return
    const time = state.clock.elapsedTime
    const active = simulation ? 1 : 0
    const speedFactor = THREE.MathUtils.clamp(airspeed / 520, 0, 1)
    const roll = active * (-aileron * 0.1 + Math.sin(time * 0.42) * 0.012 * speedFactor)
    const pitch = active * (elevator * 0.065 + Math.sin(time * 0.31) * 0.007 * speedFactor)
    const vibration = active * thrust * Math.sin(time * 18) * 0.005
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, roll, 2.2, delta)
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, pitch, 2.2, delta)
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, 2.15 + vibration, 7, delta)
  })

  return (
    <group ref={group} position={[0, 2.15, 0]}>
      <Fuselage />
      <Wings />
      {!inspectionMode && <Tail />}
      {inspectionMode !== 'gear' && <Engines />}
      {inspectionMode !== 'engine' && <LandingGear />}
      {!inspectionMode && (
        <>
          <Cockpit />
          <Cabin />
          <CargoHold />
          <Structures />
          <AircraftLights />
        </>
      )}
      <InspectionLighting />
    </group>
  )
}
