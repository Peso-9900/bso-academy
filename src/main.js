import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';
import '@fontsource/cairo/latin-400.css';
import '@fontsource/cairo/latin-700.css';
import '@fontsource/cairo/latin-900.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/space-grotesk/latin-700.css';
import './style.css';
import './cards.css';
import { renderAdmin } from './admin.js';
import { renderStudent } from './student.js';
import { renderCourses } from './courses.js';
import { sb } from './supabase.js';
import { bannerHTML } from './ui.js';
import './academy.css';
import { renderBooking, PREVIEW } from './core.js';
import { initI18n } from './i18n.js';
import { registerSW, installCard } from './pwa.js';

const app = document.getElementById('app');
const THEME = import.meta.env.VITE_THEME || 'brutal';
let theme = null; let view = '';

async function route() {
  const h = location.hash;
  const v = h.startsWith('#/admin') && !PREVIEW ? 'admin' : h.startsWith('#/student') && !PREVIEW ? 'student' : h.startsWith('#/courses') && !PREVIEW ? 'courses' : 'landing';
  if (v === view) return;
  view = v; window.scrollTo(0, 0);
  document.documentElement.dataset.theme = THEME;
  if (!theme) theme = (await import(`./themes/${THEME}.js`)).default;
  document.body.classList.toggle('ac-mode', v !== 'landing');
  if (v === 'admin') return renderAdmin(app, theme.brand);
  if (v === 'student') { await renderStudent(app); return initI18n(); }
  if (v === 'courses') { await renderCourses(app); return initI18n(); }
  app.innerHTML = theme.landing();
  renderBooking(document.getElementById('bookwrap'), theme);
  theme.init && theme.init();
  document.querySelector('.bhero')?.insertAdjacentHTML('afterend', `<div class="acwrap" style="padding-bottom:0">${installCard()}</div>`);
  initI18n();
  if (!PREVIEW) sb.rpc('public_info').then(({ data }) => { const h = bannerHTML(data && data.banner); if (h && v === view) document.querySelector('.bnav')?.insertAdjacentHTML('afterend', h); });
  if (PREVIEW) document.body.insertAdjacentHTML('beforeend', `<div class="pvtag mono" dir="ltr">DESIGN PREVIEW · ${THEME.toUpperCase()} · demo only</div>`);
}
registerSW(); initI18n();
addEventListener('hashchange', route);
route();
