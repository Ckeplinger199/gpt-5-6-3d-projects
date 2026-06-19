import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { partCatalog } from '../../data/partCatalog'
import { useAircraftStore } from '../../store/aircraftStore'
import type { CameraView } from '../../types'
import { getPartWorldBounds } from '../../utils/partFocusRegistry'

interface CameraPose {
  position: [number, number, number]
  target: [number, number, number]
}

const aircraftWorldOffset = new THREE.Vector3(0, 2.15, 0)

const views: Record<CameraView, CameraPose> = {
  'front-quarter': { position: [56, 21, 58], target: [0, 2.2, 0] },
  'rear-quarter': { position: [-55, 20, 55], target: [-1, 2.2, 0] },
  'side-profile': { position: [1, 8, 68], target: [0, 1.8, 0] },
  'top-down': { position: [0, 76, 0.1], target: [0, 0.5, 0] },
  cockpit: { position: [14.8, 2.8, 0.05], target: [19.1, 3.0, 0] },
  cabin: { position: [2.5, 2.6, 0.02], target: [10.5, 2.65, 0] },
  engine: { position: [11.0, 0.22, 9.35], target: [3.25, 0.16, 6.25] },
  'landing-gear': { position: [5.2, -0.65, 8.8], target: [-1.15, -0.32, 3.55] },
}

function getSelectedPartPose(id: string, camera: THREE.Camera, aspect: number) {
  const catalogPart = partCatalog[id]
  if (!catalogPart) return null

  const direction = new THREE.Vector3(...catalogPart.focusPosition)
    .sub(new THREE.Vector3(...catalogPart.focusTarget))
    .normalize()
  const bounds = getPartWorldBounds(id)

  if (!bounds) {
    const target = new THREE.Vector3(...catalogPart.focusTarget).add(aircraftWorldOffset)
    const position = new THREE.Vector3(...catalogPart.focusPosition).add(aircraftWorldOffset)
    return { position, target }
  }

  const target = bounds.center.clone()
  const verticalFov = camera instanceof THREE.PerspectiveCamera
    ? THREE.MathUtils.degToRad(camera.fov)
    : THREE.MathUtils.degToRad(34)
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * Math.max(0.35, aspect))
  const limitingFov = Math.max(THREE.MathUtils.degToRad(18), Math.min(verticalFov, horizontalFov))
  const padding = id.includes('gear') || id.includes('engine') || id === 'fans' ? 1.28 : 1.18
  const distance = THREE.MathUtils.clamp(
    (bounds.radius / Math.sin(limitingFov / 2)) * padding,
    id === 'fans' ? 4.8 : 5.5,
    92,
  )

  return { position: target.clone().addScaledVector(direction, distance), target }
}

export function CameraController() {
  const { camera, size } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const cameraCommand = useAircraftStore((state) => state.cameraCommand)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const autoPresent = useAircraftStore((state) => state.autoPresent)
  const paused = useAircraftStore((state) => state.paused)
  const setAutoPresent = useAircraftStore((state) => state.setAutoPresent)
  const destination = useRef(new THREE.Vector3(...views['front-quarter'].position))
  const target = useRef(new THREE.Vector3(...views['front-quarter'].target))
  const transitioning = useRef(true)
  const initialized = useRef(false)
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const cancelCameraAutomation = () => {
    transitioning.current = false
    if (useAircraftStore.getState().autoPresent) setAutoPresent(false)
  }

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    const selectedPose = selectedPart ? getSelectedPartPose(selectedPart, camera, aspect) : null
    const preset = views[cameraView]
    const viewPosition = selectedPose?.position ?? new THREE.Vector3(...preset.position)
    const viewTarget = selectedPose?.target ?? new THREE.Vector3(...preset.target)
    const isInterior = !selectedPart && (cameraView === 'cockpit' || cameraView === 'cabin')
    const isDetailPreset = !selectedPart && (cameraView === 'engine' || cameraView === 'landing-gear')
    const framingScale = selectedPart
      ? (aspect < 0.76 ? 1.1 : 1)
      : isInterior
        ? 1
        : isDetailPreset
          ? (aspect < 0.82 ? 1.12 : 1)
          : aspect < 0.76
            ? 1.24
            : aspect < 1
              ? 1.1
              : 1

    viewPosition.sub(viewTarget).multiplyScalar(framingScale).add(viewTarget)
    destination.current.copy(viewPosition)
    target.current.copy(viewTarget)
    transitioning.current = true
  }, [camera, cameraCommand, cameraView, selectedPart, size.height, size.width])

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    const aspect = size.width / Math.max(1, size.height)
    camera.fov = aspect < 0.76 ? 41 : aspect < 1 ? 37 : size.width < 700 ? 37 : 34
    camera.updateProjectionMatrix()
  }, [camera, size.height, size.width])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    camera.position.set(...views['front-quarter'].position)
    camera.up.copy(up)
  }, [camera, up])

  useFrame((state, delta) => {
    const orbit = controls.current
    if (!orbit) return
    if (transitioning.current) {
      const factor = 1 - Math.exp(-delta * 2.75)
      camera.position.lerp(destination.current, factor)
      orbit.target.lerp(target.current, factor)
      orbit.update()
      if (camera.position.distanceTo(destination.current) < 0.06 && orbit.target.distanceTo(target.current) < 0.035) transitioning.current = false
      return
    }
    if (autoPresent && !paused) {
      const radiusVector = camera.position.clone().sub(orbit.target)
      radiusVector.applyAxisAngle(up, delta * 0.075)
      camera.position.copy(orbit.target).add(radiusVector)
      camera.lookAt(orbit.target)
      orbit.update()
    }
    orbit.panSpeed = state.size.width < 700 ? 0.55 : 0.7
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1}
      maxDistance={145}
      minPolarAngle={0.03}
      maxPolarAngle={Math.PI * 0.94}
      rotateSpeed={0.62}
      zoomSpeed={0.78}
      panSpeed={0.7}
      screenSpacePanning
      onStart={cancelCameraAutomation}
    />
  )
}
