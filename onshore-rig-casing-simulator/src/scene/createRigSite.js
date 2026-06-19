import * as THREE from 'three';
import { box, material, makeTextSprite } from '../utils/geometry.js';
import { RigMast } from '../objects/RigMast.js';
import { RigFloor } from '../objects/RigFloor.js';
import { HoistingSystem } from '../objects/HoistingSystem.js';
import { PipeRack } from '../objects/PipeRack.js';
import { Catwalk } from '../objects/Catwalk.js';
import { Slips } from '../objects/Slips.js';
import { PowerTongs } from '../objects/PowerTongs.js';
import { WellboreCutaway } from '../objects/WellboreCutaway.js';
import { MudSystem } from '../objects/MudSystem.js';
import { WorkerAvatar } from '../objects/WorkerAvatar.js';
import { RigProps } from '../objects/RigProps.js';
import { Dust } from '../effects/Dust.js';
import { WarningLights } from '../effects/WarningLights.js';
import { SafetyZones } from '../effects/SafetyZones.js';

function createGround() {
  const group = new THREE.Group();
  group.name = 'Lease pad and road';
  const pad = box([100, 0.3, 76], new THREE.MeshStandardMaterial({
    color: 0x765a43,
    roughness: 1,
    metalness: 0,
  }));
  pad.position.y = -0.18;
  group.add(pad);

  const road = box([18, 0.05, 92], new THREE.MeshStandardMaterial({
    color: 0x564538,
    roughness: 1,
  }), { cast: false, receive: true });
  road.position.set(35, 0.01, -20);
  road.rotation.y = -0.14;
  group.add(road);

  for (let i = 0; i < 14; i += 1) {
    const track = box([0.2, 0.025, 75], new THREE.MeshStandardMaterial({ color: 0x3e312a, roughness: 1 }), { cast: false, receive: true });
    track.position.set(31 + i * 0.52, 0.045, -19);
    track.rotation.y = -0.14;
    group.add(track);
  }

  const north = makeTextSprite('LEASE ROAD / VEHICLE ACCESS', {
    scale: [6.4, 0.84, 1],
    border: '#f5b820',
  });
  north.position.set(37, 2.4, -29);
  group.add(north);

  const padGrid = new THREE.GridHelper(90, 45, 0x7e654f, 0x6f5642);
  padGrid.position.y = 0.005;
  padGrid.material.transparent = true;
  padGrid.material.opacity = 0.24;
  group.add(padGrid);
  return group;
}

function createWorkers() {
  return {
    driller: new WorkerAvatar({ name: 'M. Torres', role: 'Driller', coverall: 0x164f68, hardHat: 0xf5b820 }),
    floorhandA: new WorkerAvatar({ name: 'J. Reed', role: 'Floorhand 1', coverall: 0x8f2d2e, hardHat: 0xf1f4f5 }),
    floorhandB: new WorkerAvatar({ name: 'A. Grant', role: 'Floorhand 2', coverall: 0x8f2d2e, hardHat: 0xf1f4f5 }),
    tongOperator: new WorkerAvatar({ name: 'S. Cole', role: 'Tong Operator', coverall: 0x1f5a3d, hardHat: 0xe86e25 }),
    rackWorker: new WorkerAvatar({ name: 'R. Vega', role: 'Catwalk Hand', coverall: 0x174f69, hardHat: 0xf5b820, scale: 0.95 }),
    derrickhand: new WorkerAvatar({ name: 'D. Brooks', role: 'Stabbing Board', coverall: 0x4e347b, hardHat: 0xf5b820, scale: 0.92 }),
    safetyObserver: new WorkerAvatar({ name: 'K. Patel', role: 'Safety Observer', coverall: 0x2f3c44, hardHat: 0xe86e25, vest: 0x79d65f, scale: 0.97 }),
  };
}

export function createRigSite(scene, { targetDepth = 840 } = {}) {
  const root = new THREE.Group();
  root.name = 'Onshore rig site';
  scene.add(root);

  const ground = createGround();
  const mast = new RigMast();
  const rigFloor = new RigFloor();
  const hoist = new HoistingSystem();
  const pipeRack = new PipeRack({ jointCount: 24 });
  const catwalk = new Catwalk();
  const slips = new Slips();
  const powerTongs = new PowerTongs();
  const wellbore = new WellboreCutaway({ targetDepth });
  const mudSystem = new MudSystem();
  const props = new RigProps();
  const dust = new Dust();
  const warningLights = new WarningLights();
  const safetyZones = new SafetyZones();
  const workers = createWorkers();

  root.add(
    ground,
    mast.group,
    rigFloor.group,
    hoist.group,
    pipeRack.group,
    catwalk.group,
    slips.group,
    powerTongs.group,
    wellbore.group,
    mudSystem.group,
    props.group,
    dust.group,
    warningLights.group,
    safetyZones.group,
  );

  for (const worker of Object.values(workers)) root.add(worker.group);

  scene.updateMatrixWorld(true);

  return {
    root,
    ground,
    mast,
    rigFloor,
    hoist,
    pipeRack,
    catwalk,
    slips,
    powerTongs,
    wellbore,
    mudSystem,
    props,
    dust,
    warningLights,
    safetyZones,
    workers,
  };
}
