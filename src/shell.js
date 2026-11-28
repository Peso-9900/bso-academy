export const IC = { home: '🏠', path: '🧭', code: '💻', notes: '📄', videos: '🎬', tasks: '📌', quiz: '📝', grades: '📊', lib: '📚', show: '🚀', forum: '💬', chat: '🗨️', board: '🏆', att: '🗓️', cert: '🎓', pay: '💳', over: '📈', stu: '👥', mat: '📚', task: '📌', kb: '🧠', cls: '🎥', rep: '🧾', ex: '🧪', ann: '📣', scan: '📷', site: '⚙️', proj: '🚀' };
export const strip = (l) => l.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '');
export const tabBtn = (k, l, on, extra = '') => `<button data-t="${k}" class="${on ? 'on' : ''}"><span class="ti">${IC[k] || '•'}</span><span class="tl">${strip(l)}${extra}</span></button>`;
let obs = null;
export function unmountShell() { obs && obs.disconnect(); obs = null; document.getElementById('bbar')?.remove(); document.getElementById('sheetbg')?.remove(); document.body.classList.remove('menu-open'); }
export function mountShell(tabsEl, primary, labels) {
  unmountShell();
  const bar = document.createElement('nav'); bar.id = 'bbar';
  bar.innerHTML = primary.map((k) => `<button data-t="${k}"><span class="ti">${IC[k]}</span><span class="tl">${labels[k]}</span></button>`).join('') + '<button data-more="1"><span class="ti">☰</span><span class="tl">المزيد</span></button>';
  const bg = document.createElement('div'); bg.id = 'sheetbg';
  document.body.append(bg, bar);
  const sync = () => {
    const on = tabsEl.querySelector('button.on')?.dataset.t;
    bar.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === on));
    bar.querySelector('[data-more]').classList.toggle('on', !!on && !primary.includes(on));
  };
  bar.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more) { document.body.classList.toggle('menu-open'); return; }
    document.body.classList.remove('menu-open'); tabsEl.querySelector(`[data-t="${b.dataset.t}"]`)?.click(); scrollTo(0, 0);
  };
  bg.onclick = () => document.body.classList.remove('menu-open');
  tabsEl.addEventListener('click', (e) => { if (e.target.closest('button')) { document.body.classList.remove('menu-open'); scrollTo(0, 0); } });
  obs = new MutationObserver(sync); obs.observe(tabsEl, { attributes: true, subtree: true, attributeFilter: ['class'], childList: true });
  sync();
}
