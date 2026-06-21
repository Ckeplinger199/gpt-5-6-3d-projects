import { useGameStore } from '../game/store'

const controls = [
  ['Left click', 'Select object or character'],
  ['Double click', 'Queue an object’s default interaction'],
  ['Q / E', 'Rotate isometric camera'],
  ['Scroll', 'Zoom camera'],
  ['Space', 'Pause / resume'],
  ['1 / 2 / 3 / 4', 'Pause, 1×, 2×, 4×'],
  ['B', 'Toggle Build / Buy'],
  ['R', 'Rotate placement'],
  ['Esc', 'Cancel placement or close panel'],
]

export const HelpPanel = () => {
  const open = useGameStore((state) => state.helpOpen)
  const setOpen = useGameStore((state) => state.setHelpOpen)
  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="help-modal glass-panel" onMouseDown={(event) => event.stopPropagation()}>
        <header><div><span className="eyebrow">How to play</span><h2>Run the loft</h2></div><button className="close-button" onClick={() => setOpen(false)}>×</button></header>
        <p>Switch between Nova, Jax, and Maya. Queue object interactions, balance independent needs and High phases, earn money, pay daily bills, maintain the CloudDock Peak, and let autonomy create small emergent routines.</p>
        <div className="help-grid">
          {controls.map(([key, action]) => <div key={key}><kbd>{key}</kbd><span>{action}</span></div>)}
        </div>
        <div className="adult-note"><strong>Adult-only fictional simulation</strong><p>Every controllable character is 21+. The smart e-rig is presented as a stylized game mechanic, without real-world loading, dosing, temperature, sourcing, preparation, medical, or optimization guidance.</p></div>
      </section>
    </div>
  )
}
