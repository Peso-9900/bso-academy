export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const GL = { A: 'أولى بكالوريا', B: 'تانية بكالوريا' };
export const MODE_L = { center: 'سنتر', online: 'أونلاين' };
export const fmtD = (d) => d ? new Date(d).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : '';
export const fmtDay = (d) => new Date(d).toLocaleDateString('ar-EG', { dateStyle: 'medium' });
export function ytEmbed(u) {
  const m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}
export const safeUrl = (u) => /^https?:\/\//i.test(u) ? u : '#';
export function toast(msg, bad) {
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2400); setTimeout(() => t.remove(), 3000);
}

import { logoSVG } from './logo.js';
export const WM = `<span class="cbl cbl--nav">${logoSVG(40)}</span>`;
export const fmtSize = (n) => !n ? '' : n >= 1048576 ? (n / 1048576).toFixed(n >= 104857600 ? 0 : 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
export async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
export const bannerHTML = (b) => (b && b.on && b.text) ? `<div class="sbanner"><span>📣</span><b>${esc(b.text)}</b>${b.link && /^https?:\/\//i.test(b.link) ? `<a href="${esc(b.link)}" target="_blank" rel="noopener">اعرف أكتر ←</a>` : ''}</div>` : '';
export async function downloadParts(m, onProgress) {
  const parts = m.parts; const bufs = [];
  for (let i = 0; i < parts.length; i++) { onProgress && onProgress(i, parts.length); const r = await fetch(parts[i].url); if (!r.ok) throw new Error('part ' + i); bufs.push(await r.blob()); }
  onProgress && onProgress(parts.length, parts.length);
  const blob = new Blob(bufs, { type: m.filename && /\.pdf$/i.test(m.filename) ? 'application/pdf' : 'application/octet-stream' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = m.filename || (m.title + '.pdf'); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
