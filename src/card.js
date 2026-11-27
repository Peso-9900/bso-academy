import JsBarcode from 'jsbarcode';
import { toPng } from 'html-to-image';

export const GRADE_LABEL = { A: 'أولى ثانوي', B: 'تانية ثانوي' };
export const GRADE_EN = { A: 'SECONDARY · YEAR 1', B: 'SECONDARY · YEAR 2' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function cardHTML(b) {
  const d = new Date(b.created_at);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const num = String(b.seq ?? b.code.slice(1)).padStart(3, '0');
  return `
  <div class="idcard theme-${b.grade}" id="idcard">
    <div class="idcard__grid"></div>
    <div class="idcard__glow"></div>
    <div class="idcard__rail"></div>
    <header class="idcard__top">
      <div class="idcard__brand"><span class="lt">&lt;</span>BSO<span class="lt">/&gt;</span><small>CODE ACADEMY</small></div>
      <div class="idcard__badge">STUDENT PASS</div>
    </header>
    <div class="idcard__mid">
      <div class="idcard__chip"><i></i><i></i><i></i><i></i></div>
      <div class="idcard__codebox">
        <div class="idcard__codelabel">GROUP CODE</div>
        <div class="idcard__code">${esc(b.code)}</div>
      </div>
      <div class="idcard__info">
        <div class="idcard__row"><span>NAME</span><b class="ar">${esc(b.full_name || b.name)}</b></div>
        <div class="idcard__row"><span>YEAR</span><b class="ar">${GRADE_LABEL[b.grade]}</b></div>
        <div class="idcard__row"><span>PHONE</span><b class="mono">${esc(b.phone)}</b></div>
        <div class="idcard__row"><span>BOOKED</span><b class="mono">${date}</b></div>
      </div>
    </div>
    <footer class="idcard__bottom">
      <svg class="idcard__barcode" id="idbarcode"></svg>
      <div class="idcard__serial mono">ID-${esc(b.code)}-${num}</div>
    </footer>
  </div>`;
}

export function mountCard(el, b) {
  el.innerHTML = cardHTML(b);
  const svg = el.querySelector('#idbarcode');
  JsBarcode(svg, b.code, { format: 'CODE128', lineColor: '#eafff6', background: 'transparent', width: 3, height: 62, margin: 0, displayValue: false });
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.style.width = '100%';
  return el.querySelector('#idcard');
}

export async function cardToPng(node, scale = 3) {
  await document.fonts.ready;
  const w = node.offsetWidth, h = node.offsetHeight;
  return toPng(node, { pixelRatio: scale, cacheBust: true, width: w, height: h, style: { transform: 'none', margin: '0' } });
}

export async function downloadCard(node, code) {
  const url = await cardToPng(node, 3);
  const a = document.createElement('a');
  a.href = url; a.download = `BSO-card-${code}.png`;
  document.body.appendChild(a); a.click(); a.remove();
}

export function fitCard(stage) {
  const inner = stage.querySelector('.cardscale');
  const fit = () => {
    const s = Math.min(1, stage.clientWidth / 856);
    inner.style.transform = `scale(${s})`;
    stage.style.height = 540 * s + 'px';
  };
  fit();
  new ResizeObserver(fit).observe(stage);
}

