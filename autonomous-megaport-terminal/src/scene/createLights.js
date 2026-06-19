import * as THREE from 'three';

export function createLights(scene, floodlights = []) {
  const hemisphere = new THREE.HemisphereLight(0xcdeaff, 0x35412f, 1.35);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xfff0d4, 2.7);
  sun.position.set(-70, 120, 60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -145;
  sun.shadow.camera.right = 145;
  sun.shadow.camera.top = 115;
  sun.shadow.camera.bottom = -115;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 280;
  sun.shadow.bias = -0.00008;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x90cce3, 0.42);
  fill.position.set(100, 55, -110);
  scene.add(fill);

  function setNight(night) {
    if (night) {
      scene.background.setHex(0x07131d);
      scene.fog.color.setHex(0x0b1b28);
      scene.fog.density = 0.0062;
      hemisphere.intensity = 0.34;
      hemisphere.color.setHex(0x42647c);
      hemisphere.groundColor.setHex(0x071014);
      sun.intensity = 0.22;
      fill.intensity = 0.2;
      for (const light of floodlights) light.intensity = 4.2;
    } else {
      scene.background.setHex(0x8ba7b4);
      scene.fog.color.setHex(0x8ba7b4);
      scene.fog.density = 0.0042;
      hemisphere.intensity = 1.35;
      hemisphere.color.setHex(0xcdeaff);
      hemisphere.groundColor.setHex(0x35412f);
      sun.intensity = 2.7;
      fill.intensity = 0.42;
      for (const light of floodlights) light.intensity = 0;
    }
  }

  return { hemisphere, sun, fill, setNight };
}
