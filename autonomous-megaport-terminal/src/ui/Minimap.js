import { PORT_EDGES, PORT_NODES, SHIP_CONFIG, WORLD_BOUNDS, YARD_BLOCK_CONFIGS } from '../config/portLayout.js';

export class Minimap {
  constructor(app, canvas) {
    this.app = app;
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (width !== this.canvas.width || height !== this.canvas.height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.width = width;
      this.height = height;
    }
  }

  map(x, z) {
    const padding = 14 * Math.min(window.devicePixelRatio || 1, 2);
    const px = padding + ((x - WORLD_BOUNDS.minX) / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX)) * (this.width - padding * 2);
    const py = padding + ((WORLD_BOUNDS.maxZ - z) / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ)) * (this.height - padding * 2);
    return [px, py];
  }

  update() {
    this.resize();
    const ctx = this.context;
    if (!this.width || !this.height) return;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = '#07131c';
    ctx.fillRect(0, 0, this.width, this.height);

    const [, waterY] = this.map(0, -35);
    ctx.fillStyle = this.app.nightMode ? '#071c2a' : '#0d4252';
    ctx.fillRect(0, waterY, this.width, this.height - waterY);

    ctx.lineWidth = 5;
    ctx.strokeStyle = '#253b47';
    ctx.lineCap = 'round';
    for (const [aId, bId] of PORT_EDGES) {
      const a = PORT_NODES[aId];
      const b = PORT_NODES[bId];
      const [ax, ay] = this.map(a.x, a.z);
      const [bx, by] = this.map(b.x, b.z);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    ctx.lineWidth = 1;
    for (const node of Object.values(PORT_NODES)) {
      if (!['queue', 'scanner', 'crane', 'customs', 'weigh'].includes(node.zone)) continue;
      const [x, y] = this.map(node.x, node.z);
      ctx.strokeStyle = node.zone === 'crane' ? '#d99a3f' : node.zone === 'scanner' ? '#55cee9' : '#6b8998';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const block of YARD_BLOCK_CONFIGS) {
      const [x1, y1] = this.map(block.centerX - block.bays * 5.8, block.centerZ + 6.5);
      const [x2, y2] = this.map(block.centerX + block.bays * 5.8, block.centerZ - 6.5);
      ctx.fillStyle = 'rgba(87, 116, 128, 0.55)';
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
      ctx.strokeStyle = '#7895a2';
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      ctx.fillStyle = '#bed4dd';
      ctx.font = `${10 * Math.min(window.devicePixelRatio || 1, 2)}px ui-monospace`;
      ctx.fillText(block.id, x1 + 4, y1 + 12);
    }

    const [shipX1, shipY1] = this.map(SHIP_CONFIG.centerX - SHIP_CONFIG.length / 2, SHIP_CONFIG.centerZ + SHIP_CONFIG.width / 2);
    const [shipX2, shipY2] = this.map(SHIP_CONFIG.centerX + SHIP_CONFIG.length / 2, SHIP_CONFIG.centerZ - SHIP_CONFIG.width / 2);
    ctx.fillStyle = '#243d50';
    ctx.fillRect(shipX1, shipY1, shipX2 - shipX1, shipY2 - shipY1);
    ctx.strokeStyle = '#8cb9ca';
    ctx.strokeRect(shipX1, shipY1, shipX2 - shipX1, shipY2 - shipY1);

    for (const truck of this.app.trucks) {
      const points = truck.getRemainingRoutePositions();
      if (points.length > 1) {
        ctx.beginPath();
        points.forEach((point, index) => {
          const [x, y] = this.map(point.x, point.z);
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = 'rgba(88, 212, 255, 0.56)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    for (const crane of [...this.app.yardCranes, ...this.app.quayCranes]) {
      const [x, y] = this.map(crane.group.position.x, crane.group.position.z);
      ctx.fillStyle = crane.available ? '#ffc86b' : '#ff5f6d';
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }

    for (const truck of this.app.trucks) {
      const [x, y] = this.map(truck.group.position.x, truck.group.position.z);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-truck.group.rotation.y);
      ctx.fillStyle = truck.waiting ? '#ffc86b' : '#58d4ff';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(3.5, 4);
      ctx.lineTo(-3.5, 4);
      ctx.closePath();
      ctx.fill();
      if (this.app.selectedAsset === truck) {
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const target = this.app.ship.currentTargetSlot;
    if (target) {
      const [x, y] = this.map(target.position.x, target.position.z);
      ctx.strokeStyle = '#65e6a7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6 + Math.sin(this.app.simTime * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
