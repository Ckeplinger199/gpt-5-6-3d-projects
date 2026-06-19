const STATE_SEQUENCE = [
  ['RIG_READY', 'READY'],
  ['STAGE_CASING', 'STAGE'],
  ['PICKUP_JOINT', 'PICKUP'],
  ['HOIST_TO_FLOOR', 'HOIST'],
  ['STAB_CONNECTION', 'STAB'],
  ['MAKEUP_CONNECTION', 'MAKEUP'],
  ['RELEASE_TOOLS', 'RELEASE'],
  ['LOWER_CASING', 'LOWER'],
  ['SET_SLIPS', 'SLIPS'],
  ['CYCLE_COMPLETE', 'COMPLETE'],
];

const TELEMETRY_FIELDS = [
  ['jointCount', 'JOINTS RUN'],
  ['currentJointId', 'CURRENT JOINT'],
  ['depthLabel', 'CASING DEPTH'],
  ['targetDepthLabel', 'TARGET DEPTH'],
  ['blockHeightLabel', 'BLOCK HEIGHT'],
  ['hookloadLabel', 'HOOKLOAD'],
  ['torqueLabel', 'TONG TORQUE'],
  ['slipStatus', 'SLIPS'],
  ['elevatorStatus', 'ELEVATORS'],
  ['tongStatus', 'POWER TONGS'],
  ['catwalkStatus', 'CATWALK'],
  ['crewSafetyStatus', 'CREW SAFETY'],
  ['windLabel', 'WIND'],
  ['mudPumpStatus', 'MUD PUMPS'],
  ['standpipeLabel', 'STANDPIPE'],
  ['pitVolumeLabel', 'PIT VOLUME'],
  ['wellControlStatus', 'WELL CONTROL'],
  ['etaLabel', 'EST. REMAINING'],
  ['activeCamera', 'ACTIVE CAMERA'],
  ['emergencyStopStatus', 'E-STOP'],
];

const MOBILE_PANELS = new Set(['ops', 'scene', 'data']);

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function setButtonText(button, text) {
  if (button && button.textContent !== text) button.textContent = text;
}

export class HMI {
  constructor(root, callbacks = {}) {
    this.root = root;
    this.callbacks = callbacks;
    this.lastLogHead = '';
    this.audioMuted = true;
    this.mobilePanel = 'scene';
    this.#render();
    this.#bind();
    this.#setMobilePanel('scene');
  }

  #render() {
    const telemetryMarkup = TELEMETRY_FIELDS.map(([field, label]) => `
      <div class="telemetry-item" data-telemetry-item="${field}">
        <span>${label}</span>
        <strong data-field="${field}">—</strong>
      </div>
    `).join('');

    const statesMarkup = STATE_SEQUENCE.map(([key, label], index) => `
      <div class="state-node" data-state-node="${key}" title="${key.replaceAll('_', ' ')}">
        <i>${String(index + 1).padStart(2, '0')}</i>
        <span>${label}</span>
      </div>
    `).join('');

    this.overlay = document.createElement('div');
    this.overlay.className = 'hmi';
    this.overlay.innerHTML = `
      <header class="topbar glass-panel">
        <div class="brand-block">
          <span class="brand-mark" aria-hidden="true"><b></b><b></b><b></b></span>
          <div>
            <p>HEARTY DIGITAL FIELD SYSTEMS</p>
            <h1>Onshore Rig <em>/</em> Casing Run Simulator</h1>
          </div>
        </div>
        <div class="state-readout" aria-live="polite">
          <span class="status-led" aria-hidden="true"></span>
          <div>
            <small>OPERATION STATE</small>
            <strong data-field="currentState">RIG READY</strong>
          </div>
        </div>
        <div class="primary-actions" role="group" aria-label="Primary simulation controls">
          <button class="control-button start" data-action="start" aria-label="Start casing operation">START</button>
          <button class="control-button" data-action="pause" aria-label="Pause casing operation">PAUSE</button>
          <button class="control-button" data-action="reset" aria-label="Reset simulator">RESET</button>
          <button class="control-button estop" data-action="estop" aria-label="Engage emergency stop">E-STOP</button>
        </div>
      </header>

      <nav class="mobile-dock-nav glass-panel" aria-label="Simulator panels">
        <button type="button" data-mobile-panel="ops" aria-controls="ops-dock" aria-expanded="false">
          <span>OPS</span><small>Controls</small>
        </button>
        <button type="button" class="scene-tab active" data-mobile-panel="scene" aria-expanded="true">
          <small>LIVE SCENE</small><strong data-field="currentState">RIG READY</strong>
        </button>
        <button type="button" data-mobile-panel="data" aria-controls="data-dock" aria-expanded="false">
          <span>DATA</span><small>Telemetry</small>
        </button>
      </nav>

      <aside id="ops-dock" class="left-dock panel-stack" aria-label="Operations controls">
        <section class="glass-panel control-panel">
          <div class="panel-heading">
            <div><small>OPS CONTROL</small><h2>Run Configuration</h2></div>
            <span class="live-chip">LIVE</span>
          </div>

          <label class="control-label" for="scenario-select">Scenario</label>
          <select id="scenario-select" data-control="scenario" aria-label="Simulation scenario">
            <option value="normal">Normal casing run</option>
            <option value="night_shift">Night shift</option>
            <option value="high_wind">High wind caution</option>
            <option value="tong_torque_fault">Tong torque fault</option>
            <option value="catwalk_delay">Catwalk delay</option>
            <option value="well_control_alert">Well control alert drill</option>
            <option value="safety_stand_down">Safety stand-down</option>
          </select>

          <div class="mode-speed-row">
            <button class="mode-toggle" data-action="mode" aria-label="Switch to manual mode"><span>AUTO</span><i aria-hidden="true"></i></button>
            <label class="speed-control">
              <span>SIM SPEED <b data-field="speedLabel">1.0x</b></span>
              <input data-control="speed" aria-label="Simulation speed" type="range" min="0.25" max="5" value="1" step="0.25" />
            </label>
          </div>
        </section>

        <section class="glass-panel camera-panel">
          <div class="panel-heading compact"><div><small>VIEW SYSTEM</small><h2>Camera Network</h2></div></div>
          <div class="camera-grid" role="group" aria-label="Camera presets">
            <button data-camera="Overview">Overview</button>
            <button data-camera="Rig Floor">Rig floor</button>
            <button data-camera="Catwalk / Racks">Catwalk / racks</button>
            <button data-camera="Traveling Block">Traveling block</button>
            <button data-camera="Power Tongs">Power tongs</button>
            <button data-camera="Driller Cabin">Driller cabin</button>
            <button data-camera="Wellbore Cutaway">Wellbore cutaway</button>
            <button data-camera="Top-Down Pad">Top-down pad</button>
            <button data-camera="Cinematic Orbit">Cinematic orbit</button>
          </div>
        </section>

        <section class="glass-panel manual-panel">
          <div class="panel-heading compact">
            <div><small>DIRECT CONTROL</small><h2>Manual Equipment</h2></div>
            <span class="manual-badge">AUTO LOCK</span>
          </div>
          <div class="manual-grid" role="group" aria-label="Manual equipment controls">
            <button data-manual="select">Select joint</button>
            <button data-manual="stage">Stage joint</button>
            <button data-manual="block-up">Block up</button>
            <button data-manual="block-down">Block down</button>
            <button data-manual="slips">Open slips</button>
            <button data-manual="elevator">Latch elevators</button>
            <button data-manual="tong-swing">Swing tongs in</button>
            <button data-manual="tong-clamp">Clamp tongs</button>
            <button data-manual="makeup">Apply rotation</button>
            <button data-manual="circulation">Start circulation</button>
            <button data-manual="safe">Route crew safe</button>
            <button data-action="audio" aria-label="Toggle synthesized rig audio">Audio: muted</button>
          </div>
        </section>
      </aside>

      <aside id="data-dock" class="right-dock panel-stack" aria-label="Telemetry and diagnostics">
        <section class="glass-panel telemetry-panel">
          <div class="panel-heading">
            <div><small>REAL-TIME DATA</small><h2>Rig Telemetry</h2></div>
            <span class="data-rate">10 Hz</span>
          </div>
          <div class="overall-progress">
            <div><span>CASING PROGRAM</span><strong data-field="progressLabel">0%</strong></div>
            <div class="progress-track"><i data-progress="operation"></i></div>
          </div>
          <div class="telemetry-grid">${telemetryMarkup}</div>
        </section>

        <section class="glass-panel minimap-panel">
          <div class="panel-heading compact">
            <div><small>PAD AWARENESS</small><h2>Live Site Map</h2></div>
            <span class="north-mark">N ↑</span>
          </div>
          <canvas id="pad-minimap" aria-label="Live schematic map of rig equipment and crew"></canvas>
          <div class="map-legend">
            <span><i class="crew-dot"></i>Crew</span>
            <span><i class="load-dot"></i>Active joint</span>
            <span><i class="zone-dot"></i>Safety zone</span>
          </div>
        </section>

        <section class="glass-panel log-panel">
          <div class="panel-heading compact">
            <div><small>DIAGNOSTICS</small><h2>Event Log</h2></div>
            <span data-field="logCount">0 EVENTS</span>
          </div>
          <div class="event-log" data-log aria-live="polite"></div>
        </section>
      </aside>

      <footer class="bottom-ribbon glass-panel">
        <div class="state-sequence">${statesMarkup}</div>
        <div class="state-progress-block">
          <span>STATE PROGRESS</span>
          <div class="progress-track thin"><i data-progress="state"></i></div>
          <strong data-field="stateProgressLabel">0%</strong>
        </div>
        <p>EDUCATIONAL VISUALIZATION · NOT AN OPERATING PROCEDURE OR FIELD-TRAINING SYSTEM</p>
      </footer>

      <div class="hotspot-layer" data-hotspot-layer></div>
    `;
    this.root.append(this.overlay);
    this.fieldElements = new Map();
    for (const element of this.overlay.querySelectorAll('[data-field]')) {
      const key = element.dataset.field;
      if (!this.fieldElements.has(key)) this.fieldElements.set(key, []);
      this.fieldElements.get(key).push(element);
    }
  }

  #bind() {
    this.overlay.addEventListener('click', (event) => {
      const mobileButton = event.target.closest('[data-mobile-panel]');
      if (mobileButton) {
        this.#setMobilePanel(mobileButton.dataset.mobilePanel);
        return;
      }

      const actionButton = event.target.closest('[data-action]');
      if (actionButton && !actionButton.disabled) {
        const action = actionButton.dataset.action;
        if (action === 'start') this.callbacks.onStart?.();
        if (action === 'pause') this.callbacks.onPause?.();
        if (action === 'reset') this.callbacks.onReset?.();
        if (action === 'estop') this.callbacks.onEstop?.();
        if (action === 'mode') this.callbacks.onMode?.();
        if (action === 'audio') this.callbacks.onAudio?.();
        return;
      }

      const cameraButton = event.target.closest('[data-camera]');
      if (cameraButton && !cameraButton.disabled) {
        this.callbacks.onCamera?.(cameraButton.dataset.camera);
        if (window.matchMedia('(max-width: 860px)').matches) this.#setMobilePanel('scene');
        return;
      }

      const manualButton = event.target.closest('[data-manual]');
      if (manualButton && !manualButton.disabled) this.callbacks.onManual?.(manualButton.dataset.manual);
    });

    this.overlay.querySelector('[data-control="speed"]').addEventListener('input', (event) => {
      if (!event.target.disabled) this.callbacks.onSpeed?.(Number(event.target.value));
    });
    this.overlay.querySelector('[data-control="scenario"]').addEventListener('change', (event) => {
      if (!event.target.disabled) this.callbacks.onScenario?.(event.target.value);
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && window.matchMedia('(max-width: 860px)').matches) this.#setMobilePanel('scene');
    });
  }

  #setMobilePanel(panel) {
    const next = MOBILE_PANELS.has(panel) ? panel : 'scene';
    this.mobilePanel = next;
    this.overlay.querySelector('.left-dock')?.classList.toggle('mobile-open', next === 'ops');
    this.overlay.querySelector('.right-dock')?.classList.toggle('mobile-open', next === 'data');
    for (const button of this.overlay.querySelectorAll('[data-mobile-panel]')) {
      const active = button.dataset.mobilePanel === next;
      button.classList.toggle('active', active);
      button.setAttribute('aria-expanded', String(active));
    }
  }

  getMinimapCanvas() {
    return this.overlay.querySelector('#pad-minimap');
  }

  getHotspotLayer() {
    return this.overlay.querySelector('[data-hotspot-layer]');
  }

  setAudioMuted(muted) {
    this.audioMuted = muted;
    const button = this.overlay.querySelector('[data-action="audio"]');
    setButtonText(button, muted ? 'Audio: muted' : 'Audio: active');
    button.classList.toggle('active', !muted);
    button.setAttribute('aria-pressed', String(!muted));
  }

  update(snapshot, entries) {
    for (const [key, elements] of this.fieldElements.entries()) {
      const value = snapshot[key];
      if (value === undefined) continue;
      for (const element of elements) element.textContent = value;
    }

    const operationProgress = Math.max(0, Math.min(100, snapshot.operationProgress));
    const stateProgress = Math.max(0, Math.min(100, snapshot.stateProgress));
    this.overlay.querySelector('[data-progress="operation"]').style.width = `${operationProgress}%`;
    this.overlay.querySelector('[data-progress="state"]').style.width = `${stateProgress}%`;

    const eStop = snapshot.emergencyStopStatus === 'ENGAGED';
    const safetyLocked = Boolean(snapshot.safetyScenario);
    const isDanger = eStop || snapshot.tongFault || snapshot.wellControlStatus === 'ALERT DRILL';
    const isWarning = snapshot.windHold || snapshot.scenario === 'high_wind' || snapshot.scenario === 'catwalk_delay' || snapshot.scenario === 'safety_stand_down';
    const stateReadout = this.overlay.querySelector('.state-readout');
    const mobileState = this.overlay.querySelector('[data-mobile-panel="scene"]');
    for (const element of [stateReadout, mobileState]) {
      element?.classList.toggle('danger', Boolean(isDanger));
      element?.classList.toggle('warning', !isDanger && Boolean(isWarning));
    }
    for (const stateField of this.fieldElements.get('currentState') || []) {
      stateField.setAttribute('title', snapshot.currentState);
    }

    const startButton = this.overlay.querySelector('[data-action="start"]');
    const pauseButton = this.overlay.querySelector('[data-action="pause"]');
    const resetButton = this.overlay.querySelector('[data-action="reset"]');
    const eStopButton = this.overlay.querySelector('[data-action="estop"]');
    setButtonText(pauseButton, snapshot.paused ? 'RESUME' : 'PAUSE');
    startButton.disabled = eStop || safetyLocked || snapshot.tongFault || snapshot.running;
    pauseButton.disabled = !snapshot.running || eStop || safetyLocked;
    resetButton.disabled = false;
    eStopButton.disabled = eStop;
    startButton.title = eStop ? 'Reset is required after E-stop.'
      : safetyLocked ? 'Clear the active safety scenario before starting.'
        : snapshot.tongFault ? 'Release the tong fault manually or reset.'
          : snapshot.running ? 'Operation is already active.' : 'Start casing operation.';
    pauseButton.title = pauseButton.disabled ? 'Pause is available while an operation is running.' : (snapshot.paused ? 'Resume operation.' : 'Pause operation.');

    const modeButton = this.overlay.querySelector('[data-action="mode"]');
    modeButton.disabled = eStop || safetyLocked;
    modeButton.classList.toggle('manual', snapshot.mode === 'manual');
    modeButton.querySelector('span').textContent = snapshot.mode.toUpperCase();
    modeButton.setAttribute('aria-label', `Switch to ${snapshot.mode === 'auto' ? 'manual' : 'auto'} mode`);
    modeButton.setAttribute('aria-pressed', String(snapshot.mode === 'manual'));

    const speedControl = this.overlay.querySelector('[data-control="speed"]');
    speedControl.disabled = eStop;
    if (Math.abs(Number(speedControl.value) - snapshot.speed) > 0.001) speedControl.value = snapshot.speed;
    const scenarioControl = this.overlay.querySelector('[data-control="scenario"]');
    scenarioControl.disabled = eStop || snapshot.tongFault;
    if (scenarioControl.value !== snapshot.scenario) scenarioControl.value = snapshot.scenario;

    for (const button of this.overlay.querySelectorAll('[data-camera]')) {
      const active = button.dataset.camera === snapshot.activeCamera;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }

    const manualAvailable = snapshot.mode === 'manual' && !eStop && !safetyLocked;
    const manualBadge = this.overlay.querySelector('.manual-badge');
    let manualBadgeText = 'DIRECT';
    if (eStop) manualBadgeText = 'E-STOP LOCK';
    else if (safetyLocked) manualBadgeText = 'SAFETY LOCK';
    else if (snapshot.mode !== 'manual') manualBadgeText = 'AUTO LOCK';
    else if (snapshot.tongFault) manualBadgeText = 'FAULT RELEASE';
    else if (snapshot.manualBusy) manualBadgeText = 'BUSY';
    setButtonText(manualBadge, manualBadgeText);
    manualBadge.classList.toggle('danger', eStop || snapshot.tongFault);
    manualBadge.classList.toggle('ready', manualAvailable && !snapshot.tongFault && !snapshot.manualBusy);

    const manualButtons = new Map(
      [...this.overlay.querySelectorAll('[data-manual]')].map((button) => [button.dataset.manual, button]),
    );
    for (const [command, button] of manualButtons) {
      const faultRestricted = snapshot.tongFault && command !== 'tong-clamp';
      button.disabled = !manualAvailable || faultRestricted || (command === 'stage' && snapshot.manualBusy);
      button.title = !manualAvailable
        ? 'Switch to Manual mode to enable direct equipment control.'
        : faultRestricted ? 'Only manual tong release is permitted while the torque fault is latched.' : '';
    }
    const selectButton = manualButtons.get('select');
    if (selectButton) selectButton.disabled ||= snapshot.hasCurrentJoint || snapshot.jointsRemaining <= 0;
    const stageButton = manualButtons.get('stage');
    if (stageButton && snapshot.currentJointStatus === 'STAGED') stageButton.disabled = true;

    setButtonText(manualButtons.get('slips'), snapshot.slipsTargetClosed ? 'Open slips' : 'Close slips');
    setButtonText(manualButtons.get('elevator'), snapshot.elevatorTargetLatched ? 'Unlatch elevators' : 'Latch elevators');
    setButtonText(manualButtons.get('tong-swing'), snapshot.tongsTargetEngaged ? 'Swing tongs out' : 'Swing tongs in');
    setButtonText(manualButtons.get('tong-clamp'), snapshot.tongsTargetClamped ? 'Release tongs' : 'Clamp tongs');
    setButtonText(manualButtons.get('circulation'), snapshot.circulation ? 'Stop circulation' : 'Start circulation');
    manualButtons.get('slips')?.classList.toggle('active', snapshot.slipsTargetClosed);
    manualButtons.get('elevator')?.classList.toggle('active', snapshot.elevatorTargetLatched);
    manualButtons.get('tong-swing')?.classList.toggle('active', snapshot.tongsTargetEngaged);
    manualButtons.get('tong-clamp')?.classList.toggle('active', snapshot.tongsTargetClamped);
    manualButtons.get('circulation')?.classList.toggle('active', snapshot.circulation);

    for (const node of this.overlay.querySelectorAll('[data-state-node]')) {
      node.classList.toggle('active', node.dataset.stateNode === snapshot.stateKey);
      const activeIndex = STATE_SEQUENCE.findIndex(([key]) => key === snapshot.stateKey);
      const nodeIndex = STATE_SEQUENCE.findIndex(([key]) => key === node.dataset.stateNode);
      node.classList.toggle('complete', nodeIndex < activeIndex || (snapshot.stateKey === 'CYCLE_COMPLETE' && nodeIndex <= activeIndex));
    }

    const statusFields = ['slipStatus', 'elevatorStatus', 'tongStatus', 'crewSafetyStatus', 'wellControlStatus', 'emergencyStopStatus'];
    for (const field of statusFields) {
      const item = this.overlay.querySelector(`[data-telemetry-item="${field}"]`);
      const value = String(snapshot[field] || '');
      const danger = /FAULT|ENGAGED|ALERT|CHECK|E-STOP/.test(value) && !/ENGAGED · CLAMPED/.test(value);
      const good = /LOCKED|LATCHED|CLEAR|NORMAL/.test(value);
      item?.classList.toggle('danger', danger);
      item?.classList.toggle('good', good && !danger);
    }

    this.#updateLog(entries);
  }

  #updateLog(entries) {
    const head = entries[0]?.id || '';
    if (head === this.lastLogHead && entries.length) return;
    this.lastLogHead = head;
    const log = this.overlay.querySelector('[data-log]');
    log.innerHTML = entries.slice(0, 16).map((entry) => `
      <article class="log-entry ${escapeHtml(entry.level)}">
        <time>${escapeHtml(entry.time)}</time>
        <p>${escapeHtml(entry.message)}</p>
      </article>
    `).join('');
    const count = this.fieldElements.get('logCount')?.[0];
    if (count) count.textContent = `${entries.length} EVENT${entries.length === 1 ? '' : 'S'}`;
  }
}
