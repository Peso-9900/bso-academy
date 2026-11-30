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
import { initIcons } from './icons.js';
import { initPortfolio, aboutHTML } from './portfolio.js';
import { initNet } from './net.js';
import { registerSW, installCard } from './pwa.js';

const app = document.getElementById('app');
const THEME = import.meta.env.VITE_THEME || 'brutal';
let theme = null; let view = '';

async function route() {
  const h = location.hash;
  const v = h.startsWith('#/admin') && !PREVIEW ? 'admin' : h.startsWith('#/student') && !PREVIEW ? 'student' : h.startsWith('#/courses') && !PREVIEW ? 'courses' : h.startsWith('#/showcase') && !PREVIEW ? 'showcase' : 'landing';
  if (v === view) return;
  view = v; window.scrollTo(0, 0); import('./shell.js').then((m) => m.unmountShell());
  document.documentElement.dataset.theme = THEME;
  if (!theme) theme = (await import(`./themes/${THEME}.js`)).default;
  document.body.classList.toggle('ac-mode', v !== 'landing');
  if (v === 'admin') return renderAdmin(app, theme.brand);
  if (v === 'student') { await renderStudent(app); return initI18n(); }
  if (v === 'showcase') { const m = await import('./community.js'); await m.renderShowcase(app); return; }
  if (v === 'courses') { await renderCourses(app); return initI18n(); }
  app.innerHTML = theme.landing();
  renderBooking(document.getElementById('bookwrap'), theme);
  theme.init && theme.init();
  document.querySelector('footer.footer')?.insertAdjacentHTML('beforebegin', `<div class="acwrap" style="padding-bottom:0">${aboutHTML()}</div>`);
  document.querySelector('#book')?.insertAdjacentHTML('afterend', `<div class="acwrap" style="padding-bottom:0">${installCard()}</div>`);
  initI18n();
  if (!PREVIEW) sb.rpc('public_info').then(({ data }) => { const h = bannerHTML(data && data.banner); if (h && v === view) document.querySelector('.bnav')?.insertAdjacentHTML('afterend', h); });
  if (!PREVIEW) sb.rpc('public_showcase').then(async ({ data }) => { if (!data || !data.length || v !== view) return; const { projCard } = await import('./community.js'); const g = document.getElementById('showpvgrid'); if (!g) return; g.innerHTML = data.slice(0, 3).map((p) => projCard(p)).join(''); document.getElementById('showpv').hidden = false; });
  if (!PREVIEW) sb.rpc('public_pay').then(async ({ data }) => { if (!data || v !== view) return; const { LOGO, MNAME } = await import('./pay.js'); const ms = ['etisalat', 'orange'].filter((m) => data[m]); if (!ms.length) return; document.querySelector('footer.footer')?.insertAdjacentHTML('beforebegin', `<section class="acwrap paysec"><h2><svg class="paysec__ic" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg> إزاي تدفع؟</h2><p>حوّل على رقم من الأرقام دي، وارفع صورة التحويل من حسابك في الموقع. هنراجعها ونفتح لك الكورس.</p><div class="pmgrid">${ms.map((m) => `<div class="pm">${LOGO[m]}<span class="pm__t"><b>${MNAME[m]}</b><span class="mono" dir="ltr">${data[m]}</span></span></div>`).join('')}</div><ol class="paysteps"><li>سجّل واحجز مكانك</li><li>حوّل المبلغ على أحد الرقمين</li><li>ارفع سكرين شوت التحويل</li><li>الكورس يتفتح لك بعد المراجعة</li></ol></section>`); });
  if (PREVIEW) document.body.insertAdjacentHTML('beforeend', `<div class="pvtag mono" dir="ltr">DESIGN PREVIEW · ${THEME.toUpperCase()} · demo only</div>`);
}
registerSW(); initI18n(); initIcons(); initPortfolio(); initNet();
addEventListener('hashchange', route);
route();
