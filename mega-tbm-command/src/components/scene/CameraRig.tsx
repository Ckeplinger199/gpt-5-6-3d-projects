import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { ElementRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import type { CameraPreset } from '../../types/simulator';

interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

const CAMERA_POSES: Record<Exclude<CameraPreset, 'cinematic' | 'conveyor-follow'>, CameraPose> = {
  overview: { position: [22.5, 12.5, 26.5], target: [-3.5, -0.4, 0], fov: 51 },
  'cutterhead-front': { position: [18.5, 1.2, 1.5], target: [8.8, 0, 0], fov: 43 },
  'face-closeup': { position: [14.5, 4.8, 8.5], target: [8.7, 0, 0], fov: 38 },
  'shield-jacks': { position: [5.7, 5.2, 11.4], target: [1.4, 0, 0], fov: 43 },
  'segment-erector': { position: [2.2, 1.3, 10.2], target: [0.15, 0, 0], fov: 42 },
  'rear-gantry': { position: [-27.5, -0.4, 0.5], target: [-10, -0.5, 0], fov: 54 },
  'lining-inspection': { position: [-15.2, 2.6, 8.2], target: [-13.2, 0, 0], fov: 44 },
  'technical-cutaway': { position: [10.5, 15.5, 20.5], target: [0.4, -0.4, 0], fov: 46 },
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}

export function CameraRig() {
  const selectedCamera = useTBMStore((state) => state.selectedCamera);
  const cameraRevision = useTBMStore((state) => state.cameraRevision);
  const { camera: baseCamera, size } = useThree();
  const camera = baseCamera as THREE.PerspectiveCamera;
  const reducedMotion = usePrefersReducedMotion();
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null);
  const transition = useRef(1);
  const motionTime = useRef(0);
  const startPosition = useRef(new THREE.Vector3());
  const startTarget = useRef(new THREE.Vector3());
  const destinationPosition = useRef(new THREE.Vector3());
  const destinationTarget = useRef(new THREE.Vector3());
  const desiredFov = useRef(48);
  const movingTarget = useRef(new THREE.Vector3());
  const movingPosition = useRef(new THREE.Vector3());

  useEffect(() => {
    transition.current = 0;
    startPosition.current.copy(camera.position);
    startTarget.current.copy(controlsRef.current?.target ?? new THREE.Vector3());

    if (selectedCamera === 'cinematic' || selectedCamera === 'conveyor-follow') return;
    const pose = CAMERA_POSES[selectedCamera];
    const basePosition = movingPosition.current.set(...pose.position);
    const baseTarget = movingTarget.current.set(...pose.target);
    const portraitScale = size.height > size.width ? 1.28 : 1;
    const compactScale = size.width < 560 ? 1.18 : size.width < 1100 ? 1.08 : size.width < 1360 ? 1.1 : 1;
    const shortScale = size.height < 520 ? 1.12 : 1;
    const distanceScale = portraitScale * compactScale * shortScale;

    destinationTarget.current.copy(baseTarget);
    destinationPosition.current
      .copy(basePosition)
      .sub(baseTarget)
      .multiplyScalar(distanceScale)
      .add(baseTarget);
    desiredFov.current = (pose.fov ?? 48) + (size.width < 560 ? 4 : size.width < 1100 ? 2 : 0);
  }, [camera, cameraRevision, selectedCamera, size.height, size.width]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    motionTime.current += Math.min(delta, 0.1);

    if (selectedCamera === 'cinematic') {
      const t = reducedMotion ? 0.75 : motionTime.current * 0.1;
      const radius = 20 + Math.sin(t * 0.7) * 3;
      camera.position.set(
        -4 + Math.cos(t) * radius,
        7.5 + Math.sin(t * 0.63) * 5.2,
        Math.sin(t) * radius,
      );
      movingTarget.current.set(-4 + Math.sin(t * 0.5) * 5, -0.4, 0);
      controls.target.lerp(movingTarget.current, reducedMotion ? 1 : 0.08);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 50, reducedMotion ? 1 : 0.06);
      camera.updateProjectionMatrix();
      controls.enabled = false;
      controls.update();
      return;
    }

    if (selectedCamera === 'conveyor-follow') {
      const travel = reducedMotion ? 8 : (motionTime.current * 2.25) % 23;
      const x = 1.5 - travel;
      movingTarget.current.set(x - 4, -3.25, 0.15);
      movingPosition.current.set(x, -1.55, 4.4);
      const positionBlend = reducedMotion ? 1 : 1 - Math.exp(-2.2 * delta);
      const targetBlend = reducedMotion ? 1 : 1 - Math.exp(-2.8 * delta);
      camera.position.lerp(movingPosition.current, positionBlend);
      controls.target.lerp(movingTarget.current, targetBlend);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 50, reducedMotion ? 1 : 0.08);
      camera.updateProjectionMatrix();
      controls.enabled = false;
      controls.update();
      return;
    }

    controls.enabled = true;
    if (transition.current < 1) {
      const duration = reducedMotion ? 0.12 : 1.15;
      transition.current = Math.min(1, transition.current + delta / duration);
      const eased = 1 - Math.pow(1 - transition.current, 3);
      camera.position.lerpVectors(startPosition.current, destinationPosition.current, eased);
      controls.target.lerpVectors(startTarget.current, destinationTarget.current, eased);
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov.current, reducedMotion ? 1 : 0.12);
      camera.updateProjectionMatrix();
      controls.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.075}
      minDistance={2.8}
      maxDistance={82}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI * 0.94}
      screenSpacePanning
      target={[-5.5, -0.3, 0]}
    />
  );
}
