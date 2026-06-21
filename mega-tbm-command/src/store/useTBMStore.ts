import { create } from 'zustand';
import { GEOLOGY_PROFILES } from '../data/geology';
import { FAULT_LABELS } from '../data/labels';
import type {
  CameraPreset,
  EventEntry,
  FaultType,
  GeologyType,
  OverlayKey,
  OverlayState,
  RenderTextState,
  SubsystemKey,
  TBMMode,
  TBMTelemetry,
} from '../types/simulator';

const RING_WIDTH_M = 1.8;
const RING_SEGMENTS = 8;
const BUILD_DURATION_SECONDS = 32;
const EXCAVATION_AREA_M2 = Math.PI * 5.9 * 5.9;

let eventId = 10;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const damp = (current: number, target: number, rate: number, dtSeconds: number) =>
  current + (target - current) * (1 - Math.exp(-rate * dtSeconds));

const defaultOverlays: OverlayState = {
  groundPressure: false,
  waterIngress: false,
  cutterWear: false,
  torqueLoad: true,
  thrustVectors: false,
  materialFlow: true,
  ringProgress: true,
  alignment: true,
  ventilation: false,
  evacuation: false,
  labels: true,
};

const initialTelemetry: TBMTelemetry = {
  advanceRateMmMin: 41.8,
  chainageM: 842.64,
  totalBoredM: 842.64,
  cutterheadRpm: 1.42,
  cutterheadTorqueMNm: 5.82,
  thrustForceMN: 76,
  facePressureBar: 3.11,
  conveyorSpeedPct: 68,
  conveyorLoadPct: 61,
  extractionRateTph: 612,
  waterInflowLpm: 8.4,
  alignmentErrorMm: 2.8,
  ringNumber: 468,
  ringBuildProgress: 0,
  cutterWearPct: 18.6,
  machineHealthPct: 94,
  groutProgress: 1,
  jackExtension: 0.56,
  muckBuildup: 0.08,
  ventilationFlowPct: 92,
};

const initialEvents: EventEntry[] = [
  {
    id: 1,
    simTime: 0,
    severity: 'SUCCESS',
    message: 'TBM control system online; all essential interlocks healthy.',
  },
  {
    id: 2,
    simTime: 4,
    severity: 'INFO',
    message: 'Mixed-face pressure map loaded from probe drilling model.',
  },
  {
    id: 3,
    simTime: 8,
    severity: 'INFO',
    message: 'Cutterhead synchronized at 1.42 rpm; spoil extraction stable.',
  },
];

const autoTargets: Record<GeologyType, { rpm: number; thrust: number; conveyor: number }> = {
  'soft-clay': { rpm: 1.75, thrust: 63, conveyor: 58 },
  sand: { rpm: 2.05, thrust: 68, conveyor: 75 },
  'mixed-face': { rpm: 1.45, thrust: 77, conveyor: 68 },
  'hard-rock': { rpm: 1.02, thrust: 94, conveyor: 58 },
  'water-bearing': { rpm: 1.22, thrust: 62, conveyor: 70 },
};

const faultPenalty: Record<FaultType, number> = {
  'water-ingress': 7,
  'conveyor-jam': 12,
  'torque-spike': 8,
  'disc-cutter-wear': 4,
  'alignment-drift': 4,
  'ground-pressure-surge': 8,
  'pump-failure': 12,
  'ventilation-alarm': 15,
};

interface TBMStore {
  projectName: string;
  mode: TBMMode;
  previousMode: TBMMode;
  running: boolean;
  paused: boolean;
  autoControl: boolean;
  simulationSpeed: number;
  geology: GeologyType;
  faults: FaultType[];
  selectedCamera: CameraPreset;
  cameraRevision: number;
  selectedSubsystem: SubsystemKey;
  overlays: OverlayState;
  rpmSetpoint: number;
  thrustSetpointMN: number;
  conveyorSetpointPct: number;
  elapsedSimSeconds: number;
  advanceSinceRingM: number;
  resumeAfterRingBuild: boolean;
  telemetry: TBMTelemetry;
  events: EventEntry[];
  latestEvent: string;

  toggleRunning: () => void;
  setRunning: (running: boolean) => void;
  togglePause: () => void;
  setAutoControl: (automatic: boolean) => void;
  setSimulationSpeed: (speed: number) => void;
  setRpmSetpoint: (rpm: number) => void;
  setThrustSetpoint: (thrust: number) => void;
  setConveyorSetpoint: (speed: number) => void;
  setGeology: (geology: GeologyType) => void;
  setMode: (mode: TBMMode) => void;
  startRingBuild: () => void;
  activateRescueMode: () => void;
  exitRescueMode: () => void;
  injectFault: (fault: FaultType) => void;
  clearFault: (fault: FaultType) => void;
  clearAllFaults: () => void;
  resetSimulation: () => void;
  toggleOverlay: (overlay: OverlayKey) => void;
  setCamera: (camera: CameraPreset) => void;
  selectSubsystem: (subsystem: SubsystemKey) => void;
  advance: (milliseconds: number) => void;
  renderToText: () => RenderTextState;
}

function appendEvent(
  events: EventEntry[],
  simTime: number,
  severity: EventEntry['severity'],
  message: string,
): EventEntry[] {
  return [
    ...events,
    { id: eventId++, simTime, severity, message },
  ].slice(-60);
}

function eventSeverityForFault(fault: FaultType): EventEntry['severity'] {
  if (fault === 'pump-failure' || fault === 'ventilation-alarm') return 'CRITICAL';
  if (fault === 'conveyor-jam' || fault === 'water-ingress') return 'WARNING';
  return 'ADVISORY';
}

function overlayForFault(fault: FaultType): Partial<OverlayState> {
  switch (fault) {
    case 'water-ingress':
    case 'pump-failure':
      return { waterIngress: true };
    case 'disc-cutter-wear':
      return { cutterWear: true };
    case 'torque-spike':
      return { torqueLoad: true };
    case 'alignment-drift':
      return { alignment: true };
    case 'ground-pressure-surge':
      return { groundPressure: true };
    case 'ventilation-alarm':
      return { ventilation: true, evacuation: true };
    case 'conveyor-jam':
      return { materialFlow: true };
  }
}

export const useTBMStore = create<TBMStore>()((set, get) => ({
  projectName: 'Mega Tunnel Boring Machine Command',
  mode: 'BORING',
  previousMode: 'BORING',
  running: true,
  paused: false,
  autoControl: true,
  simulationSpeed: 1,
  geology: 'mixed-face',
  faults: [],
  selectedCamera: 'overview',
  cameraRevision: 0,
  selectedSubsystem: 'cutterhead',
  overlays: { ...defaultOverlays },
  rpmSetpoint: 1.45,
  thrustSetpointMN: 77,
  conveyorSetpointPct: 68,
  elapsedSimSeconds: 12,
  advanceSinceRingM: 0.84,
  resumeAfterRingBuild: true,
  telemetry: { ...initialTelemetry },
  events: initialEvents.map((event) => ({ ...event })),
  latestEvent: initialEvents.at(-1)?.message ?? '',

  toggleRunning: () => {
    const { running, mode, elapsedSimSeconds, events } = get();
    if (mode !== 'BORING') return;
    const next = !running;
    const message = next
      ? 'Boring command accepted; cutterhead and extraction ramping up.'
      : 'Operator stop accepted; cutterhead coasting down under control.';
    set({
      running: next,
      events: appendEvent(events, elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },

  setRunning: (running) => {
    set({ running });
  },

  togglePause: () => {
    const { paused, elapsedSimSeconds, events } = get();
    const next = !paused;
    const message = next
      ? 'Simulation clock paused; mechanical state held.'
      : 'Simulation clock resumed.';
    set({
      paused: next,
      events: appendEvent(events, elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },

  setAutoControl: (automatic) => {
    const { elapsedSimSeconds, events } = get();
    const message = automatic
      ? 'Automatic pressure, thrust, and extraction coordination enabled.'
      : 'Manual setpoint control enabled; protection interlocks remain active.';
    set({
      autoControl: automatic,
      events: appendEvent(events, elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },

  setSimulationSpeed: (speed) => {
    const state = get();
    const next = clamp(speed, 0.25, 4);
    if (next === state.simulationSpeed) return;
    const message = `Simulation rate set to ${next}×.`;
    set({
      simulationSpeed: next,
      events: appendEvent(state.events, state.elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },
  setRpmSetpoint: (rpm) => set({ rpmSetpoint: clamp(rpm, 0, 4) }),
  setThrustSetpoint: (thrust) => set({ thrustSetpointMN: clamp(thrust, 0, 120) }),
  setConveyorSetpoint: (speed) => set({ conveyorSetpointPct: clamp(speed, 0, 100) }),

  setGeology: (geology) => {
    const { elapsedSimSeconds, events } = get();
    const profile = GEOLOGY_PROFILES[geology];
    const message = `Geology model switched to ${profile.label}; automatic control retuned.`;
    set({
      geology,
      events: appendEvent(events, elapsedSimSeconds, 'ADVISORY', message),
      latestEvent: message,
    });
  },

  setMode: (mode) => {
    const state = get();
    if (mode === 'RING_BUILD') {
      state.startRingBuild();
      return;
    }
    if (mode === 'RESCUE') {
      state.activateRescueMode();
      return;
    }

    const messages: Record<Exclude<TBMMode, 'RING_BUILD' | 'RESCUE'>, string> = {
      BORING: 'Boring mode selected; production systems available.',
      INSPECTION: 'Inspection mode selected; shield cutaway and technical labels active.',
      FAULT_RECOVERY: 'Fault recovery mode selected; machine held for controlled intervention.',
    };
    const message = messages[mode];
    set({
      previousMode: state.mode,
      mode,
      running: mode === 'BORING' ? state.running : false,
      selectedCamera: mode === 'INSPECTION' ? 'technical-cutaway' : state.selectedCamera,
      cameraRevision: mode === 'INSPECTION' ? state.cameraRevision + 1 : state.cameraRevision,
      overlays:
        mode === 'INSPECTION'
          ? { ...state.overlays, labels: true, thrustVectors: true, materialFlow: true }
          : state.overlays,
      events: appendEvent(state.events, state.elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },

  startRingBuild: () => {
    const state = get();
    if (state.mode !== 'BORING') return;
    const message = `Ring ${state.telemetry.ringNumber + 1} build started; thrust jacks entering reset sequence.`;
    set({
      previousMode: state.mode,
      mode: 'RING_BUILD',
      resumeAfterRingBuild: state.running,
      running: false,
      selectedCamera: 'segment-erector',
      cameraRevision: state.cameraRevision + 1,
      telemetry: {
        ...state.telemetry,
        ringBuildProgress: 0.001,
        groutProgress: 0,
      },
      events: appendEvent(state.events, state.elapsedSimSeconds, 'INFO', message),
      latestEvent: message,
    });
  },

  activateRescueMode: () => {
    const state = get();
    if (state.mode === 'RESCUE') return;
    const message = 'RESCUE MODE ACTIVE: excavation stopped, evacuation lighting and refuge ventilation prioritized.';
    set({
      previousMode: state.mode,
      mode: 'RESCUE',
      running: false,
      paused: false,
      selectedCamera: 'rear-gantry',
      cameraRevision: state.cameraRevision + 1,
      overlays: {
        ...state.overlays,
        evacuation: true,
        ventilation: true,
        labels: true,
        waterIngress: state.faults.includes('water-ingress') || state.faults.includes('pump-failure'),
      },
      events: appendEvent(state.events, state.elapsedSimSeconds, 'CRITICAL', message),
      latestEvent: message,
    });
  },

  exitRescueMode: () => {
    const state = get();
    const nextMode: TBMMode = state.faults.length ? 'FAULT_RECOVERY' : 'BORING';
    const message = state.faults.length
      ? 'Rescue mode stood down; unresolved faults transferred to recovery control.'
      : 'Rescue mode stood down; tunnel returned to controlled boring standby.';
    set({
      mode: nextMode,
      running: false,
      overlays: {
        ...state.overlays,
        evacuation: state.faults.includes('ventilation-alarm'),
        ventilation: state.faults.includes('ventilation-alarm'),
      },
      events: appendEvent(state.events, state.elapsedSimSeconds, 'ADVISORY', message),
      latestEvent: message,
    });
  },

  injectFault: (fault) => {
    const state = get();
    if (state.faults.includes(fault)) return;
    const label = FAULT_LABELS[fault];
    const message = `${label} injected; telemetry and machine response updated.`;
    const telemetry = { ...state.telemetry };
    if (fault === 'disc-cutter-wear') telemetry.cutterWearPct = clamp(telemetry.cutterWearPct + 11, 0, 100);
    if (fault === 'alignment-drift') telemetry.alignmentErrorMm += 6;
    if (fault === 'water-ingress') telemetry.waterInflowLpm += 95;

    set({
      faults: [...state.faults, fault],
      overlays: { ...state.overlays, ...overlayForFault(fault) },
      telemetry,
      events: appendEvent(state.events, state.elapsedSimSeconds, eventSeverityForFault(fault), message),
      latestEvent: message,
    });
  },

  clearFault: (fault) => {
    const state = get();
    if (!state.faults.includes(fault)) return;
    const message = `${FAULT_LABELS[fault]} cleared after operator recovery checks.`;
    set({
      faults: state.faults.filter((item) => item !== fault),
      events: appendEvent(state.events, state.elapsedSimSeconds, 'SUCCESS', message),
      latestEvent: message,
    });
  },

  clearAllFaults: () => {
    const state = get();
    if (!state.faults.length) return;
    const message = 'All injected faults cleared; systems remain in controlled standby pending restart.';
    set({
      faults: [],
      mode: state.mode === 'RESCUE' ? 'RESCUE' : 'FAULT_RECOVERY',
      running: false,
      events: appendEvent(state.events, state.elapsedSimSeconds, 'SUCCESS', message),
      latestEvent: message,
    });
  },

  resetSimulation: () => {
    const message = 'Simulation reset to the commissioned mixed-face operating state.';
    const events = appendEvent(
      initialEvents.map((event) => ({ ...event })),
      12,
      'INFO',
      message,
    );
    set({
      mode: 'BORING',
      previousMode: 'BORING',
      running: true,
      paused: false,
      autoControl: true,
      simulationSpeed: 1,
      geology: 'mixed-face',
      faults: [],
      selectedCamera: 'overview',
      cameraRevision: get().cameraRevision + 1,
      selectedSubsystem: 'cutterhead',
      overlays: { ...defaultOverlays },
      rpmSetpoint: 1.45,
      thrustSetpointMN: 77,
      conveyorSetpointPct: 68,
      elapsedSimSeconds: 12,
      advanceSinceRingM: 0.84,
      resumeAfterRingBuild: true,
      telemetry: { ...initialTelemetry },
      events,
      latestEvent: message,
    });
  },

  toggleOverlay: (overlay) => {
    const state = get();
    set({ overlays: { ...state.overlays, [overlay]: !state.overlays[overlay] } });
  },

  setCamera: (camera) => set((state) => ({
    selectedCamera: camera,
    cameraRevision: state.cameraRevision + 1,
  })),
  selectSubsystem: (subsystem) => set({ selectedSubsystem: subsystem }),

  advance: (milliseconds) => {
    const state = get();
    if (state.paused || milliseconds <= 0) return;

    const dt = clamp(milliseconds / 1000, 0, 2) * state.simulationSpeed;
    const elapsed = state.elapsedSimSeconds + dt;
    const profile = GEOLOGY_PROFILES[state.geology];
    const telemetry = { ...state.telemetry };
    let events = state.events;
    let latestEvent = state.latestEvent;
    let mode = state.mode;
    let running = state.running;
    let advanceSinceRingM = state.advanceSinceRingM;

    const has = (fault: FaultType) => state.faults.includes(fault);
    const automatic = autoTargets[state.geology];
    let targetRpm = state.autoControl ? automatic.rpm : state.rpmSetpoint;
    let targetThrust = state.autoControl ? automatic.thrust : state.thrustSetpointMN;
    let targetConveyor = state.autoControl ? automatic.conveyor : state.conveyorSetpointPct;

    if (state.autoControl) {
      if (has('conveyor-jam')) targetRpm *= 0.38;
      if (has('torque-spike')) targetRpm *= 0.68;
      if (has('water-ingress') || has('ground-pressure-surge')) targetThrust *= 0.82;
      if (telemetry.cutterWearPct > 75) targetRpm *= 0.78;
    }

    const boringActive = mode === 'BORING' && running;

    if (mode === 'RING_BUILD') {
      const previousProgress = telemetry.ringBuildProgress;
      const nextProgress = clamp(previousProgress + dt / BUILD_DURATION_SECONDS, 0, 1);
      const previousSegment = Math.floor(previousProgress * RING_SEGMENTS);
      const nextSegment = Math.floor(nextProgress * RING_SEGMENTS);

      telemetry.cutterheadRpm = damp(telemetry.cutterheadRpm, 0, 1.8, dt);
      telemetry.cutterheadTorqueMNm = damp(telemetry.cutterheadTorqueMNm, 0.4, 1.4, dt);
      telemetry.advanceRateMmMin = 0;
      telemetry.conveyorSpeedPct = damp(telemetry.conveyorSpeedPct, 0, 1.2, dt);
      telemetry.extractionRateTph = damp(telemetry.extractionRateTph, 0, 0.8, dt);
      telemetry.ringBuildProgress = nextProgress;
      telemetry.groutProgress = clamp((nextProgress - 0.62) / 0.38, 0, 1);
      telemetry.jackExtension =
        nextProgress < 0.16
          ? 0.92 - (nextProgress / 0.16) * 0.72
          : 0.2 + 0.16 * Math.sin(nextProgress * Math.PI * 8) ** 2;

      if (nextSegment > previousSegment && nextProgress < 0.999) {
        const installed = Math.min(nextSegment, RING_SEGMENTS);
        const message = `Lining segment ${installed}/${RING_SEGMENTS} seated and bolt position verified.`;
        events = appendEvent(events, elapsed, 'INFO', message);
        latestEvent = message;
      }

      if (nextProgress >= 1) {
        const completedRing = telemetry.ringNumber + 1;
        telemetry.ringNumber = completedRing;
        telemetry.ringBuildProgress = 0;
        telemetry.groutProgress = 1;
        telemetry.jackExtension = 0.16;
        advanceSinceRingM = 0;
        mode = 'BORING';
        running = state.resumeAfterRingBuild;
        const message = `Ring ${completedRing} complete; annulus grout confirmed and thrust cycle released.`;
        events = appendEvent(events, elapsed, 'SUCCESS', message);
        latestEvent = message;
      }
    } else {
      telemetry.cutterheadRpm = damp(telemetry.cutterheadRpm, boringActive ? targetRpm : 0, 0.72, dt);
      telemetry.thrustForceMN = damp(
        telemetry.thrustForceMN,
        boringActive ? targetThrust : mode === 'FAULT_RECOVERY' ? Math.min(targetThrust, 22) : 8,
        0.48,
        dt,
      );
      telemetry.conveyorSpeedPct = damp(
        telemetry.conveyorSpeedPct,
        boringActive && !has('conveyor-jam') ? targetConveyor : 0,
        0.86,
        dt,
      );

      const oscillation =
        Math.sin(elapsed * 1.7) * 0.16 +
        Math.sin(elapsed * 0.47 + 1.4) * 0.11 +
        (state.geology === 'mixed-face' ? Math.sin(elapsed * 3.1) * 0.24 : 0);
      const torqueTarget = boringActive
        ? 1.05 +
          profile.hardness * (telemetry.cutterheadRpm * 2.45 + telemetry.thrustForceMN * 0.036) +
          telemetry.muckBuildup * 2.8 +
          (has('torque-spike') ? 3.8 : 0) +
          (has('conveyor-jam') ? 1.5 : 0) +
          (has('ground-pressure-surge') ? 0.75 : 0) +
          oscillation
        : 0.45;
      telemetry.cutterheadTorqueMNm = damp(telemetry.cutterheadTorqueMNm, torqueTarget, 1.4, dt);

      const pressureTarget =
        profile.baseFacePressureBar +
        (telemetry.thrustForceMN / 100) * (0.58 + profile.permeability * 0.45) +
        telemetry.muckBuildup * 0.5 +
        (has('ground-pressure-surge') ? 1.55 : 0) +
        (has('water-ingress') ? 0.28 : 0);
      telemetry.facePressureBar = damp(telemetry.facePressureBar, pressureTarget, 0.9, dt);

      const torqueDerate = clamp(1 - Math.max(0, telemetry.cutterheadTorqueMNm - 8.5) * 0.1, 0.25, 1);
      const pressureHigh = telemetry.facePressureBar > profile.baseFacePressureBar + 1.25;
      const pressureDerate = pressureHigh ? 0.72 : 1;
      const extractionDerate = has('conveyor-jam') ? 0.08 : clamp(1 - telemetry.muckBuildup * 0.45, 0.4, 1);
      const rpmRatio = telemetry.cutterheadRpm / Math.max(0.3, automatic.rpm);
      const thrustRatio = Math.sqrt(telemetry.thrustForceMN / Math.max(10, automatic.thrust));
      const advanceRate = boringActive
        ? profile.nominalAdvanceMmMin * rpmRatio * thrustRatio * torqueDerate * pressureDerate * extractionDerate
        : 0;
      telemetry.advanceRateMmMin = damp(telemetry.advanceRateMmMin, clamp(advanceRate, 0, 115), 1.1, dt);

      const advanceM = (telemetry.advanceRateMmMin / 1000 / 60) * dt;
      telemetry.chainageM += advanceM;
      telemetry.totalBoredM += advanceM;
      advanceSinceRingM += advanceM;
      telemetry.jackExtension = clamp(0.12 + (advanceSinceRingM / RING_WIDTH_M) * 0.82, 0.12, 0.96);

      const generatedTph =
        (telemetry.advanceRateMmMin / 1000) * EXCAVATION_AREA_M2 * profile.densityTPerM3 * 60;
      const conveyorCapacityTph = (telemetry.conveyorSpeedPct / 100) * 1050;
      const extractionTarget = has('conveyor-jam')
        ? 0
        : Math.min(conveyorCapacityTph, generatedTph + telemetry.muckBuildup * 320);
      telemetry.extractionRateTph = damp(telemetry.extractionRateTph, extractionTarget, 1.0, dt);
      const imbalance = (generatedTph - telemetry.extractionRateTph) / 900;
      telemetry.muckBuildup = clamp(
        telemetry.muckBuildup + imbalance * dt * 0.12 + (has('conveyor-jam') && boringActive ? dt * 0.055 : 0),
        0,
        1.4,
      );
      telemetry.conveyorLoadPct = clamp(
        generatedTph / Math.max(120, conveyorCapacityTph) * 100 + telemetry.muckBuildup * 28,
        0,
        has('conveyor-jam') ? 126 : 108,
      );

      const waterTarget =
        profile.permeability * 12 +
        (has('water-ingress') ? 185 : 0) +
        (has('pump-failure') ? 95 : 0) +
        Math.max(0, telemetry.facePressureBar - profile.baseFacePressureBar) * profile.permeability * 8;
      telemetry.waterInflowLpm = damp(
        telemetry.waterInflowLpm,
        waterTarget * (has('pump-failure') ? 1.85 : 1),
        0.72,
        dt,
      );

      const driftRate = has('alignment-drift') ? 0.62 : 0.06 * Math.sin(elapsed * 0.3);
      const correctionRate = state.autoControl && !has('alignment-drift') ? -telemetry.alignmentErrorMm * 0.075 : 0;
      telemetry.alignmentErrorMm = clamp(
        telemetry.alignmentErrorMm + (driftRate + correctionRate) * dt,
        -80,
        80,
      );

      const wearRate =
        telemetry.cutterheadRpm ** 2 * profile.hardness * profile.abrasivity * 0.0002 *
        (has('torque-spike') ? 2.2 : 1);
      telemetry.cutterWearPct = clamp(telemetry.cutterWearPct + wearRate * dt, 0, 100);
      telemetry.groutProgress = damp(telemetry.groutProgress, 1, 0.32, dt);

      if (
        state.autoControl &&
        mode === 'BORING' &&
        advanceSinceRingM >= RING_WIDTH_M &&
        boringActive
      ) {
        const message = `Advance stroke reached ${RING_WIDTH_M.toFixed(1)} m; automatic ring-build interlock engaged.`;
        events = appendEvent(events, elapsed, 'INFO', message);
        latestEvent = message;
        mode = 'RING_BUILD';
        running = false;
        telemetry.ringBuildProgress = 0.001;
        telemetry.groutProgress = 0;
      }
    }

    const ventilationTarget =
      mode === 'RESCUE' ? 100 : has('ventilation-alarm') ? 42 : has('pump-failure') ? 88 : 94;
    telemetry.ventilationFlowPct = damp(telemetry.ventilationFlowPct, ventilationTarget, 0.8, dt);

    const penalties = state.faults.reduce((sum, fault) => sum + faultPenalty[fault], 0);
    const overloadPenalty = Math.max(0, telemetry.cutterheadTorqueMNm - 8.5) * 2.4;
    const waterPenalty = Math.max(0, telemetry.waterInflowLpm - 90) * 0.025;
    const alignmentPenalty = Math.max(0, Math.abs(telemetry.alignmentErrorMm) - 12) * 0.16;
    const healthTarget = clamp(
      100 - telemetry.cutterWearPct * 0.22 - penalties - overloadPenalty - waterPenalty - alignmentPenalty,
      3,
      100,
    );
    telemetry.machineHealthPct = damp(telemetry.machineHealthPct, healthTarget, 0.45, dt);

    set({
      elapsedSimSeconds: elapsed,
      telemetry,
      events,
      latestEvent,
      mode,
      running,
      advanceSinceRingM,
    });
  },

  renderToText: () => {
    const state = get();
    const t = state.telemetry;
    return {
      currentMode: state.mode,
      tbmRunning: state.running,
      paused: state.paused,
      chainageM: Number(t.chainageM.toFixed(3)),
      tunnelProgressM: Number(t.totalBoredM.toFixed(3)),
      cutterheadRpm: Number(t.cutterheadRpm.toFixed(3)),
      thrustForceMN: Number(t.thrustForceMN.toFixed(2)),
      torqueMNm: Number(t.cutterheadTorqueMNm.toFixed(3)),
      geologyType: state.geology,
      activeFaults: [...state.faults],
      ringBuildProgress: Number(t.ringBuildProgress.toFixed(4)),
      installedRingCount: t.ringNumber,
      selectedCamera: state.selectedCamera,
      overlayStates: { ...state.overlays },
      machineHealthPct: Number(t.machineHealthPct.toFixed(2)),
      latestEvent: state.latestEvent,
    };
  },
}));

export const selectAlertLevel = (state: TBMStore): 'NORMAL' | 'ADVISORY' | 'WARNING' | 'CRITICAL' => {
  if (state.mode === 'RESCUE' || state.faults.includes('ventilation-alarm') || state.faults.includes('pump-failure')) {
    return 'CRITICAL';
  }
  if (
    state.faults.includes('conveyor-jam') ||
    state.faults.includes('water-ingress') ||
    state.telemetry.machineHealthPct < 55
  ) {
    return 'WARNING';
  }
  if (state.faults.length || state.telemetry.machineHealthPct < 80) return 'ADVISORY';
  return 'NORMAL';
};
