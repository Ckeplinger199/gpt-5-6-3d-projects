import { Crosshair, Mountain, RadioTower } from 'lucide-react';
import { GEOLOGY_PROFILES } from '../../data/geology';
import { useTBMStore } from '../../store/useTBMStore';
import { formatNumber } from '../../utils/format';

export function SceneHud() {
  const geology = useTBMStore((state) => state.geology);
  const telemetry = useTBMStore((state) => state.telemetry);
  const mode = useTBMStore((state) => state.mode);
  const running = useTBMStore((state) => state.running);

  return (
    <div className="scene-hud">
      <div className="hud-chip"><Mountain size={13} /><span>{GEOLOGY_PROFILES[geology].label}</span></div>
      <div className={`hud-chip ${running ? 'is-live' : ''}`}><RadioTower size={13} /><span>{mode.replace('_', ' ')}</span></div>
      <div className={`hud-chip ${Math.abs(telemetry.alignmentErrorMm) > 14 ? 'is-warning' : ''}`}><Crosshair size={13} /><span>ALIGN {formatNumber(telemetry.alignmentErrorMm, 1)} mm</span></div>
      {mode === 'RING_BUILD' && (
        <div className="ring-progress-hud">
          <span>RING {telemetry.ringNumber + 1}</span>
          <div><i style={{ width: `${telemetry.ringBuildProgress * 100}%` }} /></div>
          <strong>{formatNumber(telemetry.ringBuildProgress * 100, 0)}%</strong>
        </div>
      )}
    </div>
  );
}
