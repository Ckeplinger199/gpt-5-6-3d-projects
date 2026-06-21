import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { BuildingStyle } from '../types'
import { nightFactorForHour } from '../utils/math'
import {
  createAsphaltTexture,
  createFacadeTextures,
  createGrassTexture,
  createSidewalkTexture,
} from '../utils/textures'

export interface CityMaterials {
  facades: Record<BuildingStyle, THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial>
  road: THREE.MeshStandardMaterial
  sidewalk: THREE.MeshStandardMaterial
  grass: THREE.MeshStandardMaterial
  concrete: THREE.MeshStandardMaterial
  paleStone: THREE.MeshStandardMaterial
  brick: THREE.MeshStandardMaterial
  metal: THREE.MeshStandardMaterial
  darkMetal: THREE.MeshStandardMaterial
  rail: THREE.MeshStandardMaterial
  roadMarking: THREE.MeshStandardMaterial
  crosswalk: THREE.MeshStandardMaterial
  lobby: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial
  warmGlass: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial
  waterEdge: THREE.MeshStandardMaterial
  roof: THREE.MeshStandardMaterial
  hvac: THREE.MeshStandardMaterial
  treeTrunk: THREE.MeshStandardMaterial
  treeCanopy: THREE.MeshStandardMaterial
  treeCanopyLight: THREE.MeshStandardMaterial
  lampBulb: THREE.MeshStandardMaterial
  redAccent: THREE.MeshStandardMaterial
  yellowAccent: THREE.MeshStandardMaterial
  greenAccent: THREE.MeshStandardMaterial
  field: THREE.MeshStandardMaterial
  selected: THREE.MeshBasicMaterial
}

const buildingStyles: BuildingStyle[] = [
  'blue-glass',
  'green-glass',
  'bronze-glass',
  'silver-glass',
  'stone',
  'brick',
  'residential',
  'garage',
  'hotel',
]

export const useCityMaterials = (timeOfDay: number, reducedQuality = false): CityMaterials => {
  const materials = useMemo<CityMaterials>(() => {
    const facades = {} as Record<BuildingStyle, THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial>

    buildingStyles.forEach((style, index) => {
      const textures = createFacadeTextures(style, index + 1, reducedQuality)
      const isMasonry = style === 'stone' || style === 'brick' || style === 'garage' || style === 'hotel'
      const common = {
        map: textures.map,
        emissiveMap: textures.emissiveMap,
        emissive: new THREE.Color('#ffd8a0'),
        emissiveIntensity: 0.05,
        roughness: isMasonry ? 0.62 : 0.22,
        metalness: isMasonry ? 0.08 : 0.56,
        envMapIntensity: 1.5,
      }
      facades[style] = reducedQuality
        ? new THREE.MeshStandardMaterial(common)
        : new THREE.MeshPhysicalMaterial({ ...common, clearcoat: isMasonry ? 0.05 : 0.4, clearcoatRoughness: 0.2 })
    })

    return {
      facades,
      road: new THREE.MeshStandardMaterial({ map: createAsphaltTexture(reducedQuality), color: '#777777', roughness: 0.93, metalness: 0.03 }),
      sidewalk: new THREE.MeshStandardMaterial({ map: createSidewalkTexture(reducedQuality), color: '#b9b5ac', roughness: 0.9 }),
      grass: new THREE.MeshStandardMaterial({ map: createGrassTexture(reducedQuality), color: '#7daa78', roughness: 1 }),
      concrete: new THREE.MeshStandardMaterial({ color: '#8d8e8c', roughness: 0.88 }),
      paleStone: new THREE.MeshStandardMaterial({ color: '#c7bba9', roughness: 0.78 }),
      brick: new THREE.MeshStandardMaterial({ color: '#8a4c3a', roughness: 0.78 }),
      metal: new THREE.MeshStandardMaterial({ color: '#87959c', roughness: 0.36, metalness: 0.72 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: '#252c30', roughness: 0.45, metalness: 0.58 }),
      rail: new THREE.MeshStandardMaterial({ color: '#c7d0d2', roughness: 0.26, metalness: 0.9 }),
      roadMarking: new THREE.MeshStandardMaterial({ color: '#e6d9aa', roughness: 0.82 }),
      crosswalk: new THREE.MeshStandardMaterial({ color: '#e7e7df', roughness: 0.78 }),
      lobby: reducedQuality
        ? new THREE.MeshStandardMaterial({
            color: '#163541', emissive: '#ffc477', emissiveIntensity: 0.25,
            transparent: true, opacity: 0.78, roughness: 0.2, metalness: 0.25,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#163541', emissive: '#ffc477', emissiveIntensity: 0.25,
            transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.3, clearcoat: 0.7,
          }),
      warmGlass: reducedQuality
        ? new THREE.MeshStandardMaterial({
            color: '#7d9ca3', emissive: '#ffc97d', emissiveIntensity: 0.18,
            transparent: true, opacity: 0.72, roughness: 0.22, metalness: 0.32,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#7d9ca3', emissive: '#ffc97d', emissiveIntensity: 0.18,
            transparent: true, opacity: 0.72, roughness: 0.16, metalness: 0.42,
          }),
      waterEdge: new THREE.MeshStandardMaterial({ color: '#506c55', roughness: 1 }),
      roof: new THREE.MeshStandardMaterial({ color: '#3c4447', roughness: 0.7, metalness: 0.2 }),
      hvac: new THREE.MeshStandardMaterial({ color: '#a7adae', roughness: 0.55, metalness: 0.45 }),
      treeTrunk: new THREE.MeshStandardMaterial({ color: '#59432d', roughness: 1 }),
      treeCanopy: new THREE.MeshStandardMaterial({ color: '#2f633e', roughness: 0.95 }),
      treeCanopyLight: new THREE.MeshStandardMaterial({ color: '#4f814a', roughness: 0.95 }),
      lampBulb: new THREE.MeshStandardMaterial({ color: '#ffe0a3', emissive: '#ffbd61', emissiveIntensity: 0.4 }),
      redAccent: new THREE.MeshStandardMaterial({ color: '#b93435', roughness: 0.52, metalness: 0.18 }),
      yellowAccent: new THREE.MeshStandardMaterial({ color: '#e1a92f', roughness: 0.52, metalness: 0.15 }),
      greenAccent: new THREE.MeshStandardMaterial({ color: '#407e58', roughness: 0.75 }),
      field: new THREE.MeshStandardMaterial({ color: '#3d7f48', roughness: 0.98 }),
      selected: new THREE.MeshBasicMaterial({ color: '#7ee9ff', transparent: true, opacity: 0.22, depthWrite: false }),
    }
  }, [reducedQuality])

  useEffect(() => {
    const night = nightFactorForHour(timeOfDay)
    Object.values(materials.facades).forEach((material) => {
      material.emissiveIntensity = 0.035 + night * 1.75
      material.envMapIntensity = 1.25 + (1 - night) * 0.65
    })
    materials.lobby.emissiveIntensity = 0.22 + night * 2.2
    materials.warmGlass.emissiveIntensity = 0.15 + night * 1.6
    materials.lampBulb.emissiveIntensity = 0.25 + night * 4.5
  }, [materials, timeOfDay])

  useEffect(
    () => () => {
      const allMaterials = [
        ...Object.values(materials.facades),
        ...Object.values(materials).filter((value): value is THREE.Material => value instanceof THREE.Material),
      ]
      const disposed = new Set<THREE.Material>()
      allMaterials.forEach((material) => {
        if (disposed.has(material)) return
        disposed.add(material)
        const withMaps = material as THREE.Material & {
          map?: THREE.Texture | null
          emissiveMap?: THREE.Texture | null
        }
        withMaps.map?.dispose()
        withMaps.emissiveMap?.dispose()
        material.dispose()
      })
    },
    [materials],
  )

  return materials
}
