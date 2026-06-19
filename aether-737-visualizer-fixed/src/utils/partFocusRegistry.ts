import * as THREE from 'three'

const partObjects = new Map<string, Set<THREE.Object3D>>()
const preferredObjects = new Map<string, THREE.Object3D>()

export function registerPartObject(id: string, object: THREE.Object3D) {
  const objects = partObjects.get(id) ?? new Set<THREE.Object3D>()
  objects.add(object)
  partObjects.set(id, objects)
}

export function unregisterPartObject(id: string, object: THREE.Object3D) {
  const objects = partObjects.get(id)
  objects?.delete(object)
  if (objects?.size === 0) partObjects.delete(id)
  if (preferredObjects.get(id) === object) preferredObjects.delete(id)
}

export function preferPartObject(id: string, object: THREE.Object3D | null) {
  if (object) preferredObjects.set(id, object)
  else preferredObjects.delete(id)
}

export interface PartWorldBounds {
  box: THREE.Box3
  center: THREE.Vector3
  size: THREE.Vector3
  radius: number
}

function expandObjectBounds(box: THREE.Box3, object: THREE.Object3D) {
  object.updateWorldMatrix(true, true)
  const objectBounds = new THREE.Box3().setFromObject(object, true)
  if (!objectBounds.isEmpty()) box.union(objectBounds)
}

export function getPartWorldBounds(id: string): PartWorldBounds | null {
  const objects = partObjects.get(id)
  if (!objects?.size) return null

  const box = new THREE.Box3()
  const preferred = preferredObjects.get(id)
  if (preferred && objects.has(preferred)) {
    expandObjectBounds(box, preferred)
  } else {
    objects.forEach((object) => expandObjectBounds(box, object))
  }
  if (box.isEmpty()) return null

  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  return { box, center, size, radius: Math.max(0.25, size.length() * 0.5) }
}
