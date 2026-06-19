import './styles.css';
import { App } from './core/App.js';

const container = document.querySelector('#app');

try {
  const app = new App(container);
  window.__LATENT_ENGINE__ = app;
} catch (error) {
  console.error(error);
  container.innerHTML = `
    <main class="fallback">
      <section class="fallback-card">
        <h1>Latent Engine unavailable</h1>
        <p>${escapeHtml(error?.message || 'This browser could not initialize the WebGL renderer. Enable hardware acceleration or try a current desktop browser.')}</p>
      </section>
    </main>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
