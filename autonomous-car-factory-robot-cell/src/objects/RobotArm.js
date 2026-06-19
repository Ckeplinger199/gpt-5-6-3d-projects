import * as THREE from 'three';
import { clamp, degToRad, easeInOutCubic, lerpAngle, radToDeg } from '../utils/math.js';

const JOINT_NAMES = ['Base', 'Shoulder', 'Elbow', 'Wrist pitch', 'Wrist yaw', 'Wrist roll'];

function shadowify(object) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return object;
}

function labelTexture(text, foreground = '#101619', background = '#f0b41b') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = foreground;
  ctx.font = '700 42px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 50);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createLink(length, radius, materials, code) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.78, radius, length, 18, 1),
    materials.orange,
  );
  body.position.y = length / 2;
  group.add(body);

  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 1.48, length * 0.72, radius * 1.16),
    materials.orangeDark,
  );
  spine.position.set(0, length * 0.51, -radius * 0.18);
  spine.rotation.z = 0.025;
  group.add(spine);

  const nearCap = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.87, 18, 12), materials.orange);
  nearCap.scale.y = 0.72;
  nearCap.position.y = radius * 0.08;
  const farCap = nearCap.clone();
  farCap.position.y = length - radius * 0.08;
  group.add(nearCap, farCap);

  const ribGeometry = new THREE.BoxGeometry(radius * 1.72, 0.055, radius * 1.35);
  for (let i = 1; i <= 3; i += 1) {
    const rib = new THREE.Mesh(ribGeometry, materials.graphite);
    rib.position.y = length * (0.18 + i * 0.18);
    group.add(rib);
  }

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 1.05, radius * 0.38),
    new THREE.MeshBasicMaterial({ map: labelTexture(code), transparent: true }),
  );
  label.position.set(radius * 0.79, length * 0.48, 0);
  label.rotation.y = Math.PI / 2;
  group.add(label);

  return group;
}

function createJointHousing(radius, width, materials, code) {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 24),
    materials.graphite,
  );
  core.rotation.z = Math.PI / 2;
  group.add(core);

  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.79, radius * 0.79, 0.055, 24),
      materials.metal,
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * (width / 2 + 0.032);
    group.add(cap);

    for (let i = 0; i < 8; i += 1) {
      const angle = i / 8 * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 8), materials.bolt);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(
        side * (width / 2 + 0.071),
        Math.sin(angle) * radius * 0.61,
        Math.cos(angle) * radius * 0.61,
      );
      group.add(bolt);
    }
  }

  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 0.68, radius * 0.27),
    new THREE.MeshBasicMaterial({ map: labelTexture(code, '#e9f0f2', '#222a2e') }),
  );
  badge.position.set(width / 2 + 0.092, 0, 0);
  badge.rotation.y = Math.PI / 2;
  group.add(badge);
  return group;
}

function createCable(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 8, false), material);
}

export class RobotArm {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'SixAxisRobot';
    this.group.position.set(0, 0, 4.65);

    this.lengths = { upper: 2.45, forearm: 2.2, tool: 1.22 };
    this.shoulderHeight = 1.5;
    this.homePose = [
      Math.PI,
      degToRad(18),
      degToRad(52),
      degToRad(-70),
      0,
      0,
    ];
    this.jointLimits = [
      [-Math.PI, Math.PI],
      [degToRad(-105), degToRad(130)],
      [degToRad(-145), degToRad(145)],
      [degToRad(-185), degToRad(185)],
      [degToRad(-120), degToRad(120)],
      [-Math.PI, Math.PI],
    ];

    this.currentPose = [...this.homePose];
    this.startPose = [...this.homePose];
    this.targetPose = [...this.homePose];
    this.motionElapsed = 0;
    this.motionDuration = 0;
    this.moving = false;
    this.motionTargetWorld = null;
    this.toolMode = 'weld';
    this.toolActive = false;
    this.gripperClosed = false;

    const materials = {
      orange: new THREE.MeshStandardMaterial({ color: 0xe5a21a, metalness: 0.42, roughness: 0.34 }),
      orangeDark: new THREE.MeshStandardMaterial({ color: 0xb96d08, metalness: 0.46, roughness: 0.37 }),
      graphite: new THREE.MeshStandardMaterial({ color: 0x252b2f, metalness: 0.68, roughness: 0.34 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x87949a, metalness: 0.9, roughness: 0.23 }),
      bolt: new THREE.MeshStandardMaterial({ color: 0xb9c1c4, metalness: 1, roughness: 0.2 }),
      cable: new THREE.MeshStandardMaterial({ color: 0x0a0d0f, roughness: 0.72, metalness: 0.12 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x101416, roughness: 0.86 }),
    };
    this.materials = materials;

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 0.38, 28), materials.graphite);
    pedestal.position.y = 0.19;
    this.group.add(pedestal);

    const anchorPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.13, 1.13, 0.12, 12), materials.metal);
    anchorPlate.position.y = 0.06;
    this.group.add(anchorPlate);
    for (let i = 0; i < 12; i += 1) {
      const angle = i / 12 * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 8), materials.bolt);
      bolt.position.set(Math.cos(angle) * 0.91, 0.15, Math.sin(angle) * 0.91);
      this.group.add(bolt);
    }

    this.baseYaw = new THREE.Group();
    this.baseYaw.name = 'Axis1BaseYaw';
    this.baseYaw.position.y = 0.42;
    this.group.add(this.baseYaw);

    const baseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.78, 28), materials.orange);
    baseBody.position.y = 0.39;
    this.baseYaw.add(baseBody);
    const baseBand = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.16, 28), materials.graphite);
    baseBand.position.y = 0.18;
    this.baseYaw.add(baseBand);

    const shoulderTower = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.82, 1.04), materials.orangeDark);
    shoulderTower.position.y = 0.83;
    shoulderTower.rotation.y = 0.04;
    this.baseYaw.add(shoulderTower);

    this.shoulderJoint = new THREE.Group();
    this.shoulderJoint.name = 'Axis2Shoulder';
    this.shoulderJoint.position.y = this.shoulderHeight - this.baseYaw.position.y;
    this.baseYaw.add(this.shoulderJoint);
    this.shoulderJoint.add(createJointHousing(0.58, 1.18, materials, 'A2'));

    this.upperArm = createLink(this.lengths.upper, 0.43, materials, 'UPPER');
    this.shoulderJoint.add(this.upperArm);

    this.elbowJoint = new THREE.Group();
    this.elbowJoint.name = 'Axis3Elbow';
    this.elbowJoint.position.y = this.lengths.upper;
    this.shoulderJoint.add(this.elbowJoint);
    this.elbowJoint.add(createJointHousing(0.48, 0.98, materials, 'A3'));

    this.forearm = createLink(this.lengths.forearm, 0.34, materials, 'FORE');
    this.elbowJoint.add(this.forearm);

    this.wristPitch = new THREE.Group();
    this.wristPitch.name = 'Axis4WristPitch';
    this.wristPitch.position.y = this.lengths.forearm;
    this.elbowJoint.add(this.wristPitch);
    this.wristPitch.add(createJointHousing(0.36, 0.72, materials, 'A4'));

    this.wristYaw = new THREE.Group();
    this.wristYaw.name = 'Axis5WristYaw';
    this.wristPitch.add(this.wristYaw);
    const yawHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.34, 0.42, 20), materials.graphite);
    yawHousing.position.y = 0.19;
    this.wristYaw.add(yawHousing);

    this.wristRoll = new THREE.Group();
    this.wristRoll.name = 'Axis6WristRoll';
    this.wristRoll.position.y = 0.38;
    this.wristYaw.add(this.wristRoll);
    const rollHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.28, 20), materials.metal);
    rollHousing.position.y = 0.14;
    this.wristRoll.add(rollHousing);

    this.toolRoot = new THREE.Group();
    this.toolRoot.name = 'EndEffector';
    this.wristRoll.add(this.toolRoot);

    const quickChanger = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 18), materials.graphite);
    quickChanger.position.y = 0.28;
    this.toolRoot.add(quickChanger);

    this.weldTool = new THREE.Group();
    const weldBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.31), materials.metal);
    weldBody.position.set(0, 0.47, 0);
    const weldNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.32, 12), materials.graphite);
    weldNeck.position.y = 0.64;
    const electrode = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.18, 10), materials.bolt);
    electrode.position.y = 0.83;
    this.weldTool.add(weldBody, weldNeck, electrode);
    this.toolRoot.add(this.weldTool);

    this.scanTool = new THREE.Group();
    const scanBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.36), materials.graphite);
    scanBody.position.y = 0.51;
    const lensMaterial = new THREE.MeshStandardMaterial({
      color: 0x4dd5ff,
      emissive: 0x149dcb,
      emissiveIntensity: 2.6,
      metalness: 0.18,
      roughness: 0.2,
    });
    const scanLens = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.055, 0.18), lensMaterial);
    scanLens.position.y = 0.75;
    this.scanTool.add(scanBody, scanLens);
    this.toolRoot.add(this.scanTool);

    this.gripperTool = new THREE.Group();
    const gripperBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.4), materials.graphite);
    gripperBody.position.y = 0.49;
    this.gripperTool.add(gripperBody);
    this.gripperFingers = [];
    for (const side of [-1, 1]) {
      const finger = new THREE.Group();
      finger.position.set(side * 0.19, 0.7, 0);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.12), materials.metal);
      rail.position.y = 0.08;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.2), materials.rubber);
      pad.position.y = 0.23;
      finger.add(rail, pad);
      this.gripperTool.add(finger);
      this.gripperFingers.push(finger);
    }
    this.toolRoot.add(this.gripperTool);

    this.toolTip = new THREE.Group();
    this.toolTip.name = 'ToolCenterPoint';
    this.toolTip.position.y = this.lengths.tool - this.wristRoll.position.y;
    this.toolRoot.add(this.toolTip);

    this.toolLedMaterial = new THREE.MeshStandardMaterial({
      color: 0x62df87,
      emissive: 0x15933e,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const toolLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), this.toolLedMaterial);
    toolLed.position.set(0.22, 0.47, 0.16);
    this.toolRoot.add(toolLed);

    const upperCable = createCable([
      new THREE.Vector3(-0.43, 0.05, -0.1),
      new THREE.Vector3(-0.62, 0.64, -0.16),
      new THREE.Vector3(-0.55, 1.45, -0.16),
      new THREE.Vector3(-0.44, 2.27, -0.08),
    ], 0.055, materials.cable);
    this.shoulderJoint.add(upperCable);

    const foreCable = createCable([
      new THREE.Vector3(-0.38, 0.02, -0.08),
      new THREE.Vector3(-0.5, 0.65, -0.12),
      new THREE.Vector3(-0.43, 1.42, -0.11),
      new THREE.Vector3(-0.31, 2.02, -0.04),
    ], 0.047, materials.cable);
    this.elbowJoint.add(foreCable);

    for (let i = 0; i < 7; i += 1) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22 + i * 0.012, 0.018, 7, 18, Math.PI * 1.45), materials.cable);
      loop.position.set(-0.02, 0.43 + i * 0.032, -0.23);
      loop.rotation.x = Math.PI / 2;
      loop.rotation.z = -0.7;
      this.wristPitch.add(loop);
    }

    this.statusLedMaterial = new THREE.MeshStandardMaterial({
      color: 0x31d477,
      emissive: 0x1a9a52,
      emissiveIntensity: 2.4,
      roughness: 0.2,
    });
    const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.08, 0.04), this.statusLedMaterial);
    statusLed.position.set(0.42, 0.84, -0.53);
    this.baseYaw.add(statusLed);

    shadowify(this.group);
    this.setToolMode('weld');
    this.applyPose(this.currentPose);
  }

  setTargetPose(pose, duration = 1) {
    this.startPose = [...this.currentPose];
    this.targetPose = pose.map((value, index) => clamp(value, ...this.jointLimits[index]));
    this.motionElapsed = 0;
    this.motionDuration = Math.max(0.05, duration);
    this.moving = true;
  }

  setPoseImmediate(pose) {
    this.currentPose = pose.map((value, index) => clamp(value, ...this.jointLimits[index]));
    this.startPose = [...this.currentPose];
    this.targetPose = [...this.currentPose];
    this.motionElapsed = 0;
    this.moving = false;
    this.motionTargetWorld = null;
    this.applyPose(this.currentPose);
  }

  goHome(duration = 1.4) {
    this.motionTargetWorld = null;
    this.setTargetPose(this.homePose, duration);
  }

  cancelMotion() {
    this.moving = false;
    this.targetPose = [...this.currentPose];
    this.motionTargetWorld = null;
  }

  update(dt) {
    if (this.moving) {
      this.motionElapsed += dt;
      const t = clamp(this.motionElapsed / this.motionDuration, 0, 1);
      const eased = easeInOutCubic(t);
      this.currentPose = this.startPose.map((start, index) => lerpAngle(start, this.targetPose[index], eased));
      this.applyPose(this.currentPose);
      if (t >= 1) {
        this.currentPose = [...this.targetPose];
        this.applyPose(this.currentPose);
        this.moving = false;
      }
    }

    const fingerX = this.gripperClosed ? 0.085 : 0.19;
    this.gripperFingers[0].position.x += (-fingerX - this.gripperFingers[0].position.x) * Math.min(1, dt * 12);
    this.gripperFingers[1].position.x += (fingerX - this.gripperFingers[1].position.x) * Math.min(1, dt * 12);
    this.toolLedMaterial.emissiveIntensity = this.toolActive ? 5.2 : 2.0;
  }

  applyPose(pose) {
    this.baseYaw.rotation.y = pose[0];
    this.shoulderJoint.rotation.x = pose[1];
    this.elbowJoint.rotation.x = pose[2];
    this.wristPitch.rotation.x = pose[3];
    this.wristYaw.rotation.y = pose[4];
    this.wristRoll.rotation.z = pose[5];
    this.group.updateMatrixWorld(true);
  }

  solveIK(worldTarget, { toolAngle = Math.PI / 2, wristYaw = 0, wristRoll = 0 } = {}) {
    const shoulderWorld = new THREE.Vector3(0, this.shoulderHeight, 0);
    this.group.localToWorld(shoulderWorld);
    const dx = worldTarget.x - shoulderWorld.x;
    const dz = worldTarget.z - shoulderWorld.z;
    const vertical = worldTarget.y - shoulderWorld.y;
    const radial = Math.hypot(dx, dz);
    const base = Math.atan2(dx, dz);

    const wristRadial = radial - this.lengths.tool * Math.sin(toolAngle);
    const wristVertical = vertical - this.lengths.tool * Math.cos(toolAngle);
    const upper = this.lengths.upper;
    const forearm = this.lengths.forearm;
    const cosine = clamp(
      (wristRadial * wristRadial + wristVertical * wristVertical - upper * upper - forearm * forearm)
        / (2 * upper * forearm),
      -0.9999,
      0.9999,
    );
    const elbow = Math.acos(cosine);
    const shoulder = Math.atan2(wristRadial, wristVertical)
      - Math.atan2(forearm * Math.sin(elbow), upper + forearm * Math.cos(elbow));
    const wristPitch = toolAngle - shoulder - elbow;

    return [base, shoulder, elbow, wristPitch, wristYaw, wristRoll]
      .map((value, index) => clamp(value, ...this.jointLimits[index]));
  }

  moveToolTo(worldTarget, duration = 1, options = {}) {
    this.motionTargetWorld = worldTarget.clone();
    const pose = this.solveIK(worldTarget, options);
    this.setTargetPose(pose, duration);
    return pose;
  }

  isAtTarget(tolerance = 0.055) {
    if (this.motionTargetWorld) {
      return this.getToolWorldPosition().distanceTo(this.motionTargetWorld) <= tolerance && !this.moving;
    }
    return !this.moving;
  }

  getToolWorldPosition(target = new THREE.Vector3()) {
    this.toolTip.getWorldPosition(target);
    return target;
  }

  getJointAnglesDegrees() {
    return this.currentPose.map(radToDeg);
  }

  setManualJoint(index, radians) {
    if (index < 0 || index >= this.currentPose.length) return;
    this.cancelMotion();
    this.currentPose[index] = clamp(radians, ...this.jointLimits[index]);
    this.targetPose[index] = this.currentPose[index];
    this.applyPose(this.currentPose);
  }

  setToolMode(mode) {
    this.toolMode = mode;
    this.weldTool.visible = mode === 'weld';
    this.scanTool.visible = mode === 'scan';
    this.gripperTool.visible = mode === 'gripper';
    const colors = {
      weld: [0xffa51e, 0xc75a00],
      scan: [0x4dd5ff, 0x148fbc],
      gripper: [0x66e098, 0x168a49],
    };
    const [color, emissive] = colors[mode] ?? colors.weld;
    this.toolLedMaterial.color.setHex(color);
    this.toolLedMaterial.emissive.setHex(emissive);
  }

  setToolActive(active) {
    this.toolActive = active;
  }

  setGripperClosed(closed) {
    this.gripperClosed = closed;
  }

  setStatus(status) {
    const table = {
      ready: [0x35d77e, 0x16954f],
      active: [0xf0b42c, 0xb86b09],
      scan: [0x4bcfff, 0x0f79a8],
      fault: [0xff4e4e, 0xb70f18],
      manual: [0xb4c1ca, 0x45545e],
    };
    const [color, emissive] = table[status] ?? table.ready;
    this.statusLedMaterial.color.setHex(color);
    this.statusLedMaterial.emissive.setHex(emissive);
  }

  getJointMetadata() {
    return JOINT_NAMES.map((name, index) => ({
      name,
      value: radToDeg(this.currentPose[index]),
      min: radToDeg(this.jointLimits[index][0]),
      max: radToDeg(this.jointLimits[index][1]),
    }));
  }

  reset() {
    this.setPoseImmediate(this.homePose);
    this.setToolMode('weld');
    this.setToolActive(false);
    this.setGripperClosed(false);
    this.setStatus('ready');
  }
}
