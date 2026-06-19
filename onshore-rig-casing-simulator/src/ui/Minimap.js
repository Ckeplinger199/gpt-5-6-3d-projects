export class Minimap {
  constructor(canvas, site) {
    this.canvas = canvas;
    this.site = site;
    this.context = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.pixelRatio = 1;
  }

  #resize() {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * ratio));
    const height = Math.max(1, Math.round(rect.height * ratio));
    if (width === this.canvas.width && height === this.canvas.height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.width = rect.width;
    this.height = rect.height;
    this.pixelRatio = ratio;
  }

  #map(x, z) {
    return {
      x: ((x + 50) / 100) * this.width,
      y: ((38 - z) / 76) * this.height,
    };
  }

  #rectWorld(ctx, x, z, width, depth, fill, stroke = null) {
    const a = this.#map(x - width / 2, z + depth / 2);
    const b = this.#map(x + width / 2, z - depth / 2);
    ctx.fillStyle = fill;
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    }
  }

  #circleWorld(ctx, x, z, radius, fill, stroke = null, lineWidth = 1) {
    const point = this.#map(x, z);
    const scale = this.width / 100;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius * scale, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  draw(snapshot) {
    this.#resize();
    const ctx = this.context;
    ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, 'rgba(12, 29, 38, 0.98)');
    gradient.addColorStop(1, 'rgba(5, 15, 21, 0.98)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(114, 168, 181, 0.12)';
    ctx.lineWidth = 1;
    for (let x = -40; x <= 40; x += 10) {
      const a = this.#map(x, -38);
      const b = this.#map(x, 38);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let z = -30; z <= 30; z += 10) {
      const a = this.#map(-50, z);
      const b = this.#map(50, z);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    this.#rectWorld(ctx, 35, -18, 17, 95, 'rgba(91, 78, 65, 0.44)', 'rgba(185, 165, 138, 0.2)');
    this.#rectWorld(ctx, 0, 0, 22, 18, 'rgba(111, 133, 141, 0.74)', 'rgba(229, 241, 244, 0.65)');
    this.#rectWorld(ctx, 19, 0, 24, 5, 'rgba(229, 119, 37, 0.38)', 'rgba(245, 184, 32, 0.72)');
    this.#rectWorld(ctx, 36.5, 0, 14, 29, 'rgba(95, 119, 128, 0.38)', 'rgba(149, 177, 185, 0.55)');
    this.#rectWorld(ctx, -18.5, 10, 26, 19, 'rgba(31, 93, 122, 0.32)', 'rgba(64, 215, 227, 0.52)');
    this.#rectWorld(ctx, -26, 25, 31, 5, 'rgba(232, 110, 37, 0.25)', 'rgba(232, 110, 37, 0.52)');

    this.#circleWorld(ctx, 0, 0, 5.2, 'rgba(245, 184, 32, 0.08)', 'rgba(245, 184, 32, 0.68)', 1.2);
    this.#circleWorld(ctx, -20, -23, 4.6, 'rgba(74, 214, 133, 0.08)', 'rgba(74, 214, 133, 0.64)', 1.2);
    this.#circleWorld(ctx, 0, 0, 0.9, '#f5b820', '#fff2b1', 1);

    ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(230, 241, 244, 0.78)';
    const labels = [
      ['RIG FLOOR', 0, -8],
      ['CATWALK', 20, -4],
      ['CASING RACKS', 37, 15],
      ['MUD SYSTEM', -21, 19],
      ['MUSTER', -20, -29],
      ['VEHICLE AREA', 35, -30],
    ];
    for (const [label, x, z] of labels) {
      const point = this.#map(x, z);
      ctx.fillText(label, point.x, point.y);
    }

    for (const worker of Object.values(this.site.workers)) {
      const position = worker.group.position;
      const point = this.#map(position.x, position.z);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = snapshot.crewSafetyStatus === 'CHECK ZONE' ? '#ff5b45' : '#4ad685';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    const activeJoint = this.site.pipeRack.joints.find((joint) => joint.id === snapshot.currentJointId && joint.group.visible);
    if (activeJoint) {
      const point = this.#map(activeJoint.group.position.x, activeJoint.group.position.z);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(-activeJoint.group.rotation.z);
      ctx.fillStyle = '#40d7e3';
      ctx.fillRect(-7, -1.8, 14, 3.6);
      ctx.strokeStyle = '#d9fbff';
      ctx.strokeRect(-7, -1.8, 14, 3.6);
      ctx.restore();
    }

    const block = this.#map(this.site.hoist.lateralOffset, 0);
    ctx.fillStyle = '#e86e25';
    ctx.fillRect(block.x - 3.5, block.y - 3.5, 7, 7);

    const windOrigin = this.#map(-43, 30);
    const length = 18;
    const dx = Math.cos(snapshot.windDirection) * length;
    const dy = -Math.sin(snapshot.windDirection) * length;
    ctx.strokeStyle = snapshot.windSpeed > 30 ? '#f5b820' : '#40d7e3';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(windOrigin.x, windOrigin.y);
    ctx.lineTo(windOrigin.x + dx, windOrigin.y + dy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(windOrigin.x + dx, windOrigin.y + dy, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 8px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${snapshot.windSpeed.toFixed(0)} mph`, windOrigin.x - 4, windOrigin.y + 12);

    ctx.strokeStyle = 'rgba(64, 215, 227, 0.28)';
    ctx.strokeRect(0.5, 0.5, this.width - 1, this.height - 1);
  }
}
