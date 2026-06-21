
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createSignTexture } from '../../utils/textures'
import type { CityMaterials } from '../useCityMaterials'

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

export function StreetLamps({ materials }: { materials: CityMaterials }) {
  const poleRef = useRef<THREE.InstancedMesh>(null)
  const bulbRef = useRef<THREE.InstancedMesh>(null)
  const positions = useMemo(buildLampPositions, [])

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4()
    positions.forEach((position, index) => {
      matrix.makeTranslation(position.x, position.y + 5.1, position.z)
      poleRef.current?.setMatrixAt(index, matrix)
      matrix.makeTranslation(position.x, position.y + 10.25, position.z)
      bulbRef.current?.setMatrixAt(index, matrix)
    })
    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true
    if (bulbRef.current) bulbRef.current.instanceMatrix.needsUpdate = true
  }, [positions])

  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.14, 0.24, 10.2, 8]} />
        <primitive object={materials.darkMetal} attach="material" />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.52, 10, 8]} />
        <primitive object={materials.lampBulb} attach="material" />
      </instancedMesh>
    </group>
  )
}

export function Skybridge({
  position,
  size,
  materials,
}: {
  position: [number, number, number]
  size: [number, number, number]
  materials: CityMaterials
}) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={size} />
        <primitive object={materials.warmGlass} attach="material" />
      </mesh>
      <mesh position={[0, -size[1] / 2 - 0.45, 0]} castShadow>
        <boxGeometry args={[size[0] + 1, 0.9, size[2] + 1]} />
        <primitive object={materials.metal} attach="material" />
      </mesh>
      <mesh position={[0, size[1] / 2 + 0.35, 0]}>
        <boxGeometry args={[size[0] + 1, 0.7, size[2] + 1]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
    </group>
  )
}

export function TunnelEntrance({ position, rotation, materials }: { position: [number, number, number]; rotation?: number; materials: CityMaterials }) {
  const signTexture = useMemo(() => createSignTexture('Tunnels', '#405d52'), [])
  const signMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ map: signTexture, transparent: true, toneMapped: false }),
    [signTexture],
  )

  useEffect(
    () => () => {
      signTexture.dispose()
      signMaterial.dispose()
    },
    [signMaterial, signTexture],
  )

  return (
    <group position={position} rotation={[0, rotation ?? 0, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[8, 2.1, 12]} />
        <primitive object={materials.concrete} attach="material" />
      </mesh>
      <mesh position={[0, 4.2, -1.2]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[8.5, 0.6, 8.5]} />
        <primitive object={materials.warmGlass} attach="material" />
      </mesh>
      <mesh position={[0, 5.8, 3.8]}>
        <planeGeometry args={[6.8, 1.7]} />
        <primitive object={signMaterial} attach="material" />
      </mesh>
      {[-2.4, 0, 2.4].map((x, index) => (
        <mesh key={`tunnel-step-${x}`} position={[x, 1.95 - index * 0.2, -1 + index * 2.2]}>
          <boxGeometry args={[2.2, 0.35, 3.4]} />
          <primitive object={materials.paleStone} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

export function StreetSign({ position, text, materials }: { position: [number, number, number]; text: string; materials: CityMaterials }) {
  const texture = useMemo(() => createSignTexture(text), [text])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), [texture])
  useEffect(
    () => () => {
      texture.dispose()
      material.dispose()
    },
    [material, texture],
  )
  return (
    <group position={position}>
      <mesh position={[0, 4.6, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 9.2, 8]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 8.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.4, 1.6]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  )
}
