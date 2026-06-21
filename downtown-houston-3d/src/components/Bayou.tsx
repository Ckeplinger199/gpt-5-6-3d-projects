import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { CityMaterials } from './useCityMaterials'

interface BayouProps {
  materials: CityMaterials
  simulationTime: MutableRefObject<number>
}

const bayouPoints = [
  new THREE.Vector3(-470, 0, -354),
  new THREE.Vector3(-360, 0, -370),
  new THREE.Vector3(-245, 0, -344),
  new THREE.Vector3(-120, 0, -374),
  new THREE.Vector3(20, 0, -351),
  new THREE.Vector3(150, 0, -379),
  new THREE.Vector3(285, 0, -350),
  new THREE.Vector3(455, 0, -369),
]

const createRibbonGeometry = (curve: THREE.CatmullRomCurve3, width: number, segments = 180) => {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t).normalize()
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width / 2)
    const left = point.clone().add(normal)
    const right = point.clone().sub(normal)

    positions.push(left.x, left.y, left.z, right.x, right.y, right.z)
    uvs.push(0, t * 12, 1, t * 12)

    if (index < segments) {
      const base = index * 2
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function Bayou({ materials, simulationTime }: BayouProps) {
  const waterMaterial = useRef<THREE.ShaderMaterial>(null)
  const boat = useRef<THREE.Group>(null)
  const curve = useMemo(() => new THREE.CatmullRomCurve3(bayouPoints, false, 'catmullrom', 0.34), [])
  const bankGeometry = useMemo(() => createRibbonGeometry(curve, 104), [curve])
  const waterGeometry = useMemo(() => createRibbonGeometry(curve, 52), [curve])
  const northTrail = useMemo(
    () => new THREE.CatmullRomCurve3(bayouPoints.map((point) => point.clone().add(new THREE.Vector3(0, 1.1, -40))), false, 'catmullrom', 0.34),
    [],
  )
  const southTrail = useMemo(
    () => new THREE.CatmullRomCurve3(bayouPoints.map((point) => point.clone().add(new THREE.Vector3(0, 1.1, 40))), false, 'catmullrom', 0.34),
    [],
  )

  useFrame(() => {
    if (waterMaterial.current) waterMaterial.current.uniforms.uTime.value = simulationTime.current
    if (!boat.current) return
    const t = (simulationTime.current * 0.018 + 0.12) % 1
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t).normalize()
    boat.current.position.set(point.x, 2.2, point.z)
    boat.current.rotation.y = Math.atan2(tangent.x, tangent.z)
  })

  return (
    <group>
      <mesh geometry={bankGeometry} position={[0, 0.35, 0]} receiveShadow>
        <primitive object={materials.waterEdge} attach="material" />
      </mesh>
      <mesh geometry={waterGeometry} position={[0, 0.83, 0]} receiveShadow>
        <shaderMaterial
          ref={waterMaterial}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          uniforms={{
            uTime: { value: 0 },
            uDeep: { value: new THREE.Color('#315e65') },
            uShallow: { value: new THREE.Color('#6fa09b') },
          }}
          vertexShader={/* glsl */ `
            varying vec2 vUv;
            varying vec3 vWorld;
            void main() {
              vUv = uv;
              vec3 transformed = position;
              transformed.y += sin((uv.y * 2.4) + position.x * 0.025) * 0.16;
              vec4 world = modelMatrix * vec4(transformed, 1.0);
              vWorld = world.xyz;
              gl_Position = projectionMatrix * viewMatrix * world;
            }
          `}
          fragmentShader={/* glsl */ `
            uniform float uTime;
            uniform vec3 uDeep;
            uniform vec3 uShallow;
            varying vec2 vUv;
            varying vec3 vWorld;

            float wave(vec2 p) {
              float a = sin(p.x * 31.0 + p.y * 8.0 + uTime * 1.1);
              float b = sin(p.x * 19.0 - p.y * 13.0 - uTime * 0.7);
              float c = sin(p.y * 27.0 + uTime * 0.45);
              return (a + b + c) / 3.0;
            }

            void main() {
              float w = wave(vUv);
              float edge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
              vec3 color = mix(uDeep, uShallow, 0.42 + w * 0.12 + edge * 0.16);
              float glint = pow(max(0.0, w), 7.0) * 0.45;
              color += vec3(glint);
              gl_FragColor = vec4(color, 0.92);
            }
          `}
        />
      </mesh>

      <mesh position={[0, 1.1, 0]}>
        <tubeGeometry args={[northTrail, 180, 2.25, 8, false]} />
        <meshStandardMaterial color="#aa9c83" roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <tubeGeometry args={[southTrail, 180, 2.25, 8, false]} />
        <meshStandardMaterial color="#aa9c83" roughness={0.92} />
      </mesh>

      {[-270, -90, 90, 270].map((x) => (
        <group key={`bayou-bridge-${x}`} position={[x, 0, -360]}>
          <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[18, 4.2, 105]} />
            <primitive object={materials.concrete} attach="material" />
          </mesh>
          <mesh position={[-8, 9.2, 0]}>
            <boxGeometry args={[0.9, 2.2, 105]} />
            <primitive object={materials.metal} attach="material" />
          </mesh>
          <mesh position={[8, 9.2, 0]}>
            <boxGeometry args={[0.9, 2.2, 105]} />
            <primitive object={materials.metal} attach="material" />
          </mesh>
          <mesh position={[-5.7, 3, -35]} castShadow>
            <cylinderGeometry args={[2.2, 2.8, 12, 12]} />
            <primitive object={materials.concrete} attach="material" />
          </mesh>
          <mesh position={[5.7, 3, 35]} castShadow>
            <cylinderGeometry args={[2.2, 2.8, 12, 12]} />
            <primitive object={materials.concrete} attach="material" />
          </mesh>
        </group>
      ))}

      <group ref={boat}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[4.8, 1.1, 13]} />
          <meshStandardMaterial color="#d4c7aa" roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.15, -0.8]} castShadow>
          <boxGeometry args={[3.2, 1.8, 5.2]} />
          <primitive object={materials.warmGlass} attach="material" />
        </mesh>
        <mesh position={[0, 2.8, -0.8]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 3, 8]} />
          <primitive object={materials.metal} attach="material" />
        </mesh>
        <mesh position={[0, -0.35, 8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 9]} />
          <meshBasicMaterial color="#e5f2ed" transparent opacity={0.24} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
