import { t, lang, mode, setMode, setLang } from './i18n.js';
let deferred = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; document.dispatchEvent(new Event('cb-install-ready')); });
addEventListener('appinstalled', () => { deferred = null; document.querySelectorAll('[data-act=install],.installcard').forEach((x) => x.remove()); });
export function registerSW() { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {})); }

export const controls = () => `<span class="ctl" data-notr>
  <button class="ctl__b" data-act="lang" aria-label="language" title="العربية / English">${lang() === 'en' ? 'ع' : 'EN'}</button>
  <button class="ctl__b" data-act="mode" aria-label="theme" title="Dark / Light">${mode() === 'dark' ? '☀️' : '🌙'}</button></span>`;
export const installBtn = (cls = 'btn btn--sm') => (standalone() ? '' : `<button class="${cls} installbtn" data-act="install">📲 ${t('تحميل التطبيق', 'Install app')}</button>`);
export const installCard = () => (standalone() ? '' : `<div class="installcard pcard"><img src="icon-192.png" alt="" width="64" height="64" /><div><b>${t('حمّل تطبيق Code Boy', 'Get the Code Boy app')}</b><p>${t('شغّله من شاشة موبايلك زي أي تطبيق: أسرع ومن غير متصفح.', 'Open it from your home screen like any app: faster, no browser bar.')}</p></div><button class="btn btn--sm" data-act="install">📲 ${t('تحميل التطبيق', 'Install app')}</button></div>`);

function modal() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const m = document.createElement('div'); m.className = 'modal instmodal'; m.setAttribute('data-notr', '');
  const steps = ios
    ? [t('افتح الموقع في متصفح Safari', 'Open the site in Safari'), t('دوس على زر المشاركة (المربع والسهم)', 'Tap the Share button (square with arrow)'), t('اختار "إضافة إلى الشاشة الرئيسية"', 'Choose "Add to Home Screen"'), t('دوس "إضافة" وخلاص!', 'Tap "Add" and you are done!')]
    : [t('افتح قائمة المتصفح (النقط التلاتة فوق)', 'Open the browser menu (three dots)'), t('اختار "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"', 'Choose "Install app" or "Add to Home screen"'), t('أكّد وهتلاقي الأيقونة على شاشتك', 'Confirm and the icon appears on your screen')];
  m.innerHTML = `<div class="modal__box"><button class="modal__x" data-x>×</button><div class="pcard pad" style="text-align:center"><img src="icon-192.png" width="84" height="84" alt="" style="border-radius:20px;border:3px solid #111"><h3>${t('تحميل تطبيق Code Boy', 'Install Code Boy')}</h3><ol class="inst">${steps.map((s) => `<li>${s}</li>`).join('')}</ol><p class="dim">${t('بعد التثبيت بيفتح كتطبيق كامل الشاشة ومحرر بايثون بيشتغل حتى من غير نت.', 'Once installed it opens full screen and the Python editor even works offline.')}</p></div></div>`;
  m.onclick = (e) => { if (e.target === m || e.target.dataset.x !== undefined) m.remove(); };
  document.body.appendChild(m);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'lang') setLang(lang() === 'en' ? 'ar' : 'en');
  else if (b.dataset.act === 'mode') { setMode(mode() === 'dark' ? 'light' : 'dark'); document.querySelectorAll('[data-act=mode]').forEach((x) => { x.textContent = mode() === 'dark' ? '☀️' : '🌙'; }); }
  else if (b.dataset.act === 'install') { if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch { /* ignore */ } deferred = null; } else modal(); }
});
