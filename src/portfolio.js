export const PURL = 'https://peso-is-here.vercel.app/';
const ic = (d) => `<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>'),
  out: ic('<path d="M7 17L17 7M8 7h9v9"/>'),
  scan: ic('<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>'),
  code: ic('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'),
};
export const aboutHTML = () => `<section class="pfs" id="about-peso" data-noic>
  <div class="pfs__txt">
    <span class="pfs__tag">${I.user} <span>المدرّس</span></span>
    <h2>تعرّف على <span class="hl">Mr. Peso</span></h2>
    <p>ده البورتفوليو الشخصي للمدرّس بيسو: مشاريعه وشغله وطريقته في البرمجة. اطّلع عليه أو امسح الكود بموبايلك.</p>
    <a class="pfs__btn" href="${PURL}" target="_blank" rel="noopener">افتح البورتفوليو ${I.out}</a>
    <div class="pfs__url mono" dir="ltr">peso-is-here.vercel.app</div>
  </div>
  <a class="pfs__qr" href="${PURL}" target="_blank" rel="noopener" aria-label="QR code to Peso's portfolio"><div class="pq" role="img" aria-label="QR"></div><span>${I.scan} امسح الكود</span></a>
</section>`;
export const devHTML = () => `<a class="devby mono" dir="ltr" href="${PURL}" target="_blank" rel="noopener" data-noic>${I.code}<span class="dim2">//</span> Developed by <b>PESO</b><span class="cur">_</span></a>`;
export function initPortfolio() {
  let d = document.getElementById('devby');
  if (!d) { d = document.createElement('div'); d.id = 'devby'; d.innerHTML = devHTML(); document.body.appendChild(d); }
  let svg = null;
  const paint = async () => {
    const els = [...document.querySelectorAll('.pq:not([data-done])')]; if (!els.length) return;
    if (!svg) { const Q = (await import('qrcode')).default; svg = await Q.toString(PURL, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#ffffff' } }); }
    els.forEach((e) => { e.dataset.done = '1'; e.innerHTML = svg; });
  };
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
  paint();
}
