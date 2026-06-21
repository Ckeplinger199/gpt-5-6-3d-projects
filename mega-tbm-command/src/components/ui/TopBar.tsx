import { Activity, Clock3, Radio, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { selectAlertLevel, useTBMStore } from '../../store/useTBMStore';
import { formatChainage, formatSimClock } from '../../utils/format';

const MODE_LABELS: Record<string, string> = {
  BORING: 'BORING',
  RING_BUILD: 'RING BUILD',
  INSPECTION: 'INSPECTION',
  RESCUE: 'RESCUE',
  FAULT_RECOVERY: 'FAULT RECOVERY',
};

const DISPLAY_PROJECT_NAME = 'Mega TBM Command';

export function TopBar() {
  const projectName = useTBMStore((state) => state.projectName);
  const mode = useTBMStore((state) => state.mode);
  const running = useTBMStore((state) => state.running);
  const paused = useTBMStore((state) => state.paused);
  const chainage = useTBMStore((state) => state.telemetry.chainageM);
  const elapsed = useTBMStore((state) => state.elapsedSimSeconds);
  const alert = useTBMStore(selectAlertLevel);
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="top-bar">
      <div className="top-brand">
        <div className="brand-mark" aria-hidden="true">
          <Activity size={18} />
        </div>
        <div>
          <strong title={projectName}>{DISPLAY_PROJECT_NAME}</strong>
          <span>TBM-01 · NORTH DRIVE</span>
        </div>
      </div>

      <div className="top-metrics">
        <div className="top-metric wide chainage-metric">
          <span>CHAINAGE</span>
          <strong>{formatChainage(chainage)}</strong>
        </div>
        <div className="top-metric mode-metric">
          <span>MODE</span>
          <strong className={`mode-value mode-${mode.toLowerCase()}`}>{MODE_LABELS[mode]}</strong>
        </div>
        <div className="top-metric status-metric machine-metric">
          <span>MACHINE</span>
          <strong>
            <i className={`status-led ${running && !paused ? 'is-live' : ''}`} />
            {paused ? 'SIM PAUSED' : running ? 'RUNNING' : 'STANDBY'}
          </strong>
        </div>
        <div className="top-metric sim-clock-metric">
          <span>SIM CLOCK</span>
          <strong><Clock3 size={13} /> {formatSimClock(elapsed)}</strong>
        </div>
        <div className="top-metric local-clock-metric">
          <span>LOCAL</span>
          <strong>{clock.toLocaleTimeString([], { hour12: false })}</strong>
        </div>
      </div>

      <div className={`alert-pill alert-${alert.toLowerCase()}`} role="status" aria-live="polite" aria-label={`Alert state ${alert}`}>
        {alert === 'NORMAL' ? <Radio size={15} /> : <ShieldAlert size={15} />}
        <span>{alert}</span>
      </div>
    </header>
  );
}
