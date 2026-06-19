import './styles.css';
import { App } from './core/App.js';

const root = document.querySelector('#app');

try {
  const app = new App(root);
  window.fabApp = app;
} catch (error) {
  console.error(error);
  root.innerHTML = `
    <main class="fatal-error">
      <div class="fatal-error__card">
        <div class="eyebrow">INITIALIZATION FAULT</div>
        <h1>Unable to start the fab simulation</h1>
        <p>${String(error?.message || error)}</p>
        <p>Confirm that WebGL 2 is enabled and reload the page.</p>
      </div>
    </main>`;
}
