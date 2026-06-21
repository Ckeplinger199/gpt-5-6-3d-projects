import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { makeHazardTexture } from '../../utils/textures';

function GantryFrame({ x, index }: { x: number; index: number }) {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  return (
    <group
      position={[x, 0, 0]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('gantries');
      }}
    >
      {[-4.45, 4.45].map((z) => (
        <mesh key={z} position={[0, -0.75, z]} castShadow>
          <boxGeometry args={[0.32, 8.55, 0.34]} />
          <meshStandardMaterial color="#d38b1d" metalness={0.54} roughness={0.47} />
        </mesh>
      ))}
      <mesh position={[0, 3.45, 0]} castShadow>
        <boxGeometry args={[0.34, 0.36, 9.25]} />
        <meshStandardMaterial color="#d38b1d" metalness={0.54} roughness={0.47} />
      </mesh>
      <mesh position={[0, -2.58, index % 2 ? 3.0 : -3.0]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.18, 2.25]} />
        <meshStandardMaterial color="#667177" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0, -1.85, index % 2 ? 4.05 : -4.05]}>
        <boxGeometry args={[3.4, 1.45, 0.08]} />
        <meshStandardMaterial color="#bfc8cb" metalness={0.7} roughness={0.33} wireframe />
      </mesh>
      {[-1.48, 1.48].map((offset) => (
        <mesh key={offset} position={[offset, -4.9, -3.8]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.25, 18]} />
          <meshStandardMaterial color="#333a3e" metalness={0.72} roughness={0.41} />
        </mesh>
      ))}
      <group position={[0, 2.92, index % 2 ? -2.4 : 2.4]}>
        <mesh>
          <boxGeometry args={[0.55, 0.14, 0.28]} />
          <meshStandardMaterial
            color="#eef4f5"
            emissive={rescue ? '#ff1f2a' : '#d9f5ff'}
            emissiveIntensity={rescue ? 3.4 : 1.8}
          />
        </mesh>
        <pointLight color={rescue ? '#ff2834' : '#d8f3ff'} intensity={rescue ? 3 : 0.8} distance={7} />
      </group>
    </group>
  );
}

function ServiceModules() {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const pumpFailed = useTBMStore((state) => state.faults.includes('pump-failure'));
  const hazardTexture = useMemo(() => makeHazardTexture(), []);

  return (
    <group>
      <group position={[-5.1, -3.72, 3.38]}>
        <mesh castShadow>
          <boxGeometry args={[3.2, 1.8, 1.95]} />
          <meshStandardMaterial color="#d8ddda" metalness={0.22} roughness={0.58} />
        </mesh>
        <mesh position={[1.62, 0.15, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.2, 0.66]} />
          <meshStandardMaterial color="#183b4a" emissive="#0e7193" emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[0, -0.91, 0.98]}>
          <boxGeometry args={[2.5, 0.16, 0.12]} />
          <meshStandardMaterial map={hazardTexture} />
        </mesh>
      </group>

      <group position={[-10.4, -4.18, -3.45]}>
        {[-0.82, 0.82].map((z, i) => (
          <group key={z} position={[0, 0, z]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.62, 0.62, 2.4, 24]} />
              <meshStandardMaterial
                color={pumpFailed && i === 0 ? '#733b3e' : '#3b788f'}
                metalness={0.45}
                roughness={0.45}
                emissive={pumpFailed && i === 0 ? '#9d111c' : '#000000'}
                emissiveIntensity={pumpFailed && i === 0 ? 1.2 : 0}
              />
            </mesh>
            <mesh position={[0.85, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.24, 0.06, 8, 22]} />
              <meshStandardMaterial color="#b6c0c3" metalness={0.72} roughness={0.33} />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[-14.6, -3.7, 3.35]}>
        {[0, 1].map((i) => (
          <mesh key={i} position={[i * 1.35 - 0.68, 0, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 2.65, 24]} />
            <meshStandardMaterial color="#b9c2c4" metalness={0.28} roughness={0.57} />
          </mesh>
        ))}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[2.8, 0.22, 1.35]} />
          <meshStandardMaterial color="#4b555a" metalness={0.58} roughness={0.42} />
        </mesh>
      </group>

      <group position={[-21.8, -3.45, -3.3]}>
        {[0, 1, 2].map((i) => (
          <group key={i} position={[i * 1.25 - 1.25, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.62, 0.13, 10, 28]} />
              <meshStandardMaterial color={i === 0 ? '#315f76' : i === 1 ? '#b64b38' : '#d1a02b'} metalness={0.43} roughness={0.52} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.7, 16]} />
              <meshStandardMaterial color="#4c565b" metalness={0.73} roughness={0.34} />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[-25.7, -3.4, 3.25]}>
        <mesh castShadow>
          <boxGeometry args={[2.3, 2.1, 2.25]} />
          <meshStandardMaterial color="#5e676b" metalness={0.49} roughness={0.46} />
        </mesh>
        <mesh position={[1.16, 0.22, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.15, 0.78]} />
          <meshStandardMaterial color="#10252d" emissive={rescue ? '#aa1721' : '#1484aa'} emissiveIntensity={1.05} />
        </mesh>
      </group>
    </group>
  );
}

function RescueChamber() {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);
  const beaconRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!beaconRef.current) return;
    beaconRef.current.rotation.y = clock.elapsedTime * 5;
  });

  return (
    <group
      position={[-18.4, -3.55, 3.48]}
      onClick={(event) => {
        event.stopPropagation();
        selectSubsystem('rescue-chamber');
      }}
    >
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.86, 2.35, 10, 24]} />
        <meshStandardMaterial
          color={rescue ? '#e7d6d1' : '#dce4df'}
          metalness={0.22}
          roughness={0.56}
          emissive={rescue ? '#5a090d' : '#000000'}
          emissiveIntensity={rescue ? 0.55 : 0}
        />
      </mesh>
      <mesh position={[1.76, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.58, 32]} />
        <meshStandardMaterial color="#2b3337" metalness={0.67} roughness={0.37} />
      </mesh>
      <mesh position={[1.82, 0.2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.18, 24]} />
        <meshStandardMaterial color="#123943" emissive="#168ca1" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[1.9, 0.22, 0.6]} />
        <meshStandardMaterial color="#2aa66d" emissive={rescue ? '#38d58a' : '#13623e'} emissiveIntensity={rescue ? 1.3 : 0.35} />
      </mesh>
      <group ref={beaconRef} position={[0, 1.03, 0]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.16, 0.22, 16]} />
          <meshBasicMaterial color={rescue ? '#ff2633' : '#28c986'} />
        </mesh>
        {rescue && <pointLight color="#ff2633" intensity={4} distance={7} />}
      </group>
    </group>
  );
}

function UtilityRuns() {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  return (
    <group>
      <group
        onClick={(event) => {
          event.stopPropagation();
          selectSubsystem('ventilation');
        }}
      >
        <mesh position={[-13, 4.58, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.72, 0.72, 31.5, 32, 1, true]} />
          <meshStandardMaterial
            color={rescue ? '#c6c4bc' : '#d6a31f'}
            metalness={0.18}
            roughness={0.72}
            emissive={rescue ? '#691017' : '#000000'}
            emissiveIntensity={rescue ? 0.45 : 0}
            side={THREE.DoubleSide}
          />
        </mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[-28 + i * 2, 4.58, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.73, 0.035, 8, 28]} />
            <meshStandardMaterial color="#776422" metalness={0.42} roughness={0.48} />
          </mesh>
        ))}
      </group>

      {[
        { y: 2.8, z: 5.35, r: 0.16, color: '#338eb0' },
        { y: 2.35, z: 5.42, r: 0.13, color: '#c94c39' },
        { y: 1.95, z: 5.45, r: 0.1, color: '#d8b331' },
        { y: 2.55, z: -5.38, r: 0.18, color: '#5a666c' },
        { y: 2.08, z: -5.4, r: 0.12, color: '#70a75a' },
      ].map((pipe, index) => (
        <mesh key={index} position={[-14, pipe.y, pipe.z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[pipe.r, pipe.r, 34, 16]} />
          <meshStandardMaterial color={pipe.color} metalness={0.46} roughness={0.49} />
        </mesh>
      ))}
    </group>
  );
}

export function Gantries() {
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');

  return (
    <group>
      {[-3.4, -8.5, -13.6, -18.7, -23.8, -28.4].map((x, index) => (
        <GantryFrame key={x} x={x} index={index} />
      ))}
      <ServiceModules />
      <RescueChamber />
      <UtilityRuns />
      {inspection && (
        <Html position={[-15, 4.2, 4.2]} transform sprite distanceFactor={14}>
          <div className="scene-callout">REAR GANTRIES · SERVICES / LOGISTICS</div>
        </Html>
      )}
    </group>
  );
}
