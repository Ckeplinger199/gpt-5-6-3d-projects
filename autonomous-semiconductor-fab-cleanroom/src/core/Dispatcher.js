const PROCESS_ORDER = ['lithography', 'etch', 'deposition', 'cmp'];

export class Dispatcher {
  constructor(app) {
    this.app = app;
    this.assignmentCount = 0;
    this.queues = new Map(PROCESS_ORDER.map((id) => [id, []]));
  }

  reset() {
    this.assignmentCount = 0;
    for (const queue of this.queues.values()) queue.length = 0;
  }

  assignProcessTool(foup, requestedToolId = null) {
    const requested = requestedToolId || foup.data.destinationTool || PROCESS_ORDER[this.assignmentCount % PROCESS_ORDER.length];
    const requestedIndex = Math.max(0, PROCESS_ORDER.indexOf(requested));

    for (let offset = 0; offset < PROCESS_ORDER.length; offset += 1) {
      const id = PROCESS_ORDER[(requestedIndex + offset) % PROCESS_ORDER.length];
      const tool = this.app.tools[id];
      if (tool?.available && !tool.maintenanceHold) {
        this.assignmentCount += 1;
        foup.data.destinationTool = id;
        foup.data.processStep = tool.displayName;
        foup.updateLabel();
        if (id !== requested) {
          this.app.eventLog.add(`${requested.toUpperCase()} unavailable; ${foup.data.lotId} rerouted to ${tool.displayName}.`, 'warn');
        }
        return tool;
      }
    }

    const fallback = this.app.tools[requested] || this.app.tools.lithography;
    this.enqueue(fallback.id, foup);
    return fallback;
  }

  enqueue(toolId, foup) {
    const queue = this.queues.get(toolId) || [];
    if (!queue.includes(foup)) queue.push(foup);
    this.queues.set(toolId, queue);
    return queue.length;
  }

  dequeue(toolId, foup) {
    const queue = this.queues.get(toolId);
    if (!queue) return;
    const index = queue.indexOf(foup);
    if (index >= 0) queue.splice(index, 1);
  }

  dequeueAll(foup) {
    for (const queue of this.queues.values()) {
      const index = queue.indexOf(foup);
      if (index >= 0) queue.splice(index, 1);
    }
  }

  getQueueLength(toolId = null) {
    if (toolId) return this.queues.get(toolId)?.length || 0;
    let total = 0;
    for (const queue of this.queues.values()) total += queue.length;
    return total;
  }

  robotForTool(tool) {
    if (['lithography', 'etch'].includes(tool.id)) return this.app.robots[0];
    if (['deposition', 'cmp'].includes(tool.id)) return this.app.robots[1];
    return this.app.robots[2];
  }

  manualDispatch(foup, toolId) {
    const tool = this.app.tools[toolId];
    if (!tool) return { ok: false, reason: 'Unknown tool' };
    if (!tool.available || tool.maintenanceHold) {
      this.enqueue(toolId, foup);
      foup.data.destinationTool = toolId;
      foup.setStatus('QUEUED');
      const carrier = this.app.amhs.carrierForFOUP(foup);
      if (carrier) {
        carrier.park();
        carrier.liftCargo();
        carrier.setStatus('QUEUE HOLD');
      }
      return { ok: false, reason: `${tool.displayName} is unavailable; lot queued.` };
    }
    const carrier = this.app.amhs.carriers.find((candidate) => candidate.foup === foup);
    if (!carrier) return { ok: false, reason: 'No carrier assigned to lot.' };
    this.app.amhs.setAmbientTraffic(true);
    this.dequeueAll(foup);
    foup.data.destinationTool = toolId;
    foup.setStatus('MANUAL DISPATCH');
    carrier.setLiftTarget(0);
    carrier.moveToStop(tool.stopName, { priority: foup.data.priority });
    return { ok: true, tool, carrier };
  }
}
