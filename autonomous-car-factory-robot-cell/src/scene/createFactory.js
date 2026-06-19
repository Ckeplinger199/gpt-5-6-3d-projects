import * as THREE from 'three';
import { createFloor } from './createFloor.js';
import { makeBeamBetween } from '../utils/animation.js';

function addBox(group, size, position, material, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createLampFixture(x, z, materials) {
  const group = new THREE.Group();
  group.position.set(x, 8.45, z);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.68, 0.36, 18, 1, true), materials.dark);
  shade.position.y = -0.18;
  shade.castShadow = true;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.53, 24), materials.lens);
  lens.rotation.x = Math.PI / 2;
  lens.position.y = -0.38;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 8), materials.dark);
  stem.position.y = 0.4;
  group.add(shade, lens, stem);
  return group;
}

export function createFactory(renderer) {
  const group = new THREE.Group();
  group.name = 'FactoryArchitecture';
  group.add(createFloor(renderer));

  const steel = new THREE.MeshStandardMaterial({ color: 0x28343a, metalness: 0.78, roughness: 0.36 });
  const steelLight = new THREE.MeshStandardMaterial({ color: 0x526168, metalness: 0.72, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x161d21, metalness: 0.62, roughness: 0.4 });
  const lens = new THREE.MeshStandardMaterial({ color: 0xfff4d3, emissive: 0xffd887, emissiveIntensity: 2.8, roughness: 0.22 });
  const distant = new THREE.MeshStandardMaterial({ color: 0x192329, metalness: 0.52, roughness: 0.56 });

  const columns = [
    [-13.5, -5.5], [-6.75, -5.5], [0, -5.5], [6.75, -5.5], [13.5, -5.5],
    [-13.5, 9.4], [-6.75, 9.4], [0, 9.4], [6.75, 9.4], [13.5, 9.4],
  ];
  for (const [x, z] of columns) {
    addBox(group, [0.34, 9.4, 0.34], [x, 4.7, z], steel);
    addBox(group, [0.72, 0.16, 0.72], [x, 0.08, z], steelLight);
    for (let b = 0; b < 4; b += 1) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.045, 8), dark);
      bolt.position.set(x + (b % 2 ? 0.22 : -0.22), 0.18, z + (b > 1 ? 0.22 : -0.22));
      group.add(bolt);
    }
  }

  for (const z of [-5.5, 9.4]) {
    addBox(group, [28, 0.34, 0.34], [0, 8.4, z], steel);
    for (let x = -12.8; x < 13; x += 1.35) {
      const a = new THREE.Vector3(x, 8.22, z);
      const b = new THREE.Vector3(x + 1.35, 7.58, z);
      const c = new THREE.Vector3(x + 1.35, 8.22, z);
      group.add(makeBeamBetween(a, b, 0.055, steelLight, 8));
      group.add(makeBeamBetween(b, c, 0.055, steelLight, 8));
    }
  }

  for (const x of [-10.1, -3.35, 3.35, 10.1]) {
    addBox(group, [0.25, 0.25, 15], [x, 8.24, 1.95], steel);
  }

  const lampPositions = [
    [-7.5, -2.5], [0, -2.5], [7.5, -2.5],
    [-7.5, 5], [0, 5], [7.5, 5],
  ];
  for (const [x, z] of lampPositions) {
    group.add(createLampFixture(x, z, { dark, lens }));
  }

  // Distant assembly-line silhouettes add depth without external assets.
  for (let lane = 0; lane < 2; lane += 1) {
    const z = lane === 0 ? -7.2 : 11.2;
    for (let i = -5; i <= 5; i += 1) {
      const x = i * 2.75 + (lane ? 0.8 : 0);
      addBox(group, [1.55, 1.45 + (i % 3) * 0.35, 1.1], [x, 0.72, z], distant, false);
      addBox(group, [1.25, 0.08, 0.08], [x, 1.65, z - 0.62], steelLight, false);
      const tinyLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.025),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0x2ecb78 : 0xe5a62a }),
      );
      tinyLed.position.set(x + 0.45, 1.05, z - (lane ? 0.56 : -0.56));
      group.add(tinyLed);
    }
  }

  // Overhead cable trays.
  for (const z of [0.2, 6.55]) {
    addBox(group, [25, 0.12, 0.52], [0, 6.72, z], dark, false);
    for (let x = -12; x <= 12; x += 0.48) {
      addBox(group, [0.035, 0.24, 0.62], [x, 6.72, z], steelLight, false);
    }
  }

  return group;
}
