import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  Vector3,
} from 'three'
import { useSimulation } from '../simulation/SimulationContext'
import {
  assemblyNodes,
  cargoApproachCurve,
  DRONE_COUNT,
  droneRoutes,
  getCargoState,
  getDronePosition,
} from './sceneData'

export function OperationalOverlays({ lowQuality = false }: { lowQuality?: boolean }) {
  const { state } = useSimulation()
  return (
    <group>
      {state.overlays.routes && <DroneRouteOverlay lowQuality={lowQuality} />}
      {state.overlays.power && <PowerGridOverlay />}
      {state.overlays.assembly && <AssemblyOverlay />}
      {state.overlays.thermal && <ThermalOverlay />}
      {state.overlays.collision && <CollisionOverlay />}
      {state.overlays.docking && <DockingOverlay />}
    </group>
  )
}

function DroneRouteOverlay({ lowQuality }: { lowQuality: boolean }) {
  return (
    <group>
      {droneRoutes.slice(0, lowQuality ? 4 : droneRoutes.length).map((curve, index) => (
        <Line
          key={index}
          points={curve.getPoints(52)}
          color={index % 3 === 0 ? '#6ce1ff' : index % 3 === 1 ? '#f6b84d' : '#7fe29a'}
          transparent
          opacity={0.18}
          lineWidth={0.55}
          dashed
          dashSize={0.45}
          gapSize={0.32}
        />
      ))}
    </group>
  )
}

const powerCurves = [
  new CatmullRomCurve3([
    new Vector3(-35, 0, 23.5),
    new Vector3(-20, 3, 20),
    new Vector3(-8, 4, 15),
    new Vector3(-5, 2, 8),
    new Vector3(0, 0, 0),
  ]),
  new CatmullRomCurve3([
    new Vector3(25, 0, -23.5),
    new Vector3(14, -2, -20),
    new Vector3(3, -4, -14),
    new Vector3(-2, -3, -7),
    new Vector3(0, 0, 0),
  ]),
  new CatmullRomCurve3([
    new Vector3(0, 0, 0),
    new Vector3(-4, 4, 0),
    new Vector3(3, 5.5, 1),
    new Vector3(9, 3, 0),
  ]),
]

function PowerGridOverlay() {
  const { state } = useSimulation()
  const color = state.powerLoad > 90 ? '#ff4f34' : state.powerLoad > 78 ? '#ffb441' : '#60e6ff'
  return (
    <group>
      {powerCurves.map((curve, index) => (
        <group key={index}>
          <Line points={curve.getPoints(48)} color={color} lineWidth={2.2} transparent opacity={0.44} />
          <PowerPulse curve={curve} index={index} color={color} />
          <PowerPulse curve={curve} index={index + 3} color={color} />
        </group>
      ))}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[6.2, 0.08, 8, 56]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <Html position={[0, 7.2, 0]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
        <div className="scene-data-tag power">
          <span>FABRICATION BUS</span>
          <strong>{state.powerLoad.toFixed(0)}% LOAD</strong>
        </div>
      </Html>
    </group>
  )
}

function PowerPulse({ curve, index, color }: { curve: CatmullRomCurve3; index: number; color: string }) {
  const root = useRef<Group>(null)
  const { state } = useSimulation()
  useFrame(() => {
    if (!root.current) return
    const phase = ((state.orbitalTime * 0.22 + index * 0.27) % 1 + 1) % 1
    root.current.position.copy(curve.getPointAt(phase))
  })
  return (
    <group ref={root}>
      <mesh>
        <sphereGeometry args={[0.19, 10, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  )
}

function AssemblyOverlay() {
  const { state } = useSimulation()
  return (
    <group>
      {assemblyNodes.map((node, index) => {
        const complete = index / assemblyNodes.length < state.assemblyProgress / 100
        return (
          <group key={index} position={node}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.05, 8, 32]} />
              <meshBasicMaterial
                color={complete ? '#71e4a0' : '#ffb44d'}
                transparent
                opacity={0.75}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.11, 10, 8]} />
              <meshBasicMaterial color={complete ? '#71e4a0' : '#ffb44d'} toneMapped={false} />
            </mesh>
            <Html position={[0, 1, 0]} center distanceFactor={15} style={{ pointerEvents: 'none' }}>
              <div className={`scene-node-label ${complete ? 'complete' : 'active'}`}>
                <span>{complete ? 'SEALED' : 'ACTIVE NODE'}</span>
                <strong>H-{14 + index}</strong>
              </div>
            </Html>
          </group>
        )
      })}
      <mesh position={[1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[5.85, 5.85, 22, 32, 1, true]} />
        <meshBasicMaterial color="#6ee6ff" wireframe transparent opacity={0.075} depthWrite={false} />
      </mesh>
    </group>
  )
}

function ThermalOverlay() {
  const { state } = useSimulation()
  const thermal = state.thermalRisk / 100
  const color = new Color('#f6aa38').lerp(new Color('#ff352a'), Math.max(0, thermal - 0.45) * 1.8)
  return (
    <group>
      <mesh position={[1.5, 0, 0]} scale={[14, 6.8, 6.8]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.035 + thermal * 0.06}
          wireframe
          depthWrite={false}
        />
      </mesh>
      {[
        [-6, -19.1, 6.2],
        [-6, -19.1, -6.2],
        [6, -19.1, 6.2],
        [6, -19.1, -6.2],
      ].map((position, index) => (
        <group key={index} position={position as [number, number, number]}>
          <mesh scale={[5, 3.6, 1.1]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.07 + thermal * 0.12}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          {index === 1 && state.modifiers.coolantLeakUntil > state.orbitalTime && (
            <Html position={[0, -3.1, 0]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
              <div className="scene-data-tag critical">
                <span>LOOP BETA</span>
                <strong>COOLANT LOSS</strong>
              </div>
            </Html>
          )}
        </group>
      ))}
      <Html position={[7, 7.8, 0]} center distanceFactor={19} style={{ pointerEvents: 'none' }}>
        <div className="scene-data-tag thermal">
          <span>THERMAL INDEX</span>
          <strong>{state.thermalRisk.toFixed(0)} / 100</strong>
        </div>
      </Html>
    </group>
  )
}

function CollisionOverlay() {
  const { state } = useSimulation()
  const dronePositions = useMemo(() => Array.from({ length: DRONE_COUNT }, () => new Vector3()), [])
  const delayed = state.modifiers.dockingDelayUntil > state.orbitalTime
  const cargo = getCargoState(state.orbitalTime, delayed)
  return (
    <group>
      {dronePositions.map((position, index) => {
        getDronePosition(index, state.orbitalTime, position)
        return (
          <mesh key={index} position={position}>
            <sphereGeometry args={[1.55, 12, 8]} />
            <meshBasicMaterial color="#ffb548" wireframe transparent opacity={0.22} depthWrite={false} />
          </mesh>
        )
      })}
      <mesh position={cargo.position} scale={[5.4, 5.4, 6.8]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color="#ff5a3c" wireframe transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh position={[1.5, 0, 0]} scale={[15.5, 7, 7]}>
        <sphereGeometry args={[1, 28, 16]} />
        <meshBasicMaterial color="#ffd15b" wireframe transparent opacity={0.09} depthWrite={false} />
      </mesh>
    </group>
  )
}

function DockingOverlay() {
  const { state } = useSimulation()
  const delayed = state.modifiers.dockingDelayUntil > state.orbitalTime
  const color = delayed ? '#ff6a3d' : '#71e7ff'
  const gates = [0.12, 0.28, 0.46, 0.64, 0.82]
  return (
    <group>
      <Line
        points={cargoApproachCurve.getPoints(80)}
        color={color}
        lineWidth={2.4}
        transparent
        opacity={0.55}
        dashed
        dashSize={0.8}
        gapSize={0.42}
      />
      {gates.map((t, index) => {
        const point = cargoApproachCurve.getPointAt(t)
        const tangent = cargoApproachCurve.getTangentAt(t)
        const yaw = Math.atan2(tangent.x, tangent.z)
        return (
          <group key={index} position={point} rotation={[Math.PI / 2, yaw, 0]}>
            <mesh>
              <torusGeometry args={[3.6 - index * 0.3, 0.045, 8, 40]} />
              <meshBasicMaterial color={color} transparent opacity={0.42} toneMapped={false} />
            </mesh>
            <Html position={[0, 3.9, 0]} center distanceFactor={25} style={{ pointerEvents: 'none' }}>
              <div className="scene-route-label">GATE {index + 1}</div>
            </Html>
          </group>
        )
      })}
      <Html position={[29, 10, -28]} center distanceFactor={28} style={{ pointerEvents: 'none' }}>
        <div className={`scene-data-tag ${delayed ? 'critical' : 'docking'}`}>
          <span>APPROACH CORRIDOR</span>
          <strong>{delayed ? 'HOLD ACTIVE' : 'CLEARED'}</strong>
        </div>
      </Html>
    </group>
  )
}
