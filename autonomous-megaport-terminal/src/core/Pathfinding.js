import { PORT_EDGES, PORT_NODES } from '../config/portLayout.js';

export class NavigationGraph {
  constructor() {
    this.nodes = new Map();
    this.edges = new Map();
  }

  addNode(id, data) {
    this.nodes.set(id, { id, ...data });
    if (!this.edges.has(id)) this.edges.set(id, new Map());
    return this;
  }

  addEdge(a, b, cost = null, bidirectional = true) {
    const nodeA = this.nodes.get(a);
    const nodeB = this.nodes.get(b);
    if (!nodeA || !nodeB) throw new Error(`Cannot connect missing nodes ${a} and ${b}`);
    const distance = cost ?? Math.hypot(nodeB.x - nodeA.x, nodeB.z - nodeA.z);
    this.edges.get(a).set(b, distance);
    if (bidirectional) this.edges.get(b).set(a, distance);
    return this;
  }

  getNode(id) {
    return this.nodes.get(id);
  }

  neighbors(id) {
    return [...(this.edges.get(id)?.entries() ?? [])];
  }

  heuristic(a, b) {
    const nodeA = this.nodes.get(a);
    const nodeB = this.nodes.get(b);
    return Math.hypot(nodeB.x - nodeA.x, nodeB.z - nodeA.z);
  }

  shortestPath(start, goal, blockedNodes = new Set()) {
    if (start === goal) return [start];
    if (!this.nodes.has(start) || !this.nodes.has(goal)) return [];

    const open = new Set([start]);
    const cameFrom = new Map();
    const gScore = new Map([[start, 0]]);
    const fScore = new Map([[start, this.heuristic(start, goal)]]);

    while (open.size) {
      let current = null;
      let best = Infinity;
      for (const id of open) {
        const score = fScore.get(id) ?? Infinity;
        if (score < best) {
          best = score;
          current = id;
        }
      }

      if (current === goal) {
        const path = [current];
        while (cameFrom.has(current)) {
          current = cameFrom.get(current);
          path.unshift(current);
        }
        return path;
      }

      open.delete(current);
      for (const [neighbor, cost] of this.neighbors(current)) {
        if (blockedNodes.has(neighbor) && neighbor !== goal) continue;
        const tentative = (gScore.get(current) ?? Infinity) + cost;
        if (tentative < (gScore.get(neighbor) ?? Infinity)) {
          cameFrom.set(neighbor, current);
          gScore.set(neighbor, tentative);
          fScore.set(neighbor, tentative + this.heuristic(neighbor, goal));
          open.add(neighbor);
        }
      }
    }

    return [];
  }

  nearestNode(position) {
    let nearest = null;
    let distance = Infinity;
    for (const node of this.nodes.values()) {
      const candidate = Math.hypot(position.x - node.x, position.z - node.z);
      if (candidate < distance) {
        nearest = node.id;
        distance = candidate;
      }
    }
    return nearest;
  }
}

export function createPortGraph() {
  const graph = new NavigationGraph();
  for (const [id, node] of Object.entries(PORT_NODES)) graph.addNode(id, node);
  for (const [a, b] of PORT_EDGES) graph.addEdge(a, b);
  return graph;
}
