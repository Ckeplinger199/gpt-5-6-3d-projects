
import { ChaseTower, HeritagePlaza, Main609, TCEnergy, WellsFargo } from './landmarks/SkylineTowers'
import { CityHall, MarketSquareTower, PostHouston } from './landmarks/MarketCivicLandmarks'
import { ConventionCenter, DaikinPark, MarriottMarquis, ToyotaCenter } from './landmarks/ConventionSportsLandmarks'
import { TheaterBuildings } from './landmarks/TheaterLandmarks'
import type { LandmarksProps } from './landmarks/SelectableLandmark'

export function Landmarks({ materials, labels, selectedId, onSelect }: LandmarksProps) {
  const common = { materials, labels, selectedId, onSelect }
  return (
    <group>
      <ChaseTower {...common} />
      <HeritagePlaza {...common} />
      <Main609 {...common} />
      <WellsFargo {...common} />
      <TCEnergy {...common} />
      <MarketSquareTower {...common} />
      <MarriottMarquis {...common} />
      <ConventionCenter {...common} />
      <ToyotaCenter {...common} />
      <DaikinPark {...common} />
      <TheaterBuildings {...common} />
      <CityHall {...common} />
      <PostHouston {...common} />
    </group>
  )
}
