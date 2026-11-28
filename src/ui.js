export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const GL = { A: 'أولى ثانوي', B: 'تانية ثانوي' };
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

export const WM = '<span class="wm"><b>CODE</b><i>BOY</i></span>';
