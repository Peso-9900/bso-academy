import { toPng } from 'html-to-image';
import { esc } from './ui.js';

const W = 1123, H = 794; // A4 landscape @ 96dpi

export function certHTML(c) {
  const d = new Date(c.issued_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  return `<div class="cert" id="certnode" style="width:${W}px;height:${H}px">
  <i class="cert__dots"></i>
  <div class="cert__band"><span class="wm"><b>CODE</b><i>BOY</i></span><em>CERTIFICATE</em></div>
  <div class="cert__body">
    <p class="cert__k">${esc(c.title || 'شهادة إتمام')}</p>
    <p class="cert__s">تشهد أكاديمية كود بوي بأن</p>
    <h1 class="cert__n"><span>${esc(c.name)}</span></h1>
    <p class="cert__s">${c.course ? `قد أتمّ بنجاح <b>${esc(c.course)}</b>` : 'قد أتمّ بنجاح الكورس'}</p>
    ${c.note ? `<p class="cert__note">${esc(c.note)}</p>` : ''}
  </div>
  <div class="cert__foot">
    <div><small>التاريخ</small><b>${d}</b></div>
    <div class="cert__seal">★</div>
    <div><small>المدرّس</small><b>Peso</b><u></u></div>
  </div>
  <div class="cert__serial">${esc(c.serial)} · CODE BOY ♥ BY PESO</div>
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
