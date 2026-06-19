import { useAircraftStore } from '../../store/aircraftStore'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween } from './Primitives'

function PilotSeat({ side }: { side: number }) {
  return (
    <group position={[15.45, -0.52, side * 0.72]}>
      <mesh position={[-0.24, 0.26, 0]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[0.28, 1.15, 0.72]} />
        <meshStandardMaterial color="#182c34" roughness={0.78} />
      </mesh>
      <mesh position={[0.08, -0.34, 0]} castShadow>
        <boxGeometry args={[0.74, 0.2, 0.72]} />
        <meshStandardMaterial color="#203943" roughness={0.82} />
      </mesh>
      <mesh position={[-0.33, 0.92, 0]} castShadow>
        <boxGeometry args={[0.22, 0.28, 0.66]} />
        <meshStandardMaterial color="#31515c" roughness={0.7} />
      </mesh>
      <CylinderBetween start={[-0.02, -0.48, -0.28]} end={[-0.02, -1.15, -0.28]} radius={0.035} color="#707c80" />
      <CylinderBetween start={[-0.02, -0.48, 0.28]} end={[-0.02, -1.15, 0.28]} radius={0.035} color="#707c80" />
    </group>
  )
}

function InstrumentPanel() {
  const lightsOn = useAircraftStore((state) => state.interiorLights.cockpit)
  return (
    <group position={[17.05, 0.08, 0]}>
      <mesh rotation={[0, 0, -0.16]} castShadow>
        <boxGeometry args={[0.72, 1.18, 2.72]} />
        <meshStandardMaterial color="#11191d" metalness={0.28} roughness={0.48} />
      </mesh>
      {[-0.84, -0.28, 0.28, 0.84].map((z, index) => (
        <mesh key={z} position={[0.38, 0.18, z]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.48, 0.37]} />
          <meshStandardMaterial
            color={lightsOn ? (index % 2 ? '#092d44' : '#073827') : '#071014'}
            emissive={lightsOn ? (index % 2 ? '#2a9ed0' : '#32d59a') : '#000000'}
            emissiveIntensity={lightsOn ? 1.8 : 0}
            toneMapped={!lightsOn}
          />
        </mesh>
      ))}
      <mesh position={[0.15, 0.71, 0]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[0.65, 0.18, 2.95]} />
        <meshStandardMaterial color="#222d31" roughness={0.48} metalness={0.28} />
      </mesh>
      <mesh position={[-0.75, -0.45, 0]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[1.4, 0.58, 0.52]} />
        <meshStandardMaterial color="#161e21" metalness={0.32} roughness={0.5} />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => (
        <mesh key={index} position={[-0.57 + index * 0.09, -0.18, index % 2 ? 0.11 : -0.11]}>
          <cylinderGeometry args={[0.025, 0.025, 0.055, 8]} />
          <meshStandardMaterial color={index % 3 === 0 ? '#e3b34f' : '#7c898c'} metalness={0.65} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function Yoke({ side }: { side: number }) {
  return (
    <group position={[16.55, -0.08, side * 0.72]} rotation={[0, 0, 0.1]}>
      <CylinderBetween start={[0, -0.42, 0]} end={[0.14, 0.12, 0]} radius={0.035} color="#899296" />
      <mesh position={[0.16, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.038, 8, 24, Math.PI * 1.55]} />
        <meshStandardMaterial color="#1a2428" roughness={0.72} />
      </mesh>
    </group>
  )
}

export function Cockpit() {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const exploded = useAircraftStore((state) => state.exploded)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const lightsOn = useAircraftStore((state) => state.interiorLights.cockpit)
  const visible = cutaway || exploded || cameraView === 'cockpit'

  return (
    <AnimatedAssembly offset={[4.8, 2.1, 0]} rotationOffset={[0, 0, 0.06]}>
      <SelectablePart id="cockpit">
        <group visible={visible}>
          <mesh position={[16.2, -1.23, 0]}>
            <boxGeometry args={[4.25, 0.14, 3.25]} />
            <meshStandardMaterial color="#3f494c" roughness={0.83} />
          </mesh>
          <mesh position={[14.4, 0, 0]}>
            <boxGeometry args={[0.14, 2.45, 3.35]} />
            <meshStandardMaterial color="#c7ccca" roughness={0.55} metalness={0.04} />
          </mesh>
          <PilotSeat side={-1} />
          <PilotSeat side={1} />
          <InstrumentPanel />
          <Yoke side={-1} />
          <Yoke side={1} />
          <mesh position={[16.2, 1.34, 0]}>
            <boxGeometry args={[2.8, 0.13, 2.5]} />
            <meshStandardMaterial color="#d7dad7" roughness={0.48} />
          </mesh>
          {lightsOn && <pointLight position={[16.2, 1.15, 0]} color="#d9ecff" intensity={5} distance={6} decay={1.7} />}
        </group>
      </SelectablePart>
    </AnimatedAssembly>
  )
}
