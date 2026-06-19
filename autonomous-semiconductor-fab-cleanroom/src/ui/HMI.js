const TELEMETRY_FIELDS = [
  ['fabState', 'Fab state'],
  ['scenario', 'Scenario'],
  ['currentLot', 'Current lot'],
  ['currentWafer', 'Current wafer'],
  ['recipe', 'Recipe'],
  ['utilization', 'Tool utilization', (value) => `${value.toFixed(1)}%`],
  ['wip', 'WIP count'],
  ['throughput', 'Throughput', (value) => `${value.toFixed(1)} lots/hr`],
  ['yield', 'Yield', (value) => `${value.toFixed(2)}%`],
  ['defects', 'Defect count'],
  ['particleCount', 'Particles', (value) => `${value} #/m³`],
  ['temperature', 'Temperature', (value) => `${value.toFixed(2)} °C`],
  ['humidity', 'Humidity', (value) => `${value.toFixed(1)}% RH`],
  ['airflow', 'Airflow'],
  ['lithographyProgress', 'Lithography', (value) => `${value.toFixed(0)}%`],
  ['etchRemaining', 'Etch remaining', (value) => `${value.toFixed(1)} s`],
  ['depositionThickness', 'Deposition', (value) => `${value.toFixed(1)} nm`],
  ['cmpProgress', 'CMP polish', (value) => `${value.toFixed(0)}%`],
  ['metrology', 'Metrology result'],
  ['inspection', 'Inspection status'],
  ['amhsQueue', 'AMHS queue'],
  ['carrierMoving', 'Carriers moving'],
  ['toolAvailability', 'Tool availability'],
  ['emergencyStop', 'E-stop status'],
];

const CAMERA_PRESETS = [
  ['overview', 'Overview'],
  ['lithography', 'Lithography'],
  ['amhs', 'AMHS overhead'],
  ['robot', 'Wafer robot'],
  ['metrology', 'Metrology'],
  ['top', 'Top-down map'],
  ['cinematic', 'Cinematic orbit'],
];

const PROCESS_TOOLS = [
  ['lithography', 'Lithography Scanner'],
  ['etch', 'Etch Chamber'],
  ['deposition', 'Deposition / CVD'],
  ['cmp', 'CMP / Polishing'],
  ['metrology', 'Metrology Station'],
  ['inspection', 'Inspection Station'],
];

const RECIPES = [
  'DUV-193-N7',
  'EUV-LINE-13NM',
  'RIE-SiN-42',
  'RIE-OXIDE-60',
  'PECVD-ILD-48NM',
  'PECVD-ILD-100NM',
  'ALD-HK-25',
  'CMP-OXIDE-65S',
  'CMP-COPPER-48S',
];

export class HMI {
  constructor(app, root) {
    this.app = app;
    this.root = root;
    this.panel = root.querySelector('#hmi-panel');
    this.logContainer = root.querySelector('#event-log');
    this.lastUpdate = -Infinity;
    this.lotOptionsSignature = '';
    this.logUnsubscribe = null;
    this._build();
    this._bind();
    this._populateLots(true);
    this._renderLog();
    this.logUnsubscribe = app.eventLog.subscribe(() => this._renderLog());
  }

  _build() {
    this.panel.innerHTML = `
      <div class="panel-head">
        <div>
          <div class="eyebrow">FAB CONTROL / BAY 07</div>
          <h2>Autonomous Operations</h2>
        </div>
        <button class="icon-button" type="button" data-action="collapse-ui" aria-label="Collapse control panel" title="Collapse control panel">×</button>
      </div>

      <section class="control-section control-section--primary">
        <div class="section-title"><span>Line control</span><span class="section-code">OPS-01</span></div>
        <div class="primary-controls">
          <button class="button button--start" type="button" data-action="start">Start fab</button>
          <button class="button" type="button" data-action="pause">Pause</button>
          <button class="button" type="button" data-action="reset">Reset</button>
          <button class="button button--danger" type="button" data-action="estop">Emergency stop</button>
        </div>
        <div class="control-grid control-grid--two">
          <label class="switch-row">
            <span>Auto dispatch</span>
            <input type="checkbox" id="auto-mode" checked />
            <span class="switch"></span>
          </label>
          <label class="switch-row">
            <span>Follow FOUP</span>
            <input type="checkbox" id="follow-foup" />
            <span class="switch"></span>
          </label>
        </div>
        <label class="range-row" for="speed-control">
          <span>Simulation speed</span>
          <strong id="speed-value">1.00×</strong>
          <input id="speed-control" type="range" min="0.25" max="5" value="1" step="0.25" />
        </label>
      </section>

      <details class="control-section" open>
        <summary><span>Scenario & failures</span><span class="section-code">SCN-04</span></summary>
        <div class="section-body">
          <label class="field-row">
            <span>Active scenario</span>
            <select id="scenario-select">
              <option>Normal production</option>
              <option>High-priority lot</option>
              <option>Contamination alert</option>
              <option>Tool maintenance delay</option>
              <option>Yield-loss investigation</option>
              <option>Night shift automation</option>
            </select>
          </label>
          <div class="control-grid control-grid--two">
            <label class="switch-row switch-row--alert">
              <span>Contamination</span>
              <input type="checkbox" id="contamination-toggle" />
              <span class="switch"></span>
            </label>
            <label class="switch-row switch-row--warn">
              <span>Maintenance hold</span>
              <input type="checkbox" id="maintenance-toggle" />
              <span class="switch"></span>
            </label>
          </div>
        </div>
      </details>

      <details class="control-section" open>
        <summary><span>Camera matrix</span><span class="section-code">CAM-07</span></summary>
        <div class="section-body camera-grid">
          ${CAMERA_PRESETS.map(([id, label]) => `<button class="button button--compact" type="button" data-camera="${id}" aria-pressed="false">${label}</button>`).join('')}
        </div>
      </details>

      <details class="control-section" open>
        <summary><span>Manual dispatch</span><span class="section-code">MAN-12</span></summary>
        <div class="section-body manual-stack">
          <label class="field-row">
            <span>FOUP lot</span>
            <select id="lot-select"></select>
          </label>
          <label class="field-row">
            <span>Destination</span>
            <select id="tool-select">
              ${PROCESS_TOOLS.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
            </select>
          </label>
          <button class="button button--accent" type="button" data-action="dispatch">Dispatch selected lot</button>
          <div class="separator"></div>
          <label class="field-row">
            <span>Wafer robot</span>
            <select id="robot-select">
              <option value="0">WR-01 / Process bay</option>
              <option value="1">WR-02 / Thin-film bay</option>
              <option value="2">WR-03 / Metro bay</option>
            </select>
          </label>
          <div class="jog-grid">
            <button class="button button--compact" type="button" data-action="jog-rot-minus">Rotate −</button>
            <button class="button button--compact" type="button" data-action="jog-rot-plus">Rotate +</button>
            <button class="button button--compact" type="button" data-action="jog-ext-minus">Retract</button>
            <button class="button button--compact" type="button" data-action="jog-ext-plus">Extend</button>
          </div>
          <div class="control-grid control-grid--two">
            <button class="button" type="button" data-action="pick-wafer">Pick wafer</button>
            <button class="button" type="button" data-action="place-wafer">Place wafer</button>
          </div>
          <label class="field-row">
            <span>Process recipe</span>
            <select id="recipe-select">
              ${RECIPES.map((recipe) => `<option>${recipe}</option>`).join('')}
            </select>
          </label>
          <div class="control-grid control-grid--two">
            <button class="button button--warn" type="button" data-action="force-hold" aria-pressed="false">Force hold</button>
            <button class="button" type="button" data-action="release-hold">Release / pass</button>
          </div>
        </div>
      </details>

      <details class="control-section telemetry-section" open>
        <summary><span>Live telemetry</span><span class="section-code">TEL-24</span></summary>
        <div class="section-body telemetry-grid">
          ${TELEMETRY_FIELDS.map(([key, label]) => `
            <div class="telemetry-row telemetry-row--${key}">
              <span>${label}</span>
              <strong data-telemetry="${key}">—</strong>
            </div>`).join('')}
        </div>
      </details>

      <details class="control-section tool-section" open>
        <summary><span>Tool matrix</span><span class="section-code">EQP-06</span></summary>
        <div class="section-body tool-matrix">
          ${PROCESS_TOOLS.map(([id, label]) => `
            <button class="tool-card" type="button" data-tool-focus="${id}">
              <span class="tool-card__head"><span>${label}</span><i data-tool-status="${id}">READY</i></span>
              <span class="progress-track"><span data-tool-progress="${id}"></span></span>
            </button>`).join('')}
        </div>
      </details>
    `;
  }

  _bind() {
    const on = (selector, event, handler) => {
      const element = this.root.querySelector(selector);
      element?.addEventListener(event, handler);
      return element;
    };

    this.panel.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-action]');
      if (actionButton) this._handleAction(actionButton.dataset.action);
      const cameraButton = event.target.closest('[data-camera]');
      if (cameraButton) this.app.setCameraMode(cameraButton.dataset.camera);
      const toolButton = event.target.closest('[data-tool-focus]');
      if (toolButton) this.app.focusTool(toolButton.dataset.toolFocus);
    });

    on('#auto-mode', 'change', (event) => this.app.setAutoMode(event.target.checked));
    on('#follow-foup', 'change', (event) => this.app.setFollowFOUP(event.target.checked));
    on('#speed-control', 'input', (event) => {
      this.app.setSpeed(Number(event.target.value));
      this.root.querySelector('#speed-value').textContent = `${Number(event.target.value).toFixed(2)}×`;
    });
    on('#scenario-select', 'change', (event) => this.app.setScenario(event.target.value));
    on('#contamination-toggle', 'change', (event) => this.app.setContamination(event.target.checked));
    on('#maintenance-toggle', 'change', (event) => {
      const selectedTool = this.root.querySelector('#tool-select').value;
      this.app.setMaintenanceHold(selectedTool, event.target.checked);
    });
    on('#lot-select', 'change', (event) => this.app.selectFOUP(Number(event.target.value)));
    on('#robot-select', 'change', (event) => this.app.selectRobot(Number(event.target.value)));
    on('#recipe-select', 'change', (event) => this.app.setRecipe(event.target.value));
    on('#tool-select', 'change', () => {
      const toolId = this.root.querySelector('#tool-select').value;
      this.root.querySelector('#maintenance-toggle').checked = this.app.tools[toolId].maintenanceHold;
    });
    on('#ui-toggle', 'click', () => this._setCollapsed(!this.root.classList.contains('ui-collapsed')));
  }

  _setCollapsed(collapsed) {
    this.root.classList.toggle('ui-collapsed', collapsed);
    const toggle = this.root.querySelector('#ui-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', String(!collapsed));
  }

  _handleAction(action) {
    const lotSelect = this.root.querySelector('#lot-select');
    const toolSelect = this.root.querySelector('#tool-select');
    const robotSelect = this.root.querySelector('#robot-select');
    switch (action) {
      case 'start': this.app.start(); break;
      case 'pause': this.app.togglePause(); break;
      case 'reset': this.app.reset(); break;
      case 'estop': this.app.emergencyStop(); break;
      case 'collapse-ui': this._setCollapsed(true); break;
      case 'dispatch': this.app.manualDispatch(Number(lotSelect.value), toolSelect.value); break;
      case 'jog-rot-minus': this.app.jogRobot(Number(robotSelect.value), 'rotation', -0.18); break;
      case 'jog-rot-plus': this.app.jogRobot(Number(robotSelect.value), 'rotation', 0.18); break;
      case 'jog-ext-minus': this.app.jogRobot(Number(robotSelect.value), 'extension', -0.28); break;
      case 'jog-ext-plus': this.app.jogRobot(Number(robotSelect.value), 'extension', 0.28); break;
      case 'pick-wafer': this.app.manualPickWafer(Number(robotSelect.value)); break;
      case 'place-wafer': this.app.manualPlaceWafer(Number(robotSelect.value)); break;
      case 'force-hold': this.app.forceInspection('HOLD'); break;
      case 'release-hold': this.app.forceInspection('PASS'); break;
      default: break;
    }
  }

  _populateLots(force = false) {
    const select = this.root.querySelector('#lot-select');
    if (!select) return;
    const current = String(this.app.selectedFOUP?.index ?? 0);
    const signature = this.app.foups
      .map((foup) => `${foup.index}|${foup.data.lotId}|${foup.data.priority}|${foup.data.status}`)
      .join('~');
    if (force || signature !== this.lotOptionsSignature) {
      select.innerHTML = this.app.foups.map((foup) => (
        `<option value="${foup.index}">${foup.data.lotId} · ${foup.data.priority} · ${foup.data.status}</option>`
      )).join('');
      this.lotOptionsSignature = signature;
    }
    select.value = current;
  }

  _renderLog() {
    const entries = this.app.eventLog.entries.slice(0, 42);
    this.logContainer.innerHTML = entries.map((entry) => `
      <div class="log-entry log-entry--${entry.level}">
        <time>${this.app.eventLog.formatTime(entry.timestamp)}</time>
        <span>${entry.message}</span>
      </div>`).join('') || '<div class="log-empty">Awaiting fab events…</div>';
  }

  update(snapshot, elapsed) {
    if (elapsed - this.lastUpdate < 0.12) return;
    this.lastUpdate = elapsed;
    for (const [key, , formatter] of TELEMETRY_FIELDS) {
      const element = this.root.querySelector(`[data-telemetry="${key}"]`);
      if (!element) continue;
      const value = snapshot[key];
      element.textContent = formatter ? formatter(Number(value || 0)) : String(value ?? '—');
    }

    const state = snapshot.fabState;
    const stateBadge = this.root.querySelector('#fab-state-badge');
    stateBadge.textContent = state;
    stateBadge.dataset.state = state;
    this.root.querySelector('#lot-badge').textContent = snapshot.currentLot;
    this.root.querySelector('#particle-badge').textContent = `${snapshot.particleCount} #/m³`;
    const estop = this.app.emergencyStopActive;
    const pending = Boolean(this.app.pendingManualOperation);
    const selectedRobot = this.app.robots[this.app.selectedRobotIndex];
    const anyHeldWafer = this.app.robots.some((robot) => Boolean(robot.heldWafer));
    const manualMaterialInFlight = this.app.hasManualMaterialInFlight();
    const selectedFoup = this.app.selectedFOUP;
    const selectedLotInterlocked = this.app.isLotInterlocked(selectedFoup);
    const selectedLotHeld = Boolean(selectedFoup?.data?.holdRequested || selectedFoup?.data?.status === 'HOLD');
    const setDisabled = (selector, disabled) => {
      const element = this.root.querySelector(selector);
      if (element) element.disabled = Boolean(disabled);
    };

    const pauseButton = this.root.querySelector('[data-action="pause"]');
    const startButton = this.root.querySelector('[data-action="start"]');
    if (pauseButton) pauseButton.textContent = this.app.paused ? 'Resume' : 'Pause';
    if (startButton) startButton.textContent = this.app.paused ? 'Resume fab' : 'Start fab';
    setDisabled('[data-action="start"]', estop || !this.app.autoMode || manualMaterialInFlight || (this.app.running && !this.app.paused));
    setDisabled('[data-action="pause"]', estop || !this.app.running);
    setDisabled('[data-action="estop"]', estop);

    const autoMode = this.root.querySelector('#auto-mode');
    const followFoup = this.root.querySelector('#follow-foup');
    const contamination = this.root.querySelector('#contamination-toggle');
    const scenario = this.root.querySelector('#scenario-select');
    if (autoMode) autoMode.checked = this.app.autoMode;
    if (followFoup) followFoup.checked = this.app.followFOUP;
    if (contamination) contamination.checked = this.app.contaminationActive;
    if (scenario) scenario.value = this.app.scenario;
    setDisabled('#auto-mode', estop || manualMaterialInFlight);
    setDisabled('#speed-control', estop);
    setDisabled('#scenario-select', estop);
    setDisabled('#contamination-toggle', estop);
    setDisabled('#maintenance-toggle', estop);
    const speedControl = this.root.querySelector('#speed-control');
    const speedValue = this.root.querySelector('#speed-value');
    if (speedControl) speedControl.value = String(this.app.speed);
    if (speedValue) speedValue.textContent = `${this.app.speed.toFixed(2)}×`;
    const robotSelect = this.root.querySelector('#robot-select');
    const recipeSelect = this.root.querySelector('#recipe-select');
    if (robotSelect) robotSelect.value = String(this.app.selectedRobotIndex);
    if (recipeSelect) recipeSelect.value = this.app.selectedRecipe;
    const selectedToolId = this.root.querySelector('#tool-select')?.value;
    const maintenanceToggle = this.root.querySelector('#maintenance-toggle');
    if (selectedToolId && maintenanceToggle) maintenanceToggle.checked = Boolean(this.app.tools[selectedToolId]?.maintenanceHold);

    this._populateLots();
    setDisabled('#lot-select', estop || pending);
    setDisabled('#tool-select', estop || pending);
    setDisabled('#robot-select', estop || pending);
    setDisabled('#recipe-select', estop);
    setDisabled('[data-action="dispatch"]', estop || pending || manualMaterialInFlight || selectedLotInterlocked || selectedLotHeld);
    for (const action of ['jog-rot-minus', 'jog-rot-plus', 'jog-ext-minus', 'jog-ext-plus']) {
      setDisabled(`[data-action="${action}"]`, estop || pending || selectedRobot?.busy);
    }
    setDisabled('[data-action="pick-wafer"]', estop || pending || selectedRobot?.busy || anyHeldWafer || Boolean(this.app.manualWafer) || selectedLotInterlocked || selectedLotHeld);
    setDisabled('[data-action="place-wafer"]', estop || pending || selectedRobot?.busy || !selectedRobot?.heldWafer);
    setDisabled('[data-action="force-hold"]', estop);
    setDisabled('[data-action="release-hold"]', estop);

    const startReason = !this.app.autoMode
      ? 'Enable Auto dispatch to start a production cycle.'
      : manualMaterialInFlight
        ? 'Return the manual wafer before starting production.'
        : '';
    if (startButton) startButton.title = startReason;
    const dispatchButton = this.root.querySelector('[data-action="dispatch"]');
    const pickButton = this.root.querySelector('[data-action="pick-wafer"]');
    const lotReason = selectedLotInterlocked
      ? 'Selected lot is interlocked by the active automatic cycle.'
      : selectedLotHeld
        ? 'Release the selected inspection hold first.'
        : '';
    if (dispatchButton) dispatchButton.title = lotReason;
    if (pickButton) pickButton.title = lotReason;

    const holdActive = selectedLotHeld;
    const holdButton = this.root.querySelector('[data-action="force-hold"]');
    if (holdButton) {
      holdButton.classList.toggle('is-active', holdActive);
      holdButton.setAttribute('aria-pressed', String(holdActive));
    }
    this.root.classList.toggle('manual-mode', !this.app.autoMode);

    this.root.querySelectorAll('[data-camera]').forEach((button) => {
      const active = button.dataset.camera === this.app.cameraMode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    for (const [id] of PROCESS_TOOLS) {
      const tool = this.app.tools[id];
      const status = this.root.querySelector(`[data-tool-status="${id}"]`);
      const bar = this.root.querySelector(`[data-tool-progress="${id}"]`);
      if (status) {
        status.textContent = tool.status;
        status.dataset.status = tool.status;
      }
      if (bar) bar.style.width = `${Math.max(2, tool.progress * 100)}%`;
      const card = this.root.querySelector(`[data-tool-focus="${id}"]`);
      card?.classList.toggle('is-active', this.app.stateMachine.processTool?.id === id);
    }
  }

  destroy() {
    this.logUnsubscribe?.();
  }
}
