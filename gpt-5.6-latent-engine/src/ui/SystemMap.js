export class SystemMap {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.phase = 0;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = rect.width;
    this.height = rect.height;
  }

  update(telemetry, mode, delta = 0.016) {
    if (!this.width || !this.height) this.resize();
    this.phase += delta * (telemetry.simulationState === 'RUNNING' ? 1 : 0.08);
    const ctx = this.context;
    const width = this.width;
    const height = this.height;
    const active = telemetry.activeSubsystems || {};
    const primary = mode?.primary || '#6feaff';
    const secondary = mode?.secondary || '#8d7dff';
    const accent = mode?.accent || '#68f5b0';

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const p = (x, y) => ({ x: x * width, y: y * height });
    const nodes = {
      portals: p(0.09, 0.52),
      memory: p(0.25, 0.2),
      core: p(0.48, 0.47),
      reasoning: p(0.67, 0.19),
      tools: p(0.67, 0.8),
      verification: p(0.78, 0.48),
      output: p(0.92, 0.48),
      eval: p(0.84, 0.8),
    };

    const routes = [
      ['portals', 'core', 'tokens'],
      ['memory', 'core', 'memory'],
      ['core', 'reasoning', 'reasoning'],
      ['reasoning', 'verification', 'verification'],
      ['core', 'tools', 'tools'],
      ['tools', 'core', 'tools'],
      ['core', 'verification', 'verification'],
      ['verification', 'output', 'output'],
      ['eval', 'core', 'eval'],
    ];

    ctx.lineCap = 'round';
    routes.forEach(([fromId, toId, subsystem], index) => {
      const from = nodes[fromId];
      const to = nodes[toId];
      const enabled = active[subsystem] ?? false;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      const midX = (from.x + to.x) / 2;
      const bend = (index % 2 ? -1 : 1) * height * 0.05;
      ctx.quadraticCurveTo(midX, (from.y + to.y) / 2 + bend, to.x, to.y);
      ctx.strokeStyle = enabled ? `${primary}aa` : 'rgba(83,123,143,0.15)';
      ctx.lineWidth = enabled ? 1.5 : 0.7;
      ctx.setLineDash(enabled ? [5, 7] : [2, 7]);
      ctx.lineDashOffset = enabled ? -this.phase * 24 - index * 3 : 0;
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const core = nodes.core;
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.beginPath();
      ctx.ellipse(core.x, core.y, 14 + ring * 6, 9 + ring * 4, ring * 0.45 + this.phase * 0.04, 0, Math.PI * 2);
      ctx.strokeStyle = active.attention ? `${secondary}${ring === 0 ? 'bb' : '66'}` : 'rgba(94,126,143,0.17)';
      ctx.lineWidth = ring === 0 ? 1.2 : 0.7;
      ctx.stroke();
    }

    if (active.safety) {
      ctx.beginPath();
      ctx.arc(core.x, core.y, 28 + Math.sin(this.phase * 3) * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = telemetry.simulationState === 'ESTOP' ? 'rgba(255,60,90,0.85)' : `${accent}88`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2;
      const x = core.x + Math.cos(angle) * 37;
      const y = core.y + Math.sin(angle) * 25;
      const hot = active.towers && index === Math.floor(this.phase * 1.3) % 12;
      ctx.fillStyle = hot ? accent : active.towers ? `${primary}88` : 'rgba(83,123,143,0.18)';
      ctx.fillRect(x - 1.7, y - 3.2, 3.4, 6.4);
    }

    const nodeSpecs = [
      ['portals', 5, 'PORT'], ['memory', 6, 'MEM'], ['core', 9, 'CORE'], ['reasoning', 7, 'PLAN'],
      ['tools', 6, 'TOOL'], ['verification', 7, 'VERIFY'], ['output', 7, 'OUT'], ['eval', 6, 'EVAL'],
    ];
    nodeSpecs.forEach(([id, radius, label], index) => {
      const node = nodes[id];
      const enabled = id === 'core' || active[id] || (id === 'portals' && active.portals);
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius + (enabled ? Math.sin(this.phase * 2.4 + index) * 0.8 : 0), 0, Math.PI * 2);
      ctx.fillStyle = enabled ? `${index % 3 === 0 ? accent : primary}99` : 'rgba(70,102,118,0.2)';
      ctx.fill();
      ctx.strokeStyle = enabled ? `${index % 2 ? secondary : primary}cc` : 'rgba(80,118,136,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = enabled ? 'rgba(222,249,255,0.85)' : 'rgba(105,139,154,0.45)';
      ctx.font = '7px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, node.x, node.y + radius + 10);
    });

    const flowX = nodes.portals.x + ((this.phase * 24) % Math.max(1, nodes.core.x - nodes.portals.x));
    ctx.beginPath();
    ctx.arc(flowX, nodes.portals.y + Math.sin(this.phase * 4) * 2, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = active.tokens ? '#eaffff' : 'rgba(130,160,173,0.2)';
    ctx.fill();

    ctx.restore();
  }

  destroy() {
    this.resizeObserver.disconnect();
  }
}
