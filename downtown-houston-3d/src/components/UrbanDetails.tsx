
import type { MutableRefObject } from 'react'
import { nightFactorForHour } from '../utils/math'
import type { CityMaterials } from './useCityMaterials'
import { Bench, ConstructionZone, FoodTruck, StorefrontStrip } from './urbanDetails/StreetActivity'
import { Skybridge, StreetLamps, StreetSign, TunnelEntrance } from './urbanDetails/StreetFixtures'
import { InstancedTrees } from './urbanDetails/Trees'

interface UrbanDetailsProps {
  materials: CityMaterials
  timeOfDay: number
  simulationTime: MutableRefObject<number>
}

export function UrbanDetails({ materials, timeOfDay, simulationTime }: UrbanDetailsProps) {
  const night = nightFactorForHour(timeOfDay)
  const storefrontZ = [-270, -210, -150, -90, -30, 30, 90, 150, 210, 270]

  return (
    <group>
      <InstancedTrees materials={materials} />
      <StreetLamps materials={materials} />

      <Skybridge position={[-120, 23, -60]} size={[14, 7, 24]} materials={materials} />
      <Skybridge position={[-180, 27, 0]} size={[24, 7, 13]} materials={materials} />
      <Skybridge position={[244, 28, -30]} size={[75, 8, 11]} materials={materials} />
      <Skybridge position={[244, 24, 210]} size={[67, 7, 10]} materials={materials} />

      <TunnelEntrance position={[-176, 1.2, 56]} rotation={Math.PI} materials={materials} />
      <TunnelEntrance position={[-46, 1.2, 47]} rotation={Math.PI / 2} materials={materials} />
      <TunnelEntrance position={[-104, 1.2, -49]} rotation={0} materials={materials} />
      <TunnelEntrance position={[14, 1.2, 96]} rotation={Math.PI / 2} materials={materials} />

      {storefrontZ.map((z, index) => (
        <group key={`storefront-row-${z}`}>
          <StorefrontStrip z={z} side={-1} materials={materials} index={index} />
          <StorefrontStrip z={z + 8} side={1} materials={materials} index={index + 1} />
        </group>
      ))}

      <FoodTruck position={[106, 3, 94]} color="#d15942" materials={materials} />
      <FoodTruck position={[121, 3, 99]} color="#4090a0" materials={materials} />
      <FoodTruck position={[-190, 3, -226]} color="#d6a63e" materials={materials} />

      {[
        [112, 2, 6, 0],
        [112, 2, 32, 0],
        [188, 2, 92, Math.PI],
        [198, 2, 14, Math.PI / 2],
        [-166, 2, -222, Math.PI / 2],
        [-228, 2, -95, 0],
        [-270, 2, -176, 0],
        [-30, 2, -328, Math.PI / 2],
      ].map(([x, y, z, rotation], index) => (
        <Bench key={`bench-${index}`} position={[x, y, z]} rotation={rotation} materials={materials} />
      ))}

      <ConstructionZone materials={materials} simulationTime={simulationTime} />

      <StreetSign position={[-21, 1.2, -58]} text="Main St" materials={materials} />
      <StreetSign position={[-82, 1.2, -112]} text="Texas Ave" materials={materials} />
      <StreetSign position={[82, 1.2, 2]} text="McKinney" materials={materials} />
      <StreetSign position={[258, 1.2, 62]} text="Avenida" materials={materials} />
      <StreetSign position={[-322, 1.2, -178]} text="Bagby" materials={materials} />
      <StreetSign position={[-202, 1.2, 122]} text="Smith" materials={materials} />

      {[
        [-220, 16, -148],
        [-278, 15, -122],
        [126, 14, 35],
        [180, 14, 92],
        [246, 15, 8],
        [182, 16, 150],
        [-152, 13, -242],
      ].map(([x, y, z], index) => (
        <pointLight
          key={`district-light-${index}`}
          position={[x, y, z]}
          color={index % 2 ? '#ffd08b' : '#ffb96d'}
          intensity={night * 45}
          distance={75}
          decay={2}
        />
      ))}
    </group>
  )
}
