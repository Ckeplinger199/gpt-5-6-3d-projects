import * as THREE from 'three';
import { StateMachine } from '../core/StateMachine.js';
import { damp, lerpAngle, shortestAngleDelta } from '../utils/math.js';
import { BeaconLight } from '../effects/BeaconLights.js';

const TRUCK_STATES = {
  IDLE: { can: ['POSITIONING', 'ARRIVING', 'OUTBOUND_POSITIONING', 'MANUAL_ROUTE'] },
  POSITIONING: { can: ['ARRIVING', 'IDLE'] },
  ARRIVING: { can: ['SCANNING'] },
  SCANNING: { can: ['WEIGHING'] },
  WEIGHING: { can: ['ROUTED', 'CUSTOMS_HOLD'] },
  CUSTOMS_HOLD: { can: ['ROUTED'] },
  ROUTED: { can: ['WAIT_YARD'] },
  WAIT_YARD: { can: ['STACKING'] },
  STACKING: { can: ['RETURNING'] },
  OUTBOUND_POSITIONING: { can: ['WAIT_YARD_PICKUP'] },
  WAIT_YARD_PICKUP: { can: ['RETRIEVING'] },
  RETRIEVING: { can: ['QUAY_ROUTE'] },
  QUAY_ROUTE: { can: ['WAIT_QUAY'] },
  WAIT_QUAY: { can: ['LOADING'] },
  LOADING: { can: ['RETURNING'] },
  RETURNING: { can: ['IDLE', 'POSITIONING'] },
  MANUAL_ROUTE: { can: ['IDLE'] },
};

function tagAsset(root, asset) {
  root.traverse((object) => {
    object.userData.asset = asset;
    object.userData.selectable = true;
  });
}

export class AutonomousTruck {
  constructor({ id, node, graph, index = 0 }) {
    this.assetType = 'truck';
    this.id = id;
    this.graph = graph;
    this.index = index;
    this.currentNode = node;
    this.routeNodeIds = [];
    this.routeIndex = 0;
    this.routeLabel = 'Dispatch pool';
    this.routeComplete = null;
    this.currentSpeed = 0;
    this.maxSpeed = 9.2 + (index % 3) * 0.35;
    this.waiting = false;
    this.waitReason = '';
    this.totalWaitTime = 0;
    this.tripWaitTime = 0;
    this.completedTrips = 0;
    this.container = null;
    this.assignment = null;
    this.serviceTimer = 0;
    this.dustTimer = 0;
    this.selected = false;

    this.fsm = new StateMachine('IDLE', TRUCK_STATES, this);
    this.group = new THREE.Group();
    this.group.name = id;
    const start = graph.getNode(node);
    this.group.position.set(start.x, 0, start.z);

    const chassisMaterial = new THREE.MeshStandardMaterial({ color: 0x263841, metalness: 0.58, roughness: 0.48 });
    const trimMaterial = new THREE.MeshStandardMaterial({ color: 0x0d151a, metalness: 0.72, roughness: 0.38 });
    const accentColors = [0x42b7d7, 0x64d69e, 0xf2b64d, 0x8b75df, 0xd96a64, 0x5e9ee6];
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: accentColors[index % accentColors.length],
      emissive: accentColors[index % accentColors.length],
      emissiveIntensity: 0.08,
      metalness: 0.42,
      roughness: 0.46,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 11.8), chassisMaterial);
    chassis.position.y = 0.92;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    this.group.add(chassis);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 7.8), trimMaterial);
    deck.position.set(0, 1.34, -1.25);
    deck.castShadow = true;
    this.group.add(deck);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.25, 3.15), accentMaterial);
    cab.position.set(0, 2.0, 4.15);
    cab.castShadow = true;
    cab.receiveShadow = true;
    this.group.add(cab);

    const windshieldMaterial = new THREE.MeshStandardMaterial({ color: 0x152d38, metalness: 0.12, roughness: 0.14 });
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.72), windshieldMaterial);
    windshield.position.set(0, 2.36, 5.735);
    this.group.add(windshield);

    const idCanvas = document.createElement('canvas');
    idCanvas.width = 256;
    idCanvas.height = 64;
    const ctx = idCanvas.getContext('2d');
    ctx.fillStyle = '#eaf7fb';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#0b1a21';
    ctx.font = '700 34px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(id, 128, 43);
    const idTexture = new THREE.CanvasTexture(idCanvas);
    idTexture.colorSpace = THREE.SRGBColorSpace;
    const idPlate = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: idTexture, toneMapped: false }));
    idPlate.position.set(0, 1.62, 5.76);
    this.group.add(idPlate);

    this.wheels = [];
    const wheelGeometry = new THREE.CylinderGeometry(0.52, 0.52, 0.35, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x101316, roughness: 0.95 });
    for (const x of [-1.65, 1.65]) {
      for (const z of [-4.1, 0.4, 4.0]) {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.61, z);
        wheel.castShadow = true;
        this.group.add(wheel);
        this.wheels.push(wheel);
      }
    }

    this.headlightMaterials = [];
    this.brakeMaterials = [];
    this.indicatorMaterials = { left: [], right: [] };
    for (const x of [-0.95, 0.95]) {
      const headMaterial = new THREE.MeshBasicMaterial({ color: 0xdff7ff, toneMapped: false });
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.08), headMaterial);
      head.position.set(x, 1.58, 5.79);
      this.group.add(head);
      this.headlightMaterials.push(headMaterial);

      const brakeMaterial = new THREE.MeshBasicMaterial({ color: 0x5b1217, toneMapped: false });
      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.08), brakeMaterial);
      brake.position.set(x, 1.12, -5.94);
      this.group.add(brake);
      this.brakeMaterials.push(brakeMaterial);

      const side = x < 0 ? 'left' : 'right';
      const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0x4c2b08, toneMapped: false });
      const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.17, 0.09), indicatorMaterial);
      indicator.position.set(x < 0 ? -1.26 : 1.26, 1.48, 5.78);
      this.group.add(indicator);
      this.indicatorMaterials[side].push(indicatorMaterial);
    }

    this.beacon = new BeaconLight({ color: accentColors[index % accentColors.length], radius: 0.12, intensity: 0.55, rate: 4.2 });
    this.beacon.group.position.set(0, 3.2, 4.25);
    this.group.add(this.beacon.group);

    this.cargoAnchor = new THREE.Group();
    this.cargoAnchor.position.set(0, 2.85, -1.35);
    this.group.add(this.cargoAnchor);

    this.selection = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 4.3, 13.2),
      new THREE.MeshBasicMaterial({ color: 0x69ddff, wireframe: true, transparent: true, opacity: 0.75, depthTest: false }),
    );
    this.selection.position.y = 2.0;
    this.selection.visible = false;
    this.selection.renderOrder = 20;
    this.group.add(this.selection);

    tagAsset(this.group, this);
  }

  setState(state, force = false) {
    return this.fsm.transition(state, null, { force });
  }

  setSelected(selected) {
    this.selected = selected;
    this.selection.visible = selected;
  }

  setRoute(nodeIds, label, onComplete = null) {
    this.routeNodeIds = [...nodeIds];
    this.routeIndex = this.routeNodeIds[0] === this.currentNode ? 1 : 0;
    this.routeLabel = label;
    this.routeComplete = onComplete;
    this.waiting = false;
    this.waitReason = '';
    if (this.routeIndex >= this.routeNodeIds.length) this.finishRoute();
  }

  clearRoute() {
    this.routeNodeIds = [];
    this.routeIndex = 0;
    this.routeComplete = null;
    this.currentSpeed = 0;
  }

  finishRoute() {
    const callback = this.routeComplete;
    this.routeComplete = null;
    this.routeNodeIds = [];
    this.routeIndex = 0;
    this.currentSpeed = 0;
    callback?.(this);
  }

  get nextNodeId() {
    return this.routeNodeIds[this.routeIndex] ?? null;
  }

  getRemainingRoutePositions() {
    const points = [{ x: this.group.position.x, z: this.group.position.z }];
    for (let i = this.routeIndex; i < this.routeNodeIds.length; i += 1) {
      const node = this.graph.getNode(this.routeNodeIds[i]);
      if (node) points.push({ x: node.x, z: node.z });
    }
    return points;
  }

  getCargoWorldPosition(target = new THREE.Vector3()) {
    this.cargoAnchor.updateWorldMatrix(true, false);
    return this.cargoAnchor.getWorldPosition(target);
  }

  loadContainer(container) {
    this.cargoAnchor.attach(container.group);
    container.group.position.set(0, 0, 0);
    container.group.rotation.set(0, Math.PI / 2, 0);
    this.container = container;
    container.setStatus('ON_TRUCK');
  }

  clearCargoReference(container = this.container) {
    if (this.container === container) this.container = null;
  }

  update(dt, app) {
    this.fsm.update(dt);
    this.beacon.update(app.simTime, this.waiting || app.eStop);

    const nextNodeId = this.nextNodeId;
    if (!nextNodeId) {
      this.currentSpeed = damp(this.currentSpeed, 0, 6, dt);
      this.updateLights(app, false, 0);
      return;
    }

    const target = this.graph.getNode(nextNodeId);
    if (!target) {
      this.finishRoute();
      return;
    }

    const dx = target.x - this.group.position.x;
    const dz = target.z - this.group.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 0.48) {
      this.group.position.x = target.x;
      this.group.position.z = target.z;
      this.currentNode = nextNodeId;
      this.routeIndex += 1;
      if (this.routeIndex >= this.routeNodeIds.length) {
        this.finishRoute();
        this.updateLights(app, true, 0);
        return;
      }
    }

    const activeTargetId = this.nextNodeId;
    const activeTarget = this.graph.getNode(activeTargetId);
    const adx = activeTarget.x - this.group.position.x;
    const adz = activeTarget.z - this.group.position.z;
    const activeDistance = Math.hypot(adx, adz);
    const desiredHeading = Math.atan2(adx, adz);
    const headingDelta = shortestAngleDelta(this.group.rotation.y, desiredHeading);
    this.group.rotation.y = lerpAngle(this.group.rotation.y, desiredHeading, Math.min(1, dt * 4.2));

    const canAdvance = app.canTruckAdvance(this, activeTargetId);
    this.waiting = !canAdvance;
    this.waitReason = canAdvance ? '' : `Yielding at ${activeTarget.label}`;
    if (this.waiting) {
      this.totalWaitTime += dt;
      this.tripWaitTime += dt;
    }

    let turnFactor = Math.max(0.36, 1 - Math.abs(headingDelta) / Math.PI);
    if (this.routeIndex + 1 < this.routeNodeIds.length) {
      const after = this.graph.getNode(this.routeNodeIds[this.routeIndex + 1]);
      const nextHeading = Math.atan2(after.x - activeTarget.x, after.z - activeTarget.z);
      const corner = Math.abs(shortestAngleDelta(desiredHeading, nextHeading));
      if (activeDistance < 8) turnFactor *= Math.max(0.42, 1 - corner / Math.PI);
    }
    const approachFactor = activeDistance < 5 ? Math.max(0.32, activeDistance / 5) : 1;
    const targetSpeed = canAdvance ? this.maxSpeed * app.truckSpeedScale * turnFactor * approachFactor : 0;
    const previousSpeed = this.currentSpeed;
    this.currentSpeed = damp(this.currentSpeed, targetSpeed, canAdvance ? 2.3 : 7.5, dt);

    if (activeDistance > 0.001) {
      const step = Math.min(activeDistance, this.currentSpeed * dt);
      this.group.position.x += (adx / activeDistance) * step;
      this.group.position.z += (adz / activeDistance) * step;
    }

    for (const wheel of this.wheels) wheel.rotation.x -= this.currentSpeed * dt / 0.52;
    this.dustTimer -= dt;
    if (this.currentSpeed > 3.8 && this.dustTimer <= 0) {
      app.tireDust.emit(this.group.position, Math.min(1.5, this.currentSpeed / 7));
      this.dustTimer = 0.18;
    }

    this.updateLights(app, this.waiting || this.currentSpeed < previousSpeed - 0.3, headingDelta);
  }

  updateLights(app, braking, headingDelta) {
    const headColor = app.nightMode ? 0xffffff : 0xb9d6df;
    for (const material of this.headlightMaterials) material.color.setHex(headColor);
    for (const material of this.brakeMaterials) material.color.setHex(braking ? 0xff2838 : 0x5b1217);
    const blink = Math.sin(app.simTime * 7) > 0;
    const left = headingDelta < -0.18 && blink;
    const right = headingDelta > 0.18 && blink;
    for (const material of this.indicatorMaterials.left) material.color.setHex(left ? 0xffa31a : 0x4c2b08);
    for (const material of this.indicatorMaterials.right) material.color.setHex(right ? 0xffa31a : 0x4c2b08);
  }
}
