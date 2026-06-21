import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { useGameStore } from '../game/store'

export const CameraController = () => {
  const angle = useGameStore((state) => state.cameraAngle)
  const zoom = useGameStore((state) => state.cameraZoom)
  const follow = useGameStore((state) => state.settings.followSelected)
  const selectedPosition = useGameStore((state) => state.characters[state.selectedCharacterId]?.position ?? [0, 0])
  const target = useMemo(() => new THREE.Vector3(), [])
  const targetDesired = useMemo(() => new THREE.Vector3(), [])
  const desired = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera }, delta) => {
    const orthographicCamera = camera as THREE.OrthographicCamera
    const targetX = follow ? selectedPosition[0] : 0
    const targetZ = follow ? selectedPosition[1] : 0
    const smoothing = 1 - Math.exp(-delta * 4.8)
    targetDesired.set(targetX, 0.35, targetZ)
    target.lerp(targetDesired, smoothing)
    desired.set(targetX + Math.cos(angle) * 16.5, 13.8, targetZ + Math.sin(angle) * 16.5)
    orthographicCamera.position.lerp(desired, smoothing)
    orthographicCamera.zoom = THREE.MathUtils.lerp(orthographicCamera.zoom, zoom, smoothing)
    orthographicCamera.lookAt(target)
    orthographicCamera.updateProjectionMatrix()
  })

  return null
}
