
import type { MutableRefObject } from 'react'
import { trafficDensityForHour } from '../utils/math'
import type { CityMaterials } from './useCityMaterials'
import { TrafficSignal } from './traffic/TrafficSignal'
import { VehicleFleet } from './traffic/VehicleFleet'
import {
  busColors,
  busDimensions,
  busRoofScale,
  busRoutes,
  busSpeed,
  carColors,
  carDimensions,
  carSpeed,
  routes,
  serviceColors,
  serviceDimensions,
  serviceRoofScale,
  serviceRoutes,
  serviceSpeed,
  trafficSignalLocations,
} from './traffic/trafficRoutes'

interface TrafficProps {
  materials: CityMaterials
  simulationTime: MutableRefObject<number>
  timeOfDay: number
  reducedQuality?: boolean
}

export function Traffic({ materials, simulationTime, timeOfDay, reducedQuality = false }: TrafficProps) {
  const density = trafficDensityForHour(timeOfDay)

  return (
    <group>
      <VehicleFleet
        count={reducedQuality ? 24 : 72}
        dimensions={carDimensions}
        speedRange={carSpeed}
        colors={carColors}
        routes={routes}
        simulationTime={simulationTime}
        density={density}
        timeOfDay={timeOfDay}
      />
      <VehicleFleet
        count={reducedQuality ? 4 : 10}
        dimensions={busDimensions}
        speedRange={busSpeed}
        colors={busColors}
        routes={busRoutes}
        simulationTime={simulationTime}
        density={Math.min(1, density + 0.18)}
        timeOfDay={timeOfDay}
        roofScale={busRoofScale}
      />
      <VehicleFleet
        count={reducedQuality ? 3 : 8}
        dimensions={serviceDimensions}
        speedRange={serviceSpeed}
        colors={serviceColors}
        routes={serviceRoutes}
        simulationTime={simulationTime}
        density={Math.max(0.45, density)}
        timeOfDay={timeOfDay}
        roofScale={serviceRoofScale}
      />
      {trafficSignalLocations.slice(0, reducedQuality ? 4 : trafficSignalLocations.length).map((position, index) => (
        <TrafficSignal
          key={`traffic-signal-${position[0]}-${position[1]}`}
          position={position}
          phase={index * 1.9}
          materials={materials}
          simulationTime={simulationTime}
        />
      ))}
    </group>
  )
}
