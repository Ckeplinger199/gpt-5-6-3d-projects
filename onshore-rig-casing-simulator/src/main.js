import './styles.css';
import { App } from './core/App.js';

const root = document.querySelector('#app');

function showFallback(error) {
  console.error(error);
  root.innerHTML = `
    <main class="webgl-fallback">
      <div>
        <p class="eyebrow">SIMULATION OFFLINE</p>
        <h1>WebGL could not be initialized.</h1>
        <p>Use a current hardware-accelerated browser and confirm that WebGL is enabled.</p>
        <pre>${String(error?.message || error)}</pre>
      </div>
    </main>
  `;
}

try {
  const app = new App(root);
  app.init();
  window.__RIG_SIMULATOR__ = app;
} catch (error) {
  showFallback(error);
}
