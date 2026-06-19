import { formatDuration, formatNumber } from '../utils/math.js';

export class Telemetry {
  constructor() {
    this.lastSnapshot = null;
  }

  capture(controller, activeCamera) {
    const raw = controller.getSnapshot();
    const snapshot = {
      ...raw,
      activeCamera,
      progressLabel: `${formatNumber(raw.operationProgress, 0)}%`,
      stateProgressLabel: `${formatNumber(raw.stateProgress, 0)}%`,
      depthLabel: `${formatNumber(raw.casingDepth, 1)} ft`,
      targetDepthLabel: `${formatNumber(raw.targetDepth, 0)} ft`,
      blockHeightLabel: `${formatNumber(raw.blockHeight, 1)} ft`,
      hookloadLabel: `${formatNumber(raw.hookload, 0)} klbf`,
      torqueLabel: `${formatNumber(raw.tongTorque, 0)} ft·lbf`,
      windLabel: `${formatNumber(raw.windSpeed, 1)} mph`,
      standpipeLabel: `${formatNumber(raw.standpipePressure, 0)} psi`,
      pitVolumeLabel: `${formatNumber(raw.pitVolume, 1)} bbl`,
      etaLabel: formatDuration(raw.estimatedSecondsRemaining),
      speedLabel: `${raw.speed.toFixed(raw.speed < 1 ? 2 : 1)}x`,
    };
    this.lastSnapshot = snapshot;
    return snapshot;
  }
}
