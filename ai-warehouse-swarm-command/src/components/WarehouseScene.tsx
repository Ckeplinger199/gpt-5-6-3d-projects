import { Html, Line, OrbitControls } from '@react-three/drei'
import { TriangleAlert } from 'lucide-react'
import { Canvas, type ThreeEvent, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  CHARGER_POSITIONS,
  CROSS_Z,
  NAV_X,
  PACK_STATIONS,
  RACK_SEGMENTS,
  RECEIVING_DOCK,
  SHIPPING_DOCK,
  WAREHOUSE_DEPTH,
  WAREHOUSE_WIDTH,
} from '../simulation/layout'
import { useSimulation } from '../simulation/SimulationContext'
import type { ChargerState, RobotState, RobotStatus, Vec2 } from '../simulation/types'

const STATUS_COLORS: Record<RobotStatus, string> = {
  Picking: '#f2b84b',
  Delivering: '#48c9b0',
  Charging: '#77cf6d',
  Idle: '#8d9a91',
  Rerouting: '#ff8a4c',
  Blocked: '#ef5b5b',
}

const HTML_OVERLAY_Z_RANGE: [number, number] = [8, 1]

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}

function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}


function FloorMarkings() {
  const lineObject = useMemo(() => {
    const points: number[] = []
    const addSegment = (x1: number, z1: number, x2: number, z2: number) => {
      points.push(x1, 0.025, z1, x2, 0.025, z2)
    }

    for (const x of NAV_X) {
      for (let z = -17; z < 18; z += 2) addSegment(x, z, x, Math.min(z + 1.05, 18))
    }
    for (const z of CROSS_Z) {
      for (let x = -25; x < 25; x += 2) addSegment(x, z, Math.min(x + 1.05, 25), z)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    const material = new THREE.LineBasicMaterial({ color: '#617268', transparent: true, opacity: 0.48 })
    return new THREE.LineSegments(geometry, material)
  }, [])

  return <primitive object={lineObject} />
}

function DirectionArrows() {
  const arrowShape = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0.34)
    shape.lineTo(0.24, -0.05)
    shape.lineTo(0.09, -0.05)
    shape.lineTo(0.09, -0.34)
    shape.lineTo(-0.09, -0.34)
    shape.lineTo(-0.09, -0.05)
    shape.lineTo(-0.24, -0.05)
    shape.closePath()
    return shape
  }, [])

  const arrows = [
    ...[-18, -6, 6, 18].map((x) => ({ x, z: 0, rotation: -Math.PI / 2 })),
    ...[-18, -6, 6, 18].map((x) => ({ x, z: -14, rotation: Math.PI / 2 })),
    ...[-18, -6, 6, 18].map((x) => ({ x, z: 14, rotation: -Math.PI / 2 })),
  ]

  return (
    <group>
      {arrows.map((arrow, index) => (
        <mesh
          key={`${arrow.x}-${arrow.z}-${index}`}
          position={[arrow.x, 0.035, arrow.z]}
          rotation={[-Math.PI / 2, 0, arrow.rotation]}
        >
          <shapeGeometry args={[arrowShape]} />
          <meshBasicMaterial color="#d5aa46" transparent opacity={0.66} />
        </mesh>
      ))}
    </group>
  )
}

function ZoneLabel({ position, label, sublabel }: { position: [number, number, number]; label: string; sublabel: string }) {
  return (
    <Html
      position={position}
      center
      distanceFactor={14}
      occlude={false}
      zIndexRange={HTML_OVERLAY_Z_RANGE}
      style={{ pointerEvents: 'none' }}
    >
      <div className="scene-zone-label">
        <strong>{label}</strong>
        <span>{sublabel}</span>
      </div>
    </Html>
  )
}

function InventoryRack({ x, z, width, depth, id }: (typeof RACK_SEGMENTS)[number]) {
  const levels = [0.72, 1.62, 2.52, 3.42, 4.32]
  const slots = [-0.38, -0.18, 0.04, 0.25, 0.43].map((fraction) => fraction * depth)
  const binPalette = ['#b96a3a', '#c89a52', '#718574', '#607d7a', '#9b7450']

  return (
    <group position={[x, 0, z]}>
      {[-1, 1].flatMap((xSide) =>
        [-1, 1].map((zSide) => (
          <mesh key={`post-${xSide}-${zSide}`} position={[xSide * width * 0.48, 2.25, zSide * depth * 0.48]} castShadow>
            <boxGeometry args={[0.16, 4.5, 0.16]} />
            <meshStandardMaterial color="#4a5750" metalness={0.55} roughness={0.42} />
          </mesh>
        )),
      )}
      {levels.map((level) => (
        <mesh key={`shelf-${level}`} position={[0, level, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, 0.11, depth]} />
          <meshStandardMaterial color="#59645f" metalness={0.45} roughness={0.48} />
        </mesh>
      ))}
      {slots.flatMap((slotZ, slotIndex) =>
        levels.slice(0, 4).map((level, levelIndex) => {
          const occupied = (slotIndex + levelIndex + id.length) % 4 !== 0
          if (!occupied) return null
          const color = binPalette[(slotIndex * 2 + levelIndex + id.charCodeAt(id.length - 1)) % binPalette.length]
          return (
            <mesh
              key={`bin-${slotIndex}-${levelIndex}`}
              position={[((slotIndex + levelIndex) % 2 === 0 ? -1 : 1) * width * 0.24, level + 0.27, slotZ]}
            >
              <boxGeometry args={[width * 0.39, 0.46, depth * 0.16]} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
          )
        }),
      )}
      <mesh position={[0, 4.67, 0]} castShadow>
        <boxGeometry args={[width + 0.12, 0.14, depth + 0.1]} />
        <meshStandardMaterial color="#3d4943" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}

function PackingStation({ id, position, reducedMotion }: { id: string; position: Vec2; reducedMotion: boolean }) {
  const pulseRef = useRef<THREE.Mesh>(null)
  const phaseRef = useRef(position.x)
  useFrame((_, delta) => {
    if (!pulseRef.current) return
    phaseRef.current += delta * 2.2
    const material = pulseRef.current.material as THREE.MeshStandardMaterial
    material.emissiveIntensity = reducedMotion ? 0.55 : 0.55 + Math.sin(phaseRef.current) * 0.18
  })

  return (
    <group position={[position.x, 0, position.z]}>
      <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.25, 0.75, 1.65]} />
        <meshStandardMaterial color="#786b50" roughness={0.64} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <boxGeometry args={[3.5, 0.15, 1.78]} />
        <meshStandardMaterial color="#c0aa74" roughness={0.46} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.55, -0.38]} castShadow>
        <boxGeometry args={[0.88, 0.62, 0.12]} />
        <meshStandardMaterial color="#202b27" roughness={0.4} />
      </mesh>
      <mesh ref={pulseRef} position={[0, 1.55, -0.31]}>
        <planeGeometry args={[0.68, 0.42]} />
        <meshStandardMaterial color="#9ed4b2" emissive="#54b883" emissiveIntensity={0.65} />
      </mesh>
      <ZoneLabel position={[0, 2.45, 0]} label={id} sublabel="PACKING" />
    </group>
  )
}

function Dock({ position, label, accent }: { position: Vec2; label: string; accent: string }) {
  return (
    <group position={[position.x, 0, position.z]}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.2, 3.5]} />
        <meshStandardMaterial color={accent} roughness={0.72} />
      </mesh>
      {[-1.35, 0, 1.35].map((offset) => (
        <mesh key={offset} position={[offset, 0.42, 0]} castShadow>
          <boxGeometry args={[0.95, 0.62, 1.22]} />
          <meshStandardMaterial color="#8d6845" roughness={0.84} />
        </mesh>
      ))}
      <ZoneLabel position={[0, 2.2, 0]} label={label} sublabel="DOCK" />
    </group>
  )
}

function ChargerBay({ charger, reducedMotion }: { charger: ChargerState; reducedMotion: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ringRef.current && charger.active && !reducedMotion) {
      ringRef.current.rotation.z += delta * (charger.occupiedBy ? 1.8 : 0.45)
    }
  })
  const color = charger.active ? (charger.occupiedBy ? '#78d26b' : '#769f79') : '#e45b55'

  return (
    <group position={[charger.position.x, 0, charger.position.z]}>
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.05, 32]} />
        <meshStandardMaterial color={charger.active ? '#263c2d' : '#4a2524'} roughness={0.58} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.89, 24, 1, 0, Math.PI * 1.55]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.32, -0.95]} castShadow>
        <boxGeometry args={[0.48, 0.62, 0.3]} />
        <meshStandardMaterial color="#34423a" metalness={0.35} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.48, -1.12]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={charger.active ? 1.1 : 1.8} />
      </mesh>
    </group>
  )
}

function RestrictedArea() {
  return (
    <group position={[25.2, 0, -6]}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.3, 5.3]} />
        <meshStandardMaterial color="#5c3b2d" transparent opacity={0.66} />
      </mesh>
      {[-2.35, -1.2, 0, 1.2, 2.35].map((z, index) => (
        <mesh key={z} position={[0, 0.045, z]} rotation={[-Math.PI / 2, 0, index % 2 ? -0.55 : 0.55]}>
          <planeGeometry args={[3.05, 0.14]} />
          <meshBasicMaterial color="#d68a4c" transparent opacity={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0.6]} castShadow>
        <boxGeometry args={[1.9, 1, 1.25]} />
        <meshStandardMaterial color="#5f6862" roughness={0.75} />
      </mesh>
      <ZoneLabel position={[0, 2.0, 0]} label="RZ-04" sublabel="RESTRICTED" />
    </group>
  )
}

function BlockedAisles() {
  const { snapshot } = useSimulation()
  return (
    <group>
      {snapshot.blockedAisles.map((blocked) => (
        <group key={blocked.id}>
          <mesh position={[blocked.x, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.65, blocked.zMax - blocked.zMin]} />
            <meshBasicMaterial color="#d94d42" transparent opacity={0.16} depthWrite={false} />
          </mesh>
          {[blocked.zMin, blocked.zMax].map((z) => (
            <group key={z} position={[blocked.x, 0, z]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[2.2, 0.18, 0.22]} />
                <meshStandardMaterial color="#c94e3f" emissive="#8b241f" emissiveIntensity={0.45} />
              </mesh>
              {[-0.82, 0.82].map((offset) => (
                <mesh key={offset} position={[offset, 0.22, 0]} castShadow>
                  <boxGeometry args={[0.14, 0.44, 0.14]} />
                  <meshStandardMaterial color="#d7a24b" />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

function Heatmap() {
  const { snapshot } = useSimulation()
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const visibleCells = useMemo(
    () => snapshot.overlays.heatmap
      ? snapshot.heatCells.filter((cell) => cell.intensity > 0.13)
      : [],
    [snapshot.heatCells, snapshot.overlays.heatmap],
  )

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const matrix = new THREE.Matrix4()
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    const color = new THREE.Color()

    mesh.count = visibleCells.length
    visibleCells.forEach((cell, index) => {
      const size = 0.9 + cell.intensity * 1.55
      position.set(cell.position.x, 0.055, cell.position.z)
      scale.set(size, size, size)
      matrix.compose(position, quaternion, scale)
      mesh.setMatrixAt(index, matrix)
      color.setHSL(0.31 - cell.intensity * 0.31, 0.78, 0.52)
      mesh.setColorAt(index, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [visibleCells])

  if (!snapshot.overlays.heatmap) return null

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, 128]} frustumCulled={false}>
      <circleGeometry args={[1, 16]} />
      <meshBasicMaterial
        transparent
        opacity={0.2}
        depthWrite={false}
        vertexColors
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  )
}

function OverheadGrid() {
  const { snapshot } = useSimulation()
  const helper = useMemo(() => {
    const grid = new THREE.GridHelper(56, 28, '#9fc8ac', '#557063')
    const materials = Array.isArray(grid.material) ? grid.material : [grid.material]
    for (const material of materials) {
      material.transparent = true
      material.opacity = 0.13
      material.depthWrite = false
    }
    return grid
  }, [])
  if (!snapshot.overlays.grid) return null
  return <primitive object={helper} position={[0, 5.7, 0]} />
}

function RouteOverlays() {
  const { snapshot, engine } = useSimulation()
  const selectedPath = snapshot.selectedOrderId ? engine.getOrderHighlightPath(snapshot.selectedOrderId) : []
  const selectedOrder = snapshot.selectedOrderId
    ? snapshot.orders.find((order) => order.id === snapshot.selectedOrderId)
    : undefined

  return (
    <group>
      {snapshot.overlays.routes && snapshot.robots.map((robot) => {
        if (robot.route.length === 0) return null
        const points: [number, number, number][] = [
          [robot.position.x, 0.09, robot.position.z],
          ...robot.route.map((point): [number, number, number] => [point.x, 0.09, point.z]),
        ]
        const emphasized = robot.id === snapshot.selectedRobotId
        return (
          <Line
            key={`route-${robot.id}`}
            points={points}
            color={STATUS_COLORS[robot.status]}
            lineWidth={emphasized ? 3.2 : 1.15}
            transparent
            opacity={emphasized ? 0.95 : 0.32}
            dashed={!emphasized}
            dashScale={2.2}
            dashSize={0.35}
            gapSize={0.25}
          />
        )
      })}

      {snapshot.overlays.assignments && snapshot.robots.map((robot) => {
        if (!robot.orderId || !robot.goal) return null
        return (
          <Line
            key={`assignment-${robot.id}`}
            points={[
              [robot.position.x, 0.42, robot.position.z],
              [robot.goal.x, 0.42, robot.goal.z],
            ]}
            color="#f4cf72"
            lineWidth={1.35}
            transparent
            opacity={0.54}
            dashed
            dashScale={1.5}
            dashSize={0.22}
            gapSize={0.18}
          />
        )
      })}

      {selectedOrder && selectedPath.length > 0 && (
        <Line
          points={selectedPath.map((point): [number, number, number] => [point.x, 0.16, point.z])}
          color={selectedOrder.rush ? '#ff6b4a' : '#ffd66e'}
          lineWidth={4.4}
          transparent
          opacity={0.9}
        />
      )}
    </group>
  )
}

function RobotEntity({
  robotSnapshot,
  reducedMotion,
  onInspect,
}: {
  robotSnapshot: RobotState
  reducedMotion: boolean
  onInspect: () => void
}) {
  const { engine, snapshot, actions } = useSimulation()
  const robot = useMemo(
    () => engine.robots.find((candidate) => candidate.id === robotSnapshot.id)!,
    [engine, robotSnapshot.id],
  )
  const groupRef = useRef<THREE.Group>(null)
  const pulseRef = useRef<THREE.Mesh>(null)
  const pulsePhase = useRef(Number(robot.id.slice(-2)) * 0.3)
  const selected = snapshot.selectedRobotId === robot.id
  const color = STATUS_COLORS[robotSnapshot.status]

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.position.set(robot.position.x, 0.29, robot.position.z)
      groupRef.current.rotation.y = robot.heading
    }
    if (pulseRef.current) {
      pulsePhase.current += delta * 5
      const pulse = reducedMotion ? 1 : 1 + Math.sin(pulsePhase.current) * 0.12
      pulseRef.current.scale.setScalar(pulse)
      const material = pulseRef.current.material as THREE.MeshBasicMaterial
      material.opacity = robot.status === 'Rerouting' || robot.status === 'Blocked' ? 0.4 : 0
    }
  })

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    actions.selectRobot(robot.id)
    onInspect()
  }

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.62, 0.24, 20]} />
        <meshStandardMaterial color="#29332f" metalness={0.42} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.49, 0.54, 0.22, 20]} />
        <meshStandardMaterial color="#b9b7a9" metalness={0.3} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.315, 0.02]} castShadow>
        <boxGeometry args={[0.56, 0.12, 0.48]} />
        <meshStandardMaterial color="#545f58" metalness={0.38} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.43, 0.16]} castShadow>
        <cylinderGeometry args={[0.11, 0.15, 0.12, 14]} />
        <meshStandardMaterial color="#202a26" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.505, 0.16]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.54, -0.02, 0]} castShadow>
          <boxGeometry args={[0.13, 0.24, 0.3]} />
          <meshStandardMaterial color="#151b18" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, -0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.66, 0.74, 28]} />
        <meshBasicMaterial color={selected ? '#fff0a4' : color} transparent opacity={selected ? 0.92 : 0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={pulseRef} position={[0, -0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.94, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {snapshot.overlays.robotIds && (
        <Html
          position={[0, 0.92, 0]}
          center
          distanceFactor={10}
          zIndexRange={HTML_OVERLAY_Z_RANGE}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`robot-label ${selected ? 'is-selected' : ''}`}>{robot.id}</div>
        </Html>
      )}
      {snapshot.overlays.batteries && (
        <Html
          position={[0, 0.7, 0]}
          center
          distanceFactor={10}
          zIndexRange={HTML_OVERLAY_Z_RANGE}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`robot-battery ${robotSnapshot.battery < 20 ? 'is-low' : ''}`}>
            <span style={{ width: `${robotSnapshot.battery}%` }} />
          </div>
        </Html>
      )}
    </group>
  )
}

function WarehouseEnvironment({ reducedMotion }: { reducedMotion: boolean }) {
  const { snapshot } = useSimulation()
  return (
    <group>
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <boxGeometry args={[WAREHOUSE_WIDTH, 0.14, WAREHOUSE_DEPTH]} />
        <meshStandardMaterial color="#1f2722" roughness={0.92} />
      </mesh>

      <mesh position={[0, 0.005, 17.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[39, 4.6]} />
        <meshStandardMaterial color="#4b4937" transparent opacity={0.42} />
      </mesh>
      <mesh position={[0, 0.007, -17.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 4.8]} />
        <meshStandardMaterial color="#294231" transparent opacity={0.5} />
      </mesh>
      <mesh position={[-24, 0.01, 18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 4.2]} />
        <meshStandardMaterial color="#4f654f" transparent opacity={0.5} />
      </mesh>
      <mesh position={[24, 0.011, 18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 4.2]} />
        <meshStandardMaterial color="#735441" transparent opacity={0.52} />
      </mesh>

      <FloorMarkings />
      <DirectionArrows />
      <Heatmap />
      {RACK_SEGMENTS.map((rack) => <InventoryRack key={rack.id} {...rack} />)}
      {PACK_STATIONS.map((station) => <PackingStation key={station.id} {...station} reducedMotion={reducedMotion} />)}
      <Dock position={RECEIVING_DOCK} label="RECEIVING" accent="#48624c" />
      <Dock position={SHIPPING_DOCK} label="SHIPPING" accent="#755541" />
      {snapshot.chargers.map((charger) => <ChargerBay key={charger.id} charger={charger} reducedMotion={reducedMotion} />)}
      <RestrictedArea />
      <BlockedAisles />
      <OverheadGrid />

      <ZoneLabel position={[0, 5.5, -8]} label="STORAGE MATRIX" sublabel="AISLES 01–08" />
      <ZoneLabel position={[0, 2.5, -18]} label="CHARGE ROW" sublabel={`${CHARGER_POSITIONS.length} BAYS`} />
    </group>
  )
}

type OrbitControlApi = {
  target: THREE.Vector3
  update: () => void
}

function ResponsiveCamera({ resetToken }: { resetToken: number }) {
  const { camera, controls, size } = useThree()

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    let position: [number, number, number]
    let fov: number

    if (aspect < 0.62) {
      position = [53, 49, 53]
      fov = 52
    } else if (aspect < 0.9) {
      position = [52, 46, 52]
      fov = 48
    } else if (aspect > 2) {
      position = [31, 27, 31]
      fov = 44
    } else {
      position = [36, 31, 36]
      fov = 43
    }

    camera.position.set(...position)
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov
      camera.near = 0.1
      camera.far = 180
      camera.updateProjectionMatrix()
    }

    const orbitControls = controls as OrbitControlApi | null
    if (orbitControls) {
      orbitControls.target.set(0, 0.9, 0)
      orbitControls.update()
    }
  }, [camera, controls, resetToken, size.height, size.width])

  return null
}

function SceneContent({
  cameraResetToken,
  onRobotInspect,
}: {
  cameraResetToken: number
  onRobotInspect: () => void
}) {
  const { snapshot, actions } = useSimulation()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <>
      <color attach="background" args={['#0c110e']} />
      <fog attach="fog" args={['#0c110e', 48, 125]} />
      <ambientLight intensity={0.62} />
      <hemisphereLight args={['#dbe8da', '#1a211d', 1.25]} />
      <directionalLight
        position={[18, 28, 12]}
        intensity={2.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <directionalLight position={[-20, 14, -18]} intensity={0.55} color="#c5d7cd" />

      <WarehouseEnvironment reducedMotion={reducedMotion} />
      <RouteOverlays />
      {snapshot.robots.map((robot) => (
        <RobotEntity
          key={robot.id}
          robotSnapshot={robot}
          reducedMotion={reducedMotion}
          onInspect={onRobotInspect}
        />
      ))}

      <OrbitControls
        makeDefault
        target={[0, 0.9, 0]}
        enableDamping={!reducedMotion}
        dampingFactor={0.075}
        minDistance={14}
        maxDistance={145}
        minPolarAngle={0.24}
        maxPolarAngle={1.46}
        zoomToCursor
      />
      <ResponsiveCamera resetToken={cameraResetToken} />
      <mesh
        position={[0, -0.18, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={() => {
          actions.selectRobot(null)
          actions.selectOrder(null)
        }}
      >
        <planeGeometry args={[WAREHOUSE_WIDTH, WAREHOUSE_DEPTH]} />
        <meshBasicMaterial />
      </mesh>
    </>
  )
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function WebGlFallback() {
  return (
    <div className="webgl-fallback" role="alert">
      <TriangleAlert size={24} aria-hidden="true" />
      <strong>3D warehouse unavailable</strong>
      <span>Enable WebGL or hardware acceleration, then reload the simulator.</span>
    </div>
  )
}

export function WarehouseScene({
  cameraResetToken,
  onRobotInspect,
}: {
  cameraResetToken: number
  onRobotInspect: () => void
}) {
  const { actions, snapshot } = useSimulation()
  const webGlAvailable = useMemo(supportsWebGL, [])
  const compactRendering = useMediaQuery('(max-width: 1100px)')

  if (!webGlAvailable) return <WebGlFallback />

  return (
    <Canvas
      shadows={compactRendering ? false : { type: THREE.PCFShadowMap }}
      dpr={compactRendering ? 1 : [0.85, 1.3]}
      frameloop={snapshot.running ? 'always' : 'demand'}
      camera={{ position: [36, 31, 36], fov: 43, near: 0.1, far: 180 }}
      gl={{ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      fallback={<WebGlFallback />}
      onPointerMissed={() => {
        actions.selectRobot(null)
        actions.selectOrder(null)
      }}
    >
      <SceneContent cameraResetToken={cameraResetToken} onRobotInspect={onRobotInspect} />
    </Canvas>
  )
}
