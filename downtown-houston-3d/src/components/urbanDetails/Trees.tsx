
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { seeded } from '../../utils/math'
import type { CityMaterials } from '../useCityMaterials'

const xCenters = [-300, -240, -180, -120, -60, 0, 60, 120, 180, 240, 300]
const zCenters = [-270, -210, -150, -90, -30, 30, 90, 150, 210, 270]

interface TreeInstance {
  position: THREE.Vector3
  scale: number
  light: boolean
}

const buildTreeInstances = () => {
  const trees: TreeInstance[] = []
  let index = 0
  for (const x of xCenters) {
    for (const z of zCenters) {
      const candidates: Array<[number, number]> = [
        [x - 18, z - 17],
        [x + 18, z + 17],
        [x - 18, z + 17],
        [x + 18, z - 17],
      ]
      candidates.forEach(([px, pz], local) => {
        const random = seeded(index * 17 + local * 5)
        index += 1
        if (random < 0.37) return
        trees.push({
          position: new THREE.Vector3(px, 1.5, pz),
          scale: 0.78 + seeded(index * 29) * 0.52,
          light: seeded(index * 43) > 0.46,
        })
      })
    }
  }

  for (let parkIndex = 0; parkIndex < 28; parkIndex += 1) {
    const angle = seeded(parkIndex * 13) * Math.PI * 2
    const radiusX = 16 + seeded(parkIndex * 29) * 38
    const radiusZ = 28 + seeded(parkIndex * 41) * 48
    trees.push({
      position: new THREE.Vector3(150 + Math.cos(angle) * radiusX, 1.6, 45 + Math.sin(angle) * radiusZ),
      scale: 0.9 + seeded(parkIndex * 61) * 0.62,
      light: parkIndex % 2 === 0,
    })
  }

  for (let bayouIndex = 0; bayouIndex < 34; bayouIndex += 1) {
    const x = -430 + bayouIndex * 26
    const z = -405 + (seeded(bayouIndex * 17) - 0.5) * 20
    trees.push({
      position: new THREE.Vector3(x, 1.2, z),
      scale: 0.9 + seeded(bayouIndex * 31) * 0.75,
      light: bayouIndex % 3 === 0,
    })
  }
  return trees
}

const buildLampPositions = () => {
  const values: THREE.Vector3[] = []
  for (let x = -300; x <= 300; x += 60) {
    for (let z = -270; z <= 270; z += 60) {
      if ((x + z) % 120 === 0) {
        values.push(new THREE.Vector3(x + 21, 1.2, z + 21))
        values.push(new THREE.Vector3(x - 21, 1.2, z - 21))
      } else {
        values.push(new THREE.Vector3(x + 21, 1.2, z - 21))
        values.push(new THREE.Vector3(x - 21, 1.2, z + 21))
      }
    }
  }
  return values
}

export function InstancedTrees({ materials }: { materials: CityMaterials }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const canopyRef = useRef<THREE.InstancedMesh>(null)
  const canopyLightRef = useRef<THREE.InstancedMesh>(null)
  const trees = useMemo(buildTreeInstances, [])
  const darkTrees = useMemo(() => trees.filter((tree) => !tree.light), [trees])
  const lightTrees = useMemo(() => trees.filter((tree) => tree.light), [trees])

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4()
    const quaternion = new THREE.Quaternion()
    trees.forEach((tree, index) => {
      matrix.compose(
        tree.position.clone().add(new THREE.Vector3(0, 3.2 * tree.scale, 0)),
        quaternion,
        new THREE.Vector3(0.65 * tree.scale, 6.4 * tree.scale, 0.65 * tree.scale),
      )
      trunkRef.current?.setMatrixAt(index, matrix)
    })
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true

    darkTrees.forEach((tree, index) => {
      matrix.compose(
        tree.position.clone().add(new THREE.Vector3(0, 8.2 * tree.scale, 0)),
        quaternion,
        new THREE.Vector3(4.4, 4.9, 4.4).multiplyScalar(tree.scale),
      )
      canopyRef.current?.setMatrixAt(index, matrix)
    })
    if (canopyRef.current) canopyRef.current.instanceMatrix.needsUpdate = true

    lightTrees.forEach((tree, index) => {
      matrix.compose(
        tree.position.clone().add(new THREE.Vector3(0, 8.2 * tree.scale, 0)),
        quaternion,
        new THREE.Vector3(4.5, 5.1, 4.5).multiplyScalar(tree.scale),
      )
      canopyLightRef.current?.setMatrixAt(index, matrix)
    })
    if (canopyLightRef.current) canopyLightRef.current.instanceMatrix.needsUpdate = true
  }, [darkTrees, lightTrees, trees])

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.72, 1, 8]} />
        <primitive object={materials.treeTrunk} attach="material" />
      </instancedMesh>
      <instancedMesh ref={canopyRef} args={[undefined, undefined, darkTrees.length]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <primitive object={materials.treeCanopy} attach="material" />
      </instancedMesh>
      <instancedMesh ref={canopyLightRef} args={[undefined, undefined, lightTrees.length]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <primitive object={materials.treeCanopyLight} attach="material" />
      </instancedMesh>
    </group>
  )
}
