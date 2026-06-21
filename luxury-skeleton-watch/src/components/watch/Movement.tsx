import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry, createBridgeGeometry, createSpiralGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { AnimatedLayer, Jewel, Screw } from './WatchPrimitives'
import { PeripheralRotor } from './MovementRotor'
import { DateWheel, Gear } from './MovementWheels'
import { Tourbillon } from './Tourbillon'

interface MovementProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  paused: boolean
  mechanicsSpeed: number
  timeOffsetMinutes: number
}

export function Movement({
  exploded,
  finish,
  paused,
  mechanicsSpeed,
  timeOffsetMinutes,
  activePart,
  onPartHover,
}: MovementProps) {
  const palette = getPalette(finish)
  const movementRing = useMemo(() => createAnnulusGeometry(4.29, 3.83, 0.21, 0.035, 112), [])
  const barrelSpring = useMemo(() => createSpiralGeometry(5.5, 0.82, 0.018), [])
  const bridgeGeometries = useMemo(
    () => [
      createBridgeGeometry(
        [new THREE.Vector3(-3.25, 1.55, -0.43), new THREE.Vector3(-2.1, 2.95, -0.36), new THREE.Vector3(-0.15, 3.36, -0.36)],
        0.13,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(0.85, 3.2, -0.34), new THREE.Vector3(2.55, 2.65, -0.34), new THREE.Vector3(3.4, 1.1, -0.42)],
        0.12,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(-3.45, -0.8, -0.42), new THREE.Vector3(-2.72, -2.56, -0.38), new THREE.Vector3(-1.3, -3.25, -0.36)],
        0.14,
      ),
      createBridgeGeometry(
        [new THREE.Vector3(1.35, -3.25, -0.4), new THREE.Vector3(2.65, -2.8, -0.38), new THREE.Vector3(3.5, -1.15, -0.42)],
        0.12,
      ),
    ],
    [],
  )

  useEffect(
    () => () => {
      movementRing.dispose()
      barrelSpring.dispose()
      bridgeGeometries.forEach((geometry) => geometry.dispose())
    },
    [barrelSpring, bridgeGeometries, movementRing],
  )

  return (
    <AnimatedLayer exploded={exploded} separatedZ={-1.48}>
      <group>
        <PeripheralRotor
          color={palette.caseSecondary}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <mesh geometry={movementRing} position-z={-0.56} castShadow receiveShadow>
          <meshPhysicalMaterial color={palette.shadowMetal} metalness={1} roughness={0.34} envMapIntensity={1.55} />
        </mesh>
        <mesh position-z={-0.43}>
          <torusGeometry args={[4.03, 0.06, 10, 112]} />
          <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.2} envMapIntensity={1.8} />
        </mesh>

        {bridgeGeometries.map((geometry, index) => (
          <mesh key={index} geometry={geometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={index % 2 === 0 ? palette.caseSecondary : palette.shadowMetal}
              metalness={1}
              roughness={0.29}
              clearcoat={0.45}
              envMapIntensity={1.7}
            />
          </mesh>
        ))}

        <DateWheel
          timeOffsetMinutes={timeOffsetMinutes}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <group position={[-1.62, 0.35, -0.15]}>
          <mesh geometry={barrelSpring} position-z={0.01}>
            <meshPhysicalMaterial color="#54616c" metalness={1} roughness={0.32} envMapIntensity={1.3} />
          </mesh>
          <mesh position-z={-0.025}>
            <torusGeometry args={[0.94, 0.055, 10, 80]} />
            <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.22} />
          </mesh>
        </group>

        <Gear
          id="barrel-wheel"
          label="Mainspring barrel"
          teeth={48}
          radius={1.43}
          position={[-1.62, 0.35, -0.03]}
          speed={-0.17}
          spokes={6}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.05}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="center-wheel"
          label="Center wheel"
          teeth={36}
          radius={1.06}
          position={[0.62, 0.68, 0.0]}
          speed={0.31}
          spokes={5}
          color={palette.case}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.13}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="third-wheel"
          label="Third wheel"
          teeth={27}
          radius={0.78}
          position={[2.08, 0.02, 0.03]}
          speed={-0.62}
          spokes={5}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.22}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="fourth-wheel"
          label="Fourth wheel"
          teeth={21}
          radius={0.61}
          position={[1.68, -1.32, 0.06]}
          speed={1.14}
          spokes={4}
          color={palette.case}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.31}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="winding-wheel"
          label="Crown winding wheel"
          teeth={18}
          radius={0.56}
          position={[2.75, 1.74, -0.02]}
          speed={-0.88}
          spokes={4}
          color={palette.accent}
          accent={palette.accentLight}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.08}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Gear
          id="auxiliary-wheel"
          label="Calendar corrector"
          teeth={16}
          radius={0.49}
          position={[-2.92, -1.48, -0.03]}
          speed={0.74}
          spokes={4}
          color={palette.caseSecondary}
          accent={palette.accent}
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          phase={0.29}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        <Tourbillon
          paused={paused}
          mechanicsSpeed={mechanicsSpeed}
          color={palette.case}
          accent={palette.accent}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        {[
          [-3.45, 1.6, -0.24],
          [-2.52, 2.76, -0.2],
          [-0.15, 3.3, -0.2],
          [1.15, 3.15, -0.2],
          [3.28, 1.2, -0.24],
          [3.34, -1.14, -0.23],
          [2.46, -2.82, -0.21],
          [-2.66, -2.63, -0.21],
          [-3.42, -0.72, -0.23],
        ].map((position, index) => (
          <Screw
            key={index}
            position={position as [number, number, number]}
            radius={0.09}
            depth={0.07}
            color={index % 3 === 0 ? palette.accentLight : palette.polished}
            rotation={index * 0.61}
          />
        ))}

        {[
          [-0.65, 2.48, -0.15],
          [2.72, 0.82, -0.09],
          [-2.82, 0.34, -0.08],
          [0.92, -0.72, 0.13],
          [-2.08, -1.78, -0.06],
        ].map((position, index) => (
          <Jewel key={index} position={position as [number, number, number]} radius={index === 3 ? 0.12 : 0.1} />
        ))}
      </group>
    </AnimatedLayer>
  )
}
