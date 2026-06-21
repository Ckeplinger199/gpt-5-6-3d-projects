import { useMemo } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useRaceStore } from '../../store'
import { carWorldPosition, PIT_Z } from '../../utils'

export function CameraRig() {
  const mode = useRaceStore((state) => state.cameraMode)
  const selectedId = useRaceStore((state) => state.selectedCarId)
  const { camera } = useThree()
  const desiredPosition = useMemo(() => new THREE.Vector3(), [])
  const desiredTarget = useMemo(() => new THREE.Vector3(), [])
  const carPosition = useMemo(() => new THREE.Vector3(), [])
  const lookMatrix = useMemo(() => new THREE.Matrix4(), [])
  const desiredQuaternion = useMemo(() => new THREE.Quaternion(), [])
  const direction = useMemo(() => new THREE.Vector3(1, 0, 0), [])

  useFrame((_, delta) => {
    if (mode === 'free') return
    const state = useRaceStore.getState()
    const car = state.cars.find((item) => item.id === selectedId) ?? state.cars[0]
    carWorldPosition(car, carPosition)

    if (mode === 'pitwall') {
      desiredPosition.set(0, 3.42, 11.7)
      desiredTarget.set(0, 1.3, -7.2)
    } else if (mode === 'trackside') {
      desiredPosition.set(carPosition.x - 8.5, 2.7, carPosition.z + 5.5)
      desiredTarget.set(carPosition.x + 3.0, 0.62, carPosition.z)
    } else if (mode === 'pitstop') {
      desiredPosition.set(10.6, 4.35, 0.4)
      desiredTarget.set(0.1, 0.72, PIT_Z)
    } else {
      direction.set(1, 0, car.pitPhase === 'ENTRY' ? 0.12 : car.pitPhase === 'EXIT' ? -0.12 : 0).normalize()
      desiredPosition.copy(carPosition).addScaledVector(direction, 0.22)
      desiredPosition.y = carPosition.y + 0.83
      desiredTarget.copy(carPosition).addScaledVector(direction, 14)
      desiredTarget.y = carPosition.y + 0.55
    }

    if (camera.position.distanceTo(desiredPosition) > 52) camera.position.copy(desiredPosition)
    const damping = mode === 'onboard' ? 14 : 4.8
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosition.x, damping, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosition.y, damping, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosition.z, damping, delta)
    lookMatrix.lookAt(camera.position, desiredTarget, camera.up)
    desiredQuaternion.setFromRotationMatrix(lookMatrix)
    camera.quaternion.slerp(desiredQuaternion, 1 - Math.exp(-delta * (mode === 'onboard' ? 16 : 5.5)))

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = mode === 'onboard' ? 66 : mode === 'pitstop' ? 48 : mode === 'trackside' ? 52 : 49
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, delta)
      camera.near = mode === 'onboard' ? 0.03 : 0.08
      camera.updateProjectionMatrix()
    }
  })

  return (
    <OrbitControls
      makeDefault
      enabled={mode === 'free'}
      enableDamping
      dampingFactor={0.08}
      target={[0, 1.2, -5]}
      minDistance={2.5}
      maxDistance={38}
      maxPolarAngle={Math.PI * 0.49}
    />
  )
}
