import * as THREE from 'three';
import { createGlassMaterial, createLineMaterial, createStandardMaterial } from './primitives.js';
import { clamp, mulberry32, pulse } from '../utils/math.js';

export class ReasoningLattice {
  constructor({ onEvent = () => {} } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Reasoning Lattice';
    this.group.position.set(19, 1, 12);
    this.onEvent = onEvent;
    this.mode = null;
    this.active = false;
    this.creative = false;
    this.safety = false;
    this.nodes = [];
    this.edges = [];
    this.checkpoints = [];
    this.pulses = [];
    this.chosenPath = [];
    this.pruneCursor = 0;
    this.pruneTimer = 4.1;
    this.branchCount = 0;
    this.prunedCount = 0;
    this.detail = 0.66;
    this.creativityBoost = 0;
    this.expansion = 0.35;
    this.createLattice();
    this.createPathPulses();
    this.recalculate();
  }

  createLattice() {
    const random = mulberry32(5600);
    const root = this.createNode({ id: 0, depth: 0, parent: null, position: new THREE.Vector3(0, 0, 0), confidence: 0.92, risky: false });
    let frontier = [root];
    let nextId = 1;
    const targetCount = 55;

    for (let depth = 1; depth <= 5 && nextId < targetCount; depth += 1) {
      const nextFrontier = [];
      frontier.forEach((parent, parentIndex) => {
        const childCount = depth < 3 ? 3 : (parentIndex % 3 === 0 ? 3 : 2);
        for (let childIndex = 0; childIndex < childCount && nextId < targetCount; childIndex += 1) {
          const spread = 1.25 + depth * 0.44;
          const vertical = (childIndex - (childCount - 1) / 2) * spread + (random() - 0.5) * 0.9;
          const zOffset = (parentIndex % 2 ? 1 : -1) * (0.6 + childIndex * 0.55) + (random() - 0.5) * 1.4;
          const position = new THREE.Vector3(
            depth * 2.55,
            parent.finalPosition.y * 0.56 + vertical,
            parent.finalPosition.z * 0.58 + zOffset,
          );
          const confidence = clamp(parent.confidence * (0.72 + random() * 0.28), 0.12, 0.98);
          const risky = random() > 0.77 && confidence < 0.62;
          const child = this.createNode({ id: nextId, depth, parent, position, confidence, risky });
          parent.children.push(child);
          this.createEdge(parent, child);
          nextFrontier.push(child);
          nextId += 1;
        }
      });
      frontier = nextFrontier;
    }

    this.nodes.forEach((node) => {
      if (node.depth > 0 && (node.depth === 3 || node.depth === 5) && node.id % 4 === 0) {
        const checkpoint = new THREE.Mesh(
          new THREE.TorusGeometry(0.34, 0.045, 6, 24),
          new THREE.MeshBasicMaterial({
            color: '#ffd36f',
            transparent: true,
            opacity: 0.54,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        checkpoint.position.copy(node.finalPosition);
        checkpoint.rotation.y = Math.PI / 2;
        checkpoint.userData.node = node;
        this.group.add(checkpoint);
        this.checkpoints.push(checkpoint);
      }
    });

    this.buildChosenPath();
  }

  createNode({ id, depth, parent, position, confidence, risky }) {
    const size = depth === 0 ? 0.42 : 0.22 - depth * 0.012;
    const geometry = depth === 0 ? new THREE.IcosahedronGeometry(size, 1) : new THREE.OctahedronGeometry(size, 0);
    const color = new THREE.Color('#ff6b7d').lerp(new THREE.Color('#ffd36f'), confidence).lerp(new THREE.Color('#6feaff'), Math.max(0, confidence - 0.55) * 1.9);
    const material = createStandardMaterial(color, {
      emissiveIntensity: 0.7 + confidence,
      metalness: 0.25,
      roughness: 0.2,
      colorScale: 0.72,
      transparent: true,
      opacity: 0.86,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    this.group.add(mesh);
    const node = {
      id,
      depth,
      parent,
      children: [],
      mesh,
      finalPosition: position.clone(),
      confidence,
      risky,
      pruned: false,
      chosen: false,
      visible: true,
      phase: id * 0.57,
    };
    mesh.userData.node = node;
    this.nodes.push(node);
    return node;
  }

  createEdge(parent, child) {
    const geometry = new THREE.BufferGeometry().setFromPoints([parent.finalPosition, child.finalPosition]);
    const material = createLineMaterial('#6a7f9d', 0.22, true);
    const line = new THREE.Line(geometry, material);
    this.group.add(line);
    const edge = { parent, child, line, chosen: false };
    this.edges.push(edge);
    return edge;
  }

  buildChosenPath() {
    this.chosenPath.length = 0;
    this.nodes.forEach((node) => { node.chosen = false; });
    this.edges.forEach((edge) => { edge.chosen = false; });
    let node = this.nodes[0];
    node.chosen = true;
    this.chosenPath.push(node);
    while (node.children.length) {
      const available = node.children.filter((child) => !child.pruned);
      if (!available.length) break;
      const next = [...available].sort((a, b) => b.confidence - a.confidence)[0];
      next.chosen = true;
      const edge = this.edges.find((candidate) => candidate.parent === node && candidate.child === next);
      if (edge) edge.chosen = true;
      node = next;
      this.chosenPath.push(node);
    }
  }

  createPathPulses() {
    const geometry = new THREE.SphereGeometry(0.13, 8, 6);
    for (let index = 0; index < 9; index += 1) {
      const pulseMesh = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color: '#fff3b0',
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      pulseMesh.userData.phase = index / 9;
      this.group.add(pulseMesh);
      this.pulses.push(pulseMesh);
    }
  }

  setMode(mode) {
    this.mode = mode;
    this.active = mode.active.includes('reasoning');
    this.creative = mode.id === 'creative';
    this.safety = mode.id === 'safety';
    this.pulses.forEach((pulseMesh) => pulseMesh.material.color.set(this.safety ? mode.accent : mode.primary));
    this.checkpoints.forEach((checkpoint) => checkpoint.material.color.set(mode.verification > 0.8 ? mode.accent : '#ffd36f'));
    if (this.creative) this.restoreBranches(7, false);
    this.recalculate();
  }

  setDetailDensity(value) {
    this.detail = clamp(Number(value), 0.1, 1);
    this.nodes.forEach((node) => {
      const detailVisible = this.detail > 0.3 || node.depth < 4 || node.id % 2 === 0;
      node.mesh.visible = detailVisible && !node.pruned;
      node.visible = detailVisible;
    });
    this.edges.forEach((edge) => {
      edge.line.visible = edge.parent.visible && edge.child.visible && !edge.child.pruned;
    });
    this.checkpoints.forEach((checkpoint) => {
      checkpoint.visible = checkpoint.userData.node.visible && !checkpoint.userData.node.pruned;
    });
    this.recalculate();
  }

  pruneBranch(manual = true) {
    const candidates = this.nodes.filter((node) => node.depth > 1 && !node.chosen && !node.pruned && node.children.length > 0);
    if (!candidates.length) return 0;
    const node = candidates[this.pruneCursor % candidates.length];
    this.pruneCursor += 1;
    const pruned = this.setPrunedRecursive(node, true);
    this.buildChosenPath();
    this.recalculate();
    if (manual) this.onEvent(`Reasoning branch B-${String(node.id).padStart(2, '0')} pruned.`, 'warning');
    return pruned;
  }

  setPrunedRecursive(node, pruned) {
    let count = 0;
    if (node.pruned !== pruned) count += 1;
    node.pruned = pruned;
    node.mesh.visible = !pruned && node.visible;
    node.children.forEach((child) => { count += this.setPrunedRecursive(child, pruned); });
    this.edges.forEach((edge) => {
      if (edge.child === node || edge.parent === node) edge.line.visible = !pruned && !edge.child.pruned && edge.parent.visible && edge.child.visible;
    });
    return count;
  }

  restoreBranches(count = 4, log = true) {
    const candidates = this.nodes.filter((node) => node.pruned).slice(0, count);
    candidates.forEach((node) => {
      node.pruned = false;
      node.mesh.visible = node.visible;
    });
    this.edges.forEach((edge) => {
      edge.line.visible = !edge.child.pruned && !edge.parent.pruned && edge.parent.visible && edge.child.visible;
    });
    this.buildChosenPath();
    this.recalculate();
    if (candidates.length && log) this.onEvent(`Creative mode restored ${candidates.length} candidate nodes.`, 'accent');
    return candidates.length;
  }

  boostCreativity() {
    this.creativityBoost = 4;
    const restored = this.restoreBranches(10, false);
    this.onEvent(`Creative lattice expanded: ${restored || 10} candidate routes energized.`, 'accent');
  }

  recalculate() {
    this.prunedCount = this.nodes.filter((node) => node.pruned).length;
    this.branchCount = this.nodes.filter((node) => !node.pruned && node.children.every((child) => child.pruned || !child.visible)).length;
    if (this.branchCount === 0) this.branchCount = this.nodes.filter((node) => !node.pruned && node.depth >= 4).length;
  }

  update(delta, time) {
    if (this.creativityBoost > 0 && delta > 0) this.creativityBoost = Math.max(0, this.creativityBoost - delta);
    const targetExpansion = this.active ? 1 : 0.34;
    if (delta > 0) this.expansion += (targetExpansion - this.expansion) * Math.min(1, delta * 2.2);

    if (this.active && !this.creative && delta > 0) {
      this.pruneTimer -= delta;
      if (this.pruneTimer <= 0) {
        const count = this.pruneBranch(false);
        if (count) this.onEvent(`Low-confidence branch pruned: ${count} nodes retired.`, 'warning');
        this.pruneTimer = this.safety ? 2.8 : 5.2;
      }
    }

    this.nodes.forEach((node) => {
      const parentPosition = node.parent?.finalPosition ?? node.finalPosition;
      const localExpansion = Math.min(1, this.expansion * (1.25 - node.depth * 0.06));
      node.mesh.position.copy(parentPosition).lerp(node.finalPosition, localExpansion);
      if (node.pruned) {
        node.mesh.visible = false;
        return;
      }
      const activeFactor = this.active ? 1 : 0.18;
      const confidenceColor = new THREE.Color('#ff5f73')
        .lerp(new THREE.Color(this.mode?.secondary || '#ffd36f'), node.confidence)
        .lerp(new THREE.Color(this.mode?.primary || '#6feaff'), Math.max(0, node.confidence - 0.56) * 1.8);
      if (this.safety && node.risky) confidenceColor.set('#ff2f51');
      if (node.chosen) confidenceColor.set(this.mode?.accent || '#fff2a0');
      node.mesh.material.emissive.copy(confidenceColor);
      node.mesh.material.color.copy(confidenceColor).multiplyScalar(0.62);
      node.mesh.material.emissiveIntensity = node.chosen
        ? 2.5 + pulse(time, 3, node.phase) * 2
        : (0.25 + node.confidence * 1.2) * activeFactor;
      node.mesh.material.opacity = this.active ? (node.risky && this.safety ? 0.95 : 0.5 + node.confidence * 0.5) : 0.18;
      const boostScale = this.creativityBoost > 0 ? 0.65 * Math.sin((this.creativityBoost / 4) * Math.PI) : 0;
      const scale = (node.chosen ? 1.25 : 0.72 + node.confidence * 0.42) + boostScale * (1 - node.depth / 7);
      node.mesh.scale.setScalar(scale * (0.92 + pulse(time, 2.1, node.phase) * 0.16));
      node.mesh.rotation.x += delta * (node.id % 2 ? -0.2 : 0.2);
      node.mesh.rotation.y += delta * 0.24;
    });

    this.edges.forEach((edge) => {
      if (edge.child.pruned || edge.parent.pruned) {
        edge.line.visible = false;
        return;
      }
      edge.line.visible = edge.parent.visible && edge.child.visible;
      if (!edge.line.visible) return;
      let color = edge.chosen ? (this.mode?.accent || '#ffd36f') : (this.mode?.secondary || '#7e8cff');
      if (this.safety && edge.child.risky) color = '#ff274b';
      edge.line.material.color.set(color);
      edge.line.material.opacity = edge.chosen
        ? (this.active ? 0.8 : 0.22)
        : (this.active ? 0.12 + edge.child.confidence * 0.24 : 0.035);
    });

    this.checkpoints.forEach((checkpoint, index) => {
      const node = checkpoint.userData.node;
      checkpoint.position.copy(node.mesh.position);
      checkpoint.rotation.x += delta * 0.4;
      checkpoint.material.opacity = this.active && !node.pruned ? 0.24 + pulse(time, 2.7, index) * 0.58 : 0.05;
    });

    const pathSegments = Math.max(1, this.chosenPath.length - 1);
    this.pulses.forEach((pulseMesh) => {
      pulseMesh.visible = this.active && this.chosenPath.length > 1;
      if (!pulseMesh.visible) return;
      const progress = ((pulseMesh.userData.phase + time * 0.12 * (this.mode?.branchMultiplier ?? 1)) % 1) * pathSegments;
      const segment = Math.min(pathSegments - 1, Math.floor(progress));
      const local = progress - segment;
      const start = this.chosenPath[segment].mesh.position;
      const end = this.chosenPath[segment + 1].mesh.position;
      pulseMesh.position.copy(start).lerp(end, local);
      pulseMesh.scale.setScalar(0.62 + pulse(time, 4.2, pulseMesh.userData.phase * 8) * 0.8);
      pulseMesh.material.opacity = 0.4 + pulse(time, 3.8, pulseMesh.userData.phase * 5) * 0.6;
    });
  }

  reset() {
    this.nodes.forEach((node) => {
      node.pruned = false;
      node.mesh.visible = node.visible;
      node.mesh.position.copy(node.finalPosition);
      node.mesh.scale.setScalar(1);
    });
    this.edges.forEach((edge) => { edge.line.visible = edge.parent.visible && edge.child.visible; });
    this.checkpoints.forEach((checkpoint) => { checkpoint.visible = true; });
    this.pruneCursor = 0;
    this.pruneTimer = 4.1;
    this.creativityBoost = 0;
    this.expansion = 0.35;
    this.buildChosenPath();
    this.recalculate();
  }

  status() {
    return `${this.branchCount} CANDIDATES · ${this.prunedCount} PRUNED`;
  }
}
