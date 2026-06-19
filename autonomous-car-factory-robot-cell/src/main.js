import './styles.css';
import { App } from './core/App.js';

function supportsWebGL2() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

const root = document.querySelector('#app');
const boot = document.querySelector('#boot-screen');
const fallback = document.querySelector('#webgl-fallback');

if (!supportsWebGL2()) {
  boot?.remove();
  fallback.hidden = false;
} else {
  try {
    const app = new App(root);
    window.robotCellApp = app;
    app.start();
    requestAnimationFrame(() => boot?.classList.add('is-ready'));
    window.setTimeout(() => boot?.remove(), 850);
  } catch (error) {
    console.error('Robot cell initialization failed:', error);
    boot?.remove();
    fallback.hidden = false;
    fallback.querySelector('p').textContent = `The renderer could not initialize: ${error.message}`;
  }
}
