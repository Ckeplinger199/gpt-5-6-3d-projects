import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { createHelixCurve, seededRandom } from '../../utils/geometry';
import { makeBeltTexture } from '../../utils/textures';

const screwParticleCount = 34;
const beltParticleCount = 78;

function ScrewConveyor() {
  const helixRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const conveyorSpeed = useTBMStore((state) => state.telemetry.conveyorSpeedPct);
  const faults = useTBMStore((state) => state.faults);
  const flowOverlay = useTBMStore((state) => state.overlays.materialFlow);
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const helixCurve = useMemo(() => createHelixCurve(6.8, 0.67, 8.5), []);
  const helixGeometry = useMemo(() => new THREE.TubeGeometry(helixCurve, 280, 0.075, 8, false), [helixCurve]);
  const random = useMemo(() => seededRandom(17841), []);
  const particleData = useMemo(
    () => Array.from({ length: screwParticleCount }, () => ({ offset: random(), size: 0.07 + random() * 0.11, radial: random() * 0.3 })),
    [random],
  );
  const temp = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, delta) => {
    const jammed = faults.includes('conveyor-jam');
    const speed = jammed ? 0.02 : conveyorSpeed / 100;
    if (helixRef.current) helixRef.current.rotation.x -= speed * delta * 4.6;
    if (!particlesRef.current) return;

    particleData.forEach((particle, index) => {
      const p = (clock.elapsedTime * speed * 0.12 + particle.offset) % 1;
      const x = 3.25 - p * 6.5;
      const angle = p * Math.PI * 17 + particle.offset * Math.PI * 2;
      temp.position.set(x, Math.cos(angle) * particle.radial, Math.sin(angle) * particle.radial);
      temp.rotation.set(angle, p * 5, angle * 0.6);
      const scale = particle.size * (flowOverlay ? 1.12 : 1);
      temp.scale.setScalar(scale);
      temp.updateMatrix();
      particlesRef.current?.setMatrixAt(index, temp.matrix);
    });
    particlesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      position={[4.45, -2.28, 0.55]}
      rotation={[0, 0, -0.08]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('screw-conveyor');
      }}
    >
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.96, 0.96, 7.1, 30, 1, true]} />
        <meshStandardMaterial
          color="#59666c"
          metalness={0.72}
          roughness={0.33}
          transparent
          opacity={inspection ? 0.17 : 0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <group ref={helixRef}>
        <mesh geometry={helixGeometry} castShadow>
          <meshStandardMaterial color="#d09124" metalness={0.74} roughness={0.31} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 6.85, 14]} />
          <meshStandardMaterial color="#646f74" metalness={0.82} roughness={0.25} />
        </mesh>
      </group>
      <instancedMesh ref={particlesRef} args={[undefined, undefined, screwParticleCount]} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={flowOverlay ? '#b66d28' : '#76543d'}
          emissive={flowOverlay ? '#6d2e08' : '#000000'}
          emissiveIntensity={flowOverlay ? 0.42 : 0}
          roughness={0.96}
        />
      </instancedMesh>
      <mesh position={[-3.78, -0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[1.12, 1.5, 28, 1, true]} />
        <meshStandardMaterial color="#495359" metalness={0.66} roughness={0.39} side={THREE.DoubleSide} />
      </mesh>
      {inspection && (
        <Html position={[-0.5, 1.1, 0.8]} transform sprite distanceFactor={11}>
          <div className="scene-callout">PRESSURE SCREW · VARIABLE SPEED</div>
        </Html>
      )}
    </group>
  );
}

function BeltMuck() {
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const conveyorSpeed = useTBMStore((state) => state.telemetry.conveyorSpeedPct);
  const faults = useTBMStore((state) => state.faults);
  const buildup = useTBMStore((state) => state.telemetry.muckBuildup);
  const flowOverlay = useTBMStore((state) => state.overlays.materialFlow);
  const random = useMemo(() => seededRandom(79013), []);
  const data = useMemo(
    () =>
      Array.from({ length: beltParticleCount }, () => ({
        offset: random() * 26,
        z: (random() - 0.5) * 1.36,
        size: 0.07 + random() * 0.16,
        roll: random() * Math.PI * 2,
      })),
    [random],
  );
  const temp = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const jammed = faults.includes('conveyor-jam');
    const travelSpeed = jammed ? 0.015 : (conveyorSpeed / 100) * 2.5;
    data.forEach((particle, index) => {
      let x = 0.7 - ((clock.elapsedTime * travelSpeed + particle.offset) % 26);
      if (jammed && index < Math.floor(buildup * 28)) {
        x = 0.62 - (index % 8) * 0.14 - Math.floor(index / 8) * 0.05;
      }
      const y = -3.42 + particle.size * 0.35 + Math.sin(clock.elapsedTime * 3 + index) * 0.012;
      temp.position.set(x, y, particle.z);
      temp.rotation.set(particle.roll + clock.elapsedTime * travelSpeed, particle.roll * 0.6, particle.roll);
      const scale = particle.size * (jammed && x > -1 ? 1.4 : 1);
      temp.scale.set(scale * 1.3, scale * 0.75, scale);
      temp.updateMatrix();
      particlesRef.current?.setMatrixAt(index, temp.matrix);
    });
    particlesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={particlesRef} args={[undefined, undefined, beltParticleCount]} castShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={flowOverlay ? '#a15d27' : '#674b3a'}
        emissive={flowOverlay ? '#4c2108' : '#000000'}
        emissiveIntensity={flowOverlay ? 0.34 : 0}
        roughness={0.96}
      />
    </instancedMesh>
  );
}

function BeltConveyor() {
  const beltTexture = useMemo(() => makeBeltTexture(), []);
  const conveyorSpeed = useTBMStore((state) => state.telemetry.conveyorSpeedPct);
  const faults = useTBMStore((state) => state.faults);
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  useEffect(() => () => beltTexture.dispose(), [beltTexture]);
  useFrame((_, delta) => {
    const jammed = faults.includes('conveyor-jam');
    beltTexture.offset.x -= delta * (jammed ? 0 : conveyorSpeed / 100) * 0.65;
  });

  return (
    <group
      position={[0, 0, 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('belt-conveyor');
      }}
    >
      <mesh position={[-12.2, -3.62, 0]} receiveShadow castShadow>
        <boxGeometry args={[26.2, 0.16, 1.86]} />
        <meshStandardMaterial map={beltTexture} color="#353b3e" metalness={0.12} roughness={0.86} />
      </mesh>
      <mesh position={[-12.2, -3.78, 1.12]}>
        <boxGeometry args={[26.4, 0.14, 0.12]} />
        <meshStandardMaterial color="#d09020" metalness={0.54} roughness={0.48} />
      </mesh>
      <mesh position={[-12.2, -3.78, -1.12]}>
        <boxGeometry args={[26.4, 0.14, 0.12]} />
        <meshStandardMaterial color="#d09020" metalness={0.54} roughness={0.48} />
      </mesh>
      {Array.from({ length: 19 }, (_, index) => {
        const x = 0.4 - index * 1.42;
        return (
          <group key={x} position={[x, -3.8, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 2.15, 16]} />
              <meshStandardMaterial color="#68747a" metalness={0.76} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
              <boxGeometry args={[0.12, 1.05, 2.4]} />
              <meshStandardMaterial color="#4b555a" metalness={0.56} roughness={0.46} />
            </mesh>
          </group>
        );
      })}
      <BeltMuck />
      <mesh position={[0.4, -2.95, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[1.35, 1.75, 32, 1, true]} />
        <meshStandardMaterial
          color="#4f5a60"
          metalness={0.62}
          roughness={0.4}
          transparent={inspection}
          opacity={inspection ? 0.35 : 1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {faults.includes('conveyor-jam') && (
        <group position={[0.18, -3.05, 0]}>
          <pointLight color="#ff3a28" intensity={2.6} distance={5} />
          <mesh position={[0, 0.65, 0]}>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshBasicMaterial color="#ff3528" />
          </mesh>
        </group>
      )}
      {inspection && (
        <Html position={[-9, -2.4, 1.8]} transform sprite distanceFactor={12}>
          <div className="scene-callout">MUCK CONVEYOR · 1,050 t/h CAPACITY</div>
        </Html>
      )}
    </group>
  );
}

export function Conveyors() {
  return (
    <group>
      <ScrewConveyor />
      <BeltConveyor />
    </group>
  );
}
