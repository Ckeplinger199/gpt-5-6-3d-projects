import * as THREE from 'three';

export function createLights(scene) {
  const ambient = new THREE.AmbientLight(0xb9d7e8, 0.68);
  scene.add(ambient);

  const hemisphere = new THREE.HemisphereLight(0xdff7ff, 0x25343b, 1.25);
  hemisphere.position.set(0, 18, 0);
  scene.add(hemisphere);

  const key = new THREE.DirectionalLight(0xf4fbff, 2.2);
  key.position.set(12, 20, 14);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -28;
  key.shadow.camera.right = 28;
  key.shadow.camera.top = 24;
  key.shadow.camera.bottom = -24;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 55;
  key.shadow.bias = -0.00008;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x91c9e6, 0.9);
  fill.position.set(-18, 13, -11);
  scene.add(fill);

  const lithographySpot = new THREE.SpotLight(0xffd45c, 16, 18, Math.PI / 5.5, 0.55, 1.1);
  lithographySpot.position.set(-10.5, 8.1, -4.6);
  lithographySpot.target.position.set(-10.5, 0, -4.6);
  lithographySpot.castShadow = true;
  lithographySpot.shadow.mapSize.set(1024, 1024);
  scene.add(lithographySpot, lithographySpot.target);

  const metrologySpot = new THREE.SpotLight(0x67d9ff, 9, 15, Math.PI / 6, 0.5, 1.2);
  metrologySpot.position.set(1, 7.8, 6.2);
  metrologySpot.target.position.set(1, 1, 5.7);
  scene.add(metrologySpot, metrologySpot.target);

  const inspectionSpot = new THREE.SpotLight(0x5b8fff, 8, 15, Math.PI / 6, 0.5, 1.2);
  inspectionSpot.position.set(9, 7.8, 6.2);
  inspectionSpot.target.position.set(9, 1, 5.7);
  scene.add(inspectionSpot, inspectionSpot.target);

  const ceilingLights = new THREE.Group();
  const lightGeometry = new THREE.BoxGeometry(3.6, 0.08, 0.48);
  const lightMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8fbff,
    emissive: 0xc8f4ff,
    emissiveIntensity: 2.2,
    roughness: 0.3,
  });
  for (let x = -15; x <= 15; x += 6) {
    for (let z = -9; z <= 9; z += 6) {
      const fixture = new THREE.Mesh(lightGeometry, lightMaterial);
      fixture.position.set(x, 8.18, z);
      ceilingLights.add(fixture);
    }
  }
  scene.add(ceilingLights);

  return {
    ambient,
    hemisphere,
    key,
    fill,
    lithographySpot,
    metrologySpot,
    inspectionSpot,
    ceilingLights,
    setNightShift(enabled) {
      ambient.intensity = enabled ? 0.34 : 0.68;
      hemisphere.intensity = enabled ? 0.78 : 1.25;
      key.intensity = enabled ? 1.15 : 2.2;
      fill.intensity = enabled ? 0.55 : 0.9;
      lightMaterial.emissiveIntensity = enabled ? 1.3 : 2.2;
      scene.background.set(enabled ? 0x030910 : 0x08121a);
      scene.fog.color.set(enabled ? 0x061019 : 0x0a151d);
    },
  };
}
