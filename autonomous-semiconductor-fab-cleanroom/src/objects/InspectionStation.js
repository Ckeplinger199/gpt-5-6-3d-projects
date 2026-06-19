import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';
import { ScannerBeam } from '../effects/ScannerBeam.js';
import { DefectMap } from '../effects/DefectMap.js';
import { seededRandom } from '../utils/math.js';

export class InspectionStation extends BaseTool {
  constructor(position = new THREE.Vector3(9.0, 0, 6.5)) {
    super({
      id: 'inspection',
      displayName: 'Automated Optical Inspection',
      shortName: 'AOI I09',
      category: 'inspection',
      position,
      rotationY: Math.PI,
      accent: 0x648dff,
      footprint: { width: 4.8, height: 3.5, depth: 4.0 },
      stopName: 'inspection',
    });
    this.processDuration = 5.5;
    this.result = '—';
    this.lastDefects = [];
    this.forceResult = null;
    this.waferLocalPosition = new THREE.Vector3(0, 1.28, 1.08);

    this.stageAssembly = new THREE.Group();
    this.stageAssembly.position.copy(this.waferLocalPosition);
    this._box(1.85, 0.15, 1.5, this.materials.dark, new THREE.Vector3(0, -0.17, 0), this.stageAssembly);
    this.stage = this._cylinder(0.79, 0.79, 0.12, this.materials.steel, new THREE.Vector3(0, 0, 0), null, this.stageAssembly, 48);
    this.group.add(this.stageAssembly);

    this.bridge = new THREE.Group();
    this.bridge.position.set(0, 2.72, 1.05);
    this._box(3.2, 0.35, 0.62, this.materials.dark, new THREE.Vector3(0, 0, 0), this.bridge);
    for (const x of [-1.38, 1.38]) {
      this._box(0.3, 2.4, 0.5, this.materials.steel, new THREE.Vector3(x, -1.0, 0), this.bridge);
    }
    this.cameras = [];
    for (let index = 0; index < 5; index += 1) {
      const camera = this._cylinder(0.12, 0.18, 0.46, this.materials.black, new THREE.Vector3(-1.05 + index * 0.52, -0.38, 0), null, this.bridge, 20);
      const lens = this._cylinder(0.1, 0.1, 0.06, this.materials.accent, new THREE.Vector3(-1.05 + index * 0.52, -0.64, 0), null, this.bridge, 20);
      this.cameras.push({ camera, lens });
    }
    this.group.add(this.bridge);

    this.scanBeam = new ScannerBeam({ color: 0x4f83ff, width: 1.6, depth: 0.04, height: 0.04, vertical: false });
    this.scanBeam.group.position.set(0, 1.42, 1.08);
    this.group.add(this.scanBeam.group);

    this.secondaryBeam = new ScannerBeam({ color: 0x56dfff, width: 0.04, height: 1.6, vertical: true });
    this.secondaryBeam.group.rotation.x = Math.PI / 2;
    this.secondaryBeam.group.position.set(0, 1.43, 1.08);
    this.group.add(this.secondaryBeam.group);

    this.defectMap = new DefectMap({ radius: 0.56, color: 0x648dff });
    this.defectMap.group.position.set(1.62, 2.45, 2.08);
    this.defectMap.group.rotation.y = Math.PI;
    this.group.add(this.defectMap.group);

    this.passLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.16, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x2c4940, emissive: 0x1b6d4d, emissiveIntensity: 0.15 }),
    );
    this.passLight.position.set(-0.52, 3.2, 2.08);
    this.group.add(this.passLight);
    this.failLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.16, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x4d2b32, emissive: 0x7d2030, emissiveIntensity: 0.15 }),
    );
    this.failLight.position.set(0.52, 3.2, 2.08);
    this.group.add(this.failLight);
    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  setForcedResult(result = null) {
    this.forceResult = result;
  }

  startInspection(wafer, risk = 0.08, scenario = 'Normal production') {
    this.setWafer(wafer);
    const seed = [...wafer.waferId].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 17) >>> 0;
    const random = seededRandom(seed + Math.round(risk * 1000));
    let defectCount = Math.floor(random() * 3);
    if (risk > 0.35 || scenario === 'Contamination alert') defectCount += 3 + Math.floor(random() * 5);
    if (scenario === 'Yield-loss investigation') defectCount += 2 + Math.floor(random() * 4);
    const defects = Array.from({ length: defectCount }, (_, index) => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.52;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        severity: random(),
        critical: index < Math.max(0, defectCount - 4) && random() > 0.62,
      };
    });

    const criticalCount = defects.filter((defect) => defect.critical).length;
    let result = defectCount <= 2 && criticalCount === 0 ? 'PASS' : defectCount <= 5 && criticalCount <= 1 ? 'REWORK' : 'HOLD';
    if (this.forceResult) result = this.forceResult;
    this.result = result;
    this.lastDefects = defects;
    wafer.setDefects(defects);
    this.defectMap.setDefects(defects);
    return super.startProcess('AOI-DIE-SCAN', this.processDuration);
  }

  update(dt) {
    super.update(dt);
    this.scanBeam.setActive(this.busy);
    this.secondaryBeam.setActive(this.busy);
    if (this.busy) {
      this.scanBeam.group.position.z = this.waferLocalPosition.z + (this.progress * 2 - 1) * 0.72;
      this.secondaryBeam.group.position.x = (Math.sin(this.progress * Math.PI * 5)) * 0.62;
      this.scanBeam.update(dt, this.progress);
      this.secondaryBeam.update(dt, this.progress);
      this.bridge.position.x = Math.sin(this.time * 1.1) * 0.12;
    } else {
      this.bridge.position.x += (0 - this.bridge.position.x) * (1 - Math.exp(-dt * 4));
    }
    this.cameras.forEach(({ lens }, index) => {
      lens.material.emissiveIntensity = this.busy ? 0.6 + Math.sin(this.time * 14 + index) * 0.35 : 0.2;
    });
    const complete = !this.busy && this.progress >= 1;
    this.passLight.material.emissiveIntensity = complete && this.result === 'PASS' ? 2.6 : 0.15;
    this.failLight.material.emissiveIntensity = complete && this.result !== 'PASS' ? 2.6 : 0.15;
    this.defectMap.update(dt);
  }

  reset() {
    super.reset();
    this.result = '—';
    this.lastDefects = [];
    this.forceResult = null;
    this.scanBeam.setActive(false);
    this.secondaryBeam.setActive(false);
    this.defectMap.setDefects([]);
    this.passLight.material.emissiveIntensity = 0.15;
    this.failLight.material.emissiveIntensity = 0.15;
  }
}
