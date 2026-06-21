import { formatNumber } from '../utils/math.js';

const CAMERA_LABELS = {
  overview: 'Overview',
  robot: 'Robot close-up',
  conveyor: 'Conveyor view',
  top: 'Top-down',
  tool: 'Weld tool close-up',
  cinematic: 'Cinematic orbit',
};

export class HMI {
  constructor(app, telemetry) {
    this.app = app;
    this.telemetry = telemetry;
    this.lastUpdate = -Infinity;
    this.lastLogId = null;
    this.muted = false;
    this.toolActiveManual = false;
    this.mobileView = 'scene';
    this.mobileMedia = window.matchMedia('(max-width: 820px)');

    this.root = document.createElement('div');
    this.root.className = 'hmi-root';
    this.root.innerHTML = this.template();
    app.root.appendChild(this.root);
    this.cacheElements();
    this.bindEvents();
    this.syncResponsiveLayout();
    this.mobileMedia.addEventListener?.('change', () => this.syncResponsiveLayout());
    this.update(0, true);
  }

  template() {
    const joints = this.app.robot.getJointMetadata();
    const jointRows = joints.map((joint, index) => `
      <div class="jog-row">
        <label for="joint-${index}"><span>${index + 1}</span>${joint.name}</label>
        <button type="button" class="jog-step" data-joint-step="${index}" data-direction="-1" aria-label="Decrease ${joint.name}">−</button>
        <input id="joint-${index}" type="range" class="joint-slider" data-joint="${index}"
          min="${joint.min}" max="${joint.max}" step="0.5" value="${joint.value}" disabled />
        <button type="button" class="jog-step" data-joint-step="${index}" data-direction="1" aria-label="Increase ${joint.name}">+</button>
        <output data-joint-output="${index}">${joint.value.toFixed(1)}°</output>
      </div>
    `).join('');

    const cameraButtons = Object.entries(CAMERA_LABELS).map(([key, label]) => `
      <button type="button" class="camera-btn" data-camera="${key}">${label}</button>
    `).join('');

    return `
      <header class="hmi-topbar">
        <div class="brand-block">
          <span class="brand-mark">RC</span>
          <div><strong>AUTONOMOUS CELL</strong><small>LINE 04 / STATION 270</small></div>
        </div>
        <div class="top-status">
          <span class="status-led" id="statusLed"></span>
          <strong id="stateText">READY</strong>
          <span id="operationText">Awaiting cycle start</span>
        </div>
        <div class="top-readouts">
          <span><small>CHASSIS</small><b id="topChassis">CHS-A7-0001</b></span>
          <span><small>CYCLE</small><b id="topCycle">0.0%</b></span>
          <span><small>LOCAL</small><b id="clockText">--:--:--</b></span>
        </div>
      </header>

      <section class="hmi-panel controls-panel" data-panel="controls">
        <button class="panel-collapse" type="button" aria-label="Collapse controls">−</button>
        <div class="panel-title"><span>01</span><strong>CELL CONTROL</strong><small>OPERATOR HMI</small></div>
        <div class="panel-body">
          <div class="primary-controls">
            <button type="button" id="startButton" class="control-btn primary"><span>▶</span>START</button>
            <button type="button" id="pauseButton" class="control-btn"><span>Ⅱ</span>PAUSE</button>
            <button type="button" id="resetButton" class="control-btn"><span>↺</span>RESET</button>
            <button type="button" id="eStopButton" class="control-btn danger"><span>■</span>E-STOP</button>
          </div>

          <div class="switch-grid">
            <button type="button" id="modeButton" class="switch-btn is-on"><i></i><span>AUTO MODE</span></button>
            <button type="button" id="gateButton" class="switch-btn is-on"><i></i><span>GATE CLOSED</span></button>
            <button type="button" id="muteButton" class="switch-btn is-on"><i></i><span>AUDIO ON</span></button>
          </div>

          <label class="field-label" for="taskMode">TASK PROGRAM</label>
          <select id="taskMode" class="hmi-select">
            <option value="full">Full auto cycle</option>
            <option value="welding">Welding demo</option>
            <option value="inspection">Inspection demo</option>
            <option value="pick">Pick-and-place demo</option>
          </select>

          <div class="speed-control">
            <div><label for="speedSlider">SIMULATION SPEED</label><output id="speedOutput">1.00×</output></div>
            <input id="speedSlider" type="range" min="0.25" max="3" step="0.05" value="1" />
            <div class="range-ticks"><span>0.25×</span><span>1×</span><span>2×</span><span>3×</span></div>
          </div>

          <details class="hmi-details camera-details" open>
            <summary>CAMERA PRESETS</summary>
            <div class="camera-grid">${cameraButtons}</div>
          </details>

          <details class="hmi-details jog-details">
            <summary>MANUAL JOINT JOG</summary>
            <div class="manual-lock" id="manualLock">SWITCH TO MANUAL MODE TO JOG</div>
            <div class="jog-grid">${jointRows}</div>
            <button type="button" id="manualToolButton" class="tool-toggle" disabled>TOOL ACTUATE</button>
          </details>
        </div>
      </section>

      <section class="hmi-panel telemetry-panel" data-panel="telemetry">
        <button class="panel-collapse" type="button" aria-label="Collapse telemetry">−</button>
        <div class="panel-title"><span>02</span><strong>LIVE TELEMETRY</strong><small>PLC / ROBOT / SAFETY</small></div>
        <div class="panel-body">
          <div class="progress-block">
            <div><span>CYCLE PROGRESS</span><strong id="progressText">0.0%</strong></div>
            <div class="progress-track"><i id="progressBar"></i></div>
          </div>
          <div class="telemetry-grid">
            <div><small>STATE</small><strong id="teleState">READY</strong></div>
            <div><small>TOOL</small><strong id="teleTool">WELD GUN</strong></div>
            <div><small>CONVEYOR</small><strong id="teleConveyor">0.00 m/s</strong></div>
            <div><small>WELDS</small><strong id="teleWelds">0 / 12</strong></div>
            <div><small>INSPECTION</small><strong id="teleInspection">NOT RUN</strong></div>
            <div><small>CLAMPS</small><strong id="teleClamps">RELEASED</strong></div>
            <div><small>GATE</small><strong id="teleGate">CLOSED / SAFE</strong></div>
            <div><small>E-STOP</small><strong id="teleEStop">CLEAR</strong></div>
            <div><small>CAMERA</small><strong id="teleCamera">OVERVIEW</strong></div>
            <div><small>EST. CYCLE</small><strong id="teleEstimate">42.0 s</strong></div>
            <div><small>ENTRY SENSOR</small><strong id="teleEntry">CLEAR</strong></div>
            <div><small>EXIT SENSOR</small><strong id="teleExit">CLEAR</strong></div>
          </div>

          <div class="joint-readout-title">ROBOT JOINT ANGLES</div>
          <div class="joint-readouts">
            ${joints.map((joint, index) => `
              <div class="joint-readout">
                <span>A${index + 1}</span>
                <div><i data-joint-bar="${index}"></i></div>
                <strong data-tele-joint="${index}">${joint.value.toFixed(1)}°</strong>
              </div>
            `).join('')}
          </div>

          <div class="minimap-title"><span>CELL SCHEMATIC</span><small>LIVE POSITION</small></div>
          <canvas id="minimapCanvas" width="460" height="250" aria-label="Live top-down cell minimap"></canvas>
        </div>
      </section>

      <section class="hmi-panel diagnostics-panel" data-panel="diagnostics">
        <button class="panel-collapse" type="button" aria-label="Collapse diagnostics">−</button>
        <div class="panel-title"><span>03</span><strong>DIAGNOSTICS</strong><small>EVENT STREAM</small></div>
        <div class="diagnostic-list" id="diagnosticList"></div>
      </section>

      <nav class="mobile-hmi-nav" aria-label="Mobile HMI views">
        <button type="button" data-mobile-view="scene" class="is-active" aria-pressed="true">SCENE</button>
        <button type="button" data-mobile-view="controls" aria-pressed="false">CONTROL</button>
        <button type="button" data-mobile-view="telemetry" aria-pressed="false">DATA</button>
        <button type="button" data-mobile-view="diagnostics" aria-pressed="false">LOG</button>
      </nav>

      <div class="keyboard-hint"><kbd>SPACE</kbd> pause · <kbd>R</kbd> reset · <kbd>1–6</kbd> cameras</div>
      <div class="hotspot-layer" id="hotspotLayer"></div>
    `;
  }

  cacheElements() {
    const ids = [
      'statusLed', 'stateText', 'operationText', 'topChassis', 'topCycle', 'clockText',
      'startButton', 'pauseButton', 'resetButton', 'eStopButton', 'modeButton', 'gateButton',
      'muteButton', 'taskMode', 'speedSlider', 'speedOutput', 'manualLock', 'manualToolButton',
      'progressText', 'progressBar', 'teleState', 'teleTool', 'teleConveyor', 'teleWelds',
      'teleInspection', 'teleClamps', 'teleGate', 'teleEStop', 'teleCamera', 'teleEstimate',
      'teleEntry', 'teleExit', 'diagnosticList', 'minimapCanvas', 'hotspotLayer',
    ];
    ids.forEach((id) => { this[id] = this.root.querySelector(`#${id}`); });
    this.jointSliders = [...this.root.querySelectorAll('[data-joint]')];
    this.jointOutputs = [...this.root.querySelectorAll('[data-joint-output]')];
    this.teleJointOutputs = [...this.root.querySelectorAll('[data-tele-joint]')];
    this.jointBars = [...this.root.querySelectorAll('[data-joint-bar]')];
    this.cameraButtons = [...this.root.querySelectorAll('[data-camera]')];
    this.stepButtons = [...this.root.querySelectorAll('[data-joint-step]')];
    this.mobileNavButtons = [...this.root.querySelectorAll('[data-mobile-view]')];
  }

  bindEvents() {
    this.startButton.addEventListener('click', () => this.app.stateMachine.start());
    this.pauseButton.addEventListener('click', () => this.app.stateMachine.togglePause());
    this.resetButton.addEventListener('click', () => this.app.stateMachine.reset());
    this.eStopButton.addEventListener('click', () => this.app.stateMachine.emergencyStop());
    this.modeButton.addEventListener('click', () => {
      this.app.stateMachine.setAutomatic(this.app.stateMachine.manual);
    });
    this.gateButton.addEventListener('click', () => {
      this.app.stateMachine.setGateOpen(!this.app.safetyFence.gateOpen);
    });
    this.muteButton.addEventListener('click', async () => {
      await this.app.audio.ensureStarted();
      this.muted = !this.muted;
      this.app.audio.setMuted(this.muted);
    });
    this.taskMode.addEventListener('change', (event) => this.app.stateMachine.setTaskMode(event.target.value));
    this.speedSlider.addEventListener('input', (event) => this.app.stateMachine.setSpeed(Number(event.target.value)));
    this.cameraButtons.forEach((button) => {
      button.addEventListener('click', () => this.app.setCameraMode(button.dataset.camera));
    });
    this.jointSliders.forEach((slider) => {
      slider.addEventListener('input', () => this.app.setManualJoint(Number(slider.dataset.joint), Number(slider.value)));
    });
    this.stepButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.jointStep);
        const direction = Number(button.dataset.direction);
        const current = this.app.robot.getJointMetadata()[index].value;
        this.app.setManualJoint(index, current + direction * 2.5);
      });
    });
    this.manualToolButton.addEventListener('click', () => {
      this.toolActiveManual = !this.toolActiveManual;
      if (this.app.robot.toolMode === 'gripper') this.app.robot.setGripperClosed(this.toolActiveManual);
      this.app.robot.setToolActive(this.toolActiveManual);
    });

    this.root.querySelectorAll('.panel-collapse').forEach((button) => {
      button.addEventListener('click', () => {
        const panel = button.closest('.hmi-panel');
        if (this.mobileMedia.matches) {
          this.setMobileView('scene');
          return;
        }
        panel.classList.toggle('is-collapsed');
        const collapsed = panel.classList.contains('is-collapsed');
        button.textContent = collapsed ? '+' : '−';
        button.setAttribute('aria-expanded', String(!collapsed));
        button.setAttribute('aria-label', `${collapsed ? 'Expand' : 'Collapse'} ${panel.dataset.panel}`);
      });
    });
    this.mobileNavButtons.forEach((button) => {
      button.addEventListener('click', () => this.setMobileView(button.dataset.mobileView));
    });

    window.addEventListener('keydown', (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.code === 'Space') {
        event.preventDefault();
        this.app.stateMachine.togglePause();
      } else if (event.key.toLowerCase() === 'r') {
        this.app.stateMachine.reset();
      } else if (/^[1-6]$/.test(event.key)) {
        const modes = ['overview', 'robot', 'conveyor', 'top', 'tool', 'cinematic'];
        this.app.setCameraMode(modes[Number(event.key) - 1]);
      }
    });
  }

  syncResponsiveLayout() {
    if (this.mobileMedia.matches) {
      this.root.dataset.mobileView = this.mobileView;
      this.setMobileView(this.mobileView);
      return;
    }

    this.root.removeAttribute('data-mobile-view');
    this.root.querySelectorAll('.hmi-panel').forEach((panel) => panel.removeAttribute('aria-hidden'));
    this.root.querySelectorAll('.panel-collapse').forEach((button) => {
      const panel = button.closest('.hmi-panel');
      const collapsed = panel.classList.contains('is-collapsed');
      button.textContent = collapsed ? '+' : '−';
      button.setAttribute('aria-expanded', String(!collapsed));
      button.setAttribute('aria-label', `${collapsed ? 'Expand' : 'Collapse'} ${panel.dataset.panel}`);
    });
  }

  setMobileView(view) {
    if (!['scene', 'controls', 'telemetry', 'diagnostics'].includes(view)) return;
    this.mobileView = view;
    this.root.dataset.mobileView = view;
    this.mobileNavButtons.forEach((button) => {
      const active = button.dataset.mobileView === view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    this.root.querySelectorAll('.hmi-panel').forEach((panel) => {
      const active = panel.dataset.panel === view;
      panel.setAttribute('aria-hidden', String(!active));
      const close = panel.querySelector('.panel-collapse');
      if (close) close.setAttribute('aria-label', `Close ${panel.dataset.panel}`);
    });
    if (view === 'telemetry') {
      window.setTimeout(() => {
        this.app.minimap?.resize();
        this.app.minimap?.update(this.app.elapsed ?? 0);
      }, 0);
    }
  }

  update(timeSeconds, force = false) {
    if (!force && timeSeconds - this.lastUpdate < 0.075) return;
    this.lastUpdate = timeSeconds;
    const data = this.telemetry.snapshot();
    const fsm = this.app.stateMachine;
    const progress = Math.max(0, Math.min(100, data.progress));

    this.stateText.textContent = data.state;
    this.operationText.textContent = data.operation;
    this.topChassis.textContent = data.chassisId;
    this.topCycle.textContent = `${formatNumber(progress, 1)}%`;
    this.clockText.textContent = new Date().toLocaleTimeString([], { hour12: false });
    this.progressText.textContent = `${formatNumber(progress, 1)}%`;
    this.progressBar.style.width = `${progress}%`;

    const status = this.statusFor(data.state);
    this.root.dataset.status = status;
    this.statusLed.className = `status-led is-${status}`;

    this.teleState.textContent = data.state;
    this.teleTool.textContent = String(data.toolMode).toUpperCase();
    this.teleConveyor.textContent = `${formatNumber(data.conveyorSpeed, 2)} m/s`;
    this.teleWelds.textContent = `${data.weldCount} / ${data.weldTotal}`;
    this.teleInspection.textContent = data.inspection;
    this.teleClamps.textContent = data.clamps;
    this.teleGate.textContent = data.gate;
    this.teleEStop.textContent = data.eStop;
    this.teleCamera.textContent = String(data.camera).toUpperCase();
    this.teleEstimate.textContent = `${formatNumber(data.estimatedCycle, 1)} s`;
    this.teleEntry.textContent = data.entrySensor;
    this.teleExit.textContent = data.exitSensor;

    const metadata = this.app.robot.getJointMetadata();
    metadata.forEach((joint, index) => {
      this.teleJointOutputs[index].textContent = `${formatNumber(joint.value, 1)}°`;
      const percentage = ((joint.value - joint.min) / (joint.max - joint.min)) * 100;
      this.jointBars[index].style.width = `${Math.max(0, Math.min(100, percentage))}%`;
      if (!this.jointSliders[index].matches(':active')) this.jointSliders[index].value = joint.value;
      this.jointOutputs[index].textContent = `${formatNumber(joint.value, 1)}°`;
      this.jointSliders[index].disabled = !fsm.manual || fsm.eStopped;
    });
    this.stepButtons.forEach((button) => { button.disabled = !fsm.manual || fsm.eStopped; });
    this.manualToolButton.disabled = !fsm.manual || fsm.eStopped;
    this.manualLock.hidden = fsm.manual && !fsm.eStopped;
    this.manualLock.textContent = fsm.eStopped
      ? 'RESET E-STOP TO ENABLE MANUAL JOG'
      : 'SWITCH TO MANUAL MODE TO JOG';
    if (!fsm.manual || fsm.eStopped) this.toolActiveManual = false;
    this.manualToolButton.textContent = this.toolActiveManual ? 'TOOL ACTIVE' : 'TOOL ACTUATE';

    this.startButton.disabled = fsm.eStopped || fsm.manual || this.app.safetyFence.gateOpen || (fsm.running && !fsm.userPaused);
    this.startButton.innerHTML = fsm.userPaused ? '<span>▶</span>RESUME' : '<span>▶</span>START';
    this.modeButton.disabled = fsm.eStopped;
    this.pauseButton.disabled = !fsm.running || fsm.eStopped || fsm.manual || fsm.interlocked;
    this.pauseButton.innerHTML = fsm.userPaused ? '<span>▶</span>RESUME' : '<span>Ⅱ</span>PAUSE';
    this.eStopButton.disabled = fsm.eStopped;
    this.taskMode.disabled = fsm.running || fsm.eStopped;
    this.taskMode.value = fsm.taskMode;
    this.speedOutput.textContent = `${formatNumber(fsm.speed, 2)}×`;
    if (!this.speedSlider.matches(':active')) this.speedSlider.value = fsm.speed;

    this.modeButton.classList.toggle('is-on', !fsm.manual);
    this.modeButton.classList.toggle('is-warning', fsm.manual);
    this.modeButton.querySelector('span').textContent = fsm.manual ? 'MANUAL MODE' : 'AUTO MODE';
    this.gateButton.classList.toggle('is-on', !this.app.safetyFence.gateOpen);
    this.gateButton.classList.toggle('is-warning', this.app.safetyFence.gateOpen);
    this.gateButton.querySelector('span').textContent = this.app.safetyFence.gateOpen ? 'GATE OPEN' : 'GATE CLOSED';
    this.muteButton.classList.toggle('is-on', !this.muted);
    this.muteButton.querySelector('span').textContent = this.muted ? 'AUDIO MUTED' : 'AUDIO ON';

    this.cameraButtons.forEach((button) => button.classList.toggle('is-active', button.dataset.camera === this.app.cameraMode));
    this.renderLog();
  }

  renderLog() {
    const events = this.telemetry.events;
    const last = events.at(-1)?.id ?? null;
    if (last === this.lastLogId) return;
    this.lastLogId = last;
    this.diagnosticList.innerHTML = events.slice(-18).reverse().map((event) => `
      <div class="log-line is-${event.level}">
        <time>${event.timestamp}</time><i></i><span>${event.message}</span>
      </div>
    `).join('');
  }

  statusFor(state) {
    if (state.includes('E-STOP') || state.includes('INTERLOCK')) return 'fault';
    if (state === 'SCANNING' || state === 'INSPECTION') return 'scan';
    if (state === 'READY') return 'ready';
    if (state === 'MANUAL' || state === 'PAUSED') return 'manual';
    return 'active';
  }
}
