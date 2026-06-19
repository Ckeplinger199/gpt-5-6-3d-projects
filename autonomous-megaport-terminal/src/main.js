import './styles.css';
import { App } from './core/App.js';

const mount = document.querySelector('#app');
const fallback = document.querySelector('#fallback');

try {
  const app = new App(mount);
  window.megaport = app;
} catch (error) {
  console.error('Megaport initialization failed:', error);
  fallback.hidden = false;
  fallback.querySelector('p').textContent =
    `The 3D terminal could not initialize: ${error?.message || 'unknown graphics error'}`;
}
