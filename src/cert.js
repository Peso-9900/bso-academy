import { logoSVG } from './logo.js';
import { toPng } from 'html-to-image';
import { esc } from './ui.js';

const W = 1123, H = 794; // A4 landscape @ 96dpi

const star = (cx, cy, ro, ri, n) => Array.from({ length: n * 2 }, (_, k) => { const a = (Math.PI * k) / n - Math.PI / 2, r = k % 2 ? ri : ro; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const RING_T = 'CODE BOY ACADEMY ★ CERTIFIED ★ BY PESO ★ ';
const RING = [...RING_T].map((ch, k) => `<text x="110" y="43" text-anchor="middle" transform="rotate(${((k * 360) / [...RING_T].length).toFixed(2)} 110 110)" font-family="Space Mono, monospace" font-weight="700" font-size="13" fill="#111">${ch}</text>`).join('');
const SEAL = `<svg viewBox="0 0 220 260" width="190" height="225" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="gg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3a3"/><stop offset=".55" stop-color="#ffd60a"/><stop offset="1" stop-color="#f59e0b"/></radialGradient><path id="cp" d="M110,110 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0"/></defs>
<polygon points="70,170 40,250 70,236 92,256 108,176" fill="#ff3d8b" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
<polygon points="150,170 180,250 150,236 128,256 112,176" fill="#7c5cff" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
<polygon points="${star(110, 110, 104, 94, 24)}" fill="#111" transform="translate(4 4)"/>
<polygon points="${star(110, 110, 104, 94, 24)}" fill="url(#gg)" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
<circle cx="110" cy="110" r="80" fill="none" stroke="#111" stroke-width="3"/>
<circle cx="110" cy="110" r="52" fill="#fffaf0" stroke="#111" stroke-width="4"/>
${RING}
<polygon points="${star(110, 98, 24, 10, 5)}" fill="#ff3d8b" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/>
<text x="110" y="136" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="17" fill="#111">CB</text>
</svg>`;
const SIGN = `<svg viewBox="0 0 220 70" width="200" height="64" xmlns="http://www.w3.org/2000/svg"><path d="M8 50 C 22 8, 40 8, 38 34 C 36 56, 52 14, 64 28 C 72 38, 60 52, 76 40 C 92 26, 96 22, 100 36 C 104 50, 118 24, 130 30 C 142 36, 126 50, 148 38 C 170 26, 180 28, 212 22" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M20 60 H200" stroke="#ff3d8b" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>`;
const CORNER = (r) => `<svg class="cx__cn ${r}" viewBox="0 0 90 90" width="90" height="90"><path d="M6 84 V22 Q6 6 22 6 H84" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M20 84 V34 Q20 20 34 20 H84" fill="none" stroke="#ff3d8b" stroke-width="3" stroke-linecap="round"/><circle cx="6" cy="84" r="6" fill="#ffd60a" stroke="#111" stroke-width="3"/><circle cx="84" cy="6" r="6" fill="#ffd60a" stroke="#111" stroke-width="3"/></svg>`;
const BG = `<svg class="cx__bg" viewBox="0 0 1123 794" width="1123" height="794"><defs><pattern id="pt" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 17 H34" stroke="#11111110" stroke-width="2"/><path d="M17 0 V34" stroke="#11111110" stroke-width="2"/></pattern></defs><rect width="1123" height="794" fill="url(#pt)"/><circle cx="1010" cy="130" r="170" fill="#ffd60a" opacity=".22"/><circle cx="110" cy="690" r="190" fill="#ff3d8b" opacity=".13"/><circle cx="1040" cy="700" r="110" fill="#7c5cff" opacity=".12"/><text x="561" y="470" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="190" fill="#11111108" letter-spacing="20">CODE BOY</text></svg>`;

export function certHTML(c) {
  const d = new Date(c.issued_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  return `<div class="cx" id="certnode" style="width:${W}px;height:${H}px">
  ${BG}<i class="cx__f1"></i><i class="cx__f2"></i>${CORNER('tl')}${CORNER('tr')}${CORNER('bl')}${CORNER('br')}
  <div class="cx__in">
    <div class="cx__top"><span class="cbl cbl--cert">${logoSVG(46)}</span><em>CERTIFICATE OF ACHIEVEMENT</em></div>
    <h2 class="cx__k">${esc(c.title || 'شهادة إتمام')}</h2>
    <div class="cx__rule"><i></i><b>★</b><i></i></div>
    <p class="cx__s">تشهد أكاديمية كود بوي بأن الطالب / الطالبة</p>
    <h1 class="cx__n"><span>${esc(c.name)}</span></h1>
    <p class="cx__s">${c.course ? `قد أتمّ بنجاح وتميّز <b>${esc(c.course)}</b>` : 'قد أتمّ بنجاح وتميّز الكورس'}</p>
    ${c.note ? `<p class="cx__note">«${esc(c.note)}»</p>` : '<p class="cx__note">نتمنى لك مستقبلًا برمجيًا مليئًا بالإنجازات.</p>'}
    <div class="cx__foot">
      <div class="cx__col"><small>تاريخ الإصدار</small><b>${d}</b><u></u></div>
      <div class="cx__seal">${SEAL}</div>
      <div class="cx__col"><small>المدرّس</small>${SIGN}<b>Peso</b></div>
    </div>
  </div>
  <div class="cx__serial"><span>${esc(c.serial)}</span><span>CODE BOY ♥ BY PESO</span></div>
</div>`;
}

async function render(c) {
  const host = document.createElement('div');
  host.className = 'certhost';
  host.innerHTML = certHTML(c);
  document.body.appendChild(host);
  try {
    await document.fonts.ready;
    const node = host.firstElementChild;
    return await toPng(node, { pixelRatio: 2, cacheBust: true, width: W, height: H, style: { transform: 'none', margin: '0' } });
  } finally { host.remove(); }
}

export async function downloadCertPdf(c) {
  const png = await render(c);
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = pdf.internal.pageSize.getWidth(), h = pdf.internal.pageSize.getHeight();
  pdf.addImage(png, 'PNG', 0, 0, w, h);
  pdf.save(`CODEBOY-certificate-${c.serial}.pdf`);
}

export async function downloadCertPng(c) {
  const png = await render(c);
  const a = document.createElement('a'); a.href = png; a.download = `CODEBOY-certificate-${c.serial}.png`; a.click();
}
