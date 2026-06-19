import { useAircraftStore } from '../../store/aircraftStore'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

const frameStations = Array.from({ length: 20 }, (_, index) => 13.5 - index * 1.42)
const stringerAngles = Array.from({ length: 10 }, (_, index) => (index / 10) * Math.PI * 2)

export function Structures() {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)

  return (
    <AnimatedAssembly offset={[0, 0, 3.9]} rotationOffset={[0.03, 0, 0]}>
      <group visible={cutaway || exploded}>
        {frameStations.map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.91, 0.038, 7, 48]} />
            <meshStandardMaterial color="#a7b0b2" metalness={0.78} roughness={0.31} />
          </mesh>
        ))}
        {stringerAngles.map((angle) => {
          const y = Math.cos(angle) * 1.88
          const z = Math.sin(angle) * 1.88
          return <CylinderBetween key={angle} start={[-14.2, y, z]} end={[14.2, y, z]} radius={0.025} color="#8d999c" radialSegments={8} />
        })}
        {[-14.1, -0.1, 13.9].map((x) => (
          <group key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[1.78, 1.78, 0.09, 36]} />
              <meshStandardMaterial color="#899396" metalness={0.58} roughness={0.42} side={2} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.45, 0.035, 7, 36]} />
              <meshStandardMaterial color="#c0c7c8" metalness={0.72} roughness={0.33} />
            </mesh>
          </group>
        ))}
        <group position={[-0.2, -0.1, 0]}>
          <mesh>
            <boxGeometry args={[5.8, 0.48, 4.8]} />
            <meshStandardMaterial color="#65747a" metalness={0.66} roughness={0.37} wireframe={false} transparent opacity={0.82} />
          </mesh>
          {[-2.1, -0.7, 0.7, 2.1].map((z) => (
            <CylinderBetween key={z} start={[-2.8, 0.35, z]} end={[2.8, 0.35, z]} radius={0.065} color="#b7c0c1" />
          ))}
          {[-2.4, -0.8, 0.8, 2.4].map((x) => (
            <CylinderBetween key={x} start={[x, -0.4, -2.35]} end={[x, -0.4, 2.35]} radius={0.055} color="#9fa9ab" />
          ))}
        </group>
      </group>
    </AnimatedAssembly>
  )
}
