import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { seededRandom } from '../../utils/geometry';

interface CutterDatum {
  radius: number;
  angle: number;
  size: number;
  phase: number;
}

function CutterDisc({ datum, index }: { datum: CutterDatum; index: number }) {
  const wear = useTBMStore((state) => state.telemetry.cutterWearPct);
  const wearOverlay = useTBMStore((state) => state.overlays.cutterWear);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const localWear = Math.min(100, wear * (0.72 + datum.phase * 0.62) + (index % 9 === 0 ? 12 : 0));
  const color = useMemo(() => {
    if (!wearOverlay) return new THREE.Color('#8d969b');
    return new THREE.Color('#3cc8ff').lerp(new THREE.Color('#ff352f'), localWear / 100);
  }, [localWear, wearOverlay]);

  return (
    <group
      position={[
        0.38,
        Math.cos(datum.angle) * datum.radius,
        Math.sin(datum.angle) * datum.radius,
      ]}
      rotation={[datum.angle, 0, 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('cutterhead');
      }}
    >
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[datum.size, datum.size * 0.92, 0.23, 20]} />
        <meshStandardMaterial
          color={color}
          metalness={0.82}
          roughness={0.3}
          emissive={wearOverlay ? color : '#000000'}
          emissiveIntensity={wearOverlay ? 0.7 : 0}
        />
      </mesh>
      <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[datum.size * 1.38, datum.size * 1.22, 0.16, 16]} />
        <meshStandardMaterial color="#31383c" metalness={0.75} roughness={0.38} />
      </mesh>
    </group>
  );
}

function RotatingCutterhead() {
  const groupRef = useRef<THREE.Group>(null);
  const rpm = useTBMStore((state) => state.telemetry.cutterheadRpm);
  const mode = useTBMStore((state) => state.mode);
  const torqueOverlay = useTBMStore((state) => state.overlays.torqueLoad);
  const torque = useTBMStore((state) => state.telemetry.cutterheadTorqueMNm);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  const cutters = useMemo(() => {
    const random = seededRandom(8024);
    const rings = [1.1, 2.2, 3.25, 4.25, 5.15];
    const counts = [5, 7, 9, 11, 15];
    const data: CutterDatum[] = [];
    rings.forEach((radius, ringIndex) => {
      for (let i = 0; i < counts[ringIndex]; i += 1) {
        data.push({
          radius,
          angle: (i / counts[ringIndex]) * Math.PI * 2 + ringIndex * 0.31,
          size: ringIndex > 2 ? 0.23 : 0.2,
          phase: random(),
        });
      }
    });
    return data;
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x += (rpm * Math.PI * 2 * delta) / 60;
  });

  const torqueColor = useMemo(
    () => new THREE.Color('#3bc7ff').lerp(new THREE.Color('#ff392d'), Math.min(1, torque / 10)),
    [torque],
  );

  return (
    <group ref={groupRef} position={[8.93, 0, 0]}>
      <mesh
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        onClick={(event) => {
          event.stopPropagation();
          selectSubsystem('cutterhead');
        }}
      >
        <torusGeometry args={[5.18, 0.62, 18, 96]} />
        <meshStandardMaterial color="#df8917" metalness={0.66} roughness={0.42} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.16, 0, 0]} castShadow>
        <torusGeometry args={[3.15, 0.28, 14, 72]} />
        <meshStandardMaterial color="#b9640f" metalness={0.63} roughness={0.46} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[1.05, 1.28, 0.72, 40]} />
        <meshStandardMaterial color="#ef9b20" metalness={0.68} roughness={0.36} />
      </mesh>
      <mesh position={[0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.34, 30]} />
        <meshStandardMaterial color="#3a4247" metalness={0.86} roughness={0.24} />
      </mesh>

      {Array.from({ length: 8 }, (_, index) => {
        const angle = index * (Math.PI / 4);
        return (
          <group key={angle} rotation={[angle, 0, 0]}>
            <mesh position={[-0.03, 3.15, 0]} castShadow>
              <boxGeometry args={[0.5, 5.15, 0.66]} />
              <meshStandardMaterial color={index % 2 ? '#d77812' : '#f0a122'} metalness={0.62} roughness={0.43} />
            </mesh>
            <mesh position={[0.28, 5.13, 0.42]} rotation={[0.25, 0.1, 0]} castShadow>
              <boxGeometry args={[0.36, 0.76, 0.34]} />
              <meshStandardMaterial color="#c8d0d2" metalness={0.8} roughness={0.28} />
            </mesh>
            <mesh position={[0.04, 2.7, 0]}>
              <boxGeometry args={[0.7, 1.35, 1.28]} />
              <meshStandardMaterial color="#23292c" metalness={0.45} roughness={0.66} />
            </mesh>
          </group>
        );
      })}

      {cutters.map((datum, index) => (
        <CutterDisc key={`${datum.radius}-${datum.angle}`} datum={datum} index={index} />
      ))}

      {torqueOverlay && (
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[5.95, 0.105, 10, 96, Math.PI * 1.78]} />
            <meshBasicMaterial
              color={torqueColor}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[6.16, 0.035, 8, 96, Math.PI * 1.34]} />
            <meshBasicMaterial color={torqueColor} transparent opacity={0.42} depthWrite={false} />
          </mesh>
        </group>
      )}

      {mode === 'INSPECTION' && (
        <Html position={[0.7, 5.8, 1.1]} distanceFactor={12} transform sprite>
          <div className="scene-callout">CUTTERHEAD · Ø 11.8 m</div>
        </Html>
      )}
    </group>
  );
}

export function Cutterhead() {
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  return (
    <group>
      <group position={[inspection ? -0.25 : 0, 0, 0]}>
        <RotatingCutterhead />
      </group>

      <group
        position={[inspection ? 7.15 : 7.62, inspection ? 0.45 : 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          selectSubsystem('main-bearing');
        }}
      >
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[4.55, 0.58, 22, 96]} />
          <meshStandardMaterial color="#475157" metalness={0.86} roughness={0.27} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[3.15, 3.15, 0.7, 64, 1, true]} />
          <meshStandardMaterial color="#353d42" metalness={0.78} roughness={0.33} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 12 }, (_, index) => {
          const angle = index * (Math.PI / 6);
          return (
            <mesh
              key={angle}
              position={[
                -0.15,
                Math.cos(angle) * 4.6,
                Math.sin(angle) * 4.6,
              ]}
              rotation={[angle, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.2, 0.2, 0.7, 12]} />
              <meshStandardMaterial color="#252a2d" metalness={0.72} roughness={0.42} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
