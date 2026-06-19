import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createAnnulusGeometry } from '../../lib/geometry'
import { getPalette } from '../../lib/palette'
import type { CaseFinish, CrownMode, PartInteractionProps } from '../../types'
import { KnotRelief } from './OpenAIMotif'
import { AnimatedLayer, CanvasLabel, Screw, usePartInteraction } from './WatchPrimitives'

interface CaseAssemblyProps extends PartInteractionProps {
  exploded: boolean
  finish: CaseFinish
  crownMode: CrownMode
  windPulse: number
  onWind: () => void
  onToggleChronograph: () => void
  onResetChronograph: () => void
}

function BezelNotches({ color }: { color: string }) {
  const notches = useMemo(() => Array.from({ length: 72 }, (_, index) => (index / 72) * Math.PI * 2), [])

  return (
    <group position-z={0.94}>
      {notches.map((angle, index) => (
        <mesh
          key={index}
          position={[Math.cos(angle) * 5.08, Math.sin(angle) * 5.08, 0]}
          rotation-z={angle}
          castShadow
        >
          <boxGeometry args={[0.18, 0.055, 0.22]} />
          <meshPhysicalMaterial color={color} metalness={1} roughness={0.24} envMapIntensity={1.7} />
        </mesh>
      ))}
    </group>
  )
}

function CrystalGlints() {
  const glints = [
    { radius: 4.15, arc: 0.32, rotation: 0.14, z: 1.236, opacity: 0.52 },
    { radius: 3.82, arc: 0.2, rotation: Math.PI * 0.52, z: 1.238, opacity: 0.3 },
    { radius: 4.02, arc: 0.18, rotation: Math.PI * 1.16, z: 1.237, opacity: 0.24 },
  ]

  return (
    <group renderOrder={18}>
      {glints.map(({ radius, arc, rotation, z, opacity }) => (
        <mesh key={`${radius}-${rotation}`} position-z={z} rotation-z={rotation}>
          <torusGeometry args={[radius, 0.014, 8, 72, Math.PI * arc]} />
          <meshBasicMaterial
            color="#dff7ff"
            transparent
            opacity={opacity}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position-z={1.226}>
        <torusGeometry args={[3.58, 0.006, 8, 128]} />
        <meshBasicMaterial color="#71d7ff" transparent opacity={0.16} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

function TickCaseback({ color }: { color: string }) {
  const ticks = useMemo(() => Array.from({ length: 48 }, (_, index) => (index / 48) * Math.PI * 2), [])

  return (
    <group position-z={0.19}>
      {ticks.map((angle, index) => {
        const major = index % 4 === 0
        return (
          <mesh
            key={angle}
            position={[Math.sin(angle) * 3.62, Math.cos(angle) * 3.62, 0]}
            rotation-z={-angle}
          >
            <boxGeometry args={[major ? 0.024 : 0.014, major ? 0.2 : 0.11, 0.014]} />
            <meshBasicMaterial
              color={major ? color : '#c7d2da'}
              transparent
              opacity={major ? 0.42 : 0.22}
              depthWrite={false}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function Lug({ position, rotation, color }: { position: [number, number, number]; rotation: number; color: string }) {
  return (
    <group position={position} rotation-z={rotation}>
      <RoundedBox args={[1.12, 2.05, 1.2]} radius={0.27} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={1}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={2.2}
        />
      </RoundedBox>
      <RoundedBox args={[0.58, 1.65, 0.16]} radius={0.12} smoothness={4} position={[0, 0.06, 0.61]}>
        <meshPhysicalMaterial color="#15191d" metalness={0.75} roughness={0.35} envMapIntensity={1.2} />
      </RoundedBox>
    </group>
  )
}

interface CrownProps extends PartInteractionProps {
  finish: CaseFinish
  crownMode: CrownMode
  windPulse: number
  onWind: () => void
}

function Crown({ finish, crownMode, windPulse, onWind, activePart, onPartHover }: CrownProps) {
  const palette = getPalette(finish)
  const crown = useRef<THREE.Group>(null)
  const rotationTarget = useRef(0)
  const interaction = usePartInteraction(
    'crown',
    'Winding crown',
    crownMode === 'wind'
      ? 'Winding position: click to tension the mainspring through the keyless works'
      : 'Hand-setting position: click to advance the hands by 15 minutes through the sliding pinion',
    activePart,
    onPartHover,
  )

  useEffect(() => {
    rotationTarget.current += Math.PI * 1.65
  }, [windPulse])

  useFrame((_, delta) => {
    if (!crown.current) return
    crown.current.rotation.x = THREE.MathUtils.lerp(
      crown.current.rotation.x,
      rotationTarget.current,
      1 - Math.exp(-8 * delta),
    )
  })

  const knurls = useMemo(() => Array.from({ length: 28 }, (_, index) => (index / 28) * Math.PI * 2), [])

  return (
    <group
      ref={crown}
      position={[5.72, 0, 0.02]}
      {...interaction.events}
      onClick={(event) => {
        event.stopPropagation()
        onWind()
      }}
    >
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.68, 0.68, 0.64, 48]} />
        <meshPhysicalMaterial
          color={palette.case}
          emissive={interaction.active ? palette.accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.38 : 0}
          metalness={1}
          roughness={0.18}
          clearcoat={1}
          envMapIntensity={2.2}
        />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position-x={0.34} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.12, 40]} />
        <meshPhysicalMaterial color={palette.accent} metalness={1} roughness={0.16} clearcoat={1} />
      </mesh>
      {knurls.map((angle, index) => (
        <RoundedBox
          key={index}
          args={[0.66, 0.075, 0.15]}
          radius={0.025}
          position={[0, Math.cos(angle) * 0.67, Math.sin(angle) * 0.67]}
          rotation-x={angle}
          castShadow
        >
          <meshPhysicalMaterial color={palette.polished} metalness={1} roughness={0.21} />
        </RoundedBox>
      ))}
      <mesh position-x={-0.54} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.16, 0.16, 0.72, 24]} />
        <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.2} />
      </mesh>
      <group position={[0.42, 0, 0]} rotation-y={Math.PI / 2} scale={0.33}>
        <KnotRelief
          color={palette.accentLight}
          emissive={interaction.active ? palette.accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.16 : 0}
          radius={0.4}
          barLength={0.5}
          barWidth={0.07}
          depth={0.055}
        />
      </group>
    </group>
  )
}

interface PusherProps extends PartInteractionProps {
  y: number
  label: string
  detail: string
  id: string
  color: string
  accent: string
  onPress: () => void
}

function Pusher({ y, label, detail, id, color, accent, onPress, activePart, onPartHover }: PusherProps) {
  const interaction = usePartInteraction(id, label, detail, activePart, onPartHover)
  const button = useRef<THREE.Group>(null)
  const press = useRef(0)

  useFrame((_, delta) => {
    press.current = Math.max(0, press.current - delta * 4.5)
    if (button.current) button.current.position.x = 5.48 - press.current * 0.12
  })

  return (
    <group
      ref={button}
      position={[5.48, y, 0]}
      rotation-z={Math.PI / 2}
      {...interaction.events}
      onClick={(event) => {
        event.stopPropagation()
        press.current = 1
        onPress()
      }}
    >
      <mesh castShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.54, 32]} />
        <meshPhysicalMaterial
          color={color}
          emissive={interaction.active ? accent : '#000000'}
          emissiveIntensity={interaction.active ? 0.42 : 0}
          metalness={1}
          roughness={0.17}
          clearcoat={1}
        />
      </mesh>
      <mesh position-y={0.29} castShadow>
        <cylinderGeometry args={[0.23, 0.23, 0.08, 32]} />
        <meshPhysicalMaterial color={accent} metalness={1} roughness={0.14} />
      </mesh>
    </group>
  )
}

export function CaseAssembly({
  exploded,
  finish,
  crownMode,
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
  const backInteraction = usePartInteraction(
    'caseback',
    'Display case back',
    'Sapphire exhibition back secured by six polished screws',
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
        <mesh position-z={0.76}>
          <torusGeometry args={[4.36, 0.032, 10, 128]} />
          <meshPhysicalMaterial color="#050708" metalness={0.15} roughness={0.55} envMapIntensity={0.7} />
        </mesh>
        <mesh position-z={-0.69}>
          <torusGeometry args={[4.7, 0.07, 14, 128]} />
          <meshPhysicalMaterial color={palette.caseSecondary} metalness={1} roughness={0.22} envMapIntensity={1.6} />
        </mesh>
        <mesh position-z={-0.8}>
          <torusGeometry args={[3.96, 0.028, 10, 112]} />
          <meshPhysicalMaterial color="#050708" metalness={0.12} roughness={0.58} envMapIntensity={0.6} />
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
          crownMode={crownMode}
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
        <CrystalGlints />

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
        {exploded && (
          <CanvasLabel
            lines={['SAPPHIRE', 'BEZEL']}
            position={[-3.08, -4.08, 1.3]}
            size={[1.14, 0.32]}
            color="#a8dfff"
            font="800 40px Inter, Arial, sans-serif"
            letterSpacing={3}
            opacity={0.72}
          />
        )}
      </AnimatedLayer>

      <AnimatedLayer exploded={exploded} separatedZ={-3.35}>
        <group position-z={-0.92} {...backInteraction.events}>
          <mesh geometry={backRing} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={palette.caseSecondary}
              emissive={backInteraction.active ? palette.accent : '#000000'}
              emissiveIntensity={backInteraction.active ? 0.2 : 0}
              metalness={1}
              roughness={0.21}
              clearcoat={0.9}
              envMapIntensity={2}
            />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-z={-0.01}>
            <cylinderGeometry args={[3.94, 3.94, 0.14, 112]} />
            <meshPhysicalMaterial
              color="#a4c6d6"
              transmission={0.96}
              thickness={0.28}
              ior={1.46}
              roughness={0.05}
              transparent
              opacity={0.42}
              depthWrite={false}
              envMapIntensity={2}
            />
          </mesh>
          <mesh position-z={-0.18}>
            <torusGeometry args={[4.25, 0.055, 12, 112]} />
            <meshPhysicalMaterial color={palette.polished} metalness={1} roughness={0.13} />
          </mesh>
          <CanvasLabel
            lines={['ASTERION • CALIBRE H-01 • 31 JEWELS']}
            position={[0, -3.38, 0.185]}
            size={[2.86, 0.27]}
            color={palette.accentLight}
            font="700 52px Inter, Arial, sans-serif"
            letterSpacing={3}
            opacity={0.78}
          />
          <CanvasLabel
            lines={['LIMITED 001/999']}
            position={[0, 3.33, 0.185]}
            size={[1.78, 0.2]}
            color="#cfd7dc"
            font="700 46px Inter, Arial, sans-serif"
            letterSpacing={3}
            opacity={0.62}
          />
          <CanvasLabel
            lines={['WR 100M']}
            position={[-3.36, 0, 0.185]}
            size={[1.16, 0.18]}
            color="#aeb8bf"
            font="700 42px Inter, Arial, sans-serif"
            letterSpacing={3}
            opacity={0.52}
            rotationZ={Math.PI / 2}
          />
          <CanvasLabel
            lines={['SAPPHIRE DISPLAY BACK']}
            position={[3.36, 0, 0.185]}
            size={[1.92, 0.18]}
            color="#aeb8bf"
            font="700 42px Inter, Arial, sans-serif"
            letterSpacing={3}
            opacity={0.52}
            rotationZ={-Math.PI / 2}
          />
          <TickCaseback color={palette.accentLight} />
          {[0, 2, 4, 6, 8, 10].map((hour) => {
            const angle = (hour / 12) * Math.PI * 2 + Math.PI / 6
            return (
              <Screw
                key={hour}
                position={[Math.sin(angle) * 4.52, Math.cos(angle) * 4.52, 0.17]}
                radius={0.105}
                depth={0.09}
                color={palette.polished}
                rotation={angle}
              />
            )
          })}
          {exploded && (
            <CanvasLabel
              lines={['DISPLAY', 'BACK']}
              position={[2.58, -3.48, 0.22]}
              size={[1.04, 0.3]}
              color="#a8dfff"
              font="800 40px Inter, Arial, sans-serif"
              letterSpacing={3}
              opacity={0.68}
            />
          )}
        </group>
      </AnimatedLayer>
    </>
  )
}
