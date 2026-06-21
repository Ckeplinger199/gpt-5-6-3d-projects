import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { createAnnularSegmentGeometry } from '../../utils/geometry';
import { makeConcreteTexture, makeHazardTexture } from '../../utils/textures';

const SEGMENT_COUNT = 8;

function easeInOut(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function SegmentErector() {
  const progress = useTBMStore((state) => state.telemetry.ringBuildProgress);
  const groutProgress = useTBMStore((state) => state.telemetry.groutProgress);
  const mode = useTBMStore((state) => state.mode);
  const overlay = useTBMStore((state) => state.overlays.ringProgress);
  const inspection = mode === 'INSPECTION';
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const rotorRef = useRef<THREE.Group>(null);
  const carrierRef = useRef<THREE.Group>(null);
  const clampRef = useRef<THREE.Group>(null);

  const segmentGeometry = useMemo(
    () => createAnnularSegmentGeometry(5.25, 5.78, 1.5, Math.PI / 4 - 0.045),
    [],
  );
  const concreteTexture = useMemo(() => makeConcreteTexture(), []);
  const hazardTexture = useMemo(() => makeHazardTexture(), []);
  const installedMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#bcc0c1',
        map: concreteTexture,
        roughness: 0.86,
        metalness: 0.03,
      }),
    [concreteTexture],
  );
  const carriedMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d4d7d6',
        map: concreteTexture,
        roughness: 0.78,
        metalness: 0.03,
        emissive: overlay ? '#39b9d5' : '#000000',
        emissiveIntensity: overlay ? 0.38 : 0,
      }),
    [concreteTexture, overlay],
  );

  const installedCount = Math.min(SEGMENT_COUNT, Math.floor(progress * SEGMENT_COUNT + 0.0001));
  const activeIndex = Math.min(SEGMENT_COUNT - 1, installedCount);
  const segmentPhase = progress > 0 ? (progress * SEGMENT_COUNT) % 1 : 0;

  useFrame((_, delta) => {
    if (!rotorRef.current || !carrierRef.current || !clampRef.current) return;
    const pickAngle = Math.PI;
    const targetAngle = activeIndex * (Math.PI * 2 / SEGMENT_COUNT);
    let desiredAngle = pickAngle;
    let radialOffset = -1.05;

    if (mode === 'RING_BUILD') {
      if (segmentPhase < 0.18) {
        desiredAngle = pickAngle;
        radialOffset = -1.05 + easeInOut(segmentPhase / 0.18) * 0.32;
      } else if (segmentPhase < 0.72) {
        const travel = easeInOut((segmentPhase - 0.18) / 0.54);
        let deltaAngle = targetAngle - pickAngle;
        while (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
        while (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
        desiredAngle = pickAngle + deltaAngle * travel;
        radialOffset = -0.73;
      } else {
        desiredAngle = targetAngle;
        radialOffset = -0.73 + easeInOut((segmentPhase - 0.72) / 0.24) * 0.73;
      }
    } else {
      desiredAngle = inspection ? Math.PI * 0.18 : Math.PI;
      radialOffset = -0.72;
    }

    rotorRef.current.rotation.x = THREE.MathUtils.damp(
      rotorRef.current.rotation.x,
      desiredAngle,
      7,
      delta,
    );
    carrierRef.current.position.y = THREE.MathUtils.damp(
      carrierRef.current.position.y,
      radialOffset,
      9,
      delta,
    );
    clampRef.current.scale.z = THREE.MathUtils.damp(
      clampRef.current.scale.z,
      mode === 'RING_BUILD' && segmentPhase > 0.84 ? 0.58 : 1,
      12,
      delta,
    );
  });

  const showCarriedSegment = mode === 'RING_BUILD' && progress > 0 && installedCount < SEGMENT_COUNT;

  return (
    <group
      position={[inspection ? -0.25 : 0.16, inspection ? 0.25 : 0, inspection ? 0.2 : 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('segment-erector');
      }}
    >
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[4.48, 0.23, 16, 96]} />
        <meshStandardMaterial color="#e39a1d" metalness={0.62} roughness={0.42} />
      </mesh>
      <mesh position={[0.2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[4.04, 0.11, 12, 80]} />
        <meshStandardMaterial color="#4b5459" metalness={0.78} roughness={0.32} />
      </mesh>

      <group ref={rotorRef}>
        <mesh position={[0.1, 2.25, 0]} castShadow>
          <boxGeometry args={[0.56, 4.65, 0.68]} />
          <meshStandardMaterial color="#d68617" metalness={0.58} roughness={0.44} />
        </mesh>
        <mesh position={[0.1, 4.16, 0]} castShadow>
          <boxGeometry args={[0.82, 0.92, 1.14]} />
          <meshStandardMaterial color="#4a5358" metalness={0.72} roughness={0.35} />
        </mesh>
        <mesh position={[0.39, 2.1, 0.37]}>
          <boxGeometry args={[0.08, 3.2, 0.08]} />
          <meshStandardMaterial color="#d6e0e3" metalness={0.82} roughness={0.26} />
        </mesh>
        <group ref={carrierRef}>
          <group ref={clampRef}>
            <mesh position={[0.18, 5.12, 0]}>
              <boxGeometry args={[0.34, 0.48, 1.58]} />
              <meshStandardMaterial map={hazardTexture} metalness={0.35} roughness={0.55} />
            </mesh>
            <mesh position={[0.18, 5.38, 0.58]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
              <meshStandardMaterial color="#333b3f" metalness={0.7} roughness={0.38} />
            </mesh>
            <mesh position={[0.18, 5.38, -0.58]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
              <meshStandardMaterial color="#333b3f" metalness={0.7} roughness={0.38} />
            </mesh>
          </group>
          {showCarriedSegment && (
            <mesh geometry={segmentGeometry} material={carriedMaterial} castShadow receiveShadow />
          )}
        </group>
      </group>

      {mode === 'RING_BUILD' && (
        <group position={[-0.62, 0, 0]}>
          {Array.from({ length: installedCount }, (_, index) => (
            <mesh
              key={index}
              geometry={segmentGeometry}
              material={installedMaterial}
              rotation={[index * (Math.PI * 2 / SEGMENT_COUNT), 0, 0]}
              castShadow
              receiveShadow
            />
          ))}
          {overlay && Array.from({ length: SEGMENT_COUNT }, (_, index) => (
            <mesh
              key={`ghost-${index}`}
              geometry={segmentGeometry}
              rotation={[index * (Math.PI * 2 / SEGMENT_COUNT), 0, 0]}
            >
              <meshBasicMaterial
                color={index < installedCount ? '#39d8a2' : index === activeIndex ? '#48c9ff' : '#61727b'}
                transparent
                opacity={index < installedCount ? 0.18 : 0.08}
                wireframe
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      <group position={[-1.35, 0, 0]}>
        {[0, 1, 2].map((index) => (
          <mesh
            key={index}
            geometry={segmentGeometry}
            material={installedMaterial}
            rotation={[Math.PI + (index - 1) * 0.025, 0, 0]}
            position={[-index * 0.22, -index * 0.04, 0]}
            castShadow
          />
        ))}
      </group>

      {groutProgress > 0.02 && (
        <mesh position={[-0.88, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[5.96, 0.105 + groutProgress * 0.08, 10, 96]} />
          <meshStandardMaterial
            color="#4ec5a4"
            emissive="#28a98b"
            emissiveIntensity={0.25 + groutProgress * 0.55}
            transparent
            opacity={0.14 + groutProgress * 0.34}
            depthWrite={false}
          />
        </mesh>
      )}

      {inspection && (
        <Html position={[0.5, 5.15, 1.3]} transform sprite distanceFactor={12}>
          <div className="scene-callout">SEGMENT ERECTOR · 360°</div>
        </Html>
      )}
    </group>
  );
}
