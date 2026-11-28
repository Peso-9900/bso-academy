import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';
import '@fontsource/cairo/latin-400.css';
import '@fontsource/cairo/latin-700.css';
import '@fontsource/cairo/latin-900.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './style.css';
import './cards.css';
import { renderAdmin } from './admin.js';
import { renderBooking, PREVIEW } from './core.js';

const app = document.getElementById('app');
const THEME = import.meta.env.VITE_THEME || 'classic';
let theme = null; let view = '';

async function route() {
  const v = location.hash.startsWith('#/admin') && !PREVIEW ? 'admin' : 'landing';
  if (v === view) return;
  view = v; window.scrollTo(0, 0);
  if (v === 'admin') { document.documentElement.dataset.theme = 'admin'; renderAdmin(app); return; }
  document.body.classList.remove('admin-mode');
  document.documentElement.dataset.theme = THEME;
  if (!theme) theme = (await import(`./themes/${THEME}.js`)).default;
  app.innerHTML = theme.landing();
  renderBooking(document.getElementById('bookwrap'), theme);
  theme.init && theme.init();
  if (PREVIEW) document.body.insertAdjacentHTML('beforeend', `<div class="pvtag mono" dir="ltr">DESIGN PREVIEW · ${THEME.toUpperCase()} · demo only</div>`);
}
addEventListener('hashchange', route);
route();
