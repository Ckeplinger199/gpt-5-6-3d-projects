import * as THREE from 'three';

export function createLights(scene) {
  const lights = new THREE.Group();
  lights.name = 'Latent World Lighting';

  const ambient = new THREE.AmbientLight('#446078', 0.48);
  lights.add(ambient);

  const hemisphere = new THREE.HemisphereLight('#7edfff', '#09101d', 0.62);
  lights.add(hemisphere);

  const coreLight = new THREE.PointLight('#6feaff', 42, 48, 1.75);
  coreLight.position.set(0, 2, 0);
  lights.add(coreLight);

  const violetLight = new THREE.PointLight('#9d79ff', 24, 42, 1.9);
  violetLight.position.set(10, 12, 8);
  lights.add(violetLight);

  const memoryLight = new THREE.PointLight('#67f3b6', 16, 30, 1.8);
  memoryLight.position.set(-20, 7, 12);
  lights.add(memoryLight);

  const toolLight = new THREE.PointLight('#68f5b0', 15, 32, 1.8);
  toolLight.position.set(18, 6, -13);
  lights.add(toolLight);

  const outputLight = new THREE.PointLight('#ffd36f', 17, 30, 1.8);
  outputLight.position.set(26, 8, 0);
  lights.add(outputLight);

  const topSpot = new THREE.SpotLight('#8edfff', 38, 90, Math.PI / 5, 0.68, 1.5);
  topSpot.position.set(0, 48, 18);
  topSpot.target.position.set(0, 0, 0);
  lights.add(topSpot, topSpot.target);

  scene.add(lights);
  return { group: lights, ambient, hemisphere, coreLight, violetLight, memoryLight, toolLight, outputLight, topSpot };
}
