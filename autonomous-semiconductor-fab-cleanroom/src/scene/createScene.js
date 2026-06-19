import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08121a);
  scene.fog = new THREE.FogExp2(0x0a151d, 0.0125);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.08, 180);
  camera.position.set(25, 18, 27);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    throw new Error(`WebGL renderer creation failed: ${error.message}`);
  }

  renderer.setPixelRatio(globalThis.__FAB_TEST_MODE__ ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !globalThis.__FAB_TEST_MODE__;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = 'fab-canvas';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D semiconductor fabrication cleanroom');
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.target.set(0, 2.4, 0);
  controls.minDistance = 7;
  controls.maxDistance = 68;
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.screenSpacePanning = false;
  controls.update();

  const resize = () => {
    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  return { scene, camera, renderer, controls, resize };
}
