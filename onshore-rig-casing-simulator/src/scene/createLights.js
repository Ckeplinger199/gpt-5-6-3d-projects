import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export function createLights(scene) {
  const group = new THREE.Group();
  group.name = 'Site lighting';
  scene.add(group);

  const hemisphere = new THREE.HemisphereLight(0x98c2dc, 0x4c3426, 1.25);
  group.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xffe3bf, 3.2);
  sun.position.set(52, 76, 34);
  sun.target.position.set(0, 8, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -65;
  sun.shadow.camera.right = 65;
  sun.shadow.camera.top = 75;
  sun.shadow.camera.bottom = -55;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 170;
  sun.shadow.bias = -0.00018;
  group.add(sun, sun.target);

  const ambient = new THREE.AmbientLight(0x8aa8bb, 0.34);
  group.add(ambient);

  const floodlights = [];
  const floodSpecs = [
    [-13, 19, -10, 0, 10, 0],
    [13, 19, -10, 0, 10, 0],
    [-13, 19, 10, 0, 10, 0],
    [13, 19, 10, 0, 10, 0],
    [-23, 12, 15, -8, 7, 3],
    [24, 10, -10, 12, 5, 0],
  ];

  for (const [x, y, z, tx, ty, tz] of floodSpecs) {
    const fixture = new THREE.Group();
    fixture.position.set(x, y, z);
    const bracket = cylinder(0.12, 2.5, material('darkSteel'), 12);
    bracket.position.y = -1.2;
    fixture.add(bracket);
    const housing = box([1.1, 0.7, 0.45], material('yellow'));
    fixture.add(housing);
    const lens = box([0.86, 0.48, 0.05], new THREE.MeshStandardMaterial({
      color: 0xe8f4ff,
      emissive: 0xd8ecff,
      emissiveIntensity: 1.4,
    }), { cast: false, receive: false });
    lens.position.z = 0.25;
    fixture.add(lens);

    const light = new THREE.SpotLight(0xdcefff, 40, 70, Math.PI / 5.2, 0.55, 1.6);
    light.position.set(x, y, z);
    light.target.position.set(tx, ty, tz);
    light.castShadow = false;
    group.add(light, light.target);
    floodlights.push({ light, lens, dayIntensity: 5, nightIntensity: 75 });
    group.add(fixture);
  }

  const state = {
    nightAmount: 0,
    targetNightAmount: 0,
  };

  return {
    group,
    hemisphere,
    sun,
    ambient,
    floodlights,
    setNight(value) {
      state.targetNightAmount = value ? 1 : 0;
    },
    update(dt, sceneRef, renderer) {
      state.nightAmount = damp(state.nightAmount, state.targetNightAmount, 2.5, dt);
      const n = state.nightAmount;
      hemisphere.intensity = THREE.MathUtils.lerp(1.25, 0.32, n);
      sun.intensity = THREE.MathUtils.lerp(3.2, 0.08, n);
      ambient.intensity = THREE.MathUtils.lerp(0.34, 0.18, n);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.1, 0.9, n);
      sceneRef.background.setRGB(
        THREE.MathUtils.lerp(0.094, 0.012, n),
        THREE.MathUtils.lerp(0.153, 0.026, n),
        THREE.MathUtils.lerp(0.196, 0.05, n),
      );
      sceneRef.fog.color.copy(sceneRef.background);
      for (const flood of floodlights) {
        flood.light.intensity = THREE.MathUtils.lerp(flood.dayIntensity, flood.nightIntensity, n);
        flood.lens.material.emissiveIntensity = THREE.MathUtils.lerp(0.6, 2.2, n);
      }
    },
  };
}
