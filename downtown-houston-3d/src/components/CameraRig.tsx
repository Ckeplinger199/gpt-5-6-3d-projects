
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ComponentRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CameraMode } from '../types'
import { movementCodes, skylinePresetForViewport, streetPreset } from './cameraRigConfig'

interface CameraRigProps {
  mode: CameraMode
  trainRef: MutableRefObject<THREE.Group | null>
  streetKeysRef: MutableRefObject<Set<string>>
  reducedMotion?: boolean
}

export function CameraRig({ mode, trainRef, streetKeysRef, reducedMotion = false }: CameraRigProps) {
  const { camera, gl, size } = useThree()
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const transitioning = useRef(true)
  const desiredPosition = useRef(new THREE.Vector3(515, 330, 510))
  const desiredTarget = useRef(new THREE.Vector3(-45, 62, -5))
  const currentTarget = useRef(new THREE.Vector3(-45, 62, -5))
  const keyboardKeys = useRef(new Set<string>())
  const streetYaw = useRef(0)
  const streetPitch = useRef(0)
  const cameraTime = useRef(0)
  const pointer = useRef({ active: false, id: -1, x: 0, y: 0 })
  const scratch = useMemo(
    () => ({
      direction: new THREE.Vector3(),
      flatForward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      movement: new THREE.Vector3(),
      desired: new THREE.Vector3(),
      look: new THREE.Vector3(),
      trainPosition: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      ahead: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      euler: new THREE.Euler(0, 0, 0, 'YXZ'),
    }),
    [],
  )

  useEffect(() => {
    const handleDown = (event: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes((event.target as HTMLElement)?.tagName)) return
      if (mode === 'street' && movementCodes.has(event.code)) event.preventDefault()
      keyboardKeys.current.add(event.code)
    }
    const handleUp = (event: KeyboardEvent) => keyboardKeys.current.delete(event.code)
    const clearKeys = () => keyboardKeys.current.clear()

    window.addEventListener('keydown', handleDown)
    window.addEventListener('keyup', handleUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', handleDown)
      window.removeEventListener('keyup', handleUp)
      window.removeEventListener('blur', clearKeys)
    }
  }, [mode])

  useEffect(() => {
    const canvas = gl.domElement
    const previousCursor = canvas.style.cursor

    const handlePointerDown = (event: PointerEvent) => {
      if (mode !== 'street' || transitioning.current || event.button !== 0) return
      pointer.current = { active: true, id: event.pointerId, x: event.clientX, y: event.clientY }
      canvas.setPointerCapture?.(event.pointerId)
      canvas.style.cursor = 'grabbing'
      event.preventDefault()
    }
    const handlePointerMove = (event: PointerEvent) => {
      if (mode !== 'street' || !pointer.current.active || pointer.current.id !== event.pointerId) return
      streetYaw.current -= (event.clientX - pointer.current.x) * 0.0032
      streetPitch.current = THREE.MathUtils.clamp(
        streetPitch.current - (event.clientY - pointer.current.y) * 0.0028,
        -0.72,
        0.72,
      )
      pointer.current.x = event.clientX
      pointer.current.y = event.clientY
      event.preventDefault()
    }
    const releasePointer = (event: PointerEvent) => {
      if (pointer.current.id !== event.pointerId) return
      pointer.current.active = false
      pointer.current.id = -1
      if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
      canvas.style.cursor = mode === 'street' ? 'grab' : previousCursor
    }

    canvas.style.cursor = mode === 'street' ? 'grab' : previousCursor
    canvas.addEventListener('pointerdown', handlePointerDown, { passive: false })
    canvas.addEventListener('pointermove', handlePointerMove, { passive: false })
    canvas.addEventListener('pointerup', releasePointer)
    canvas.addEventListener('pointercancel', releasePointer)
    return () => {
      pointer.current.active = false
      canvas.style.cursor = previousCursor
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerup', releasePointer)
      canvas.removeEventListener('pointercancel', releasePointer)
    }
  }, [gl, mode])

  useEffect(() => {
    cameraTime.current = 0
    transitioning.current = !reducedMotion
    const controls = controlsRef.current
    if (controls) controls.enabled = false

    if (mode === 'skyline') {
      const preset = skylinePresetForViewport(size.width, size.height)
      desiredPosition.current.set(...preset.position)
      desiredTarget.current.set(...preset.target)
    } else if (mode === 'street') {
      desiredPosition.current.set(...streetPreset.position)
      desiredTarget.current.set(...streetPreset.target)
    } else if (mode === 'drone') {
      desiredPosition.current.set(390, 275, 360)
      desiredTarget.current.set(-25, 45, -5)
    } else if (mode === 'transit') {
      desiredPosition.current.set(-4, 20, 170)
      desiredTarget.current.set(-30, 5, 80)
    } else {
      desiredPosition.current.set(480, 240, 410)
      desiredTarget.current.set(-40, 45, -10)
    }

    if (reducedMotion) {
      camera.position.copy(desiredPosition.current)
      currentTarget.current.copy(desiredTarget.current)
      camera.lookAt(currentTarget.current)
      if (controls) {
        controls.target.copy(currentTarget.current)
        controls.update()
        controls.enabled = mode === 'skyline'
      }
      if (mode === 'street') {
        scratch.direction.copy(currentTarget.current).sub(camera.position).normalize()
        streetYaw.current = Math.atan2(-scratch.direction.x, -scratch.direction.z)
        streetPitch.current = Math.asin(THREE.MathUtils.clamp(scratch.direction.y, -1, 1))
      }
    }
  }, [camera, mode, reducedMotion, scratch, size.height, size.width])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    const safeDelta = Math.min(delta, 0.25)
    cameraTime.current += safeDelta

    if (transitioning.current) {
      const smoothing = 1 - Math.exp(-safeDelta * 3.4)
      camera.position.lerp(desiredPosition.current, smoothing)
      currentTarget.current.lerp(desiredTarget.current, smoothing)
      camera.lookAt(currentTarget.current)
      if (controls) {
        controls.target.copy(currentTarget.current)
        controls.update()
      }
      if (
        camera.position.distanceTo(desiredPosition.current) < 1.2 &&
        currentTarget.current.distanceTo(desiredTarget.current) < 0.8
      ) {
        transitioning.current = false
        if (controls) controls.enabled = mode === 'skyline'
        if (mode === 'street') {
          scratch.direction.copy(currentTarget.current).sub(camera.position).normalize()
          streetYaw.current = Math.atan2(-scratch.direction.x, -scratch.direction.z)
          streetPitch.current = Math.asin(THREE.MathUtils.clamp(scratch.direction.y, -1, 1))
        }
      }
      return
    }

    if (mode === 'drone') {
      if (controls) controls.enabled = false
      if (reducedMotion) return
      const t = cameraTime.current * 0.085
      const radius = size.width / Math.max(size.height, 1) < 0.72 ? 480 : 405
      scratch.desired.set(Math.cos(t) * radius - 25, 255 + Math.sin(t * 0.73) * 36, Math.sin(t) * radius - 5)
      camera.position.lerp(scratch.desired, 1 - Math.exp(-safeDelta * 1.8))
      camera.lookAt(desiredTarget.current)
      return
    }

    if (mode === 'night') {
      if (controls) controls.enabled = false
      if (reducedMotion) return
      const t = cameraTime.current * 0.06
      const viewScale = size.width / Math.max(size.height, 1) < 0.72 ? 1.25 : 1
      scratch.desired.set(
        Math.cos(t) * 520 * viewScale - 20,
        205 + Math.sin(t * 1.7) * 52,
        Math.sin(t) * 395 * viewScale - 15,
      )
      scratch.look.set(-30 + Math.sin(t * 0.8) * 45, 55, -15 + Math.cos(t * 0.6) * 30)
      camera.position.lerp(scratch.desired, 1 - Math.exp(-safeDelta * 1.55))
      camera.lookAt(scratch.look)
      return
    }

    if (mode === 'transit') {
      if (controls) controls.enabled = false
      const train = trainRef.current
      if (!train) return
      train.getWorldQuaternion(scratch.quaternion)
      train.getWorldPosition(scratch.trainPosition)
      scratch.offset.set(21, 15, -31).applyQuaternion(scratch.quaternion)
      scratch.ahead.set(0, 5, 29).applyQuaternion(scratch.quaternion)
      scratch.desired.copy(scratch.trainPosition).add(scratch.offset)
      scratch.look.copy(scratch.trainPosition).add(scratch.ahead)
      camera.position.lerp(scratch.desired, 1 - Math.exp(-safeDelta * 3.2))
      camera.lookAt(scratch.look)
      return
    }

    if (mode === 'street') {
      if (controls) controls.enabled = false
      const has = (code: string) => keyboardKeys.current.has(code) || streetKeysRef.current.has(code)
      const speed = has('ShiftLeft') || has('ShiftRight') ? 48 : 23
      scratch.euler.set(streetPitch.current, streetYaw.current, 0, 'YXZ')
      scratch.direction.set(0, 0, -1).applyEuler(scratch.euler).normalize()
      scratch.flatForward.copy(scratch.direction).setY(0)
      if (scratch.flatForward.lengthSq() < 0.001) scratch.flatForward.set(0, 0, -1)
      scratch.flatForward.normalize()
      scratch.right.set(-scratch.flatForward.z, 0, scratch.flatForward.x)
      scratch.movement.set(0, 0, 0)

      if (has('KeyW') || has('ArrowUp')) scratch.movement.add(scratch.flatForward)
      if (has('KeyS') || has('ArrowDown')) scratch.movement.sub(scratch.flatForward)
      if (has('KeyD') || has('ArrowRight')) scratch.movement.add(scratch.right)
      if (has('KeyA') || has('ArrowLeft')) scratch.movement.sub(scratch.right)

      if (scratch.movement.lengthSq() > 0) {
        scratch.movement.normalize().multiplyScalar(speed * safeDelta)
        camera.position.add(scratch.movement)
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -350, 350)
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -315, 315)
      }

      camera.position.y = 7.2
      camera.rotation.set(streetPitch.current, streetYaw.current, 0, 'YXZ')
      currentTarget.current.copy(camera.position).addScaledVector(scratch.direction, 30)
      return
    }

    if (controls) controls.enabled = true
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enablePan={mode === 'skyline'}
      enableRotate={mode === 'skyline'}
      enableZoom={mode === 'skyline'}
      screenSpacePanning
      minDistance={32}
      maxDistance={980}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI * 0.49}
    />
  )
}
