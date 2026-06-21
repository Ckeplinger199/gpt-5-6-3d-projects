import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { getHighPhase } from '../game/highSystem'
import { moodIcon } from '../game/moods'
import { useGameStore } from '../game/store'
import type { CharacterId } from '../game/types'
import { CharacterGeometry } from './CharacterGeometry'

const sittingKinds = new Set(['sit', 'relax', 'watchTv', 'playGame', 'readBook', 'soloSession', 'groupSession'])
const workingKinds = new Set(['workGig', 'practiceCoding', 'browseWeb', 'payBills'])
const eatingKinds = new Set(['snack', 'cookMeal', 'cookSimple'])

export const Avatar = ({ characterId }: { characterId: CharacterId }) => {
  const character = useGameStore((state) => state.characters[characterId])
  const selected = useGameStore((state) => state.selectedCharacterId === characterId)
  const activeObject = useGameStore((state) => {
    const objectId = state.characters[characterId]?.currentAction?.objectId
    return objectId ? state.objects.find((object) => object.id === objectId) : undefined
  })
  const characters = useGameStore((state) => state.characters)
  const householdIds = Object.keys(characters)
  const selectCharacter = useGameStore((state) => state.selectCharacter)
  const reduceMotion = useGameStore((state) => state.settings.reduceMotion)
  const showLabels = useGameStore((state) => state.settings.showLabels)
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)

  const seatOffset = useMemo(() => {
    const index = householdIds.indexOf(characterId)
    if (index < 0) return 0
    return ((index % 3) - 1) * 0.62
  }, [characterId, householdIds])

  useFrame(({ clock }, delta) => {
    if (!character || !groupRef.current || !bodyRef.current) return
    const action = character.currentAction
    const kind = action?.kind ?? ''
    let targetX = character.position[0]
    let targetY = 0
    let targetZ = character.position[1]
    let targetBodyRoll = 0

    if (action?.status === 'performing' && activeObject) {
      if (kind === 'sleep' || kind === 'nap') {
        targetX = activeObject.position[0]
        targetY = 0.82
        targetZ = activeObject.position[2]
        targetBodyRoll = -Math.PI / 2
      } else if (sittingKinds.has(kind) && (activeObject.type === 'sofa' || activeObject.type === 'chair')) {
        targetX = activeObject.position[0] + seatOffset
        targetY = 0.5
        targetZ = activeObject.position[2] - 0.08
      } else if (activeObject.type === 'shower') {
        targetX = activeObject.position[0]
        targetZ = activeObject.position[2]
      }
    }

    const smoothing = 1 - Math.exp(-delta * 7)
    groupRef.current.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), smoothing)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, character.facing, smoothing)
    bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, targetBodyRoll, smoothing)

    const time = clock.elapsedTime
    const walking = action?.status === 'walking'
    const sitting = action?.status === 'performing' && sittingKinds.has(kind)
    const working = action?.status === 'performing' && workingKinds.has(kind)
    const eating = action?.status === 'performing' && eatingKinds.has(kind)
    const showering = action?.status === 'performing' && kind === 'shower'
    const sleeping = action?.status === 'performing' && (kind === 'sleep' || kind === 'nap')
    const session = action?.status === 'performing' && (kind === 'soloSession' || kind === 'groupSession')
    const motionScale = reduceMotion ? 0.2 : 1
    const gait = Math.sin(time * 9) * 0.72 * motionScale

    if (!sleeping) {
      bodyRef.current.position.y = walking
        ? Math.abs(Math.sin(time * 9)) * 0.05 * motionScale
        : Math.sin(time * 1.7) * 0.015 * motionScale
    }

    if (!leftArmRef.current || !rightArmRef.current || !leftLegRef.current || !rightLegRef.current) return

    if (walking) {
      leftArmRef.current.rotation.x = gait
      rightArmRef.current.rotation.x = -gait
      leftLegRef.current.rotation.x = -gait
      rightLegRef.current.rotation.x = gait
    } else if (sitting) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -1.2, smoothing)
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -1.2, smoothing)
      const handMotion = session ? -0.75 + Math.sin(time * 2) * 0.12 : -0.35
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, handMotion, smoothing)
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, handMotion, smoothing)
    } else if (working) {
      leftArmRef.current.rotation.x = -0.95 + Math.sin(time * 7) * 0.08 * motionScale
      rightArmRef.current.rotation.x = -0.95 - Math.sin(time * 7) * 0.08 * motionScale
      leftLegRef.current.rotation.x = 0
      rightLegRef.current.rotation.x = 0
    } else if (eating) {
      rightArmRef.current.rotation.x = -1.45 + Math.sin(time * 4) * 0.28 * motionScale
      leftArmRef.current.rotation.x = -0.3
      leftLegRef.current.rotation.x = 0
      rightLegRef.current.rotation.x = 0
    } else if (showering) {
      leftArmRef.current.rotation.x = -0.8 + Math.sin(time * 3) * 0.35 * motionScale
      rightArmRef.current.rotation.x = -1.1 - Math.sin(time * 2.7) * 0.25 * motionScale
      leftLegRef.current.rotation.x = 0
      rightLegRef.current.rotation.x = 0
    } else {
      const idle = Math.sin(time * 1.3 + characterId.length) * 0.08 * motionScale
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, idle, smoothing)
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -idle, smoothing)
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, smoothing)
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, smoothing)
    }
  })

  if (!character) return null

  const phase = getHighPhase(character)
  const action = character.currentAction
  const bubble =
    phase === 'Too high'
      ? 'Water. Couch. No decisions.'
      : phase === 'Very high' && character.vibe === 'Munchies'
        ? 'Snack radar activated'
        : phase === 'Very high'
          ? 'Standing seems ambitious'
          : action?.status === 'walking'
            ? `→ ${action.label}`
            : character.thought
  const labelHeight = 2.82 * character.appearance.height
  const bubbleHeight = 3.45 * character.appearance.height

  return (
    <group
      ref={groupRef}
      position={[character.position[0], 0, character.position[1]]}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'default'
      }}
      onClick={(event) => {
        event.stopPropagation()
        selectCharacter(characterId)
      }}
    >
      <CharacterGeometry
        character={character}
        mood={character.mood}
        phase={phase}
        high={character.high}
        selected={selected}
        bodyRef={bodyRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
      />

      {showLabels && (
        <Html position={[0, labelHeight, 0]} center zIndexRange={[45, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`avatar-label ${selected ? 'is-selected' : ''}`}>
            <span className="avatar-mood" aria-hidden="true">{moodIcon(character.mood)}</span>
            <strong>{character.name}</strong>
            <small>{action ? `${action.status === 'walking' ? 'Walking · ' : ''}${action.label}` : character.mood}</small>
          </div>
        </Html>
      )}

      {(selected || hovered || phase !== 'Sober') && (
        <Html position={[0.58, bubbleHeight, 0]} center zIndexRange={[45, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`thought-bubble phase-${phase.toLowerCase().replace(' ', '-')}`}>
            <span>{bubble}</span>
          </div>
        </Html>
      )}
    </group>
  )
}
