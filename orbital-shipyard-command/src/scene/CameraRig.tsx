import { FlyControls, OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import { useSimulation } from '../simulation/SimulationContext'
import { getDronePosition } from './sceneData'

const overviewPosition = new Vector3(44, 30, 52)
const overviewTarget = new Vector3(0, 0, 0)
const inspectionPosition = new Vector3(18, 7, 16)
const inspectionTarget = new Vector3(3, 0, 0)
const dockingPosition = new Vector3(57, 17, -42)
const dockingTarget = new Vector3(2, -3, -20)
const tempDrone = new Vector3()
const tempFuture = new Vector3()
const tempDirection = new Vector3()
const tempSide = new Vector3()
const tempDesired = new Vector3()
const tempFocus = new Vector3()

export function CameraRig() {
  const { camera } = useThree()
  const { state } = useSimulation()
  const orbitRef = useRef<any>(null)
  const transition = useRef(1)
  const lastMode = useRef(state.cameraMode)
  const cinematicCurve = useMemo(
    () => new CatmullRomCurve3(
      [
        new Vector3(48, 19, 50),
        new Vector3(13, 31, 42),
        new Vector3(-37, 18, 24),
        new Vector3(-34, -2, -35),
        new Vector3(4, -16, -45),
        new Vector3(44, 4, -24),
        new Vector3(48, 19, 50),
      ],
      true,
      'catmullrom',
      0.42,
    ),
    [],
  )

  useEffect(() => {
    if (lastMode.current !== state.cameraMode) {
      if (state.cameraMode === 'docking') {
        camera.position.copy(dockingPosition)
        camera.lookAt(dockingTarget)
        transition.current = 1
      } else {
        transition.current = 0
      }
      lastMode.current = state.cameraMode
    }
    if (state.cameraMode === 'overview' && orbitRef.current) orbitRef.current.target.copy(overviewTarget)
    if (state.cameraMode === 'inspection' && orbitRef.current) orbitRef.current.target.copy(inspectionTarget)
  }, [camera, state.cameraMode])

  useEffect(() => {
    camera.position.copy(overviewPosition)
    camera.lookAt(overviewTarget)
    transition.current = 1
    lastMode.current = 'overview'
    if (orbitRef.current) {
      orbitRef.current.target.copy(overviewTarget)
      orbitRef.current.update()
    }
  }, [camera, state.resetRevision])

  useFrame((_, delta) => {
    const damping = 1 - Math.exp(-delta * 3.6)
    const selectedDroneIndex = state.selected?.kind === 'drone' ? state.selected.index ?? 0 : 0

    if (state.cameraMode === 'cinematic') {
      const t = ((state.orbitalTime * 0.0065) % 1 + 1) % 1
      tempDesired.copy(cinematicCurve.getPointAt(t))
      camera.position.lerp(tempDesired, 1 - Math.exp(-delta * 1.9))
      cinematicCurve.getPointAt((t + 0.012) % 1, tempFocus)
      camera.lookAt(tempFocus.multiplyScalar(0.24))
      transition.current = 1
      return
    }

    if (state.cameraMode === 'drone') {
      const drone = getDronePosition(selectedDroneIndex, state.orbitalTime, tempDrone)
      getDronePosition(selectedDroneIndex, state.orbitalTime + 0.45, tempFuture)
      tempDirection.copy(tempFuture).sub(drone).normalize()
      tempSide.set(tempDirection.z, 0, -tempDirection.x).normalize()
      tempDesired
        .copy(drone)
        .addScaledVector(tempDirection, -5.5)
        .addScaledVector(tempSide, 2.1)
      tempDesired.y += 2.8
      camera.position.lerp(tempDesired, 1 - Math.exp(-delta * 4.3))
      camera.lookAt(drone)
      transition.current = 1
      return
    }

    const targetPosition = state.cameraMode === 'overview'
      ? overviewPosition
      : state.cameraMode === 'inspection'
        ? inspectionPosition
        : dockingPosition
    const targetLook = state.cameraMode === 'overview'
      ? overviewTarget
      : state.cameraMode === 'inspection'
        ? inspectionTarget
        : dockingTarget

    if (transition.current < 0.995) {
      transition.current = MathUtils.damp(transition.current, 1, 3.2, delta)
      camera.position.lerp(targetPosition, damping)
      if (orbitRef.current) {
        orbitRef.current.target.lerp(targetLook, damping)
        orbitRef.current.update()
      } else {
        camera.lookAt(targetLook)
      }
    }
  })

  const orbitEnabled = state.cameraMode === 'overview' || state.cameraMode === 'inspection'
  const flyEnabled = state.cameraMode === 'docking'

  return (
    <>
      <OrbitControls
        ref={orbitRef}
        enabled={orbitEnabled}
        makeDefault={orbitEnabled}
        enableDamping
        dampingFactor={0.075}
        enablePan
        enableZoom
        minDistance={state.cameraMode === 'inspection' ? 4 : 12}
        maxDistance={state.cameraMode === 'inspection' ? 40 : 110}
        zoomSpeed={0.72}
        panSpeed={0.72}
        rotateSpeed={0.55}
        minPolarAngle={0.08}
        maxPolarAngle={Math.PI * 0.92}
      />
      {flyEnabled && (
        <FlyControls
          makeDefault
          movementSpeed={13}
          rollSpeed={0.24}
          dragToLook
          autoForward={false}
        />
      )}
    </>
  )
}
