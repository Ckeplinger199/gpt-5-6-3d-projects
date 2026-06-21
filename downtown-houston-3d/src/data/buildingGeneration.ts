
import type { BuildingData, BuildingStyle, DistrictId } from '../types'
import { hash2, seeded } from '../utils/math'

const reservedRectangles: Array<[number, number, number, number]> = [
  [80, 220, -50, 115],
  [270, 340, -125, 165],
  [115, 245, 145, 275],
  [215, 350, -285, -130],
  [-335, -205, -200, -55],
  [-335, -265, -315, -225],
  [-330, -260, -5, 75],
  [35, 85, 245, 305],
]

const reservedCenters = new Set([
  '-120,-90',
  '-120,30',
  '-60,-30',
  '-180,30',
  '-180,-90',
  '-240,30',
  '-180,-210',
  '-240,-150',
  '-180,-150',
  '-300,-90',
  '-300,30',
])

const isReserved = (x: number, z: number) =>
  reservedCenters.has(`${x},${z}`) ||
  reservedRectangles.some(([minX, maxX, minZ, maxZ]) => x >= minX && x <= maxX && z >= minZ && z <= maxZ)

const districtForPosition = (x: number, z: number): DistrictId => {
  if (z < -300) return 'bayou'
  if (x < -200 && z < -60) return 'theater'
  if (z < -165 && x < 20) return 'market-square'
  if (x > 205 && z < 130) return 'convention'
  if (x > 95 && z > 125) return 'sports'
  if (Math.abs(x + 30) < 35) return 'main-street'
  if (z > 120) return 'south-downtown'
  return 'skyline-core'
}

const styleFor = (district: DistrictId, seed: number): BuildingStyle => {
  const value = seeded(seed)
  if (district === 'theater' || district === 'market-square') return value > 0.55 ? 'brick' : 'stone'
  if (district === 'south-downtown') return value > 0.78 ? 'garage' : value > 0.45 ? 'stone' : 'silver-glass'
  if (district === 'sports' || district === 'convention') return value > 0.65 ? 'hotel' : value > 0.3 ? 'silver-glass' : 'brick'
  if (value < 0.22) return 'green-glass'
  if (value < 0.47) return 'blue-glass'
  if (value < 0.62) return 'bronze-glass'
  if (value < 0.78) return 'silver-glass'
  return value < 0.9 ? 'stone' : 'residential'
}

const heightFor = (district: DistrictId, x: number, z: number, seed: number) => {
  const value = seeded(seed * 1.71)
  const coreDistance = Math.sqrt(Math.pow((x + 85) / 210, 2) + Math.pow((z + 10) / 190, 2))
  if (district === 'skyline-core' || district === 'main-street') {
    return 52 + value * Math.max(40, 168 - coreDistance * 95)
  }
  if (district === 'market-square') return 32 + value * 105
  if (district === 'theater') return 22 + value * 58
  if (district === 'south-downtown') return 26 + value * 78
  if (district === 'sports' || district === 'convention') return 24 + value * 88
  return 24 + value * 65
}

const buildingNames = [
  'Bayou Commerce Center',
  'Milam Exchange',
  'Louisiana Plaza',
  'Capitol Center',
  'Rusk Tower',
  'Lamar House',
  'Walker Center',
  'Texas Avenue Offices',
  'Prairie Street Lofts',
  'Avenida Hotel',
  'Main Street Center',
  'Travis Square',
  'Fannin Place',
  'Dallas Street Tower',
  'McKinney Center',
]

export const generateCityBuildings = (): BuildingData[] => {
  const buildings: BuildingData[] = []
  const xCenters = [-300, -240, -180, -120, -60, 0, 60, 120, 180, 240, 300]
  const zCenters = [-270, -210, -150, -90, -30, 30, 90, 150, 210, 270]

  for (const x of xCenters) {
    for (const z of zCenters) {
      if (isReserved(x, z)) continue

      const district = districtForPosition(x, z)
      const seed = Math.abs(x * 19 + z * 31)
      const density = hash2(x, z)
      if (density < (district === 'skyline-core' ? 0.05 : 0.13)) continue

      const split = density > 0.73 && district !== 'skyline-core'
      const count = split ? 2 : 1

      for (let index = 0; index < count; index += 1) {
        const localSeed = seed + index * 97
        const style = styleFor(district, localSeed)
        const height = heightFor(district, x, z, localSeed)
        const longAxisX = seeded(localSeed + 4) > 0.5
        const sizeBase = count === 1 ? 40 : 19
        const width = sizeBase * (0.78 + seeded(localSeed + 7) * 0.35)
        const depth = sizeBase * (0.78 + seeded(localSeed + 11) * 0.35)
        const offset = count === 1 ? 0 : index === 0 ? -11 : 11
        const px = x + (longAxisX ? offset : 0)
        const pz = z + (longAxisX ? 0 : offset)
        const nameIndex = Math.floor(seeded(localSeed + 18) * buildingNames.length)
        const name = buildingNames[nameIndex]
        const roundedHeight = Math.round(height)
        const id = `generic-${x}-${z}-${index}`
        const floorEstimate = Math.max(4, Math.round(roundedHeight / 4.2))

        buildings.push({
          id,
          name,
          district,
          position: [px, pz],
          size: [width, depth],
          height: roundedHeight,
          rotation: seeded(localSeed + 28) > 0.88 ? Math.PI / 2 : 0,
          style,
          podiumHeight: roundedHeight > 85 ? 10 + seeded(localSeed + 37) * 8 : 5,
          crown:
            roundedHeight > 135
              ? seeded(localSeed + 41) > 0.55
                ? 'mechanical'
                : 'antenna'
              : seeded(localSeed + 41) > 0.68
                ? 'step'
                : 'flat',
          selection: {
            id,
            type: 'building',
            name,
            eyebrow: `${district.replaceAll('-', ' ')} building`,
            description:
              style === 'garage'
                ? 'A ventilated structured parking block with open decks, vehicle ramps, service access and a lit ground-level entry.'
                : 'A procedurally authored downtown infill building with a detailed lobby, patterned facade, mechanical roof and street-facing service elements.',
            facts: [
              { label: 'Modeled height', value: `${roundedHeight} units` },
              { label: 'Approx. floors', value: `${floorEstimate}` },
              { label: 'Facade family', value: style.replaceAll('-', ' ') },
            ],
            tags: [district.replaceAll('-', ' '), style.replaceAll('-', ' '), 'Procedural infill'],
          },
        })
      }
    }
  }

  buildings.push(
    {
      id: 'garage-tundra',
      name: 'Arena Parking Garage',
      district: 'sports',
      position: [285, 205],
      size: [58, 82],
      height: 48,
      style: 'garage',
      podiumHeight: 5,
      crown: 'flat',
    },
    {
      id: 'garage-avenida',
      name: 'Avenida North Garage',
      district: 'convention',
      position: [245, -95],
      size: [48, 70],
      height: 52,
      style: 'garage',
      podiumHeight: 5,
      crown: 'flat',
    },
  )

  return buildings
}

export const genericBuildings = generateCityBuildings()
