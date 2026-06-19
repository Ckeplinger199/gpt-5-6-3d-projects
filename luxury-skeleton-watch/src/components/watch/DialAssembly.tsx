import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry, createBridgeGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { Chronograph, DateWindow, MoonPhase, PowerReserve } from './Complications'
import { KnotMedallion, LuminousNodeRing } from './OpenAIMotif'
import { AnimatedLayer, CanvasLabel, Screw, TickRing, usePartInteraction } from './WatchPrimitives'

interface DialAssemblyProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  powerReserve: number
  timeOffsetMinutes: number
  chronographRunning: boolean
  chronographResetKey: number
  paused: boolean
}

export function DialAssembly({
  exploded,
  finish,
  powerReserve,
  timeOffsetMinutes,
  chronographRunning,
  chronographResetKey,
  paused,
  activePart,
  onPartHover,
}: DialAssemblyProps) {
  const palette = getPalette(finish)
  const chapterRing = useMemo(() => createAnnulusGeometry(4.35, 3.88, 0.17, 0.035, 128), [])
  const gmtRing = useMemo(() => createAnnulusGeometry(3.91, 3.68, 0.08, 0.018, 112), [])
  const bridgeGeometries = useMemo(
    () => [
      createBridgeGeometry(
        [
          new THREE.Vector3(-3.35, 0.95, 0.31),
          new THREE.Vector3(-2.4, -0.15, 0.35),
          new THREE.Vector3(-1.3, -0.52, 0.34),
        ],
        0.115,
      ),
      createBridgeGeometry(
        [
          new THREE.Vector3(-1.1, 3.14, 0.32),
          new THREE.Vector3(0.02, 2.62, 0.36),
          new THREE.Vector3(1.24, 3.08, 0.32),
        ],
        0.12,
      ),
      createBridgeGeometry(
        [
          new THREE.Vector3(0.2, 1.58, 0.31),
          new THREE.Vector3(0.74, 0.75, 0.36),
          new THREE.Vector3(1.5, 0.1, 0.33),
        ],
        0.105,
      ),
      createBridgeGeometry(
        [
          new THREE.Vector3(-3.15, -2.1, 0.3),
          new THREE.Vector3(-2.05, -2.75, 0.34),
          new THREE.Vector3(-1.18, -3.22, 0.3),
        ],
        0.115,
      ),
    ],
    [],
  )
  const dialInteraction = usePartInteraction(
    'chapter-ring',
    'Ceramic chapter ring',
    'A black ceramic minute track carries applied metal indices and independent lume blocks',
    activePart,
    onPartHover,
  )
  const indexAngles = useMemo(() => Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2), [])
  const minuteNumerals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        angle: (index / 12) * Math.PI * 2,
        label: String(index === 0 ? 60 : index * 5).padStart(2, '0'),
        cardinal: index % 3 === 0,
      })),
    [],
  )
  const gmtNumerals = useMemo(
    () =>
      [2, 6, 10, 14, 18, 22].map((label) => ({
        angle: (label / 24) * Math.PI * 2,
        label: String(label).padStart(2, '0'),
      })),
    [],
  )

  useEffect(
    () => () => {
      chapterRing.dispose()
      gmtRing.dispose()
      bridgeGeometries.forEach((geometry) => geometry.dispose())
    },
    [bridgeGeometries, chapterRing, gmtRing],
  )

  return (
    <AnimatedLayer exploded={exploded} separatedZ={0.82}>
      <group>
        <mesh geometry={chapterRing} position-z={0.34} castShadow receiveShadow {...dialInteraction.events}>
          <meshPhysicalMaterial
            color={palette.ceramic}
            emissive={dialInteraction.active ? palette.accent : '#000000'}
            emissiveIntensity={dialInteraction.active ? 0.34 : 0}
            metalness={0.42}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.035}
            envMapIntensity={2.2}
          />
        </mesh>
        <mesh geometry={gmtRing} position-z={0.39} castShadow>
          <meshPhysicalMaterial color={palette.shadowMetal} metalness={1} roughness={0.31} envMapIntensity={1.6} />
        </mesh>
        <mesh position-z={0.47}>
          <torusGeometry args={[4.2, 0.042, 10, 128]} />
          <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.16} envMapIntensity={2} />
        </mesh>

        <TickRing
          count={60}
          radius={4.17}
          z={0.49}
          majorEvery={5}
          minorLength={0.12}
          majorLength={0.26}
          width={0.022}
          depth={0.045}
          color="#aab3b8"
          majorColor={palette.accentLight}
        />
        <TickRing
          count={24}
          radius={3.84}
          z={0.47}
          majorEvery={6}
          minorLength={0.07}
          majorLength={0.11}
          width={0.015}
          depth={0.035}
          color="#587a9b"
          majorColor="#8fc2ed"
        />
        {minuteNumerals.map(({ angle, label, cardinal }) => (
          <CanvasLabel
            key={label}
            lines={[label]}
            position={[Math.sin(angle) * 4.0, Math.cos(angle) * 4.0, 0.565]}
            size={[0.34, 0.14]}
            color={cardinal ? palette.accentLight : '#9faab0'}
            font="800 42px Inter, Arial, sans-serif"
            letterSpacing={1.4}
            opacity={cardinal ? 0.82 : 0.58}
            rotationZ={-angle}
          />
        ))}
        {gmtNumerals.map(({ angle, label }) => (
          <CanvasLabel
            key={`gmt-${label}`}
            lines={[label]}
            position={[Math.sin(angle) * 3.52, Math.cos(angle) * 3.52, 0.535]}
            size={[0.27, 0.11]}
            color="#79b7df"
            font="800 34px Inter, Arial, sans-serif"
            letterSpacing={1}
            opacity={0.46}
            rotationZ={-angle}
          />
        ))}
        <LuminousNodeRing />

        {indexAngles.map((angle, index) => {
          const isCardinal = index % 3 === 0
          const length = isCardinal ? 0.58 : 0.43
          return (
            <group
              key={index}
              position={[Math.sin(angle) * (3.69 - length / 2), Math.cos(angle) * (3.69 - length / 2), 0.53]}
              rotation-z={-angle}
            >
              <RoundedBox args={[isCardinal ? 0.19 : 0.15, length, 0.09]} radius={0.035} castShadow>
                <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.13} clearcoat={1} envMapIntensity={2.1} />
              </RoundedBox>
              <RoundedBox args={[0.058, length * 0.62, 0.025]} radius={0.018} position-z={0.06}>
                <meshStandardMaterial
                  color="#bce9d4"
                  emissive="#8cf5c5"
                  emissiveIntensity={isCardinal ? 2.3 : 1.65}
                  roughness={0.45}
                  toneMapped={false}
                />
              </RoundedBox>
            </group>
          )
        })}

        {bridgeGeometries.map((geometry, index) => (
          <mesh key={index} geometry={geometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={index === 1 ? palette.accent : palette.caseSecondary}
              metalness={1}
              roughness={0.24}
              clearcoat={0.62}
              envMapIntensity={1.9}
            />
          </mesh>
        ))}
        {[
          [-2.45, 0.18, 0.48, -0.78, 0.58],
          [-0.03, 2.88, 0.49, 0.04, 0.74],
          [0.88, 0.72, 0.48, -0.85, 0.5],
          [-2.18, -2.62, 0.46, -1.08, 0.58],
        ].map(([x, y, z, rotation, length], index) =>
          Array.from({ length: 3 }, (_, stripe) => (
            <RoundedBox
              key={`${index}-${stripe}`}
              args={[length, 0.028, 0.018]}
              radius={0.01}
              position={[x + (stripe - 1) * 0.16, y + (stripe - 1) * 0.08, z]}
              rotation-z={rotation}
            >
              <meshPhysicalMaterial
                color={index === 1 ? '#ffe0a0' : palette.polished}
                metalness={1}
                roughness={0.11}
                transparent
                opacity={0.46}
                envMapIntensity={2.1}
              />
            </RoundedBox>
          )),
        )}

        <RoundedBox args={[2.82, 0.62, 0.15]} radius={0.15} smoothness={5} position={[0, 3.24, 0.34]} castShadow>
          <meshPhysicalMaterial color={palette.shadowMetal} metalness={1} roughness={0.24} clearcoat={0.68} />
        </RoundedBox>
        <group position={[-1.02, 3.24, 0.46]}>
          <KnotMedallion
            diskColor={palette.ceramic}
            color={palette.accentLight}
            radius={0.34}
            barLength={0.45}
            barWidth={0.075}
            depth={0.08}
            scale={0.43}
          />
        </group>
        <CanvasLabel
          lines={['ASTERION CALIBRE', 'H-SERIES ESCAPEMENT']}
          position={[0.35, 3.25, 0.435]}
          size={[1.78, 0.43]}
          color={palette.accentLight}
          font="700 58px Inter, Arial, sans-serif"
          letterSpacing={4}
        />

        <CanvasLabel
          lines={['AUTOMATIC • 31 JEWELS']}
          position={[-1.83, -3.16, 0.47]}
          size={[2.08, 0.27]}
          color="#b9c0c4"
          font="700 52px Inter, Arial, sans-serif"
          letterSpacing={3}
        />

        <MoonPhase
          finish={finish}
          timeOffsetMinutes={timeOffsetMinutes}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <PowerReserve
          finish={finish}
          powerReserve={powerReserve}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Chronograph
          finish={finish}
          running={chronographRunning}
          resetKey={chronographResetKey}
          paused={paused}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <DateWindow
          finish={finish}
          timeOffsetMinutes={timeOffsetMinutes}
          activePart={activePart}
          onPartHover={onPartHover}
        />

        {[
          [-3.28, 0.94, 0.46],
          [-1.08, 3.12, 0.46],
          [1.22, 3.06, 0.46],
          [1.48, 0.11, 0.46],
          [-3.1, -2.08, 0.45],
          [-1.16, -3.18, 0.45],
        ].map((position, index) => (
          <Screw
            key={index}
            position={position as [number, number, number]}
            radius={0.085}
            depth={0.068}
            color={index % 2 ? palette.accentLight : palette.polished}
            rotation={index * 0.53}
          />
        ))}
      </group>
    </AnimatedLayer>
  )
}
