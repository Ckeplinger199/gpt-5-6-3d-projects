import { Eye, Layers, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { OVERLAY_LABELS } from '../../data/labels';
import { useTBMStore } from '../../store/useTBMStore';
import type { OverlayKey } from '../../types/simulator';

const OVERLAYS = Object.keys(OVERLAY_LABELS) as OverlayKey[];

export function OverlayDock() {
  const [open, setOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const overlays = useTBMStore((state) => state.overlays);
  const toggleOverlay = useTBMStore((state) => state.toggleOverlay);
  const activeCount = Object.values(overlays).filter(Boolean).length;

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', closeOnOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('pointerdown', closeOnOutside);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={dockRef} className={`overlay-dock ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="overlay-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="technical-overlay-menu"
        aria-label={`Technical overlays, ${activeCount} active`}
      >
        {open ? <X size={15} /> : <Layers size={15} />}
        <span>Overlays</span>
        <i>{activeCount}</i>
      </button>
      {open && (
        <div id="technical-overlay-menu" className="overlay-menu" role="group" aria-label="Technical overlays">
          <div className="overlay-menu-heading"><Eye size={14} /><strong>Technical overlays</strong></div>
          {OVERLAYS.map((overlay) => (
            <label key={overlay} className="overlay-option">
              <input
                type="checkbox"
                checked={overlays[overlay]}
                onChange={() => toggleOverlay(overlay)}
                data-testid={`overlay-${overlay}`}
              />
              <span>{OVERLAY_LABELS[overlay]}</span>
              <i />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
