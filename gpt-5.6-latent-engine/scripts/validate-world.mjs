import fs from 'node:fs';
import path from 'node:path';

const context2d = {
  font: '',
  textAlign: '',
  textBaseline: '',
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  measureText(text) {
    return { width: String(text).length * 22 };
  },
  createRadialGradient() {
    return { addColorStop() {} };
  },
  fillRect() {},
  strokeRect() {},
  fillText() {},
};

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') {
      return {
        width: 128,
        height: 128,
        getContext: () => context2d,
      };
    }
    return {};
  },
};

const THREE = await import('three');
const { createLatentWorld } = await import('../src/scene/createLatentWorld.js');
const { MODE_DEFINITIONS } = await import('../src/core/ModeController.js');
const { StateMachine } = await import('../src/core/StateMachine.js');

const rootDir = path.resolve(import.meta.dirname, '..');
const readProjectFile = (relativePath) => fs.readFileSync(path.join(rootDir, relativePath), 'utf8');

const packageJson = JSON.parse(readProjectFile('package.json'));
if (packageJson.scripts?.['sync:trump-gpt'] !== 'node scripts/sync-trump-gpt-live-status.mjs') {
  throw new Error('Validation failed: package.json must define sync:trump-gpt.');
}

if (!fs.existsSync(path.join(rootDir, 'scripts/sync-trump-gpt-live-status.mjs'))) {
  throw new Error('Validation failed: Trump GPT sync script is missing.');
}

const appSource = readProjectFile('src/core/App.js');
const panelSourcePath = path.join(rootDir, 'src/ui/TrumpGptPanel.js');
const panelSource = fs.existsSync(panelSourcePath) ? fs.readFileSync(panelSourcePath, 'utf8') : '';
if (!`${appSource}\n${panelSource}`.includes('data-ui="trump-gpt-panel"')) {
  throw new Error('Validation failed: Trump GPT HUD panel marker is missing.');
}

const snapshotPath = path.join(rootDir, 'public/trump-gpt-live-status.json');
if (fs.existsSync(snapshotPath)) {
  const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  const forbiddenTextKeys = /\b(prompt|completion|response|generated|sample|text|content|message|persona|output)\b/i;
  const scanSnapshot = (value, location = 'snapshot') => {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => scanSnapshot(entry, `${location}[${index}]`));
      return;
    }
    if (!value || typeof value !== 'object') return;
    for (const [key, entry] of Object.entries(value)) {
      if (forbiddenTextKeys.test(key) && typeof entry === 'string' && entry.length > 80) {
        throw new Error(`Validation failed: snapshot contains bulk text-like field at ${location}.${key}.`);
      }
      scanSnapshot(entry, `${location}.${key}`);
    }
  };
  scanSnapshot(snapshot);
}

const stateMachine = new StateMachine();
stateMachine.setSpeed(3.75);
if (!stateMachine.start()) throw new Error('Validation failed: idle state should start.');
stateMachine.advance(0.05);
if (!stateMachine.pause()) throw new Error('Validation failed: running state should pause.');
if (stateMachine.start()) throw new Error('Validation failed: Start must not bypass the paused Resume path.');
if (!stateMachine.resume()) throw new Error('Validation failed: paused state should resume.');
if (!stateMachine.emergencyStop()) throw new Error('Validation failed: emergency stop should latch.');
if (stateMachine.start()) throw new Error('Validation failed: E-stop must block Start.');
stateMachine.reset();
const resetSnapshot = stateMachine.snapshot();
if (resetSnapshot.state !== 'idle' || resetSnapshot.speed !== 1 || resetSnapshot.simulationTime !== 0 || resetSnapshot.estopLatched) {
  throw new Error('Validation failed: reset did not restore StateMachine defaults.');
}

const scene = new THREE.Scene();
const events = [];
const world = createLatentWorld(scene, {
  onEvent: (message, level) => events.push({ message, level }),
});

world.setMode(MODE_DEFINITIONS.inference);
world.setDetailDensity(0.66);
world.setTokenFlow(0.72);

const runningState = {
  state: 'running',
  isRunning: true,
  isStopped: false,
  speed: 1,
};
world.setState(runningState);

for (let frame = 0; frame < 180; frame += 1) {
  world.update(1 / 60, frame / 60, runningState);
}

world.injectPrompt();
world.triggerToolCall();
world.triggerVerification();
world.addMemoryShard();
world.pruneReasoningBranch();
world.boostCreativity();
world.runEvalCase();
world.generateOutputWave();

for (let frame = 180; frame < 480; frame += 1) {
  world.update(1 / 60, frame / 60, runningState);
}

const telemetry = world.collectTelemetry('Overview');
const finiteTelemetry = [
  'tokenThroughput',
  'contextUtilization',
  'activeAttentionHeads',
  'reasoningBranches',
  'prunedBranches',
  'verificationPassRate',
  'outputCoherence',
  'coreLoad',
  'particleCount',
];

for (const key of finiteTelemetry) {
  if (!Number.isFinite(telemetry[key])) {
    throw new Error(`Validation failed: ${key} is not finite.`);
  }
}

const assertions = [
  [world.subsystems.towers.towers.length >= 12, 'Expected at least 12 transformer towers.'],
  [world.subsystems.reasoning.nodes.length >= 40, 'Expected at least 40 reasoning nodes.'],
  [world.subsystems.portals.portals.length === 6, 'Expected exactly 6 multimodal portals.'],
  [world.subsystems.tools.modules.length === 6, 'Expected exactly 6 tool modules.'],
  [world.getHotspots().length >= 12, 'Expected at least 12 hotspots.'],
  [telemetry.particleCount >= 100, 'Expected at least 100 visible nodes or particles.'],
  [events.length > 0, 'Expected diagnostics events to be emitted.'],
];

for (const [condition, message] of assertions) {
  if (!condition) throw new Error(`Validation failed: ${message}`);
}

world.setEmergency(true);
world.reset();

console.log('Latent Engine validation passed.');
console.table({
  transformerTowers: world.subsystems.towers.towers.length,
  reasoningNodes: world.subsystems.reasoning.nodes.length,
  multimodalPortals: world.subsystems.portals.portals.length,
  toolModules: world.subsystems.tools.modules.length,
  hotspots: world.getHotspots().length,
  emittedEvents: events.length,
  tokenThroughput: Math.round(telemetry.tokenThroughput),
  visibleParticles: telemetry.particleCount,
  outputCoherence: Math.round(telemetry.outputCoherence),
});
