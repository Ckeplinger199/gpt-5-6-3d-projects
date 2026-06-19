export type EnvironmentName = 'studio' | 'apron' | 'night-runway' | 'in-flight'
export type LiveryName = 'aether' | 'polar' | 'carbon'
export type CameraView = 'front-quarter' | 'rear-quarter' | 'side-profile' | 'top-down' | 'cockpit' | 'cabin' | 'engine' | 'landing-gear'
export type SimulationPreset = 'takeoff' | 'landing' | 'cruise' | 'night-approach'
export type ExteriorLightName = 'navigation' | 'beacon' | 'strobe' | 'landing' | 'taxi'
export type InteriorLightName = 'cockpit' | 'cabin' | 'cargo'
export type PointerPosition = { x: number; y: number }
export type ExteriorLights = Record<ExteriorLightName, boolean>
export type InteriorLights = Record<InteriorLightName, boolean>

export interface PartRecord {
  id: string
  label: string
  system: string
  description: string
  spec: string
  focusPosition: [number, number, number]
  focusTarget: [number, number, number]
}
