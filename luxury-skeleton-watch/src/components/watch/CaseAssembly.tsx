import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, PartInteractionProps } from '../../types'
import { AnimatedLayer, Screw, usePartInteraction } from './WatchPrimitives'
import { CaseBack } from './CaseBack'
import { BezelNotches, Crown, Lug, Pusher } from './CaseHardware'

interface CaseAssemblyProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  windPulse: number
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
}

export function CaseAssembly({
  exploded,
  finish,
  windPulse,
  onWind,
  onToggleChronograph,
  onResetChronograph,
  activePart,
  onPartHover,
}: CaseAssemblyProps) {
  const palette = getPalette(finish)
  const caseRing = useMemo(() => createAnnulusGeometry(5.05, 4.41, 1.64, 0.085, 128), [])
  const innerRing = useMemo(() => createAnnulusGeometry(4.5, 4.33, 1.42, 0.03, 112), [])
  const bezel = useMemo(() => createAnnulusGeometry(5.13, 4.42, 0.31, 0.05, 128), [])
  const ceramicBezel = useMemo(() => createAnnulusGeometry(4.87, 4.43, 0.18, 0.025, 128), [])
  const backRing = useMemo(() => createAnnulusGeometry(4.91, 3.95, 0.31, 0.055, 120), [])
  const caseInteraction = usePartInteraction(
    'case',
    'Monobloc case',
    'Brushed mid-case with polished bevels, crown guards, and articulated lugs',
    activePart,
    onPartHover,
  )
  const crystalInteraction = usePartInteraction(
    'crystal',
    'Sapphire crystal',
    'Domed, anti-reflective sapphire with physical transmission and studio reflections',
    activePart,
    onPartHover,
  )
  useEffect(
    () => () => {
      caseRing.dispose()
      innerRing.dispose()
      bezel.dispose()
      ceramicBezel.dispose()
      backRing.dispose()
    },
    [backRing, bezel, caseRing, ceramicBezel, innerRing],
  )

  return (
    <>
      <AnimatedLayer exploded={exploded} separatedZ={0.28}>
        <group {...caseInteraction.events}>
          <mesh geometry={caseRing} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={palette.case}
              emissive={caseInteraction.active ? palette.accent : '#000000'}
              emissiveIntensity={caseInteraction.active ? 0.16 : 0}
              metalness={1}
              roughness={0.28}
              clearcoat={0.7}
              clearcoatRoughness={0.16}
              envMapIntensity={2.1}
            />
          </mesh>
          <mesh geometry={innerRing} castShadow>
            <meshPhysicalMaterial color={palette.shadowMetal} metalness={1} roughness={0.17} envMapIntensity={1.7} />
          </mesh>
          <mesh position-z={0.68}>
            <torusGeometry args={[4.72, 0.075, 14, 128]} />
            <meshPhysicalMaterial color={palette.polished} metalness={1} roughness={0.1} clearcoat={1} envMapIntensity={2.4} />
          </mesh>
          <mesh position-z={-0.69}>
            <torusGeometry args={[4.7, 0.07, 14, 128]} />
            <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.22} envMapIntensity={1.6} />
          </mesh>
        </group>

        <Lug position={[-3.65, 4.63, -0.06]} rotation={0.18} color={palette.case} />
        <Lug position={[3.65, 4.63, -0.06]} rotation={-0.18} color={palette.case} />
        <Lug position={[-3.65, -4.63, -0.06]} rotation={-0.18} color={palette.case} />
        <Lug position={[3.65, -4.63, -0.06]} rotation={0.18} color={palette.case} />

        <RoundedBox args={[0.8, 1.18, 0.9]} radius={0.18} smoothness={5} position={[4.96, 0.92, -0.02]} castShadow>
          <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.2} clearcoat={1} />
        </RoundedBox>
        <RoundedBox args={[0.8, 1.18, 0.9]} radius={0.18} smoothness={5} position={[4.96, -0.92, -0.02]} castShadow>
          <meshPhysicalMaterial color={palette.case} metalness={1} roughness={0.2} clearcoat={1} />
        </RoundedBox>

        <Crown
          finish={finish}
          windPulse={windPulse}
          onWind={onWind}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Pusher
          id="chrono-pusher"
          y={1.58}
          label="Chronograph pusher"
          detail="Starts or pauses the 30-second chronograph register"
          color={palette.case}
          accent={palette.accent}
          onPress={onToggleChronograph}
          activePart={activePart}
          onPartHover={onPartHover}
        />
        <Pusher
          id="reset-pusher"
          y={-1.58}
          label="Reset pusher"
          detail="Returns the chronograph register to zero"
          color={palette.case}
          accent={palette.accent}
          onPress={onResetChronograph}
          activePart={activePart}
          onPartHover={onPartHover}
        />
      </AnimatedLayer>

      <AnimatedLayer exploded={exploded} separatedZ={3.1}>
        <group position-z={0.88}>
          <mesh geometry={bezel} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={palette.case}
              metalness={1}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.045}
              envMapIntensity={2.6}
            />
          </mesh>
          <mesh geometry={ceramicBezel} position-z={0.11} castShadow>
            <meshPhysicalMaterial
              color={palette.ceramic}
              metalness={0.35}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.035}
              envMapIntensity={2.4}
            />
          </mesh>
        </group>
        <BezelNotches color={palette.caseSecondary} />

        <mesh position-z={1.08} rotation-x={Math.PI / 2} castShadow receiveShadow>
          <cylinderGeometry args={[4.43, 4.43, 0.22, 128, 1, false]} />
          <meshPhysicalMaterial
            color="#c9e3f2"
            transmission={1}
            thickness={0.42}
            ior={1.46}
            roughness={0.025}
            metalness={0}
            transparent
            opacity={0.58}
            envMapIntensity={2.8}
            clearcoat={1}
            clearcoatRoughness={0.02}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position-z={1.2} {...crystalInteraction.events}>
          <torusGeometry args={[4.39, 0.055, 14, 128]} />
          <meshPhysicalMaterial
            color={crystalInteraction.active ? '#7fd9ff' : '#a9d7ed'}
            emissive={crystalInteraction.active ? '#4db9ff' : '#000000'}
            emissiveIntensity={crystalInteraction.active ? 0.55 : 0}
            transmission={0.72}
            transparent
            opacity={0.5}
            roughness={0.04}
            envMapIntensity={2.7}
          />
        </mesh>

        {[0, 2, 4, 6, 8, 10].map((hour) => {
          const angle = (hour / 12) * Math.PI * 2
          return (
            <Screw
              key={hour}
              position={[Math.sin(angle) * 4.79, Math.cos(angle) * 4.79, 1.08]}
              radius={0.095}
              depth={0.075}
              color={palette.polished}
              rotation={-angle + 0.3}
            />
          )
        })}
      </AnimatedLayer>

      <CaseBack
        exploded={exploded}
        backRing={backRing}
        caseSecondary={palette.caseSecondary}
        accent={palette.accent}
        polished={palette.polished}
        accentLight={palette.accentLight}
        activePart={activePart}
        onPartHover={onPartHover}
      />
    </>
  )
}
