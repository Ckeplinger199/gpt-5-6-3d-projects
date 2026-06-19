import * as THREE from 'three';
import { PORT_NODES, WORLD_BOUNDS } from '../config/portLayout.js';

function addBox(parent, size, position, material, asset = null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (asset) {
    mesh.userData.asset = asset;
    mesh.userData.selectable = true;
  }
  parent.add(mesh);
  return mesh;
}

function createSign(text, width = 7.5, height = 1.8, accent = '#67d8f6') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a1820';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(5, 5, 502, 118);
  ctx.fillStyle = '#e9f8fc';
  ctx.font = '700 44px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 78);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
}

function facility(id, label, description, position) {
  return { assetType: 'facility', id, label, description, position: position.clone() };
}

export function createPortProps(scene) {
  const group = new THREE.Group();
  group.name = 'Port facilities and props';
  scene.add(group);
  const assets = {};
  const floodlights = [];

  const concrete = new THREE.MeshStandardMaterial({ color: 0x596367, roughness: 0.9, metalness: 0.08 });
  const wall = new THREE.MeshStandardMaterial({ color: 0x42515a, roughness: 0.72, metalness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x202a30, roughness: 0.55, metalness: 0.58 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xd8a735, roughness: 0.5, metalness: 0.34 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x204a59, roughness: 0.18, metalness: 0.2, transparent: true, opacity: 0.82 });

  assets.dispatch = facility('TOS-CONTROL', 'Dispatch tower', 'Terminal operating system, fleet dispatch, and berth control', new THREE.Vector3(80, 12, 9));
  addBox(group, [12, 4.5, 11], [80, 2.3, 9], wall, assets.dispatch);
  addBox(group, [8.5, 13, 8.5], [80, 10.5, 9], concrete, assets.dispatch);
  addBox(group, [9.3, 3.0, 9.3], [80, 17.6, 9], glass, assets.dispatch);
  const dispatchSign = createSign('DISPATCH CONTROL', 8.4, 1.5);
  dispatchSign.position.set(80, 18.2, 13.7);
  group.add(dispatchSign);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 10, 10), dark);
  antenna.position.set(80, 24, 9);
  group.add(antenna);

  assets.customs = facility('CUSTOMS-01', 'Customs inspection bay', 'Non-intrusive inspection, seal check, and customs hold area', new THREE.Vector3(110, 4, 18));
  addBox(group, [17, 7.5, 20], [118, 3.8, 18], wall, assets.customs);
  addBox(group, [9, 6.5, 0.8], [110, 3.3, 8.3], yellow, assets.customs);
  addBox(group, [0.8, 6.5, 13], [105.8, 3.3, 14.5], yellow, assets.customs);
  addBox(group, [0.8, 6.5, 13], [114.2, 3.3, 14.5], yellow, assets.customs);
  const customsSign = createSign('CUSTOMS / SECURITY', 9.3, 1.7, '#ffc35f');
  customsSign.position.set(118, 8.0, 7.95);
  group.add(customsSign);

  assets.maintenance = facility('MRO-GARAGE', 'Maintenance garage', 'AGV diagnostics, tire service, and crane component repair', new THREE.Vector3(116, 4, -6));
  addBox(group, [27, 9, 18], [115, 4.5, -9], wall, assets.maintenance);
  for (const x of [106, 115, 124]) {
    addBox(group, [6.8, 6.2, 0.35], [x, 3.1, 0.15], dark, assets.maintenance);
  }
  const maintenanceSign = createSign('MAINTENANCE MRO', 8.5, 1.6);
  maintenanceSign.position.set(115, 8.0, 0.3);
  group.add(maintenanceSign);

  assets.charging = facility('CHARGE-HUB', 'Charging depot', 'Megawatt charging and battery health monitoring', new THREE.Vector3(PORT_NODES.CHARGE.x, 2.5, PORT_NODES.CHARGE.z));
  const chargingPad = addBox(group, [20, 0.2, 13], [96, 0.08, 5], concrete, assets.charging);
  chargingPad.receiveShadow = true;
  for (let i = 0; i < 4; i += 1) {
    const x = 89.5 + i * 4.5;
    addBox(group, [1.1, 3.5, 1.1], [x, 1.75, 0.8], dark, assets.charging);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshBasicMaterial({ color: 0x62e6b3, toneMapped: false }));
    screen.position.set(x, 2.15, 1.37);
    group.add(screen);
    const cable = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 20, Math.PI * 1.4), dark);
    cable.position.set(x, 1.3, 1.25);
    cable.rotation.y = Math.PI / 2;
    group.add(cable);
  }

  assets.weighbridge = facility('WB-02', 'Weighbridge', 'Gross mass verification and axle-load capture', new THREE.Vector3(PORT_NODES.WEIGHBRIDGE.x, 1, PORT_NODES.WEIGHBRIDGE.z));
  addBox(group, [5.2, 0.18, 12], [92, 0.11, 50], new THREE.MeshStandardMaterial({ color: 0x79878e, metalness: 0.68, roughness: 0.38 }), assets.weighbridge);
  for (const x of [88.9, 95.1]) addBox(group, [0.35, 0.8, 12], [x, 0.42, 50], yellow, assets.weighbridge);

  assets.gate = facility('GATE-COMPLEX', 'Gate complex', 'Inbound and outbound identity, seal, and appointment control', new THREE.Vector3(105, 3, 67));
  for (const x of [103, 112]) {
    addBox(group, [5.5, 4.8, 8], [x, 2.4, 67], wall, assets.gate);
    addBox(group, [4.4, 1.0, 0.15], [x, 3.0, 62.94], glass, assets.gate);
  }
  const gateSign = createSign('AUTONOMOUS GATE', 8.3, 1.7);
  gateSign.position.set(107.5, 6.1, 62.8);
  group.add(gateSign);

  const safetyMaterial = new THREE.MeshBasicMaterial({ color: 0xffb34c, transparent: true, opacity: 0.08, depthWrite: false });
  for (const [x, z, w, d] of [[-58, 18, 48, 7], [2, 18, 48, 7], [-42, -27, 23, 7], [28, -27, 23, 7], [110, 18, 12, 19]]) {
    const zone = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), safetyMaterial);
    zone.position.set(x, 0.14, z);
    group.add(zone);
  }

  const coneMaterial = new THREE.MeshStandardMaterial({ color: 0xf27a26, roughness: 0.62 });
  const coneStripe = new THREE.MeshStandardMaterial({ color: 0xe7ece8, roughness: 0.6 });
  for (let i = 0; i < 26; i += 1) {
    const cone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.8, 12), coneMaterial);
    body.position.y = 0.4;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.13, 12), coneStripe);
    stripe.position.y = 0.43;
    cone.add(body, stripe);
    const side = i % 2 ? 1 : -1;
    cone.position.set(102 + (i % 7) * 3.0, 0, 28 + side * (i % 4) * 2.5);
    group.add(cone);
  }

  const bollardMaterial = new THREE.MeshStandardMaterial({ color: 0x151b1e, metalness: 0.78, roughness: 0.32 });
  for (let x = -126; x <= 124; x += 12) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.9, 12), bollardMaterial);
    bollard.position.set(x, 0.45, -34.2);
    bollard.castShadow = true;
    group.add(bollard);
  }

  const fenceMaterial = new THREE.MeshStandardMaterial({ color: 0x5d6b70, metalness: 0.7, roughness: 0.45 });
  const fenceLines = [
    [[WORLD_BOUNDS.minX + 2, 84], [86, 84]],
    [[126, 84], [WORLD_BOUNDS.maxX - 2, 84]],
    [[WORLD_BOUNDS.minX + 2, 84], [WORLD_BOUNDS.minX + 2, -33]],
    [[WORLD_BOUNDS.maxX - 2, 84], [WORLD_BOUNDS.maxX - 2, -33]],
  ];
  for (const [[x1, z1], [x2, z2]] of fenceLines) {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const fence = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, length), fenceMaterial);
    fence.position.set((x1 + x2) / 2, 1.1, (z1 + z2) / 2);
    fence.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    group.add(fence);
    const posts = Math.ceil(length / 6);
    for (let i = 0; i <= posts; i += 1) {
      const t = i / posts;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.8, 0.24), fenceMaterial);
      post.position.set(x1 + (x2 - x1) * t, 1.4, z1 + (z2 - z1) * t);
      group.add(post);
    }
  }

  const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x4a565b, metalness: 0.72, roughness: 0.35 });
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xd9f6ff, toneMapped: false });
  const lightPositions = [
    [-112, 70], [-70, 30], [-15, 30], [46, 31], [83, 31], [128, 48],
    [-92, -22], [-10, -24], [62, -23], [127, -20], [-126, 12], [105, 79],
  ];
  for (const [x, z] of lightPositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 15, 10), poleMaterial);
    pole.position.set(x, 7.5, z);
    pole.castShadow = true;
    group.add(pole);
    const arm = addBox(group, [2.4, 0.18, 0.18], [x + 1.0, 14.8, z], poleMaterial);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.7), lampMaterial);
    lamp.position.set(x + 2.0, 14.65, z);
    group.add(lamp);
    const spot = new THREE.SpotLight(0xdff6ff, 0.0, 70, Math.PI / 4.2, 0.55, 1.1);
    spot.position.set(x + 2.0, 14.5, z);
    spot.target.position.set(x, 0, z - 8);
    scene.add(spot, spot.target);
    floodlights.push(spot);
  }

  return { group, assets, floodlights };
}
