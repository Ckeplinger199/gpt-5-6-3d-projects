export class Minimap {
  constructor(canvas, app) {
    this.canvas = canvas;
    this.app = app;
    this.ctx = canvas.getContext('2d');
    this.cssWidth = 230;
    this.cssHeight = 125;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.cssWidth = Math.max(180, rect.width || 230);
    this.cssHeight = Math.max(95, rect.height || 125);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.cssWidth * dpr);
    this.canvas.height = Math.round(this.cssHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  mapX(x) {
    return ((x + 12.5) / 25) * this.cssWidth;
  }

  mapZ(z) {
    return this.cssHeight - ((z + 3.2) / 11) * this.cssHeight;
  }

  update(time) {
    const ctx = this.ctx;
    const w = this.cssWidth;
    const h = this.cssHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4, 12, 16, 0.92)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(107, 143, 154, 0.18)';
    ctx.lineWidth = 1;
    for (let x = -10; x <= 10; x += 2.5) {
      ctx.beginPath();
      ctx.moveTo(this.mapX(x), 0);
      ctx.lineTo(this.mapX(x), h);
      ctx.stroke();
    }
    for (let z = -2; z <= 7; z += 1.5) {
      ctx.beginPath();
      ctx.moveTo(0, this.mapZ(z));
      ctx.lineTo(w, this.mapZ(z));
      ctx.stroke();
    }

    // Conveyor path.
    ctx.fillStyle = 'rgba(111, 132, 139, 0.38)';
    ctx.fillRect(this.mapX(-12), this.mapZ(1.35), this.mapX(12) - this.mapX(-12), this.mapZ(-1.35) - this.mapZ(1.35));
    ctx.strokeStyle = 'rgba(199, 216, 221, 0.65)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(this.mapX(-12), this.mapZ(0));
    ctx.lineTo(this.mapX(12), this.mapZ(0));
    ctx.stroke();
    ctx.setLineDash([]);

    // Fence boundary and gate.
    const bounds = this.app.safetyFence.bounds;
    ctx.strokeStyle = this.app.safetyFence.gateOpen ? '#ff5a59' : '#e2ad24';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      this.mapX(bounds.minX),
      this.mapZ(bounds.maxZ),
      this.mapX(bounds.maxX) - this.mapX(bounds.minX),
      this.mapZ(bounds.minZ) - this.mapZ(bounds.maxZ),
    );
    ctx.fillStyle = this.app.safetyFence.gateOpen ? '#ff5a59' : '#54dc8a';
    ctx.fillRect(this.mapX(bounds.maxX) - 2, this.mapZ(5.65), 4, this.mapZ(3.6) - this.mapZ(5.65));

    // Robot work envelope.
    ctx.strokeStyle = 'rgba(239, 178, 36, 0.48)';
    ctx.beginPath();
    ctx.arc(this.mapX(0), this.mapZ(4.65), 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e5a21a';
    ctx.beginPath();
    ctx.arc(this.mapX(0), this.mapZ(4.65), 6, 0, Math.PI * 2);
    ctx.fill();

    // Chassis position.
    const carX = this.app.chassis.positionX;
    ctx.save();
    ctx.translate(this.mapX(carX), this.mapZ(0));
    ctx.fillStyle = '#aab8bd';
    ctx.strokeStyle = '#e8f0f2';
    ctx.lineWidth = 1;
    ctx.fillRect(-24, -8, 48, 16);
    ctx.strokeRect(-24, -8, 48, 16);
    ctx.fillStyle = '#10171a';
    ctx.fillRect(-17, -5, 8, 10);
    ctx.fillRect(9, -5, 8, 10);
    ctx.restore();

    // Sensors.
    const sensors = [
      [this.app.conveyor.entryX, this.app.conveyor.entrySensor.active],
      [this.app.conveyor.exitX, this.app.conveyor.exitSensor.active],
    ];
    sensors.forEach(([x, active]) => {
      const pulse = active ? 3 + Math.sin(time * 10) * 1.5 : 2.2;
      ctx.fillStyle = active ? '#4dd5ff' : '#49626b';
      ctx.beginPath();
      ctx.arc(this.mapX(x), this.mapZ(0), pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    // Clamp banks.
    ctx.fillStyle = this.app.clamps.locked ? '#52db88' : '#d8a91f';
    for (const unit of this.app.clamps.units) {
      ctx.fillRect(this.mapX(unit.group.position.x) - 2, this.mapZ(unit.group.position.z) - 2, 4, 4);
    }

    // Scan sweep.
    if (this.app.scanner.active) {
      const scanX = this.app.scanner.scanSheet.position.x;
      ctx.strokeStyle = this.app.scanner.mode === 'inspection' ? '#52e296' : '#4dd5ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.mapX(scanX), this.mapZ(-1.35));
      ctx.lineTo(this.mapX(scanX), this.mapZ(1.35));
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(207, 226, 232, 0.7)';
    ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('IN', this.mapX(this.app.conveyor.entryX) - 6, this.mapZ(-1.55));
    ctx.fillText('OUT', this.mapX(this.app.conveyor.exitX) - 9, this.mapZ(-1.55));
    ctx.fillText('R1', this.mapX(0) - 6, this.mapZ(4.65) - 10);
  }
}
