import Phaser from 'phaser';
import './style.css';
import { CodexPinballScene } from './game/CodexPinballScene';
import type { CodexPinballControls, CodexRenderedState } from './game/ControlBridge';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 900,
  height: 1400,
  backgroundColor: '#071019',
  antialias: true,
  pixelArt: false,
  roundPixels: false,
  transparent: false,
  input: {
    activePointers: 4,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { x: 0, y: 0.72 },
      enableSleeping: false,
      positionIterations: 8,
      velocityIterations: 8,
      constraintIterations: 4,
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 900,
    height: 1400,
  },
  render: {
    antialias: true,
    powerPreference: 'high-performance',
  },
  fps: {
    target: 60,
    forceSetTimeOut: false,
    smoothStep: true,
  },
  scene: [CodexPinballScene],
};

window.codexPinball = new Phaser.Game(config);

const gameRoot = document.querySelector<HTMLElement>('#game');
const instructions = document.createElement('p');
instructions.id = 'codex-instructions';
instructions.className = 'sr-only';
instructions.textContent = 'Codex Pinball. Press Enter to start. A or Left Arrow controls the left flipper. D or Right Arrow controls the right flipper. Hold and release Space to launch. J, I, and L nudge. P pauses, M mutes, and F toggles fullscreen. Touch controls appear on touch devices.';
document.body.append(instructions);

const compactHud = document.createElement('section');
compactHud.id = 'compact-hud';
compactHud.setAttribute('aria-label', 'Compact game status');
compactHud.innerHTML = `
  <div class="compact-score" data-hud="score">000,000</div>
  <div class="compact-meta">
    <span data-hud="ball">BALL 0/3</span>
    <span data-hud="mode">READY</span>
  </div>
  <div class="compact-alert" data-hud="alert" role="status" aria-live="polite">PRESS START</div>
`;
document.body.append(compactHud);

const touchUi = document.createElement('div');
touchUi.id = 'touch-ui';
touchUi.setAttribute('aria-label', 'Touch controls');
touchUi.innerHTML = `
  <div class="touch-utility">
    <div class="touch-group nudge-group" aria-label="Nudge controls">
      <button type="button" class="touch-button utility-button" data-action="nudge-left" aria-label="Nudge left">←</button>
      <button type="button" class="touch-button utility-button" data-action="nudge-up" aria-label="Nudge up">↑</button>
      <button type="button" class="touch-button utility-button" data-action="nudge-right" aria-label="Nudge right">→</button>
    </div>
    <div class="touch-group system-group" aria-label="Game controls">
      <button type="button" class="touch-button utility-button text-button" data-action="start" aria-label="Start or restart game">START</button>
      <button type="button" class="touch-button utility-button" data-action="pause" aria-label="Pause or resume game" aria-pressed="false">Ⅱ</button>
      <button type="button" class="touch-button utility-button" data-action="mute" aria-label="Mute or unmute audio" aria-pressed="false">M</button>
      <button type="button" class="touch-button utility-button" data-action="fullscreen" aria-label="Toggle fullscreen">⛶</button>
    </div>
  </div>
  <div class="touch-dock">
    <button type="button" class="touch-button action-button flipper-button left-flipper-button" data-action="left-flipper" aria-label="Left flipper"><span>LEFT</span><strong>FLIP</strong></button>
    <button type="button" class="touch-button action-button launch-button" data-action="launch" aria-label="Hold and release to launch"><span>HOLD</span><strong>LAUNCH</strong></button>
    <button type="button" class="touch-button action-button flipper-button right-flipper-button" data-action="right-flipper" aria-label="Right flipper"><span>RIGHT</span><strong>FLIP</strong></button>
  </div>
`;
document.body.append(touchUi);

const getBridge = (): CodexPinballControls | undefined => window.codexPinballControls;

const findButton = (action: string): HTMLButtonElement => {
  const button = touchUi.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
  if (!button) throw new Error(`Missing touch control: ${action}`);
  return button;
};

const bindPress = (action: string, handler: (controls: CodexPinballControls) => void): void => {
  const button = findButton(action);
  button.title = button.getAttribute('aria-label') ?? '';
  button.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') event.stopPropagation();
  });
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const controls = getBridge();
    if (controls) handler(controls);
  });
};

const bindHold = (
  action: string,
  onPress: (controls: CodexPinballControls) => void,
  onRelease: (controls: CodexPinballControls) => void,
): void => {
  const button = findButton(action);
  button.title = button.getAttribute('aria-label') ?? '';
  let active = false;
  let activePointerId: number | null = null;

  const press = (event: PointerEvent | KeyboardEvent): void => {
    if (active) return;
    event.preventDefault();
    event.stopPropagation();
    active = true;
    activePointerId = event instanceof PointerEvent ? event.pointerId : null;
    button.classList.add('is-active');
    if (event instanceof PointerEvent && button.setPointerCapture) {
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is an enhancement; the global release handler is the fallback.
      }
    }
    const controls = getBridge();
    if (controls) onPress(controls);
  };

  const release = (event?: Event): void => {
    if (!active) return;
    if (event instanceof PointerEvent && activePointerId !== null && event.pointerId !== activePointerId) return;
    event?.preventDefault();
    event?.stopPropagation();
    active = false;
    activePointerId = null;
    button.classList.remove('is-active');
    const controls = getBridge();
    if (controls) onRelease(controls);
  };

  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  button.addEventListener('keydown', (event) => {
    if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) press(event);
  });
  button.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') release(event);
  });
  window.addEventListener('blur', () => release());
};

bindHold('left-flipper', (controls) => controls.setFlipper('left', true), (controls) => controls.setFlipper('left', false));
bindHold('right-flipper', (controls) => controls.setFlipper('right', true), (controls) => controls.setFlipper('right', false));
bindHold('launch', (controls) => controls.setPlunger(true), (controls) => controls.setPlunger(false));
bindPress('start', (controls) => controls.start());
bindPress('pause', (controls) => controls.togglePause());
bindPress('mute', (controls) => controls.toggleMute());
bindPress('fullscreen', (controls) => controls.toggleFullscreen());
bindPress('nudge-left', (controls) => controls.nudge('left'));
bindPress('nudge-up', (controls) => controls.nudge('up'));
bindPress('nudge-right', (controls) => controls.nudge('right'));

const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
let pendingScaleRefresh = 0;
const refreshGameScale = (): void => {
  cancelAnimationFrame(pendingScaleRefresh);
  pendingScaleRefresh = requestAnimationFrame(() => {
    // Phaser's FIT refresh consumes its cached parent bounds before updating them.
    // Refreshing the bounds first keeps rotations and responsive resizes in sync.
    window.codexPinball.scale.getParentBounds();
    window.codexPinball.scale.refresh();
  });
};

const updateDeviceLayout = (): void => {
  const touchCapable = navigator.maxTouchPoints > 0 || coarsePointerQuery.matches;
  const compactLandscape = touchCapable && window.innerWidth > window.innerHeight && window.innerHeight <= 500;
  document.body.classList.toggle('touch-capable', touchCapable);
  document.body.classList.toggle('compact-landscape', compactLandscape);
  refreshGameScale();
};

coarsePointerQuery.addEventListener?.('change', updateDeviceLayout);
window.addEventListener('resize', updateDeviceLayout, { passive: true });
window.addEventListener('orientationchange', updateDeviceLayout, { passive: true });
updateDeviceLayout();

let latestState: CodexRenderedState | null = null;
let focusY = 700;
let lastHudUpdate = 0;
const scoreFormatter = new Intl.NumberFormat('en-US');

const updateCanvasAccessibility = (): void => {
  const canvas = gameRoot?.querySelector('canvas');
  if (!canvas) return;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute('aria-label', 'Codex Pinball playfield');
  canvas.setAttribute('aria-describedby', instructions.id);
};

const readState = (): CodexRenderedState | null => {
  if (typeof window.render_game_to_text !== 'function') return null;
  try {
    return JSON.parse(window.render_game_to_text()) as CodexRenderedState;
  } catch {
    return null;
  }
};

const setHudText = (selector: string, value: string): void => {
  const node = compactHud.querySelector<HTMLElement>(selector);
  if (node && node.textContent !== value) node.textContent = value;
};

const updateHud = (state: CodexRenderedState): void => {
  setHudText('[data-hud="score"]', scoreFormatter.format(state.score).padStart(7, '0'));
  setHudText('[data-hud="ball"]', `BALL ${state.mode === 'ATTRACT' ? 0 : state.ballCount.current}/${state.ballCount.total}`);
  setHudText('[data-hud="mode"]', state.mode.replaceAll('_', ' '));
  setHudText('[data-hud="alert"]', state.alert ?? 'CODEX OPERATOR ONLINE');

  const startButton = findButton('start');
  const pauseButton = findButton('pause');
  const muteButton = findButton('mute');
  const inactive = state.mode === 'ATTRACT' || state.mode === 'GAME_OVER';
  startButton.textContent = inactive ? 'START' : 'NEW';
  pauseButton.disabled = inactive;
  pauseButton.textContent = state.mode === 'PAUSED' ? '▶' : 'Ⅱ';
  pauseButton.setAttribute('aria-pressed', String(state.mode === 'PAUSED'));
  muteButton.textContent = state.audioMuted ? '×' : 'M';
  muteButton.setAttribute('aria-pressed', String(Boolean(state.audioMuted)));
  document.body.dataset.gameMode = state.mode;
};

const updateFocus = (): void => {
  if (!document.body.classList.contains('compact-landscape') || !gameRoot) {
    gameRoot?.style.removeProperty('--codex-focus-y');
    return;
  }
  const canvas = gameRoot.querySelector<HTMLCanvasElement>('canvas');
  if (!canvas) return;
  const target = latestState?.focusY ?? 700;
  focusY += (target - focusY) * 0.14;
  const rootRect = gameRoot.getBoundingClientRect();
  const canvasWidth = canvas.getBoundingClientRect().width;
  const scale = canvasWidth / 900;
  const canvasHeight = 1400 * scale;
  const desired = rootRect.height * 0.5 - focusY * scale;
  const offset = Math.max(rootRect.height - canvasHeight, Math.min(0, desired));
  gameRoot.style.setProperty('--codex-focus-y', `${offset.toFixed(1)}px`);
};

const frame = (time: number): void => {
  updateCanvasAccessibility();
  if (time - lastHudUpdate >= 100) {
    latestState = readState();
    if (latestState) updateHud(latestState);
    lastHudUpdate = time;
  }
  updateFocus();
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
