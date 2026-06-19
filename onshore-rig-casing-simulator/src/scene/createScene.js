import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(container) {
  if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
    throw new Error('This browser does not expose a WebGL rendering context.');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x182732);
  scene.fog = new THREE.FogExp2(0x182732, 0.0085);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 420);
  camera.position.set(62, 42, 64);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.id = 'rig-canvas';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D drilling rig scene');
  container.prepend(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(0, 18, 0);
  controls.minDistance = 12;
  controls.maxDistance = 190;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.08;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.update();

  return { scene, camera, renderer, controls };
}
