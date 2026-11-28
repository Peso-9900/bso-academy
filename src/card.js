import QRCode from 'qrcode';
import { toPng } from 'html-to-image';

export const GRADE_LABEL = { A: 'أولى بكالوريا', B: 'تانية بكالوريا' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const SIZES = { land: [856, 540], port: [540, 860] };

export function qrPayload(b) {
  const d = new Date(b.created_at).toISOString().slice(0, 10);
  return ['BSO CODE ACADEMY', 'Code: ' + b.code, 'Name: ' + (b.full_name || b.name), 'Year: ' + GRADE_LABEL[b.grade], 'Phone: ' + b.phone, 'Guardian: ' + b.guardian_phone, 'Booked: ' + d].join('\n');
}

const HEART = '<svg class="hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8 3.4 4.5 7 4.5c2 0 3.6 1 5 3 1.4-2 3-3 5-3 3.6 0 6 3.5 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>';
const MODE_AR = { center: 'في السنتر', online: 'أونلاين' };
const MODE_EN = { center: 'CENTER', online: 'ONLINE' };

export function cardHTML(b, orient, brandHTML) {
  const d = new Date(b.created_at);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const num = String(b.seq ?? b.code.slice(1)).padStart(3, '0');
  const mode = MODE_AR[b.mode] ? b.mode : '';
  return `
  <div class="idcard orient-${orient} grade-${b.grade}" id="idcard">
    <div class="ic-deco"><i class="d1"></i><i class="d2"></i><i class="d3"></i></div>
    <header class="ic-top">
      <div class="ic-brand">${brandHTML}</div>
      <div class="ic-badge">STUDENT PASS</div>
    </header>
    <div class="ic-main">
      <div class="ic-qr"><div class="ic-qrbox" id="icqr"></div><small>SCAN ME ${HEART}</small></div>
      <div class="ic-code">
        <div><span>GROUP CODE</span><b>${esc(b.code)}</b></div>
        ${mode ? `<em class="ic-chip">${MODE_EN[mode]}</em>` : ''}
      </div>
      <div class="ic-info">
        <div class="ic-row"><span>NAME</span><b class="ar">${esc(b.full_name || b.name)}</b></div>
        <div class="ic-row"><span>YEAR</span><b class="ar">${GRADE_LABEL[b.grade]}</b></div>
        ${mode ? `<div class="ic-row"><span>LEARNING</span><b class="ar">${MODE_AR[mode]}</b></div>` : ''}
        <div class="ic-row"><span>PHONE</span><b class="mono">${esc(b.phone)}</b></div>
        <div class="ic-row"><span>BOOKED</span><b class="mono">${date}</b></div>
      </div>
    </div>
    <footer class="ic-foot">
      <span class="ic-made">CODE BOY ${HEART} BY PESO</span>
      <span class="ic-serial mono">ID-${esc(b.code)}-${num}</span>
    </footer>
  </div>`;
}

async function fillCodes(root, b) {
  const box = root.querySelector('#icqr');
  const s = await QRCode.toString(qrPayload(b), { type: 'svg', margin: 0, errorCorrectionLevel: 'H', color: { dark: '#0b0b12', light: '#ffffff' } });
  box.innerHTML = s + `<div class="ic-logo"><b>CODE</b>${HEART}<b class="y">BOY</b></div>`;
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
