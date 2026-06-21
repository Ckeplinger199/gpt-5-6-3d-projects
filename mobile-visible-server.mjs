import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 5230);

const projects = [
  ['orbital-shipyard-command', '3D Orbital Shipyard Simulator', 'Orbital construction yard with drones, cranes, modules, and live command telemetry.'],
  ['f2004-v10-engine-lab', '3D Ferrari F2004 Engine Simulator', 'F2004 V10 engine lab with moving internals and telemetry.'],
  ['ai-warehouse-swarm-command', '3D Warehouse Robot Simulator', 'AMR warehouse swarm, throughput panels, charging, routes, and order flow.'],
  ['downtown-houston-3d', '3D Houston City Explorer', 'Downtown Houston 3D city explorer.'],
  ['mega-tbm-command', 'Mega Tunnel Boring Machine', 'Underground TBM command surface with cutterhead, jacks, conveyors, and rescue state.'],
  ['codex-pinball', 'Codex Pinball', 'Playable pinball build served from the first package.'],
  ['neon-loft-life', 'Neon Loft Life', 'Enhanced 3D loft life sim with character studio, A* pathfinding, build/buy, and persistence.'],
  ['autonomous-car-factory-robot-cell', 'Autonomous Car Factory Robot Cell', 'Robot cell manufacturing simulator.'],
  ['onshore-rig-casing-simulator', 'Onshore Rig Casing Simulator', 'Rig and casing operations simulator.'],
  ['autonomous-megaport-terminal', 'Autonomous Megaport Terminal', 'Container port automation simulator.'],
  ['gpt-5.6-latent-engine', 'GPT-5.6 Latent Engine', 'Latent engine visualizer.'],
  ['aether-737-visualizer-fixed', 'Aether 737 Visualizer', 'Aircraft systems visualizer.'],
  ['autonomous-semiconductor-fab-cleanroom', 'Autonomous Semiconductor Fab Cleanroom', 'Semiconductor fab cleanroom simulator.'],
  ['pit-wall-endurance-command', 'Pit Wall Endurance Command', 'Race pit wall command simulator.'],
  ['luxury-skeleton-watch', 'Luxury Skeleton Watch', 'Mechanical watch visualizer.'],
].filter(([slug]) => existsSync(join(root, slug, 'dist', 'index.html')));

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

function launcher() {
  const cards = projects.map(([slug, title, desc], index) => `
    <button class="app-card" type="button" data-slug="${escapeHtml(slug)}" data-title="${escapeHtml(title)}" data-index="${index + 1}">
      <span>${String(index + 1).padStart(2, '0')}</span>
      <strong>${escapeHtml(title)}</strong>
      <small>${escapeHtml(desc)}</small>
    </button>
  `).join('');

  const appData = JSON.stringify(projects.map(([slug, title, desc]) => ({ slug, title, desc })));

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>3D Project Launch Deck</title>
  <style>
    :root { color-scheme: dark; --bg:#090b0f; --panel:#151922; --panel-2:#0f131b; --line:#2c3440; --text:#f4f7fb; --muted:#aab5c3; --accent:#65e3ca; --hot:#ffcf5a; }
    * { box-sizing: border-box; }
    body { margin:0; min-height:100vh; background:#090b0f; color:var(--text); font:14px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    header { position:sticky; top:0; z-index:4; display:flex; align-items:center; justify-content:space-between; gap:16px; padding:max(14px,env(safe-area-inset-top)) 16px 12px; border-bottom:1px solid var(--line); background:rgba(9,11,15,.94); backdrop-filter:blur(14px); }
    h1 { margin:0; font-size:19px; font-weight:720; letter-spacing:0; }
    p { margin:3px 0 0; color:var(--muted); }
    .open-link { color:var(--accent); text-decoration:none; border:1px solid var(--line); border-radius:7px; padding:8px 10px; background:#121822; white-space:nowrap; }
    main { min-height:calc(100vh - 65px); display:grid; grid-template-columns:minmax(280px,360px) minmax(0,1fr); }
    aside { border-right:1px solid var(--line); background:#0c1017; overflow:auto; }
    .toolbar { position:sticky; top:0; z-index:2; display:grid; gap:10px; padding:12px; border-bottom:1px solid var(--line); background:rgba(12,16,23,.96); }
    input { width:100%; min-height:38px; border:1px solid var(--line); border-radius:7px; background:#111722; color:var(--text); padding:0 11px; font:inherit; outline:none; }
    input:focus { border-color:var(--accent); box-shadow:0 0 0 3px rgba(101,227,202,.14); }
    .count { color:var(--muted); font-size:12px; }
    .app-list { display:grid; gap:8px; padding:10px; }
    .app-card { width:100%; display:grid; grid-template-columns:34px 1fr; gap:3px 9px; align-items:start; min-height:82px; padding:11px; border:1px solid var(--line); border-radius:8px; background:var(--panel); color:var(--text); text-align:left; cursor:pointer; font:inherit; }
    .app-card span { grid-row:1 / span 2; color:var(--accent); font-weight:760; font-size:12px; }
    .app-card strong { font-size:14px; line-height:1.18; }
    .app-card small { color:var(--muted); font-size:12px; line-height:1.3; }
    .app-card:hover, .app-card:focus-visible, .app-card.is-active { border-color:var(--accent); background:#15202a; outline:none; }
    .viewer { min-width:0; min-height:0; display:grid; grid-template-rows:auto 1fr; background:#050608; }
    .viewer-bar { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:44px; padding:9px 12px; border-bottom:1px solid var(--line); background:var(--panel-2); }
    .viewer-title { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:720; }
    .viewer-actions { display:flex; gap:8px; align-items:center; }
    .viewer-actions button, .viewer-actions a { min-height:31px; border:1px solid var(--line); border-radius:7px; background:#151c27; color:var(--text); padding:6px 9px; font:inherit; text-decoration:none; cursor:pointer; }
    .viewer-actions button:disabled, .viewer-actions a[aria-disabled="true"] { color:#667080; cursor:not-allowed; pointer-events:none; }
    .stage { position:relative; min-height:520px; }
    iframe { display:none; width:100%; height:100%; min-height:calc(100vh - 110px); border:0; background:#000; }
    iframe.is-loaded { display:block; }
    .empty { position:absolute; inset:0; display:grid; place-items:center; padding:28px; text-align:center; color:var(--muted); }
    .empty[hidden] { display:none; }
    .empty strong { display:block; margin-bottom:6px; color:var(--text); font-size:18px; }
    @media (max-width: 840px) {
      header { align-items:flex-start; flex-direction:column; }
      main { grid-template-columns:1fr; }
      aside { border-right:0; border-bottom:1px solid var(--line); max-height:42vh; }
      iframe { min-height:58vh; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>3D Project Launch Deck</h1>
      <p>${projects.length} builds hosted from /Users/cameron/Documents/3D Project. Pick one to load it.</p>
    </div>
    <a class="open-link" id="openCurrent" href="#" target="_blank" rel="noreferrer" aria-disabled="true">Open full page</a>
  </header>
  <main>
    <aside aria-label="3D app selector">
      <div class="toolbar">
        <input id="filter" type="search" placeholder="Filter apps" autocomplete="off">
        <span class="count" id="count">${projects.length} apps ready</span>
      </div>
      <div class="app-list" id="appList">${cards}</div>
    </aside>
    <section class="viewer" aria-label="Selected app preview">
      <div class="viewer-bar">
        <div class="viewer-title" id="viewerTitle">No app loaded</div>
        <div class="viewer-actions">
          <button id="unload" type="button" disabled>Unload</button>
        </div>
      </div>
      <div class="stage">
        <div class="empty" id="emptyState"><div><strong>Select an app</strong><span>The iframe is created only after you choose a project.</span></div></div>
        <iframe id="appFrame" title="Selected 3D app"></iframe>
      </div>
    </section>
  </main>
  <script>
    const apps = ${appData};
    const frame = document.getElementById('appFrame');
    const title = document.getElementById('viewerTitle');
    const empty = document.getElementById('emptyState');
    const openCurrent = document.getElementById('openCurrent');
    const unload = document.getElementById('unload');
    const filter = document.getElementById('filter');
    const count = document.getElementById('count');
    const cards = Array.from(document.querySelectorAll('.app-card'));

    function appUrl(slug) {
      return '/p/' + slug + '/';
    }

    function selectApp(slug) {
      const app = apps.find((candidate) => candidate.slug === slug);
      if (!app) return;
      cards.forEach((card) => card.classList.toggle('is-active', card.dataset.slug === slug));
      const url = appUrl(slug);
      title.textContent = app.title;
      frame.title = app.title;
      frame.src = url;
      frame.classList.add('is-loaded');
      empty.hidden = true;
      openCurrent.href = url;
      openCurrent.removeAttribute('aria-disabled');
      unload.disabled = false;
      history.replaceState(null, '', '#' + slug);
    }

    function unloadApp() {
      cards.forEach((card) => card.classList.remove('is-active'));
      frame.removeAttribute('src');
      frame.classList.remove('is-loaded');
      title.textContent = 'No app loaded';
      empty.hidden = false;
      openCurrent.href = '#';
      openCurrent.setAttribute('aria-disabled', 'true');
      unload.disabled = true;
      history.replaceState(null, '', location.pathname);
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => selectApp(card.dataset.slug));
    });
    unload.addEventListener('click', unloadApp);
    filter.addEventListener('input', () => {
      const query = filter.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const app = apps.find((candidate) => candidate.slug === card.dataset.slug);
        const match = !query || [app.slug, app.title, app.desc].join(' ').toLowerCase().includes(query);
        card.hidden = !match;
        if (match) visible += 1;
      });
      count.textContent = visible + ' of ' + apps.length + ' apps';
    });

    const initialSlug = location.hash.slice(1);
    if (initialSlug) selectApp(initialSlug);
  </script>
</body>
</html>`;
}

function isSafePath(base, target) {
  const normalized = normalize(target);
  return normalized === base || normalized.startsWith(`${base}/`);
}

async function sendIndex(res, slug, indexPath) {
  let html = await readFile(indexPath, 'utf8');
  html = html
    .replace(/(href|src)="\/favicon\.svg"/g, `$1="/p/${slug}/favicon.svg"`)
    .replace(/(href|src)='\/favicon\.svg'/g, `$1='/p/${slug}/favicon.svg'`)
    .replace(/(href|src)="\/assets\//g, `$1="/p/${slug}/assets/`)
    .replace(/(href|src)='\/assets\//g, `$1='/p/${slug}/assets/`)
    .replace(/url\((['"]?)\/assets\//g, `url($1/p/${slug}/assets/`);
  res.writeHead(200, { 'content-type': mime['.html'], 'cache-control': 'no-store' });
  res.end(html);
}

function sendFile(res, filePath) {
  if (!existsSync(filePath) || !statSync(filePath).isFile()) return false;
  res.writeHead(200, { 'content-type': mime[extname(filePath).toLowerCase()] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
  return true;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/favicon.ico') {
      if (sendFile(res, join(root, 'neon-loft-life', 'dist', 'favicon.svg'))) return;
      res.writeHead(204);
      res.end();
      return;
    }

    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'content-type': mime['.html'], 'cache-control': 'no-store' });
      res.end(launcher());
      return;
    }

    const match = url.pathname.match(/^\/p\/([^/]+)\/?(.*)$/);
    if (!match) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const slug = match[1];
    const project = projects.find(([candidate]) => candidate === slug);
    if (!project) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Unknown project');
      return;
    }

    const dist = resolve(root, slug, 'dist');
    const requested = decodeURIComponent(match[2] || '');
    const filePath = resolve(dist, requested || 'index.html');
    if (!isSafePath(dist, filePath)) {
      res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Bad path');
      return;
    }

    if (!requested || requested === 'index.html') {
      await sendIndex(res, slug, join(dist, 'index.html'));
      return;
    }

    if (sendFile(res, filePath)) return;
    await sendIndex(res, slug, join(dist, 'index.html'));
  } catch (error) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(error instanceof Error ? error.message : 'Server error');
  }
}).listen(port, '0.0.0.0', () => {
  console.log(`3D project launch deck listening on http://localhost:${port}`);
});
