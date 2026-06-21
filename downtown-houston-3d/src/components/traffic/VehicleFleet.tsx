
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { nightFactorForHour, sampleClosedPolyline, seeded } from '../../utils/math'
import { defaultRoofScale } from './trafficRoutes'

export interface FleetProps {
  count: number
  dimensions: readonly [number, number, number]
  speedRange: readonly [number, number]
  colors: readonly string[]
  routes: readonly THREE.Vector3[][]
  simulationTime: MutableRefObject<number>
  density: number
  timeOfDay: number
  roofScale?: readonly [number, number, number]
}

export function VehicleFleet({
  count,
  dimensions,
  speedRange,
  colors,
  routes: fleetRoutes,
  simulationTime,
  density,
  timeOfDay,
  roofScale = defaultRoofScale,
}: FleetProps) {
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const roofRef = useRef<THREE.InstancedMesh>(null)
  const lightRef = useRef<THREE.InstancedMesh>(null)
  const bodyMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0.3 }),
    [],
  )
  const roofMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#18252b', roughness: 0.18, metalness: 0.55 }),
    [],
  )
  const headlightMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff5d7',
        emissive: '#ffd486',
        emissiveIntensity: 0.2,
        toneMapped: false,
      }),
    [],
  )
  const agents = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        routeIndex: Math.floor(seeded(index * 19 + count) * fleetRoutes.length),
        phase: seeded(index * 47 + 3),
        speed: speedRange[0] + seeded(index * 61 + 5) * (speedRange[1] - speedRange[0]),
        color: colors[Math.floor(seeded(index * 83 + 7) * colors.length)],
      })),
    [colors, count, fleetRoutes, speedRange],
  )
  const scratch = useMemo(
    () => ({
      bodyMatrix: new THREE.Matrix4(),
      roofMatrix: new THREE.Matrix4(),
      lightMatrix: new THREE.Matrix4(),
      quaternion: new THREE.Quaternion(),
      yAxis: new THREE.Vector3(0, 1, 0),
      bodyScale: new THREE.Vector3(...dimensions),
      roofDimensions: new THREE.Vector3(
        dimensions[0] * roofScale[0],
        dimensions[1] * roofScale[1],
        dimensions[2] * roofScale[2],
      ),
      lightScale: new THREE.Vector3(dimensions[0] * 0.66, 0.18, 0.12),
      hiddenScale: new THREE.Vector3(0, 0, 0),
      hiddenPosition: new THREE.Vector3(0, -50, 0),
      bodyPosition: new THREE.Vector3(),
      roofPosition: new THREE.Vector3(),
      lightPosition: new THREE.Vector3(),
      sample: {
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
      },
    }),
    [dimensions, roofScale],
  )

  useLayoutEffect(() => {
    bodyRef.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    roofRef.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    lightRef.current?.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    agents.forEach((agent, index) => bodyRef.current?.setColorAt(index, new THREE.Color(agent.color)))
    if (bodyRef.current?.instanceColor) bodyRef.current.instanceColor.needsUpdate = true
  }, [agents])

  useEffect(() => {
    headlightMaterial.emissiveIntensity = 0.08 + nightFactorForHour(timeOfDay) * 4.6
  }, [headlightMaterial, timeOfDay])

  useEffect(
    () => () => {
      bodyMaterial.dispose()
      roofMaterial.dispose()
      headlightMaterial.dispose()
    },
    [bodyMaterial, headlightMaterial, roofMaterial],
  )

  useFrame(() => {
    const activeCount = Math.max(1, Math.floor(count * density))

    agents.forEach((agent, index) => {
      if (index >= activeCount) {
        scratch.quaternion.identity()
        scratch.bodyMatrix.compose(scratch.hiddenPosition, scratch.quaternion, scratch.hiddenScale)
        scratch.roofMatrix.copy(scratch.bodyMatrix)
        scratch.lightMatrix.copy(scratch.bodyMatrix)
      } else {
        const distance = agent.phase + simulationTime.current * agent.speed * 0.0035
        const sample = sampleClosedPolyline(fleetRoutes[agent.routeIndex], distance, scratch.sample)
        const angle = Math.atan2(sample.tangent.x, sample.tangent.z)
        scratch.quaternion.setFromAxisAngle(scratch.yAxis, angle)

        scratch.bodyPosition.copy(sample.position)
        scratch.bodyPosition.y = 1.1 + dimensions[1] / 2
        scratch.bodyMatrix.compose(scratch.bodyPosition, scratch.quaternion, scratch.bodyScale)

        scratch.roofPosition.copy(scratch.bodyPosition)
        scratch.roofPosition.y += dimensions[1] * 0.48
        scratch.roofMatrix.compose(scratch.roofPosition, scratch.quaternion, scratch.roofDimensions)

        scratch.lightPosition
          .copy(sample.position)
          .addScaledVector(sample.tangent, dimensions[2] * 0.52)
        scratch.lightPosition.y = 1.45 + dimensions[1] * 0.23
        scratch.lightMatrix.compose(scratch.lightPosition, scratch.quaternion, scratch.lightScale)
      }

      bodyRef.current?.setMatrixAt(index, scratch.bodyMatrix)
      roofRef.current?.setMatrixAt(index, scratch.roofMatrix)
      lightRef.current?.setMatrixAt(index, scratch.lightMatrix)
    })

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true
    if (roofRef.current) roofRef.current.instanceMatrix.needsUpdate = true
    if (lightRef.current) lightRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <primitive object={bodyMaterial} attach="material" />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <primitive object={roofMaterial} attach="material" />
      </instancedMesh>
      <instancedMesh ref={lightRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <primitive object={headlightMaterial} attach="material" />
      </instancedMesh>
    </group>
  )
}
