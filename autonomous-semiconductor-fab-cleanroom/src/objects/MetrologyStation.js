import * as THREE from 'three';
import { BaseTool } from './BaseTool.js';
import { ScannerBeam } from '../effects/ScannerBeam.js';
import { DefectMap } from '../effects/DefectMap.js';
import { seededRandom } from '../utils/math.js';

export class MetrologyStation extends BaseTool {
  constructor(position = new THREE.Vector3(1.0, 0, 6.5)) {
    super({
      id: 'metrology',
      displayName: 'Critical Dimension Metrology',
      shortName: 'MET M03',
      category: 'metrology',
      position,
      rotationY: Math.PI,
      accent: 0x4edcff,
      footprint: { width: 4.7, height: 3.5, depth: 4.0 },
      stopName: 'metrology',
    });
    this.processDuration = 6;
    this.resultText = '—';
    this.measurement = null;
    this.waferLocalPosition = new THREE.Vector3(0, 1.32, 1.05);

    this.stageAssembly = new THREE.Group();
    this.stageAssembly.position.copy(this.waferLocalPosition);
    this._box(1.75, 0.14, 1.48, this.materials.dark, new THREE.Vector3(0, -0.18, 0), this.stageAssembly);
    this.stage = this._cylinder(0.77, 0.77, 0.12, this.materials.steel, new THREE.Vector3(0, 0, 0), null, this.stageAssembly, 48);
    this.group.add(this.stageAssembly);

    this.column = new THREE.Group();
    this.column.position.set(-1.2, 2.8, 0.55);
    this._box(0.55, 3.4, 0.65, this.materials.steel, new THREE.Vector3(0, -0.65, 0), this.column);
    this._box(2.15, 0.42, 0.62, this.materials.dark, new THREE.Vector3(0.83, 0.75, 0), this.column);
    this.microscope = this._cylinder(0.24, 0.38, 1.25, this.materials.dark, new THREE.Vector3(1.62, 0.04, 0), null, this.column, 28);
    this.lens = this._cylinder(0.29, 0.29, 0.14, this.materials.accent, new THREE.Vector3(1.62, -0.62, 0), null, this.column, 28);
    this.group.add(this.column);

    this.scanner = new ScannerBeam({ color: 0x49dcff, width: 1.48, depth: 0.05, height: 0.04, vertical: false });
    this.scanner.group.position.set(0, 1.44, 1.05);
    this.group.add(this.scanner.group);

    this.gridLines = new THREE.Group();
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x4de4ff, transparent: true, opacity: 0.4 });
    for (let i = -4; i <= 4; i += 1) {
      const lineX = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.008, 0.008), lineMaterial);
      lineX.position.set(0, 1.49, 1.05 + i * 0.15);
      this.gridLines.add(lineX);
      const lineZ = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 1.45), lineMaterial);
      lineZ.position.set(i * 0.15, 1.49, 1.05);
      this.gridLines.add(lineZ);
    }
    this.gridLines.visible = false;
    this.group.add(this.gridLines);

    this.defectMap = new DefectMap({ radius: 0.55, color: 0x4edcff });
    this.defectMap.group.position.set(1.62, 2.5, 2.08);
    this.defectMap.group.rotation.y = Math.PI;
    this.group.add(this.defectMap.group);

    this.probeLights = [];
    for (let index = 0; index < 3; index += 1) {
      const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 12, 8),
        new THREE.MeshStandardMaterial({ color: 0x50e1ff, emissive: 0x38b9df, emissiveIntensity: 0.6 }),
      );
      light.position.set(-0.24 + index * 0.24, 2.0, 2.04);
      this.group.add(light);
      this.probeLights.push(light);
    }
    this.updateWorldPositions();
  }

  getWaferWorldPosition(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.copy(this.waferLocalPosition));
  }

  startScan(wafer, risk = 0.08) {
    this.setWafer(wafer);
    const seed = [...wafer.waferId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const random = seededRandom(seed + Math.round(risk * 1000));
    const cdTarget = 18.0;
    const variation = (random() - 0.5) * (risk > 0.4 ? 3.4 : 1.15);
    const cd = cdTarget + variation;
    const sigma = 0.28 + random() * (risk > 0.4 ? 1.25 : 0.42);
    const pass = Math.abs(variation) < 1.25 && sigma < 0.9;
    const defectCount = Math.floor(random() * (risk > 0.4 ? 7 : 2));
    const defects = Array.from({ length: defectCount }, (_, index) => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.45;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        severity: random(),
        critical: index === 0 && !pass,
      };
    });
    this.measurement = { cd, sigma, pass, defects };
    this.resultText = `${cd.toFixed(2)} nm · ${pass ? 'PASS' : 'REVIEW'}`;
    this.defectMap.setDefects(defects);
    return super.startProcess('CD-SEM-18NM', this.processDuration);
  }

  update(dt) {
    super.update(dt);
    this.scanner.setActive(this.busy);
    this.gridLines.visible = this.busy;
    if (this.busy) {
      this.scanner.group.position.x = (this.progress * 2 - 1) * 0.66;
      this.scanner.update(dt, this.progress);
      this.stageAssembly.position.x = this.waferLocalPosition.x + Math.sin(this.time * 1.8) * 0.15;
      this.stageAssembly.position.z = this.waferLocalPosition.z + Math.cos(this.time * 1.35) * 0.12;
      this.microscope.position.y = 0.04 + Math.sin(this.time * 2.2) * 0.08;
    } else {
      this.stageAssembly.position.lerp(this.waferLocalPosition, 1 - Math.exp(-dt * 5));
    }
    this.probeLights.forEach((light, index) => {
      light.material.emissiveIntensity = this.busy ? 0.5 + Math.sin(this.time * 10 + index) * 0.5 : 0.24;
    });
    this.defectMap.update(dt);
  }

  reset() {
    super.reset();
    this.resultText = '—';
    this.measurement = null;
    this.scanner.setActive(false);
    this.gridLines.visible = false;
    this.defectMap.setDefects([]);
    this.stageAssembly.position.copy(this.waferLocalPosition);
  }
}
