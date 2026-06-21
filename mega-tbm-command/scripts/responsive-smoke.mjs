import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const baseUrl = process.env.TBM_URL ?? 'http://127.0.0.1:4173/?smoke=1&static=1';
const outDir = path.join(root, 'verification');
await fs.mkdir(outDir, { recursive: true });

const viewports = [
  { name: 'desktop-1440x900', width: 1440, height: 900, compact: false },
  { name: 'laptop-1280x800', width: 1280, height: 800, compact: false },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024, compact: true },
  { name: 'tablet-landscape-1024x768', width: 1024, height: 768, compact: true },
  { name: 'mobile-portrait-390x844', width: 390, height: 844, compact: true },
  { name: 'mobile-landscape-844x390', width: 844, height: 390, compact: true },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const readState = (page) => page.evaluate(() => JSON.parse(window.render_tbm_to_text()));
const click = (page, selector) => page.evaluate((target) => {
  const element = document.querySelector(target);
  if (!(element instanceof HTMLElement)) throw new Error(`Control not found: ${target}`);
  element.click();
}, selector);
const isBenignBrowserWarning = (message) =>
  message.includes('GL Driver Message') && message.includes('GPU stall due to ReadPixels');

const launchArgs = [
  '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-webgl',
  '--ignore-gpu-blocklist', '--disable-vulkan', '--disable-features=Vulkan',
  '--window-size=1440,900', '--no-proxy-server', '--proxy-bypass-list=*',
  '--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
];

const browser = await puppeteer.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  headless: false,
  args: launchArgs,
});
const browserProcess = browser.process();
const [page] = await browser.pages();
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
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForFunction(() => document.documentElement.dataset.tbmReady === 'true', { timeout: 25_000 });
  await page.waitForSelector('[data-testid="tbm-scene"] canvas', { timeout: 25_000 });
  await sleep(1200);

  console.log('Auditing desktop controls and state wiring…');

  // Manual control and each slider.
  await click(page, '.segmented button:nth-child(2)');
  const manualStatus = await page.evaluate(() => ({
    autoPressed: document.querySelector('.segmented button:nth-child(1)')?.getAttribute('aria-pressed'),
    manualPressed: document.querySelector('.segmented button:nth-child(2)')?.getAttribute('aria-pressed'),
    disabled: [...document.querySelectorAll('.range-control input')].map((input) => input.disabled),
  }));
  assert(manualStatus.autoPressed === 'false' && manualStatus.manualPressed === 'true', 'Manual control did not engage');
  assert(manualStatus.disabled.every((value) => !value), 'Manual setpoint sliders remained disabled');

  await page.evaluate(() => {
    const values = ['2.25', '86', '73'];
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    document.querySelectorAll('.range-control input').forEach((input, index) => {
      if (!setValue) throw new Error('Native range value setter unavailable');
      setValue.call(input, values[index]);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  await sleep(50);
  const sliderValues = await page.evaluate(() => [...document.querySelectorAll('.range-control input')].map((input) => input.value));
  assert(sliderValues.join(',') === '2.25,86,73', `Setpoint sliders did not retain values: ${sliderValues.join(',')}`);

  // Every geology and speed option.
  for (const geology of ['soft-clay', 'sand', 'mixed-face', 'hard-rock', 'water-bearing']) {
    await page.select('.select-control select', geology);
    const state = await readState(page);
    assert(state.geologyType === geology, `Geology selector failed for ${geology}`);
  }
  for (const speed of ['0.25×', '0.5×', '1×', '2×', '4×']) {
    await page.evaluate((label) => {
      const button = [...document.querySelectorAll('.speed-grid button')].find((item) => item.textContent?.trim() === label);
      if (!(button instanceof HTMLElement)) throw new Error(`Speed control missing: ${label}`);
      button.click();
    }, speed);
    const pressed = await page.evaluate((label) => [...document.querySelectorAll('.speed-grid button')]
      .find((item) => item.textContent?.trim() === label)?.getAttribute('aria-pressed'), speed);
    assert(pressed === 'true', `Simulation speed ${speed} did not engage`);
  }

  // Pause/resume and all non-sequence modes.
  await click(page, '[data-testid="pause-resume"]');
  assert((await readState(page)).paused === true, 'Desktop pause control failed');
  await click(page, '[data-testid="pause-resume"]');
  assert((await readState(page)).paused === false, 'Desktop resume control failed');
  for (const [label, expected] of [['Inspect', 'INSPECTION'], ['Recover', 'FAULT_RECOVERY'], ['Bore', 'BORING']]) {
    await page.evaluate((text) => {
      const button = [...document.querySelectorAll('.mode-grid button')].find((item) => item.textContent?.trim() === text);
      if (!(button instanceof HTMLElement)) throw new Error(`Mode control missing: ${text}`);
      button.click();
    }, label);
    assert((await readState(page)).currentMode === expected, `${label} mode did not engage`);
  }

  // Every camera preset.
  const cameraIds = [
    'overview', 'cutterhead-front', 'face-closeup', 'shield-jacks', 'segment-erector',
    'conveyor-follow', 'rear-gantry', 'lining-inspection', 'technical-cutaway', 'cinematic',
  ];
  for (const camera of cameraIds) {
    await click(page, `[data-testid="camera-${camera}"]`);
    assert((await readState(page)).selectedCamera === camera, `Camera preset failed: ${camera}`);
  }

  // Every overlay control toggles state.
  await click(page, '.overlay-trigger');
  const overlayKeys = [
    'groundPressure', 'waterIngress', 'cutterWear', 'torqueLoad', 'thrustVectors',
    'materialFlow', 'ringProgress', 'alignment', 'ventilation', 'evacuation', 'labels',
  ];
  for (const overlay of overlayKeys) {
    const before = (await readState(page)).overlayStates[overlay];
    await click(page, `[data-testid="overlay-${overlay}"]`);
    const after = (await readState(page)).overlayStates[overlay];
    assert(after === !before, `Overlay did not toggle: ${overlay}`);
  }
  await page.keyboard.press('Escape');
  assert(await page.evaluate(() => !document.querySelector('.overlay-menu')), 'Escape did not close overlay menu');

  // Every fault can be injected and cleared.
  await click(page, '.panel-tabs button:nth-child(2)');
  const faultIds = [
    'water-ingress', 'conveyor-jam', 'torque-spike', 'disc-cutter-wear',
    'alignment-drift', 'ground-pressure-surge', 'pump-failure', 'ventilation-alarm',
  ];
  for (const fault of faultIds) await click(page, `[data-testid="fault-${fault}"]`);
  assert((await readState(page)).activeFaults.length === faultIds.length, 'Not all fault injectors changed simulator state');
  await click(page, '.command-button.subtle');
  assert((await readState(page)).activeFaults.length === 0, 'Clear-all fault control failed');

  // Reset and verify the stopped ring-build resume regression.
  await click(page, '.panel-tabs button:nth-child(1)');
  await click(page, '[data-testid="reset-simulation"]');
  await click(page, '[data-testid="start-stop"]');
  assert((await readState(page)).tbmRunning === false, 'Controlled stop failed before ring-build regression test');
  await click(page, '[data-testid="trigger-ring"]');
  await page.evaluate(() => window.advanceTime(40_000));
  const stoppedRing = await readState(page);
  assert(stoppedRing.installedRingCount === 469, 'Stopped ring build did not install a complete ring');
  assert(stoppedRing.currentMode === 'BORING' && stoppedRing.tbmRunning === false, 'Ring build incorrectly restarted a stopped TBM');
  await click(page, '[data-testid="reset-simulation"]');

  console.log('Auditing required responsive viewports…');
  const viewportResults = [];
  for (const viewport of viewports) {
    await page.setViewport({ width: viewport.width, height: viewport.height, deviceScaleFactor: 1 });
    await sleep(450);

    const metrics = await page.evaluate(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!(element instanceof HTMLElement)) return null;
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          left: Math.round(box.left), top: Math.round(box.top), right: Math.round(box.right), bottom: Math.round(box.bottom),
          width: Math.round(box.width), height: Math.round(box.height), display: style.display,
          visibility: style.visibility, opacity: Number(style.opacity), pointerEvents: style.pointerEvents,
        };
      };
      const top = document.querySelector('.top-bar');
      const canvas = document.querySelector('canvas');
      return {
        leftPanel: rect('.left-panel'), rightPanel: rect('.right-panel'), eventLog: rect('.event-log'),
        mobileBar: rect('.mobile-command-bar'), cameraDock: rect('.camera-dock'), overlayDock: rect('.overlay-dock'),
        topBar: rect('.top-bar'), canvas: canvas ? rect('canvas') : null,
        topOverflow: top ? top.scrollWidth - top.clientWidth : 999,
      };
    });

    assert(metrics.canvas && metrics.canvas.width === viewport.width && metrics.canvas.height === viewport.height, `${viewport.name}: canvas does not fill viewport`);
    assert(metrics.topOverflow <= 1, `${viewport.name}: top bar overflows by ${metrics.topOverflow}px`);
    assert(metrics.cameraDock && metrics.cameraDock.left >= 0 && metrics.cameraDock.right <= viewport.width, `${viewport.name}: camera dock clips horizontally`);

    if (viewport.compact) {
      assert(metrics.mobileBar?.display === 'grid' && metrics.mobileBar.visibility !== 'hidden', `${viewport.name}: compact command bar is not visible`);
      assert(metrics.leftPanel?.visibility === 'hidden' && metrics.rightPanel?.visibility === 'hidden', `${viewport.name}: closed side drawers still cover the scene`);
      assert(metrics.eventLog?.visibility === 'hidden', `${viewport.name}: closed event sheet still covers the scene`);
      assert(metrics.cameraDock.bottom <= metrics.mobileBar.top + 1, `${viewport.name}: camera dock overlaps compact command bar`);

      await click(page, '[data-testid="mobile-controls"]');
      await sleep(180);
      const controlRect = await page.evaluate(() => {
        const box = document.querySelector('.right-panel')?.getBoundingClientRect();
        const style = document.querySelector('.right-panel') ? getComputedStyle(document.querySelector('.right-panel')) : null;
        return box && style ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom, visibility: style.visibility } : null;
      });
      assert(controlRect && controlRect.visibility === 'visible' && controlRect.left >= 0 && controlRect.right <= viewport.width && controlRect.top >= 0 && controlRect.bottom <= viewport.height, `${viewport.name}: command drawer clips outside viewport`);
      await page.keyboard.press('Escape');

      await click(page, '[data-testid="mobile-telemetry"]');
      await sleep(120);
      assert(await page.evaluate(() => getComputedStyle(document.querySelector('.left-panel')).visibility === 'visible'), `${viewport.name}: telemetry drawer did not open`);
      await click(page, '.left-panel .panel-close');

      await click(page, '[data-testid="mobile-events"]');
      await sleep(120);
      const eventRect = await page.evaluate(() => {
        const box = document.querySelector('.event-log')?.getBoundingClientRect();
        const style = document.querySelector('.event-log') ? getComputedStyle(document.querySelector('.event-log')) : null;
        return box && style ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom, visibility: style.visibility } : null;
      });
      assert(eventRect && eventRect.visibility === 'visible' && eventRect.left >= 0 && eventRect.right <= viewport.width && eventRect.bottom <= viewport.height, `${viewport.name}: event sheet clips outside viewport`);
      await click(page, '.event-log .panel-close');

      await click(page, '.overlay-trigger');
      const menuRect = await page.evaluate(() => {
        const box = document.querySelector('.overlay-menu')?.getBoundingClientRect();
        return box ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom } : null;
      });
      assert(menuRect && menuRect.left >= 0 && menuRect.right <= viewport.width && menuRect.bottom <= viewport.height, `${viewport.name}: overlay menu clips outside viewport`);
      await page.keyboard.press('Escape');
    } else {
      assert(metrics.leftPanel?.visibility !== 'hidden' && metrics.rightPanel?.visibility !== 'hidden', `${viewport.name}: desktop side panels are not visible`);
      assert(metrics.eventLog?.visibility !== 'hidden', `${viewport.name}: desktop event log is not visible`);
      assert(metrics.mobileBar?.display === 'none', `${viewport.name}: mobile command bar leaked into desktop layout`);
    }

    const screenshot = path.join(outDir, `${viewport.name}.png`);
    await page.screenshot({ path: screenshot });
    const screenshotBytes = (await fs.stat(screenshot)).size;
    assert(screenshotBytes > 35_000, `${viewport.name}: screenshot appears blank (${screenshotBytes} bytes)`);
    viewportResults.push({ ...viewport, metrics, screenshot, screenshotBytes });
  }

  const relevantErrors = consoleErrors.filter((message) => !message.includes('favicon'));
  assert(relevantErrors.length === 0, `Console errors: ${relevantErrors.join(' | ')}`);
  const relevantWarnings = consoleWarnings.filter((message) => !isBenignBrowserWarning(message));
  assert(relevantWarnings.length === 0, `Console warnings: ${[...new Set(relevantWarnings)].join(' | ')}`);
  assert(failedRequests.length === 0, `Failed network requests: ${failedRequests.join(' | ')}`);
  assert(badResponses.length === 0, `HTTP error responses: ${badResponses.join(' | ')}`);

  report = {
    passed: true,
    url: baseUrl,
    controls: {
      sliders: sliderValues,
      geologies: 5,
      speeds: 5,
      cameraPresets: cameraIds.length,
      overlays: overlayKeys.length,
      faultInjectors: faultIds.length,
      stoppedRingBuild: stoppedRing,
    },
    viewports: viewportResults,
    consoleErrors: [],
    consoleWarnings: [...new Set(relevantWarnings)],
    ignoredConsoleWarnings: [...new Set(consoleWarnings.filter(isBenignBrowserWarning))],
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
  await fs.writeFile(path.join(outDir, 'responsive-report.json'), JSON.stringify(report, null, 2));
  await Promise.race([browser.close().catch(() => undefined), sleep(4000)]);
  if (browserProcess && !browserProcess.killed) browserProcess.kill('SIGKILL');
}

console.log(JSON.stringify({
  passed: report.passed,
  viewportCount: report.viewports?.length,
  controls: report.controls,
  consoleErrors: report.consoleErrors,
  consoleWarnings: report.consoleWarnings,
  failedRequests: report.failedRequests,
  badResponses: report.badResponses,
}, null, 2));
