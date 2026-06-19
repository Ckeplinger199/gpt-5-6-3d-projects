import * as THREE from 'three';
import { box, beamBetween, material, makeTextSprite } from '../utils/geometry.js';
import { jointId } from '../utils/ids.js';
import { CasingJoint } from './CasingJoint.js';

export class PipeRack {
  constructor({ jointCount = 18 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Pipe rack and casing queue';
    this.joints = [];
    this.queue = [];
    this.originalPoses = new Map();

    this.#buildFrames();

    for (let index = 0; index < jointCount; index += 1) {
      const row = index % 3;
      const column = Math.floor(index / 3);
      const side = column % 2 === 0 ? 1 : -1;
      const lane = Math.floor(column / 2);
      const joint = new CasingJoint({
        id: jointId(index),
        index,
        centralizer: index % 4 === 2,
      });
      const position = new THREE.Vector3(
        36.5 + lane * 0.18,
        1.55 + row * 0.78,
        side * (7.2 + lane * 1.2),
      );
      joint.setPose(position, Math.PI / 2);
      this.group.add(joint.group);
      this.joints.push(joint);
      this.queue.push(joint);
      this.originalPoses.set(joint.id, {
        position: position.clone(),
        rotationZ: Math.PI / 2,
      });
    }

    const sign = makeTextSprite('CASING RACK · 42 FT JOINTS', {
      scale: [5.3, 0.9, 1],
      border: '#f4b820',
    });
    sign.position.set(36, 4.3, -13.5);
    this.group.add(sign);
  }

  #buildFrames() {
    const frameMaterial = material('darkSteel');
    for (const z of [-11.8, -5.8, 5.8, 11.8]) {
      for (const x of [31, 36, 42]) {
        const post = box([0.25, 2.4, 0.25], frameMaterial);
        post.position.set(x, 1.2, z);
        this.group.add(post);
      }
      this.group.add(beamBetween([30.5, 0.75, z], [43.5, 0.75, z], 0.22, frameMaterial));
      this.group.add(beamBetween([30.5, 1.52, z], [43.5, 1.52, z], 0.18, frameMaterial));
      this.group.add(beamBetween([30.5, 2.29, z], [43.5, 2.29, z], 0.16, frameMaterial));
    }

    for (const z of [-13.5, 13.5]) {
      const curb = box([16, 0.28, 0.35], material('yellow'));
      curb.position.set(36.5, 0.16, z);
      this.group.add(curb);
    }
  }

  peek() {
    return this.queue[0] || null;
  }

  dequeue() {
    const joint = this.queue.shift() || null;
    if (joint) joint.connectionStatus = 'SELECTED';
    return joint;
  }

  remaining() {
    return this.queue.length;
  }

  reset() {
    this.queue = [...this.joints];
    for (const joint of this.joints) {
      const pose = this.originalPoses.get(joint.id);
      joint.group.visible = true;
      joint.connectionStatus = 'QUEUED';
      joint.setSuspended(false);
      joint.setPose(pose.position, pose.rotationZ);
      joint.resetRotation();
    }
  }
}
