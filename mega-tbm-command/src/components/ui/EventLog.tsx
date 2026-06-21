import { AlertCircle, CheckCircle2, ChevronDown, Info, TerminalSquare, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTBMStore } from '../../store/useTBMStore';
import { formatSimClock } from '../../utils/format';

const severityIcon = {
  INFO: <Info size={12} />,
  ADVISORY: <AlertCircle size={12} />,
  WARNING: <TriangleAlert size={12} />,
  CRITICAL: <TriangleAlert size={12} />,
  SUCCESS: <CheckCircle2 size={12} />,
};

interface EventLogProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function EventLog({ mobileOpen = false, onClose }: EventLogProps) {
  const [collapsed, setCollapsed] = useState(false);
  const events = useTBMStore((state) => state.events);
  const latest = [...events].reverse().slice(0, 7);

  useEffect(() => {
    if (mobileOpen) setCollapsed(false);
  }, [mobileOpen]);

  return (
    <section
      id="event-log-panel"
      className={`event-log ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Operational event log"
    >
      <div className="event-log-header">
        <div><TerminalSquare size={14} /><strong>Operational event log</strong><span>{events.length} records</span></div>
        <div className="event-log-actions">
          <button
            type="button"
            className="event-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand event log' : 'Collapse event log'}
            aria-expanded={!collapsed}
          >
            <ChevronDown size={15} />
          </button>
          <button type="button" className="panel-close" onClick={onClose} aria-label="Close event log">
            <X size={16} />
          </button>
        </div>
      </div>
      {!collapsed && (
        <div className="event-log-body" role="log" aria-live="polite" aria-relevant="additions">
          {latest.map((entry) => (
            <div className={`event-row severity-${entry.severity.toLowerCase()}`} key={entry.id}>
              <time>{formatSimClock(entry.simTime)}</time>
              <span className="event-severity">{severityIcon[entry.severity]} {entry.severity}</span>
              <p title={entry.message}>{entry.message}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
