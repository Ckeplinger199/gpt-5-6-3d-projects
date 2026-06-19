export const MODE_DEFINITIONS = Object.freeze({
  inference: {
    id: 'inference',
    label: 'Inference Run',
    shortLabel: 'Inference',
    primary: '#69e9ff',
    secondary: '#6f8cff',
    accent: '#62f5b1',
    coreIntensity: 1.0,
    ringSpeed: 1.0,
    tokenMultiplier: 1.1,
    branchMultiplier: 0.45,
    creativity: 0.32,
    safety: 0.45,
    verification: 0.58,
    active: ['core', 'attention', 'towers', 'tokens', 'verification', 'output'],
    routes: ['text-in', 'split-a', 'split-b', 'recombine', 'output'],
    camera: 'overview',
  },
  reasoning: {
    id: 'reasoning',
    label: 'Deep Reasoning',
    shortLabel: 'Reasoning',
    primary: '#b584ff',
    secondary: '#6de5ff',
    accent: '#ffd66f',
    coreIntensity: 1.18,
    ringSpeed: 0.72,
    tokenMultiplier: 0.72,
    branchMultiplier: 1.45,
    creativity: 0.58,
    safety: 0.62,
    verification: 0.88,
    active: ['core', 'attention', 'towers', 'tokens', 'reasoning', 'verification', 'output'],
    routes: ['text-in', 'reasoning-out', 'reasoning-return', 'verification', 'output'],
    camera: 'reasoning',
  },
  fusion: {
    id: 'fusion',
    label: 'Multimodal Fusion',
    shortLabel: 'Fusion',
    primary: '#ff72cb',
    secondary: '#6deaff',
    accent: '#ffd26f',
    coreIntensity: 1.38,
    ringSpeed: 1.22,
    tokenMultiplier: 1.55,
    branchMultiplier: 0.62,
    creativity: 0.68,
    safety: 0.52,
    verification: 0.6,
    active: ['core', 'attention', 'towers', 'tokens', 'portals', 'output'],
    routes: ['text-in', 'image-in', 'audio-in', 'video-in', 'code-in', 'tool-in', 'recombine', 'output'],
    camera: 'attention',
  },
  agent: {
    id: 'agent',
    label: 'Tool Use Agent',
    shortLabel: 'Agent',
    primary: '#61f5b0',
    secondary: '#69d8ff',
    accent: '#ffce70',
    coreIntensity: 1.16,
    ringSpeed: 0.9,
    tokenMultiplier: 0.92,
    branchMultiplier: 0.88,
    creativity: 0.42,
    safety: 0.68,
    verification: 0.82,
    active: ['core', 'attention', 'tokens', 'reasoning', 'tools', 'verification', 'output'],
    routes: ['text-in', 'tool-out', 'tool-return', 'verification', 'output'],
    camera: 'tools',
  },
  memory: {
    id: 'memory',
    label: 'Memory Retrieval',
    shortLabel: 'Memory',
    primary: '#6fffd7',
    secondary: '#7a92ff',
    accent: '#e7ff78',
    coreIntensity: 0.96,
    ringSpeed: 0.58,
    tokenMultiplier: 0.62,
    branchMultiplier: 0.35,
    creativity: 0.3,
    safety: 0.48,
    verification: 0.54,
    active: ['core', 'attention', 'tokens', 'memory', 'output'],
    routes: ['text-in', 'memory-out', 'memory-return', 'output'],
    camera: 'memory',
  },
  safety: {
    id: 'safety',
    label: 'Safety Alignment',
    shortLabel: 'Safety',
    primary: '#ff7b8e',
    secondary: '#6deaff',
    accent: '#68f7b4',
    coreIntensity: 0.88,
    ringSpeed: 0.54,
    tokenMultiplier: 0.58,
    branchMultiplier: 0.74,
    creativity: 0.2,
    safety: 1,
    verification: 0.96,
    active: ['core', 'attention', 'tokens', 'reasoning', 'safety', 'verification', 'output'],
    routes: ['text-in', 'reasoning-out', 'safety-route', 'verification', 'output'],
    camera: 'core',
  },
  creative: {
    id: 'creative',
    label: 'Creative Explosion',
    shortLabel: 'Creative',
    primary: '#ff5ec8',
    secondary: '#7e7cff',
    accent: '#ffe36f',
    coreIntensity: 1.62,
    ringSpeed: 1.68,
    tokenMultiplier: 1.9,
    branchMultiplier: 1.8,
    creativity: 1,
    safety: 0.38,
    verification: 0.44,
    active: ['core', 'attention', 'towers', 'tokens', 'reasoning', 'portals', 'output'],
    routes: ['text-in', 'image-in', 'audio-in', 'split-a', 'split-b', 'reasoning-out', 'reasoning-return', 'output'],
    camera: 'cinematic',
  },
  eval: {
    id: 'eval',
    label: 'Eval Gauntlet',
    shortLabel: 'Eval',
    primary: '#ffd36e',
    secondary: '#65dfff',
    accent: '#72f5aa',
    coreIntensity: 1.1,
    ringSpeed: 1.02,
    tokenMultiplier: 1.05,
    branchMultiplier: 0.82,
    creativity: 0.36,
    safety: 0.74,
    verification: 1,
    active: ['core', 'attention', 'towers', 'tokens', 'reasoning', 'verification', 'eval', 'output'],
    routes: ['eval-in', 'split-a', 'recombine', 'verification', 'output'],
    camera: 'verification',
  },
});

export class ModeController {
  constructor(initialMode = 'inference') {
    this.modeId = MODE_DEFINITIONS[initialMode] ? initialMode : 'inference';
    this.listeners = new Set();
  }

  get mode() {
    return MODE_DEFINITIONS[this.modeId];
  }

  setMode(modeId, source = 'ui') {
    if (!MODE_DEFINITIONS[modeId] || modeId === this.modeId) return false;
    const previous = this.mode;
    this.modeId = modeId;
    const next = this.mode;
    this.listeners.forEach((listener) => listener(next, previous, source));
    return true;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  isActive(subsystem) {
    return this.mode.active.includes(subsystem);
  }

  options() {
    return Object.values(MODE_DEFINITIONS).map(({ id, label }) => ({ id, label }));
  }
}
