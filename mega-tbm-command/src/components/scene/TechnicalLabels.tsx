import { Html } from '@react-three/drei';
import { useTBMStore } from '../../store/useTBMStore';
import type { SubsystemKey } from '../../types/simulator';

const LABELS: Array<{
  key: SubsystemKey;
  label: string;
  position: [number, number, number];
}> = [
  { key: 'cutterhead', label: 'Cutterhead', position: [9.25, 5.7, 0.6] },
  { key: 'main-bearing', label: 'Main bearing', position: [7.25, 4.6, -2.7] },
  { key: 'face-chamber', label: 'Face chamber', position: [7.15, -1.6, 4.2] },
  { key: 'shield', label: 'Shield skin', position: [4.6, 5.45, 3.3] },
  { key: 'thrust-jacks', label: 'Thrust jacks', position: [1.8, 4.65, -2.8] },
  { key: 'segment-erector', label: 'Segment erector', position: [0.1, 3.6, 3.9] },
  { key: 'screw-conveyor', label: 'Screw conveyor', position: [4.2, -1.45, 2.3] },
  { key: 'belt-conveyor', label: 'Muck belt', position: [-8, -2.65, 2] },
  { key: 'gantries', label: 'Service gantries', position: [-14.2, 3.9, -3.9] },
  { key: 'ventilation', label: 'Ventilation duct', position: [-12.5, 5.3, 1.1] },
  { key: 'rescue-chamber', label: 'Refuge chamber', position: [-18.5, -1.9, 4.1] },
  { key: 'survey-system', label: 'Survey laser', position: [-25.5, 0.4, 0.8] },
];

export function TechnicalLabels() {
  const enabled = useTBMStore((state) => state.overlays.labels);
  const selected = useTBMStore((state) => state.selectedSubsystem);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  if (!enabled) return null;
  return (
    <group>
      {LABELS.map((item) => (
        <Html key={item.key} position={item.position} distanceFactor={9} transform sprite>
          <button
            type="button"
            className={`component-label ${selected === item.key ? 'is-selected' : ''}`}
            onClick={() => selectSubsystem(item.key)}
          >
            <span className="component-label-dot" />
            {item.label}
          </button>
        </Html>
      ))}
    </group>
  );
}
