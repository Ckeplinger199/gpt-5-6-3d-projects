import * as THREE from 'three';
import { createLabelSprite } from '../utils/labels.js';

function addShadow(mesh, { cast = true, receive = true } = {}) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function makeGlass(color = 0x9edff5, opacity = 0.2) {
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    transmission: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export function createCleanroom(scene) {
  const room = new THREE.Group();
  room.name = 'Cleanroom Environment';
  scene.add(room);

  const floorGroup = new THREE.Group();
  const tileGeometry = new THREE.BoxGeometry(1.94, 0.11, 1.94);
  const tileMaterials = [
    new THREE.MeshStandardMaterial({ color: 0xdce4e8, roughness: 0.42, metalness: 0.18 }),
    new THREE.MeshStandardMaterial({ color: 0xcbd4d9, roughness: 0.46, metalness: 0.16 }),
  ];
  for (let ix = -9; ix < 9; ix += 1) {
    for (let iz = -6; iz < 6; iz += 1) {
      const tile = new THREE.Mesh(tileGeometry, tileMaterials[(ix + iz) & 1]);
      tile.position.set(ix * 2 + 1, -0.055, iz * 2 + 1);
      tile.receiveShadow = true;
      floorGroup.add(tile);
    }
  }
  room.add(floorGroup);

  const borderMat = new THREE.MeshStandardMaterial({ color: 0x697a83, metalness: 0.76, roughness: 0.28 });
  const borderPieces = [
    [0, -0.02, -12.15, 36.6, 0.18, 0.22],
    [0, -0.02, 12.15, 36.6, 0.18, 0.22],
    [-18.15, -0.02, 0, 0.22, 0.18, 24.4],
    [18.15, -0.02, 0, 0.22, 0.18, 24.4],
  ];
  for (const [x, y, z, w, h, d] of borderPieces) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), borderMat);
    strip.position.set(x, y, z);
    room.add(strip);
  }

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xdbe7eb,
    roughness: 0.4,
    metalness: 0.14,
  });
  const rearWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(36.4, 8.5, 0.2), wallMaterial), { cast: false, receive: true });
  rearWall.position.set(0, 4.2, -12.1);
  room.add(rearWall);
  const leftWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 8.5, 24.2), wallMaterial), { cast: false, receive: true });
  leftWall.position.set(-18.1, 4.2, 0);
  room.add(leftWall);

  const wallPanelMat = new THREE.MeshStandardMaterial({ color: 0xaebcc2, metalness: 0.5, roughness: 0.32 });
  for (let x = -16; x <= 16; x += 4) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.035, 8.1, 0.025), wallPanelMat);
    seam.position.set(x, 4.1, -11.98);
    room.add(seam);
  }
  for (let z = -10; z <= 10; z += 4) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 8.1, 0.035), wallPanelMat);
    seam.position.set(-17.98, 4.1, z);
    room.add(seam);
  }

  const ceiling = new THREE.Group();
  const filterFrameMat = new THREE.MeshStandardMaterial({ color: 0x7f929a, metalness: 0.65, roughness: 0.26 });
  const filterMat = new THREE.MeshStandardMaterial({
    color: 0xdff7f8,
    emissive: 0xbfe9ed,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.16,
    roughness: 0.5,
    depthWrite: false,
  });
  for (let x = -16; x <= 16; x += 4) {
    for (let z = -10; z <= 10; z += 4) {
      const frameNorth = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.18, 0.12), filterFrameMat);
      frameNorth.position.set(x, 8.42, z - 1.82);
      ceiling.add(frameNorth);
      const frameSouth = frameNorth.clone();
      frameSouth.position.z = z + 1.82;
      ceiling.add(frameSouth);
      const frameWest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 3.75), filterFrameMat);
      frameWest.position.set(x - 1.82, 8.42, z);
      ceiling.add(frameWest);
      const frameEast = frameWest.clone();
      frameEast.position.x = x + 1.82;
      ceiling.add(frameEast);
      const filter = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.035, 3.48), filterMat);
      filter.position.set(x, 8.3, z);
      ceiling.add(filter);
      for (let i = -1.2; i <= 1.2; i += 0.6) {
        const ribX = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 3.35), filterFrameMat);
        ribX.position.set(x + i, 8.24, z);
        ceiling.add(ribX);
        const ribZ = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.025, 0.025), filterFrameMat);
        ribZ.position.set(x, 8.24, z + i);
        ceiling.add(ribZ);
      }
    }
  }
  room.add(ceiling);

  const glassGroup = new THREE.Group();
  const glassMaterial = makeGlass();
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x6e8790, metalness: 0.82, roughness: 0.2 });
  const glassSections = [
    { x: -8.8, z: 0.4, width: 13, rotation: 0 },
    { x: 7.7, z: 0.4, width: 14, rotation: 0 },
  ];
  for (const section of glassSections) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(section.width, 3.3), glassMaterial);
    panel.position.set(section.x, 1.9, section.z);
    panel.rotation.y = section.rotation;
    glassGroup.add(panel);
    for (let offset = -section.width / 2; offset <= section.width / 2 + 0.01; offset += 2.6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.5, 0.08), glassFrameMat);
      post.position.set(section.x + offset, 1.85, section.z);
      glassGroup.add(post);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(section.width + 0.1, 0.1, 0.1), glassFrameMat);
    top.position.set(section.x, 3.6, section.z);
    glassGroup.add(top);
  }
  room.add(glassGroup);

  const centerAisle = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 2.2),
    new THREE.MeshBasicMaterial({ color: 0x5cb6c9, transparent: true, opacity: 0.09, side: THREE.DoubleSide }),
  );
  centerAisle.rotation.x = -Math.PI / 2;
  centerAisle.position.set(0, 0.012, 0.55);
  room.add(centerAisle);

  const markingMat = new THREE.MeshBasicMaterial({ color: 0xf1cf3f, transparent: true, opacity: 0.85 });
  for (const x of [-15, -7, 1, 9, 15]) {
    const marker = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 4.2), markingMat);
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(x, 0.02, 0.55);
    room.add(marker);
  }

  const yellowZone = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 7.4),
    new THREE.MeshBasicMaterial({ color: 0xffc52e, transparent: true, opacity: 0.035, side: THREE.DoubleSide }),
  );
  yellowZone.rotation.x = -Math.PI / 2;
  yellowZone.position.set(-11, 0.016, -5.8);
  room.add(yellowZone);

  const sign = createLabelSprite({
    title: 'ISO 3 CLEANROOM',
    lines: ['AUTONOMOUS BAY 07', 'AUTHORIZED PPE ONLY'],
    border: '#5ce1ff',
    worldHeight: 1.2,
  });
  sign.position.set(-7.6, 6.5, -11.82);
  room.add(sign);

  const lithoSign = createLabelSprite({
    title: 'YELLOW BAY',
    lines: ['DUV / PHOTO ACTIVE'],
    border: '#ffd34e',
    accent: '#ffd34e',
    worldHeight: 0.85,
  });
  lithoSign.position.set(-13.2, 5.6, -11.78);
  room.add(lithoSign);

  return {
    group: room,
    floorGroup,
    ceiling,
    glassGroup,
    bounds: { width: 36, depth: 24, height: 8.5 },
  };
}
