import * as THREE from 'three';
import { PORT_EDGES, PORT_NODES, YARD_BLOCK_CONFIGS } from '../config/portLayout.js';

function segmentMesh(a, b, width, height, material, y = 0) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, length), material);
  mesh.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
  mesh.rotation.y = Math.atan2(dx, dz);
  mesh.receiveShadow = true;
  return mesh;
}

function createArrow(material) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.5);
  shape.lineTo(0.7, 0.45);
  shape.lineTo(0.3, 0.45);
  shape.lineTo(0.3, -1.5);
  shape.lineTo(-0.3, -1.5);
  shape.lineTo(-0.3, 0.45);
  shape.lineTo(-0.7, 0.45);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function createPortEnvironment(scene) {
  const group = new THREE.Group();
  group.name = 'Megaport environment';
  scene.add(group);

  const concrete = new THREE.MeshStandardMaterial({ color: 0x596469, roughness: 0.92, metalness: 0.04 });
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x252e33, roughness: 0.96, metalness: 0.02 });
  const lanePaint = new THREE.MeshBasicMaterial({ color: 0xd9e1df, toneMapped: false });
  const yellowPaint = new THREE.MeshBasicMaterial({ color: 0xdac757, toneMapped: false });

  const terminal = new THREE.Mesh(new THREE.BoxGeometry(276, 0.8, 120), concrete);
  terminal.position.set(0, -0.43, 25);
  terminal.receiveShadow = true;
  group.add(terminal);

  const quayWall = new THREE.Mesh(new THREE.BoxGeometry(276, 6.0, 2.0), new THREE.MeshStandardMaterial({ color: 0x444e53, roughness: 0.78, metalness: 0.2 }));
  quayWall.position.set(0, -2.5, -35.1);
  quayWall.receiveShadow = true;
  group.add(quayWall);

  const waterUniforms = { time: { value: 0 }, night: { value: 0 } };
  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      uniform float time;
      varying float vWave;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.x * 0.065 + time * 0.9) * 0.18 + cos(p.y * 0.095 - time * 0.72) * 0.12;
        p.z += wave;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float night;
      varying float vWave;
      varying vec2 vUv;
      void main() {
        float shimmer = pow(max(0.0, sin((vUv.x + vUv.y) * 72.0 + time * 1.4)), 14.0) * 0.18;
        vec3 day = mix(vec3(0.035, 0.20, 0.27), vec3(0.10, 0.38, 0.47), vUv.y + vWave * 0.3);
        vec3 dark = mix(vec3(0.008, 0.035, 0.06), vec3(0.02, 0.11, 0.16), vUv.y);
        vec3 color = mix(day, dark, night) + shimmer * vec3(0.48, 0.78, 0.86);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(310, 95, 80, 26), waterMaterial);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.7, -79);
  group.add(water);

  const roadGroup = new THREE.Group();
  roadGroup.name = 'Lane network';
  group.add(roadGroup);
  PORT_EDGES.forEach(([aId, bId], edgeIndex) => {
    const a = PORT_NODES[aId];
    const b = PORT_NODES[bId];
    const road = segmentMesh(a, b, 6.8, 0.12, asphalt, 0.02);
    roadGroup.add(road);

    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    const count = Math.max(1, Math.floor(length / 6));
    for (let i = 1; i < count; i += 1) {
      if (i % 2 === 0) continue;
      const t = i / count;
      const center = { x: a.x + dx * t, z: a.z + dz * t };
      const heading = Math.atan2(dx, dz);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 2.4), lanePaint);
      dash.position.set(center.x, 0.11, center.z);
      dash.rotation.y = heading;
      roadGroup.add(dash);
    }

    if (edgeIndex % 3 === 0 && length > 12) {
      const arrow = createArrow(lanePaint);
      arrow.position.set((a.x + b.x) / 2, 0.14, (a.z + b.z) / 2);
      arrow.rotation.z = -Math.atan2(dx, dz);
      roadGroup.add(arrow);
    }
  });

  for (const node of Object.values(PORT_NODES)) {
    if (!['intersection', 'queue', 'crane', 'scanner', 'weigh'].includes(node.zone)) continue;
    const color = node.zone === 'crane' ? 0xffc75f : node.zone === 'scanner' ? 0x5bdcff : 0xffffff;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.45, 28),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, toneMapped: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(node.x, 0.15, node.z);
    roadGroup.add(ring);
  }

  for (const z of [58, 44, 31, 23, -16, -24]) {
    const stop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.035, 0.42), lanePaint);
    stop.position.set(z > 40 ? 92 : z < 0 ? 55 : 68, 0.15, z);
    roadGroup.add(stop);
  }

  for (const block of YARD_BLOCK_CONFIGS.slice(0, 2)) {
    for (const zOffset of [-11, 11]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(block.bays * 11.5 + 8, 0.16, 0.26), new THREE.MeshStandardMaterial({ color: 0x171b1e, metalness: 0.86, roughness: 0.28 }));
      rail.position.set(block.centerX, 0.08, block.centerZ + zOffset);
      group.add(rail);
    }
  }

  const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xf2f7f8, transparent: true, opacity: 0.22, roughness: 1, depthWrite: false });
  const clouds = [];
  for (let i = 0; i < 9; i += 1) {
    const cloud = new THREE.Group();
    const count = 3 + (i % 4);
    for (let c = 0; c < count; c += 1) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(5 + (c % 3) * 2, 12, 8), cloudMaterial);
      sphere.scale.y = 0.42;
      sphere.position.set(c * 6, Math.sin(c) * 1.2, (c % 2) * 3);
      cloud.add(sphere);
    }
    cloud.position.set(-130 + i * 34, 58 + (i % 3) * 8, -80 + (i % 4) * 45);
    scene.add(cloud);
    clouds.push(cloud);
  }

  return {
    group,
    water,
    roadGroup,
    setNight(night) { waterUniforms.night.value = night ? 1 : 0; },
    update(dt, simTime) {
      waterUniforms.time.value = simTime;
      clouds.forEach((cloud, index) => {
        cloud.position.x += dt * (0.35 + index * 0.015);
        if (cloud.position.x > 175) cloud.position.x = -175;
      });
    },
  };
}
