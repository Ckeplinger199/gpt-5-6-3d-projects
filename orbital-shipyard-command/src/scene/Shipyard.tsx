import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  Vector3,
} from 'three'
import { useSimulation } from '../simulation/SimulationContext'
import { assemblyNodes } from './sceneData'
import { BeamBetween, SelectableGroup, SolarPanel, WarningBeacon } from './Primitives'

const METAL_DARK = '#303b43'
const METAL_MID = '#59666d'
const METAL_LIGHT = '#a7b0b2'
const SAFETY_ORANGE = '#d66b2d'
const INDUSTRIAL_YELLOW = '#f0b942'

export function OrbitalShipyard({ lowQuality = false }: { lowQuality?: boolean }) {
  return (
    <group>
      <LongitudinalDrydock />
      <RotatingDrydockRing />
      <StarshipHull />
      {!lowQuality && <GantryCranes />}
      <RoboticArmArray />
      {!lowQuality && <CargoStorage />}
      {!lowQuality && <FuelFarm />}
      <PowerWings />
      <RadiatorBank />
      {!lowQuality && <DockingBerths />}
      {!lowQuality && <EVAWorkers />}
      <StationLights />
    </group>
  )
}

function LongitudinalDrydock() {
  const railAngles = Array.from({ length: 10 }, (_, index) => (index / 10) * Math.PI * 2)
  const trussAngles = Array.from({ length: 20 }, (_, index) => (index / 20) * Math.PI * 2)
  return (
    <SelectableGroup
      object={{
        id: 'drydock-spine',
        kind: 'drydock',
        name: 'DRYDOCK RING ALPHA',
        status: 'Nominal rotation',
        description: 'Primary structural cradle, utility spine, and synchronized docking clamp assembly.',
      }}
      highlightRadius={18.5}
      labelOffset={[0, 19.5, 0]}
    >
      {[-13.5, 13.5].map((x) => (
        <group key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[15.7, 0.42, 10, 72]} />
            <meshStandardMaterial color={METAL_MID} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh>
            <torusGeometry args={[15.05, 0.12, 8, 72]} />
            <meshStandardMaterial
              color="#47545b"
              emissive="#173341"
              emissiveIntensity={0.35}
              metalness={0.75}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {railAngles.map((angle, index) => {
        const y = Math.cos(angle) * 15.7
        const z = Math.sin(angle) * 15.7
        return (
          <group key={index} position={[0, y, z]} rotation={[angle, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[28, 0.44, 0.54]} />
              <meshStandardMaterial color={index % 2 === 0 ? METAL_DARK : '#455159'} metalness={0.82} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[28, 0.08, 0.18]} />
              <meshBasicMaterial color={index % 2 === 0 ? '#e88a32' : '#6dcce4'} toneMapped={false} />
            </mesh>
          </group>
        )
      })}

      {trussAngles.map((angle, index) => {
        const nextAngle = angle + Math.PI / 10
        const start = new Vector3(-13.5, Math.cos(angle) * 15.7, Math.sin(angle) * 15.7)
        const end = new Vector3(13.5, Math.cos(nextAngle) * 15.7, Math.sin(nextAngle) * 15.7)
        return (
          <BeamBetween
            key={index}
            start={start}
            end={end}
            radius={0.085}
            color={index % 3 === 0 ? '#9b7846' : '#59646a'}
            roughness={0.36}
          />
        )
      })}

      {[-13.5, 13.5].flatMap((x) =>
        [0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, index) => (
          <DockClamp key={`${x}-${angle}`} x={x} angle={angle} index={index} />
        )),
      )}
    </SelectableGroup>
  )
}

function RotatingDrydockRing() {
  const spin = useRef<Group>(null)
  const { state } = useSimulation()
  const nodes = Array.from({ length: 18 }, (_, index) => (index / 18) * Math.PI * 2)

  useFrame((_, delta) => {
    if (!spin.current || state.paused) return
    spin.current.rotation.x += delta * 0.055 * state.speed
  })

  return (
    <group ref={spin}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <torusGeometry args={[17.25, 0.82, 16, 96]} />
          <meshStandardMaterial color="#414d53" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh>
          <torusGeometry args={[17.25, 0.28, 10, 96]} />
          <meshStandardMaterial
            color="#ca7d32"
            emissive="#8d3e12"
            emissiveIntensity={0.32}
            metalness={0.65}
            roughness={0.28}
          />
        </mesh>
      </group>
      {nodes.map((angle, index) => {
        const y = Math.cos(angle) * 17.25
        const z = Math.sin(angle) * 17.25
        return (
          <group key={index} position={[0, y, z]} rotation={[angle, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.1, 1.25, 1.05]} />
              <meshStandardMaterial
                color={index % 3 === 0 ? SAFETY_ORANGE : METAL_DARK}
                metalness={0.72}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <boxGeometry args={[1.5, 0.1, 0.32]} />
              <meshBasicMaterial color={index % 2 === 0 ? '#ffb24a' : '#62d8ff'} toneMapped={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function DockClamp({ x, angle, index }: { x: number; angle: number; index: number }) {
  const { state } = useSimulation()
  const extension = 0.5 + Math.sin(state.orbitalTime * 0.13 + index) * 0.08
  return (
    <group position={[x, Math.cos(angle) * 14.8, Math.sin(angle) * 14.8]} rotation={[angle, 0, 0]}>
      <mesh position={[0, -1.8, 0]}>
        <boxGeometry args={[2.1, 3.8, 1.7]} />
        <meshStandardMaterial color="#3e4a50" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[0, -4.2 - extension, 0]}>
        <boxGeometry args={[1.35, 4.3 + extension, 1.2]} />
        <meshStandardMaterial color={SAFETY_ORANGE} metalness={0.64} roughness={0.34} />
      </mesh>
      <mesh position={[0, -6.35 - extension, 0]}>
        <boxGeometry args={[2.7, 0.65, 1.9]} />
        <meshStandardMaterial color="#737e82" metalness={0.76} roughness={0.3} />
      </mesh>
      <WarningBeacon position={[0, 0.78, 0]} phase={index * 0.7} withLight={index === 0} />
    </group>
  )
}

function StarshipHull() {
  const { state } = useSimulation()
  const completion = state.assemblyProgress / 100
  return (
    <SelectableGroup
      object={{
        id: 'starship-aurora',
        kind: 'starship',
        name: 'AURORA // BUILD 07',
        status: 'Primary hull closure',
        description: 'Long-range fusion survey vessel undergoing hull closure, drive integration, and avionics commissioning.',
      }}
      highlightRadius={14.8}
      labelOffset={[3, 9, 0]}
    >
      <group rotation={[0, 0, 0]}>
        <mesh position={[4.7, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[5.15, 5.45, 13.2, 48, 4, false, 0.28, Math.PI * 1.72]} />
          <meshStandardMaterial color="#8d999d" metalness={0.88} roughness={0.24} side={DoubleSide} />
        </mesh>
        <mesh position={[-3.9, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[5.45, 5.62, 4.7, 44, 2, false, 0.05, Math.PI * 1.34]} />
          <meshStandardMaterial color="#6f7b80" metalness={0.9} roughness={0.26} side={DoubleSide} />
        </mesh>
        <mesh position={[12.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[5.15, 6.4, 48, 3, false, 0.18, Math.PI * 1.78]} />
          <meshStandardMaterial color="#aab3b4" metalness={0.86} roughness={0.22} side={DoubleSide} />
        </mesh>

        <mesh position={[-8.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[2.1, 2.1, 20, 24]} />
          <meshStandardMaterial color="#353f46" metalness={0.88} roughness={0.28} />
        </mesh>

        {[-8.5, -6.3, -4.1, -1.9, 0.3, 2.5, 4.7, 6.9, 9.1].map((x, index) => (
          <group key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <torusGeometry args={[index < 3 ? 5.55 : 5.22, 0.18, 8, 40]} />
              <meshStandardMaterial
                color={index % 3 === 0 ? '#c28442' : '#59666c'}
                metalness={0.82}
                roughness={0.29}
              />
            </mesh>
          </group>
        ))}

        {Array.from({ length: 8 }, (_, index) => {
          const angle = (index / 8) * Math.PI * 2
          return (
            <BeamBetween
              key={index}
              start={[-9.2, Math.cos(angle) * 5.5, Math.sin(angle) * 5.5]}
              end={[-3.7, Math.cos(angle + 0.35) * 5.5, Math.sin(angle + 0.35) * 5.5]}
              radius={0.11}
              color={index % 2 === 0 ? '#77858b' : '#b16c31'}
            />
          )
        })}

        <mesh position={[3.8, -1.4, -4.95]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[8.2, 0.34, 1.15]} />
          <meshStandardMaterial
            color="#142633"
            emissive="#3bb4dc"
            emissiveIntensity={0.8}
            metalness={0.48}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[10.7, 1.15, -4.7]} rotation={[0.18, 0.08, -0.05]}>
          <boxGeometry args={[2.4, 1.35, 0.18]} />
          <meshStandardMaterial
            color="#102436"
            emissive="#2d91bd"
            emissiveIntensity={0.55}
            metalness={0.42}
            roughness={0.22}
          />
        </mesh>

        <EngineCluster />
        <HullDetails completion={completion} />
      </group>
    </SelectableGroup>
  )
}

function EngineCluster() {
  const engineOffsets: Array<[number, number]> = [
    [-2.5, -2.5],
    [-2.5, 2.5],
    [2.5, -2.5],
    [2.5, 2.5],
  ]
  return (
    <group position={[-13.1, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[5.6, 5.6, 2.2, 40]} />
        <meshStandardMaterial color="#414c52" metalness={0.9} roughness={0.26} />
      </mesh>
      {engineOffsets.map(([y, z], index) => (
        <group key={index} position={[-1.65, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <coneGeometry args={[1.25, 3.2, 28, 1, true]} />
            <meshStandardMaterial color="#5c6262" metalness={0.92} roughness={0.2} side={DoubleSide} />
          </mesh>
          <mesh position={[0, -1.1, 0]}>
            <coneGeometry args={[0.55, 1.6, 20]} />
            <meshBasicMaterial
              color={index % 2 === 0 ? '#6fddff' : '#ff9c42'}
              transparent
              opacity={0.34}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function HullDetails({ completion }: { completion: number }) {
  const panelPositions = [
    [-1.6, 3.8, 3.8],
    [1.1, -4.4, 2.8],
    [5.5, 4.3, -2.7],
    [8.3, -3.4, -3.9],
  ] as Array<[number, number, number]>
  return (
    <>
      {panelPositions.map((position, index) => (
        <group key={index} position={position} rotation={[0, 0, index * 0.9]}>
          <mesh>
            <boxGeometry args={[2.4, 0.24, 1.6]} />
            <meshStandardMaterial
              color={index / panelPositions.length < completion ? '#738085' : '#b46132'}
              metalness={0.78}
              roughness={0.3}
            />
          </mesh>
          {index / panelPositions.length >= completion && (
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[1.9, 0.06, 0.08]} />
              <meshBasicMaterial color="#ffae3f" toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {Array.from({ length: 22 }, (_, index) => {
        const x = -8 + (index % 11) * 1.9
        const angle = (index % 6) * (Math.PI * 2) / 6 + (index > 10 ? 0.35 : 0)
        return (
          <mesh key={index} position={[x, Math.cos(angle) * 5.4, Math.sin(angle) * 5.4]}>
            <boxGeometry args={[0.42, 0.18, 0.18]} />
            <meshBasicMaterial color={index % 4 === 0 ? '#ffbf4a' : '#78e8ff'} toneMapped={false} />
          </mesh>
        )
      })}
    </>
  )
}

function GantryCranes() {
  return (
    <>
      <GantryCrane index={0} x={-7.5} />
      <GantryCrane index={1} x={5.8} />
    </>
  )
}

function GantryCrane({ index, x }: { index: number; x: number }) {
  const trolley = useRef<Group>(null)
  const hook = useRef<Group>(null)
  const { state } = useSimulation()

  useFrame(() => {
    const cycle = state.orbitalTime * (0.12 + index * 0.015) + index * 3
    if (trolley.current) trolley.current.position.z = Math.sin(cycle) * 8.5
    if (hook.current) hook.current.position.y = -3.8 - (Math.sin(cycle * 0.63) * 0.5 + 0.5) * 5.5
  })

  return (
    <SelectableGroup
      object={{
        id: `gantry-${index}`,
        kind: 'robotic-arm',
        name: `GANTRY CRANE ${index + 1}`,
        status: 'Automated lift cycle',
        index,
        description: 'Rail-mounted heavy lift gantry positioning hull plates and internal propulsion modules.',
      }}
      position={[x, 0, 0]}
      highlightRadius={10.5}
      labelOffset={[0, 16.5, 0]}
    >
      <mesh position={[0, 14.2, 0]} castShadow>
        <boxGeometry args={[1.1, 1.2, 23]} />
        <meshStandardMaterial color="#747d7d" metalness={0.82} roughness={0.3} />
      </mesh>
      {[-11.2, 11.2].map((z) => (
        <group key={z} position={[0, 7.1, z]}>
          <mesh>
            <boxGeometry args={[1, 14.2, 0.85]} />
            <meshStandardMaterial color="#3c474d" metalness={0.8} roughness={0.33} />
          </mesh>
          {Array.from({ length: 5 }, (_, brace) => (
            <BeamBetween
              key={brace}
              start={[-0.55, -6.3 + brace * 3.1, -0.45]}
              end={[0.55, -3.3 + brace * 3.1, 0.45]}
              radius={0.05}
              color="#c77a35"
            />
          ))}
        </group>
      ))}
      <group ref={trolley} position={[0, 13.25, 0]}>
        <mesh>
          <boxGeometry args={[1.8, 1.15, 2.1]} />
          <meshStandardMaterial color={INDUSTRIAL_YELLOW} metalness={0.65} roughness={0.35} />
        </mesh>
        <group ref={hook} position={[0, -6, 0]}>
          <BeamBetween start={[0, 6.3, 0]} end={[0, 0.1, 0]} radius={0.035} color="#9ca2a2" />
          <mesh position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.52, 0.12, 10, 24, Math.PI * 1.4]} />
            <meshStandardMaterial color="#d18b32" metalness={0.7} roughness={0.3} />
          </mesh>
          <WarningBeacon position={[0, 0.34, 0]} phase={index} withLight={index === 0} />
        </group>
      </group>
    </SelectableGroup>
  )
}

function RoboticArmArray() {
  const arms = [
    { x: -8.5, angle: 0.2 },
    { x: -3, angle: Math.PI * 0.55 },
    { x: 4.2, angle: Math.PI },
    { x: 9.4, angle: Math.PI * 1.45 },
  ]
  return (
    <>
      {arms.map((arm, index) => (
        <RoboticArm key={index} index={index} x={arm.x} angle={arm.angle} />
      ))}
    </>
  )
}

function RoboticArm({ index, x, angle }: { index: number; x: number; angle: number }) {
  const shoulder = useRef<Group>(null)
  const elbow = useRef<Group>(null)
  const wrist = useRef<Group>(null)
  const { state } = useSimulation()
  const overloaded = state.modifiers.overloadUntil > state.orbitalTime

  useFrame(() => {
    const t = state.orbitalTime * (overloaded ? 0.08 : 0.24) + index * 1.9
    if (shoulder.current) shoulder.current.rotation.z = -0.16 + Math.sin(t) * 0.34
    if (elbow.current) elbow.current.rotation.z = 0.62 + Math.sin(t * 1.31 + 0.8) * 0.42
    if (wrist.current) wrist.current.rotation.y = t * 1.4
  })

  const welding = Math.sin(state.orbitalTime * 2.4 + index * 1.7) > 0.22 && !overloaded
  return (
    <SelectableGroup
      object={{
        id: `robotic-arm-${index}`,
        kind: 'robotic-arm',
        name: `ARMATURE R-${index + 1}`,
        status: welding ? 'Welding hull seam' : overloaded ? 'Load-shed hold' : 'Repositioning',
        index,
        description: 'Seven-axis vacuum-rated fabrication arm with tool-changing weld and fastener head.',
      }}
      position={[x, Math.cos(angle) * 12.4, Math.sin(angle) * 12.4]}
      rotation={[angle, 0, 0]}
      highlightRadius={5.7}
      labelOffset={[0, 2.6, 0]}
    >
      <mesh>
        <cylinderGeometry args={[1.05, 1.25, 1.1, 24]} />
        <meshStandardMaterial color="#59656a" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.72, 0]}>
        <sphereGeometry args={[0.74, 20, 14]} />
        <meshStandardMaterial color={SAFETY_ORANGE} metalness={0.72} roughness={0.3} />
      </mesh>
      <group ref={shoulder} position={[0, -0.76, 0]}>
        <mesh position={[0, -2.05, 0]}>
          <boxGeometry args={[0.82, 4.1, 1]} />
          <meshStandardMaterial color="#899296" metalness={0.84} roughness={0.25} />
        </mesh>
        <mesh position={[0, -4.08, 0]}>
          <sphereGeometry args={[0.7, 18, 14]} />
          <meshStandardMaterial color="#d17935" metalness={0.68} roughness={0.32} />
        </mesh>
        <group ref={elbow} position={[0, -4.08, 0]}>
          <mesh position={[0, -1.7, 0]}>
            <boxGeometry args={[0.62, 3.4, 0.76]} />
            <meshStandardMaterial color="#6f7b7f" metalness={0.84} roughness={0.26} />
          </mesh>
          <group ref={wrist} position={[0, -3.45, 0]}>
            <mesh>
              <cylinderGeometry args={[0.46, 0.58, 0.9, 16]} />
              <meshStandardMaterial color="#303a40" metalness={0.86} roughness={0.24} />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <coneGeometry args={[0.35, 0.72, 12]} />
              <meshStandardMaterial
                color={welding ? '#f2c55d' : '#697378'}
                emissive={welding ? '#ff641c' : '#000000'}
                emissiveIntensity={welding ? 2.5 : 0}
                metalness={0.7}
                roughness={0.28}
              />
            </mesh>
            {welding && index === 0 && <pointLight position={[0, -0.95, 0]} color="#ff9a38" intensity={7} distance={4} decay={2} />}
          </group>
        </group>
      </group>
    </SelectableGroup>
  )
}

function CargoStorage() {
  const containerColors = ['#a75332', '#c48a38', '#3f727c', '#596068', '#8a6638']
  return (
    <SelectableGroup
      object={{
        id: 'cargo-bay-alpha',
        kind: 'module',
        name: 'CARGO BAY ALPHA',
        status: '8 pallets queued',
        description: 'Pressurized component stores and standardized orbital freight container rack.',
      }}
      position={[-17.5, 8.3, 10.5]}
      highlightRadius={6.8}
      labelOffset={[0, 5.3, 0]}
    >
      <mesh position={[0, -2.2, 0]}>
        <boxGeometry args={[10.5, 0.55, 7.5]} />
        <meshStandardMaterial color="#38434a" metalness={0.8} roughness={0.34} />
      </mesh>
      {Array.from({ length: 15 }, (_, index) => {
        const column = index % 5
        const row = Math.floor(index / 5)
        return (
          <group key={index} position={[-4 + column * 2, -1.25 + row * 1.55, (column % 2) * 2.5 - 1.25]}>
            <mesh castShadow>
              <boxGeometry args={[1.7, 1.25, 2.2]} />
              <meshStandardMaterial
                color={containerColors[index % containerColors.length]}
                metalness={0.58}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0, 0, 1.12]}>
              <boxGeometry args={[1.25, 0.08, 0.03]} />
              <meshBasicMaterial color={index % 3 === 0 ? '#f4c057' : '#85e8ff'} toneMapped={false} />
            </mesh>
          </group>
        )
      })}
      <WarningBeacon position={[-5, -1.55, -3.2]} phase={0.3} />
      <WarningBeacon position={[5, -1.55, 3.2]} phase={1.5} />
    </SelectableGroup>
  )
}

function FuelFarm() {
  const positions: Array<[number, number, number]> = [
    [-14.5, -10.7, 9.5],
    [-10.8, -11.5, 10.8],
    [-14.2, -9.8, 13.2],
  ]
  return (
    <SelectableGroup
      object={{
        id: 'fuel-farm',
        kind: 'module',
        name: 'CRYOGENIC FARM',
        status: 'Transfer manifold secured',
        description: 'Shielded hydrogen, deuterium, and reaction-mass storage with active boiloff capture.',
      }}
      highlightRadius={7.2}
      labelOffset={[-12, -4, 12]}
    >
      {positions.map((position, index) => (
        <group key={index} position={position} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <capsuleGeometry args={[1.3, 4.3, 12, 24]} />
            <meshStandardMaterial
              color={index === 1 ? '#d0d2c8' : '#88979c'}
              metalness={0.77}
              roughness={0.3}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.38, 0.1, 8, 24]} />
            <meshStandardMaterial color="#d67635" metalness={0.62} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {positions.slice(0, 2).map((position, index) => (
        <BeamBetween
          key={index}
          start={position}
          end={positions[index + 1]}
          radius={0.12}
          color="#b0773e"
        />
      ))}
    </SelectableGroup>
  )
}

function PowerWings() {
  const wingA = useRef<Group>(null)
  const wingB = useRef<Group>(null)
  const { state } = useSimulation()

  useFrame(() => {
    const tracking = Math.sin(state.orbitalTime * 0.012) * 0.18
    if (wingA.current) wingA.current.rotation.x = -0.1 + tracking
    if (wingB.current) wingB.current.rotation.x = 0.1 - tracking
  })

  return (
    <SelectableGroup
      object={{
        id: 'solar-wing-beta',
        kind: 'solar-array',
        name: 'SOLAR WING BETA',
        status: 'Sun tracking',
        description: 'High-area photovoltaic wing feeding the fabrication bus through dual redundant rotary couplers.',
      }}
      highlightRadius={24}
      labelOffset={[-4, 10, 25]}
    >
      <BeamBetween start={[-5, 0, 14.5]} end={[-5, 0, 22]} radius={0.28} color="#6f7c82" />
      <BeamBetween start={[-5, 0, -14.5]} end={[-5, 0, -22]} radius={0.28} color="#6f7c82" />
      <group ref={wingA} position={[-5, 0, 23.5]}>
        {[-15.3, -5.1, 5.1, 15.3].map((x, index) => (
          <SolarPanel key={index} width={9.7} height={5.2} position={[x, 0, 0]} />
        ))}
      </group>
      <group ref={wingB} position={[-5, 0, -23.5]} rotation={[0, Math.PI, 0]}>
        {[-15.3, -5.1, 5.1, 15.3].map((x, index) => (
          <SolarPanel key={index} width={9.7} height={5.2} position={[x, 0, 0]} />
        ))}
      </group>
    </SelectableGroup>
  )
}

function RadiatorBank() {
  return (
    <>
      {[0, 1, 2, 3].map((index) => (
        <RadiatorPanel key={index} index={index} />
      ))}
    </>
  )
}

function RadiatorPanel({ index }: { index: number }) {
  const panel = useRef<Group>(null)
  const { state } = useSimulation()
  const side = index % 2 === 0 ? 1 : -1
  const x = -6 + Math.floor(index / 2) * 12
  const thermal = state.thermalRisk / 100

  useFrame(() => {
    if (!panel.current) return
    const target = side * (0.25 + thermal * 0.48)
    panel.current.rotation.z = MathUtils.lerp(panel.current.rotation.z, target, 0.04)
  })

  const heatColor = new Color('#70311f').lerp(new Color('#ff5a2c'), Math.max(0, thermal - 0.35) * 1.4)
  return (
    <SelectableGroup
      object={{
        id: `radiator-${index}`,
        kind: 'radiator',
        name: `RADIATOR LOOP ${String.fromCharCode(65 + index)}`,
        status: state.modifiers.coolantLeakUntil > state.orbitalTime && index === 1 ? 'Loop isolated' : 'Rejecting heat',
        index,
        description: 'Deployable ammonia loop radiator panel serving weld cells and shipyard power conditioning systems.',
      }}
      position={[x, -13.8, side * 6.2]}
      highlightRadius={5.5}
      labelOffset={[0, -5.5, 0]}
    >
      <group ref={panel}>
        <BeamBetween start={[0, 0, 0]} end={[0, -2.8, 0]} radius={0.16} color="#6f7779" />
        <mesh position={[0, -5.3, 0]}>
          <boxGeometry args={[8.2, 5.2, 0.16]} />
          <meshStandardMaterial
            color={heatColor}
            emissive={heatColor}
            emissiveIntensity={0.2 + thermal * 1.4}
            metalness={0.44}
            roughness={0.38}
            side={DoubleSide}
          />
        </mesh>
        {Array.from({ length: 9 }, (_, line) => (
          <mesh key={line} position={[-3.8 + line * 0.95, -5.3, 0.11]}>
            <boxGeometry args={[0.06, 4.7, 0.05]} />
            <meshBasicMaterial color="#d9a15c" transparent opacity={0.62} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </SelectableGroup>
  )
}

function DockingBerths() {
  return (
    <>
      <group position={[1.5, -2.8, -18.7]}>
        <mesh>
          <cylinderGeometry args={[3.1, 3.1, 1.1, 32]} />
          <meshStandardMaterial color="#4e5a60" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <torusGeometry args={[3.15, 0.24, 10, 36]} />
          <meshStandardMaterial
            color="#d17b36"
            emissive="#7a3210"
            emissiveIntensity={0.55}
            metalness={0.7}
            roughness={0.28}
          />
        </mesh>
      </group>
      <BeamBetween start={[1.5, -2.8, -15.5]} end={[1.5, -2.8, -18.2]} radius={0.42} color="#58656c" />
      <group position={[-8, 9.6, -13.3]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[2.4, 2.4, 1, 32]} />
          <meshStandardMaterial color="#465158" metalness={0.82} roughness={0.3} />
        </mesh>
      </group>
    </>
  )
}

function EVAWorkers() {
  const workers = [
    { position: [-2, 5.9, 1.8], rotation: [0.2, 0, 1.2] },
    { position: [4.8, -5.7, 0.8], rotation: [0, 0.4, -1.1] },
    { position: [8.6, 3.1, -4.7], rotation: [0.3, -0.2, 0.4] },
    { position: [-7.3, -1.6, 5.8], rotation: [0.2, 0.4, 0.2] },
    { position: [1.2, 6.3, -1.4], rotation: [0.1, 0.7, 1.5] },
  ] as Array<{ position: [number, number, number]; rotation: [number, number, number] }>
  return (
    <>
      {workers.map((worker, index) => (
        <EVAWorker key={index} index={index} {...worker} />
      ))}
    </>
  )
}

function EVAWorker({
  index,
  position,
  rotation,
}: {
  index: number
  position: [number, number, number]
  rotation: [number, number, number]
}) {
  const root = useRef<Group>(null)
  const { state } = useSimulation()
  useFrame(() => {
    if (!root.current) return
    root.current.position.y = position[1] + Math.sin(state.orbitalTime * 0.45 + index) * 0.08
    root.current.rotation.z = rotation[2] + Math.sin(state.orbitalTime * 0.2 + index) * 0.04
  })

  return (
    <SelectableGroup
      object={{
        id: `eva-worker-${index}`,
        kind: 'worker',
        name: `EVA TECH ${String(index + 1).padStart(2, '0')}`,
        status: index % 2 === 0 ? 'Tethered inspection' : 'Fastener verification',
        index,
        description: 'Human EVA specialist monitoring autonomous work and completing close-access quality checks.',
      }}
      ref={root}
      position={position}
      rotation={rotation}
      scale={0.65}
      highlightRadius={0.75}
      labelOffset={[0, 1.4, 0]}
    >
      <mesh position={[0, 0.58, 0]}>
        <sphereGeometry args={[0.23, 16, 12]} />
        <meshStandardMaterial
          color="#e9e5d8"
          emissive="#7abed0"
          emissiveIntensity={0.18}
          metalness={0.18}
          roughness={0.42}
        />
      </mesh>
      <mesh>
        <capsuleGeometry args={[0.25, 0.64, 8, 12]} />
        <meshStandardMaterial color="#ded8c8" metalness={0.25} roughness={0.46} />
      </mesh>
      <mesh position={[0, 0.62, -0.17]}>
        <boxGeometry args={[0.29, 0.16, 0.08]} />
        <meshStandardMaterial color="#1f3a4f" emissive="#4ac8e8" emissiveIntensity={0.7} />
      </mesh>
      <BeamBetween start={[0.15, -0.2, 0]} end={[0.55, -0.7, 0.05]} radius={0.035} color="#d9d4c4" />
      <BeamBetween start={[-0.15, -0.2, 0]} end={[-0.55, -0.7, -0.05]} radius={0.035} color="#d9d4c4" />
    </SelectableGroup>
  )
}

function StationLights() {
  const points = [
    [-13.5, 15.9, 0],
    [13.5, -15.9, 0],
    [-13.5, 0, 15.9],
    [13.5, 0, -15.9],
    [0, 17.9, 0],
    [0, -17.9, 0],
  ] as Array<[number, number, number]>
  return (
    <>
      {points.map((position, index) => (
        <group key={index} position={position}>
          <mesh>
            <sphereGeometry args={[0.17, 10, 8]} />
            <meshBasicMaterial color={index % 2 === 0 ? '#ff9f3b' : '#6de8ff'} toneMapped={false} />
          </mesh>
          {index < 2 && (
            <pointLight
              color={index % 2 === 0 ? '#ff8d32' : '#53cce8'}
              intensity={1.2}
              distance={6}
              decay={2}
            />
          )}
        </group>
      ))}
      {assemblyNodes.map((node, index) => (
        <Line
          key={index}
          points={[node.clone().multiplyScalar(1.08), node.clone().multiplyScalar(1.25)]}
          color={index % 2 === 0 ? '#f2b04f' : '#65dcef'}
          lineWidth={1}
          transparent
          opacity={0.65}
        />
      ))}
    </>
  )
}
