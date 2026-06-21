import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { seededRandom } from '../../utils/geometry';

function DustField() {
  const pointsRef = useRef<THREE.Points>(null);
  const running = useTBMStore((state) => state.running && state.mode === 'BORING');
  const random = useMemo(() => seededRandom(40319), []);
  const positions = useMemo(() => {
    const array = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i += 1) {
      array[i * 3] = 1.8 + random() * 7.2;
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 5.5;
      array[i * 3 + 1] = Math.cos(angle) * radius;
      array[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return array;
  }, [random]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.x = clock.elapsedTime * 0.018;
    pointsRef.current.position.x = Math.sin(clock.elapsedTime * 0.38) * 0.16;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#b6a38e"
        size={running ? 0.075 : 0.035}
        transparent
        opacity={running ? 0.25 : 0.09}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function WaterIngressEffect() {
  const visible = useTBMStore(
    (state) =>
      state.overlays.waterIngress ||
      state.faults.includes('water-ingress') ||
      state.faults.includes('pump-failure'),
  );
  const severe = useTBMStore((state) => state.faults.includes('pump-failure'));
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const random = useMemo(() => seededRandom(82911), []);
  const droplets = useMemo(
    () =>
      Array.from({ length: 90 }, () => ({
        x: 5.5 + random() * 3.2,
        y: -0.5 + random() * 5.6,
        z: (random() > 0.5 ? 1 : -1) * (4.7 + random() * 1.1),
        offset: random() * 7,
        size: 0.025 + random() * 0.055,
      })),
    [random],
  );
  const temp = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!dropletsRef.current || !visible) return;
    droplets.forEach((drop, index) => {
      const fall = (clock.elapsedTime * (severe ? 2.2 : 1.3) + drop.offset) % 6.4;
      temp.position.set(drop.x, drop.y - fall, drop.z);
      temp.scale.set(drop.size, drop.size * 3.5, drop.size);
      temp.rotation.set(0, 0, 0);
      temp.updateMatrix();
      dropletsRef.current?.setMatrixAt(index, temp.matrix);
    });
    dropletsRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!visible) return null;
  return (
    <group>
      <instancedMesh ref={dropletsRef} args={[undefined, undefined, droplets.length]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#55c9ff" transparent opacity={0.72} depthWrite={false} />
      </instancedMesh>
      <mesh position={[6.8, -5.72, 4.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[severe ? 1.6 : 0.8, 42]} />
        <meshPhysicalMaterial
          color="#2d83a3"
          transparent
          opacity={0.34}
          roughness={0.12}
          metalness={0.12}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function GroundPressureField() {
  const enabled = useTBMStore((state) => state.overlays.groundPressure);
  const pressure = useTBMStore((state) => state.telemetry.facePressureBar);
  if (!enabled) return null;
  const normalized = Math.min(1, Math.max(0, (pressure - 1) / 5));
  const color = new THREE.Color('#3eb7ff').lerp(new THREE.Color('#ff4738'), normalized);

  return (
    <group position={[8.25, 0, 0]}>
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} position={[-index * 0.42, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[1.1 + index * 1.2, 1.24 + index * 1.2, 72]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.26 - index * 0.035}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
      <pointLight color={color} intensity={1.4 + normalized * 2.2} distance={12} />
    </group>
  );
}

function AlignmentGuidance() {
  const enabled = useTBMStore((state) => state.overlays.alignment);
  const error = useTBMStore((state) => state.telemetry.alignmentErrorMm);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  if (!enabled) return null;
  const offset = Math.max(-0.9, Math.min(0.9, error / 38));

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('survey-system');
      }}
    >
      <Line
        points={[
          [-29, -0.25, 0],
          [8.5, -0.25, 0],
        ]}
        color="#1ab6ff"
        lineWidth={1.4}
        transparent
        opacity={0.72}
      />
      <Line
        points={[
          [-29, -0.18, 0],
          [8.5, -0.18 + offset * 0.25, offset],
        ]}
        color={Math.abs(error) > 14 ? '#ff4237' : '#71f0ae'}
        lineWidth={2.3}
        transparent
        opacity={0.78}
      />
      <mesh position={[8.52, -0.18 + offset * 0.25, offset]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.22, 0.29, 24]} />
        <meshBasicMaterial color={Math.abs(error) > 14 ? '#ff4237' : '#71f0ae'} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-27.8, -0.18, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshStandardMaterial color="#253d48" emissive="#0d83b7" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function VentilationFlow() {
  const enabled = useTBMStore(
    (state) => state.overlays.ventilation || state.mode === 'RESCUE',
  );
  const flow = useTBMStore((state) => state.telemetry.ventilationFlowPct);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const temp = useMemo(() => new THREE.Object3D(), []);
  const count = 36;

  useFrame(({ clock }) => {
    if (!enabled || !particlesRef.current) return;
    for (let i = 0; i < count; i += 1) {
      const p = (clock.elapsedTime * (flow / 100) * 0.09 + i / count) % 1;
      temp.position.set(-29 + p * 34, 4.58 + Math.sin(i * 1.8) * 0.12, Math.cos(i * 2.1) * 0.18);
      temp.rotation.set(0, 0, -Math.PI / 2);
      temp.scale.setScalar(0.09 + (i % 3) * 0.015);
      temp.updateMatrix();
      particlesRef.current.setMatrixAt(i, temp.matrix);
    }
    particlesRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!enabled) return null;
  return (
    <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
      <coneGeometry args={[1, 2.8, 10]} />
      <meshBasicMaterial color="#4ad8ff" transparent opacity={0.68} depthWrite={false} />
    </instancedMesh>
  );
}

function EvacuationRoute() {
  const enabled = useTBMStore(
    (state) => state.overlays.evacuation || state.mode === 'RESCUE',
  );
  if (!enabled) return null;

  const points: [number, number, number][] = [
    [5.5, -5.63, -3.8],
    [-4.5, -5.63, -3.8],
    [-12, -5.63, 2.8],
    [-18.4, -5.63, 3.48],
  ];

  return (
    <group>
      <Line points={points} color="#42e58f" lineWidth={4.2} transparent opacity={0.88} />
      {Array.from({ length: 11 }, (_, index) => {
        const x = 4 - index * 2;
        return (
          <mesh key={index} position={[x, -5.51, index > 5 ? 2.8 : -3.8]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.13, 0.45, 12]} />
            <meshBasicMaterial color="#42e58f" />
          </mesh>
        );
      })}
    </group>
  );
}

function SparkBurst() {
  const visible = useTBMStore(
    (state) => state.faults.includes('torque-spike') || state.telemetry.cutterheadTorqueMNm > 9,
  );
  const pointsRef = useRef<THREE.Points>(null);
  const random = useMemo(() => seededRandom(99101), []);
  const positions = useMemo(() => {
    const array = new Float32Array(72 * 3);
    for (let i = 0; i < 72; i += 1) {
      array[i * 3] = random() * 1.6;
      array[i * 3 + 1] = (random() - 0.5) * 1.5;
      array[i * 3 + 2] = (random() - 0.5) * 1.5;
    }
    return array;
  }, [random]);

  useFrame(({ clock }) => {
    if (!pointsRef.current || !visible) return;
    pointsRef.current.rotation.x = clock.elapsedTime * 5;
    pointsRef.current.scale.setScalar(0.8 + ((clock.elapsedTime * 3) % 1) * 1.7);
  });

  if (!visible) return null;
  return (
    <points ref={pointsRef} position={[8.6, 3.6, -3.6]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffb329" size={0.09} transparent opacity={0.86} depthWrite={false} />
    </points>
  );
}

export function Effects() {
  return (
    <group>
      <DustField />
      <WaterIngressEffect />
      <GroundPressureField />
      <AlignmentGuidance />
      <VentilationFlow />
      <EvacuationRoute />
      <SparkBurst />
    </group>
  );
}
