import { Activity, Pause, Play, SlidersHorizontal, TerminalSquare } from 'lucide-react';
import { useTBMStore } from '../../store/useTBMStore';

export type MobilePanel = 'telemetry' | 'controls' | 'events';

interface MobileCommandBarProps {
  activePanel: MobilePanel | null;
  onTogglePanel: (panel: MobilePanel) => void;
}

export function MobileCommandBar({ activePanel, onTogglePanel }: MobileCommandBarProps) {
  const paused = useTBMStore((state) => state.paused);
  const activeFaults = useTBMStore((state) => state.faults.length);
  const togglePause = useTBMStore((state) => state.togglePause);

  return (
    <nav className="mobile-command-bar" aria-label="Compact operator controls">
      <button
        type="button"
        className={activePanel === 'telemetry' ? 'is-active' : ''}
        onClick={() => onTogglePanel('telemetry')}
        aria-expanded={activePanel === 'telemetry'}
        aria-controls="telemetry-panel"
        data-testid="mobile-telemetry"
      >
        <Activity size={17} />
        <span>Telemetry</span>
      </button>
      <button
        type="button"
        className={activePanel === 'controls' ? 'is-active' : ''}
        onClick={() => onTogglePanel('controls')}
        aria-expanded={activePanel === 'controls'}
        aria-controls="control-panel"
        data-testid="mobile-controls"
      >
        <SlidersHorizontal size={17} />
        <span>Command</span>
        {activeFaults > 0 && <i aria-label={`${activeFaults} active faults`}>{activeFaults}</i>}
      </button>
      <button
        type="button"
        className={paused ? 'is-paused' : ''}
        onClick={togglePause}
        aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
        aria-pressed={paused}
        data-testid="mobile-pause"
      >
        {paused ? <Play size={18} /> : <Pause size={18} />}
        <span>{paused ? 'Resume' : 'Pause'}</span>
      </button>
      <button
        type="button"
        className={activePanel === 'events' ? 'is-active' : ''}
        onClick={() => onTogglePanel('events')}
        aria-expanded={activePanel === 'events'}
        aria-controls="event-log-panel"
        data-testid="mobile-events"
      >
        <TerminalSquare size={17} />
        <span>Events</span>
      </button>
    </nav>
  );
}
