// Language (AR/EN) and light/dark mode helpers
export const lang = () => (localStorage.getItem('cb_lang') === 'en' ? 'en' : 'ar');
export const t = (ar, en) => (lang() === 'en' ? en : ar);
export const mode = () => localStorage.getItem('cb_mode') || 'light';
let DICT = null; const orig = new WeakMap(); let obs = null;

export function applyChrome() {
  const l = lang(); const h = document.documentElement;
  h.lang = l; h.dir = l === 'en' ? 'ltr' : 'rtl'; h.dataset.lang = l; h.dataset.mode = mode();
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = mode() === 'dark' ? '#14141c' : '#ffd60a';
}
export function setMode(m) { localStorage.setItem('cb_mode', m); applyChrome(); document.dispatchEvent(new Event('cb-mode')); }
export function setLang(l) { localStorage.setItem('cb_lang', l); location.reload(); }

const ARABIC = /[\u0600-\u06FF]/;
function tr(s) {
  const k = s.trim(); if (!k || !ARABIC.test(k)) return null;
  if (DICT[k]) return s.replace(k, DICT[k]);
  // patterns with numbers
  const n = k.match(/^(\d+)%$/); if (n) return null;
  for (const [re, f] of PATTERNS) { const mm = k.match(re); if (mm) return s.replace(k, f(...mm.slice(1))); }
  return null;
}
const PATTERNS = [
  [/^أهلا يا (.+) 👋$/, (n) => `Hi ${n} 👋`], [/^مجموعة (.+)$/, (g) => `Group ${g}`], [/^(\d+) سؤال$/, (n) => `${n} questions`],
  [/^(\d+) نقطة$/, (n) => `${n} pts`], [/^· (\d+)\/(\d+) تمارين$/, (a, b) => `· ${a}/${b} exercises`], [/^🏅 إنجازاتك \((\d+)\/(\d+)\)$/, (a, b) => `🏅 Achievements (${a}/${b})`], [/^ZZ$/, () => 'ZZ'], [/^الترتيب #(\d+)$/, (n) => `Rank #${n}`],
];
function walk(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n = w.currentNode;
  while (n) {
    if (n.nodeType === 3) { const p = n.parentNode; if (p && !/^(SCRIPT|STYLE|TEXTAREA|PRE|CODE)$/.test(p.nodeName) && !p.closest('[data-notr]')) { const r = tr(n.nodeValue); if (r !== null && r !== n.nodeValue) { orig.set(n, n.nodeValue); n.nodeValue = r; } } }
    else if (n.nodeType === 1 && !n.closest('[data-notr]')) { for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute && n.getAttribute(a); if (v) { const r = tr(v); if (r !== null && r !== v) n.setAttribute(a, r); } } }
    n = w.nextNode();
  }
}
export async function initI18n() {
  applyChrome();
  if (lang() !== 'en') return;
  if (obs) { try { walk(document.body); } catch { /* ignore */ } return; }
  DICT = (await import('./dict-en.js')).default;
  document.title = 'Code Boy | Coding academy with Peso';
  const run = (r) => { try { walk(r); } catch { /* ignore */ } };
  run(document.body);
  let pending = false;
  obs = new MutationObserver((ms) => { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; obs.disconnect(); ms.forEach((m) => { m.addedNodes.forEach((x) => { if (x.nodeType === 1) run(x); else if (x.nodeType === 3 && x.parentNode) run(x.parentNode); }); if (m.type === 'characterData' && m.target.parentNode) run(m.target.parentNode); }); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }); });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
