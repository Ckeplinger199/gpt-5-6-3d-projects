import { formatDuration, formatPercent } from '../utils/math.js';

const scenarioLabels = {
  normal: 'Normal operations',
  peak: 'Peak gate traffic',
  priority: 'Priority vessel loading',
  maintenance: 'Crane maintenance delay',
  highwind: 'High wind safety slowdown',
  customs: 'Customs inspection hold',
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export class HMI {
  constructor(app, root) {
    this.app = app;
    this.root = root;
    this.lastLogVersion = -1;
    this.mobilePanel = 'scene';
    this.render();
    this.bind();
    this.populateOptions();
    this.setupLayoutObserver();
    this.setMobilePanel('scene');
  }

  render() {
    this.root.innerHTML = `
      <div class="hmi">
        <header class="topbar">
          <div class="brand">
            <div class="brand-kicker">Terminal Operating System / Digital Twin</div>
            <div class="brand-title">AUTONOMOUS MEGAPORT CONTAINER TERMINAL</div>
          </div>
          <div class="status-stack">
            <span id="system-status" class="status-badge" data-state="READY">READY</span>
            <span id="sim-clock" class="clock-chip">00:00:00</span>
          </div>
          <div class="toolbar">
            <button id="start-btn" class="control-btn primary" data-mobile-label="Start">Start Operations</button>
            <button id="pause-btn" class="control-btn" data-mobile-label="Pause">Pause</button>
            <button id="reset-btn" class="control-btn" data-mobile-label="Reset">Reset</button>
            <button id="estop-btn" class="control-btn danger" data-mobile-label="E-Stop">Emergency Stop</button>
            <button id="dispatch-mode-btn" class="toggle-btn active desktop-secondary">Auto Dispatch</button>
            <button id="sound-btn" class="toggle-btn desktop-secondary">Sound Muted</button>
            <button id="night-btn" class="toggle-btn desktop-secondary">Night Mode</button>
          </div>
        </header>

        <nav class="mobile-panel-nav" aria-label="Terminal display panels">
          <button type="button" class="mobile-panel-btn active" data-mobile-panel="scene">Scene</button>
          <button type="button" class="mobile-panel-btn" data-mobile-panel="telemetry">Status</button>
          <button type="button" class="mobile-panel-btn" data-mobile-panel="control">Controls</button>
          <button type="button" class="mobile-panel-btn" data-mobile-panel="minimap">Map</button>
          <button type="button" class="mobile-panel-btn" data-mobile-panel="log">Events</button>
        </nav>

        <section class="hmi-panel telemetry-panel">
          <div class="panel-header"><span>Live Terminal Telemetry</span><span id="scenario-mini">NORMAL</span></div>
          <div class="panel-body">
            <div class="metric-grid">
              <div class="metric"><div class="metric-label">Throughput / hour</div><div id="metric-throughput" class="metric-value">0 TEU</div></div>
              <div class="metric"><div class="metric-label">Processed</div><div id="metric-processed" class="metric-value">0</div></div>
              <div class="metric metric-wide"><div class="metric-label">Ship loading progress</div><div id="metric-ship" class="metric-value small">0/24</div><div class="progress-track"><div id="ship-progress" class="progress-fill"></div></div></div>
              <div class="metric"><div class="metric-label">Yard occupancy</div><div id="metric-yard" class="metric-value">0%</div></div>
              <div class="metric"><div class="metric-label">Gate queue</div><div id="metric-gate" class="metric-value">0</div></div>
              <div class="metric metric-wide"><div class="metric-label">Truck fleet</div><div id="metric-fleet" class="metric-value small">0 moving</div></div>
              <div class="metric"><div class="metric-label">Average wait</div><div id="metric-wait" class="metric-value">0.0 s</div></div>
              <div class="metric"><div class="metric-label">Crane utilization</div><div id="metric-crane" class="metric-value">0%</div></div>
              <div class="metric"><div class="metric-label">Wind</div><div id="metric-wind" class="metric-value">0.0 m/s</div></div>
              <div class="metric"><div class="metric-label">Safety</div><div id="metric-safety" class="metric-value small">NOMINAL</div></div>
              <div class="metric metric-wide metric-current"><div class="metric-label">Current container</div><div id="metric-container" class="metric-value small">No active container</div></div>
            </div>
          </div>
        </section>

        <section class="hmi-panel control-panel">
          <div class="panel-header"><span>Operations Control</span><span id="speed-readout" class="range-readout">1.00×</span></div>

          <div class="section">
            <div class="section-title">Simulation and scenario</div>
            <div class="field-row">
              <label><span class="field-label">Scenario</span><select id="scenario-select">
                ${Object.entries(scenarioLabels).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
              </select></label>
              <label><span class="field-label">Time scale</span><input id="speed-slider" type="range" min="0.25" max="5" step="0.25" value="1"></label>
            </div>
            <div class="field-row">
              <button id="dispatch-mode-panel-btn" class="toggle-btn active">Auto Dispatch</button>
              <button id="night-panel-btn" class="toggle-btn">Day / Night</button>
            </div>
            <div id="manual-mode-note" class="control-hint">Automatic dispatch is managing fleet and cranes.</div>
          </div>

          <div class="section">
            <div class="section-title">Camera network</div>
            <div class="button-grid">
              <button class="camera-btn active" data-camera="overview">Overview</button>
              <button class="camera-btn" data-camera="gate">Gate complex</button>
              <button class="camera-btn" data-camera="yard">Yard stacks</button>
              <button class="camera-btn" data-camera="quay">Quay crane</button>
              <button class="camera-btn" data-camera="ship">Ship loading</button>
              <button class="camera-btn" data-camera="follow">Truck follow</button>
              <button class="camera-btn" data-camera="top">Top-down map</button>
              <button class="camera-btn" data-camera="cinematic">Cinematic orbit</button>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Manual truck dispatch</div>
            <div class="field-row">
              <label><span class="field-label">Select truck</span><select id="truck-select"></select></label>
              <label><span class="field-label">Destination</span><select id="destination-select"></select></label>
            </div>
            <div class="field-row single"><button id="manual-dispatch-btn" class="control-btn primary">Dispatch Selected Truck</button></div>
          </div>

          <div class="section">
            <div class="section-title">Manual crane kinematics</div>
            <div class="field-row single"><label><span class="field-label">Select crane</span><select id="crane-select"></select></label></div>
            <div class="button-grid three" style="margin-top:7px">
              <button class="jog-btn" data-axis="gantry" data-dir="-1">Gantry −</button>
              <button class="jog-btn" data-axis="gantry" data-dir="1">Gantry +</button>
              <button class="jog-btn" data-axis="trolley" data-dir="-1">Trolley −</button>
              <button class="jog-btn" data-axis="trolley" data-dir="1">Trolley +</button>
              <button class="jog-btn" data-axis="hoist" data-dir="-1">Hoist ↓</button>
              <button class="jog-btn" data-axis="hoist" data-dir="1">Hoist ↑</button>
            </div>
            <div class="field-row">
              <button id="attach-btn" class="control-btn">Attach Spreader</button>
              <button id="release-btn" class="control-btn">Release Spreader</button>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Container priority</div>
            <div class="field-row">
              <select id="priority-select"><option>STANDARD</option><option>HIGH</option><option>EXPEDITE</option></select>
              <button id="priority-btn" class="control-btn">Apply Priority</button>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Selected asset</div>
            <div id="asset-card" class="asset-card">No asset selected</div>
            <div id="route-readout" class="route-readout">No active assignment</div>
          </div>
        </section>

        <section class="hmi-panel log-panel">
          <div class="panel-header"><span>Diagnostics Event Stream</span><span>LIVE</span></div>
          <div id="event-list" class="event-list"></div>
        </section>

        <section class="hmi-panel minimap-shell">
          <div class="panel-header"><span>Live Logistics Map</span><span class="map-legend"><span class="map-key trucks">AGV</span><span class="map-key cranes">CRANE</span><span class="map-key target">TARGET</span></span></div>
          <canvas id="minimap-canvas" aria-label="Live port minimap"></canvas>
        </section>

        <div id="toast-stack" class="toast-stack"></div>
      </div>
    `;
  }

  bind() {
    const q = (selector) => this.root.querySelector(selector);
    q('#start-btn').addEventListener('click', () => this.app.start());
    q('#pause-btn').addEventListener('click', () => this.app.togglePause());
    q('#reset-btn').addEventListener('click', () => this.app.reset());
    q('#estop-btn').addEventListener('click', () => this.app.emergencyStop());
    q('#dispatch-mode-btn').addEventListener('click', () => this.app.setAutoDispatch(!this.app.autoDispatch));
    q('#dispatch-mode-panel-btn').addEventListener('click', () => this.app.setAutoDispatch(!this.app.autoDispatch));
    q('#sound-btn').addEventListener('click', () => this.app.toggleAudio());
    q('#night-btn').addEventListener('click', () => this.app.toggleNight());
    q('#night-panel-btn').addEventListener('click', () => this.app.toggleNight());
    q('#scenario-select').addEventListener('change', (event) => this.app.applyScenario(event.target.value));
    q('#speed-slider').addEventListener('input', (event) => this.app.setSpeed(Number(event.target.value)));

    this.root.querySelectorAll('[data-camera]').forEach((button) => {
      button.addEventListener('click', () => this.app.setCameraMode(button.dataset.camera));
    });

    q('#truck-select').addEventListener('change', (event) => {
      const truck = this.app.trucks.find((candidate) => candidate.id === event.target.value);
      if (truck) this.app.selectAsset(truck);
    });
    q('#manual-dispatch-btn').addEventListener('click', () => {
      this.app.manualDispatch(q('#truck-select').value, q('#destination-select').value);
    });

    q('#crane-select').addEventListener('change', (event) => {
      const crane = [...this.app.yardCranes, ...this.app.quayCranes].find((candidate) => candidate.id === event.target.value);
      if (crane) this.app.selectAsset(crane);
    });
    this.root.querySelectorAll('[data-axis]').forEach((button) => {
      button.addEventListener('click', () => this.app.jogCrane(
        q('#crane-select').value,
        button.dataset.axis,
        Number(button.dataset.dir),
      ));
    });
    q('#attach-btn').addEventListener('click', () => this.app.manualSpreader(q('#crane-select').value, 'attach'));
    q('#release-btn').addEventListener('click', () => this.app.manualSpreader(q('#crane-select').value, 'release'));
    q('#priority-btn').addEventListener('click', () => this.app.applySelectedPriority(q('#priority-select').value));

    this.root.querySelectorAll('[data-mobile-panel]').forEach((button) => {
      button.addEventListener('click', () => this.setMobilePanel(button.dataset.mobilePanel));
    });
  }

  setupLayoutObserver() {
    const topbar = this.root.querySelector('.topbar');
    const update = () => {
      const bottom = Math.ceil(topbar.getBoundingClientRect().bottom);
      this.root.style.setProperty('--topbar-bottom', `${bottom}px`);
    };
    this.layoutObserver = new ResizeObserver(update);
    this.layoutObserver.observe(topbar);
    window.addEventListener('resize', update);
    update();
  }

  setMobilePanel(panel) {
    const allowed = new Set(['scene', 'telemetry', 'control', 'minimap', 'log']);
    this.mobilePanel = allowed.has(panel) ? panel : 'scene';
    const hmi = this.root.querySelector('.hmi');
    hmi.dataset.mobilePanel = this.mobilePanel;
    this.root.querySelectorAll('[data-mobile-panel]').forEach((button) => {
      const active = button.dataset.mobilePanel === this.mobilePanel;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (this.mobilePanel === 'minimap') {
      requestAnimationFrame(() => this.app.minimap?.update());
    }
    this.app.hotspots?.update();
  }

  populateOptions() {
    const truckSelect = this.root.querySelector('#truck-select');
    truckSelect.innerHTML = this.app.trucks.map((truck) => `<option value="${truck.id}">${truck.id}</option>`).join('');

    const preferredDestinations = [
      'GATE_ENTRY', 'GATE_PORTAL', 'WEIGHBRIDGE', 'A_TRANSFER', 'B_TRANSFER', 'C_TRANSFER',
      'CUSTOMS', 'CHARGE', 'POOL', 'STAGING', 'Q1', 'Q2', 'EXIT',
    ];
    const destinationSelect = this.root.querySelector('#destination-select');
    destinationSelect.innerHTML = preferredDestinations.map((id) => {
      const node = this.app.graph.getNode(id);
      return `<option value="${id}">${escapeHtml(node?.label ?? id)}</option>`;
    }).join('');

    const cranes = [...this.app.yardCranes, ...this.app.quayCranes];
    this.root.querySelector('#crane-select').innerHTML = cranes.map((crane) => `<option value="${crane.id}">${crane.id}</option>`).join('');
  }

  update(snapshot) {
    const q = (selector) => this.root.querySelector(selector);
    const status = q('#system-status');
    status.textContent = snapshot.terminalState;
    status.dataset.state = snapshot.terminalState;
    q('#sim-clock').textContent = formatDuration(snapshot.simTime);
    q('#scenario-mini').textContent = snapshot.scenario.toUpperCase();
    q('#metric-throughput').textContent = `${snapshot.throughput} TEU`;
    q('#metric-processed').textContent = String(snapshot.processed);
    q('#metric-ship').textContent = snapshot.shipProgressText;
    q('#ship-progress').style.width = formatPercent(snapshot.shipProgress);
    q('#metric-yard').textContent = formatPercent(snapshot.yardOccupancy);
    q('#metric-gate').textContent = String(snapshot.gateQueue);
    q('#metric-fleet').textContent = snapshot.fleet;
    q('#metric-wait').textContent = `${snapshot.averageWait.toFixed(1)} s`;
    q('#metric-crane').textContent = formatPercent(snapshot.craneUtilization);
    q('#metric-wind').textContent = `${snapshot.wind.toFixed(1)} m/s`;
    q('#metric-safety').textContent = snapshot.safety;
    q('#metric-container').textContent = snapshot.currentContainer;
    q('#speed-readout').textContent = `${snapshot.speed.toFixed(2)}×`;

    const asset = snapshot.selected;
    q('#asset-card').innerHTML = `<strong>${escapeHtml(asset.title)}</strong>\n${asset.lines.map(escapeHtml).join('\n')}`;
    q('#route-readout').textContent = snapshot.activeRoute;

    const pause = q('#pause-btn');
    pause.textContent = snapshot.paused ? 'Resume' : 'Pause';
    pause.dataset.mobileLabel = snapshot.paused ? 'Resume' : 'Pause';
    pause.disabled = snapshot.eStop || !snapshot.running;
    q('#start-btn').disabled = snapshot.eStop || (snapshot.running && !snapshot.paused);

    for (const selector of ['#dispatch-mode-btn', '#dispatch-mode-panel-btn']) {
      const button = q(selector);
      button.textContent = snapshot.autoDispatch ? 'Auto Dispatch' : 'Manual Dispatch';
      button.classList.toggle('active', snapshot.autoDispatch);
      button.setAttribute('aria-pressed', String(snapshot.autoDispatch));
    }
    q('#sound-btn').textContent = this.app.audio.muted ? 'Sound Muted' : 'Sound On';
    q('#sound-btn').classList.toggle('active', !this.app.audio.muted);
    q('#sound-btn').setAttribute('aria-pressed', String(!this.app.audio.muted));
    q('#night-btn').classList.toggle('active', snapshot.night);
    q('#night-panel-btn').classList.toggle('active', snapshot.night);
    q('#night-btn').setAttribute('aria-pressed', String(snapshot.night));
    q('#night-panel-btn').setAttribute('aria-pressed', String(snapshot.night));
    q('#scenario-select').value = this.app.scenario;
    q('#speed-slider').value = String(snapshot.speed);

    this.root.querySelectorAll('[data-camera]').forEach((button) => {
      const active = button.dataset.camera === this.app.cameraMode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const manualEnabled = !snapshot.autoDispatch
      && !snapshot.eStop
      && snapshot.running
      && !snapshot.paused;
    q('#manual-dispatch-btn').disabled = !manualEnabled;
    this.root.querySelectorAll('.jog-btn').forEach((button) => { button.disabled = !manualEnabled; });
    q('#attach-btn').disabled = !manualEnabled;
    q('#release-btn').disabled = !manualEnabled;

    const manualNote = snapshot.eStop
      ? 'Manual controls are locked until Reset clears the emergency stop.'
      : snapshot.autoDispatch
        ? 'Automatic dispatch is managing fleet and cranes.'
        : !snapshot.running
          ? 'Start operations to enable manual routing and crane motion.'
          : snapshot.paused
            ? 'Resume operations to enable manual routing and crane motion.'
            : 'Manual dispatch active. Commands apply to idle, available assets.';
    q('#manual-mode-note').textContent = manualNote;
    for (const selector of ['#manual-dispatch-btn', '#attach-btn', '#release-btn']) {
      q(selector).title = manualEnabled ? '' : manualNote;
    }
    this.root.querySelectorAll('.jog-btn').forEach((button) => {
      button.title = manualEnabled ? '' : manualNote;
    });

    if (this.lastLogVersion !== this.app.eventLog.version) {
      this.lastLogVersion = this.app.eventLog.version;
      q('#event-list').innerHTML = this.app.eventLog.latest(9).map((entry) => `
        <div class="event-row">
          <span class="event-time">${entry.time}</span>
          <span class="event-level ${entry.level === 'warn' ? 'warn' : entry.level === 'alert' ? 'alert' : ''}">${escapeHtml(entry.category)}</span>
          <span class="event-message">${escapeHtml(entry.message)}</span>
        </div>
      `).join('');
    }
  }

  notify(message) {
    const stack = this.root.querySelector('#toast-stack');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    stack.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2800);
  }
}
