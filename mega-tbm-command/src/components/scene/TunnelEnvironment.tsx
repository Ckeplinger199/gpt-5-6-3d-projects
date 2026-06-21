import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GEOLOGY_PROFILES } from '../../data/geology';
import { useTBMStore } from '../../store/useTBMStore';
import { createAnnularSegmentGeometry, seededRandom } from '../../utils/geometry';
import { makeConcreteTexture, makeGeologyTexture } from '../../utils/textures';

function TunnelLining() {
  const geometry = useMemo(
    () => createAnnularSegmentGeometry(6.12, 6.58, 1.72, Math.PI / 4 - 0.035),
    [],
  );
  const texture = useMemo(() => makeConcreteTexture(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#aab0b2',
        map: texture,
        roughness: 0.82,
        metalness: 0.04,
      }),
    [texture],
  );

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
    texture.dispose();
  }, [geometry, material, texture]);

  const rings = useMemo(() => Array.from({ length: 22 }, (_, i) => 0.1 - i * 1.8), []);

  return (
    <group>
      {rings.map((x, ringIndex) => (
        <group key={x} position={[x, 0, 0]} rotation={[ringIndex % 2 ? Math.PI / 8 : 0, 0, 0]}>
          {Array.from({ length: 8 }, (_, segmentIndex) => (
            <mesh
              key={segmentIndex}
              geometry={geometry}
              material={material}
              rotation={[segmentIndex * (Math.PI / 4), 0, 0]}
              castShadow
              receiveShadow
            />
          ))}
          {Array.from({ length: 8 }, (_, boltIndex) => {
            const angle = boltIndex * (Math.PI / 4) + Math.PI / 8;
            return (
              <mesh
                key={`bolt-${boltIndex}`}
                position={[0.88, Math.cos(angle) * 6.18, Math.sin(angle) * 6.18]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.06, 0.06, 0.04, 10]} />
                <meshStandardMaterial color="#4f5559" metalness={0.65} roughness={0.34} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

function ExcavationFace() {
  const geology = useTBMStore((state) => state.geology);
  const rpm = useTBMStore((state) => state.telemetry.cutterheadRpm);
  const faults = useTBMStore((state) => state.faults);
  const faceRef = useRef<THREE.Mesh>(null);
  const profile = GEOLOGY_PROFILES[geology];
  const texture = useMemo(() => makeGeologyTexture(profile), [profile]);
  const random = useMemo(() => seededRandom(5542), []);
  const stones = useMemo(
    () =>
      Array.from({ length: 80 }, () => ({
        angle: random() * Math.PI * 2,
        radius: Math.sqrt(random()) * 5.65,
        size: 0.04 + random() * 0.14,
        depth: random() * 0.14,
      })),
    [random],
  );

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ clock }) => {
    if (!faceRef.current) return;
    faceRef.current.position.x = 8.72 + Math.sin(clock.elapsedTime * 2.2) * rpm * 0.006;
  });

  return (
    <group>
      <mesh ref={faceRef} position={[8.72, 0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <circleGeometry args={[6.32, 96]} />
        <meshStandardMaterial
          map={texture}
          color={faults.includes('water-ingress') ? '#60746e' : '#ffffff'}
          roughness={0.97}
          metalness={0}
          bumpMap={texture}
          bumpScale={0.18}
        />
      </mesh>
      {stones.map((stone, index) => (
        <mesh
          key={index}
          position={[
            8.83 + stone.depth,
            Math.cos(stone.angle) * stone.radius,
            Math.sin(stone.angle) * stone.radius,
          ]}
          scale={[0.45, 1, 1]}
          castShadow
        >
          <dodecahedronGeometry args={[stone.size, 0]} />
          <meshStandardMaterial color={profile.strata[index % profile.strata.length]} roughness={1} />
        </mesh>
      ))}
      <mesh position={[8.67, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[6.25, 6.72, 96]} />
        <meshStandardMaterial color="#30271f" roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function TunnelLights() {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const positions = useMemo(() => Array.from({ length: 13 }, (_, i) => -29 + i * 3), []);

  return (
    <group>
      {positions.map((x, index) => (
        <group key={x} position={[x, 5.65, index % 2 ? -2.8 : 2.8]}>
          <mesh>
            <boxGeometry args={[0.48, 0.13, 0.24]} />
            <meshStandardMaterial
              color="#e6edf0"
              emissive={rescue ? '#f21b25' : '#d8f5ff'}
              emissiveIntensity={rescue ? 3.4 : 2.2}
            />
          </mesh>
          {index % 2 === 0 && (
            <pointLight
              color={rescue ? '#ff222f' : '#d8f5ff'}
              intensity={rescue ? 4.2 : 1.35}
              distance={12}
              decay={2}
            />
          )}
        </group>
      ))}
    </group>
  );
}

function Worker({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <capsuleGeometry args={[0.13, 0.52, 5, 10]} />
        <meshStandardMaterial color="#f07f24" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.29, 0]} castShadow>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshStandardMaterial color="#d0a279" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.42, 0]} castShadow>
        <sphereGeometry args={[0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f5c827" roughness={0.55} />
      </mesh>
      <mesh position={[-0.1, 0.25, 0]} rotation={[0, 0, 0.04]}>
        <capsuleGeometry args={[0.06, 0.42, 4, 8]} />
        <meshStandardMaterial color="#313a40" />
      </mesh>
      <mesh position={[0.1, 0.25, 0]} rotation={[0, 0, -0.04]}>
        <capsuleGeometry args={[0.06, 0.42, 4, 8]} />
        <meshStandardMaterial color="#313a40" />
      </mesh>
    </group>
  );
}

export function TunnelEnvironment() {
  const geology = useTBMStore((state) => state.geology);
  const profile = GEOLOGY_PROFILES[geology];
  const rockTexture = useMemo(() => {
    const texture = makeGeologyTexture(profile);
    texture.repeat.set(16, 3);
    return texture;
  }, [profile]);

  useEffect(() => () => rockTexture.dispose(), [rockTexture]);

  return (
    <group>
      <mesh position={[-17, 0, 0]} rotation={[0, 0, Math.PI / 2]} receiveShadow>
        <cylinderGeometry args={[6.86, 6.86, 74, 96, 1, true]} />
        <meshStandardMaterial
          map={rockTexture}
          color="#5a4c40"
          roughness={1}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh position={[-13, -5.92, 0]} receiveShadow>
        <boxGeometry args={[52, 0.18, 8.6]} />
        <meshStandardMaterial color="#302a25" roughness={1} />
      </mesh>
      <mesh position={[-13, -5.79, 0]} receiveShadow>
        <boxGeometry args={[52, 0.04, 2.8]} />
        <meshStandardMaterial color="#4c3f35" roughness={0.88} metalness={0.05} />
      </mesh>

      <TunnelLining />
      <ExcavationFace />
      <TunnelLights />

      {[-1.18, 1.18].map((z) => (
        <group key={z}>
          <mesh position={[-14, -5.54, z]}>
            <boxGeometry args={[48, 0.13, 0.11]} />
            <meshStandardMaterial color="#727b81" metalness={0.82} roughness={0.36} />
          </mesh>
          {Array.from({ length: 31 }, (_, i) => (
            <mesh key={i} position={[-29 + i * 1.55, -5.61, z]}>
              <boxGeometry args={[0.12, 0.09, 1.1]} />
              <meshStandardMaterial color="#42484c" metalness={0.7} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      <Worker position={[-6.7, -5.45, 4.15]} rotation={-0.7} />
      <Worker position={[-17.2, -5.45, -3.9]} rotation={1.7} />
      <Worker position={[1.1, -5.45, 3.65]} rotation={-1.2} />
    </group>
  );
}
