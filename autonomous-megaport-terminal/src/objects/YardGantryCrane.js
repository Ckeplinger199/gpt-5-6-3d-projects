import * as THREE from 'three';
import { BeaconLight } from '../effects/BeaconLights.js';
import { clamp, lerpAngle, moveToward } from '../utils/math.js';

function addBox(parent, size, position, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function tagAsset(root, asset) {
  root.traverse((object) => {
    object.userData.asset = asset;
    object.userData.selectable = true;
  });
}

export class YardGantryCrane {
  constructor({ id, centerX, centerZ, blockId }, scene) {
    this.assetType = 'yard-crane';
    this.id = id;
    this.blockId = blockId;
    this.scene = scene;
    this.centerX = centerX;
    this.centerZ = centerZ;
    this.travelMin = centerX - 20;
    this.travelMax = centerX + 20;
    this.topY = 19;
    this.hoistY = 15.5;
    this.trolleyZ = 0;
    this.available = true;
    this.task = null;
    this.payload = null;
    this.busyTime = 0;
    this.totalTime = 0;
    this.twistLocked = false;

    this.group = new THREE.Group();
    this.group.name = id;
    this.group.position.set(centerX, 0, centerZ);
    scene.add(this.group);

    const steel = new THREE.MeshStandardMaterial({ color: id.endsWith('01') ? 0xe0ad36 : 0x4c9db3, metalness: 0.62, roughness: 0.38 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x27333a, metalness: 0.7, roughness: 0.38 });
    const rail = new THREE.MeshStandardMaterial({ color: 0x151b1f, metalness: 0.85, roughness: 0.28 });

    for (const x of [-3.2, 3.2]) {
      for (const z of [-10.2, 10.2]) {
        addBox(this.group, [0.72, 17.6, 0.72], [x, 9.0, z], steel);
        addBox(this.group, [1.8, 0.55, 1.2], [x, 0.42, z], dark);
      }
    }
    addBox(this.group, [7.5, 0.9, 22.2], [0, 17.5, 0], steel);
    addBox(this.group, [7.1, 0.55, 21.4], [0, 19.1, 0], dark);
    for (const z of [-10.5, 10.5]) addBox(this.group, [8.3, 0.32, 0.28], [0, 0.14, z], rail, false);

    for (const side of [-1, 1]) {
      const brace = addBox(this.group, [0.3, 18.5, 0.3], [0, 9.1, side * 9.8], steel);
      brace.rotation.z = side * 0.36;
    }

    this.trolley = new THREE.Group();
    this.trolley.position.set(0, this.topY, 0);
    this.group.add(this.trolley);
    addBox(this.trolley, [5.4, 0.7, 2.2], [0, 0, 0], dark);
    addBox(this.trolley, [2.3, 1.5, 1.6], [2.25, -1.0, 0], new THREE.MeshStandardMaterial({ color: 0x1a3d48, metalness: 0.35, roughness: 0.25 }));

    this.spreader = new THREE.Group();
    this.spreader.position.set(0, this.hoistY - this.topY, 0);
    this.trolley.add(this.spreader);
    addBox(this.spreader, [11.2, 0.38, 1.05], [0, 0, 0], dark);
    addBox(this.spreader, [0.55, 0.28, 2.5], [-4.85, -0.1, 0], dark);
    addBox(this.spreader, [0.55, 0.28, 2.5], [4.85, -0.1, 0], dark);

    this.lockMaterials = [];
    for (const x of [-4.8, 4.8]) {
      for (const z of [-0.85, 0.85]) {
        const material = new THREE.MeshBasicMaterial({ color: 0xffa135, toneMapped: false });
        const lock = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), material);
        lock.position.set(x, -0.28, z);
        this.spreader.add(lock);
        this.lockMaterials.push(material);
      }
    }

    this.cables = [];
    const cableMaterial = new THREE.MeshStandardMaterial({ color: 0x111619, metalness: 0.8, roughness: 0.35 });
    for (const x of [-2.4, 2.4]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), cableMaterial);
      this.trolley.add(cable);
      cable.userData.x = x;
      this.cables.push(cable);
    }

    this.beacons = [];
    for (const z of [-10.2, 10.2]) {
      const beacon = new BeaconLight({ color: 0xffa83b, radius: 0.15, intensity: 0.75, rate: 4.5 });
      beacon.group.position.set(3.2, 18.35, z);
      this.group.add(beacon.group);
      this.beacons.push(beacon);
    }

    this.selection = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 21, 24),
      new THREE.MeshBasicMaterial({ color: 0x74e0ff, wireframe: true, transparent: true, opacity: 0.5, depthTest: false }),
    );
    this.selection.position.y = 10;
    this.selection.visible = false;
    this.group.add(this.selection);
    tagAsset(this.group, this);
    this.updateRigVisuals();
  }

  setSelected(selected) {
    this.selection.visible = selected;
  }

  setAvailable(available) {
    this.available = available;
    for (const beacon of this.beacons) beacon.setColor(available ? 0xffa83b : 0xff3344);
  }

  startTransfer(options) {
    if (!this.available || this.task || !options?.container) return false;
    this.task = {
      ...options,
      stage: 'MOVE_GANTRY_SOURCE',
      timer: 0,
      sourceCleared: false,
      released: false,
      targetRotationY: options.targetRotationY ?? 0,
    };
    return true;
  }

  attachPayload() {
    if (!this.task || this.payload) return;
    const { container } = this.task;
    this.spreader.attach(container.group);
    container.group.position.set(0, -(container.height / 2 + 0.36), 0);
    container.group.rotation.set(0, 0, 0);
    this.payload = container;
    this.twistLocked = true;
    this.task.onPick?.(container, this);
  }

  releasePayload() {
    if (!this.payload || !this.task) return;
    const container = this.payload;
    this.scene.attach(container.group);
    container.group.position.copy(this.task.target);
    container.group.rotation.set(0, this.task.targetRotationY, 0);
    this.payload = null;
    this.twistLocked = false;
    this.task.onDrop?.(container, this);
  }

  finishTask() {
    const task = this.task;
    this.task = null;
    task?.onComplete?.(this);
  }

  update(dt, app) {
    this.totalTime += dt;
    const alert = !this.available || app.windHold;
    for (const beacon of this.beacons) beacon.update(app.simTime, alert || Boolean(this.task));
    for (const material of this.lockMaterials) material.color.setHex(this.twistLocked ? 0x60f2a8 : 0xffa135);

    if (this.payload) {
      const sway = app.windSpeed * 0.0018;
      this.payload.group.position.x = Math.sin(app.simTime * 1.55 + this.centerX) * sway;
      this.payload.group.position.z = Math.cos(app.simTime * 1.27 + this.centerZ) * sway;
      this.payload.group.position.y = -(this.payload.height / 2 + 0.36);
      this.payload.group.rotation.y = lerpAngle(this.payload.group.rotation.y, this.task?.targetRotationY ?? 0, dt * 0.8);
    }

    if (!this.task || !this.available) {
      this.updateRigVisuals();
      return;
    }
    if (app.windHold) {
      this.updateRigVisuals();
      return;
    }

    this.busyTime += dt;
    const speedScale = app.craneSpeedScale;
    const gantrySpeed = 5.4 * speedScale;
    const trolleySpeed = 4.6 * speedScale;
    const hoistSpeed = 5.1 * speedScale;
    const task = this.task;
    const sourceSpreaderY = task.source.y + task.container.height / 2 + 0.36;
    const targetSpreaderY = task.target.y + task.container.height / 2 + 0.36;
    const sourceZ = clamp(task.source.z - this.centerZ, -10, 10);
    const targetZ = clamp(task.target.z - this.centerZ, -10, 10);

    switch (task.stage) {
      case 'MOVE_GANTRY_SOURCE':
        this.group.position.x = moveToward(this.group.position.x, task.source.x, gantrySpeed * dt);
        if (Math.abs(this.group.position.x - task.source.x) < 0.03) task.stage = 'MOVE_TROLLEY_SOURCE';
        break;
      case 'MOVE_TROLLEY_SOURCE':
        this.trolleyZ = moveToward(this.trolleyZ, sourceZ, trolleySpeed * dt);
        if (Math.abs(this.trolleyZ - sourceZ) < 0.03) task.stage = 'LOWER_SOURCE';
        break;
      case 'LOWER_SOURCE':
        this.hoistY = moveToward(this.hoistY, sourceSpreaderY, hoistSpeed * dt);
        if (Math.abs(this.hoistY - sourceSpreaderY) < 0.035) {
          task.stage = 'LOCK';
          task.timer = 0;
        }
        break;
      case 'LOCK':
        task.timer += dt;
        if (task.timer >= 0.55) {
          this.attachPayload();
          task.stage = 'LIFT_SOURCE';
        }
        break;
      case 'LIFT_SOURCE':
        this.hoistY = moveToward(this.hoistY, 15.4, hoistSpeed * dt);
        if (Math.abs(this.hoistY - 15.4) < 0.04) {
          if (!task.sourceCleared) {
            task.sourceCleared = true;
            task.onSourceClear?.(task.container, this);
          }
          task.stage = 'MOVE_GANTRY_TARGET';
        }
        break;
      case 'MOVE_GANTRY_TARGET':
        this.group.position.x = moveToward(this.group.position.x, task.target.x, gantrySpeed * dt);
        if (Math.abs(this.group.position.x - task.target.x) < 0.03) task.stage = 'MOVE_TROLLEY_TARGET';
        break;
      case 'MOVE_TROLLEY_TARGET':
        this.trolleyZ = moveToward(this.trolleyZ, targetZ, trolleySpeed * dt);
        if (Math.abs(this.trolleyZ - targetZ) < 0.03) task.stage = 'LOWER_TARGET';
        break;
      case 'LOWER_TARGET':
        this.hoistY = moveToward(this.hoistY, targetSpreaderY, hoistSpeed * dt);
        if (Math.abs(this.hoistY - targetSpreaderY) < 0.035) {
          task.stage = 'RELEASE';
          task.timer = 0;
        }
        break;
      case 'RELEASE':
        task.timer += dt;
        if (task.timer >= 0.48 && !task.released) {
          task.released = true;
          this.releasePayload();
          task.stage = 'CLEAR';
        }
        break;
      case 'CLEAR':
        this.hoistY = moveToward(this.hoistY, 15.5, hoistSpeed * dt);
        if (Math.abs(this.hoistY - 15.5) < 0.04) this.finishTask();
        break;
      default:
        this.finishTask();
    }
    this.updateRigVisuals();
  }

  updateRigVisuals() {
    this.trolley.position.z = this.trolleyZ;
    this.spreader.position.y = this.hoistY - this.topY;
    const cableLength = Math.max(0.2, this.topY - this.hoistY);
    for (const cable of this.cables) {
      cable.scale.y = cableLength;
      cable.position.set(cable.userData.x, -cableLength / 2, 0);
    }
  }

  manualJog(axis, direction) {
    if (this.task || !this.available) return false;
    if (axis === 'gantry') this.group.position.x = clamp(this.group.position.x + direction * 1.5, this.travelMin, this.travelMax);
    if (axis === 'trolley') this.trolleyZ = clamp(this.trolleyZ + direction * 1.1, -10, 10);
    if (axis === 'hoist') this.hoistY = clamp(this.hoistY + direction * 0.9, 2.2, 16.2);
    this.updateRigVisuals();
    return true;
  }

  manualAttach(containers) {
    if (this.task || this.payload) return null;
    const spreaderPosition = this.getSpreaderWorldPosition();
    let nearest = null;
    let best = 2.4;
    for (const container of containers) {
      if (container.group.parent === this.spreader) continue;
      const distance = spreaderPosition.distanceTo(container.getWorldPosition());
      if (distance < best) {
        best = distance;
        nearest = container;
      }
    }
    if (!nearest) return null;
    this.task = { container: nearest, targetRotationY: 0, stage: 'MANUAL' };
    this.attachPayload();
    this.task = null;
    return nearest;
  }

  manualRelease() {
    if (!this.payload) return null;
    const container = this.payload;
    this.scene.attach(container.group);
    const position = this.getSpreaderWorldPosition();
    position.y -= container.height / 2 + 0.36;
    container.group.position.copy(position);
    container.group.rotation.set(0, 0, 0);
    this.payload = null;
    this.twistLocked = false;
    return container;
  }

  getSpreaderWorldPosition(target = new THREE.Vector3()) {
    this.spreader.updateWorldMatrix(true, false);
    return this.spreader.getWorldPosition(target);
  }

  get utilization() {
    return this.totalTime > 0 ? this.busyTime / this.totalTime : 0;
  }
}
