import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';

export const GRADE_LABEL = { A: 'أولى ثانوي', B: 'تانية ثانوي' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const SIZES = { land: [856, 540], port: [540, 860] };

export function qrPayload(b) {
  const d = new Date(b.created_at).toISOString().slice(0, 10);
  return ['BSO CODE ACADEMY', 'Code: ' + b.code, 'Name: ' + (b.full_name || b.name), 'Year: ' + GRADE_LABEL[b.grade], 'Phone: ' + b.phone, 'Guardian: ' + b.guardian_phone, 'Booked: ' + d].join('\n');
}

export function cardHTML(b, orient, brandHTML) {
  const d = new Date(b.created_at);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const num = String(b.seq ?? b.code.slice(1)).padStart(3, '0');
  return `
  <div class="idcard orient-${orient} grade-${b.grade}" id="idcard">
    <div class="ic-deco"><i class="d1"></i><i class="d2"></i><i class="d3"></i></div>
    <header class="ic-top">
      <div class="ic-brand">${brandHTML}</div>
      <div class="ic-badge">STUDENT PASS</div>
    </header>
    <div class="ic-main">
      <div class="ic-qr"><div class="ic-qrbox" id="icqr"></div><small>SCAN · ALL INFO</small></div>
      <div class="ic-code"><span>GROUP CODE</span><b>${esc(b.code)}</b></div>
      <div class="ic-info">
        <div class="ic-row"><span>NAME</span><b class="ar">${esc(b.full_name || b.name)}</b></div>
        <div class="ic-row"><span>YEAR</span><b class="ar">${GRADE_LABEL[b.grade]}</b></div>
        <div class="ic-row"><span>PHONE</span><b class="mono">${esc(b.phone)}</b></div>
        <div class="ic-row"><span>BOOKED</span><b class="mono">${date}</b></div>
      </div>
    </div>
    <footer class="ic-foot">
      <svg class="ic-barcode" id="idbarcode"></svg>
      <div class="ic-serial mono">ID-${esc(b.code)}-${num}</div>
    </footer>
  </div>`;
}

async function fillCodes(root, b) {
  const svg = root.querySelector('#idbarcode');
  JsBarcode(svg, b.code, { format: 'CODE128', lineColor: '#111', background: 'transparent', width: 7, height: 62, margin: 0, displayValue: false });
  const box = root.querySelector('#icqr');
  const s = await QRCode.toString(qrPayload(b), { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0b0b12', light: '#ffffff' } });
  box.innerHTML = s;
}

/* Mounts a responsive card inside a .cardstage and keeps it fitted. Returns {node()} */
export function mountResponsiveCard(stage, b, brandHTML) {
  stage.innerHTML = '<div class="cardscale"></div>';
  const scaleEl = stage.firstElementChild;
  let orient = null; let node = null;
  const render = async () => {
    const o = stage.clientWidth < 620 ? 'port' : 'land';
    if (o !== orient) {
      orient = o;
      scaleEl.innerHTML = cardHTML(b, o, brandHTML);
      node = scaleEl.firstElementChild;
      await fillCodes(scaleEl, b);
    }
    const [w, h] = SIZES[orient];
    scaleEl.style.width = w + 'px'; scaleEl.style.height = h + 'px';
    const s = Math.min(1, stage.clientWidth / w);
    scaleEl.style.transform = `scale(${s})`;
    stage.style.height = h * s + 'px';
  };
  render();
  new ResizeObserver(render).observe(stage);
  return { node: () => node };
}

export async function cardToPng(node, scale = 2) {
  await document.fonts.ready;
  return toPng(node, { pixelRatio: scale, cacheBust: true, width: node.offsetWidth, height: node.offsetHeight, style: { transform: 'none', margin: '0' } });
}

export async function downloadCard(node, code) {
  const url = await cardToPng(node, 2);
  const a = document.createElement('a');
  a.href = url; a.download = `CODEBOY-card-${code}.png`;
  document.body.appendChild(a); a.click(); a.remove();
}
