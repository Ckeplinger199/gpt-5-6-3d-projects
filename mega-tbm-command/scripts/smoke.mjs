import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const defaultUrl = `${pathToFileURL(path.join(root, 'dist', 'index.html')).href}?smoke=1&static=1`;
const baseUrl = process.env.TBM_URL ?? defaultUrl;
const outDir = path.join(root, 'verification');
await fs.mkdir(outDir, { recursive: true });

const headed = process.env.TBM_HEADED === '1';
const launchArgs = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--enable-webgl',
  '--ignore-gpu-blocklist',
  '--disable-vulkan',
  '--disable-features=Vulkan',
  '--window-size=1440,900',
  '--no-proxy-server',
  '--proxy-bypass-list=*',
  '--host-resolver-rules=MAP localhost 127.0.0.1',
  '--allow-file-access-from-files',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-gpu-sandbox',
];

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const readState = (page) => page.evaluate(() => JSON.parse(window.render_tbm_to_text()));
const click = (page, selector) =>
  page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!(element instanceof HTMLElement)) throw new Error(`Control not found: ${target}`);
    element.click();
  }, selector);

console.log('Launching browser smoke test…');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  headless: !headed,
  args: launchArgs,
});
const browserProcess = browser.process();

const pages = await browser.pages();
const page = pages[0] ?? await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

const consoleErrors = [];
const consoleWarnings = [];
const failedRequests = [];
const badResponses = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
  if (message.type() === 'warn') consoleWarnings.push(message.text());
});
page.on('pageerror', (error) => consoleErrors.push(error.message));
page.on('error', (error) => consoleErrors.push(`Page crash: ${error.message}`));
page.on('requestfailed', (request) => {
  failedRequests.push(`${request.method()} ${request.url()} — ${request.failure()?.errorText ?? 'unknown failure'}`);
});
page.on('response', (response) => {
  if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
});

let report;
try {
  console.log('1/6 Loading 3D command interface');
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForFunction(() => document.documentElement.dataset.tbmReady === 'true', { timeout: 20_000 });
  await page.waitForSelector('[data-testid="tbm-scene"] canvas', { timeout: 20_000 });
  await sleep(1800);

  const initial = await readState(page);
  assert(initial.currentMode === 'BORING', 'Initial mode was not BORING');
  assert(initial.tbmRunning === true, 'TBM did not start in running state');
  assert(initial.cutterheadRpm > 0.5, 'Cutterhead RPM did not ramp above zero');

  const canvasInfo = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!(canvas instanceof HTMLCanvasElement)) return null;
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return {
      width: canvas.width,
      height: canvas.height,
      renderer: gl?.getParameter(gl.RENDERER) ?? 'unknown',
      version: gl?.getParameter(gl.VERSION) ?? 'unknown',
    };
  });
  assert(canvasInfo && canvasInfo.width > 500 && canvasInfo.height > 300, 'WebGL canvas was missing or undersized');

  console.log('2/6 Exercising start, stop, chainage, and camera controls');
  await click(page, '[data-testid="start-stop"]');
  await page.evaluate(() => window.advanceTime(1400));
  const stopped = await readState(page);
  assert(stopped.tbmRunning === false, 'Controlled stop did not change running state');
  assert(stopped.cutterheadRpm < initial.cutterheadRpm, 'Cutterhead did not coast down after stop');

  await click(page, '[data-testid="start-stop"]');
  await page.evaluate(() => window.advanceTime(6000));
  const restarted = await readState(page);
  assert(restarted.tbmRunning === true, 'TBM did not restart');
  assert(restarted.chainageM > stopped.chainageM, `Chainage did not advance after restart (${stopped.chainageM} → ${restarted.chainageM})`);

  await click(page, '[data-testid="camera-cutterhead-front"]');
  const cameraState = await readState(page);
  assert(cameraState.selectedCamera === 'cutterhead-front', 'Camera preset did not update');

  console.log('3/6 Toggling live engineering overlays');
  await click(page, '.overlay-trigger');
  await click(page, '[data-testid="overlay-groundPressure"]');
  const overlayState = await readState(page);
  assert(overlayState.overlayStates.groundPressure === true, 'Ground pressure overlay did not toggle');

  console.log('4/6 Running segment erector and completing a lining ring');
  const beforeRing = restarted.installedRingCount;
  await click(page, '[data-testid="trigger-ring"]');
  await page.evaluate(() => window.advanceTime(6500));
  await sleep(500);
  const ringMid = await readState(page);
  assert(ringMid.currentMode === 'RING_BUILD', 'Ring build mode did not engage');
  assert(ringMid.ringBuildProgress > 0.15, 'Segment erector sequence did not advance');

  await page.evaluate(() => window.advanceTime(30_000));
  const ringDone = await readState(page);
  assert(ringDone.installedRingCount === beforeRing + 1, 'Completed ring did not increment ring count');
  assert(ringDone.currentMode === 'BORING', 'Machine did not return to boring after ring completion');

  console.log('5/6 Injecting conveyor jam and confirming coupled telemetry response');
  await click(page, '.panel-tabs button:nth-child(2)');
  await click(page, '[data-testid="fault-conveyor-jam"]');
  await page.evaluate(() => window.advanceTime(2200));
  const jammed = await readState(page);
  assert(jammed.activeFaults.includes('conveyor-jam'), 'Conveyor jam fault did not activate');
  assert(jammed.torqueMNm > ringDone.torqueMNm, 'Conveyor jam did not increase cutterhead loading');
  assert(jammed.machineHealthPct < ringDone.machineHealthPct, 'Fault did not reduce machine health');

  console.log('6/6 Activating rescue mode and checking evacuation state');
  await click(page, '.panel-tabs button:nth-child(1)');
  await click(page, '[data-testid="rescue-mode"]');
  await page.evaluate(() => window.advanceTime(1200));
  await sleep(650);
  const rescue = await readState(page);
  assert(rescue.currentMode === 'RESCUE', 'Rescue mode did not activate');
  assert(rescue.tbmRunning === false, 'Rescue mode did not stop boring');
  assert(rescue.overlayStates.evacuation === true, 'Evacuation overlay was not enabled in rescue mode');
  assert(rescue.latestEvent.includes('RESCUE MODE ACTIVE'), 'Rescue event was not written to the log');

  const relevantErrors = consoleErrors.filter((message) => !message.includes('favicon'));
  assert(relevantErrors.length === 0, `Browser console errors detected: ${relevantErrors.join(' | ')}`);
  assert(failedRequests.length === 0, `Failed network requests detected: ${failedRequests.join(' | ')}`);
  assert(badResponses.length === 0, `HTTP error responses detected: ${badResponses.join(' | ')}`);

  report = {
    passed: true,
    url: baseUrl,
    canvas: canvasInfo,
    initial,
    stopped,
    restarted,
    overlayState,
    ringMid,
    ringDone,
    jammed,
    rescue,
    consoleErrors: relevantErrors,
    consoleWarnings: [...new Set(consoleWarnings)],
    failedRequests,
    badResponses,
    verifiedAt: new Date().toISOString(),
  };
} catch (error) {
  report = {
    passed: false,
    url: baseUrl,
    error: error instanceof Error ? error.message : String(error),
    consoleErrors,
    consoleWarnings: [...new Set(consoleWarnings)],
    failedRequests,
    badResponses,
    verifiedAt: new Date().toISOString(),
  };
  throw error;
} finally {
  await fs.writeFile(path.join(outDir, 'smoke-report.json'), JSON.stringify(report, null, 2));
  await Promise.race([browser.close().catch(() => undefined), sleep(4000)]);
  if (browserProcess && !browserProcess.killed) browserProcess.kill('SIGKILL');
}

console.log(JSON.stringify(report, null, 2));
