import { Camera, CircleDot, Disc, Eye, Film, Footprints, Layers, Route, Scan, Wrench } from 'lucide-react';
import { useTBMStore } from '../../store/useTBMStore';
import type { CameraPreset } from '../../types/simulator';

const CAMERAS: Array<{ id: CameraPreset; label: string; icon: typeof Camera }> = [
  { id: 'overview', label: 'Overview', icon: Camera },
  { id: 'cutterhead-front', label: 'Cutterhead', icon: Disc },
  { id: 'face-closeup', label: 'Face', icon: Scan },
  { id: 'shield-jacks', label: 'Jacks', icon: Wrench },
  { id: 'segment-erector', label: 'Erector', icon: CircleDot },
  { id: 'conveyor-follow', label: 'Muck follow', icon: Route },
  { id: 'rear-gantry', label: 'Gantry walk', icon: Footprints },
  { id: 'lining-inspection', label: 'Lining', icon: Eye },
  { id: 'technical-cutaway', label: 'Cutaway', icon: Layers },
  { id: 'cinematic', label: 'Flythrough', icon: Film },
];

export function CameraDock() {
  const selected = useTBMStore((state) => state.selectedCamera);
  const setCamera = useTBMStore((state) => state.setCamera);

  return (
    <nav className="camera-dock" aria-label="Camera presets">
      {CAMERAS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={selected === id ? 'is-active' : ''}
          onClick={() => setCamera(id)}
          title={label}
          aria-label={`${label} camera`}
          aria-pressed={selected === id}
          data-testid={`camera-${id}`}
        >
          <Icon size={14} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
