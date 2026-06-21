import { useState } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  Camera,
  CircleOff,
  Droplets,
  Flame,
  Gauge,
  Layers3,
  RadioTower,
  RotateCcw,
  ScrollText,
  Thermometer,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { CAMERA_LABELS, OVERLAY_LABELS } from '../engine/constants'
import { useEngineSnapshot } from '../engine/hooks'
import { engineSimulation } from '../engine/simulation'
import type { CameraView, FaultKey, OverlayKey } from '../engine/types'

const CAMERAS: CameraView[] = ['full', 'intake', 'crankshaft', 'valvetrain', 'exhaust', 'dyno', 'exploded']
const OVERLAYS: OverlayKey[] = [
  'airflow',
  'fuelFlow',
  'sparkTiming',
  'exhaustPulses',
  'oilPressure',
  'coolantTemperature',
  'thermalStress',
  'firingOrder',
  'componentLabels',
]

const FAULTS: Array<{ key: FaultKey; label: string; icon: React.ReactNode }> = [
  { key: 'overRev', label: 'Over-rev event', icon: <Gauge size={14} /> },
  { key: 'oilPressureDrop', label: 'Oil pressure drop', icon: <Droplets size={14} /> },
  { key: 'coolantLeak', label: 'Coolant leak', icon: <Thermometer size={14} /> },
  { key: 'exhaustOverheat', label: 'Exhaust overheat', icon: <Flame size={14} /> },
  { key: 'sensorFailure', label: 'Sensor failure', icon: <RadioTower size={14} /> },
  { key: 'valveFloat', label: 'Valve float', icon: <Zap size={14} /> },
  { key: 'bearingWear', label: 'Bearing wear', icon: <Wrench size={14} /> },
]

type DockSection = 'cameras' | 'overlays' | 'faults' | 'events'

interface BottomDockProps {
  compact: boolean
  isOpen: boolean
  onClose: () => void
}

export function BottomDock({ compact, isOpen, onClose }: BottomDockProps) {
  const state = useEngineSnapshot()
  const [activeSection, setActiveSection] = useState<DockSection>('cameras')

  return (
    <section
      id="engineering-tools-panel"
      className={`bottom-dock glass-panel ${isOpen ? 'is-open' : ''}`}
      aria-hidden={compact && !isOpen}
      aria-label="Cameras, overlays, faults, and event log"
    >
      <div className="dock-mobile-header">
        <div className="dock-tabs" role="tablist" aria-label="Engineering tools">
          <DockTab active={activeSection === 'cameras'} panel="cameras" label="Cameras" onClick={() => setActiveSection('cameras')} icon={<Camera size={15} />} />
          <DockTab active={activeSection === 'overlays'} panel="overlays" label="Overlays" onClick={() => setActiveSection('overlays')} icon={<Layers3 size={15} />} />
          <DockTab active={activeSection === 'faults'} panel="faults" label="Faults" onClick={() => setActiveSection('faults')} icon={<AlertTriangle size={15} />} />
          <DockTab active={activeSection === 'events'} panel="events" label="Events" onClick={() => setActiveSection('events')} icon={<ScrollText size={15} />} />
        </div>
        <button type="button" className="panel-close" onClick={onClose} aria-label="Close engineering tools">
          <X size={18} />
        </button>
      </div>

      <div id="dock-panel-cameras" role="tabpanel" className="dock-section camera-section" hidden={compact && activeSection !== 'cameras'}>
        <div className="dock-heading"><Camera size={15} /><span>Camera system</span></div>
        <div className="camera-grid">
          {CAMERAS.map((camera) => (
            <button
              key={camera}
              type="button"
              className={state.selectedCamera === camera ? 'is-active' : ''}
              onClick={() => engineSimulation.setCamera(camera)}
              aria-pressed={state.selectedCamera === camera}
            >
              {CAMERA_LABELS[camera]}
            </button>
          ))}
        </div>
      </div>

      <div id="dock-panel-overlays" role="tabpanel" className="dock-section overlay-section" hidden={compact && activeSection !== 'overlays'}>
        <div className="dock-heading"><Layers3 size={15} /><span>Visualization overlays</span></div>
        <div className="toggle-chip-grid">
          {OVERLAYS.map((overlay) => (
            <button
              key={overlay}
              type="button"
              className={state.overlays[overlay] ? 'is-active' : ''}
              onClick={() => engineSimulation.toggleOverlay(overlay)}
              aria-pressed={state.overlays[overlay]}
            >
              <i aria-hidden="true" />{OVERLAY_LABELS[overlay]}
            </button>
          ))}
        </div>
      </div>

      <div id="dock-panel-faults" role="tabpanel" className="dock-section fault-section" hidden={compact && activeSection !== 'faults'}>
        <div className="dock-heading"><AlertTriangle size={15} /><span>Fault injection</span></div>
        <div className="fault-grid">
          {FAULTS.map((fault) => (
            <button
              key={fault.key}
              type="button"
              className={state.faults[fault.key] ? 'is-fault-active' : ''}
              onClick={() => engineSimulation.toggleFault(fault.key)}
              aria-pressed={state.faults[fault.key]}
            >
              {fault.icon}
              <span>{fault.label}</span>
            </button>
          ))}
        </div>
        <div className="fault-actions">
          <button type="button" className="reset-faults" onClick={() => engineSimulation.resetFaults()}>
            <RotateCcw size={14} /> RESET FAULTS
          </button>
          <button type="button" className="emergency-stop" onClick={() => engineSimulation.emergencyShutdown()}>
            <CircleOff size={14} /> EMERGENCY SHUTDOWN
          </button>
        </div>
      </div>

      <div id="dock-panel-events" role="tabpanel" className="dock-section event-section" hidden={compact && activeSection !== 'events'}>
        <div className="dock-heading">
          <AlertOctagon size={15} />
          <span>Event log</span>
          <strong>{state.eventLog.length}</strong>
        </div>
        <div className="event-log" role="log" aria-label="Engine event log">
          {state.eventLog.length === 0 ? (
            <div className="event-empty">No events recorded</div>
          ) : state.eventLog.map((event) => (
            <div key={event.id} className={`event-row severity-${event.severity}`}>
              <time>{formatEventTime(event.timeMs)}</time>
              <i aria-hidden="true" />
              <span>{event.message}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function DockTab({
  active,
  panel,
  label,
  onClick,
  icon,
}: {
  active: boolean
  panel: DockSection
  label: string
  onClick: () => void
  icon: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={`dock-panel-${panel}`}
      className={active ? 'is-active' : ''}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

function formatEventTime(milliseconds: number): string {
  const totalSeconds = milliseconds / 1000
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds - minutes * 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toFixed(1).padStart(4, '0')}`
}
