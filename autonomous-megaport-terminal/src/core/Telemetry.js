import { formatPercent } from '../utils/math.js';

function describeAsset(asset) {
  if (!asset) return { title: 'No asset selected', lines: ['Click a truck, crane, ship bay, or container.'] };
  if (asset.assetType === 'truck') {
    return {
      title: asset.id,
      lines: [
        `Type: Autonomous terminal truck`,
        `State: ${asset.fsm.state}`,
        `Speed: ${(asset.currentSpeed * 3.6).toFixed(1)} km/h`,
        `Node: ${asset.currentNode ?? 'in transit'}`,
        `Cargo: ${asset.container?.id ?? 'none'}`,
        `Wait: ${asset.tripWaitTime.toFixed(1)} s`,
      ],
    };
  }
  if (asset.assetType === 'container') {
    return {
      title: asset.id,
      lines: [
        `Type: ${asset.type}`,
        `Status: ${asset.status}`,
        `Weight: ${asset.weight.toFixed(1)} t`,
        `Origin: ${asset.origin}`,
        `Destination: ${asset.destination}`,
        `Priority: ${asset.priority}`,
      ],
    };
  }
  if (asset.assetType === 'yard-crane' || asset.assetType === 'quay-crane') {
    return {
      title: asset.id,
      lines: [
        `Type: ${asset.assetType === 'yard-crane' ? 'Rail gantry crane' : 'Ship-to-shore crane'}`,
        `State: ${asset.task?.stage ?? (asset.available ? 'AVAILABLE' : 'MAINTENANCE')}`,
        `Payload: ${asset.payload?.id ?? 'none'}`,
        `Utilization: ${formatPercent(asset.utilization)}`,
        `Hoist: ${asset.hoistY.toFixed(1)} m`,
      ],
    };
  }
  if (asset.assetType === 'ship') {
    return {
      title: asset.id,
      lines: [
        `Type: Container vessel`,
        `Manifest loads: ${asset.loadedBySimulation}/${asset.targetLoads}`,
        `Bay occupancy: ${formatPercent(asset.occupancy)}`,
        `Berth: Megaport South`,
      ],
    };
  }
  return { title: asset.id ?? asset.label ?? 'Port asset', lines: [asset.description ?? 'Operational asset'] };
}

export class Telemetry {
  constructor(app) {
    this.app = app;
  }

  snapshot() {
    const app = this.app;
    const trucks = app.trucks;
    const runningTrucks = trucks.filter((truck) => truck.currentSpeed > 0.25).length;
    const waitingTrucks = trucks.filter((truck) => truck.waiting || truck.fsm.state.startsWith('WAIT')).length;
    const recentWindow = 180;
    const recentLoads = app.completionTimes.filter((time) => app.simTime - time <= recentWindow).length;
    const throughput = recentLoads ? Math.round((recentLoads / recentWindow) * 3600) : 0;
    const totalTrips = trucks.reduce((sum, truck) => sum + truck.completedTrips, 0);
    const totalWait = trucks.reduce((sum, truck) => sum + truck.totalWaitTime, 0);
    const cranes = [...app.yardCranes, ...app.quayCranes];
    const craneUtilization = cranes.length
      ? cranes.reduce((sum, crane) => sum + crane.utilization, 0) / cranes.length
      : 0;
    const currentContainer = app.getCurrentContainer();
    const selected = describeAsset(app.selectedAsset);

    return {
      terminalState: app.statusLabel,
      scenario: app.scenarioLabel,
      throughput,
      processed: app.processedContainers,
      shipProgress: app.ship.progress,
      shipProgressText: `${app.ship.loadedBySimulation}/${app.ship.targetLoads}`,
      yardOccupancy: app.yardBlocks.occupancy,
      gateQueue: app.getGateQueueLength(),
      fleet: `${runningTrucks} moving · ${waitingTrucks} waiting · ${trucks.length} total`,
      averageWait: totalTrips ? totalWait / totalTrips : 0,
      craneUtilization,
      wind: app.windSpeed,
      safety: app.safetyStatus,
      selected,
      activeRoute: app.selectedAsset?.assetType === 'truck'
        ? app.selectedAsset.routeLabel || 'No active assignment'
        : 'Select a truck to inspect its route',
      currentContainer: currentContainer
        ? `${currentContainer.id}\n${currentContainer.weight.toFixed(1)} t · ${currentContainer.destination}\n${currentContainer.status}`
        : 'No active container',
      simTime: app.simTime,
      speed: app.speedMultiplier,
      autoDispatch: app.autoDispatch,
      eStop: app.eStop,
      paused: app.paused,
      running: app.running,
      night: app.nightMode,
    };
  }
}
