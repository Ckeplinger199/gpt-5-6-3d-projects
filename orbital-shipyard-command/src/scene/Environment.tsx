import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  Vector3,
} from 'three'
import { useSimulation } from '../simulation/SimulationContext'

const planetVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const planetFragmentShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;

  float pseudoNoise(vec3 p) {
    float a = sin(p.x * 0.22 + sin(p.z * 0.11) * 2.2);
    float b = sin(p.y * 0.31 - p.x * 0.09);
    float c = sin((p.x + p.z) * 0.17 + p.y * 0.08);
    return (a + b * 0.72 + c * 0.48) / 2.2;
  }

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + .1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 sunDir = normalize(vec3(-0.45, 0.76, 0.33));
    float daylight = clamp(dot(n, sunDir) * 0.82 + 0.3, 0.02, 1.0);
    float terrain = pseudoNoise(normalize(vPosition) * 16.0);
    float landMask = smoothstep(0.12, 0.24, terrain);
    float iceMask = smoothstep(0.76, 0.94, abs(normalize(vPosition).y));
    vec3 ocean = mix(vec3(0.018, 0.09, 0.16), vec3(0.03, 0.24, 0.34), daylight);
    vec3 land = mix(vec3(0.12, 0.17, 0.10), vec3(0.24, 0.34, 0.17), daylight);
    vec3 color = mix(ocean, land, landMask);
    color = mix(color, vec3(0.76, 0.86, 0.90), iceMask * 0.8);

    float cloudNoise = pseudoNoise(normalize(vPosition) * 31.0 + vec3(4.0));
    float clouds = smoothstep(0.40, 0.61, cloudNoise) * 0.45;
    color = mix(color, vec3(0.82, 0.89, 0.92), clouds * daylight);

    float night = 1.0 - smoothstep(0.02, 0.42, daylight);
    float cities = step(0.89, hash(floor(normalize(vPosition) * 80.0))) * landMask * night;
    color += vec3(1.0, 0.48, 0.09) * cities * 1.8;
    color *= 0.28 + daylight * 0.94;
    gl_FragColor = vec4(color, 1.0);
  }
`

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDirection = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const atmosphereFragmentShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;

  void main() {
    float fresnel = pow(1.0 - max(dot(vWorldNormal, vViewDirection), 0.0), 3.1);
    vec3 glow = mix(vec3(0.04, 0.32, 0.78), vec3(0.16, 0.72, 1.0), fresnel);
    gl_FragColor = vec4(glow, fresnel * 0.72);
  }
`

export function SpaceEnvironment({ lowQuality = false }: { lowQuality?: boolean }) {
  return (
    <>
      <color attach="background" args={['#020407']} />
      <fog attach="fog" args={['#020407', 90, 240]} />
      <Stars radius={210} depth={90} count={lowQuality ? 700 : 2400} factor={4.2} saturation={0.18} fade speed={0.18} />
      <Planet lowQuality={lowQuality} />
      <OrbitalDebris lowQuality={lowQuality} />
      <DistantTraffic lowQuality={lowQuality} />
      <CommunicationSatellites lowQuality={lowQuality} />
    </>
  )
}

function Planet({ lowQuality }: { lowQuality: boolean }) {
  const planetRef = useRef<Mesh>(null)
  const { state } = useSimulation()

  useFrame((_, delta) => {
    if (!planetRef.current || state.paused) return
    planetRef.current.rotation.y += delta * 0.0045 * state.speed
  })

  return (
    <group position={[0, -94, -18]} rotation={[0.03, 0.12, -0.18]}>
      <mesh ref={planetRef} receiveShadow>
        <sphereGeometry args={[67, lowQuality ? 40 : 72, lowQuality ? 32 : 64]} />
        <shaderMaterial vertexShader={planetVertexShader} fragmentShader={planetFragmentShader} />
      </mesh>
      <mesh scale={1.035}>
        <sphereGeometry args={[67, lowQuality ? 40 : 72, lowQuality ? 32 : 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh scale={1.08}>
        <sphereGeometry args={[67, lowQuality ? 28 : 48, lowQuality ? 24 : 40]} />
        <meshBasicMaterial color="#1a70ff" transparent opacity={0.035} side={BackSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

function OrbitalDebris({ lowQuality }: { lowQuality: boolean }) {
  const group = useRef<Group>(null)
  const { state } = useSimulation()
  const debris = useMemo(
    () =>
      Array.from({ length: lowQuality ? 14 : 36 }, (_, index) => {
        const angle = index * 2.3999
        const radius = 48 + ((index * 17) % 67)
        return {
          position: new Vector3(
            Math.cos(angle) * radius,
            -12 + ((index * 13) % 42),
            Math.sin(angle) * radius,
          ),
          scale: 0.08 + ((index * 7) % 10) * 0.035,
          rotation: [angle * 0.31, angle * 0.77, angle * 0.12] as [number, number, number],
        }
      }),
    [lowQuality],
  )

  useFrame((_, delta) => {
    if (!group.current || state.paused) return
    group.current.rotation.y += delta * 0.006 * state.speed
    group.current.rotation.x = Math.sin(state.orbitalTime * 0.003) * 0.04
  })

  return (
    <group ref={group}>
      {debris.map((item, index) => (
        <mesh key={index} position={item.position} rotation={item.rotation} scale={item.scale}>
          {index % 3 === 0 ? <tetrahedronGeometry args={[1, 0]} /> : <boxGeometry args={[1.2, 0.35, 0.2]} />}
          <meshStandardMaterial
            color={index % 4 === 0 ? '#806f55' : '#4e5961'}
            roughness={0.72}
            metalness={0.45}
          />
        </mesh>
      ))}
    </group>
  )
}

function DistantTraffic({ lowQuality }: { lowQuality: boolean }) {
  const trafficRef = useRef<Group>(null)
  const { state } = useSimulation()
  const traffic = useMemo(
    () =>
      Array.from({ length: lowQuality ? 4 : 8 }, (_, index) => ({
        radius: 72 + index * 6.5,
        speed: 0.018 + (index % 3) * 0.006,
        phase: index * 0.67,
        height: -14 + (index % 5) * 9,
        color: index % 3 === 0 ? '#ffb04a' : index % 3 === 1 ? '#7ee8ff' : '#f8f1d5',
      })),
    [lowQuality],
  )

  useFrame(() => {
    if (!trafficRef.current) return
    trafficRef.current.children.forEach((child, index) => {
      const item = traffic[index]
      const angle = item.phase + state.orbitalTime * item.speed * 0.13
      child.position.set(
        Math.cos(angle) * item.radius,
        item.height + Math.sin(angle * 1.7) * 4,
        Math.sin(angle) * item.radius,
      )
      child.rotation.y = -angle
    })
  })

  return (
    <group ref={trafficRef}>
      {traffic.map((item, index) => (
        <group key={index}>
          <mesh scale={[0.6, 0.15, 0.18]}>
            <boxGeometry />
            <meshStandardMaterial color="#47505a" roughness={0.5} metalness={0.75} />
          </mesh>
          <mesh position={[-0.42, 0, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshBasicMaterial color={item.color} toneMapped={false} />
          </mesh>
          <mesh position={[-0.58, 0, 0]}>
            <coneGeometry args={[0.08, 0.75, 8]} />
            <meshBasicMaterial color={item.color} transparent opacity={0.25} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function CommunicationSatellites({ lowQuality }: { lowQuality: boolean }) {
  const root = useRef<Group>(null)
  const { state } = useSimulation()

  useFrame((_, delta) => {
    if (!root.current || state.paused) return
    root.current.rotation.y -= delta * 0.009 * state.speed
  })

  return (
    <group ref={root} rotation={[0.45, 0, -0.2]}>
      {(lowQuality ? [0, 1] : [0, 1, 2]).map((index) => {
        const angle = index * (Math.PI * 2) / 3 + 0.7
        return (
          <group
            key={index}
            position={[Math.cos(angle) * 92, 14 + index * 8, Math.sin(angle) * 92]}
            rotation={[0.1, -angle, 0.25]}
          >
            <mesh>
              <boxGeometry args={[1.5, 1, 1]} />
              <meshStandardMaterial color="#a7adb0" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.72, 0.18, 0.4, 20]} />
              <meshStandardMaterial color="#d8d3ba" side={DoubleSide} metalness={0.4} roughness={0.5} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 2.1, 0, 0]}>
                <boxGeometry args={[2.6, 0.08, 1.35]} />
                <meshStandardMaterial
                  color="#16395c"
                  emissive={new Color('#0c2b49')}
                  emissiveIntensity={0.4}
                  metalness={0.25}
                  roughness={0.38}
                />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}
