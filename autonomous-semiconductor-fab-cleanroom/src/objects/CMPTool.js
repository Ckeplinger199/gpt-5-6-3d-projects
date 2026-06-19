import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';

export class CMPTool extends BaseTool {
  constructor(position = new THREE.Vector3(12.4, 0, -6.3)) {
    super({
      id: 'cmp',
      displayName: 'CMP Polishing Tool',
      shortName: 'CMP C08',
      category: 'process',
      position,
      accent: 0x52e5a1,
      footprint: { width: 4.4, height: 3.5, depth: 4.2 },
      stopName: 'cmp',
    });
    this.processDuration = 7.5;
    this.waferLocalPosition = new THREE.Vector3(-0.25, 1.48, 1.35);

    const basin = this._cylinder(1.28, 1.35, 0.48, this.materials.steel, new THREE.Vector3(-0.2, 1.42, 1.2), null, this.group, 48);
    basin.castShadow = true;
    this.pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 0.12, 64),
      new THREE.MeshStandardMaterial({ color: 0x224d52, roughness: 0.74, metalness: 0.12 }),
    );
    this.pad.position.set(-0.2, 1.72, 1.2);
    this.group.add(this.pad);

    const grooveMaterial = new THREE.LineBasicMaterial({ color: 0x6bb5b4, transparent: true, opacity: 0.55 });
    const groovePoints = [];
    for (let ring = 1; ring <= 5; ring += 1) {
      const radius = ring * 0.18;
      for (let segment = 0; segment < 48; segment += 1) {
        const a = (segment / 48) * Math.PI * 2;
        const b = ((segment + 1) / 48) * Math.PI * 2;
        groovePoints.push(
          radius * Math.cos(a), 0.07, radius * Math.sin(a),
          radius * Math.cos(b), 0.07, radius * Math.sin(b),
        );
      }
    }
    const grooveGeometry = new THREE.BufferGeometry();
    grooveGeometry.setAttribute('position', new THREE.Float32BufferAttribute(groovePoints, 3));
    this.grooves = new THREE.LineSegments(grooveGeometry, grooveMaterial);
    this.pad.add(this.grooves);

    this.headArm = new THREE.Group();
    this.headArm.position.set(0.85, 3.0, 0.55);
    const column = this._cylinder(0.22, 0.28, 2.0, this.materials.steel, new THREE.Vector3(0, -0.5, 0), null, this.headArm, 28);
    column.castShadow = true;
    const boom = this._box(1.9, 0.22, 0.3, this.materials.dark, new THREE.Vector3(-0.75, 0.48, 0.2), this.headArm);
    boom.castShadow = true;
    this.carrierHead = this._cylinder(0.48, 0.58, 0.34, this.materials.dark, new THREE.Vector3(-1.55, 0.12, 0.22), null, this.headArm, 32);
    this.group.add(this.headArm);

    // Slurry tank and hose.
    this.slurryTank = this._cylinder(0.55, 0.62, 1.45, this.materials.body, new THREE.Vector3(1.48, 1.15, -1.38), null, this.group, 32);
    const slurryBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.055, 10, 36),
      new THREE.MeshStandardMaterial({ color: 0x4dd7b6, emissive: 0x259a82, emissiveIntensity: 0.3, metalness: 0.52, roughness: 0.28 }),
    );
    slurryBand.rotation.x = Math.PI / 2;
    slurryBand.position.set(1.48, 1.34, -1.38);
    this.group.add(slurryBand);

    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.48, 1.9, -1.38),
      new THREE.Vector3(1.2, 2.8, -0.7),
      new THREE.Vector3(0.1, 3.2, 0.5),
      new THREE.Vector3(-0.4, 2.45, 1.1),
    ]);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(hoseCurve, 28, 0.045, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x1c4e57, metalness: 0.2, roughness: 0.5 }),
    );
    this.group.add(hose);

    this.slurryDrops = [];
    for (let i = 0; i < 14; i += 1) {
      const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0x59e5ce, transparent: true, opacity: 0.78 }),
      );
      drop.visible = false;
      this.group.add(drop);
      this.slurryDrops.push(drop);
    }
    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  startProcess(recipe = 'CMP-OXIDE-65S', duration = 7.5) {
    return super.startProcess(recipe, duration);
  }

  update(dt) {
    super.update(dt);
    if (this.busy) {
      this.pad.rotation.y += dt * 5.4;
      this.carrierHead.rotation.y -= dt * 7.2;
      this.headArm.rotation.y = Math.sin(this.time * 0.85) * 0.32;
      this.slurryDrops.forEach((drop, index) => {
        drop.visible = true;
        const phase = (this.time * 0.85 + index / this.slurryDrops.length) % 1;
        drop.position.set(
          -0.4 + Math.sin(index * 2.4) * 0.08,
          2.4 - phase * 0.78,
          1.1 + Math.cos(index * 1.8) * 0.08,
        );
        drop.material.opacity = 0.9 - phase * 0.7;
      });
    } else {
      this.headArm.rotation.y += (0 - this.headArm.rotation.y) * (1 - Math.exp(-dt * 3));
      this.slurryDrops.forEach((drop) => { drop.visible = false; });
    }
  }

  reset() {
    super.reset();
    this.pad.rotation.set(0, 0, 0);
    this.headArm.rotation.set(0, 0, 0);
    this.slurryDrops.forEach((drop) => { drop.visible = false; });
  }
}
