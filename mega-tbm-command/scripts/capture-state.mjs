import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const kind = process.argv[2] ?? 'overview';
if (!['overview', 'ring', 'rescue'].includes(kind)) throw new Error('Use: node scripts/capture-state.mjs overview|ring|rescue');
const root = process.cwd();
const defaultUrl = `${pathToFileURL(path.join(root, 'dist', 'index.html')).href}?smoke=1`;
const url = process.env.TBM_URL ?? defaultUrl;
const outDir = path.join(root, 'verification');
await fs.mkdir(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  headless: false,
  args: [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-webgl',
    '--ignore-gpu-blocklist', '--disable-vulkan', '--disable-features=Vulkan', '--window-size=1440,900',
    '--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
  ],
});
const browserProcess = browser.process();

const [page] = await browser.pages();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(error.message));

try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForFunction(() => document.documentElement.dataset.tbmReady === 'true', { timeout: 20_000 });
  await page.waitForSelector('canvas', { timeout: 20_000 });
  await new Promise((resolve) => setTimeout(resolve, 1000));

  if (kind === 'ring') {
    await page.evaluate(() => document.querySelector('[data-testid="trigger-ring"]')?.click());
    await page.evaluate(() => window.advanceTime(8500));
  } else if (kind === 'rescue') {
    await page.evaluate(() => document.querySelector('[data-testid="rescue-mode"]')?.click());
    await page.evaluate(() => window.advanceTime(1200));
  }

  await new Promise((resolve) => setTimeout(resolve, 900));
  const state = await page.evaluate(() => JSON.parse(window.render_tbm_to_text()));
  if (kind === 'ring' && !(state.currentMode === 'RING_BUILD' && state.ringBuildProgress > 0.2)) {
    throw new Error('Ring-build state was not visible');
  }
  if (kind === 'rescue' && !(state.currentMode === 'RESCUE' && state.overlayStates.evacuation)) {
    throw new Error('Rescue state was not visible');
  }

  const filename = kind === 'ring' ? 'tbm-ring-build.png' : kind === 'rescue' ? 'tbm-rescue-mode.png' : 'tbm-overview.png';
  const file = path.join(outDir, filename);
  await page.screenshot({ path: file, fullPage: true });
  const stat = await fs.stat(file);
  if (stat.size < 110_000) throw new Error(`${kind} screenshot appears blank`);
  if (errors.length) throw new Error(`Console errors: ${errors.join(' | ')}`);
  console.log(JSON.stringify({ passed: true, kind, screenshot: file, bytes: stat.size, state }, null, 2));
} finally {
  await Promise.race([browser.close().catch(() => undefined), new Promise((resolve) => setTimeout(resolve, 4000))]);
  if (browserProcess && !browserProcess.killed) browserProcess.kill('SIGKILL');
}
