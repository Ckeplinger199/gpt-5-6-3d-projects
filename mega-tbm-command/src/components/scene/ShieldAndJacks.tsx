import { Html, Line } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { makeMetalTexture } from '../../utils/textures';

function HydraulicJack({ angle, index }: { angle: number; index: number }) {
  const extension = useTBMStore((state) => state.telemetry.jackExtension);
  const thrust = useTBMStore((state) => state.telemetry.thrustForceMN);
  const vectors = useTBMStore((state) => state.overlays.thrustVectors);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const radius = 4.58;
  const y = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const differential = 0.91 + Math.sin(angle * 3 + index) * 0.055;
  const rodLength = 0.72 + extension * 1.55 * differential;
  const vectorLength = 1.5 + (thrust / 120) * 2.15 * differential;

  return (
    <group
      position={[0, y, z]}
      rotation={[angle, 0, 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('thrust-jacks');
      }}
    >
      <mesh position={[2.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.25, 0.29, 2.05, 18]} />
        <meshStandardMaterial color="#d19a24" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh
        position={[1.12 - rodLength / 2, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[1, rodLength, 1]}
        castShadow
      >
        <cylinderGeometry args={[0.145, 0.145, 1, 18]} />
        <meshStandardMaterial color="#c8d1d4" metalness={0.9} roughness={0.17} />
      </mesh>
      <mesh position={[0.32 - rodLength, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.34, 0.18, 20]} />
        <meshStandardMaterial color="#3c454a" metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[2.45, 0.32, 0]}>
        <boxGeometry args={[0.5, 0.22, 0.35]} />
        <meshStandardMaterial color="#2f373b" metalness={0.52} roughness={0.54} />
      </mesh>
      {vectors && (
        <group>
          <Line
            points={[
              [2.6, 0, 0],
              [2.6 - vectorLength, 0, 0],
            ]}
            color={thrust > 92 ? '#ff4c3f' : '#49c9ff'}
            lineWidth={2.2}
            transparent
            opacity={0.86}
          />
          <mesh position={[2.52 - vectorLength, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.11, 0.34, 12]} />
            <meshBasicMaterial color={thrust > 92 ? '#ff4c3f' : '#49c9ff'} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function OperatorCabin() {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  return (
    <group
      position={[2.7, 2.15, -2.4]}
      rotation={[0, 0.08, 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('shield');
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[2.45, 2.15, 2.4]} />
        <meshStandardMaterial color="#d9ddd9" metalness={0.22} roughness={0.58} />
      </mesh>
      <mesh position={[1.24, 0.35, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.45, 0.82]} />
        <meshStandardMaterial
          color="#133a4b"
          emissive={rescue ? '#8b0710' : '#0c7aa2'}
          emissiveIntensity={rescue ? 2 : 0.8}
          metalness={0.3}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0.1, -0.78, 1.22]}>
        <boxGeometry args={[1.3, 0.3, 0.12]} />
        <meshStandardMaterial color="#2a3338" metalness={0.5} roughness={0.45} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[-0.45 + i * 0.22, -0.75, 1.31]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshBasicMaterial color={i === 4 && rescue ? '#ff2732' : i % 2 ? '#55d6ff' : '#55e391'} />
        </mesh>
      ))}
    </group>
  );
}

export function ShieldAndJacks() {
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const metalTexture = useMemo(() => makeMetalTexture(), []);

  return (
    <group>
      <group
        position={[inspection ? 0 : 0, inspection ? 0.7 : 0, inspection ? -0.45 : 0]}
        onClick={(event) => {
          event.stopPropagation();
          selectSubsystem('shield');
        }}
      >
        <mesh position={[4.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry
            args={[6.08, 6.08, 8.25, 96, 1, true, -Math.PI * 0.12, Math.PI * 1.55]}
          />
          <meshStandardMaterial
            map={metalTexture}
            color={rescue ? '#6b4b4d' : '#77838a'}
            metalness={0.74}
            roughness={0.37}
            transparent
            opacity={inspection ? 0.2 : 0.72}
            depthWrite={!inspection}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0.34, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[5.86, 0.23, 16, 96]} />
          <meshStandardMaterial color="#414a4f" metalness={0.76} roughness={0.35} />
        </mesh>
        <mesh position={[7.95, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[5.89, 0.29, 18, 96]} />
          <meshStandardMaterial color="#3f484d" metalness={0.78} roughness={0.33} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const angle = i * (Math.PI / 4);
          return (
            <mesh
              key={angle}
              position={[5.7, Math.cos(angle) * 4.45, Math.sin(angle) * 4.45]}
              rotation={[angle, 0, 0]}
              castShadow
            >
              <boxGeometry args={[3.25, 0.34, 0.42]} />
              <meshStandardMaterial color="#59646a" metalness={0.68} roughness={0.4} />
            </mesh>
          );
        })}
      </group>

      <group
        onClick={(event) => {
          event.stopPropagation();
          selectSubsystem('face-chamber');
        }}
      >
        <mesh position={[7.72, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[4.95, 64]} />
          <meshPhysicalMaterial
            color="#5c4937"
            transparent
            opacity={inspection ? 0.18 : 0.3}
            transmission={inspection ? 0.28 : 0}
            roughness={0.7}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[7.58, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[4.95, 0.14, 12, 64]} />
          <meshStandardMaterial color="#bd7a1c" metalness={0.6} roughness={0.46} />
        </mesh>
      </group>

      <OperatorCabin />

      <group position={[0, 0, 0]}>
        {Array.from({ length: 12 }, (_, index) => (
          <HydraulicJack key={index} angle={(index / 12) * Math.PI * 2} index={index} />
        ))}
      </group>

      <group position={[3.05, 0, 0]}>
        {Array.from({ length: 6 }, (_, i) => {
          const angle = i * (Math.PI / 3) + 0.25;
          return (
            <mesh
              key={i}
              position={[0, Math.cos(angle) * 5.42, Math.sin(angle) * 5.42]}
              rotation={[angle, 0, Math.PI / 2]}
            >
              <torusGeometry args={[0.27, 0.055, 8, 24]} />
              <meshStandardMaterial color={i % 2 ? '#db4e36' : '#2b9ac4'} metalness={0.38} roughness={0.56} />
            </mesh>
          );
        })}
      </group>

      {inspection && (
        <Html position={[4.5, 6.5, -1.1]} transform sprite distanceFactor={13}>
          <div className="scene-callout">ARTICULATED SHIELD · CUTAWAY</div>
        </Html>
      )}
    </group>
  );
}
