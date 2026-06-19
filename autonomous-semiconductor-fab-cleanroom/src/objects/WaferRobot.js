import * as THREE from 'three';
import { createLabelSprite, createStatusDot, updateLabelSprite } from '../utils/labels.js';
import { clamp, lerp, lerpAngle, smoothstep } from '../utils/math.js';

export class WaferRobot {
  constructor(scene, {
    id = 'WR-01',
    position = new THREE.Vector3(),
    rotationY = 0,
    accent = 0x4ddfff,
    maxExtension = 3.35,
  } = {}) {
    this.scene = scene;
    this.id = id;
    this.group = new THREE.Group();
    this.group.name = `Wafer Transfer Robot ${id}`;
    this.group.position.copy(position);
    this.group.rotation.y = rotationY;
    scene.add(this.group);

    this.maxExtension = maxExtension;
    this.upperLength = 1.55;
    this.gripperOffset = 0.52;
    this.baseHeight = 1.02;
    this.homePose = { angle: 0, extension: 0.58, lift: 0.62 };
    this.currentPose = { ...this.homePose };
    this.sequence = null;
    this.sequenceIndex = 0;
    this.sequenceElapsed = 0;
    this.busy = false;
    this.heldWafer = null;
    this.time = 0;
    this.status = 'READY';

    const steel = new THREE.MeshStandardMaterial({ color: 0x8799a1, metalness: 0.84, roughness: 0.22 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1b2a31, metalness: 0.68, roughness: 0.31 });
    const armMaterial = new THREE.MeshStandardMaterial({ color: 0xd8e3e6, metalness: 0.42, roughness: 0.32 });
    const accentMaterial = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.25 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.75, 0.7, 36), steel);
    base.position.y = 0.35;
    base.castShadow = true;
    this.group.add(base);
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 40), accentMaterial);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.72;
    this.group.add(baseRing);

    this.turret = new THREE.Group();
    this.turret.position.y = this.baseHeight;
    const turretBody = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.7, 30), dark);
    turretBody.position.y = 0.1;
    turretBody.castShadow = true;
    this.turret.add(turretBody);
    this.group.add(this.turret);

    this.lift = new THREE.Group();
    this.turret.add(this.lift);

    this.shoulder = new THREE.Group();
    this.lift.add(this.shoulder);
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(this.upperLength, 0.2, 0.36), armMaterial);
    upperArm.position.x = this.upperLength / 2;
    upperArm.castShadow = true;
    this.shoulder.add(upperArm);
    const shoulderJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.28, 28), accentMaterial);
    shoulderJoint.rotation.x = Math.PI / 2;
    this.shoulder.add(shoulderJoint);

    this.slider = new THREE.Group();
    this.slider.position.x = this.upperLength;
    this.shoulder.add(this.slider);
    this.forearm = new THREE.Mesh(new THREE.BoxGeometry(1, 0.15, 0.26), dark);
    this.forearm.castShadow = true;
    this.slider.add(this.forearm);

    this.wrist = new THREE.Group();
    this.slider.add(this.wrist);
    const wristJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.22, 24), accentMaterial);
    wristJoint.rotation.x = Math.PI / 2;
    this.wrist.add(wristJoint);

    this.gripper = new THREE.Group();
    this.gripper.position.x = this.gripperOffset;
    this.wrist.add(this.gripper);
    for (const z of [-0.17, 0.17]) {
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.045, 0.07), armMaterial);
      fork.position.set(0.34, -0.02, z);
      fork.castShadow = true;
      this.gripper.add(fork);
    }
    const wristLight = createStatusDot(accent, 0.065);
    wristLight.position.set(0.02, 0.14, 0);
    this.gripper.add(wristLight);
    this.wristLight = wristLight;

    this.statusLight = createStatusDot(0x39e68c, 0.075);
    this.statusLight.position.set(0.45, 0.96, 0.15);
    this.group.add(this.statusLight);
    this.label = createLabelSprite({
      title: id,
      lines: ['READY'],
      border: '#4ddfff',
      worldHeight: 0.42,
      depthTest: false,
    });
    this.label.position.set(0, 1.75, 0);
    this.group.add(this.label);

    this.applyPose(this.currentPose);
  }

  setStatus(status) {
    this.status = status;
    const color = status === 'READY' ? 0x39e68c : status.includes('HOLD') ? 0xffbf3f : 0x4ddfff;
    this.statusLight.material.color.setHex(color);
    this.statusLight.material.emissive.setHex(color);
    updateLabelSprite(this.label, {
      title: this.id,
      lines: [status, this.heldWafer?.waferId || 'GRIPPER EMPTY'],
      border: `#${color.toString(16).padStart(6, '0')}`,
      accent: `#${color.toString(16).padStart(6, '0')}`,
    });
  }

  applyPose(pose) {
    this.currentPose = { ...pose };
    this.turret.rotation.y = pose.angle;
    this.lift.position.y = pose.lift;
    this.forearm.scale.x = Math.max(0.08, pose.extension);
    this.forearm.position.x = pose.extension / 2;
    this.wrist.position.x = pose.extension;
  }

  poseForWorld(worldPosition) {
    this.group.updateMatrixWorld(true);
    const local = this.group.worldToLocal(worldPosition.clone());
    const distance = Math.hypot(local.x, local.z);
    return {
      angle: Math.atan2(-local.z, local.x),
      extension: clamp(distance - this.upperLength - this.gripperOffset, 0.24, this.maxExtension),
      lift: clamp(local.y - this.baseHeight, 0.15, 2.7),
    };
  }

  _startSequence(steps, callback = null) {
    if (this.busy) return false;
    this.sequence = { steps, callback };
    this.sequenceIndex = 0;
    this.sequenceElapsed = 0;
    this.busy = true;
    this.setStatus(steps[0]?.label || 'MOVING');
    steps[0]?.onStart?.();
    return true;
  }

  _makeStep(label, targetPose, duration, onStart = null, onComplete = null) {
    return { label, targetPose, duration, onStart, onComplete, startPose: null };
  }

  transferWafer(wafer, sourceWorld, targetWorld, callback = null) {
    if (this.busy) return false;
    this.scene.attach(wafer.group);
    wafer.group.position.copy(sourceWorld);
    wafer.group.rotation.set(0, 0, 0);
    wafer.group.visible = true;
    const sourcePose = this.poseForWorld(sourceWorld);
    const targetPose = this.poseForWorld(targetWorld);
    const sourceRetract = { ...sourcePose, extension: 0.42 };
    const targetRetract = { ...targetPose, extension: 0.42 };
    const steps = [
      this._makeStep('ALIGN SOURCE', sourcePose, 1.05),
      this._makeStep('PICK WAFER', sourcePose, 0.32, null, () => {
        this.gripper.attach(wafer.group);
        wafer.group.position.set(0, -0.035, 0);
        wafer.group.rotation.set(0, 0, 0);
        this.heldWafer = wafer;
      }),
      this._makeStep('RETRACT', sourceRetract, 0.62),
      this._makeStep('ROTATE', targetRetract, 0.88),
      this._makeStep('PLACE APPROACH', targetPose, 0.76),
      this._makeStep('PLACE WAFER', targetPose, 0.3, null, () => {
        this.scene.attach(wafer.group);
        wafer.group.position.copy(targetWorld);
        wafer.group.rotation.set(0, 0, 0);
        this.heldWafer = null;
      }),
      this._makeStep('RETURN HOME', this.homePose, 0.92),
    ];
    return this._startSequence(steps, callback);
  }

  pickWafer(wafer, sourceWorld, callback = null) {
    if (this.busy || this.heldWafer) return false;
    this.scene.attach(wafer.group);
    wafer.group.position.copy(sourceWorld);
    wafer.group.rotation.set(0, 0, 0);
    wafer.group.visible = true;
    const sourcePose = this.poseForWorld(sourceWorld);
    const sourceRetract = { ...sourcePose, extension: 0.42 };
    return this._startSequence([
      this._makeStep('ALIGN SOURCE', sourcePose, 1.0),
      this._makeStep('PICK WAFER', sourcePose, 0.3, null, () => {
        this.gripper.attach(wafer.group);
        wafer.group.position.set(0, -0.035, 0);
        wafer.group.rotation.set(0, 0, 0);
        this.heldWafer = wafer;
      }),
      this._makeStep('HOLD WAFER', sourceRetract, 0.68),
    ], callback);
  }

  placeWafer(targetWorld, callback = null) {
    if (this.busy || !this.heldWafer) return false;
    const wafer = this.heldWafer;
    const targetPose = this.poseForWorld(targetWorld);
    const targetRetract = { ...targetPose, extension: 0.42 };
    return this._startSequence([
      this._makeStep('ROTATE', targetRetract, 0.82),
      this._makeStep('PLACE APPROACH', targetPose, 0.72),
      this._makeStep('PLACE WAFER', targetPose, 0.3, null, () => {
        this.scene.attach(wafer.group);
        wafer.group.position.copy(targetWorld);
        wafer.group.rotation.set(0, 0, 0);
        this.heldWafer = null;
      }),
      this._makeStep('RETURN HOME', this.homePose, 0.9),
    ], callback);
  }

  jogRotation(delta) {
    if (this.busy) return false;
    const pose = { ...this.currentPose, angle: this.currentPose.angle + delta };
    this.applyPose(pose);
    this.setStatus('MANUAL JOG');
    return true;
  }

  jogExtension(delta) {
    if (this.busy) return false;
    const pose = { ...this.currentPose, extension: clamp(this.currentPose.extension + delta, 0.24, this.maxExtension) };
    this.applyPose(pose);
    this.setStatus('MANUAL JOG');
    return true;
  }

  update(dt) {
    this.time += dt;
    if (this.sequence && this.busy) {
      const step = this.sequence.steps[this.sequenceIndex];
      if (!step.startPose) step.startPose = { ...this.currentPose };
      this.sequenceElapsed += dt;
      const raw = Math.min(1, this.sequenceElapsed / Math.max(0.01, step.duration));
      const t = smoothstep(raw);
      this.applyPose({
        angle: lerpAngle(step.startPose.angle, step.targetPose.angle, t),
        extension: lerp(step.startPose.extension, step.targetPose.extension, t),
        lift: lerp(step.startPose.lift, step.targetPose.lift, t),
      });
      if (raw >= 1) {
        step.onComplete?.();
        this.sequenceIndex += 1;
        this.sequenceElapsed = 0;
        if (this.sequenceIndex >= this.sequence.steps.length) {
          const callback = this.sequence.callback;
          this.sequence = null;
          this.busy = false;
          this.setStatus(this.heldWafer ? 'HOLDING WAFER' : 'READY');
          callback?.();
        } else {
          const next = this.sequence.steps[this.sequenceIndex];
          next.onStart?.();
          this.setStatus(next.label);
        }
      }
    }
    const pulse = 1 + Math.sin(this.time * (this.busy ? 9 : 3)) * (this.busy ? 0.12 : 0.04);
    this.statusLight.scale.setScalar(pulse);
    this.wristLight.material.emissiveIntensity = this.busy ? 2.1 : 0.7;
  }

  reset() {
    if (this.heldWafer) {
      this.scene.attach(this.heldWafer.group);
      this.heldWafer = null;
    }
    this.sequence = null;
    this.sequenceIndex = 0;
    this.sequenceElapsed = 0;
    this.busy = false;
    this.applyPose(this.homePose);
    this.setStatus('READY');
  }
}
