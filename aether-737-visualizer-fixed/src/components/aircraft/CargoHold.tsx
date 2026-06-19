import { useAircraftStore } from '../../store/aircraftStore'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

function Hold({ centerX, length }: { centerX: number; length: number }) {
  const lightsOn = useAircraftStore((state) => state.interiorLights.cargo)
  const containerCount = Math.floor(length / 1.8)
  return (
    <group>
      <mesh position={[centerX, -1.42, 0]}>
        <boxGeometry args={[length, 0.11, 2.8]} />
        <meshStandardMaterial color="#7a8588" metalness={0.36} roughness={0.58} />
      </mesh>
      {Array.from({ length: containerCount }, (_, index) => {
        const x = centerX - length / 2 + 1 + index * 1.8
        return (
          <group key={index} position={[x, -0.82, index % 2 ? 0.55 : -0.55]}>
            <mesh castShadow>
              <boxGeometry args={[1.48, 0.92, 1.08]} />
              <meshStandardMaterial color={index % 3 === 0 ? '#66828b' : '#a4abad'} metalness={0.42} roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.2, index % 2 ? 0.55 : -0.55]}>
              <planeGeometry args={[0.9, 0.2]} />
              <meshStandardMaterial color="#d6b454" roughness={0.42} />
            </mesh>
          </group>
        )
      })}
      {Array.from({ length: 5 }, (_, index) => {
        const x = centerX - length / 2 + 0.8 + index * ((length - 1.6) / 4)
        return <CylinderBetween key={index} start={[x, -1.36, -1.38]} end={[x, -1.36, 1.38]} radius={0.035} color="#c2c9ca" />
      })}
      {lightsOn && <pointLight position={[centerX, -0.1, 0]} color="#ffe4a8" intensity={5} distance={length} decay={1.7} />}
    </group>
  )
}

export function CargoHold() {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)
  return (
    <AnimatedAssembly offset={[0, -3.6, 0]}>
      <SelectablePart id="cargo">
        <group visible={cutaway || exploded}>
          <Hold centerX={6.2} length={10.2} />
          <Hold centerX={-7.0} length={10.8} />
          {[0.2, 11.3, -12.7].map((x) => (
            <mesh key={x} position={[x, -0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[1.74, 1.74, 0.08, 28, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#8c989b" metalness={0.55} roughness={0.4} side={2} />
            </mesh>
          ))}
        </group>
      </SelectablePart>
    </AnimatedAssembly>
  )
}
