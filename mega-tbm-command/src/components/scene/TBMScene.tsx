import { Canvas } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useTBMStore } from '../../store/useTBMStore';
import { SimulationLoop } from '../../hooks/useSimulationLoop';
import { CameraRig } from './CameraRig';
import { Conveyors } from './Conveyors';
import { Cutterhead } from './Cutterhead';
import { Effects } from './Effects';
import { Gantries } from './Gantries';
import { SegmentErector } from './SegmentErector';
import { ShieldAndJacks } from './ShieldAndJacks';
import { TechnicalLabels } from './TechnicalLabels';
import { TunnelEnvironment } from './TunnelEnvironment';

function SceneContents({ staticTestMode = false }: { staticTestMode?: boolean }) {
  const rescue = useTBMStore((state) => state.mode === 'RESCUE');
  const inspection = useTBMStore((state) => state.mode === 'INSPECTION');

  return (
    <>
      <color attach="background" args={[rescue ? '#16070a' : '#071019']} />
      <fog attach="fog" args={[rescue ? '#24080d' : '#101a20', 18, inspection ? 90 : 76]} />
      <ambientLight intensity={rescue ? 0.2 : 0.34} />
      <hemisphereLight args={[rescue ? '#5c1c25' : '#b8d8e5', '#22180f', rescue ? 0.42 : 0.82]} />
      <directionalLight
        position={[14, 16, 12]}
        intensity={rescue ? 0.75 : 1.55}
        color={rescue ? '#ff7b75' : '#e8f4ff'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={65}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
      />
      <spotLight
        position={[13, 5, 8]}
        target-position={[7, 0, 0]}
        angle={0.62}
        penumbra={0.6}
        intensity={rescue ? 1.2 : 4.8}
        color={rescue ? '#ff3a43' : '#fff0d1'}
        distance={42}
        castShadow
      />
      <pointLight position={[5.2, 3.6, -2.2]} intensity={1.4} color="#7bd9ff" distance={15} />
      <pointLight position={[-8, 1.5, 2]} intensity={0.9} color="#ffd27b" distance={18} />

      <TunnelEnvironment />
      <Cutterhead />
      <ShieldAndJacks />
      <SegmentErector />
      <Conveyors />
      <Gantries />
      <Effects />
      <TechnicalLabels />
      {!staticTestMode && <SimulationLoop />}
      <CameraRig />
    </>
  );
}

function useCompactRendering() {
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 1100px)').matches);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1100px)');
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return compact;
}

export function TBMScene() {
  const query = new URLSearchParams(window.location.search);
  const smokeMode = query.has('smoke');
  const staticTestMode = query.has('static');
  const compactRendering = useCompactRendering();
  const shadowsEnabled = !smokeMode && !compactRendering;

  return (
    <div className="scene-shell" data-testid="tbm-scene" aria-label="Interactive tunnel boring machine scene">
      <Canvas
        frameloop={staticTestMode ? 'demand' : 'always'}
        shadows={shadowsEnabled}
        dpr={smokeMode ? 0.75 : compactRendering ? [0.8, 1.25] : [1, 1.7]}
        fallback={<div className="scene-fallback"><strong>3D renderer unavailable</strong><span>This simulator requires WebGL 2 hardware acceleration.</span></div>}
        camera={{ position: [22.5, 12.5, 26.5], fov: 51, near: 0.08, far: 180 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          logarithmicDepthBuffer: true,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.16;
          gl.shadowMap.enabled = shadowsEnabled;
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
      >
        <SceneContents staticTestMode={staticTestMode} />
      </Canvas>
      <div className="scene-vignette" aria-hidden="true" />
      <div className="scene-grid" aria-hidden="true" />
    </div>
  );
}
