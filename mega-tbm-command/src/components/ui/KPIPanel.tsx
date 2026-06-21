import { Activity, CircleGauge, Droplets, Gauge, HeartPulse, MoveRight, RotateCw, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useTBMStore } from '../../store/useTBMStore';
import { formatNumber } from '../../utils/format';

interface KpiRowProps {
  label: string;
  value: string;
  unit?: string;
  min?: number;
  max?: number;
  raw?: number;
  warnAbove?: number;
  warnBelow?: number;
  icon?: ReactNode;
}

function KpiRow({ label, value, unit, min = 0, max = 100, raw, warnAbove, warnBelow, icon }: KpiRowProps) {
  const percentage = raw === undefined ? undefined : Math.min(100, Math.max(0, ((raw - min) / (max - min)) * 100));
  const warning = raw !== undefined && ((warnAbove !== undefined && raw >= warnAbove) || (warnBelow !== undefined && raw <= warnBelow));
  const style = percentage === undefined ? undefined : ({ '--kpi-fill': `${percentage}%` } as CSSProperties);

  return (
    <div className={`kpi-row ${warning ? 'is-warning' : ''}`} style={style}>
      <div className="kpi-label">
        {icon}
        <span>{label}</span>
      </div>
      <div className="kpi-value">
        <strong>{value}</strong>
        {unit && <span>{unit}</span>}
      </div>
      {percentage !== undefined && <div className="kpi-track"><i /></div>}
    </div>
  );
}

interface KPIPanelProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function KPIPanel({ mobileOpen = false, onClose }: KPIPanelProps) {
  const telemetry = useTBMStore((state) => state.telemetry);
  const geology = useTBMStore((state) => state.geology);
  const auto = useTBMStore((state) => state.autoControl);

  return (
    <aside
      id="telemetry-panel"
      className={`side-panel left-panel ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Production telemetry"
    >
      <div className="panel-heading">
        <div>
          <span className="eyebrow">LIVE PROCESS</span>
          <h2>Production telemetry</h2>
        </div>
        <div className="panel-heading-actions">
          <div className={`control-badge ${auto ? 'is-auto' : ''}`}>{auto ? 'AUTO' : 'MAN'}</div>
          <button type="button" className="panel-close" onClick={onClose} aria-label="Close telemetry panel">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="kpi-section-title">Excavation</div>
      <KpiRow label="Advance rate" value={formatNumber(telemetry.advanceRateMmMin, 1)} unit="mm/min" raw={telemetry.advanceRateMmMin} max={110} icon={<MoveRight size={13} />} />
      <KpiRow label="Total tunnel" value={formatNumber(telemetry.totalBoredM, 2)} unit="m" />
      <KpiRow label="Cutterhead speed" value={formatNumber(telemetry.cutterheadRpm, 2)} unit="rpm" raw={telemetry.cutterheadRpm} max={4} icon={<RotateCw size={13} />} />
      <KpiRow label="Cutterhead torque" value={formatNumber(telemetry.cutterheadTorqueMNm, 2)} unit="MN·m" raw={telemetry.cutterheadTorqueMNm} max={12} warnAbove={8.5} icon={<CircleGauge size={13} />} />
      <KpiRow label="Total thrust" value={formatNumber(telemetry.thrustForceMN, 1)} unit="MN" raw={telemetry.thrustForceMN} max={120} icon={<Gauge size={13} />} />
      <KpiRow label="Face pressure" value={formatNumber(telemetry.facePressureBar, 2)} unit="bar" raw={telemetry.facePressureBar} max={6.5} warnAbove={4.8} />

      <div className="kpi-section-title">Muck & utilities</div>
      <KpiRow label="Conveyor speed" value={formatNumber(telemetry.conveyorSpeedPct, 0)} unit="%" raw={telemetry.conveyorSpeedPct} />
      <KpiRow label="Conveyor load" value={formatNumber(telemetry.conveyorLoadPct, 0)} unit="%" raw={telemetry.conveyorLoadPct} max={125} warnAbove={92} />
      <KpiRow label="Extraction rate" value={formatNumber(telemetry.extractionRateTph, 0)} unit="t/h" raw={telemetry.extractionRateTph} max={1050} />
      <KpiRow label="Water inflow" value={formatNumber(telemetry.waterInflowLpm, 1)} unit="L/min" raw={telemetry.waterInflowLpm} max={400} warnAbove={90} icon={<Droplets size={13} />} />
      <KpiRow label="Ventilation" value={formatNumber(telemetry.ventilationFlowPct, 0)} unit="%" raw={telemetry.ventilationFlowPct} warnBelow={65} />

      <div className="kpi-section-title">Guidance & lining</div>
      <KpiRow label="Alignment error" value={formatNumber(Math.abs(telemetry.alignmentErrorMm), 1)} unit="mm" raw={Math.abs(telemetry.alignmentErrorMm)} max={60} warnAbove={14} />
      <KpiRow label="Ring number" value={telemetry.ringNumber.toString()} />
      <KpiRow label="Segment install" value={formatNumber(telemetry.ringBuildProgress * 100, 0)} unit="%" raw={telemetry.ringBuildProgress * 100} />
      <KpiRow label="Cutter wear" value={formatNumber(telemetry.cutterWearPct, 1)} unit="%" raw={telemetry.cutterWearPct} warnAbove={72} />
      <KpiRow label="Machine health" value={formatNumber(telemetry.machineHealthPct, 0)} unit="%" raw={telemetry.machineHealthPct} warnBelow={68} icon={<HeartPulse size={13} />} />

      <div className="panel-footer-strip">
        <Activity size={13} />
        <span>GROUND MODEL</span>
        <strong>{geology.replace('-', ' ').toUpperCase()}</strong>
      </div>
    </aside>
  );
}
