import { formatCompact } from '../utils/math.js';

const MOBILE_PANELS = new Set(['scene', 'controls', 'telemetry']);

export class HMI {
  constructor({ container, modeOptions, cameraPresets, callbacks, telemetry, eventLog }) {
    this.container = container;
    this.callbacks = callbacks;
    this.telemetry = telemetry;
    this.eventLog = eventLog;
    this.cameraMode = 'overview';
    this.mobilePanel = 'scene';
    this.state = 'idle';
    this.modeShort = 'INFERENCE';
    this.unsubscribers = [];

    this.element = document.createElement('div');
    this.element.className = 'hud';
    this.element.dataset.mobilePanel = this.mobilePanel;
    this.element.innerHTML = this.template(modeOptions, cameraPresets);
    container.appendChild(this.element);

    this.cacheElements();
    this.bindControls();
    this.unsubscribers.push(telemetry.subscribe((values) => this.updateTelemetry(values)));
    this.unsubscribers.push(eventLog.subscribe(() => this.renderLog()));
    this.renderLog();
  }

  template(modeOptions, cameraPresets) {
    const modeMarkup = modeOptions.map((mode) => `<option value="${mode.id}">${mode.label}</option>`).join('');
    const cameraLabels = {
      overview: ['Overview', 'OV'],
      core: ['Core', 'CO'],
      attention: ['Attention', 'AT'],
      reasoning: ['Reasoning', 'RE'],
      memory: ['Memory', 'ME'],
      tools: ['Tools', 'TL'],
      verification: ['Verify', 'VE'],
      output: ['Output', 'OU'],
      top: ['Top-down', 'TD'],
      cinematic: ['Cinematic', 'CI'],
    };
    const cameraMarkup = Object.entries(cameraPresets).map(([id, preset]) => {
      const [label, compact] = cameraLabels[id] || [preset.label, preset.label.slice(0, 2).toUpperCase()];
      return `
        <button class="btn${id === 'overview' ? ' is-active' : ''}" type="button" data-camera="${id}" title="${preset.label}" aria-label="${preset.label}">
          <span class="camera-label">${label}</span><span class="camera-compact" aria-hidden="true">${compact}</span>
        </button>
      `;
    }).join('');

    return `
      <header class="hud-topbar">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true"></div>
          <div class="brand-title">
            <strong><span class="brand-title-long">GPT-5.6: The Latent Engine</span><span class="brand-title-short">GPT-5.6 // Latent</span></strong>
            <span class="brand-subtitle">Frontier cognition observatory // build 056.LATENT</span>
          </div>
        </div>
        <div class="mode-chip">Mode <strong data-ui="mode-chip">Inference Run</strong></div>
        <div class="transport" aria-label="Simulation transport controls">
          <div class="state-chip" data-ui="state-chip" data-state="idle"><span class="state-dot"></span><strong data-ui="state-text">IDLE</strong></div>
          <button class="btn btn-primary" type="button" data-action="start" data-icon="▶" aria-label="Start simulation" title="Start simulation">Start</button>
          <button class="btn" type="button" data-action="pause" data-icon="Ⅱ" aria-label="Pause simulation" title="Pause simulation" disabled>Pause</button>
          <button class="btn" type="button" data-action="reset" data-icon="↺" aria-label="Reset simulation" title="Reset simulation">Reset</button>
          <button class="btn btn-danger" type="button" data-action="estop" data-icon="■" aria-label="Emergency stop" title="Emergency stop">E-Stop</button>
        </div>
      </header>

      <aside class="hud-panel hud-panel-left" aria-label="Latent engine controls">
        <div class="panel-scroll">
          <section class="panel-section">
            <h2 class="section-heading">Visualization mode</h2>
            <select data-control="mode" aria-label="Visualization mode" data-lockable>${modeMarkup}</select>
          </section>

          <section class="panel-section">
            <h2 class="section-heading">Simulation envelope</h2>
            <div class="control-row"><span class="control-label">Temporal speed</span><span class="control-value" data-ui="speed-value">1.00×</span></div>
            <input type="range" min="0.25" max="5" step="0.25" value="1" data-control="speed" aria-label="Simulation speed" data-lockable />
            <div class="control-row"><span class="control-label">Detail density</span><span class="control-value" data-ui="detail-value">66%</span></div>
            <input type="range" min="0.1" max="1" step="0.01" value="0.66" data-control="detail" aria-label="Detail density" data-lockable />
            <div class="control-row"><span class="control-label">Token flow intensity</span><span class="control-value" data-ui="flow-value">72%</span></div>
            <input type="range" min="0.1" max="1" step="0.01" value="0.72" data-control="flow" aria-label="Token flow intensity" data-lockable />
          </section>

          <section class="panel-section">
            <h2 class="section-heading">Visibility matrix</h2>
            <div class="toggle-grid">
              <label class="toggle">Labels<input type="checkbox" data-toggle="labels" checked /><span class="toggle-track"></span></label>
              <label class="toggle">Particles<input type="checkbox" data-toggle="particles" checked data-lockable /><span class="toggle-track"></span></label>
              <label class="toggle">Hotspots<input type="checkbox" data-toggle="hotspots" checked /><span class="toggle-track"></span></label>
              <label class="toggle">Safety field<input type="checkbox" data-toggle="safety" checked data-lockable /><span class="toggle-track"></span></label>
              <label class="toggle">Mute audio<input type="checkbox" data-toggle="mute" checked /><span class="toggle-track"></span></label>
            </div>
          </section>

          <section class="panel-section">
            <h2 class="section-heading">Manual interventions</h2>
            <div class="action-grid">
              <button class="btn" type="button" data-manual="prompt" data-lockable>Inject prompt burst</button>
              <button class="btn" type="button" data-manual="tool" data-lockable>Trigger tool call</button>
              <button class="btn" type="button" data-manual="verify" data-lockable>Verification pass</button>
              <button class="btn" type="button" data-manual="memory" data-lockable>Add memory shard</button>
              <button class="btn" type="button" data-manual="prune" data-lockable>Prune branch</button>
              <button class="btn" type="button" data-manual="creative" data-lockable>Boost creativity</button>
              <button class="btn" type="button" data-manual="eval" data-lockable>Run eval case</button>
              <button class="btn" type="button" data-manual="flush" data-lockable>Flush context</button>
              <button class="btn" type="button" data-manual="output" data-lockable>Generate output wave</button>
            </div>
          </section>
        </div>
      </aside>

      <aside class="hud-panel hud-panel-right" aria-label="Latent engine telemetry">
        <div class="panel-scroll">
          <section class="panel-section system-map-section">
            <h2 class="section-heading">Live system map</h2>
            <div class="system-map-wrap">
              <canvas class="system-map" data-ui="system-map"></canvas>
              <span class="map-legend" data-ui="map-legend">INFERENCE // IDLE</span>
            </div>
          </section>

          <section class="panel-section">
            <h2 class="section-heading">Live telemetry</h2>
            <div class="telemetry-grid">
              ${this.metric('tokenThroughput', 'Token throughput')}
              ${this.metric('contextUtilization', 'Context utilization')}
              ${this.metric('activeAttentionHeads', 'Attention heads')}
              ${this.metric('reasoningBranches', 'Reasoning branches')}
              ${this.metric('prunedBranches', 'Pruned branches')}
              ${this.metric('toolCallsActive', 'Tool calls active')}
              ${this.metric('verificationPassRate', 'Verification pass')}
              ${this.metric('safetyInterventions', 'Safety interventions')}
              ${this.metric('creativityLevel', 'Creativity level')}
              ${this.metric('outputCoherence', 'Output coherence')}
              ${this.metric('latencyEstimate', 'Latency estimate')}
              ${this.metric('evalScore', 'Eval score')}
              ${this.metric('memoryRetrievalCount', 'Memory retrievals')}
              ${this.metric('coreLoad', 'Core load')}
              ${this.metric('particleCount', 'Visible particles')}
              ${this.metric('cameraMode', 'Camera mode')}
            </div>
            <div class="load-meter" title="Core load"><span data-ui="load-meter"></span></div>
          </section>

          <section class="panel-section">
            <h2 class="section-heading">Diagnostics log</h2>
            <div class="event-log" data-ui="event-log" role="log" aria-live="polite"></div>
          </section>
        </div>
      </aside>

      <nav class="mobile-panel-nav" aria-label="Mobile HUD panels">
        <button class="btn is-active" type="button" data-mobile-panel="scene" aria-pressed="true">Scene</button>
        <button class="btn" type="button" data-mobile-panel="controls" aria-pressed="false">Controls</button>
        <button class="btn" type="button" data-mobile-panel="telemetry" aria-pressed="false">Telemetry</button>
      </nav>

      <div class="hud-bottom" aria-label="Camera controls">
        <div class="camera-strip">${cameraMarkup}</div>
      </div>

      <div class="crosshair" aria-hidden="true"></div>
      <div class="hotspot-layer" data-ui="hotspot-layer"></div>
      <div class="toast-stack" data-ui="toast-stack"></div>
      <div class="estop-overlay" data-ui="estop-overlay">
        <div class="estop-card">E-Stop Latched<small>Reset required before restart</small></div>
      </div>
    `;
  }

  metric(id, label) {
    return `<div class="metric" data-metric-card="${id}"><span>${label}</span><strong data-metric="${id}">—</strong></div>`;
  }

  cacheElements() {
    this.startButton = this.element.querySelector('[data-action="start"]');
    this.pauseButton = this.element.querySelector('[data-action="pause"]');
    this.resetButton = this.element.querySelector('[data-action="reset"]');
    this.estopButton = this.element.querySelector('[data-action="estop"]');
    this.stateChip = this.element.querySelector('[data-ui="state-chip"]');
    this.stateText = this.element.querySelector('[data-ui="state-text"]');
    this.modeChip = this.element.querySelector('[data-ui="mode-chip"]');
    this.modeSelect = this.element.querySelector('[data-control="mode"]');
    this.speedInput = this.element.querySelector('[data-control="speed"]');
    this.detailInput = this.element.querySelector('[data-control="detail"]');
    this.flowInput = this.element.querySelector('[data-control="flow"]');
    this.speedValue = this.element.querySelector('[data-ui="speed-value"]');
    this.detailValue = this.element.querySelector('[data-ui="detail-value"]');
    this.flowValue = this.element.querySelector('[data-ui="flow-value"]');
    this.logElement = this.element.querySelector('[data-ui="event-log"]');
    this.mapCanvas = this.element.querySelector('[data-ui="system-map"]');
    this.mapLegend = this.element.querySelector('[data-ui="map-legend"]');
    this.hotspotLayer = this.element.querySelector('[data-ui="hotspot-layer"]');
    this.toastStack = this.element.querySelector('[data-ui="toast-stack"]');
    this.estopOverlay = this.element.querySelector('[data-ui="estop-overlay"]');
    this.loadMeter = this.element.querySelector('[data-ui="load-meter"]');
    this.mobilePanelButtons = [...this.element.querySelectorAll('[data-mobile-panel]')];
  }

  bindControls() {
    this.startButton.addEventListener('click', () => this.callbacks.onStart?.());
    this.pauseButton.addEventListener('click', () => this.callbacks.onPause?.());
    this.resetButton.addEventListener('click', () => this.callbacks.onReset?.());
    this.estopButton.addEventListener('click', () => this.callbacks.onEStop?.());

    this.modeSelect.addEventListener('change', (event) => this.callbacks.onMode?.(event.target.value));
    this.speedInput.addEventListener('input', (event) => {
      const value = Number(event.target.value);
      this.speedValue.textContent = `${value.toFixed(2)}×`;
      this.callbacks.onSpeed?.(value);
    });
    this.detailInput.addEventListener('input', (event) => {
      const value = Number(event.target.value);
      this.detailValue.textContent = `${Math.round(value * 100)}%`;
      this.callbacks.onDetail?.(value);
    });
    this.flowInput.addEventListener('input', (event) => {
      const value = Number(event.target.value);
      this.flowValue.textContent = `${Math.round(value * 100)}%`;
      this.callbacks.onFlow?.(value);
    });

    this.element.querySelectorAll('[data-toggle]').forEach((input) => {
      input.addEventListener('change', (event) => {
        const id = event.target.dataset.toggle;
        const checked = event.target.checked;
        const handlers = {
          labels: this.callbacks.onToggleLabels,
          particles: this.callbacks.onToggleParticles,
          hotspots: this.callbacks.onToggleHotspots,
          safety: this.callbacks.onToggleSafety,
          mute: this.callbacks.onMute,
        };
        handlers[id]?.(checked);
      });
    });

    this.element.querySelectorAll('[data-manual]').forEach((button) => {
      button.addEventListener('click', () => {
        this.callbacks.onManual?.(button.dataset.manual);
        this.toast(button.textContent.trim());
        this.revealScene();
      });
    });

    this.element.querySelectorAll('[data-camera]').forEach((button) => {
      button.addEventListener('click', () => {
        const changed = this.callbacks.onCamera?.(button.dataset.camera);
        if (changed !== false) this.revealScene();
      });
    });

    this.mobilePanelButtons.forEach((button) => {
      button.addEventListener('click', () => this.setMobilePanel(button.dataset.mobilePanel));
    });
  }

  setState(snapshot) {
    this.state = snapshot.state;
    this.element.dataset.state = snapshot.state;
    this.stateChip.dataset.state = snapshot.state;
    this.stateText.textContent = snapshot.state.toUpperCase();
    this.startButton.disabled = snapshot.state !== 'idle' || snapshot.estopLatched;
    this.pauseButton.disabled = !['running', 'paused'].includes(snapshot.state) || snapshot.estopLatched;
    this.pauseButton.textContent = snapshot.state === 'paused' ? 'Resume' : 'Pause';
    this.pauseButton.dataset.icon = snapshot.state === 'paused' ? '▶' : 'Ⅱ';
    this.pauseButton.setAttribute('aria-label', snapshot.state === 'paused' ? 'Resume simulation' : 'Pause simulation');
    this.pauseButton.title = snapshot.state === 'paused' ? 'Resume simulation' : 'Pause simulation';
    this.estopButton.disabled = snapshot.state === 'estop';
    this.estopOverlay.classList.toggle('is-active', snapshot.state === 'estop');
    this.element.querySelectorAll('[data-lockable]').forEach((control) => {
      control.disabled = snapshot.state === 'estop';
    });
    this.element.querySelectorAll('[data-camera]').forEach((control) => {
      control.disabled = snapshot.state === 'estop';
    });
    this.mapLegend.textContent = `${this.modeShort} // ${snapshot.state.toUpperCase()}`;
    if (snapshot.state === 'estop') {
      this.setMobilePanel('scene');
      this.toast('Emergency stop latched — reset required', 'error');
    }
  }

  setMode(mode) {
    this.modeShort = mode.shortLabel.toUpperCase();
    this.modeSelect.value = mode.id;
    this.modeChip.textContent = mode.label;
    this.mapLegend.textContent = `${this.modeShort} // ${this.state.toUpperCase()}`;
  }

  setCameraMode(modeId) {
    this.cameraMode = modeId;
    this.element.querySelectorAll('[data-camera]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.camera === modeId);
    });
  }

  setToggle(id, checked) {
    const input = this.element.querySelector(`[data-toggle="${id}"]`);
    if (input) input.checked = Boolean(checked);
  }

  resetControls({ speed = 1, detail = 0.66, flow = 0.72, labels = true, particles = true, hotspots = true, safety = true, mode = 'inference', camera = 'overview' } = {}) {
    this.modeSelect.value = mode;
    this.speedInput.value = String(speed);
    this.detailInput.value = String(detail);
    this.flowInput.value = String(flow);
    this.speedValue.textContent = `${Number(speed).toFixed(2)}×`;
    this.detailValue.textContent = `${Math.round(Number(detail) * 100)}%`;
    this.flowValue.textContent = `${Math.round(Number(flow) * 100)}%`;
    this.setToggle('labels', labels);
    this.setToggle('particles', particles);
    this.setToggle('hotspots', hotspots);
    this.setToggle('safety', safety);
    this.setCameraMode(camera);
    this.setMobilePanel('scene');
  }

  setMobilePanel(panel) {
    if (!MOBILE_PANELS.has(panel)) return false;
    this.mobilePanel = panel;
    this.element.dataset.mobilePanel = panel;
    this.mobilePanelButtons.forEach((button) => {
      const active = button.dataset.mobilePanel === panel;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    return true;
  }

  revealScene() {
    if (window.matchMedia('(max-width: 900px)').matches) this.setMobilePanel('scene');
  }

  updateTelemetry(values) {
    const formatters = {
      tokenThroughput: (value) => `${formatCompact(value, 0)} tok/s`,
      contextUtilization: (value) => `${Math.round(value)}%`,
      activeAttentionHeads: (value) => Math.round(value).toString(),
      reasoningBranches: (value) => Math.round(value).toString(),
      prunedBranches: (value) => Math.round(value).toString(),
      toolCallsActive: (value) => Math.round(value).toString(),
      verificationPassRate: (value) => `${Math.round(value)}%`,
      safetyInterventions: (value) => Math.round(value).toString(),
      creativityLevel: (value) => `${Math.round(value)}%`,
      outputCoherence: (value) => `${Math.round(value)}%`,
      latencyEstimate: (value) => value > 0 ? `${Math.round(value)} ms` : '—',
      evalScore: (value) => value > 0 ? value.toFixed(1) : '—',
      memoryRetrievalCount: (value) => Math.round(value).toString(),
      coreLoad: (value) => `${Math.round(value)}%`,
      particleCount: (value) => formatCompact(value, 0),
      cameraMode: (value) => String(value),
    };

    Object.entries(formatters).forEach(([key, formatter]) => {
      const element = this.element.querySelector(`[data-metric="${key}"]`);
      if (element) element.textContent = formatter(values[key]);
    });

    this.loadMeter.style.width = `${Math.max(0, Math.min(100, values.coreLoad || 0))}%`;
    this.applyMetricTone('verificationPassRate', values.verificationPassRate, 78, 55);
    this.applyMetricTone('outputCoherence', values.outputCoherence, 82, 62);
    this.applyMetricTone('coreLoad', 100 - Math.abs(62 - values.coreLoad), 68, 46);
    this.applyMetricTone('latencyEstimate', values.latencyEstimate ? 150 - values.latencyEstimate : 100, 80, 35);
    this.mapLegend.textContent = `${this.modeShort} // ${values.simulationState}`;
  }

  applyMetricTone(id, value, goodThreshold, warningThreshold) {
    const card = this.element.querySelector(`[data-metric-card="${id}"]`);
    if (!card) return;
    card.dataset.tone = value >= goodThreshold ? 'good' : value >= warningThreshold ? 'warn' : 'danger';
  }

  renderLog() {
    const entries = this.eventLog.entries.slice(-18).reverse();
    this.logElement.innerHTML = entries.map((entry) => `
      <div class="log-entry" data-level="${entry.level}">
        <span class="log-time">${entry.time}</span>
        <span class="log-message">${escapeHtml(entry.message)}</span>
      </div>
    `).join('');
    this.logElement.scrollTop = 0;
  }

  toast(message, level = 'info') {
    while (this.toastStack.children.length >= 4) this.toastStack.firstElementChild?.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.level = level;
    toast.textContent = message;
    this.toastStack.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2900);
  }

  destroy() {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe?.());
    this.element.remove();
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
