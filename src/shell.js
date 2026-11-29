const _s = (d) => `<svg class="ico" viewBox="0 0 24 24" width="1.2em" height="1.2em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = Object.fromEntries(Object.entries({"home": "<path d=\"M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10\"/>", "path": "<circle cx=\"6\" cy=\"18\" r=\"2\"/><circle cx=\"18\" cy=\"6\" r=\"2\"/><path d=\"M8 18h6a4 4 0 000-8h-4a4 4 0 010-8h6\"/>", "code": "<path d=\"M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16\"/>", "notes": "<path d=\"M6 3h9l4 4v14H6z\"/><path d=\"M14 3v5h5M9 13h7M9 17h7\"/>", "videos": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M10 9l5 3-5 3z\"/>", "tasks": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 8l2 2 3-3M8 15h8\"/>", "quiz": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17.5v.01\"/>", "grades": "<path d=\"M4 20V10M10 20V4M16 20v-8M22 20H2\"/>", "lib": "<path d=\"M4 4h5v16H4zM11 4h5v16h-5zM18 6l3 .8-3.6 13.2-3-.8\"/>", "show": "<path d=\"M5 15c-1 3-1 5-1 5s2 0 5-1M14 4c4-1 6 1 6 1s.5 4-3 8l-5 3-3-3 2-5c1-2 2-3 3-4z\"/><circle cx=\"15\" cy=\"9\" r=\"1.2\"/>", "forum": "<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>", "chat": "<path d=\"M21 12a8 8 0 01-11.5 7.2L4 21l1.8-5.4A8 8 0 1121 12z\"/>", "board": "<path d=\"M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 21h8M10 18h4\"/>", "att": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4M8 14l2 2 4-4\"/>", "cert": "<path d=\"M2 9l10-5 10 5-10 5z\"/><path d=\"M6 11.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-4.500M22 9v6\"/>", "pay": "<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"3\"/><path d=\"M2 10h20M6 15h4\"/>", "over": "<path d=\"M3 17l5-6 4 4 8-9\"/><path d=\"M15 6h5v5\"/>", "stu": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 010 7M18 14c2.500.7 4 2.500 4 6\"/>", "mat": "<path d=\"M4 4h5v16H4zM11 4h5v16h-5zM18 6l3 .8-3.6 13.2-3-.8\"/>", "task": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 8l2 2 3-3M8 15h8\"/>", "kb": "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.7.600 1 1.300 1 2.100h5c0-.8.3-1.500 1-2.100A6 6 0 0012 3z\"/>", "cls": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M10 9l5 3-5 3z\"/>", "rep": "<path d=\"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6\"/>", "ex": "<path d=\"M9 3h6M10 3v6L4.500 19a2 2 0 001.800 3h11.400a2 2 0 001.800-3L14 9V3M7 15h10\"/>", "ann": "<path d=\"M3 11v2a1 1 0 001 1h3l8 5V5L7 10H4a1 1 0 00-1 1zM19 9a4 4 0 010 6\"/>", "scan": "<path d=\"M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16\"/>", "site": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.200 4.200l2.100 2.100M17.700 17.700l2.100 2.100M2 12h3M19 12h3M4.200 19.800l2.100-2.100M17.700 6.300l2.100-2.100\"/>", "proj": "<path d=\"M5 15c-1 3-1 5-1 5s2 0 5-1M14 4c4-1 6 1 6 1s.5 4-3 8l-5 3-3-3 2-5c1-2 2-3 3-4z\"/><circle cx=\"15\" cy=\"9\" r=\"1.200\"/>", "more": "<path d=\"M4 6h16M4 12h16M4 18h16\"/>"}).map(([k, v]) => [k, _s(v)]));
export const strip = (l) => l.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '');
export const tabBtn = (k, l, on, extra = '') => `<button data-t="${k}" class="${on ? 'on' : ''}"><span class="ti">${IC[k] || '•'}</span><span class="tl">${strip(l)}${extra}</span></button>`;
export function paintNews(counts, skip, sel = '#tabs [data-t], #bbar [data-t]') {
  document.querySelectorAll(sel).forEach((b) => { b.querySelector('.nb')?.remove(); const k = b.dataset.t, n = counts[k] || 0; if (n > 0 && k !== skip) b.insertAdjacentHTML('beforeend', `<i class="nb" aria-label="${n}">${n > 9 ? '9+' : n}</i>`); });
  const bar = document.getElementById('bbar'); if (!bar) return;
  const more = bar.querySelector('[data-more]'); if (!more) return; more.querySelector('.nb')?.remove();
  const prim = [...bar.querySelectorAll('[data-t]')].map((b) => b.dataset.t);
  const n = Object.entries(counts).filter(([k]) => !prim.includes(k) && k !== skip).reduce((s, [, v]) => s + (v || 0), 0);
  if (n > 0) more.insertAdjacentHTML('beforeend', `<i class="nb">${n > 9 ? '9+' : n}</i>`);
}
let obs = null;
export function unmountShell() { obs && obs.disconnect(); obs = null; document.getElementById('bbar')?.remove(); document.getElementById('sheetbg')?.remove(); document.body.classList.remove('menu-open'); }
export function mountShell(tabsEl, primary, labels) {
  unmountShell();
  const bar = document.createElement('nav'); bar.id = 'bbar';
  bar.innerHTML = primary.map((k) => `<button data-t="${k}"><span class="ti">${IC[k]}</span><span class="tl">${labels[k]}</span></button>`).join('') + `<button data-more="1"><span class="ti">${IC.more}</span><span class="tl">المزيد</span></button>`;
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
