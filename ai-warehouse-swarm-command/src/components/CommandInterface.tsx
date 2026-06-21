import {
  Activity,
  Ban,
  BatteryCharging,
  Bot,
  BotOff,
  Box,
  Clock3,
  Flame,
  Focus,
  Gauge,
  Grid3X3,
  Network,
  PackageCheck,
  PackageOpen,
  Pause,
  Play,
  PlugZap,
  Radio,
  RotateCcw,
  Route,
  ShieldCheck,
  Tags,
  Timer,
  TrendingUp,
  TriangleAlert,
  Warehouse,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { formatSimTime } from '../simulation/layout'
import { useSimulation } from '../simulation/SimulationContext'
import type { InjectedEvent, OrderState, OverlaySettings, RobotStatus } from '../simulation/types'

export type MobilePanel = 'operations' | 'inspector' | 'events'

const statusClass = (status: RobotStatus): string => status.toLowerCase().replace(' ', '-')

function MetricRow({ icon: Icon, label, value, detail, tone }: {
  icon: LucideIcon
  label: string
  value: string | number
  detail?: string
  tone?: 'good' | 'warn' | 'critical'
}) {
  return (
    <div className="metric-row">
      <Icon size={15} aria-hidden="true" />
      <div className="metric-copy">
        <span>{label}</span>
        {detail && <small>{detail}</small>}
      </div>
      <strong className={tone ? `tone-${tone}` : undefined}>{value}</strong>
    </div>
  )
}

function PanelCloseButton({ onClose, label }: { onClose: () => void; label: string }) {
  return (
    <button className="panel-close" type="button" onClick={onClose} aria-label={label} title={label}>
      <X size={14} aria-hidden="true" />
    </button>
  )
}

export function TopBar() {
  const { snapshot, actions } = useSimulation()
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-mark"><Warehouse size={20} aria-hidden="true" /></div>
        <div>
          <strong>AI Warehouse Swarm Command</strong>
          <span>FC DFW-7 · Live digital twin</span>
        </div>
      </div>

      <div className="top-status" aria-live="polite">
        <span className={`live-pill ${snapshot.running ? 'is-live' : 'is-paused'}`}>
          <Radio size={13} aria-hidden="true" /> {snapshot.running ? 'SIMULATION LIVE' : 'SIMULATION PAUSED'}
        </span>
        <span className="clock-readout"><Clock3 size={14} aria-hidden="true" /> {formatSimTime(snapshot.time)}</span>
      </div>

      <div className="transport-controls">
        <button
          className="icon-action primary"
          type="button"
          onClick={actions.toggleRunning}
          title={snapshot.running ? 'Pause simulation' : 'Resume simulation'}
          aria-label={snapshot.running ? 'Pause simulation' : 'Resume simulation'}
        >
          {snapshot.running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>{snapshot.running ? 'Pause' : 'Resume'}</span>
        </button>
        <button
          className="icon-action reset-action"
          type="button"
          onClick={actions.resetSimulation}
          title="Reset simulation scenario"
          aria-label="Reset simulation scenario"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
        <div className="speed-control" role="group" aria-label="Simulation speed">
          {[0.5, 1, 2, 4].map((speed) => (
            <button
              key={speed}
              type="button"
              className={snapshot.speedMultiplier === speed ? 'is-active' : ''}
              onClick={() => actions.setSpeed(speed)}
              aria-pressed={snapshot.speedMultiplier === speed}
              aria-label={`Set simulation speed to ${speed} times`}
            >
              {speed}×
            </button>
          ))}
        </div>
        <label className="speed-select-wrap">
          <span className="sr-only">Simulation speed</span>
          <select
            value={snapshot.speedMultiplier}
            onChange={(event) => actions.setSpeed(Number(event.target.value))}
            aria-label="Simulation speed"
          >
            {[0.5, 1, 2, 4].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
          </select>
        </label>
      </div>
    </header>
  )
}

const EVENT_CONTROLS: Array<{ type: InjectedEvent; label: string; detail: string; icon: LucideIcon }> = [
  { type: 'rush-order', label: 'Rush order', detail: 'Inject P5 work', icon: Zap },
  { type: 'block-aisle', label: 'Block aisle', detail: 'Force reroutes', icon: Ban },
  { type: 'charger-outage', label: 'Charger outage', detail: 'Remove capacity', icon: PlugZap },
  { type: 'robot-failure', label: 'Robot failure', detail: 'Stop one AMR', icon: BotOff },
  { type: 'demand-surge', label: 'Peak surge', detail: '4.3× arrivals', icon: TrendingUp },
]

export function KpiPanel({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { snapshot, actions } = useSimulation()
  const { metrics } = snapshot
  const healthTone = metrics.swarmHealth >= 82 ? 'good' : metrics.swarmHealth >= 65 ? 'warn' : 'critical'
  const congestionTone = metrics.congestionIndex < 35 ? 'good' : metrics.congestionIndex < 65 ? 'warn' : 'critical'

  return (
    <aside
      id="operations-panel"
      className={`left-panel panel-surface ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Live operations and event controls"
    >
      <section className="panel-section kpi-section">
        <div className="section-heading">
          <div><Activity size={15} aria-hidden="true" /><span>Live operations</span></div>
          <div className="heading-actions"><small>{snapshot.robots.length} AMRs</small><PanelCloseButton onClose={onClose} label="Close operations panel" /></div>
        </div>
        <div className="health-strip">
          <div>
            <span>Swarm health</span>
            <strong className={`tone-${healthTone}`}>{Math.round(metrics.swarmHealth)}</strong>
          </div>
          <div className="health-track" aria-label={`Swarm health ${Math.round(metrics.swarmHealth)} percent`}>
            <span style={{ width: `${metrics.swarmHealth}%` }} />
          </div>
        </div>
        <div className="metric-stack">
          <MetricRow icon={PackageCheck} label="Orders completed" value={metrics.ordersCompleted} />
          <MetricRow icon={PackageOpen} label="Orders pending" value={metrics.ordersPending} tone={metrics.ordersPending > 30 ? 'warn' : undefined} />
          <MetricRow icon={Timer} label="Avg fulfillment" value={metrics.averageFulfillmentTime > 0 ? `${Math.round(metrics.averageFulfillmentTime)}s` : '—'} />
          <MetricRow icon={Gauge} label="Throughput" value={`${Math.round(metrics.throughputPerHour)}/h`} />
          <MetricRow icon={Bot} label="Robots active" value={metrics.robotsActive} />
          <MetricRow icon={BatteryCharging} label="Charging / en route" value={metrics.robotsCharging} />
          <MetricRow icon={TriangleAlert} label="Robots blocked" value={metrics.robotsBlocked} tone={metrics.robotsBlocked > 0 ? 'critical' : 'good'} />
          <MetricRow icon={Flame} label="Congestion index" value={`${Math.round(metrics.congestionIndex)}%`} tone={congestionTone} />
          <MetricRow icon={ShieldCheck} label="Battery risk" value={metrics.batteryRiskCount} tone={metrics.batteryRiskCount > 0 ? 'warn' : 'good'} />
        </div>
      </section>

      <section className="panel-section event-injector">
        <div className="section-heading">
          <div><Zap size={15} aria-hidden="true" /><span>Inject event</span></div>
          <small>Operator controls</small>
        </div>
        <div className="event-control-grid">
          {EVENT_CONTROLS.map(({ type, label, detail, icon: Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => actions.injectEvent(type)}
              aria-label={`${label}: ${detail}`}
            >
              <Icon size={15} aria-hidden="true" />
              <span><strong>{label}</strong><small>{detail}</small></span>
            </button>
          ))}
        </div>
        {snapshot.surgeRemaining > 0 && (
          <div className="surge-readout" role="status">
            <TrendingUp size={14} aria-hidden="true" /> Peak demand active · {Math.ceil(snapshot.surgeRemaining)}s
          </div>
        )}
      </section>
    </aside>
  )
}

const OVERLAYS: Array<{ key: keyof OverlaySettings; label: string; icon: LucideIcon }> = [
  { key: 'routes', label: 'Routes', icon: Route },
  { key: 'heatmap', label: 'Congestion', icon: Flame },
  { key: 'robotIds', label: 'IDs', icon: Tags },
  { key: 'batteries', label: 'Battery', icon: BatteryCharging },
  { key: 'assignments', label: 'Assignments', icon: Network },
  { key: 'grid', label: 'Grid', icon: Grid3X3 },
]

export function SceneToolbar({ onResetCamera }: { onResetCamera: () => void }) {
  const { snapshot, actions } = useSimulation()
  return (
    <div className="scene-toolbar" role="group" aria-label="Scene overlays and camera controls">
      {OVERLAYS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          className={snapshot.overlays[key] ? 'is-active' : ''}
          onClick={() => actions.toggleOverlay(key)}
          aria-pressed={snapshot.overlays[key]}
          aria-label={`Toggle ${label.toLowerCase()} overlay`}
          title={`Toggle ${label.toLowerCase()} overlay`}
        >
          <Icon size={15} aria-hidden="true" /><span>{label}</span>
        </button>
      ))}
      <span className="toolbar-divider" aria-hidden="true" />
      <button type="button" onClick={onResetCamera} aria-label="Fit warehouse in view" title="Fit warehouse in view">
        <Focus size={15} aria-hidden="true" /><span>Fit view</span>
      </button>
    </div>
  )
}

function RobotInspector() {
  const { snapshot, actions } = useSimulation()
  const robot = snapshot.selectedRobotId
    ? snapshot.robots.find((candidate) => candidate.id === snapshot.selectedRobotId)
    : undefined

  if (!robot) {
    return (
      <div className="empty-inspector">
        <Bot size={28} aria-hidden="true" />
        <strong>Select an AMR</strong>
        <span>Click any robot in the scene to inspect live telemetry and status history.</span>
      </div>
    )
  }

  const order = robot.orderId ? snapshot.orders.find((candidate) => candidate.id === robot.orderId) : undefined
  return (
    <div className="robot-inspector">
      <div className="inspector-title-row">
        <div>
          <span className="eyebrow">Autonomous mobile robot</span>
          <h2>{robot.id}</h2>
        </div>
        <div className="inspector-actions">
          <span className={`status-badge status-${statusClass(robot.status)}`}>{robot.status}</span>
          <button type="button" onClick={() => actions.selectRobot(null)} aria-label="Clear robot selection" title="Clear selection">
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="battery-detail">
        <div><span>Battery reserve</span><strong>{Math.round(robot.battery)}%</strong></div>
        <div className={`battery-track ${robot.battery < 20 ? 'is-low' : ''}`} aria-label={`Battery ${Math.round(robot.battery)} percent`}>
          <span style={{ width: `${robot.battery}%` }} />
        </div>
      </div>

      <div className="telemetry-grid">
        <div><span>Speed</span><strong>{robot.speed.toFixed(1)} m/s</strong></div>
        <div><span>ETA</span><strong>{order ? `${Math.ceil(order.eta)}s` : '—'}</strong></div>
        <div><span>Completed</span><strong>{robot.completedCount}</strong></div>
        <div><span>Route nodes</span><strong>{robot.route.length}</strong></div>
      </div>

      <div className="task-readout">
        <span>Current task</span>
        <strong>{robot.goalLabel}</strong>
        {order ? (
          <button type="button" onClick={() => actions.selectOrder(order.id)}>
            <Box size={14} aria-hidden="true" /> {order.id} · P{order.priority}
          </button>
        ) : (
          <small>No assigned order</small>
        )}
      </div>

      <div className="history-list">
        <div className="subheading">Status history</div>
        {robot.statusHistory.slice(0, 6).map((entry, index) => (
          <div className="history-row" key={`${entry.time}-${entry.status}-${index}`}>
            <i className={`history-dot status-${statusClass(entry.status)}`} />
            <div><strong>{entry.status}</strong><span>{entry.note}</span></div>
            <time>{formatSimTime(entry.time)}</time>
          </div>
        ))}
      </div>
    </div>
  )
}

function OrderRow({ order }: { order: OrderState }) {
  const { snapshot, actions } = useSimulation()
  const selected = snapshot.selectedOrderId === order.id
  return (
    <button
      type="button"
      className={`order-row ${selected ? 'is-selected' : ''}`}
      onClick={() => actions.selectOrder(selected ? null : order.id)}
      aria-pressed={selected}
      aria-label={`${order.id}, priority ${order.priority}, ${order.shelfIds.length} pick stops, ${order.status}`}
    >
      <span className={`priority-mark p${order.priority}`}>P{order.priority}</span>
      <div>
        <strong>{order.id}{order.rush ? ' · RUSH' : ''}</strong>
        <span>{order.shelfIds.length} stop{order.shelfIds.length === 1 ? '' : 's'} → {order.packStationId}</span>
      </div>
      <div className="order-state">
        <strong>{order.assignedRobotId ?? 'QUEUED'}</strong>
        <span>{order.assignedRobotId ? `${Math.ceil(order.eta)}s` : `${Math.round(snapshot.time - order.createdAt)}s wait`}</span>
      </div>
    </button>
  )
}

function SelectedOrderDetail() {
  const { snapshot, actions } = useSimulation()
  const order = snapshot.selectedOrderId
    ? snapshot.orders.find((candidate) => candidate.id === snapshot.selectedOrderId)
    : undefined
  if (!order) return null

  return (
    <div className="selected-order-detail">
      <div className="selected-detail-heading">
        <div className="subheading">Highlighted order path</div>
        <button type="button" onClick={() => actions.selectOrder(null)} aria-label="Clear highlighted order" title="Clear highlighted order">
          <X size={13} aria-hidden="true" />
        </button>
      </div>
      <div className="selected-order-head">
        <div><strong>{order.id}</strong><span>{order.status}</span></div>
        <span className={`priority-mark p${order.priority}`}>P{order.priority}</span>
      </div>
      <div className="order-route-string">
        {order.shelfIds.map((shelf, index) => <span key={shelf}>{index + 1}. {shelf}</span>)}
        <span>→ {order.packStationId}</span>
      </div>
      {order.assignedRobotId && (
        <button className="text-action" type="button" onClick={() => actions.selectRobot(order.assignedRobotId)}>
          Inspect assigned {order.assignedRobotId}
        </button>
      )}
    </div>
  )
}

export function InspectorPanel({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { snapshot } = useSimulation()
  const queue = snapshot.orders
    .filter((order) => order.status !== 'Completed')
    .sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt)
    .slice(0, 14)

  return (
    <aside
      id="inspector-panel"
      className={`right-panel panel-surface ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Robot inspector and order priority queue"
    >
      <section className="panel-section inspector-section">
        <div className="section-heading">
          <div><Bot size={15} aria-hidden="true" /><span>Unit inspector</span></div>
          <div className="heading-actions"><small>Click scene to select</small><PanelCloseButton onClose={onClose} label="Close inspector panel" /></div>
        </div>
        <RobotInspector />
      </section>

      <section className="panel-section queue-section">
        <div className="section-heading">
          <div><PackageOpen size={15} aria-hidden="true" /><span>Priority queue</span></div>
          <small>{snapshot.metrics.ordersPending} open</small>
        </div>
        <SelectedOrderDetail />
        <div className="order-list">
          {queue.length > 0
            ? queue.map((order) => <OrderRow key={order.id} order={order} />)
            : <div className="queue-empty"><PackageCheck size={22} aria-hidden="true" /><strong>Queue clear</strong><span>New orders will appear automatically.</span></div>}
        </div>
      </section>
    </aside>
  )
}

export function EventTimeline({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { snapshot } = useSimulation()
  return (
    <footer
      id="events-panel"
      className={`event-timeline panel-surface ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Operational event log"
    >
      <div className="timeline-heading">
        <div><Clock3 size={15} aria-hidden="true" /><strong>Operational event log</strong></div>
        <div className="heading-actions"><span>{snapshot.events.length} recent events</span><PanelCloseButton onClose={onClose} label="Close event log" /></div>
      </div>
      <div className="timeline-scroll">
        {snapshot.events.slice(0, 12).map((event) => (
          <article key={event.id} className={`timeline-event severity-${event.severity}`}>
            <time>{formatSimTime(event.time)}</time>
            <i />
            <div><strong>{event.title}</strong><span>{event.message}</span></div>
          </article>
        ))}
      </div>
    </footer>
  )
}

export function SceneLegend() {
  const statuses: RobotStatus[] = ['Picking', 'Delivering', 'Charging', 'Idle', 'Rerouting', 'Blocked']
  return (
    <div className="scene-legend" aria-label="Robot status legend">
      {statuses.map((status) => (
        <span key={status}><i className={`status-${statusClass(status)}`} />{status}</span>
      ))}
    </div>
  )
}

export function MobilePanelDock({
  openPanel,
  onToggle,
}: {
  openPanel: MobilePanel | null
  onToggle: (panel: MobilePanel) => void
}) {
  const { snapshot } = useSimulation()
  const selectedRobot = snapshot.selectedRobotId?.replace('AMR-', '')
  const items: Array<{ key: MobilePanel; label: string; icon: LucideIcon; badge: string | number }> = [
    { key: 'operations', label: 'Operations', icon: Activity, badge: Math.round(snapshot.metrics.swarmHealth) },
    { key: 'inspector', label: 'Inspect', icon: Bot, badge: selectedRobot ?? snapshot.metrics.ordersPending },
    { key: 'events', label: 'Events', icon: Clock3, badge: snapshot.events.length },
  ]

  return (
    <nav className="mobile-panel-dock" aria-label="Command panels">
      {items.map(({ key, label, icon: Icon, badge }) => (
        <button
          key={key}
          type="button"
          className={openPanel === key ? 'is-active' : ''}
          onClick={() => onToggle(key)}
          aria-expanded={openPanel === key}
          aria-controls={`${key === 'events' ? 'events' : key}-panel`}
        >
          <Icon size={17} aria-hidden="true" />
          <span>{label}</span>
          <strong>{badge}</strong>
        </button>
      ))}
    </nav>
  )
}
