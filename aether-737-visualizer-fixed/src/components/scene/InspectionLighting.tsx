import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { deriveInspectionMode } from '../../utils/inspection'

const engineTarget = new THREE.Vector3(2.4, 0.12, 6.25)
const mainGearTarget = new THREE.Vector3(-0.8, -1.0, 3.55)
const noseGearTarget = new THREE.Vector3(11.8, -1.0, 0)

export function InspectionLighting() {
  const keyLight = useRef<THREE.PointLight>(null)
  const rimLight = useRef<THREE.PointLight>(null)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const paused = useAircraftStore((state) => state.paused)
  const mode = deriveInspectionMode(cameraView, selectedPart)

  useFrame((_, delta) => {
    const key = keyLight.current
    const rim = rimLight.current
    if (!key || !rim) return

    const side = selectedPart === 'left-engine' ? -1 : 1
    const target = mode === 'engine'
      ? engineTarget.clone().setZ(Math.abs(engineTarget.z) * side)
      : selectedPart === 'nose-gear'
        ? noseGearTarget
        : mainGearTarget
    const destination = mode === 'engine'
      ? new THREE.Vector3(target.x + 4.5, target.y + 4.2, side * 2.8 + target.z)
      : new THREE.Vector3(target.x + 4.2, target.y + 3.2, target.z + 3.8)
    const rimDestination = mode === 'engine'
      ? new THREE.Vector3(target.x - 2.2, target.y + 1.5, target.z - side * 3.2)
      : new THREE.Vector3(target.x - 2.4, target.y + 1.6, target.z - 2.6)
    const speed = paused ? 100 : 6
    key.position.x = THREE.MathUtils.damp(key.position.x, destination.x, speed, delta)
    key.position.y = THREE.MathUtils.damp(key.position.y, destination.y, speed, delta)
    key.position.z = THREE.MathUtils.damp(key.position.z, destination.z, speed, delta)
    rim.position.x = THREE.MathUtils.damp(rim.position.x, rimDestination.x, speed, delta)
    rim.position.y = THREE.MathUtils.damp(rim.position.y, rimDestination.y, speed, delta)
    rim.position.z = THREE.MathUtils.damp(rim.position.z, rimDestination.z, speed, delta)
    key.intensity = THREE.MathUtils.damp(key.intensity, mode ? 16 : 0, speed, delta)
    rim.intensity = THREE.MathUtils.damp(rim.intensity, mode ? 9 : 0, speed, delta)
  })

  return (
    <>
      <pointLight ref={keyLight} color="#f4fbff" intensity={0} distance={18} decay={2} />
      <pointLight ref={rimLight} color="#70dff5" intensity={0} distance={15} decay={2} />
    </>
  )
}
