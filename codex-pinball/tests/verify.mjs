import { strict as assert } from 'node:assert';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve('.');
const assetsDir = path.join(root, 'dist', 'assets');
const artifactsDir = path.join(root, 'artifacts');
const responsiveDir = path.join(artifactsDir, 'responsive');
await rm(responsiveDir, { recursive: true, force: true });
await mkdir(responsiveDir, { recursive: true });

const assets = await readdir(assetsDir);
const jsName = assets.find((name) => name.endsWith('.js'));
const cssName = assets.find((name) => name.endsWith('.css'));
assert(jsName && cssName, 'Vite build assets were not found. Run npm run build first.');
const [js, css] = await Promise.all([
  readFile(path.join(assetsDir, jsName), 'utf8'),
  readFile(path.join(assetsDir, cssName), 'utf8'),
]);

const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${css}</style></head><body><main id="game"></main></body></html>`;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader'],
});

const mountGame = async (page) => {
  await page.setContent(html);
  await page.addScriptTag({ type: 'module', content: js });
  await page.waitForFunction(
    () => typeof window.render_game_to_text === 'function' && Boolean(window.codexPinballControls),
    null,
    { timeout: 15000 },
  );
  await page.waitForTimeout(180);
};

const collectBrowserMessages = (page) => {
  const messages = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      messages.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => messages.push(`pageerror: ${error.message}`));
  return messages;
};

const getLayoutMetrics = async (page) => page.evaluate(() => {
  const rect = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const box = element.getBoundingClientRect();
    return {
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom,
      width: box.width,
      height: box.height,
    };
  };

  return {
    classes: [...document.body.classList],
    viewport: { width: window.innerWidth, height: window.innerHeight },
    body: { width: document.body.scrollWidth, height: document.body.scrollHeight },
    game: rect('#game'),
    canvas: rect('canvas'),
    dock: rect('.touch-dock'),
    leftFlipper: rect('[data-action="left-flipper"]'),
    rightFlipper: rect('[data-action="right-flipper"]'),
    launch: rect('[data-action="launch"]'),
    nudgeLeft: rect('[data-action="nudge-left"]'),
    nudgeUp: rect('[data-action="nudge-up"]'),
    nudgeRight: rect('[data-action="nudge-right"]'),
    start: rect('[data-action="start"]'),
    compactHud: rect('#compact-hud'),
    compactHudDisplay: getComputedStyle(document.querySelector('#compact-hud')).display,
    touchUiDisplay: getComputedStyle(document.querySelector('#touch-ui')).display,
  };
});

const desktopContext = await browser.newContext({ viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 });
const page = await desktopContext.newPage();
const desktopMessages = collectBrowserMessages(page);
await mountGame(page);

const state = async () => JSON.parse(await page.evaluate(() => window.render_game_to_text()));
const advance = async (ms) => JSON.parse(await page.evaluate((value) => window.advanceTime(value), ms));
const shot = async (name, ms = 300) => {
  const accepted = await page.evaluate((shotName) => {
    const scene = window.codexPinball.scene.getScene('CodexPinballScene');
    return scene.verificationShot(shotName);
  }, name);
  assert.equal(accepted, true, `Verification shot ${name} was not accepted`);
  return advance(ms);
};

const canvas = await page.$('canvas');
assert(canvas, 'Game canvas did not render');
const canvasSize = await canvas.evaluate((element) => ({ width: element.width, height: element.height }));
assert.deepEqual(canvasSize, { width: 900, height: 1400 }, 'Canvas backing size is incorrect');
const canvasAccessibility = await canvas.evaluate((element) => ({
  tabIndex: element.tabIndex,
  role: element.getAttribute('role'),
  label: element.getAttribute('aria-label'),
  describedBy: element.getAttribute('aria-describedby'),
}));
assert.equal(canvasAccessibility.tabIndex, 0, 'Canvas is not keyboard focusable');
assert.equal(canvasAccessibility.role, 'application', 'Canvas role is missing');
assert(canvasAccessibility.label?.includes('Codex Pinball'), 'Canvas accessible label is missing');
assert(canvasAccessibility.describedBy, 'Canvas instructions are not connected');

let current = await state();
assert.equal(current.mode, 'ATTRACT');
assert.equal(current.activeBalls, 0);
await page.screenshot({ path: path.join(artifactsDir, 'codex-pinball-attract.png'), fullPage: true });

await page.keyboard.press('Enter');
await page.waitForTimeout(70);
current = await state();
assert.equal(current.mode, 'PLAYING');
assert.equal(current.activeBalls, 1);
assert.equal(current.plunger.ballReady, true);
assert.equal(current.ballSave.active, false, 'Ball save should not count down before launch');
current = await advance(5000);
assert.equal(current.plunger.ballReady, true, 'Served ball moved while waiting in the shooter lane');
assert.equal(current.ballSave.active, false, 'Ball save expired while the ball was still waiting to launch');

await page.keyboard.down('Space');
await page.waitForTimeout(620);
const charging = await state();
assert.equal(charging.plunger.charging, true);
assert(charging.plunger.power >= 55, 'Plunger power did not charge responsively');
await page.keyboard.up('Space');
await page.waitForTimeout(90);
current = await state();
assert.equal(current.plunger.charging, false);
assert.equal(current.ballSave.active, true, 'Ball save did not start on launch');
assert(current.currentTableEvents.some((entry) => entry.event.startsWith('BALL LAUNCHED')), 'Launch event missing');
current = await advance(900);
assert(current.currentTableEvents.some((entry) => entry.event === 'SHOOTER GATE OPEN'), 'Medium-power launch did not enter the playfield');
await page.screenshot({ path: path.join(artifactsDir, 'codex-pinball-launch.png'), fullPage: true });

await page.keyboard.down('KeyA');
await page.keyboard.down('KeyD');
await page.waitForTimeout(100);
current = await state();
assert.equal(current.flipperStates.left.active, true);
assert.equal(current.flipperStates.right.active, true);
await page.keyboard.up('KeyA');
await page.keyboard.up('KeyD');
await page.keyboard.down('ArrowLeft');
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(100);
current = await state();
assert.equal(current.flipperStates.left.active, true, 'Left arrow did not activate the left flipper');
assert.equal(current.flipperStates.right.active, true, 'Right arrow did not activate the right flipper');
await page.keyboard.up('ArrowLeft');
await page.keyboard.up('ArrowRight');

await page.keyboard.press('KeyM');
await page.waitForTimeout(30);
current = await state();
assert.equal(current.audioMuted, true, 'Keyboard mute did not engage');
await page.keyboard.press('KeyM');
await page.waitForTimeout(30);
current = await state();
assert.equal(current.audioMuted, false, 'Keyboard mute did not disengage');

const preBumperScore = current.score;
current = await shot('bumper', 320);
assert(current.score > preBumperScore, 'Bumper collision did not score');
assert(current.currentTableEvents.some((entry) => entry.event.includes('TOKEN BUMPER')), 'Bumper event missing');

for (let index = 0; index < 5; index += 1) current = await shot(`drop:${index}`, 260);
assert.equal(current.missionState.agentMode, true, 'CODEX completion did not start Agent Mode');
assert(current.score >= 15000, 'Agent Mode award did not score');

for (let index = 0; index < 3; index += 1) current = await shot(`terminal:${index}`, 190);
assert.equal(current.missionState.buildJackpotLit, true, 'Terminal lanes did not light Build Jackpot');

current = await shot('ramp:left:entry', 140);
current = await shot('ramp:left:exit', 180);
assert.equal(current.missionState.shipItMode, true, 'Ramp did not collect Build Jackpot / start Ship It');
assert(current.currentTableEvents.some((entry) => entry.event.includes('BUILD JACKPOT')), 'Build Jackpot event missing');

for (let index = 0; index < 3; index += 1) current = await shot(`eval:${index}`, 180);
assert(current.missionState.bonusMultiplier >= 2, 'Eval Gate did not increase the bonus multiplier');

await page.keyboard.press('KeyP');
await page.waitForTimeout(40);
current = await state();
assert.equal(current.mode, 'PAUSED');
await page.keyboard.press('Escape');
await page.waitForTimeout(40);
current = await state();
assert.notEqual(current.mode, 'PAUSED', 'Escape did not close the pause overlay');
await page.keyboard.press('KeyP');
await page.waitForTimeout(40);
assert.equal((await state()).mode, 'PAUSED');
await page.keyboard.press('KeyP');
await page.waitForTimeout(40);
assert.notEqual((await state()).mode, 'PAUSED');

await page.evaluate(() => {
  window.__codexFullscreenCalls = 0;
  const scene = window.codexPinball.scene.getScene('CodexPinballScene');
  scene.scale.startFullscreen = () => { window.__codexFullscreenCalls += 1; };
});
await page.keyboard.press('KeyF');
await page.waitForTimeout(30);
assert.equal(await page.evaluate(() => window.__codexFullscreenCalls), 1, 'Fullscreen control did not invoke Phaser fullscreen');

await page.keyboard.press('Enter');
await page.waitForTimeout(60);
current = await state();
assert.equal(current.score, 0, 'Restart did not reset score');
assert.equal(current.activeBalls, 1, 'Restart did not serve a ball');
assert.equal(current.plunger.ballReady, true, 'Restarted ball is not ready in the shooter lane');

current = await shot('lock', 190);
current = await advance(1200);
assert.equal(current.multiballState.lockedBalls, 1, 'First Merge Lock did not register');
assert.equal(current.activeBalls, 1, 'First lock did not serve a replacement ball');
assert.equal(current.plunger.ballReady, true, 'Replacement ball was not safely served to the shooter lane');

current = await shot('lock', 190);
current = await advance(1200);
assert.equal(current.multiballState.active, true, 'Second Merge Lock did not start Token Multiball');
assert(current.activeBalls >= 2, 'Token Multiball did not spawn at least two balls');
await page.keyboard.down('KeyA');
await page.keyboard.down('KeyD');
await page.waitForTimeout(90);
await page.screenshot({ path: path.join(artifactsDir, 'codex-pinball-multiball.png'), fullPage: true });
await page.keyboard.up('KeyA');
await page.keyboard.up('KeyD');

await page.keyboard.press('Enter');
await page.waitForTimeout(50);
await page.keyboard.press('KeyJ');
await page.keyboard.press('KeyL');
current = await state();
assert(current.tilt.meter > 0, 'Nudge controls did not move the tilt meter');
await page.keyboard.press('KeyI');
await page.keyboard.press('KeyI');
await page.keyboard.press('KeyI');
current = await state();
assert.equal(current.tilt.lockedOut, true, 'Tilt abuse did not trigger lockout');

await page.keyboard.press('Enter');
await page.waitForTimeout(50);
for (let ball = 1; ball <= 3; ball += 1) {
  await page.evaluate(() => {
    const scene = window.codexPinball.scene.getScene('CodexPinballScene');
    scene.ballSaveMs = 0;
    scene.ballSaveUsed = true;
  });
  current = await shot('drain', 320);
  current = await advance(3600);
  if (ball < 3) {
    assert.equal(current.ballCount.current, ball + 1, `Ball ${ball} did not advance to the next ball`);
    assert.equal(current.mode, 'PLAYING');
  }
}
assert.equal(current.mode, 'GAME_OVER', 'Three drained balls did not reach Game Over');
await page.screenshot({ path: path.join(artifactsDir, 'codex-pinball-game-over.png'), fullPage: true });
await page.keyboard.press('Enter');
await page.waitForTimeout(50);
current = await state();
assert.equal(current.mode, 'PLAYING', 'Enter did not start a new round after Game Over');
assert.equal(current.ballCount.current, 1);
assert.deepEqual(desktopMessages, [], `Desktop browser warnings/errors detected:\n${desktopMessages.join('\n')}`);

await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(260);
const desktopLayout = await getLayoutMetrics(page);
assert.equal(desktopLayout.body.width, 1440, '1440x900 desktop has horizontal overflow');
assert.equal(desktopLayout.body.height, 900, '1440x900 desktop has vertical overflow');
assert.equal(desktopLayout.touchUiDisplay, 'none', '1440x900 desktop displays touch controls');
assert(desktopLayout.canvas.height >= 899, '1440x900 desktop table does not fill the available height');
await page.screenshot({ path: path.join(responsiveDir, 'desktop-game.png'), fullPage: true });

await page.setViewportSize({ width: 1280, height: 800 });
await page.waitForTimeout(260);
const laptopLayout = await getLayoutMetrics(page);
assert.equal(laptopLayout.body.width, 1280, '1280x800 laptop has horizontal overflow');
assert.equal(laptopLayout.body.height, 800, '1280x800 laptop has vertical overflow');
assert.equal(laptopLayout.touchUiDisplay, 'none', '1280x800 laptop displays touch controls');
assert(laptopLayout.canvas.height >= 799, '1280x800 laptop table does not fill the available height');
await page.screenshot({ path: path.join(responsiveDir, 'laptop-game.png'), fullPage: true });

const sustainedPlay = await page.evaluate(() => {
  const controls = window.codexPinballControls;
  const read = () => JSON.parse(window.render_game_to_text());
  controls.start();

  let launches = 0;
  let restarts = 0;
  let maxScore = 0;
  const launch = () => {
    controls.setPlunger(true);
    window.advanceTime(680);
    controls.setPlunger(false);
    window.advanceTime(900);
    launches += 1;
  };

  launch();
  for (let second = 0; second < 90; second += 1) {
    let live = read();
    if (live.mode === 'GAME_OVER') {
      controls.start();
      restarts += 1;
      live = read();
    }
    if (live.plunger.ballReady) {
      launch();
      live = read();
    }

    const left = second % 5 === 0 || second % 11 === 3;
    const right = second % 7 === 0 || second % 13 === 4;
    controls.setFlipper('left', left);
    controls.setFlipper('right', right);
    window.advanceTime(420);
    controls.setFlipper('left', false);
    controls.setFlipper('right', false);
    window.advanceTime(580);
    maxScore = Math.max(maxScore, read().score);
  }

  controls.releaseAll();
  return { launches, restarts, maxScore, final: read() };
});
assert(sustainedPlay.launches >= 5, 'Sustained play did not cycle through enough launches');
assert(sustainedPlay.maxScore > 0, 'Sustained physics play never scored');

const touchContext = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const touchPage = await touchContext.newPage();
const touchMessages = collectBrowserMessages(touchPage);
await mountGame(touchPage);

const touchState = async () => JSON.parse(await touchPage.evaluate(() => window.render_game_to_text()));
const touchAdvance = async (ms) => JSON.parse(await touchPage.evaluate((value) => window.advanceTime(value), ms));

let portrait = await getLayoutMetrics(touchPage);
assert(portrait.classes.includes('touch-capable'), 'Touch controls were not enabled on mobile');
assert(!portrait.classes.includes('compact-landscape'), 'Portrait incorrectly entered compact landscape mode');
assert.equal(portrait.body.width, 390, 'Mobile portrait has horizontal overflow');
assert.equal(portrait.body.height, 844, 'Mobile portrait has vertical overflow');
assert(portrait.leftFlipper.width >= 100 && portrait.leftFlipper.height >= 64, 'Mobile flipper target is too small');
assert(portrait.launch.width >= 80 && portrait.launch.height >= 64, 'Mobile launch target is too small');
assert(portrait.canvas.bottom <= portrait.dock.top + 1, 'Touch dock covers the portrait game canvas');
assert(portrait.nudgeLeft.bottom <= portrait.canvas.top + 1, 'Portrait utility controls cover the table');

await touchPage.locator('[data-action="start"]').click();
await touchPage.waitForTimeout(140);
assert.equal((await touchState()).mode, 'PLAYING', 'Touch Start did not begin a game');

const leftButton = touchPage.locator('[data-action="left-flipper"]');
const rightButton = touchPage.locator('[data-action="right-flipper"]');
await leftButton.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true, buttons: 1 });
await rightButton.dispatchEvent('pointerdown', { pointerId: 2, pointerType: 'touch', isPrimary: false, buttons: 1 });
await touchPage.waitForTimeout(100);
current = await touchState();
assert.equal(current.flipperStates.left.active, true, 'Touch left flipper did not activate');
assert.equal(current.flipperStates.right.active, true, 'Touch right flipper did not activate simultaneously');
await leftButton.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true, buttons: 0 });
await rightButton.dispatchEvent('pointerup', { pointerId: 2, pointerType: 'touch', isPrimary: false, buttons: 0 });

await touchPage.locator('[data-action="nudge-left"]').click();
await touchPage.waitForTimeout(40);
assert((await touchState()).tilt.meter > 0, 'Touch nudge did not affect the tilt meter');
await touchPage.locator('[data-action="pause"]').click();
await touchPage.waitForTimeout(40);
assert.equal((await touchState()).mode, 'PAUSED', 'Touch pause did not pause');
await touchPage.locator('[data-action="pause"]').click();
await touchPage.waitForTimeout(40);
assert.notEqual((await touchState()).mode, 'PAUSED', 'Touch pause did not resume');
await touchPage.locator('[data-action="mute"]').click();
await touchPage.waitForTimeout(40);
assert.equal((await touchState()).audioMuted, true, 'Touch mute did not engage');
await touchPage.locator('[data-action="mute"]').click();
await touchPage.waitForTimeout(40);
assert.equal((await touchState()).audioMuted, false, 'Touch mute did not disengage');

await touchPage.evaluate(() => {
  window.__codexTouchFullscreenCalls = 0;
  const scene = window.codexPinball.scene.getScene('CodexPinballScene');
  scene.scale.startFullscreen = () => { window.__codexTouchFullscreenCalls += 1; };
});
await touchPage.locator('[data-action="fullscreen"]').click();
await touchPage.waitForTimeout(30);
assert.equal(await touchPage.evaluate(() => window.__codexTouchFullscreenCalls), 1, 'Touch fullscreen did not invoke Phaser fullscreen');

const launchButton = touchPage.locator('[data-action="launch"]');
await launchButton.dispatchEvent('pointerdown', { pointerId: 3, pointerType: 'touch', isPrimary: true, buttons: 1 });
current = await touchAdvance(650);
assert(current.plunger.power >= 55, `Touch plunger did not charge: ${current.plunger.power}%`);
await launchButton.dispatchEvent('pointerup', { pointerId: 3, pointerType: 'touch', isPrimary: true, buttons: 0 });
current = await touchAdvance(900);
assert(current.currentTableEvents.some((entry) => entry.event === 'SHOOTER GATE OPEN'), 'Touch launch did not reach the playfield');
await touchPage.screenshot({ path: path.join(responsiveDir, 'mobile-portrait-game.png'), fullPage: true });

// Rotate and resize the same live game to catch stale Phaser FIT parent bounds.
await touchPage.setViewportSize({ width: 768, height: 1024 });
await touchPage.waitForTimeout(320);
const rotatedTabletPortrait = await getLayoutMetrics(touchPage);
assert.equal(rotatedTabletPortrait.body.width, 768, 'Tablet portrait resize has horizontal overflow');
assert(rotatedTabletPortrait.canvas.width >= 560, 'Tablet portrait resize retained the mobile canvas scale');
assert(rotatedTabletPortrait.nudgeLeft.right <= rotatedTabletPortrait.canvas.left, 'Tablet portrait nudge controls cover the table');
assert(rotatedTabletPortrait.start.left >= rotatedTabletPortrait.canvas.right, 'Tablet portrait system controls cover the DMD');
await touchPage.screenshot({ path: path.join(responsiveDir, 'tablet-portrait-game.png'), fullPage: true });

await touchPage.setViewportSize({ width: 1024, height: 768 });
await touchPage.waitForTimeout(320);
const rotatedTabletLandscape = await getLayoutMetrics(touchPage);
assert.equal(rotatedTabletLandscape.body.width, 1024, 'Tablet landscape resize has horizontal overflow');
assert(rotatedTabletLandscape.canvas.height >= 670, 'Tablet landscape resize did not refill the available height');
assert(rotatedTabletLandscape.nudgeLeft.right <= rotatedTabletLandscape.canvas.left, 'Tablet landscape nudge controls cover the table');
assert(rotatedTabletLandscape.start.left >= rotatedTabletLandscape.canvas.right, 'Tablet landscape system controls cover the table');
await touchPage.screenshot({ path: path.join(responsiveDir, 'tablet-landscape-game.png'), fullPage: true });

await touchPage.setViewportSize({ width: 844, height: 390 });
await touchPage.waitForTimeout(360);
const rotatedMobileLandscape = await getLayoutMetrics(touchPage);
assert(rotatedMobileLandscape.classes.includes('compact-landscape'), 'Mobile landscape did not enter focused table mode after rotation');
assert.equal(rotatedMobileLandscape.body.width, 844, 'Mobile landscape has horizontal overflow');
assert.equal(rotatedMobileLandscape.body.height, 390, 'Mobile landscape has vertical overflow');
assert(rotatedMobileLandscape.canvas.width >= 500, 'Mobile landscape table remains too small to play');
assert(rotatedMobileLandscape.leftFlipper.right <= rotatedMobileLandscape.game.left, 'Left landscape control covers the focused playfield');
assert(rotatedMobileLandscape.rightFlipper.left >= rotatedMobileLandscape.game.right, 'Right landscape control covers the focused playfield');
assert(rotatedMobileLandscape.launch.width >= 100 && rotatedMobileLandscape.launch.height >= 64, 'Landscape launch target is too small');
assert.equal(rotatedMobileLandscape.compactHudDisplay, 'grid', 'Compact landscape HUD is hidden');
await touchPage.screenshot({ path: path.join(responsiveDir, 'mobile-landscape-game.png'), fullPage: true });

assert.deepEqual(touchMessages, [], `Touch browser warnings/errors detected:\n${touchMessages.join('\n')}`);

const responsiveLayouts = {
  desktop: desktopLayout,
  laptop: laptopLayout,
  tabletPortrait: rotatedTabletPortrait,
  tabletLandscape: rotatedTabletLandscape,
  mobilePortrait: portrait,
  mobileLandscape: rotatedMobileLandscape,
};

const screenshotNames = [
  'codex-pinball-attract.png',
  'codex-pinball-launch.png',
  'codex-pinball-multiball.png',
  'codex-pinball-game-over.png',
];
for (const screenshotName of screenshotNames) {
  const image = await stat(path.join(artifactsDir, screenshotName));
  assert(image.size > 50000, `${screenshotName} appears blank or incomplete`);
}
for (const screenshotName of [
  'desktop-game.png',
  'laptop-game.png',
  'tablet-portrait-game.png',
  'tablet-landscape-game.png',
  'mobile-portrait-game.png',
  'mobile-landscape-game.png',
]) {
  const image = await stat(path.join(responsiveDir, screenshotName));
  assert(image.size > 30000, `${screenshotName} appears blank or incomplete`);
}

const report = {
  passed: true,
  canvas: canvasSize,
  launch: true,
  shooterLaneHold: true,
  ballSaveStartsOnLaunch: true,
  keyboardAndArrowFlippers: true,
  touchControls: true,
  bumperScore: true,
  agentMode: true,
  buildJackpotAndShipIt: true,
  evalGate: true,
  tokenMultiball: true,
  nudgeAndTilt: true,
  drainBonusGameOverAndRestart: true,
  pauseEscapeMuteRestartFullscreenHandlers: true,
  sustainedPlay,
  responsiveLayouts,
  liveOrientationResize: true,
  consoleMessages: [...desktopMessages, ...touchMessages],
  finalState: current,
};
await writeFile(path.join(artifactsDir, 'verification-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({
  passed: report.passed,
  verified: {
    launch: report.launch,
    scoringAndModes: report.agentMode && report.buildJackpotAndShipIt && report.evalGate,
    multiball: report.tokenMultiball,
    controls: report.keyboardAndArrowFlippers && report.touchControls,
    ballLifecycle: report.drainBonusGameOverAndRestart,
    responsiveLayouts: Object.fromEntries(
      Object.entries(report.responsiveLayouts).map(([name, layout]) => [name, layout.viewport]),
    ),
    liveOrientationResize: report.liveOrientationResize,
    consoleClean: report.consoleMessages.length === 0,
  },
  sustainedPlay: {
    simulatedSeconds: 90,
    launches: report.sustainedPlay.launches,
    restarts: report.sustainedPlay.restarts,
    maxScore: report.sustainedPlay.maxScore,
  },
  report: 'artifacts/verification-report.json',
}, null, 2));

await touchContext.close();
await desktopContext.close();
await browser.close();
