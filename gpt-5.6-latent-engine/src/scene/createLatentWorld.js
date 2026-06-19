import * as THREE from 'three';
import { clamp, damp } from '../utils/math.js';
import { LatentEnvironment } from '../objects/LatentEnvironment.js';
import { LatentCore } from '../objects/LatentCore.js';
import { AttentionRings } from '../objects/AttentionRings.js';
import { TransformerTowers } from '../objects/TransformerTowers.js';
import { TokenStreams } from '../objects/TokenStreams.js';
import { ContextVault } from '../objects/ContextVault.js';
import { ReasoningLattice } from '../objects/ReasoningLattice.js';
import { MultimodalPortals } from '../objects/MultimodalPortals.js';
import { ToolDock } from '../objects/ToolDock.js';
import { VerificationChamber } from '../objects/VerificationChamber.js';
import { OutputForge } from '../objects/OutputForge.js';
import { SafetyField } from '../objects/SafetyField.js';
import { EvalGauntlet } from '../objects/EvalGauntlet.js';

export function createLatentWorld(scene, { onEvent = () => {} } = {}) {
  const root = new THREE.Group();
  root.name = 'GPT-5.6 Latent Engine World';
  scene.add(root);

  const environment = new LatentEnvironment();
  const core = new LatentCore({ onEvent });
  const attention = new AttentionRings({ onEvent });
  const towers = new TransformerTowers({ onEvent });
  const tokens = new TokenStreams({ onEvent });
  const memory = new ContextVault({ onEvent });
  const reasoning = new ReasoningLattice({ onEvent });
  const portals = new MultimodalPortals();
  const tools = new ToolDock({ onEvent });
  const verification = new VerificationChamber({ onEvent });
  const output = new OutputForge({ onEvent });
  const safety = new SafetyField({ onEvent });
  const evalGauntlet = new EvalGauntlet({ onEvent });

  [
    environment.group,
    towers.group,
    tokens.group,
    attention.group,
    portals.group,
    memory.group,
    reasoning.group,
    tools.group,
    verification.group,
    output.group,
    evalGauntlet.group,
    core.group,
    safety.group,
  ].forEach((group) => root.add(group));

  const subsystems = { environment, core, attention, towers, tokens, memory, reasoning, portals, tools, verification, output, safety, eval: evalGauntlet };
  const anchors = createHotspotAnchors(root);
  let mode = null;
  let state = { state: 'idle', isRunning: false, isStopped: false, speed: 1 };
  let detailDensity = 0.66;
  let tokenFlow = 0.72;
  let particlesVisible = true;
  let safetyVisible = true;
  let outputCoherence = 92;

  function setMode(nextMode) {
    mode = nextMode;
    Object.values(subsystems).forEach((subsystem) => subsystem.setMode?.(nextMode));
  }

  function setState(nextState) {
    state = nextState;
  }

  function setDetailDensity(value) {
    detailDensity = clamp(Number(value), 0.1, 1);
    Object.values(subsystems).forEach((subsystem) => subsystem.setDetailDensity?.(detailDensity));
  }

  function setTokenFlow(value) {
    tokenFlow = clamp(Number(value), 0.1, 1);
    tokens.setFlowIntensity(tokenFlow);
  }

  function setParticlesVisible(visible) {
    particlesVisible = Boolean(visible);
    environment.setParticlesVisible(particlesVisible);
    tokens.setParticlesVisible(particlesVisible);
  }

  function setSafetyVisible(visible) {
    safetyVisible = Boolean(visible);
    safety.setVisible(safetyVisible);
  }

  function setEmergency(active) {
    core.setEmergency(active);
    safety.setEmergency(active);
  }

  function update(delta, time, nextState = state) {
    state = nextState;
    environment.update(delta, time);
    core.update(delta, time, state);
    attention.update(delta, time);
    towers.update(delta, time);
    tokens.update(delta, time);
    memory.update(delta, time);
    reasoning.update(delta, time);
    portals.update(delta, time);
    tools.update(delta, time);
    verification.update(delta, time);
    safety.update(delta, time);
    evalGauntlet.update(delta, time);

    const creativityPenalty = (mode?.creativity ?? 0.3) * 3.5;
    const evalBonus = mode?.id === 'eval' ? Math.min(3, evalGauntlet.evalScore * 0.03) : 0;
    const targetCoherence = clamp(verification.outputConfidence - creativityPenalty + evalBonus, 35, 99.7);
    outputCoherence = damp(outputCoherence, targetCoherence, 1.8, delta || 0.016);
    output.setQuality(outputCoherence);
    output.update(delta, time);
  }

  function reset() {
    Object.values(subsystems).forEach((subsystem) => subsystem.reset?.());
    outputCoherence = 92;
    setDetailDensity(detailDensity);
    setTokenFlow(tokenFlow);
    setParticlesVisible(particlesVisible);
    setSafetyVisible(safetyVisible);
    if (mode) setMode(mode);
  }

  function injectPrompt() {
    tokens.injectBurst();
    core.boost(1.5);
    attention.synchronize();
    towers.boost();
  }

  function triggerToolCall() {
    tools.triggerCall();
    core.boost(1.1);
  }

  function triggerVerification() {
    verification.trigger(true);
  }

  function addMemoryShard() {
    memory.addShard();
  }

  function pruneReasoningBranch() {
    reasoning.pruneBranch(true);
  }

  function boostCreativity() {
    reasoning.boostCreativity();
    core.boost(4);
    output.generateWave(false);
  }

  function runEvalCase() {
    evalGauntlet.runCase(true);
    verification.trigger(null, false);
  }

  function flushContext() {
    memory.flush();
  }

  function generateOutputWave() {
    output.generateWave(true);
    core.boost(0.8);
  }

  function getActiveSubsystems() {
    const active = new Set(mode?.active || []);
    return {
      core: true,
      attention: active.has('attention'),
      towers: active.has('towers'),
      tokens: tokens.activeRouteCount > 0,
      memory: active.has('memory') || memory.activeRetrievals > 0,
      reasoning: active.has('reasoning'),
      portals: active.has('portals') || portals.activePortalCount > 1,
      tools: active.has('tools') || tools.toolCallsActive > 0,
      verification: active.has('verification') || verification.checkTimer > 0,
      safety: active.has('safety') || safety.emergency,
      output: active.has('output'),
      eval: active.has('eval') || evalGauntlet.caseTimer > 0,
    };
  }

  function collectTelemetry(cameraMode = 'Overview') {
    const active = getActiveSubsystems();
    const complexity = reasoning.branchCount * 0.95 + tokens.activeRouteCount * 3.1 + tools.toolCallsActive * 48 + memory.activeRetrievals * 8;
    const latency = state.isRunning ? (20 + complexity + (verification.checkTimer > 0 ? 35 : 0)) / Math.max(0.25, state.speed || 1) : 0;
    const creativity = clamp((mode?.creativity ?? 0.3) * 100 + (core.boostTimer > 0 ? 12 : 0), 0, 100);
    const visibleReasoningNodes = reasoning.nodes.filter((node) => node.mesh.visible && !node.pruned).length;
    const visibleEvalPackets = evalGauntlet.packets.filter((packet) => packet.visible).length;
    const particleCount = environment.particleCount
      + tokens.particleCount
      + core.orbitData.length
      + visibleReasoningNodes
      + visibleEvalPackets
      + memory.shards.filter((shard) => shard.visible).length;

    return {
      currentMode: mode?.label ?? 'Inference Run',
      simulationState: state.state.toUpperCase(),
      tokenThroughput: tokens.tokenThroughput,
      contextUtilization: memory.contextUtilization,
      activeAttentionHeads: attention.activeHeadCount,
      reasoningBranches: reasoning.branchCount,
      prunedBranches: reasoning.prunedCount,
      toolCallsActive: tools.toolCallsActive,
      verificationPassRate: verification.passRate,
      safetyInterventions: safety.interventions,
      creativityLevel: creativity,
      outputCoherence,
      latencyEstimate: latency,
      evalScore: evalGauntlet.evalScore,
      memoryRetrievalCount: memory.retrievalCount,
      coreLoad: core.load,
      particleCount,
      cameraMode,
      activeSubsystems: active,
    };
  }

  function getHotspots() {
    const isActive = (id) => () => Boolean(getActiveSubsystems()[id]);
    return [
      { id: 'core', label: 'Latent Core', object: anchors.core, status: () => core.status(), active: isActive('core'), camera: 'core' },
      { id: 'attention', label: 'Attention Ring', object: anchors.attention, status: () => attention.status(), active: isActive('attention'), camera: 'attention' },
      { id: 'towers', label: 'Transformer Tower', object: anchors.towers, status: () => towers.status(), active: isActive('towers'), camera: 'overview' },
      { id: 'tokens', label: 'Token Stream', object: anchors.tokens, status: () => tokens.status(), active: isActive('tokens'), camera: 'overview' },
      { id: 'memory', label: 'Context Vault', object: anchors.memory, status: () => memory.status(), active: isActive('memory'), camera: 'memory' },
      { id: 'reasoning', label: 'Reasoning Lattice', object: anchors.reasoning, status: () => reasoning.status(), active: isActive('reasoning'), camera: 'reasoning' },
      { id: 'portals', label: 'Multimodal Portal', object: anchors.portals, status: () => portals.status(), active: isActive('portals'), camera: 'attention' },
      { id: 'tools', label: 'Tool Dock', object: anchors.tools, status: () => tools.status(), active: isActive('tools'), camera: 'tools' },
      { id: 'verification', label: 'Verification Chamber', object: anchors.verification, status: () => verification.status(), active: isActive('verification'), camera: 'verification' },
      { id: 'safety', label: 'Safety Field', object: anchors.safety, status: () => safety.status(), active: isActive('safety'), camera: 'core' },
      { id: 'output', label: 'Output Forge', object: anchors.output, status: () => output.status(), active: isActive('output'), camera: 'output' },
      { id: 'eval', label: 'Eval Gauntlet', object: anchors.eval, status: () => evalGauntlet.status(), active: isActive('eval'), camera: 'verification' },
    ];
  }

  return {
    root,
    subsystems,
    anchors,
    setMode,
    setState,
    setDetailDensity,
    setTokenFlow,
    setParticlesVisible,
    setSafetyVisible,
    setEmergency,
    update,
    reset,
    injectPrompt,
    triggerToolCall,
    triggerVerification,
    addMemoryShard,
    pruneReasoningBranch,
    boostCreativity,
    runEvalCase,
    flushContext,
    generateOutputWave,
    getActiveSubsystems,
    collectTelemetry,
    getHotspots,
  };
}

function createHotspotAnchors(root) {
  const definitions = {
    core: [0, 5.8, 0],
    attention: [-1, 11.5, 0],
    towers: [16, 7, 0],
    tokens: [-9, 7, -1],
    memory: [-19, 7.5, 12],
    reasoning: [25, 8, 16],
    portals: [-27, 10, 1],
    tools: [18, 7.5, -13],
    verification: [20, 7.8, 1],
    safety: [-7.8, 10.5, -3],
    output: [31, 7.5, 0],
    eval: [22, 5.7, -12],
  };
  const anchors = {};
  Object.entries(definitions).forEach(([id, position]) => {
    const anchor = new THREE.Object3D();
    anchor.name = `${id} hotspot anchor`;
    anchor.position.set(...position);
    root.add(anchor);
    anchors[id] = anchor;
  });
  return anchors;
}
