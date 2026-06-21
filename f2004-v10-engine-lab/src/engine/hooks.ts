import { useSyncExternalStore } from 'react'
import { engineSimulation } from './simulation'

export const useEngineSnapshot = () =>
  useSyncExternalStore(engineSimulation.subscribe, engineSimulation.getSnapshot, engineSimulation.getSnapshot)
