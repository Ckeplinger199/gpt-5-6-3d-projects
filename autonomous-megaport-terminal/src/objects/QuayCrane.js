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

export class QuayCrane {
  constructor({ id, x, z, laneNode }, scene) {
    this.assetType = 'quay-crane';
    this.id = id;
    this.laneNode = laneNode;
    this.scene = scene;
    this.homeX = x;
    this.centerZ = z;
    this.travelMin = x - 20;
    this.travelMax = x + 20;
    this.topY = 32;
    this.hoistY = 25;
    this.trolleyZ = 3;
    this.available = true;
    this.task = null;
    this.payload = null;
    this.twistLocked = false;
    this.busyTime = 0;
    this.totalTime = 0;

    this.group = new THREE.Group();
    this.group.name = id;
    this.group.position.set(x, 0, z);
    scene.add(this.group);

    const steel = new THREE.MeshStandardMaterial({ color: id.endsWith('01') ? 0xd8a533 : 0xd56b40, metalness: 0.6, roughness: 0.37 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x263039, metalness: 0.74, roughness: 0.34 });
    const cabinMaterial = new THREE.MeshStandardMaterial({ color: 0x173c49, metalness: 0.26, roughness: 0.22 });
    const railMaterial = new THREE.MeshStandardMaterial({ color: 0x11171b, metalness: 0.88, roughness: 0.25 });

    for (const px of [-4.3, 4.3]) {
      for (const pz of [-2.2, 7.5]) {
        const leg = addBox(this.group, [0.95, 27.5, 0.95], [px, 14.1, pz], steel);
        leg.rotation.z = px > 0 ? -0.045 : 0.045;
      }
    }
    addBox(this.group, [10.5, 1.0, 11.8], [0, 27.5, 2.7], steel);
    addBox(this.group, [8.4, 1.0, 46], [0, 31.4, -13.5], steel);
    addBox(this.group, [6.5, 1.0, 14], [0, 31.4, 16.0], steel);
    addBox(this.group, [7.8, 6.8, 6.0], [0, 24.0, 12.6], dark);
    addBox(this.group, [3.2, 2.4, 3.4], [4.4, 27.4, -2.0], cabinMaterial);

    for (const side of [-1, 1]) {
      const diagonal = addBox(this.group, [0.46, 30, 0.46], [side * 4.1, 17.8, -5.0], steel);
      diagonal.rotation.x = -0.28;
    }

    for (const px of [-4.4, 4.4]) {
      const rail = addBox(this.group, [0.35, 0.24, 11.0], [px, 0.12, 2.7], railMaterial, false);
      rail.userData.decorative = true;
    }

    this.trolley = new THREE.Group();
    this.trolley.position.set(0, this.topY, this.trolleyZ);
    this.group.add(this.trolley);
    addBox(this.trolley, [6.1, 0.72, 2.2], [0, 0, 0], dark);
    addBox(this.trolley, [2.0, 1.6, 1.6], [2.2, -1.0, 0], cabinMaterial);

    this.spreader = new THREE.Group();
    this.spreader.position.set(0, this.hoistY - this.topY, 0);
    this.trolley.add(this.spreader);
    addBox(this.spreader, [11.2, 0.42, 1.1], [0, 0, 0], dark);
    addBox(this.spreader, [0.52, 0.28, 2.55], [-4.85, -0.1, 0], dark);
    addBox(this.spreader, [0.52, 0.28, 2.55], [4.85, -0.1, 0], dark);

    this.lockMaterials = [];
    for (const lx of [-4.8, 4.8]) {
      for (const lz of [-0.85, 0.85]) {
        const material = new THREE.MeshBasicMaterial({ color: 0xffa135, toneMapped: false });
        const lock = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), material);
        lock.position.set(lx, -0.29, lz);
        this.spreader.add(lock);
        this.lockMaterials.push(material);
      }
    }

    this.cables = [];
    const cableMaterial = new THREE.MeshStandardMaterial({ color: 0x101619, metalness: 0.85, roughness: 0.28 });
    for (const cx of [-2.5, 2.5]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), cableMaterial);
      cable.userData.x = cx;
      this.trolley.add(cable);
      this.cables.push(cable);
    }

    this.beacons = [];
    for (const bx of [-4.4, 4.4]) {
      const beacon = new BeaconLight({ color: 0xff3e42, radius: 0.16, intensity: 0.9, rate: 3.6 });
      beacon.group.position.set(bx, 32.3, 8.5);
      this.group.add(beacon.group);
      this.beacons.push(beacon);
    }

    this.selection = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 35, 49),
      new THREE.MeshBasicMaterial({ color: 0x74e0ff, wireframe: true, transparent: true, opacity: 0.42, depthTest: false }),
    );
    this.selection.position.set(0, 17, -9);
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
    for (const beacon of this.beacons) beacon.setColor(available ? 0xff3e42 : 0xff3144);
  }

  startTransfer(options) {
    if (!this.available || this.task || !options?.container) return false;
    this.task = {
      ...options,
      stage: 'MOVE_RAIL_SOURCE',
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
    container.group.position.set(0, -(container.height / 2 + 0.38), 0);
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
      const sway = app.windSpeed * 0.0023;
      this.payload.group.position.x = Math.sin(app.simTime * 1.25 + this.homeX) * sway;
      this.payload.group.position.z = Math.cos(app.simTime * 1.05 + this.homeX) * sway;
      this.payload.group.position.y = -(this.payload.height / 2 + 0.38);
      this.payload.group.rotation.y = lerpAngle(this.payload.group.rotation.y, this.task?.targetRotationY ?? 0, dt * 0.65);
    }

    if (!this.task || !this.available || app.windHold) {
      this.updateRigVisuals();
      return;
    }

    this.busyTime += dt;
    const speedScale = app.craneSpeedScale;
    const railSpeed = 4.2 * speedScale;
    const trolleySpeed = 7.0 * speedScale;
    const hoistSpeed = 6.2 * speedScale;
    const task = this.task;
    const sourceSpreaderY = task.source.y + task.container.height / 2 + 0.38;
    const targetSpreaderY = task.target.y + task.container.height / 2 + 0.38;
    const sourceZ = clamp(task.source.z - this.centerZ, -34, 17);
    const targetZ = clamp(task.target.z - this.centerZ, -34, 17);

    switch (task.stage) {
      case 'MOVE_RAIL_SOURCE':
        this.group.position.x = moveToward(this.group.position.x, task.source.x, railSpeed * dt);
        if (Math.abs(this.group.position.x - task.source.x) < 0.035) task.stage = 'MOVE_TROLLEY_SOURCE';
        break;
      case 'MOVE_TROLLEY_SOURCE':
        this.trolleyZ = moveToward(this.trolleyZ, sourceZ, trolleySpeed * dt);
        if (Math.abs(this.trolleyZ - sourceZ) < 0.035) task.stage = 'LOWER_SOURCE';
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
        this.hoistY = moveToward(this.hoistY, 25.2, hoistSpeed * dt);
        if (Math.abs(this.hoistY - 25.2) < 0.04) {
          if (!task.sourceCleared) {
            task.sourceCleared = true;
            task.onSourceClear?.(task.container, this);
          }
          task.stage = 'MOVE_RAIL_TARGET';
        }
        break;
      case 'MOVE_RAIL_TARGET':
        this.group.position.x = moveToward(this.group.position.x, task.target.x, railSpeed * dt);
        if (Math.abs(this.group.position.x - task.target.x) < 0.035) task.stage = 'MOVE_TROLLEY_TARGET';
        break;
      case 'MOVE_TROLLEY_TARGET':
        this.trolleyZ = moveToward(this.trolleyZ, targetZ, trolleySpeed * dt);
        if (Math.abs(this.trolleyZ - targetZ) < 0.035) task.stage = 'LOWER_TARGET';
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
        if (task.timer >= 0.5 && !task.released) {
          task.released = true;
          this.releasePayload();
          task.stage = 'CLEAR';
        }
        break;
      case 'CLEAR':
        this.hoistY = moveToward(this.hoistY, 25.0, hoistSpeed * dt);
        if (Math.abs(this.hoistY - 25.0) < 0.04) this.finishTask();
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
    if (axis === 'trolley') this.trolleyZ = clamp(this.trolleyZ + direction * 1.4, -34, 17);
    if (axis === 'hoist') this.hoistY = clamp(this.hoistY + direction * 1.1, 3.0, 28.0);
    this.updateRigVisuals();
    return true;
  }

  manualAttach(containers) {
    if (this.task || this.payload) return null;
    const spreaderPosition = this.getSpreaderWorldPosition();
    let nearest = null;
    let best = 2.7;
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
    position.y -= container.height / 2 + 0.38;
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
