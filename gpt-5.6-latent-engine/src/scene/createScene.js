import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createScene(container) {
  if (!container) throw new Error('A DOM container is required.');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#030711');
  scene.fog = new THREE.FogExp2('#030711', 0.0085);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.08, 260);
  camera.position.set(0, 23, 49);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
  } catch (error) {
    throw new Error(`WebGL initialization failed: ${error.message}`);
  }

  const pixelRatioCap = window.innerWidth <= 760 ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = false;
  renderer.domElement.className = 'webgl-canvas';
  renderer.domElement.tabIndex = 0;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = true;
  controls.panSpeed = 0.55;
  controls.rotateSpeed = 0.42;
  controls.zoomSpeed = 0.65;
  controls.minDistance = 5;
  controls.maxDistance = 118;
  controls.maxPolarAngle = Math.PI * 0.94;
  controls.target.set(0, 0, 0);

  return { scene, camera, renderer, controls };
}
