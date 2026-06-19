import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';
import { ScannerBeam } from '../effects/ScannerBeam.js';

export class LithographyTool extends BaseTool {
  constructor(position = new THREE.Vector3(-11, 0, -6.3)) {
    super({
      id: 'lithography',
      displayName: 'Lithography Scanner',
      shortName: 'LITHO L07',
      category: 'process',
      position,
      accent: 0xffcf42,
      footprint: { width: 5.4, height: 4.0, depth: 4.6 },
      stopName: 'lithography',
    });
    this.processDuration = 10;
    this.waferLocalPosition = new THREE.Vector3(-0.45, 1.48, 1.15);

    const yellowGlass = new THREE.MeshPhysicalMaterial({
      color: 0xffd65a,
      transparent: true,
      opacity: 0.22,
      transmission: 0.2,
      roughness: 0.06,
      depthWrite: false,
    });
    const enclosure = new THREE.Mesh(new THREE.BoxGeometry(4.25, 2.55, 1.6), yellowGlass);
    enclosure.position.set(-0.25, 2.25, 1.38);
    enclosure.castShadow = true;
    this.group.add(enclosure);

    const frameMaterial = this.materials.steel;
    for (const x of [-2.25, 1.75]) {
      const post = this._box(0.1, 2.7, 0.1, frameMaterial, new THREE.Vector3(x, 2.2, 2.16), this.group);
      post.castShadow = true;
    }
    this._box(4.1, 0.1, 0.1, frameMaterial, new THREE.Vector3(-0.25, 3.52, 2.16), this.group);

    this.stageAssembly = new THREE.Group();
    this.stageAssembly.position.copy(this.waferLocalPosition);
    const stageBase = this._box(1.75, 0.16, 1.35, this.materials.dark, new THREE.Vector3(0, -0.18, 0), this.stageAssembly);
    stageBase.castShadow = true;
    this.stage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 0.13, 48),
      new THREE.MeshStandardMaterial({ color: 0x27373f, metalness: 0.82, roughness: 0.2 }),
    );
    this.stageAssembly.add(this.stage);
    this.group.add(this.stageAssembly);

    this.reticleStage = new THREE.Group();
    this.reticleStage.position.set(-0.45, 3.02, 1.18);
    this.reticleStage.add(this._box(1.45, 0.14, 0.92, this.materials.dark, new THREE.Vector3(0, 0, 0), new THREE.Group()));
    const reticle = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.66),
      new THREE.MeshStandardMaterial({ color: 0x6f3d96, emissive: 0x4a1f79, emissiveIntensity: 0.8, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
    );
    reticle.rotation.x = -Math.PI / 2;
    this.reticleStage.add(reticle);
    // Add generated frame explicitly because helper parent above is detached.
    const reticleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.92), this.materials.dark);
    reticleFrame.position.y = -0.08;
    this.reticleStage.add(reticleFrame);
    this.group.add(this.reticleStage);

    const lensColumn = this._cylinder(0.48, 0.62, 1.4, this.materials.steel, new THREE.Vector3(-0.45, 2.32, 1.15), null, this.group, 32);
    lensColumn.castShadow = true;
    const lens = this._cylinder(0.36, 0.36, 0.12, this.materials.accent, new THREE.Vector3(-0.45, 1.64, 1.15), null, this.group, 32);
    lens.material.emissiveIntensity = 0.35;

    this.scannerBeam = new ScannerBeam({ color: 0xffd248, width: 1.5, height: 1.25, vertical: true });
    this.scannerBeam.group.position.set(-0.45, 2.05, 1.15);
    this.group.add(this.scannerBeam.group);

    this.exposureLight = new THREE.PointLight(0xffd13e, 0, 6, 2);
    this.exposureLight.position.set(-0.45, 1.82, 1.15);
    this.group.add(this.exposureLight);

    // Alignment cameras and marks.
    for (const x of [-1.05, 0.15]) {
      const camera = this._cylinder(0.13, 0.18, 0.42, this.materials.dark, new THREE.Vector3(x, 2.6, 2.15), new THREE.Euler(Math.PI / 2, 0, 0), this.group, 20);
      camera.castShadow = true;
      const lensDot = new THREE.Mesh(
        new THREE.CircleGeometry(0.09, 20),
        new THREE.MeshBasicMaterial({ color: 0x64dfff }),
      );
      lensDot.position.set(x, 2.6, 2.38);
      this.group.add(lensDot);
    }

    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  startProcess(recipe = 'DUV-193-N7', duration = 10) {
    const started = super.startProcess(recipe, duration);
    if (started) {
      this.scannerBeam.setActive(true);
      this.exposureLight.intensity = 5;
    }
    return started;
  }

  update(dt) {
    super.update(dt);
    if (this.busy) {
      const scan = Math.sin(this.progress * Math.PI * 10) * 0.72;
      this.stageAssembly.position.x = this.waferLocalPosition.x + scan * 0.14;
      this.stageAssembly.position.z = this.waferLocalPosition.z + Math.cos(this.progress * Math.PI * 6) * 0.08;
      this.scannerBeam.group.position.x = this.waferLocalPosition.x + (this.progress * 2 - 1) * 0.72;
      this.scannerBeam.update(dt, this.progress);
      this.exposureLight.intensity = 4.4 + Math.sin(this.time * 32) * 0.8;
      this.reticleStage.position.x = -0.45 + Math.sin(this.time * 2.4) * 0.12;
    } else {
      this.stageAssembly.position.lerp(this.waferLocalPosition, 1 - Math.exp(-dt * 5));
      this.scannerBeam.setActive(false);
      this.exposureLight.intensity = 0;
    }
  }

  reset() {
    super.reset();
    this.stageAssembly.position.copy(this.waferLocalPosition);
    this.reticleStage.position.set(-0.45, 3.02, 1.18);
    this.scannerBeam.setActive(false);
    this.exposureLight.intensity = 0;
  }
}
