export type TBMMode =
  | 'BORING'
  | 'RING_BUILD'
  | 'INSPECTION'
  | 'RESCUE'
  | 'FAULT_RECOVERY';

export type GeologyType =
  | 'soft-clay'
  | 'sand'
  | 'mixed-face'
  | 'hard-rock'
  | 'water-bearing';

export type FaultType =
  | 'water-ingress'
  | 'conveyor-jam'
  | 'torque-spike'
  | 'disc-cutter-wear'
  | 'alignment-drift'
  | 'ground-pressure-surge'
  | 'pump-failure'
  | 'ventilation-alarm';

export type CameraPreset =
  | 'overview'
  | 'cutterhead-front'
  | 'face-closeup'
  | 'shield-jacks'
  | 'segment-erector'
  | 'conveyor-follow'
  | 'rear-gantry'
  | 'lining-inspection'
  | 'technical-cutaway'
  | 'cinematic';

export type OverlayKey =
  | 'groundPressure'
  | 'waterIngress'
  | 'cutterWear'
  | 'torqueLoad'
  | 'thrustVectors'
  | 'materialFlow'
  | 'ringProgress'
  | 'alignment'
  | 'ventilation'
  | 'evacuation'
  | 'labels';

export type SubsystemKey =
  | 'cutterhead'
  | 'main-bearing'
  | 'face-chamber'
  | 'shield'
  | 'thrust-jacks'
  | 'segment-erector'
  | 'screw-conveyor'
  | 'belt-conveyor'
  | 'gantries'
  | 'ventilation'
  | 'rescue-chamber'
  | 'survey-system';

export interface GeologyProfile {
  id: GeologyType;
  label: string;
  description: string;
  hardness: number;
  abrasivity: number;
  permeability: number;
  baseFacePressureBar: number;
  nominalAdvanceMmMin: number;
  densityTPerM3: number;
  color: string;
  strata: string[];
}

export interface EventEntry {
  id: number;
  simTime: number;
  severity: 'INFO' | 'ADVISORY' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  message: string;
}

export interface OverlayState {
  groundPressure: boolean;
  waterIngress: boolean;
  cutterWear: boolean;
  torqueLoad: boolean;
  thrustVectors: boolean;
  materialFlow: boolean;
  ringProgress: boolean;
  alignment: boolean;
  ventilation: boolean;
  evacuation: boolean;
  labels: boolean;
}

export interface TBMTelemetry {
  advanceRateMmMin: number;
  chainageM: number;
  totalBoredM: number;
  cutterheadRpm: number;
  cutterheadTorqueMNm: number;
  thrustForceMN: number;
  facePressureBar: number;
  conveyorSpeedPct: number;
  conveyorLoadPct: number;
  extractionRateTph: number;
  waterInflowLpm: number;
  alignmentErrorMm: number;
  ringNumber: number;
  ringBuildProgress: number;
  cutterWearPct: number;
  machineHealthPct: number;
  groutProgress: number;
  jackExtension: number;
  muckBuildup: number;
  ventilationFlowPct: number;
}

export interface RenderTextState {
  currentMode: TBMMode;
  tbmRunning: boolean;
  paused: boolean;
  chainageM: number;
  tunnelProgressM: number;
  cutterheadRpm: number;
  thrustForceMN: number;
  torqueMNm: number;
  geologyType: GeologyType;
  activeFaults: FaultType[];
  ringBuildProgress: number;
  installedRingCount: number;
  selectedCamera: CameraPreset;
  overlayStates: OverlayState;
  machineHealthPct: number;
  latestEvent: string;
}
