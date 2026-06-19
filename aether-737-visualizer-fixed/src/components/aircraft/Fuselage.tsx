import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { createLabelTexture, createLoftGeometry, createRoundedRectGeometry, type LoftSection } from '../../utils/geometry'
import { liveryPalettes } from '../../utils/palette'
import { deriveInspectionMode } from '../../utils/inspection'
import { SelectablePart } from '../interaction/SelectablePart'
import { AnimatedAssembly, CylinderBetween, FastenerRing } from './Primitives'

const shellSegments: Array<{ id: string; sections: LoftSection[]; offset: [number, number, number] }> = [
  {
    id: 'nose-shell', offset: [5.4, 0.2, 0], sections: [
      { x: 20.1, radiusY: 0.05, radiusZ: 0.04, centerY: -0.05 },
      { x: 19.5, radiusY: 0.62, radiusZ: 0.74, centerY: -0.04 },
      { x: 18.4, radiusY: 1.28, radiusZ: 1.38, centerY: 0.02 },
      { x: 17.0, radiusY: 1.72, radiusZ: 1.82, centerY: 0.08 },
      { x: 15.1, radiusY: 1.96, radiusZ: 2.02, centerY: 0.02 },
    ],
  },
  {
    id: 'forward-shell', offset: [2.2, 0, 0], sections: [
      { x: 15.1, radiusY: 1.96, radiusZ: 2.02, centerY: 0.02 },
      { x: 11.5, radiusY: 2.02, radiusZ: 2.05 },
      { x: 6.0, radiusY: 2.04, radiusZ: 2.06 },
    ],
  },
  {
    id: 'center-shell', offset: [0, 0.9, 0], sections: [
      { x: 6.0, radiusY: 2.04, radiusZ: 2.06 },
      { x: 0.0, radiusY: 2.05, radiusZ: 2.06 },
      { x: -6.2, radiusY: 2.04, radiusZ: 2.05 },
    ],
  },
  {
    id: 'aft-shell', offset: [-2.1, 0, 0], sections: [
      { x: -6.2, radiusY: 2.04, radiusZ: 2.05 },
      { x: -11.0, radiusY: 2.01, radiusZ: 2.02 },
      { x: -15.0, radiusY: 1.78, radiusZ: 1.65, centerY: 0.12 },
    ],
  },
  {
    id: 'tail-cone', offset: [-5.1, 0.6, 0], sections: [
      { x: -15.0, radiusY: 1.78, radiusZ: 1.65, centerY: 0.12 },
      { x: -17.0, radiusY: 1.18, radiusZ: 1.12, centerY: 0.22 },
      { x: -18.8, radiusY: 0.48, radiusZ: 0.45, centerY: 0.28 },
      { x: -19.65, radiusY: 0.13, radiusZ: 0.12, centerY: 0.3 },
    ],
  },
]

const windowXs = Array.from({ length: 30 }, (_, index) => 12.2 - index * 0.88).filter(
  (x) => Math.abs(x - 10.9) > 0.52 && Math.abs(x + 11.8) > 0.52,
)

function ShellSection({ sections, offset }: { sections: LoftSection[]; offset: [number, number, number] }) {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const livery = useAircraftStore((state) => state.livery)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const paused = useAircraftStore((state) => state.paused)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)
  const material = useRef<THREE.MeshPhysicalMaterial>(null)
  const palette = liveryPalettes[livery]
  const geometry = useMemo(() => createLoftGeometry(sections, 52), [sections])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, delta) => {
    if (!material.current) return
    const inspectionOpacity = inspectionMode ? 0 : 1
    const targetOpacity = (cutaway ? 0.17 : 1) * inspectionOpacity
    material.current.opacity = paused ? targetOpacity : THREE.MathUtils.damp(material.current.opacity, targetOpacity, 5.5, delta)
  })

  return (
    <AnimatedAssembly offset={offset} rotationOffset={[0, 0, offset[0] * 0.006]}>
      <mesh geometry={geometry} castShadow={!inspectionMode} receiveShadow raycast={inspectionMode ? () => undefined : undefined}>
        <meshPhysicalMaterial
          ref={material}
          color={palette.shell}
          metalness={0.72}
          roughness={0.24}
          clearcoat={0.38}
          clearcoatRoughness={0.18}
          transparent={cutaway || Boolean(inspectionMode)}
          depthWrite={!cutaway && !inspectionMode}
          side={cutaway ? THREE.DoubleSide : THREE.FrontSide}
        />
      </mesh>
    </AnimatedAssembly>
  )
}

function PassengerWindows() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => createRoundedRectGeometry(0.42, 0.58, 0.1, 0.032), [])
  const count = windowXs.length * 2

  useLayoutEffect(() => {
    if (!mesh.current) return
    const transform = new THREE.Object3D()
    let index = 0
    for (const side of [-1, 1]) {
      windowXs.forEach((x) => {
        transform.position.set(x, 0.45, side * 2.045)
        transform.rotation.set(0, side < 0 ? Math.PI : 0, 0)
        transform.updateMatrix()
        mesh.current?.setMatrixAt(index, transform.matrix)
        index += 1
      })
    }
    mesh.current.instanceMatrix.needsUpdate = true
  }, [])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} castShadow>
      <meshPhysicalMaterial color="#07141b" metalness={0.15} roughness={0.08} transmission={0.08} clearcoat={1} />
    </instancedMesh>
  )
}

function CockpitGlazing() {
  const panes = [
    { x: 18.25, y: 0.86, z: 0.66, ry: 0.7, rz: -0.1, sx: 0.88, sy: 0.62 },
    { x: 17.75, y: 0.9, z: 1.35, ry: 0.45, rz: -0.05, sx: 1.03, sy: 0.66 },
  ]
  return (
    <SelectablePart id="cockpit">
      {[-1, 1].flatMap((side) => panes.map((pane, index) => (
        <mesh
          key={`${side}-${index}`}
          position={[pane.x, pane.y, side * pane.z]}
          rotation={[0, side * pane.ry, side * pane.rz]}
          scale={[pane.sx, pane.sy, 1]}
          castShadow
        >
          <boxGeometry args={[0.72, 0.72, 0.055]} />
          <meshPhysicalMaterial color="#071218" metalness={0.24} roughness={0.07} transmission={0.12} clearcoat={1} />
        </mesh>
      )))}
      <mesh position={[18.72, 0.82, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.7, 0.82, 0.05]} />
        <meshPhysicalMaterial color="#071218" metalness={0.2} roughness={0.06} transmission={0.12} clearcoat={1} />
      </mesh>
    </SelectablePart>
  )
}

function AnimatedPassengerDoor() {
  const group = useRef<THREE.Group>(null)
  const open = useAircraftStore((state) => state.passengerDoorOpen)
  const paused = useAircraftStore((state) => state.paused)
  const geometry = useMemo(() => createRoundedRectGeometry(1.0, 1.82, 0.16, 0.08), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, delta) => {
    if (!group.current || paused) return
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, open ? -1.42 : 0, 5.2, delta)
  })
  return (
    <group ref={group} position={[13.55, 0.08, -2.07]}>
      <mesh geometry={geometry} position={[-0.5, 0, 0]} castShadow>
        <meshPhysicalMaterial color="#e8edef" metalness={0.7} roughness={0.25} clearcoat={0.35} />
      </mesh>
      <mesh position={[-0.5, 0.53, -0.055]}>
        <boxGeometry args={[0.38, 0.38, 0.04]} />
        <meshPhysicalMaterial color="#0a1820" roughness={0.08} clearcoat={1} />
      </mesh>
      <mesh position={[-0.12, 0.02, -0.065]}>
        <boxGeometry args={[0.08, 0.28, 0.04]} />
        <meshStandardMaterial color="#6e7a80" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  )
}

function AnimatedCargoDoor() {
  const group = useRef<THREE.Group>(null)
  const open = useAircraftStore((state) => state.cargoDoorOpen)
  const paused = useAircraftStore((state) => state.paused)
  useFrame((_, delta) => {
    if (!group.current || paused) return
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, open ? 1.28 : 0, 5, delta)
  })
  return (
    <group ref={group} position={[7.2, 0.05, -1.94]}>
      <mesh position={[0, -0.55, 0]} castShadow>
        <boxGeometry args={[2.15, 1.1, 0.09]} />
        <meshPhysicalMaterial color="#e2e8ea" metalness={0.68} roughness={0.27} clearcoat={0.32} />
      </mesh>
      <mesh position={[0.78, -0.58, -0.07]}>
        <boxGeometry args={[0.17, 0.08, 0.04]} />
        <meshStandardMaterial color="#475158" metalness={0.85} roughness={0.3} />
      </mesh>
    </group>
  )
}

function LiveryDetails() {
  const livery = useAircraftStore((state) => state.livery)
  const palette = liveryPalettes[livery]
  const texture = useMemo(() => createLabelTexture(['AETHER', 'MERIDIAN AIR SYSTEMS'], { foreground: palette.text, accent: palette.accent }), [palette.accent, palette.text])
  const registrationTexture = useMemo(() => createLabelTexture(['N738AM', 'NO STEP · RESCUE / CUT HERE'], { foreground: palette.text, accent: palette.accent, width: 768, height: 192 }), [palette.accent, palette.text])
  useEffect(() => () => { texture.dispose(); registrationTexture.dispose() }, [registrationTexture, texture])

  return (
    <>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[1.2, -0.38, side * 2.055]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[19.5, 0.22]} />
            <meshStandardMaterial color={palette.primary} metalness={0.58} roughness={0.3} />
          </mesh>
          <mesh position={[2.0, -0.58, side * 2.063]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[18.0, 0.075]} />
            <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.08} metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[3.8, 0.04, side * 2.075]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[8.4, 1.85]} />
            <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh position={[-10.0, -0.12, side * 2.07]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[3.9, 0.92]} />
            <meshBasicMaterial map={registrationTexture} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.8, -1.55, 0]} scale={[5.5, 0.52, 1.72]}>
        <sphereGeometry args={[1, 44, 18]} />
        <meshPhysicalMaterial color={palette.belly} metalness={0.68} roughness={0.35} transparent opacity={0.9} />
      </mesh>
    </>
  )
}

function RivetBands() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const stations = useMemo(() => [-13.5, -9.4, -5.7, -1.8, 2.2, 6.2, 10.3, 14.35], [])
  const around = 18
  useLayoutEffect(() => {
    if (!mesh.current) return
    const transform = new THREE.Object3D()
    let index = 0
    stations.forEach((x) => {
      for (let ring = 0; ring < around; ring += 1) {
        const angle = (ring / around) * Math.PI * 2
        transform.position.set(x, Math.cos(angle) * 2.02, Math.sin(angle) * 2.04)
        transform.scale.setScalar(ring % 2 ? 0.82 : 1)
        transform.updateMatrix()
        mesh.current?.setMatrixAt(index, transform.matrix)
        index += 1
      }
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [stations])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, stations.length * around]}>
      <sphereGeometry args={[0.025, 6, 5]} />
      <meshStandardMaterial color="#606d72" metalness={0.82} roughness={0.32} />
    </instancedMesh>
  )
}

function SurfaceDetails() {
  const livery = useAircraftStore((state) => state.livery)
  const palette = liveryPalettes[livery]
  return (
    <>
      <RivetBands />
      {[-13.8, -9.4, -5.7, -1.8, 2.2, 6.2, 10.3, 14.5].map((x) => (
        <FastenerRing key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} radius={x < -13 ? 1.78 : x > 14 ? 1.94 : 2.055} />
      ))}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[-8.4, -0.78, side * 1.89]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <boxGeometry args={[1.25, 0.58, 0.035]} />
            <meshStandardMaterial color={palette.shell} metalness={0.68} roughness={0.32} />
          </mesh>
          <mesh position={[10.1, -0.76, side * 1.9]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
            <boxGeometry args={[0.9, 0.48, 0.035]} />
            <meshStandardMaterial color={palette.shell} metalness={0.68} roughness={0.32} />
          </mesh>
          {[16.6, 17.25].map((x, index) => (
            <CylinderBetween key={x} start={[x, 0.18 - index * 0.22, side * 1.62]} end={[x + 1.25, 0.12 - index * 0.22, side * 2.32]} radius={0.025} color="#7a858a" radialSegments={8} />
          ))}
          {Array.from({ length: 5 }, (_, vent) => (
            <mesh key={`vent-${vent}`} position={[8.35 + vent * 0.16, -0.7, side * 1.93]} rotation={[0, side < 0 ? Math.PI : 0, -0.18]}>
              <boxGeometry args={[0.09, 0.28, 0.025]} />
              <meshStandardMaterial color="#34434a" metalness={0.62} roughness={0.38} />
            </mesh>
          ))}
        </group>
      ))}
      {[5.5, -4.8, -10.2].map((x) => (
        <mesh key={x} position={[x, 2.14, 0]} rotation={[0, 0, -0.13]}>
          <coneGeometry args={[0.14, 0.62, 4]} />
          <meshPhysicalMaterial color="#6f7d83" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[-3.4, -2.14, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.11, 0.45, 4]} />
        <meshStandardMaterial color="#76858b" metalness={0.7} roughness={0.32} />
      </mesh>
    </>
  )
}

export function Fuselage() {
  const cutaway = useAircraftStore((state) => state.cutaway)
  const cameraView = useAircraftStore((state) => state.cameraView)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const inspectionMode = deriveInspectionMode(cameraView, selectedPart)
  return (
    <group>
      <SelectablePart id="cabin">
        {shellSegments.map((segment) => <ShellSection key={segment.id} sections={segment.sections} offset={segment.offset} />)}
      </SelectablePart>
      {!inspectionMode && (
        <AnimatedAssembly offset={[0, 2.7, 0]}>
          <PassengerWindows />
          <CockpitGlazing />
          <LiveryDetails />
          <SurfaceDetails />
          <AnimatedPassengerDoor />
          <AnimatedCargoDoor />
          {!cutaway && (
            <>
              <mesh position={[-11.9, 0.05, -2.07]}>
                <boxGeometry args={[0.92, 1.75, 0.07]} />
                <meshStandardMaterial color="#e4eaec" metalness={0.7} roughness={0.27} />
              </mesh>
              <mesh position={[0.55, 0.2, -2.08]}>
                <boxGeometry args={[0.82, 1.4, 0.06]} />
                <meshStandardMaterial color="#e4eaec" metalness={0.7} roughness={0.27} />
              </mesh>
            </>
          )}
        </AnimatedAssembly>
      )}
    </group>
  )
}
