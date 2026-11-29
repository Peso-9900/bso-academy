// In-site dialogs (replace native confirm/prompt). Promise based.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DANGER = /حذف|تمسح|مسح|Delete|Reset|reset/;
function open(kind, msg, o = {}) {
  return new Promise((resolve) => {
    const danger = o.danger ?? DANGER.test(msg + ' ' + (o.title || ''));
    const ic = o.icon || (kind === 'prompt' ? '✏️' : danger ? '🗑️' : '❓');
    const title = o.title || (kind === 'prompt' ? 'اكتب هنا' : danger ? 'متأكد؟' : 'تأكيد');
    const ok = o.ok || (danger ? 'أيوه، امسح' : 'تمام');
    const no = o.cancel || 'إلغاء';
    const w = document.createElement('div'); w.className = 'dlgbg'; w.setAttribute('data-notr', '');
    w.innerHTML = `<div class="dlg ${danger ? 'danger' : ''}" role="dialog" aria-modal="true"><div class="dlg__ic" aria-hidden="true">${ic}</div><h3 class="dlg__t">${esc(title)}</h3><p class="dlg__m">${esc(msg)}</p>${kind === 'prompt' ? `<textarea class="dlg__in" rows="${o.rows || 2}" maxlength="300" placeholder="${esc(o.placeholder || '')}">${esc(o.value || '')}</textarea>` : ''}<div class="dlg__b"><button type="button" class="btn dlg__ok ${danger ? 'red' : ''}" data-ok>${esc(ok)}</button><button type="button" class="btn dlg__no" data-no>${esc(no)}</button></div></div>`;
    const prev = document.activeElement;
    const done = (v) => { document.removeEventListener('keydown', key, true); w.classList.add('out'); setTimeout(() => w.remove(), 160); document.body.classList.remove('dlg-open'); try { prev && prev.focus && prev.focus({ preventScroll: true }); } catch { /* ignore */ } resolve(v); };
    const inp = w.querySelector('.dlg__in');
    const good = () => done(kind === 'prompt' ? inp.value : true);
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(kind === 'prompt' ? null : false); } else if (e.key === 'Enter' && !(e.target && e.target.tagName === 'TEXTAREA' && e.shiftKey)) { e.preventDefault(); e.stopPropagation(); good(); } };
    w.addEventListener('click', (e) => { if (e.target === w || e.target.closest('[data-no]')) done(kind === 'prompt' ? null : false); else if (e.target.closest('[data-ok]')) good(); });
    document.addEventListener('keydown', key, true);
    document.body.classList.add('dlg-open'); document.body.appendChild(w);
    setTimeout(() => { (inp || w.querySelector(danger ? '[data-no]' : '[data-ok]')).focus({ preventScroll: true }); if (inp) inp.select(); }, 30);
  });
}
export const askConfirm = (msg, o) => open('confirm', msg, o);
export const askPrompt = (msg, value, o = {}) => open('prompt', msg, { ...o, value });
