import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { pedestrianDensityForHour, sampleClosedPolyline, seeded } from '../utils/math'

interface PedestriansProps {
  simulationTime: MutableRefObject<number>
  timeOfDay: number
  reducedQuality?: boolean
}

const path = (points: Array<[number, number]>) =>
  points.map(([x, z]) => new THREE.Vector3(x, 1.15, z))

const pedestrianRoutes: THREE.Vector3[][] = [
  path([
    [-43, -255],
    [-43, 250],
    [-17, 250],
    [-17, -255],
  ]),
  path([
    [95, -42],
    [205, -42],
    [205, 112],
    [95, 112],
  ]),
  path([
    [-327, -202],
    [-153, -202],
    [-153, -88],
    [-327, -88],
  ]),
  path([
    [-208, -288],
    [-88, -288],
    [-88, -188],
    [-208, -188],
  ]),
  path([
    [118, 142],
    [238, 142],
    [238, 267],
    [118, 267],
  ]),
  path([
    [-76, -72],
    [16, -72],
    [16, 72],
    [-76, 72],
  ]),
  path([
    [-52, -126],
    [-8, -126],
    [-8, -114],
    [-52, -114],
  ]),
  path([
    [-102, -8],
    [-78, -8],
    [-78, 8],
    [-102, 8],
  ]),
  path([
    [82, 48],
    [218, 48],
    [218, 70],
    [82, 70],
  ]),
  path([
    [142, 105],
    [158, 105],
    [158, 137],
    [142, 137],
  ]),
  path([
    [-282, 102],
    [-222, 102],
    [-222, 138],
    [-282, 138],
  ]),
  path([
    [258, -132],
    [326, -132],
    [326, -108],
    [258, -108],
  ]),
]

const clothingColors = ['#415a6c', '#7f453b', '#bd9d57', '#4e6f50', '#5a4b6c', '#c7c1b3'] as const
const skinColors = ['#e0b38e', '#bc7d59', '#8e5a3d', '#f0c8a8'] as const

export function Pedestrians({ simulationTime, timeOfDay, reducedQuality = false }: PedestriansProps) {
  const count = reducedQuality ? 36 : 118
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const headRef = useRef<THREE.InstancedMesh>(null)
  const bodyMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82 }),
    [],
  )
  const headMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#b98262', roughness: 0.9 }),
    [],
  )
  const agents = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        routeIndex: Math.floor(seeded(index * 23 + 2) * pedestrianRoutes.length),
        phase: seeded(index * 41 + 4),
        speed: 0.55 + seeded(index * 59 + 7) * 0.8,
        scale: 0.82 + seeded(index * 77 + 11) * 0.28,
        color: clothingColors[Math.floor(seeded(index * 97 + 5) * clothingColors.length)],
        skin: skinColors[Math.floor(seeded(index * 107 + 9) * skinColors.length)],
      })),
    [count],
  )
  const scratch = useMemo(
    () => ({
      bodyMatrix: new THREE.Matrix4(),
      headMatrix: new THREE.Matrix4(),
      quaternion: new THREE.Quaternion(),
      yAxis: new THREE.Vector3(0, 1, 0),
      hiddenScale: new THREE.Vector3(0, 0, 0),
      hiddenPosition: new THREE.Vector3(0, -40, 0),
      bodyPosition: new THREE.Vector3(),
      headPosition: new THREE.Vector3(),
      bodyScale: new THREE.Vector3(),
      headScale: new THREE.Vector3(),
      sample: {
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
      },
    }),
    [],
  )

  useLayoutEffect(() => {
    bodyRef.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    headRef.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    agents.forEach((agent, index) => {
      bodyRef.current?.setColorAt(index, new THREE.Color(agent.color))
      headRef.current?.setColorAt(index, new THREE.Color(agent.skin))
    })
    if (bodyRef.current?.instanceColor) bodyRef.current.instanceColor.needsUpdate = true
    if (headRef.current?.instanceColor) headRef.current.instanceColor.needsUpdate = true
  }, [agents])

  useEffect(
    () => () => {
      bodyMaterial.dispose()
      headMaterial.dispose()
    },
    [bodyMaterial, headMaterial],
  )

  useFrame(() => {
    const density = pedestrianDensityForHour(timeOfDay)
    const activeCount = Math.max(10, Math.floor(count * density))

    agents.forEach((agent, index) => {
      if (index >= activeCount) {
        scratch.quaternion.identity()
        scratch.bodyMatrix.compose(scratch.hiddenPosition, scratch.quaternion, scratch.hiddenScale)
        scratch.headMatrix.copy(scratch.bodyMatrix)
      } else {
        const normalizedDistance = agent.phase + simulationTime.current * agent.speed * 0.006
        const sample = sampleClosedPolyline(
          pedestrianRoutes[agent.routeIndex],
          normalizedDistance,
          scratch.sample,
        )
        const angle = Math.atan2(sample.tangent.x, sample.tangent.z)
        scratch.quaternion.setFromAxisAngle(scratch.yAxis, angle)
        const bob = Math.sin(simulationTime.current * 7 * agent.speed + index) * 0.06

        scratch.bodyPosition.copy(sample.position)
        scratch.bodyPosition.y = 1.35 + bob
        scratch.bodyScale.set(0.48 * agent.scale, 1.35 * agent.scale, 0.46 * agent.scale)
        scratch.bodyMatrix.compose(scratch.bodyPosition, scratch.quaternion, scratch.bodyScale)

        scratch.headPosition.copy(scratch.bodyPosition)
        scratch.headPosition.y += 1.03 * agent.scale
        scratch.headScale.setScalar(0.34 * agent.scale)
        scratch.headMatrix.compose(scratch.headPosition, scratch.quaternion, scratch.headScale)
      }

      bodyRef.current?.setMatrixAt(index, scratch.bodyMatrix)
      headRef.current?.setMatrixAt(index, scratch.headMatrix)
    })

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true
    if (headRef.current) headRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <cylinderGeometry args={[0.5, 0.42, 1, 8]} />
        <primitive object={bodyMaterial} attach="material" />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <primitive object={headMaterial} attach="material" />
      </instancedMesh>
    </group>
  )
}
