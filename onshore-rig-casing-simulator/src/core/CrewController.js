import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WELL = V(0, 9.2, 0);

export class CrewController {
  constructor(workers) {
    this.workers = workers;
    this.safe = true;
    this.state = 'RIG_READY';
    this.mustered = false;
    this.positions = {
      driller: {
        station: V(-7.8, 9.0, -5.7),
        safe: V(-7.8, 9.0, -5.7),
        muster: V(-24, 0.1, -23),
      },
      floorhandA: {
        ready: V(-5.2, 8.8, -2.8),
        guide: V(-2.2, 8.8, 1.3),
        slips: V(-1.8, 8.8, -1.2),
        safe: V(-5.8, 8.8, 4.5),
        muster: V(-22.5, 0.1, -23),
      },
      floorhandB: {
        ready: V(5.2, 8.8, -2.8),
        guide: V(2.2, 8.8, 1.3),
        slips: V(1.8, 8.8, -1.2),
        safe: V(5.8, 8.8, 4.5),
        muster: V(-21, 0.1, -23),
      },
      tongOperator: {
        ready: V(-6.2, 8.8, 5.2),
        operate: V(-4.8, 8.8, 3.4),
        safe: V(-8.0, 8.8, 5.8),
        muster: V(-19.5, 0.1, -23),
      },
      rackWorker: {
        ready: V(29.5, 0.1, 5.4),
        signal: V(26.5, 1.1, 3.2),
        safe: V(31, 0.1, 7.5),
        muster: V(-18, 0.1, -23),
      },
      derrickhand: {
        ready: V(2.4, 27.7, -0.2),
        guide: V(1.8, 27.7, 0.2),
        safe: V(3.0, 27.7, -1.1),
        muster: V(3.0, 27.7, -1.1),
      },
      safetyObserver: {
        ready: V(13, 0.1, -10),
        observe: V(11, 0.1, -7.5),
        safe: V(14.5, 0.1, -12),
        muster: V(-16.5, 0.1, -23),
      },
    };
  }

  initialize() {
    for (const [key, worker] of Object.entries(this.workers)) {
      const start = this.positions[key]?.ready || this.positions[key]?.station;
      worker.setPosition(start);
      worker.setDirective({ action: key === 'driller' ? 'operate' : 'idle', lookAt: WELL, status: 'READY' });
    }
  }

  applyState(state, { highWind = false } = {}) {
    this.state = state;
    this.mustered = false;
    const distanceOffset = highWind ? 1.4 : 0;
    const floorSafeA = this.positions.floorhandA.safe.clone().add(V(-distanceOffset, 0, distanceOffset));
    const floorSafeB = this.positions.floorhandB.safe.clone().add(V(distanceOffset, 0, distanceOffset));

    const directives = {
      RIG_READY: {
        driller: ['operate', this.positions.driller.station, 'MONITORING'],
        floorhandA: ['idle', this.positions.floorhandA.ready, 'READY'],
        floorhandB: ['idle', this.positions.floorhandB.ready, 'READY'],
        tongOperator: ['idle', this.positions.tongOperator.ready, 'READY'],
        rackWorker: ['idle', this.positions.rackWorker.ready, 'RACK READY'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'BOARD READY'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'WATCHING'],
      },
      STAGE_CASING: {
        driller: ['operate', this.positions.driller.station, 'CATWALK CONTROL'],
        floorhandA: ['safe', floorSafeA, 'CLEAR'],
        floorhandB: ['safe', floorSafeB, 'CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['signal', this.positions.rackWorker.signal, 'STAGING'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'CLEAR'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      PICKUP_JOINT: {
        driller: ['operate', this.positions.driller.station, 'HOIST CONTROL'],
        floorhandA: ['safe', floorSafeA, 'CLEAR'],
        floorhandB: ['safe', floorSafeB, 'CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['guide', this.positions.rackWorker.signal, 'GUIDING'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'LOAD WATCH'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      HOIST_TO_FLOOR: {
        driller: ['operate', this.positions.driller.station, 'HOISTING'],
        floorhandA: ['guide', this.positions.floorhandA.guide, 'GUIDE POSITION'],
        floorhandB: ['guide', this.positions.floorhandB.guide, 'GUIDE POSITION'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['guide', this.positions.derrickhand.guide, 'ALIGNING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      STAB_CONNECTION: {
        driller: ['operate', this.positions.driller.station, 'LOWERING'],
        floorhandA: ['guide', this.positions.floorhandA.guide, 'GUIDING'],
        floorhandB: ['guide', this.positions.floorhandB.guide, 'GUIDING'],
        tongOperator: ['safe', this.positions.tongOperator.ready, 'STANDING BY'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['guide', this.positions.derrickhand.guide, 'STAB ALIGNMENT'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      MAKEUP_CONNECTION: {
        driller: ['operate', this.positions.driller.station, 'TORQUE MONITOR'],
        floorhandA: ['safe', floorSafeA, 'CLEAR OF TONGS'],
        floorhandB: ['safe', floorSafeB, 'CLEAR OF TONGS'],
        tongOperator: ['operate', this.positions.tongOperator.operate, 'OPERATING TONGS'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'MONITORING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'TORQUE WATCH'],
      },
      RELEASE_TOOLS: {
        driller: ['operate', this.positions.driller.station, 'TOOLS RELEASE'],
        floorhandA: ['step-back', floorSafeA, 'STEPPING BACK'],
        floorhandB: ['step-back', floorSafeB, 'STEPPING BACK'],
        tongOperator: ['operate', this.positions.tongOperator.operate, 'RELEASING'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['safe', this.positions.derrickhand.safe, 'CLEAR'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      LOWER_CASING: {
        driller: ['operate', this.positions.driller.station, 'LOWERING STRING'],
        floorhandA: ['safe', floorSafeA, 'LOAD CLEAR'],
        floorhandB: ['safe', floorSafeB, 'LOAD CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'LOAD CLEAR'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'STRING WATCH'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      SET_SLIPS: {
        driller: ['operate', this.positions.driller.station, 'SETTING SLIPS'],
        floorhandA: ['operate', this.positions.floorhandA.slips, 'SLIPS'],
        floorhandB: ['operate', this.positions.floorhandB.slips, 'SLIPS'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['idle', this.positions.rackWorker.ready, 'NEXT JOINT'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'MONITORING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      CYCLE_COMPLETE: {
        driller: ['operate', this.positions.driller.station, 'CYCLE REVIEW'],
        floorhandA: ['idle', this.positions.floorhandA.ready, 'READY'],
        floorhandB: ['idle', this.positions.floorhandB.ready, 'READY'],
        tongOperator: ['idle', this.positions.tongOperator.ready, 'READY'],
        rackWorker: ['signal', this.positions.rackWorker.ready, 'NEXT JOINT'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'READY'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ALL CLEAR'],
      },
    }[state] || {};

    for (const [key, worker] of Object.entries(this.workers)) {
      const [action, target, status] = directives[key] || ['safe', this.positions[key]?.safe || worker.group.position, 'SAFE'];
      worker.setDirective({ action, target, lookAt: WELL, status });
    }
    this.#updateSafetyFlag();
  }

  routeSafe({ muster = false } = {}) {
    this.mustered = muster;
    for (const [key, worker] of Object.entries(this.workers)) {
      const positions = this.positions[key];
      const target = muster ? positions.muster : positions.safe;
      worker.setDirective({
        action: 'step-back',
        target,
        lookAt: WELL,
        status: muster ? 'MUSTERING' : 'SAFE ROUTE',
      });
    }
    this.safe = true;
  }

  update(dt, time) {
    for (const worker of Object.values(this.workers)) worker.update(dt, time);
    this.#updateSafetyFlag();
  }

  #updateSafetyFlag() {
    const hazardous = new Set(['PICKUP_JOINT', 'MAKEUP_CONNECTION', 'LOWER_CASING']);
    if (!hazardous.has(this.state)) {
      this.safe = true;
      return;
    }
    const floorA = this.workers.floorhandA.group.position.distanceTo(WELL);
    const floorB = this.workers.floorhandB.group.position.distanceTo(WELL);
    const required = this.state === 'MAKEUP_CONNECTION' ? 4.0 : 2.0;
    this.safe = floorA >= required && floorB >= required;
  }

  reset() {
    this.initialize();
    this.applyState('RIG_READY');
  }
}
