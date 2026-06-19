import { clamp, lerp } from '../utils/math.js';

export class Telemetry {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.environmentTimer = 0;
    this.data = {};
    this.reset();
  }

  reset() {
    this.elapsed = 0;
    this.environmentTimer = 0;
    this.data = {
      temperature: 21.0,
      humidity: 43.0,
      particleCount: 7,
      airflow: 'NOMINAL',
      yield: 99.2,
      defects: 0,
      completedLots: 0,
      throughput: 0,
      utilization: 0,
    };
  }

  lotCompleted(result) {
    this.data.completedLots += 1;
    if (result === 'PASS') {
      this.data.yield = clamp(this.data.yield * 0.86 + 100 * 0.14, 0, 100);
    } else if (result === 'REWORK') {
      this.data.yield = clamp(this.data.yield * 0.86 + 88 * 0.14, 0, 100);
    } else {
      this.data.yield = clamp(this.data.yield * 0.86 + 72 * 0.14, 0, 100);
    }
  }

  addDefects(count) {
    this.data.defects += Math.max(0, count || 0);
  }

  update(dt) {
    const app = this.app;
    if (app.running && !app.paused && !app.emergencyStopActive) this.elapsed += dt * app.speed;
    this.environmentTimer += dt;

    const contaminationTarget = app.contaminationActive ? 238 : 7;
    const temperatureTarget = app.scenario === 'Night shift automation' ? 20.3 : 21.0;
    const humidityTarget = app.contaminationActive ? 45.8 : 43.0;
    const pulse = Math.sin(this.environmentTimer * 0.32);

    this.data.particleCount = Math.round(lerp(this.data.particleCount, contaminationTarget + pulse * 5, 1 - Math.exp(-dt * 1.6)));
    this.data.temperature = lerp(this.data.temperature, temperatureTarget + pulse * 0.08, 1 - Math.exp(-dt * 0.3));
    this.data.humidity = lerp(this.data.humidity, humidityTarget + Math.cos(this.environmentTimer * 0.21) * 0.14, 1 - Math.exp(-dt * 0.28));
    this.data.airflow = app.emergencyStopActive ? 'SAFE HOLD' : app.contaminationActive ? 'PURGE BOOST' : 'LAMINAR / NOMINAL';

    const processTools = Object.values(app.tools).filter((tool) => tool.category === 'process');
    const utilized = processTools.reduce((sum, tool) => sum + (tool.busy ? 1 : tool.progress * 0.12), 0);
    this.data.utilization = processTools.length ? (utilized / processTools.length) * 100 : 0;
    this.data.throughput = this.data.completedLots === 0
      ? 0
      : (this.data.completedLots * 3600) / Math.max(240, this.elapsed);

    return this.snapshot();
  }

  snapshot() {
    const app = this.app;
    const machine = app.stateMachine;
    const foup = machine?.activeFoup || app.selectedFOUP;
    const wafer = machine?.activeWafer;
    const activeTool = machine?.processTool;
    const liveRecipe = activeTool?.activeRecipe && activeTool.activeRecipe !== '—'
      ? activeTool.activeRecipe
      : machine?.recipe && machine.recipe !== '—'
        ? machine.recipe
        : app.selectedRecipe || '—';
    const toolAvailability = Object.values(app.tools)
      .filter((tool) => tool.category === 'process')
      .map((tool) => `${tool.shortName}:${tool.available && !tool.maintenanceHold ? 'UP' : 'HOLD'}`)
      .join(' · ');

    return {
      fabState: app.emergencyStopActive
        ? 'E-STOP'
        : app.paused
          ? 'PAUSED'
          : !app.autoMode
            ? 'MANUAL'
            : machine?.state || 'IDLE',
      scenario: app.scenario,
      currentLot: foup?.data?.lotId || '—',
      currentWafer: wafer?.waferId || '—',
      recipe: liveRecipe,
      utilization: this.data.utilization,
      wip: app.foups.filter((item) => !['COMPLETE', 'STORAGE'].includes(item.data.status)).length,
      throughput: this.data.throughput,
      yield: this.data.yield,
      defects: this.data.defects,
      particleCount: this.data.particleCount,
      temperature: this.data.temperature,
      humidity: this.data.humidity,
      airflow: this.data.airflow,
      lithographyProgress: app.tools.lithography.progress * 100,
      etchRemaining: app.tools.etch.busy ? app.tools.etch.remainingTime : 0,
      depositionThickness: app.tools.deposition.currentThickness,
      cmpProgress: app.tools.cmp.progress * 100,
      metrology: app.tools.metrology.resultText,
      inspection: app.tools.inspection.result,
      amhsQueue: app.dispatcher?.getQueueLength() || 0,
      carrierMoving: app.amhs?.carriers.filter((carrier) => carrier.moving).length || 0,
      toolAvailability,
      emergencyStop: app.emergencyStopActive ? 'ENGAGED' : 'CLEAR',
    };
  }
}
