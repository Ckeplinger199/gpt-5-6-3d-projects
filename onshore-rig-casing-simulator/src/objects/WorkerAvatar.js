import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

const ACTIONS = new Set(['idle', 'walk', 'guide', 'signal', 'operate', 'step-back', 'safe', 'observe']);

export class WorkerAvatar {
  constructor({
    name,
    role,
    coverall = 0x174f69,
    hardHat = 0xf4b820,
    vest = 0xe8da3e,
    scale = 1,
  }) {
    this.name = name;
    this.role = role;
    this.action = 'idle';
    this.status = 'READY';
    this.moveSpeed = 3.4;
    this.targetPosition = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3(0, 0, 1);
    this.timeOffset = Math.random() * Math.PI * 2;
    this.group = new THREE.Group();
    this.group.name = `${role}: ${name}`;
    this.group.scale.setScalar(scale);
    this.group.userData.worker = this;

    const coverallMaterial = new THREE.MeshStandardMaterial({ color: coverall, roughness: 0.68, metalness: 0.02 });
    const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xa8785c, roughness: 0.9 });
    const gloveMaterial = new THREE.MeshStandardMaterial({ color: 0x171c1f, roughness: 0.95 });
    const vestMaterial = new THREE.MeshStandardMaterial({ color: vest, roughness: 0.62 });
    const reflectiveMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8eef0,
      emissive: 0x5d7275,
      emissiveIntensity: 0.3,
      roughness: 0.35,
    });

    this.torso = new THREE.Group();
    this.torso.position.y = 2.25;
    const body = box([0.8, 1.25, 0.45], coverallMaterial);
    this.torso.add(body);
    const vestFront = box([0.84, 0.82, 0.06], vestMaterial);
    vestFront.position.set(0, 0.12, 0.255);
    this.torso.add(vestFront);
    const vestBack = vestFront.clone();
    vestBack.position.z = -0.255;
    this.torso.add(vestBack);
    const stripeA = box([0.88, 0.09, 0.07], reflectiveMaterial);
    stripeA.position.set(0, 0.23, 0.29);
    const stripeB = stripeA.clone();
    stripeB.position.y = -0.18;
    this.torso.add(stripeA, stripeB);
    this.group.add(this.torso);

    const neck = cylinder(0.16, 0.24, skinMaterial, 14);
    neck.position.y = 3.0;
    this.group.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), skinMaterial);
    head.position.y = 3.35;
    head.castShadow = true;
    this.group.add(head);
    const brim = cylinder(0.43, 0.08, new THREE.MeshStandardMaterial({ color: hardHat, roughness: 0.45 }), 20);
    brim.position.y = 3.64;
    this.group.add(brim);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: hardHat, roughness: 0.45 }),
    );
    helmet.position.y = 3.63;
    helmet.castShadow = true;
    this.group.add(helmet);

    this.leftArm = this.#makeLimb({
      x: -0.56,
      y: 2.72,
      length: 1.18,
      thickness: 0.22,
      limbMaterial: coverallMaterial,
      endMaterial: gloveMaterial,
      endRadius: 0.18,
    });
    this.rightArm = this.#makeLimb({
      x: 0.56,
      y: 2.72,
      length: 1.18,
      thickness: 0.22,
      limbMaterial: coverallMaterial,
      endMaterial: gloveMaterial,
      endRadius: 0.18,
    });
    this.group.add(this.leftArm, this.rightArm);

    this.leftLeg = this.#makeLimb({
      x: -0.24,
      y: 1.65,
      length: 1.42,
      thickness: 0.27,
      limbMaterial: coverallMaterial,
      endMaterial: material('rubber'),
      endRadius: 0.22,
      boot: true,
    });
    this.rightLeg = this.#makeLimb({
      x: 0.24,
      y: 1.65,
      length: 1.42,
      thickness: 0.27,
      limbMaterial: coverallMaterial,
      endMaterial: material('rubber'),
      endRadius: 0.22,
      boot: true,
    });
    this.group.add(this.leftLeg, this.rightLeg);

    const legStripeLeft = cylinder(0.285, 0.08, reflectiveMaterial, 14);
    legStripeLeft.position.set(-0.24, 0.75, 0);
    const legStripeRight = legStripeLeft.clone();
    legStripeRight.position.x = 0.24;
    this.group.add(legStripeLeft, legStripeRight);

    this.targetPosition.copy(this.group.position);
  }

  #makeLimb({ x, y, length, thickness, limbMaterial, endMaterial, endRadius, boot = false }) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const limb = cylinder(thickness, length, limbMaterial, 14);
    limb.position.y = -length / 2;
    pivot.add(limb);
    const end = boot
      ? box([0.42, 0.3, 0.65], endMaterial)
      : new THREE.Mesh(new THREE.SphereGeometry(endRadius, 12, 10), endMaterial);
    end.position.set(0, -length, boot ? 0.12 : 0);
    end.castShadow = true;
    pivot.add(end);
    return pivot;
  }

  setPosition(position) {
    this.group.position.copy(position);
    this.targetPosition.copy(position);
  }

  setDirective({ action = this.action, target, lookAt, status } = {}) {
    if (ACTIONS.has(action)) this.action = action;
    if (target) this.targetPosition.copy(target);
    if (lookAt) this.lookTarget.copy(lookAt);
    if (status) this.status = status;
  }

  isAtTarget(tolerance = 0.12) {
    return this.group.position.distanceTo(this.targetPosition) <= tolerance;
  }

  update(dt, time) {
    const delta = new THREE.Vector3().subVectors(this.targetPosition, this.group.position);
    const distance = delta.length();
    const moving = distance > 0.08;
    if (moving) {
      const step = Math.min(distance, this.moveSpeed * dt);
      this.group.position.addScaledVector(delta.normalize(), step);
    }

    const facing = moving
      ? new THREE.Vector3().subVectors(this.targetPosition, this.group.position)
      : new THREE.Vector3().subVectors(this.lookTarget, this.group.position);
    facing.y = 0;
    if (facing.lengthSq() > 0.0001) {
      const targetYaw = Math.atan2(facing.x, facing.z);
      this.group.rotation.y = damp(this.group.rotation.y, targetYaw, 7, dt);
    }

    const phase = time * 5.5 + this.timeOffset;
    const walkStrength = moving || this.action === 'walk' || this.action === 'step-back' ? 1 : 0;
    const stride = Math.sin(phase) * 0.62 * walkStrength;
    const armCounter = Math.sin(phase + Math.PI) * 0.48 * walkStrength;
    this.leftLeg.rotation.x = damp(this.leftLeg.rotation.x, stride, 10, dt);
    this.rightLeg.rotation.x = damp(this.rightLeg.rotation.x, -stride, 10, dt);
    this.leftArm.rotation.x = damp(this.leftArm.rotation.x, armCounter, 10, dt);
    this.rightArm.rotation.x = damp(this.rightArm.rotation.x, -armCounter, 10, dt);

    if (!moving) this.#applyActionPose(dt, time);
    this.torso.position.y = 2.25 + Math.sin(time * 2 + this.timeOffset) * 0.018;
  }

  #applyActionPose(dt, time) {
    let leftX = 0;
    let rightX = 0;
    let leftZ = 0;
    let rightZ = 0;

    switch (this.action) {
      case 'guide':
        leftX = -1.25 + Math.sin(time * 3 + this.timeOffset) * 0.12;
        rightX = -1.25 - Math.sin(time * 3 + this.timeOffset) * 0.12;
        leftZ = -0.55;
        rightZ = 0.55;
        break;
      case 'signal':
        rightX = -2.6;
        rightZ = Math.sin(time * 5 + this.timeOffset) * 0.22;
        leftX = -0.35;
        break;
      case 'operate':
        rightX = -1.05 + Math.sin(time * 5.5 + this.timeOffset) * 0.28;
        leftX = -0.8;
        leftZ = -0.22;
        rightZ = 0.22;
        break;
      case 'safe':
        leftX = -0.18;
        rightX = -0.18;
        leftZ = -0.12;
        rightZ = 0.12;
        break;
      case 'observe':
        leftX = -0.35;
        rightX = -0.35;
        break;
      default:
        leftX = Math.sin(time * 1.8 + this.timeOffset) * 0.03;
        rightX = -leftX;
        break;
    }

    this.leftArm.rotation.x = damp(this.leftArm.rotation.x, leftX, 8, dt);
    this.rightArm.rotation.x = damp(this.rightArm.rotation.x, rightX, 8, dt);
    this.leftArm.rotation.z = damp(this.leftArm.rotation.z, leftZ, 8, dt);
    this.rightArm.rotation.z = damp(this.rightArm.rotation.z, rightZ, 8, dt);
    this.leftLeg.rotation.x = damp(this.leftLeg.rotation.x, 0, 9, dt);
    this.rightLeg.rotation.x = damp(this.rightLeg.rotation.x, 0, 9, dt);
  }
}
