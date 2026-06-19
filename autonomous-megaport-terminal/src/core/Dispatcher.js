import { Container } from '../objects/Container.js';
import { seededRandom } from '../utils/math.js';

export class Dispatcher {
  constructor(app) {
    this.app = app;
    this.spawnTimer = 0.8;
    this.dispatchTimer = 0.2;
    this.random = seededRandom(773311);
  }

  update(dt) {
    const app = this.app;
    for (const truck of app.trucks) this.updateTruckAssignment(truck, dt);

    if (!app.autoDispatch || app.eStop) return;
    this.spawnTimer -= dt;
    this.dispatchTimer -= dt;

    if (this.dispatchTimer <= 0) {
      this.dispatchTimer = 0.8;
      const outboundLimit = app.scenario === 'priority' ? 3 : 2;
      if (this.countAssignments('OUTBOUND') < outboundLimit) this.tryScheduleOutbound();
    }

    if (this.spawnTimer <= 0) {
      const inboundLimit = app.scenario === 'peak' ? 4 : 2;
      if (this.countAssignments('INBOUND') + this.countAssignments('POSITION_INBOUND') < inboundLimit) {
        this.tryScheduleInbound();
      }
      this.spawnTimer = app.spawnInterval;
    }
  }

  countAssignments(type) {
    return this.app.trucks.filter((truck) => truck.assignment?.type === type).length;
  }

  getIdleTruck() {
    return this.app.trucks.find((truck) => truck.fsm.state === 'IDLE' && !truck.assignment && !truck.container);
  }

  tryScheduleInbound() {
    const truck = this.getIdleTruck();
    if (!truck) return false;
    truck.assignment = { type: 'POSITION_INBOUND', phase: 'TO_GATE_ENTRY' };
    truck.setState('POSITIONING');
    if (truck.currentNode === 'GATE_ENTRY') {
      this.beginInbound(truck);
    } else {
      this.app.assignTruckRoute(truck, 'GATE_ENTRY', 'Positioning for inbound gate cycle', () => this.beginInbound(truck));
    }
    return true;
  }

  beginInbound(truck) {
    if (!truck.assignment || truck.assignment.type !== 'POSITION_INBOUND') return;
    const data = this.app.idFactory.nextContainerData();
    const container = new Container(data, { detailed: true });
    container.createdAt = this.app.simTime;
    this.app.containers.push(container);
    this.app.scene.add(container.group);
    truck.loadContainer(container);
    container.setStatus('ARRIVING');
    this.app.setCurrentContainer(container);

    truck.assignment = {
      type: 'INBOUND',
      phase: 'TO_SCANNER',
      container,
      yardSlot: null,
      yardCrane: null,
      customs: false,
    };
    truck.tripWaitTime = 0;
    truck.setState('ARRIVING');
    this.app.eventLog.add(`Truck ${truck.id} arrived at gate with ${container.id}.`, 'info', 'GATE');
    this.app.assignTruckRoute(truck, 'GATE_PORTAL', `Gate scan · ${container.id}`, () => this.startScan(truck));
  }

  startScan(truck) {
    const assignment = truck.assignment;
    if (!assignment || assignment.type !== 'INBOUND') return;
    assignment.phase = 'SCANNING';
    truck.setState('SCANNING');
    truck.serviceTimer = this.app.scenario === 'peak' ? 1.7 : 2.7;
    assignment.container.setStatus('ARRIVING');
    this.app.gateScanner.setWeight(assignment.container.weight, assignment.container);
    this.app.gateScanner.setActive(true, assignment.container);
    this.app.audio.beep(740, 0.07, 0.05);
    this.app.eventLog.add(`Container ${assignment.container.id} OCR/RFID scan initiated.`, 'info', 'SCAN');
  }

  completeScan(truck) {
    const assignment = truck.assignment;
    const container = assignment.container;
    this.app.gateScanner.setActive(false);
    container.setStatus('SCANNED');

    const availableBlocks = this.app.yardCranes.filter((crane) => crane.available).map((crane) => crane.blockId);
    const blockId = availableBlocks.length
      ? availableBlocks[Math.floor(this.random() * availableBlocks.length)]
      : 'B';
    const slot = this.app.yardBlocks.reserveSlot(blockId);
    if (!slot) {
      truck.serviceTimer = 2;
      this.app.eventLog.add(`No open slot in Yard Block ${blockId}; ${truck.id} held at scanner.`, 'warn', 'DISPATCH');
      return;
    }
    const crane = this.app.yardCranes.find((candidate) => candidate.blockId === blockId);
    assignment.yardSlot = slot;
    assignment.yardCrane = crane;
    assignment.plannedBay = `Bay ${String(1 + Math.floor(this.random() * 10)).padStart(2, '0')} Row ${String(1 + Math.floor(this.random() * 4)).padStart(2, '0')}`;
    container.destination = assignment.plannedBay;
    container.customsHold = this.random() < this.app.customsRate;

    assignment.phase = 'TO_WEIGH';
    truck.setState('WEIGHING');
    this.app.eventLog.add(`Route assigned: ${container.id} → Yard Block ${blockId}, slot ${slot.bay + 1}/${slot.row + 1}/${slot.tier + 1}.`, 'info', 'DISPATCH');
    this.app.assignTruckRoute(truck, 'WEIGHBRIDGE', `Weighbridge · ${container.id}`, () => {
      assignment.phase = 'WEIGHING';
      truck.serviceTimer = 1.7;
      this.app.gateScanner.setWeight(container.weight, container);
    });
  }

  completeWeigh(truck) {
    const assignment = truck.assignment;
    const container = assignment.container;
    this.app.eventLog.add(`Weight verified for ${container.id}: ${container.weight.toFixed(1)} t.`, 'info', 'WEIGH');
    if (container.customsHold) {
      assignment.customs = true;
      assignment.phase = 'TO_CUSTOMS';
      container.setStatus('CUSTOMS_HOLD');
      truck.setState('CUSTOMS_HOLD');
      this.app.eventLog.add(`Customs hold applied to ${container.id}.`, 'warn', 'CUSTOMS');
      this.app.assignTruckRoute(truck, 'CUSTOMS', `Customs inspection · ${container.id}`, () => {
        assignment.phase = 'CUSTOMS';
        truck.serviceTimer = this.app.scenario === 'customs' ? 5.8 : 4.2;
        this.app.setCustomsScanner(true);
      });
      return;
    }
    this.routeInboundToYard(truck);
  }

  completeCustoms(truck) {
    const assignment = truck.assignment;
    this.app.setCustomsScanner(false);
    assignment.container.customsHold = false;
    this.app.eventLog.add(`Customs inspection passed for ${assignment.container.id}.`, 'info', 'CUSTOMS');
    this.routeInboundToYard(truck);
  }

  routeInboundToYard(truck) {
    const assignment = truck.assignment;
    const block = this.app.yardBlocks.getBlock(assignment.yardSlot.blockId);
    assignment.phase = 'TO_YARD';
    assignment.container.setStatus('ROUTED');
    truck.setState('ROUTED');
    this.app.assignTruckRoute(truck, block.transferNode, `Yard Block ${block.id} handoff`, () => {
      assignment.phase = 'YARD_QUEUE';
      truck.setState('WAIT_YARD');
      this.app.eventLog.add(`${truck.id} queued below ${assignment.yardCrane.id}.`, 'info', 'YARD');
    });
  }

  startInboundYardTransfer(truck, assignment) {
    const crane = assignment.yardCrane;
    if (!crane?.available || crane.task || this.app.windHold) return;
    const container = assignment.container;
    assignment.phase = 'YARD_TRANSFER';
    truck.setState('STACKING');
    const source = container.getWorldPosition();
    const target = assignment.yardSlot.position.clone();
    const started = crane.startTransfer({
      container,
      source,
      target,
      targetRotationY: 0,
      onPick: () => {
        truck.clearCargoReference(container);
        container.setStatus('LOADING');
        this.app.eventLog.add(`${crane.id} locked spreader on ${container.id}.`, 'info', 'CRANE');
        this.app.audio.beep(520, 0.11, 0.045);
      },
      onSourceClear: () => {
        if (truck.assignment === assignment) this.returnTruckToPool(truck, assignment, 'Inbound handoff complete');
      },
      onDrop: () => {
        this.app.yardBlocks.occupySlot(assignment.yardSlot, container);
        container.loadEligible = true;
        container.readyAt = this.app.simTime + this.app.yardDwellTime;
        container.reservedForLoad = false;
        this.app.processedContainers += 1;
        this.app.eventLog.add(`${container.id} stacked in Block ${assignment.yardSlot.blockId}, Bay ${assignment.yardSlot.bay + 1}, Row ${assignment.yardSlot.row + 1}, Tier ${assignment.yardSlot.tier + 1}.`, 'info', 'YARD');
      },
      onComplete: () => {
        this.app.eventLog.add(`Yard handoff cycle complete for ${container.id}.`, 'info', 'CYCLE');
      },
    });
    if (!started) {
      assignment.phase = 'YARD_QUEUE';
      truck.setState('WAIT_YARD', true);
    }
  }

  tryScheduleOutbound() {
    if (this.app.ship.progress >= 1) return false;
    const truck = this.getIdleTruck();
    if (!truck) return false;
    const availableBlocks = this.app.yardCranes.filter((crane) => crane.available).map((crane) => crane.blockId);
    if (!availableBlocks.length) return false;
    const container = this.app.yardBlocks.getLoadCandidate(this.app.simTime, availableBlocks);
    if (!container) return false;
    const shipSlot = this.app.ship.reserveSlot(container.getWorldPosition().x);
    if (!shipSlot) return false;
    const yardSlot = container.slot;
    const yardCrane = this.app.yardCranes.find((crane) => crane.blockId === yardSlot.blockId);
    const quayCrane = this.app.chooseQuayCrane(shipSlot.position.x);
    if (!yardCrane || !quayCrane) {
      this.app.ship.releaseReservation(shipSlot);
      return false;
    }

    container.reservedForLoad = true;
    container.destination = `${shipSlot.key} / ${this.app.ship.id}`;
    truck.assignment = {
      type: 'OUTBOUND',
      phase: 'TO_YARD_PICKUP',
      container,
      yardSlot,
      shipSlot,
      yardCrane,
      quayCrane,
    };
    truck.tripWaitTime = 0;
    truck.setState('OUTBOUND_POSITIONING');
    const block = this.app.yardBlocks.getBlock(yardSlot.blockId);
    this.app.setCurrentContainer(container);
    this.app.eventLog.add(`Ship loading request generated for ${container.id} → ${shipSlot.key}.`, 'info', 'VESSEL');
    this.app.assignTruckRoute(truck, block.transferNode, `Retrieve ${container.id} from Block ${block.id}`, () => {
      truck.assignment.phase = 'YARD_PICKUP_QUEUE';
      truck.setState('WAIT_YARD_PICKUP');
      this.app.eventLog.add(`${truck.id} positioned for ${container.id} retrieval.`, 'info', 'YARD');
    });
    return true;
  }

  startOutboundYardTransfer(truck, assignment) {
    const crane = assignment.yardCrane;
    const container = assignment.container;
    if (!crane?.available || crane.task || this.app.windHold || !container.slot) return;
    assignment.phase = 'YARD_RETRIEVAL';
    truck.setState('RETRIEVING');
    const source = container.getWorldPosition();
    const target = truck.getCargoWorldPosition();
    const started = crane.startTransfer({
      container,
      source,
      target,
      targetRotationY: 0,
      onPick: () => {
        this.app.yardBlocks.releaseContainer(container);
        container.setStatus('LOADING');
        this.app.eventLog.add(`${crane.id} retrieved ${container.id} from stack.`, 'info', 'CRANE');
      },
      onDrop: () => {
        truck.loadContainer(container);
        this.app.eventLog.add(`${container.id} placed on ${truck.id}; quay route authorized.`, 'info', 'DISPATCH');
      },
      onComplete: () => this.routeOutboundToQuay(truck, assignment),
    });
    if (!started) {
      assignment.phase = 'YARD_PICKUP_QUEUE';
      truck.setState('WAIT_YARD_PICKUP', true);
    }
  }

  routeOutboundToQuay(truck, assignment) {
    if (truck.assignment !== assignment) return;
    assignment.phase = 'TO_QUAY';
    truck.setState('QUAY_ROUTE');
    this.app.assignTruckRoute(truck, assignment.quayCrane.laneNode, `Quay lane · ${assignment.shipSlot.key}`, () => {
      assignment.phase = 'QUAY_QUEUE';
      truck.setState('WAIT_QUAY');
      this.app.eventLog.add(`${truck.id} queued at ${assignment.quayCrane.id} loading lane.`, 'info', 'QUAY');
    });
  }

  startQuayTransfer(truck, assignment) {
    const crane = assignment.quayCrane;
    const container = assignment.container;
    if (!crane?.available || crane.task || this.app.windHold || truck.container !== container) return;
    assignment.phase = 'QUAY_LOADING';
    truck.setState('LOADING');
    const source = container.getWorldPosition();
    const target = assignment.shipSlot.position.clone();
    const started = crane.startTransfer({
      container,
      source,
      target,
      targetRotationY: 0,
      onPick: () => {
        truck.clearCargoReference(container);
        container.setStatus('LOADING');
        this.app.eventLog.add(`${crane.id} hoisted ${container.id} from ${truck.id}.`, 'info', 'QUAY');
        this.app.audio.beep(440, 0.14, 0.055);
      },
      onSourceClear: () => {
        if (truck.assignment === assignment) this.returnTruckToPool(truck, assignment, 'Quay handoff complete');
      },
      onDrop: () => {
        this.app.ship.occupySlot(assignment.shipSlot, container, true);
        container.reservedForLoad = false;
        this.app.completionTimes.push(this.app.simTime);
        this.app.processedContainers += 1;
        this.app.eventLog.add(`${container.id} loaded to ${assignment.shipSlot.key}.`, 'info', 'VESSEL');
        this.app.eventLog.add(`Cycle complete: ${container.id} secured aboard ${this.app.ship.id}.`, 'info', 'CYCLE');
      },
    });
    if (!started) {
      assignment.phase = 'QUAY_QUEUE';
      truck.setState('WAIT_QUAY', true);
    }
  }

  returnTruckToPool(truck, assignment, reason) {
    if (assignment.returning) return;
    assignment.returning = true;
    assignment.phase = 'RETURNING';
    truck.setState('RETURNING');
    this.app.assignTruckRoute(truck, 'POOL', `${reason} · Return to dispatch pool`, () => {
      if (truck.assignment !== assignment) return;
      truck.completedTrips += 1;
      truck.assignment = null;
      truck.setState('IDLE');
      truck.routeLabel = 'Available in dispatch pool';
      this.app.parkTruck(truck);
    });
  }

  updateTruckAssignment(truck, dt) {
    const assignment = truck.assignment;
    if (!assignment) return;

    if (assignment.type === 'INBOUND') {
      if (assignment.phase === 'SCANNING') {
        truck.serviceTimer -= dt;
        if (truck.serviceTimer <= 0) this.completeScan(truck);
      } else if (assignment.phase === 'WEIGHING') {
        truck.serviceTimer -= dt;
        if (truck.serviceTimer <= 0) this.completeWeigh(truck);
      } else if (assignment.phase === 'CUSTOMS') {
        truck.serviceTimer -= dt;
        if (truck.serviceTimer <= 0) this.completeCustoms(truck);
      } else if (assignment.phase === 'YARD_QUEUE') {
        this.startInboundYardTransfer(truck, assignment);
      }
    } else if (assignment.type === 'OUTBOUND') {
      if (assignment.phase === 'YARD_PICKUP_QUEUE') this.startOutboundYardTransfer(truck, assignment);
      if (assignment.phase === 'QUAY_QUEUE') this.startQuayTransfer(truck, assignment);
    }
  }
}
