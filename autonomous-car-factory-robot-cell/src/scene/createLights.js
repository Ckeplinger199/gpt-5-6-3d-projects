import * as THREE from 'three';

export function createLights(scene) {
  const rig = new THREE.Group();
  rig.name = 'FactoryLighting';
  scene.add(rig);

  const hemisphere = new THREE.HemisphereLight(0xa8c5da, 0x1d1a16, 0.78);
  rig.add(hemisphere);

  const key = new THREE.DirectionalLight(0xdcecff, 2.35);
  key.position.set(-7, 13, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -15;
  key.shadow.camera.right = 15;
  key.shadow.camera.top = 12;
  key.shadow.camera.bottom = -12;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 35;
  key.shadow.bias = -0.00035;
  rig.add(key);

  const fill = new THREE.DirectionalLight(0x7896aa, 0.72);
  fill.position.set(10, 8, -8);
  rig.add(fill);

  const lampPositions = [
    [-7.5, 8.6, -2.5],
    [0, 8.6, -2.5],
    [7.5, 8.6, -2.5],
    [-7.5, 8.6, 5],
    [0, 8.6, 5],
    [7.5, 8.6, 5],
  ];

  const spotlights = [];
  for (const [x, y, z] of lampPositions) {
    const spot = new THREE.SpotLight(0xfff3d4, 92, 18, Math.PI / 4.2, 0.72, 1.45);
    spot.position.set(x, y, z);
    spot.target.position.set(x * 0.58, 0, z * 0.55);
    spot.castShadow = Math.abs(x) < 1;
    if (spot.castShadow) {
      spot.shadow.mapSize.set(1024, 1024);
      spot.shadow.bias = -0.00025;
    }
    rig.add(spot, spot.target);
    spotlights.push(spot);
  }

  const blueAccent = new THREE.PointLight(0x2a8fca, 13, 8, 2);
  blueAccent.position.set(-4.8, 3.8, 4.8);
  rig.add(blueAccent);

  const warmAccent = new THREE.PointLight(0xffa33b, 10, 7, 2);
  warmAccent.position.set(4.2, 3.1, 5.2);
  rig.add(warmAccent);

  return { rig, key, spotlights, blueAccent, warmAccent };
}
