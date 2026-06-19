import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { ComponentRef } from 'react'
import * as THREE from 'three'

interface CameraRigProps {
  resetKey: number
  exploded: boolean
  controlsOpen: boolean
  touchMode: boolean
  onInteractionStart: () => void
}

interface TransitionState {
  active: boolean
  elapsed: number
  duration: number
  fromPosition: THREE.Vector3
  toPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
}

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>

export function CameraRig({
  resetKey,
  exploded,
  controlsOpen,
  touchMode,
  onInteractionStart,
}: CameraRigProps) {
  const controls = useRef<OrbitControlsHandle>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const isNarrow = size.width / Math.max(size.height, 1) < 0.78

  const destination = useMemo(() => {
    if (exploded) {
      const z = isNarrow ? 20.2 : touchMode ? 17.8 : 15.8
      return new THREE.Vector3(isNarrow ? 10.5 : 11.7, isNarrow ? -8 : -8.7, z)
    }
    const z = isNarrow ? 20.8 : touchMode ? 17.7 : 16.2
    return new THREE.Vector3(
      isNarrow ? 0.25 : 0.4,
      isNarrow ? -0.3 : -0.15,
      z + (controlsOpen && touchMode ? 0.8 : 0),
    )
  }, [controlsOpen, exploded, isNarrow, touchMode])

  const target = useMemo(
    () =>
      new THREE.Vector3(
        controlsOpen && !touchMode ? 0.82 : 0,
        controlsOpen && touchMode ? -1.05 : 0.15,
        0,
      ),
    [controlsOpen, touchMode],
  )

  const transition = useRef<TransitionState>({
    active: true,
    elapsed: 0,
    duration: 2.8,
    fromPosition: new THREE.Vector3(10.5, -9, 18.5),
    toPosition: destination.clone(),
    fromTarget: new THREE.Vector3(0, 0, -0.5),
    toTarget: target.clone(),
  })

  useEffect(() => {
    const currentTarget = controls.current?.target.clone() ?? target.clone()
    transition.current = {
      active: true,
      elapsed: 0,
      duration: resetKey === 0 && !exploded ? 2.8 : 1.05,
      fromPosition: camera.position.clone(),
      toPosition: destination.clone(),
      fromTarget: currentTarget,
      toTarget: target.clone(),
    }
  }, [camera, destination, exploded, resetKey, target])

  useFrame((_, delta) => {
    if (!transition.current.active || !controls.current) return
    const state = transition.current
    state.elapsed = Math.min(state.duration, state.elapsed + delta)
    const t = state.elapsed / state.duration
    const eased = 1 - Math.pow(1 - t, 4)
    camera.position.lerpVectors(state.fromPosition, state.toPosition, eased)
    controls.current.target.lerpVectors(state.fromTarget, state.toTarget, eased)
    controls.current.update()
    if (t >= 1) state.active = false
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enablePan={false}
      rotateSpeed={touchMode ? 0.5 : 0.62}
      zoomSpeed={touchMode ? 0.62 : 0.75}
      minDistance={9.4}
      maxDistance={29}
      minPolarAngle={0.38}
      maxPolarAngle={Math.PI - 0.42}
      minAzimuthAngle={exploded ? -1.28 : -1.12}
      maxAzimuthAngle={exploded ? 1.28 : 1.12}
      onStart={() => {
        transition.current.active = false
        onInteractionStart()
      }}
    />
  )
}
