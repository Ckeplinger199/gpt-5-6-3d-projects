import { useEffect, useRef, useState } from 'react';
import { TBMScene } from './components/scene/TBMScene';
import { CameraDock } from './components/ui/CameraDock';
import { ControlPanel } from './components/ui/ControlPanel';
import { EventLog } from './components/ui/EventLog';
import { KPIPanel } from './components/ui/KPIPanel';
import { MobileCommandBar, type MobilePanel } from './components/ui/MobileCommandBar';
import { OverlayDock } from './components/ui/OverlayDock';
import { SceneHud } from './components/ui/SceneHud';
import { TopBar } from './components/ui/TopBar';
import { useTBMStore } from './store/useTBMStore';

export default function App() {
  const [activePanel, setActivePanel] = useState<MobilePanel | null>(null);
  const [compactLayout, setCompactLayout] = useState(() => window.matchMedia('(max-width: 1100px)').matches);
  const selectedSubsystem = useTBMStore((state) => state.selectedSubsystem);
  const previousSubsystem = useRef(selectedSubsystem);

  useEffect(() => {
    window.render_tbm_to_text = () => JSON.stringify(useTBMStore.getState().renderToText());
    window.advanceTime = (milliseconds: number) => {
      const duration = Math.max(0, Math.min(milliseconds, 15 * 60 * 1000));
      let remaining = duration;
      while (remaining > 0) {
        const step = Math.min(500, remaining);
        useTBMStore.getState().advance(step);
        remaining -= step;
      }
      return useTBMStore.getState().renderToText();
    };
    document.documentElement.dataset.tbmReady = 'true';

    return () => {
      delete document.documentElement.dataset.tbmReady;
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1100px)');
    const update = () => setCompactLayout(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setActivePanel(null);
  }, [compactLayout]);

  useEffect(() => {
    if (previousSubsystem.current !== selectedSubsystem) {
      previousSubsystem.current = selectedSubsystem;
      if (compactLayout) setActivePanel('controls');
    }
  }, [compactLayout, selectedSubsystem]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePanel(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const togglePanel = (panel: MobilePanel) => {
    setActivePanel((current) => current === panel ? null : panel);
  };

  return (
    <main className="app-shell">
      <TBMScene />
      <TopBar />
      {activePanel && (
        <button
          type="button"
          className="mobile-panel-backdrop"
          onClick={() => setActivePanel(null)}
          aria-label="Close open operator panel"
        />
      )}
      <KPIPanel mobileOpen={activePanel === 'telemetry'} onClose={() => setActivePanel(null)} />
      <ControlPanel mobileOpen={activePanel === 'controls'} onClose={() => setActivePanel(null)} />
      <SceneHud />
      <OverlayDock />
      <CameraDock />
      <EventLog mobileOpen={activePanel === 'events'} onClose={() => setActivePanel(null)} />
      <MobileCommandBar activePanel={activePanel} onTogglePanel={togglePanel} />
    </main>
  );
}
