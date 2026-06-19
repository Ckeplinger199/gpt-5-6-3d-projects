import { create } from 'zustand'
import type {
  CameraView,
  EnvironmentName,
  ExteriorLightName,
  ExteriorLights,
  InteriorLightName,
  InteriorLights,
  LiveryName,
  PointerPosition,
  SimulationPreset,
} from '../types'

interface AircraftState {
  engineOn: boolean
  thrust: number
  gearDeployed: boolean
  flapStage: 0 | 1 | 2 | 3
  spoilersRaised: boolean
  aileron: number
  elevator: number
  rudder: number
  passengerDoorOpen: boolean
  cargoDoorOpen: boolean
  exteriorLights: ExteriorLights
  interiorLights: InteriorLights
  exploded: boolean
  cutaway: boolean
  dayMode: boolean
  environment: EnvironmentName
  livery: LiveryName
  paused: boolean
  autoPresent: boolean
  simulationMode: boolean
  altitude: number
  airspeed: number
  activePreset: SimulationPreset | null
  cameraView: CameraView
  cameraCommand: number
  selectedPart: string | null
  hoveredPart: string | null
  pointer: PointerPosition
  controlPanelOpen: boolean
  setEngineOn: (value: boolean) => void
  setThrust: (value: number) => void
  setGearDeployed: (value: boolean) => void
  setFlapStage: (value: 0 | 1 | 2 | 3) => void
  setSpoilersRaised: (value: boolean) => void
  setAileron: (value: number) => void
  setElevator: (value: number) => void
  setRudder: (value: number) => void
  setPassengerDoorOpen: (value: boolean) => void
  setCargoDoorOpen: (value: boolean) => void
  setExteriorLight: (name: ExteriorLightName, value: boolean) => void
  setInteriorLight: (name: InteriorLightName, value: boolean) => void
  setExploded: (value: boolean) => void
  setCutaway: (value: boolean) => void
  setDayMode: (value: boolean) => void
  setEnvironment: (value: EnvironmentName) => void
  setLivery: (value: LiveryName) => void
  setPaused: (value: boolean) => void
  setAutoPresent: (value: boolean) => void
  setSimulationMode: (value: boolean) => void
  setAltitude: (value: number) => void
  setAirspeed: (value: number) => void
  applyPreset: (preset: SimulationPreset) => void
  setCameraView: (value: CameraView) => void
  resetCamera: () => void
  selectPart: (id: string | null) => void
  hoverPart: (id: string | null, pointer?: PointerPosition) => void
  setControlPanelOpen: (value: boolean) => void
  resetAircraft: () => void
}

const exteriorDefaults: ExteriorLights = { navigation: true, beacon: true, strobe: false, landing: false, taxi: false }
const interiorDefaults: InteriorLights = { cockpit: true, cabin: true, cargo: false }
const clampUnit = (value: number) => Math.max(0, Math.min(1, value))
const clampSigned = (value: number) => Math.max(-1, Math.min(1, value))

export const useAircraftStore = create<AircraftState>((set) => ({
  engineOn: true,
  thrust: 0.34,
  gearDeployed: true,
  flapStage: 0,
  spoilersRaised: false,
  aileron: 0,
  elevator: 0,
  rudder: 0,
  passengerDoorOpen: false,
  cargoDoorOpen: false,
  exteriorLights: exteriorDefaults,
  interiorLights: interiorDefaults,
  exploded: false,
  cutaway: false,
  dayMode: true,
  environment: 'studio',
  livery: 'aether',
  paused: false,
  autoPresent: false,
  simulationMode: false,
  altitude: 0,
  airspeed: 0,
  activePreset: null,
  cameraView: 'front-quarter',
  cameraCommand: 0,
  selectedPart: null,
  hoveredPart: null,
  pointer: { x: 0, y: 0 },
  controlPanelOpen: false,
  setEngineOn: (value) => set({ engineOn: value, activePreset: null }),
  setThrust: (value) => set({ thrust: clampUnit(value), activePreset: null }),
  setGearDeployed: (value) => set({ gearDeployed: value, activePreset: null }),
  setFlapStage: (value) => set({ flapStage: value, activePreset: null }),
  setSpoilersRaised: (value) => set({ spoilersRaised: value, activePreset: null }),
  setAileron: (value) => set({ aileron: clampSigned(value), activePreset: null }),
  setElevator: (value) => set({ elevator: clampSigned(value), activePreset: null }),
  setRudder: (value) => set({ rudder: clampSigned(value), activePreset: null }),
  setPassengerDoorOpen: (value) => set({ passengerDoorOpen: value }),
  setCargoDoorOpen: (value) => set({ cargoDoorOpen: value }),
  setExteriorLight: (name, value) => set((state) => ({ exteriorLights: { ...state.exteriorLights, [name]: value } })),
  setInteriorLight: (name, value) => set((state) => ({ interiorLights: { ...state.interiorLights, [name]: value } })),
  setExploded: (value) => set({ exploded: value, selectedPart: null }),
  setCutaway: (value) => set({ cutaway: value }),
  setDayMode: (value) => set({ dayMode: value }),
  setEnvironment: (value) => set((state) => ({
    environment: value,
    dayMode: value === 'night-runway' ? false : value === 'in-flight' ? true : state.dayMode,
  })),
  setLivery: (value) => set({ livery: value }),
  setPaused: (value) => set({ paused: value }),
  setAutoPresent: (value) => set({ autoPresent: value }),
  setSimulationMode: (value) => set({ simulationMode: value }),
  setAltitude: (value) => set({ altitude: Math.max(0, Math.min(45000, value)), activePreset: null }),
  setAirspeed: (value) => set({ airspeed: Math.max(0, Math.min(520, value)), activePreset: null }),
  applyPreset: (preset) => {
    if (preset === 'takeoff') {
      set({
        activePreset: preset, simulationMode: true, engineOn: true, thrust: 0.94, gearDeployed: true,
        flapStage: 1, spoilersRaised: false, altitude: 0, airspeed: 156, dayMode: true, environment: 'apron',
        exteriorLights: { navigation: true, beacon: true, strobe: true, landing: true, taxi: false },
      })
      return
    }
    if (preset === 'landing') {
      set({
        activePreset: preset, simulationMode: true, engineOn: true, thrust: 0.38, gearDeployed: true,
        flapStage: 3, spoilersRaised: false, altitude: 1350, airspeed: 142, dayMode: true, environment: 'in-flight',
        exteriorLights: { navigation: true, beacon: true, strobe: true, landing: true, taxi: false },
      })
      return
    }
    if (preset === 'cruise') {
      set({
        activePreset: preset, simulationMode: true, engineOn: true, thrust: 0.72, gearDeployed: false,
        flapStage: 0, spoilersRaised: false, altitude: 37000, airspeed: 455, dayMode: true, environment: 'in-flight',
        exteriorLights: { navigation: true, beacon: true, strobe: true, landing: false, taxi: false },
      })
      return
    }
    set({
      activePreset: preset, simulationMode: true, engineOn: true, thrust: 0.34, gearDeployed: true,
      flapStage: 3, spoilersRaised: false, altitude: 900, airspeed: 138, dayMode: false, environment: 'night-runway',
      exteriorLights: { navigation: true, beacon: true, strobe: true, landing: true, taxi: true },
      interiorLights: { cockpit: true, cabin: true, cargo: false },
    })
  },
  setCameraView: (value) => set((state) => ({ cameraView: value, cameraCommand: state.cameraCommand + 1, autoPresent: false, selectedPart: null, hoveredPart: null })),
  resetCamera: () => set((state) => ({ cameraView: 'front-quarter', cameraCommand: state.cameraCommand + 1, autoPresent: false, selectedPart: null, hoveredPart: null })),
  selectPart: (id) => set((state) => ({ selectedPart: id, cameraCommand: id ? state.cameraCommand + 1 : state.cameraCommand, autoPresent: false })),
  hoverPart: (id, pointer) => set((state) => ({ hoveredPart: id, pointer: pointer ?? state.pointer })),
  setControlPanelOpen: (value) => set({ controlPanelOpen: value }),
  resetAircraft: () => set((state) => ({
    engineOn: true, thrust: 0.34, gearDeployed: true, flapStage: 0, spoilersRaised: false,
    aileron: 0, elevator: 0, rudder: 0, passengerDoorOpen: false, cargoDoorOpen: false,
    exteriorLights: exteriorDefaults, interiorLights: interiorDefaults, exploded: false, cutaway: false,
    paused: false, autoPresent: false, simulationMode: false, altitude: 0, airspeed: 0, activePreset: null,
    selectedPart: null, hoveredPart: null, cameraView: 'front-quarter', cameraCommand: state.cameraCommand + 1,
  })),
}))
