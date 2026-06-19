import type { ThreeEvent } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useAircraftStore } from '../../store/aircraftStore'
import { preferPartObject, registerPartObject, unregisterPartObject } from '../../utils/partFocusRegistry'

type MaterialSnapshot = Map<THREE.Mesh, THREE.Material | THREE.Material[]>

function cloneHighlighted(material: THREE.Material): THREE.Material {
  const clone = material.clone()
  if ('emissive' in clone && clone.emissive instanceof THREE.Color) {
    clone.emissive.set('#42d5ee')
    if ('emissiveIntensity' in clone && typeof clone.emissiveIntensity === 'number') clone.emissiveIntensity = 0.45
  } else if ('color' in clone && clone.color instanceof THREE.Color) {
    clone.color.lerp(new THREE.Color('#65e5fb'), 0.3)
  }
  if ('roughness' in clone && typeof clone.roughness === 'number') clone.roughness = Math.max(0.14, clone.roughness * 0.7)
  return clone
}

export function SelectablePart({ id, children }: { id: string; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const snapshot = useRef<MaterialSnapshot>(new Map())
  const hoveredPart = useAircraftStore((state) => state.hoveredPart)
  const selectedPart = useAircraftStore((state) => state.selectedPart)
  const hoverPart = useAircraftStore((state) => state.hoverPart)
  const selectPart = useAircraftStore((state) => state.selectPart)
  const active = hoveredPart === id || selectedPart === id
  const pointerStart = useRef<{ x: number; y: number; pointerType: string } | null>(null)
  const pointerMoved = useRef(false)

  useLayoutEffect(() => {
    const object = group.current
    if (!object) return
    registerPartObject(id, object)
    return () => unregisterPartObject(id, object)
  }, [id])

  useEffect(() => {
    const target = group.current
    if (!target) return

    if (active && snapshot.current.size === 0) {
      target.traverse((object) => {
        if (!(object instanceof THREE.Mesh) || !object.material) return
        snapshot.current.set(object, object.material)
        object.material = Array.isArray(object.material)
          ? object.material.map(cloneHighlighted)
          : cloneHighlighted(object.material)
      })
    } else if (!active && snapshot.current.size > 0) {
      snapshot.current.forEach((original, mesh) => {
        const highlighted = mesh.material
        const items = Array.isArray(highlighted) ? highlighted : [highlighted]
        items.forEach((material) => {
          if (material !== original && !(Array.isArray(original) && original.includes(material))) material.dispose()
        })
        mesh.material = original
      })
      snapshot.current.clear()
    }

    return () => {
      snapshot.current.forEach((original, mesh) => {
        const highlighted = mesh.material
        const items = Array.isArray(highlighted) ? highlighted : [highlighted]
        items.forEach((material) => material.dispose())
        mesh.material = original
      })
      snapshot.current.clear()
    }
  }, [active])

  const pointer = (event: ThreeEvent<PointerEvent>) => ({ x: event.clientX, y: event.clientY })
  const isTouch = (event: ThreeEvent<PointerEvent>) => event.nativeEvent.pointerType === 'touch'
  const movedSincePointerStart = (event: { clientX: number; clientY: number }) => {
    if (!pointerStart.current) return false
    return Math.hypot(event.clientX - pointerStart.current.x, event.clientY - pointerStart.current.y) > 8
  }

  return (
    <group
      ref={group}
      onPointerOver={(event) => {
        event.stopPropagation()
        if (isTouch(event)) return
        hoverPart(id, pointer(event))
        document.body.style.cursor = 'pointer'
      }}
      onPointerMove={(event) => {
        if (isTouch(event)) {
          if (movedSincePointerStart(event)) pointerMoved.current = true
          return
        }
        event.stopPropagation()
        if (movedSincePointerStart(event)) pointerMoved.current = true
        hoverPart(id, pointer(event))
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        if (isTouch(event)) return
        if (useAircraftStore.getState().hoveredPart === id) hoverPart(null)
        document.body.style.cursor = 'default'
      }}
      onPointerDown={(event) => {
        pointerStart.current = { ...pointer(event), pointerType: event.nativeEvent.pointerType }
        pointerMoved.current = false
      }}
      onClick={(event) => {
        event.stopPropagation()
        if (pointerStart.current && (pointerMoved.current || movedSincePointerStart(event))) {
          pointerStart.current = null
          pointerMoved.current = false
          return
        }
        pointerStart.current = null
        pointerMoved.current = false
        const nextSelection = selectedPart === id ? null : id
        preferPartObject(id, nextSelection ? group.current : null)
        selectPart(nextSelection)
      }}
    >
      {children}
    </group>
  )
}
