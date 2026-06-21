export function LoadingOverlay({ visible }: { visible: boolean }) {
  return (
    <div className={`loading-overlay ${visible ? 'is-visible' : ''}`}>
      <div className="loading-mark"><span /><span /><span /></div>
      <div className="loading-title">PIT WALL <b>ENDURANCE COMMAND</b></div>
      <div className="loading-status"><span>SYNCING RACE CONTROL</span><i /></div>
      <div className="loading-codes"><span>TELEMETRY BUS · ONLINE</span><span>TRACK CAMERA · ONLINE</span><span>WEATHER RADAR · ONLINE</span></div>
    </div>
  )
}
