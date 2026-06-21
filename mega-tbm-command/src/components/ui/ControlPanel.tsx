import {
  AlertTriangle,
  Bot,
  CircleDot,
  Droplets,
  Gauge,
  Hand,
  Layers3,
  Navigation,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Square,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { GEOLOGY_ORDER, GEOLOGY_PROFILES } from '../../data/geology';
import { FAULT_LABELS, SUBSYSTEM_DETAILS } from '../../data/labels';
import { useTBMStore } from '../../store/useTBMStore';
import type { FaultType, SubsystemKey, TBMMode } from '../../types/simulator';
import { formatNumber } from '../../utils/format';

const FAULTS: FaultType[] = [
  'water-ingress',
  'conveyor-jam',
  'torque-spike',
  'disc-cutter-wear',
  'alignment-drift',
  'ground-pressure-surge',
  'pump-failure',
  'ventilation-alarm',
];

const MODE_OPTIONS: Array<{ mode: TBMMode; label: string }> = [
  { mode: 'BORING', label: 'Bore' },
  { mode: 'INSPECTION', label: 'Inspect' },
  { mode: 'FAULT_RECOVERY', label: 'Recover' },
];

const SYSTEM_NODES: Array<{ label: string; subsystem: SubsystemKey; matches: SubsystemKey[] }> = [
  {
    label: 'FACE',
    subsystem: 'cutterhead',
    matches: ['cutterhead', 'main-bearing', 'face-chamber'],
  },
  {
    label: 'SHIELD',
    subsystem: 'shield',
    matches: ['shield', 'thrust-jacks'],
  },
  {
    label: 'RING',
    subsystem: 'segment-erector',
    matches: ['segment-erector'],
  },
  {
    label: 'GANTRIES',
    subsystem: 'gantries',
    matches: ['screw-conveyor', 'belt-conveyor', 'gantries', 'ventilation', 'rescue-chamber', 'survey-system'],
  },
];

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className={`range-control ${disabled ? 'is-disabled' : ''}`}>
      <span className="range-label">
        <span>{label}</span>
        <strong>{formatNumber(value, step < 1 ? 2 : 0)} <small>{unit}</small></strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span className="range-scale"><i>{min}</i><i>{max}</i></span>
    </label>
  );
}

interface ControlPanelProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function ControlPanel({ mobileOpen = false, onClose }: ControlPanelProps) {
  const [section, setSection] = useState<'control' | 'faults' | 'system'>('control');
  const mode = useTBMStore((state) => state.mode);
  const running = useTBMStore((state) => state.running);
  const paused = useTBMStore((state) => state.paused);
  const automatic = useTBMStore((state) => state.autoControl);
  const simSpeed = useTBMStore((state) => state.simulationSpeed);
  const geology = useTBMStore((state) => state.geology);
  const faults = useTBMStore((state) => state.faults);
  const rpm = useTBMStore((state) => state.rpmSetpoint);
  const thrust = useTBMStore((state) => state.thrustSetpointMN);
  const conveyor = useTBMStore((state) => state.conveyorSetpointPct);
  const selectedSubsystem = useTBMStore((state) => state.selectedSubsystem);
  const telemetry = useTBMStore((state) => state.telemetry);

  const toggleRunning = useTBMStore((state) => state.toggleRunning);
  const togglePause = useTBMStore((state) => state.togglePause);
  const resetSimulation = useTBMStore((state) => state.resetSimulation);
  const setAutoControl = useTBMStore((state) => state.setAutoControl);
  const setSimulationSpeed = useTBMStore((state) => state.setSimulationSpeed);
  const setRpm = useTBMStore((state) => state.setRpmSetpoint);
  const setThrust = useTBMStore((state) => state.setThrustSetpoint);
  const setConveyor = useTBMStore((state) => state.setConveyorSetpoint);
  const setGeology = useTBMStore((state) => state.setGeology);
  const setMode = useTBMStore((state) => state.setMode);
  const startRingBuild = useTBMStore((state) => state.startRingBuild);
  const activateRescue = useTBMStore((state) => state.activateRescueMode);
  const exitRescue = useTBMStore((state) => state.exitRescueMode);
  const injectFault = useTBMStore((state) => state.injectFault);
  const clearFault = useTBMStore((state) => state.clearFault);
  const clearAllFaults = useTBMStore((state) => state.clearAllFaults);
  const selectSubsystem = useTBMStore((state) => state.selectSubsystem);

  const subsystem = SUBSYSTEM_DETAILS[selectedSubsystem];

  return (
    <aside
      id="control-panel"
      className={`side-panel right-panel ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Machine control"
    >
      <div className="panel-heading compact">
        <div>
          <span className="eyebrow">OPERATOR COMMAND</span>
          <h2>Machine control</h2>
        </div>
        <div className="panel-heading-actions">
          <Settings2 size={18} />
          <button type="button" className="panel-close" onClick={onClose} aria-label="Close machine control panel">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="panel-tabs" role="tablist" aria-label="Command panel sections">
        <button type="button" id="command-tab-control" aria-controls="command-panel-control" role="tab" aria-selected={section === 'control'} className={section === 'control' ? 'is-active' : ''} onClick={() => setSection('control')}><Gauge size={13} /> Control</button>
        <button type="button" id="command-tab-faults" aria-controls="command-panel-faults" role="tab" aria-selected={section === 'faults'} className={section === 'faults' ? 'is-active' : ''} onClick={() => setSection('faults')}><AlertTriangle size={13} /> Faults</button>
        <button type="button" id="command-tab-system" aria-controls="command-panel-system" role="tab" aria-selected={section === 'system'} className={section === 'system' ? 'is-active' : ''} onClick={() => setSection('system')}><Layers3 size={13} /> System</button>
      </div>

      <div
        className="right-panel-scroll"
        role="tabpanel"
        id={`command-panel-${section}`}
        aria-labelledby={`command-tab-${section}`}
      >
        {section === 'control' && (
          <>
            <div className="primary-command-row">
              <button
                type="button"
                className={`command-button primary ${running ? 'is-running' : ''}`}
                onClick={toggleRunning}
                disabled={mode !== 'BORING'}
                data-testid="start-stop"
              >
                {running ? <Square size={16} /> : <Play size={16} />}
                {running ? 'Controlled stop' : 'Start TBM'}
              </button>
              <button
                type="button"
                className={`icon-command ${paused ? 'is-active' : ''}`}
                onClick={togglePause}
                title={paused ? 'Resume simulation' : 'Pause simulation'}
                aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
                aria-pressed={paused}
                data-testid="pause-resume"
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                type="button"
                className="icon-command"
                onClick={resetSimulation}
                title="Reset simulation"
                aria-label="Reset simulation to commissioned state"
                data-testid="reset-simulation"
              >
                <RotateCcw size={16} />
              </button>
            </div>

            <div className="mode-grid" aria-label="Operating mode">
              {MODE_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.mode}
                  className={mode === option.mode ? 'is-active' : ''}
                  onClick={() => setMode(option.mode)}
                  aria-pressed={mode === option.mode}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="control-section">
              <div className="section-heading-line">
                <span>Control authority</span>
                <div className="segmented compact-segmented">
                  <button type="button" className={automatic ? 'is-active' : ''} onClick={() => setAutoControl(true)} aria-pressed={automatic}><Bot size={12} /> Auto</button>
                  <button type="button" className={!automatic ? 'is-active' : ''} onClick={() => setAutoControl(false)} aria-pressed={!automatic}><Hand size={12} /> Manual</button>
                </div>
              </div>
              <RangeControl label="Cutterhead setpoint" value={rpm} min={0} max={4} step={0.05} unit="rpm" disabled={automatic} onChange={setRpm} />
              <RangeControl label="Thrust setpoint" value={thrust} min={0} max={120} step={1} unit="MN" disabled={automatic} onChange={setThrust} />
              <RangeControl label="Conveyor setpoint" value={conveyor} min={0} max={100} step={1} unit="%" disabled={automatic} onChange={setConveyor} />
            </div>

            <div className="control-section">
              <label className="select-control">
                <span>Geology model</span>
                <select value={geology} onChange={(event) => setGeology(event.target.value as typeof geology)}>
                  {GEOLOGY_ORDER.map((item) => <option key={item} value={item}>{GEOLOGY_PROFILES[item].label}</option>)}
                </select>
              </label>
              <p className="micro-copy">{GEOLOGY_PROFILES[geology].description}</p>
            </div>

            <button
              type="button"
              className="command-button ring-command"
              onClick={startRingBuild}
              disabled={mode !== 'BORING'}
              data-testid="trigger-ring"
            >
              <CircleDot size={16} /> Trigger lining ring build
            </button>

            <div className="control-section">
              <span className="section-label">Simulation speed</span>
              <div className="speed-grid">
                {[0.25, 0.5, 1, 2, 4].map((speed) => (
                  <button type="button" key={speed} className={simSpeed === speed ? 'is-active' : ''} onClick={() => setSimulationSpeed(speed)} aria-pressed={simSpeed === speed}>{speed}×</button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={`command-button rescue-command ${mode === 'RESCUE' ? 'is-active' : ''}`}
              onClick={mode === 'RESCUE' ? exitRescue : activateRescue}
              data-testid="rescue-mode"
            >
              <ShieldAlert size={16} /> {mode === 'RESCUE' ? 'Stand down rescue mode' : 'Activate rescue mode'}
            </button>
          </>
        )}

        {section === 'faults' && (
          <>
            <div className="fault-summary">
              <div><AlertTriangle size={16} /><span>Active faults</span></div>
              <strong>{faults.length}</strong>
            </div>
            <div className="fault-grid">
              {FAULTS.map((fault) => {
                const active = faults.includes(fault);
                return (
                  <button
                    type="button"
                    key={fault}
                    className={active ? 'is-active' : ''}
                    onClick={() => active ? clearFault(fault) : injectFault(fault)}
                    aria-pressed={active}
                    data-testid={`fault-${fault}`}
                  >
                    {fault === 'water-ingress' || fault === 'pump-failure' ? <Droplets size={14} /> : fault === 'ventilation-alarm' ? <Wind size={14} /> : fault === 'alignment-drift' ? <Navigation size={14} /> : <AlertTriangle size={14} />}
                    <span>{FAULT_LABELS[fault]}</span>
                    <i>{active ? 'CLEAR' : 'INJECT'}</i>
                  </button>
                );
              })}
            </div>
            <button type="button" className="command-button recovery-command" onClick={() => setMode('FAULT_RECOVERY')}>
              <Wrench size={15} /> Enter fault recovery mode
            </button>
            <button type="button" className="command-button subtle" onClick={clearAllFaults} disabled={!faults.length}>
              <RefreshCw size={15} /> Clear all injected faults
            </button>
            <div className="fault-note">
              Protection logic remains live. A conveyor jam stops extraction while cutter demand and face loading continue to respond.
            </div>
          </>
        )}

        {section === 'system' && (
          <>
            <div className="subsystem-card">
              <div className="subsystem-title"><Wrench size={16} /><div><span>SELECTED SUBSYSTEM</span><strong>{subsystem.label}</strong></div></div>
              <p>{subsystem.description}</p>
              <ul>{subsystem.nominal.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className="live-detail-grid">
              <div><span>RPM</span><strong>{formatNumber(telemetry.cutterheadRpm, 2)}</strong></div>
              <div><span>TORQUE</span><strong>{formatNumber(telemetry.cutterheadTorqueMNm, 2)}</strong></div>
              <div><span>THRUST</span><strong>{formatNumber(telemetry.thrustForceMN, 1)}</strong></div>
              <div><span>HEALTH</span><strong>{formatNumber(telemetry.machineHealthPct, 0)}%</strong></div>
              <div><span>JACK STROKE</span><strong>{formatNumber(telemetry.jackExtension * 100, 0)}%</strong></div>
              <div><span>MUCK HOLDUP</span><strong>{formatNumber(telemetry.muckBuildup * 100, 0)}%</strong></div>
            </div>
            <div className="system-diagram" aria-label="Subsystem flow">
              {SYSTEM_NODES.map((node, index) => (
                <div className="system-node-wrap" key={node.label}>
                  <button
                    type="button"
                    className={`system-node ${node.matches.includes(selectedSubsystem) ? 'active' : ''}`}
                    onClick={() => selectSubsystem(node.subsystem)}
                    aria-pressed={node.matches.includes(selectedSubsystem)}
                  >
                    {node.label}
                  </button>
                  {index < SYSTEM_NODES.length - 1 && <i />}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
