export class Minimap {
  constructor(canvas, app) {
    this.canvas = canvas;
    this.app = app;
    this.context = canvas.getContext('2d');
    this.timer = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.draw();
    });
    this.resizeObserver.observe(canvas);
    this.resize();
    this.draw();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(220, rect.width || 300);
    this.height = Math.max(130, rect.height || 180);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  map(x, z) {
    const margin = 12;
    return {
      x: margin + ((x + 18) / 36) * (this.width - margin * 2),
      y: margin + ((z + 12) / 24) * (this.height - margin * 2),
    };
  }

  update(dt) {
    this.timer += dt;
    if (this.timer < 0.08) return;
    this.timer = 0;
    this.draw();
  }

  draw() {
    const ctx = this.context;
    const app = this.app;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = 'rgba(3, 13, 20, 0.92)';
    ctx.fillRect(0, 0, this.width, this.height);

    const topLeft = this.map(-18, -12);
    const bottomRight = this.map(18, 12);
    ctx.strokeStyle = 'rgba(121, 211, 237, 0.38)';
    ctx.lineWidth = 1;
    ctx.strokeRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);

    ctx.strokeStyle = 'rgba(103, 155, 176, 0.12)';
    ctx.lineWidth = 0.6;
    for (let x = -16; x <= 16; x += 4) {
      const a = this.map(x, -12);
      const b = this.map(x, 12);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (let z = -10; z <= 10; z += 4) {
      const a = this.map(-18, z);
      const b = this.map(18, z);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    const railPoints = app.amhs.network.sample(180);
    ctx.strokeStyle = 'rgba(76, 217, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    railPoints.forEach((point, index) => {
      const p = this.map(point.x, point.z);
      if (index === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();

    if (app.stateMachine.activeCarrier?.targetStop) {
      const carrierPosition = app.stateMachine.activeCarrier.group.position;
      const target = app.stateMachine.activeCarrier.targetStop.position;
      const a = this.map(carrierPosition.x, carrierPosition.z);
      const b = this.map(target.x, target.z);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(255, 209, 68, 0.88)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.restore();
    }

    const toolStyles = {
      READY: '#32df8c',
      PROCESSING: '#46d9ff',
      COMPLETE: '#68f1ae',
      MAINTENANCE: '#ff9e3a',
      HOLD: '#ff3f53',
    };
    for (const tool of Object.values(app.tools)) {
      const p = this.map(tool.group.position.x, tool.group.position.z);
      const color = toolStyles[tool.status] || (tool.busy ? '#46d9ff' : '#32df8c');
      ctx.fillStyle = `${color}33`;
      ctx.strokeStyle = color;
      ctx.lineWidth = tool === app.stateMachine.processTool ? 2.2 : 1;
      ctx.fillRect(p.x - 11, p.y - 7, 22, 14);
      ctx.strokeRect(p.x - 11, p.y - 7, 22, 14);
      ctx.fillStyle = 'rgba(231, 249, 255, 0.82)';
      ctx.font = '8px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(tool.shortName.split(' ')[0], p.x, p.y + 3);
      if (tool.status === 'HOLD' || tool.maintenanceHold) {
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(p.x + 7, p.y - 9, 5, 5);
      }
    }

    app.amhs.carriers.forEach((carrier, index) => {
      const p = this.map(carrier.group.position.x, carrier.group.position.z);
      const selected = carrier.foup === app.selectedFOUP;
      ctx.fillStyle = selected ? '#ffd34a' : carrier.moving ? '#4edfff' : '#61e7a3';
      ctx.beginPath();
      ctx.arc(p.x, p.y, selected ? 4.8 : 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#06131b';
      ctx.font = '7px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(index + 1), p.x, p.y + 2.4);
    });

    if (app.contaminationActive) {
      const center = this.map(6.5, 3.2);
      const radius = (4.2 / 36) * (this.width - 24);
      ctx.fillStyle = 'rgba(255, 58, 72, 0.16)';
      ctx.strokeStyle = 'rgba(255, 72, 72, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(center.x, center.y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff6c75';
      ctx.font = '8px ui-monospace, monospace';
      ctx.fillText('CONTAMINATION', center.x, center.y);
    }

    ctx.fillStyle = 'rgba(224, 247, 255, 0.86)';
    ctx.textAlign = 'left';
    ctx.font = '9px ui-monospace, monospace';
    ctx.fillText('LIVE FAB MAP', 14, 12);
    ctx.textAlign = 'right';
    ctx.fillText(app.stateMachine.state, this.width - 14, 12);

    if (app.emergencyStopActive) {
      ctx.fillStyle = 'rgba(104, 0, 10, 0.52)';
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = '#ff3348';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
      ctx.fillStyle = '#fff2f3';
      ctx.textAlign = 'center';
      ctx.font = '700 18px ui-monospace, monospace';
      ctx.fillText('E-STOP', this.width / 2, this.height / 2);
    }
  }

  destroy() {
    this.resizeObserver.disconnect();
  }
}
