import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile, readdir, stat } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'x-demos');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const width = 1280;
const height = 720;
const fps = 8;
const seconds = 14;
const frameCount = fps * seconds;

const projects = [
  {
    id: 'aether-737',
    name: 'AETHER 737 Systems Visualizer',
    dir: 'aether-737-visualizer-fixed',
    port: 8311,
    caption: 'GPT-5.6 built a procedural 737-class systems visualizer: no imported model, just code.',
    subcaption: 'Exploded assemblies, cutaway structure, animated turbofans, gear, lights, presets, and QA fixes.',
    post: '1/5 AETHER 737 Systems Visualizer\n\nGPT-5.6 built a full procedural aircraft systems demo: no imported model, just geometry, state, controls, camera presets, cutaway/exploded views, animated turbofans, gear, lights, and a polished inspection UI.',
    actions: [
      [0.6, "document.querySelector('.open-controls')?.click()"],
      [1.2, "clickText('Exploded')"],
      [2.8, "clickText('Cutaway')"],
      [4.0, "clickText('Turbofan engines')"],
      [4.4, "setRangeByLabel('Commanded thrust', 86)"],
      [5.2, "clickTitle('Rear ¾')"],
      [6.8, "clickTitle('Profile')"],
      [8.2, "clickTitle('Top')"],
      [9.4, "clickTitle('Front ¾')"],
      [11.0, "clickText('Simulated flight state')"],
      [12.0, "clickText('Takeoff')"],
    ],
  },
  {
    id: 'latent-engine',
    name: 'GPT-5.6 Latent Engine',
    dir: 'gpt-5.6-latent-engine',
    port: 8312,
    caption: 'GPT-5.6 made its own frontier-AI metaphor into a working 3D machine.',
    subcaption: 'Reasoning, memory, tools, safety, evals, telemetry, interventions, and camera systems are live.',
    post: '2/5 GPT-5.6: The Latent Engine\n\nThis one is the most meta: GPT-5.6 turned an abstract model architecture into an inspectable 3D machine world with modes for reasoning, tool use, memory retrieval, safety alignment, creative surges, evals, live telemetry, and manual interventions.',
    actions: [
      [0.5, "clickData('action', 'start')"],
      [1.0, "setValue('[data-control=mode]', 'reasoning', 'change')"],
      [2.0, "setValue('[data-control=speed]', '3.5', 'input')"],
      [2.4, "setValue('[data-control=flow]', '1', 'input')"],
      [3.0, "clickData('manual', 'prompt')"],
      [3.7, "clickData('manual', 'tool')"],
      [4.4, "clickData('manual', 'verify')"],
      [5.2, "setValue('[data-control=mode]', 'creative', 'change')"],
      [6.0, "clickData('manual', 'creative')"],
      [7.0, "setValue('[data-control=mode]', 'eval', 'change')"],
      [8.0, "clickData('manual', 'eval')"],
      [9.0, "clickData('camera', 'cinematic')"],
      [11.0, "setValue('[data-control=mode]', 'agent', 'change')"],
      [12.0, "clickData('manual', 'output')"],
    ],
  },
  {
    id: 'megaport',
    name: 'Autonomous Megaport Terminal',
    dir: 'autonomous-megaport-terminal',
    port: 8313,
    caption: 'GPT-5.6 built a container-terminal digital twin with actual operations logic.',
    subcaption: 'A* AGV routing, queueing, cranes, vessel manifest, scenarios, minimap, and live HMI.',
    post: '3/5 Autonomous Megaport Container Terminal\n\nThis is where GPT-5.6 got very operator-brained: a procedural port with A* routed AGVs, finite-state workflows, queue-aware zones, gantry and quay cranes, vessel loading, live HMI telemetry, minimap, scenarios, and manual dispatch controls.',
    actions: [
      [0.5, "document.querySelector('#start-btn')?.click()"],
      [1.0, "setValue('#speed-slider', '4', 'input')"],
      [1.7, "setValue('#scenario-select', 'peak', 'change')"],
      [2.6, "clickData('camera', 'gate')"],
      [4.0, "clickData('camera', 'yard')"],
      [5.4, "setValue('#scenario-select', 'priority', 'change')"],
      [6.0, "clickData('camera', 'quay')"],
      [7.5, "clickData('camera', 'ship')"],
      [8.8, "clickData('camera', 'cinematic')"],
      [10.2, "setValue('#scenario-select', 'customs', 'change')"],
      [11.2, "clickData('camera', 'top')"],
      [12.2, "clickData('camera', 'follow')"],
    ],
  },
  {
    id: 'semiconductor-fab',
    name: 'Autonomous Semiconductor Fab Cleanroom',
    dir: 'autonomous-semiconductor-fab-cleanroom',
    port: 8315,
    caption: 'GPT-5.6 built a procedural semiconductor fab digital twin with real fab controls.',
    subcaption: 'AMHS routing, FOUP lots, wafer robots, six process tools, scenarios, telemetry, and minimap.',
    post: '4/5 Autonomous Semiconductor Fab Cleanroom\n\nThis is the densest industrial one: GPT-5.6 built a procedural fab cleanroom with AMHS OHT carriers, FOUP lots, wafer robots, lithography, etch, CVD, CMP, metrology, inspection, contamination scenarios, live telemetry, minimap, and manual dispatch.',
    actions: [
      [0.5, "clickData('action', 'start')"],
      [1.0, "setValue('#speed-control', '5', 'input')"],
      [1.6, "clickData('camera', 'lithography')"],
      [2.8, "setValue('#scenario-select', 'High-priority lot', 'change')"],
      [3.6, "clickData('camera', 'amhs')"],
      [4.8, "clickData('action', 'dispatch')"],
      [5.8, "clickData('camera', 'robot')"],
      [6.4, "clickData('action', 'pick-wafer')"],
      [7.1, "clickData('action', 'place-wafer')"],
      [8.0, "setValue('#scenario-select', 'Contamination alert', 'change')"],
      [8.8, "clickData('camera', 'metrology')"],
      [9.8, "clickData('tool-focus', 'inspection')"],
      [10.8, "clickData('action', 'force-hold')"],
      [11.5, "clickData('camera', 'top')"],
      [12.4, "clickData('camera', 'cinematic')"],
    ],
  },
  {
    id: 'onshore-rig',
    name: 'Onshore Rig Casing Run Simulator',
    dir: 'onshore-rig-casing-simulator',
    port: 8314,
    caption: 'GPT-5.6 turned a casing-running workflow into a procedural industrial simulator.',
    subcaption: 'Crew, catwalk, hoist, slips, tongs, fault scenarios, telemetry, minimap, and manual controls.',
    post: '5/5 Onshore Rig: Casing Run Simulator\n\nGPT-5.6 modeled an industrial procedure, not just a scene: finite-state casing cycle, coordinated crew, catwalk, hoisting, slips, tongs, telemetry, safety scenarios, live pad map, manual equipment controls, and synthesized site behavior.',
    actions: [
      [0.5, "clickData('action', 'start')"],
      [1.0, "setValue('[data-control=speed]', '4', 'input')"],
      [1.8, "clickData('camera', 'Catwalk / Racks')"],
      [3.2, "clickData('camera', 'Rig Floor')"],
      [4.6, "clickData('camera', 'Power Tongs')"],
      [5.8, "setValue('#scenario-select', 'high_wind', 'change')"],
      [6.8, "clickData('camera', 'Wellbore Cutaway')"],
      [8.2, "setValue('#scenario-select', 'well_control_alert', 'change')"],
      [9.0, "clickData('camera', 'Cinematic Orbit')"],
      [10.8, "clickData('action', 'mode')"],
      [11.6, "clickData('manual', 'select')"],
      [12.2, "clickData('manual', 'tong-swing')"],
    ],
  },
];

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function spawnProcess(command, args, options = {}) {
  const child = spawn(command, args, {
    cwd: options.cwd ?? root,
    stdio: options.stdio ?? ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...(options.env ?? {}) },
  });
  let stderr = '';
  child.stderr?.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  child.on('exit', (code, signal) => {
    if (code && !options.allowFailure) {
      console.error(`${command} exited with ${code || signal}\n${stderr}`);
    }
  });
  return child;
}

async function waitForHttp(url, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // keep polling
    }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function requestJson(url, init) {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${url} failed: ${response.status}`);
  return response.json();
}

class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((resolveReady, rejectReady) => {
      this.ws.addEventListener('open', resolveReady, { once: true });
      this.ws.addEventListener('error', rejectReady, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result ?? {});
    });
  }

  async command(method, params = {}, timeoutMs = 15000) {
    await this.ready;
    const id = this.nextId++;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolveCommand, rejectCommand) => {
      this.pending.set(id, { resolve: resolveCommand, reject: rejectCommand });
      setTimeout(() => {
        if (!this.pending.has(id)) return;
        this.pending.delete(id);
        rejectCommand(new Error(`CDP timeout: ${method}`));
      }, timeoutMs).unref();
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore close errors
    }
  }
}

async function runCommand(command, args, cwd = root) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(command, args, { cwd, stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`${command} ${args.join(' ')} exited ${code}`));
    });
  });
}

async function startChrome() {
  const chromePort = 9229;
  const profileDir = join(outDir, '.chrome-profile');
  await rm(profileDir, { recursive: true, force: true });
  await mkdir(profileDir, { recursive: true });
  const chrome = spawnProcess(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${chromePort}`,
    `--user-data-dir=${profileDir}`,
    `--window-size=${width},${height}`,
    '--hide-scrollbars',
    '--autoplay-policy=no-user-gesture-required',
    '--use-angle=metal',
    '--enable-webgl',
    'about:blank',
  ], { allowFailure: true });
  await waitForHttp(`http://127.0.0.1:${chromePort}/json/version`, 12000);
  return { chrome, chromePort };
}

async function newPage(chromePort, url) {
  const target = await requestJson(`http://127.0.0.1:${chromePort}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  const page = new CdpSession(target.webSocketDebuggerUrl);
  await page.command('Page.enable');
  await page.command('Runtime.enable');
  await page.command('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await page.command('Page.navigate', { url });
  await sleep(3600);
  await injectHelpers(page);
  return page;
}

async function injectHelpers(page) {
  const source = String.raw`
    window.clickText = (text) => {
      const lower = String(text).toLowerCase();
      const nodes = [...document.querySelectorAll('button, summary, label, [role=button]')];
      const node = nodes.find((el) => (el.textContent || '').toLowerCase().includes(lower));
      if (node) node.click();
      return Boolean(node);
    };
    window.clickTitle = (title) => {
      const lower = String(title).toLowerCase();
      const node = [...document.querySelectorAll('button,[title]')].find((el) => String(el.getAttribute('title') || '').toLowerCase() === lower);
      if (node) node.click();
      return Boolean(node);
    };
    window.clickData = (name, value) => {
      const selector = '[data-' + name + '="' + CSS.escape(String(value)) + '"]';
      const node = document.querySelector(selector);
      if (node) node.click();
      return Boolean(node);
    };
    window.setValue = (selector, value, eventName = 'change') => {
      const node = document.querySelector(selector);
      if (!node) return false;
      node.value = value;
      node.dispatchEvent(new Event(eventName, { bubbles: true }));
      node.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
    window.selectByLabel = (labelText, value) => {
      const lower = String(labelText).toLowerCase();
      const labels = [...document.querySelectorAll('label')];
      const label = labels.find((el) => (el.textContent || '').toLowerCase().includes(lower));
      const select = label?.querySelector('select');
      if (!select) return false;
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
    window.setRangeByLabel = (labelText, value) => {
      const lower = String(labelText).toLowerCase();
      const labels = [...document.querySelectorAll('label')];
      const label = labels.find((el) => (el.textContent || '').toLowerCase().includes(lower));
      const input = label?.querySelector('input[type=range]');
      if (!input) return false;
      input.value = String(value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
  `;
  await page.command('Runtime.evaluate', { expression: source, awaitPromise: false });
}

async function captureProject(project, chromePort) {
  const projectRoot = join(root, project.dir);
  const distDir = join(projectRoot, 'dist');
  const framesDir = join(outDir, project.id, 'frames');
  const overlayPath = join(outDir, project.id, `${project.id}-overlay.png`);
  const rawVideoPath = join(outDir, project.id, `${project.id}-raw.mp4`);
  const videoPath = join(outDir, `${project.id}-x-demo.mp4`);

  await rm(join(outDir, project.id), { recursive: true, force: true });
  await mkdir(framesDir, { recursive: true });

  const server = spawnProcess('python3', ['-m', 'http.server', String(project.port), '--bind', '127.0.0.1', '--directory', distDir], { allowFailure: true });
  await waitForHttp(`http://127.0.0.1:${project.port}/`, 10000);

  const page = await newPage(chromePort, `http://127.0.0.1:${project.port}/`);
  const actions = project.actions.map(([at, script]) => ({ at, script, done: false }));
  const consoleErrors = [];
  await page.command('Runtime.evaluate', {
    expression: `
      window.addEventListener('error', (event) => { window.__demoErrors = [...(window.__demoErrors || []), event.message]; });
      window.addEventListener('unhandledrejection', (event) => { window.__demoErrors = [...(window.__demoErrors || []), String(event.reason)]; });
    `,
  });

  const start = Date.now();
  let lastFrame = null;
  let fallbackFrames = 0;
  for (let frame = 0; frame < frameCount; frame += 1) {
    const targetElapsed = (frame / fps) * 1000;
    const elapsed = Date.now() - start;
    if (elapsed < targetElapsed) await sleep(targetElapsed - elapsed);
    const nowSeconds = (Date.now() - start) / 1000;

    for (const action of actions) {
      if (action.done || nowSeconds < action.at) continue;
      action.done = true;
      await page.command('Runtime.evaluate', { expression: action.script, awaitPromise: false }).catch((error) => {
        consoleErrors.push(`action failed: ${action.script}: ${error.message}`);
      });
      await sleep(180);
    }

    let frameBuffer = null;
    try {
      const screenshot = await page.command('Page.captureScreenshot', { format: 'jpeg', quality: 88, fromSurface: true }, 3500);
      frameBuffer = Buffer.from(screenshot.data, 'base64');
    } catch (error) {
      try {
        const screenshot = await page.command('Page.captureScreenshot', { format: 'jpeg', quality: 88, fromSurface: false }, 3500);
        frameBuffer = Buffer.from(screenshot.data, 'base64');
      } catch (fallbackError) {
        if (!lastFrame) throw fallbackError;
        frameBuffer = lastFrame;
        fallbackFrames += 1;
      }
    }
    lastFrame = frameBuffer;
    const framePath = join(framesDir, `${String(frame + 1).padStart(4, '0')}.jpg`);
    await writeFile(framePath, frameBuffer);
  }

  const errors = await page.command('Runtime.evaluate', { expression: 'window.__demoErrors || []', returnByValue: true }, 5000).catch(() => null);
  if (Array.isArray(errors?.result?.value)) consoleErrors.push(...errors.result.value);
  if (fallbackFrames > 0) consoleErrors.push(`${fallbackFrames} frame(s) reused after a slow Chrome screenshot call`);

  page.close();
  server.kill('SIGTERM');

  await writeOverlay(project, overlayPath);
  await runCommand('ffmpeg', [
    '-y',
    '-framerate', String(fps),
    '-i', join(framesDir, '%04d.jpg'),
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'medium',
    '-crf', '18',
    '-movflags', '+faststart',
    rawVideoPath,
  ]);
  await runCommand('ffmpeg', [
    '-y',
    '-i', rawVideoPath,
    '-i', overlayPath,
    '-filter_complex', '[0:v][1:v]overlay=0:H-h:format=auto',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'medium',
    '-crf', '18',
    '-movflags', '+faststart',
    '-an',
    videoPath,
  ]);

  return { project, videoPath, rawVideoPath, framesDir, consoleErrors };
}

async function captionExistingProject(project) {
  const rawVideoPath = join(outDir, project.id, `${project.id}-raw.mp4`);
  const overlayPath = join(outDir, project.id, `${project.id}-overlay.png`);
  const videoPath = join(outDir, `${project.id}-x-demo.mp4`);
  await writeOverlay(project, overlayPath);
  await runCommand('ffmpeg', [
    '-y',
    '-i', rawVideoPath,
    '-i', overlayPath,
    '-filter_complex', '[0:v][1:v]overlay=0:H-h:format=auto',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'medium',
    '-crf', '18',
    '-movflags', '+faststart',
    '-an',
    videoPath,
  ]);
  return { project, videoPath, rawVideoPath, framesDir: join(outDir, project.id, 'frames'), consoleErrors: [] };
}

async function writeOverlay(project, overlayPath) {
  await mkdir(dirname(overlayPath), { recursive: true });
  const python = String.raw`
import sys
from PIL import Image, ImageDraw, ImageFont

overlay_path, name, caption, subcaption = sys.argv[1:5]
width, height = 1280, 180
img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)
draw.rectangle((0, 0, width, height), fill=(0, 0, 0, 174))

font_paths = [
    "/System/Library/Fonts/Helvetica.ttc",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/SFNS.ttf",
]

def load_font(size):
    for path in font_paths:
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            pass
    return ImageFont.load_default()

title_font = load_font(25)
body_font = load_font(20)
meta_font = load_font(17)

def text_width(text, font):
    box = draw.textbbox((0, 0), text, font=font)
    return box[2] - box[0]

def wrap(text, font, max_width, max_lines):
    words = text.split()
    lines = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if line and text_width(candidate, font) > max_width:
            lines.append(line)
            line = word
            if len(lines) == max_lines - 1:
                break
        else:
            line = candidate
    remaining = words[sum(len(item.split()) for item in lines) + len(line.split()):]
    if remaining and line:
        while text_width(line + "...", font) > max_width and " " in line:
            line = line.rsplit(" ", 1)[0]
        line += "..."
    if line:
        lines.append(line)
    return lines[:max_lines]

y = 26
for line in wrap(caption, title_font, 1110, 2):
    draw.text((44, y), line, font=title_font, fill=(255, 255, 255, 255))
    y += 31
y += 5
for line in wrap(subcaption, body_font, 1120, 2):
    draw.text((44, y), line, font=body_font, fill=(221, 231, 240, 255))
    y += 25

box = draw.textbbox((0, 0), name, font=meta_font)
draw.text((width - 44 - (box[2] - box[0]), height - 31), name, font=meta_font, fill=(174, 187, 205, 255))
img.save(overlay_path)
`;
  await runCommand('python3', ['-c', python, overlayPath, project.name, project.caption, project.subcaption]);
}

async function writeIndex(results) {
  const cards = results.map(({ project, videoPath, consoleErrors }) => {
    const file = videoPath.split('/').pop();
    const warnings = consoleErrors.length
      ? `<p class="warn">Console/action notes: ${escapeHtml(consoleErrors.slice(0, 3).join(' | '))}</p>`
      : '<p class="ok">Browser capture completed without collected console errors.</p>';
    return `
      <article class="card">
        <h2>${escapeHtml(project.name)}</h2>
        <video controls preload="metadata" src="./${escapeHtml(file)}"></video>
        <p>${escapeHtml(project.caption)} ${escapeHtml(project.subcaption)}</p>
        ${warnings}
        <pre>${escapeHtml(project.post)}</pre>
      </article>`;
  }).join('\n');

  const thread = projects.map((project) => project.post).join('\n\n');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>GPT-5.6 X Demo Clips</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #080b10; color: #f4f7fb; }
    body { margin: 0; padding: 32px; }
    main { max-width: 1180px; margin: 0 auto; }
    h1 { margin: 0 0 10px; font-size: 34px; letter-spacing: 0; }
    .lede { color: #b9c5d4; max-width: 820px; line-height: 1.5; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .card { border: 1px solid #263241; background: #101722; border-radius: 8px; padding: 16px; }
    h2 { font-size: 18px; margin: 0 0 12px; letter-spacing: 0; }
    video { width: 100%; aspect-ratio: 16 / 9; display: block; background: #000; border-radius: 6px; }
    p { color: #ced8e6; line-height: 1.45; }
    .ok { color: #77e0a5; }
    .warn { color: #ffca75; }
    pre { white-space: pre-wrap; background: #080c13; border: 1px solid #202b38; padding: 12px; border-radius: 6px; color: #e8edf5; font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .thread { margin-top: 24px; }
    @media (max-width: 840px) {
      body { padding: 18px; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <main>
    <h1>GPT-5.6 X Demo Clips</h1>
    <p class="lede">${results.length} posting-ready demos selected from the workspace. Each clip was captured from the built app in Chrome and encoded as an X-friendly MP4 with captions burned in.</p>
    <section class="grid">${cards}</section>
    <section class="thread">
      <h2>Thread Draft</h2>
      <pre>${escapeHtml(thread)}</pre>
    </section>
  </main>
</body>
</html>`;
  await writeFile(join(outDir, 'index.html'), html);
  await writeFile(join(outDir, 'x-thread-copy.txt'), `${thread}\n`);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function verifyVideos(results) {
  for (const result of results) {
    const info = await new Promise((resolveProbe, rejectProbe) => {
      const child = spawn('ffprobe', [
        '-v', 'error',
        '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,duration,codec_name',
        '-show_entries', 'format=duration,size',
        '-of', 'json',
        result.videoPath,
      ], { cwd: root });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
      child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
      child.on('exit', (code) => {
        if (code === 0) resolveProbe(JSON.parse(stdout));
        else rejectProbe(new Error(stderr));
      });
    });
    result.probe = info;
  }
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const onlyId = onlyArg?.split('=')[1];
  const selectedProjects = onlyId ? projects.filter((project) => project.id === onlyId) : projects;
  if (onlyId && selectedProjects.length === 0) throw new Error(`Unknown project id: ${onlyId}`);
  const results = [];
  if (process.argv.includes('--caption-only')) {
    for (const project of projects) {
      console.log(`Re-captioning ${project.name}`);
      results.push(await captionExistingProject(project));
    }
  } else {
    const { chrome, chromePort } = await startChrome();
    const captured = new Map();
    try {
      for (const project of selectedProjects) {
        console.log(`Capturing ${project.name}`);
        captured.set(project.id, await captureProject(project, chromePort));
      }
    } finally {
      chrome.kill('SIGTERM');
    }
    for (const project of projects) {
      if (captured.has(project.id)) results.push(captured.get(project.id));
      else results.push(await captionExistingProject(project));
    }
  }
  await verifyVideos(results);
  await writeIndex(results);
  const manifest = results.map((result) => ({
    id: result.project.id,
    name: result.project.name,
    video: result.videoPath,
    bytes: result.probe?.format?.size,
    duration: result.probe?.format?.duration,
    stream: result.probe?.streams?.[0],
    consoleErrors: result.consoleErrors,
  }));
  await writeFile(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote ${join(outDir, 'index.html')}`);
  for (const item of manifest) {
    console.log(`${item.id}: ${item.video} (${Number(item.duration).toFixed(2)}s, ${item.stream?.width}x${item.stream?.height})`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
