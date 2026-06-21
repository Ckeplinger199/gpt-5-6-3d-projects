import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { roadX, roadZ } from '../data/city'
import type { CityMaterials } from './useCityMaterials'

interface GroundNetworkProps {
  materials: CityMaterials
}

const xCenters = [-300, -240, -180, -120, -60, 0, 60, 120, 180, 240, 300]
const zCenters = [-270, -210, -150, -90, -30, 30, 90, 150, 210, 270]

const crosswalkIntersections: Array<[number, number]> = [
  [-30, -240],
  [-30, -180],
  [-30, -120],
  [-30, -60],
  [-30, 0],
  [-30, 60],
  [-30, 120],
  [-30, 180],
  [-210, -180],
  [-270, -120],
  [-210, -120],
  [90, 0],
  [150, 0],
  [210, 0],
  [90, 120],
  [150, 120],
  [210, 180],
  [270, -180],
]

export function GroundNetwork({ materials }: GroundNetworkProps) {
  const sidewalkRef = useRef<THREE.InstancedMesh>(null)
  const dashVerticalRef = useRef<THREE.InstancedMesh>(null)
  const dashHorizontalRef = useRef<THREE.InstancedMesh>(null)
  const crosswalkVerticalRef = useRef<THREE.InstancedMesh>(null)
  const crosswalkHorizontalRef = useRef<THREE.InstancedMesh>(null)

  const sidewalkPositions = useMemo(
    () => xCenters.flatMap((x) => zCenters.map((z) => new THREE.Vector3(x, 0.52, z))),
    [],
  )

  const verticalDashes = useMemo(() => {
    const values: THREE.Vector3[] = []
    for (const x of roadX) {
      if (x === -30) continue
      for (let z = -292; z <= 292; z += 17) values.push(new THREE.Vector3(x, 0.82, z))
    }
    return values
  }, [])

  const horizontalDashes = useMemo(() => {
    const values: THREE.Vector3[] = []
    for (const z of roadZ) {
      for (let x = -322; x <= 322; x += 17) values.push(new THREE.Vector3(x, 0.82, z))
    }
    return values
  }, [])

  const crosswalkVertical = useMemo(() => {
    const values: THREE.Vector3[] = []
    for (const [x, z] of crosswalkIntersections) {
      for (let stripe = -3; stripe <= 3; stripe += 1) {
        values.push(new THREE.Vector3(x + stripe * 2.2, 0.86, z - 12.2))
        values.push(new THREE.Vector3(x + stripe * 2.2, 0.86, z + 12.2))
      }
    }
    return values
  }, [])

  const crosswalkHorizontal = useMemo(() => {
    const values: THREE.Vector3[] = []
    for (const [x, z] of crosswalkIntersections) {
      for (let stripe = -3; stripe <= 3; stripe += 1) {
        values.push(new THREE.Vector3(x - 12.2, 0.86, z + stripe * 2.2))
        values.push(new THREE.Vector3(x + 12.2, 0.86, z + stripe * 2.2))
      }
    }
    return values
  }, [])

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4()
    sidewalkPositions.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z)
      sidewalkRef.current?.setMatrixAt(index, matrix)
    })
    if (sidewalkRef.current) sidewalkRef.current.instanceMatrix.needsUpdate = true

    verticalDashes.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z)
      dashVerticalRef.current?.setMatrixAt(index, matrix)
    })
    if (dashVerticalRef.current) dashVerticalRef.current.instanceMatrix.needsUpdate = true

    horizontalDashes.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z)
      dashHorizontalRef.current?.setMatrixAt(index, matrix)
    })
    if (dashHorizontalRef.current) dashHorizontalRef.current.instanceMatrix.needsUpdate = true

    crosswalkVertical.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z)
      crosswalkVerticalRef.current?.setMatrixAt(index, matrix)
    })
    if (crosswalkVerticalRef.current) crosswalkVerticalRef.current.instanceMatrix.needsUpdate = true

    crosswalkHorizontal.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y, position.z)
      crosswalkHorizontalRef.current?.setMatrixAt(index, matrix)
    })
    if (crosswalkHorizontalRef.current) crosswalkHorizontalRef.current.instanceMatrix.needsUpdate = true
  }, [crosswalkHorizontal, crosswalkVertical, horizontalDashes, sidewalkPositions, verticalDashes])

  return (
    <group>
      <mesh position={[0, -1.4, -10]} receiveShadow>
        <boxGeometry args={[980, 2.2, 860]} />
        <meshStandardMaterial color="#37413b" roughness={1} />
      </mesh>

      <instancedMesh ref={sidewalkRef} args={[undefined, undefined, sidewalkPositions.length]} receiveShadow>
        <boxGeometry args={[42, 1.1, 42]} />
        <primitive object={materials.sidewalk} attach="material" />
      </instancedMesh>

      {roadX.map((x) => (
        <mesh key={`road-x-${x}`} position={[x, 0.1, 0]} receiveShadow>
          <boxGeometry args={[18, 0.58, 660]} />
          <primitive object={materials.road} attach="material" />
        </mesh>
      ))}
      {roadZ.map((z) => (
        <mesh key={`road-z-${z}`} position={[0, 0.12, z]} receiveShadow>
          <boxGeometry args={[678, 0.6, 18]} />
          <primitive object={materials.road} attach="material" />
        </mesh>
      ))}

      <instancedMesh ref={dashVerticalRef} args={[undefined, undefined, verticalDashes.length]}>
        <boxGeometry args={[0.25, 0.05, 7.2]} />
        <primitive object={materials.roadMarking} attach="material" />
      </instancedMesh>
      <instancedMesh ref={dashHorizontalRef} args={[undefined, undefined, horizontalDashes.length]}>
        <boxGeometry args={[7.2, 0.05, 0.25]} />
        <primitive object={materials.roadMarking} attach="material" />
      </instancedMesh>

      <instancedMesh ref={crosswalkVerticalRef} args={[undefined, undefined, crosswalkVertical.length]}>
        <boxGeometry args={[1.25, 0.055, 5.2]} />
        <primitive object={materials.crosswalk} attach="material" />
      </instancedMesh>
      <instancedMesh ref={crosswalkHorizontalRef} args={[undefined, undefined, crosswalkHorizontal.length]}>
        <boxGeometry args={[5.2, 0.055, 1.25]} />
        <primitive object={materials.crosswalk} attach="material" />
      </instancedMesh>

      <mesh position={[0, -0.18, 340]} receiveShadow>
        <boxGeometry args={[740, 1.1, 64]} />
        <meshStandardMaterial color="#50524f" roughness={0.96} />
      </mesh>
    </group>
  )
}
