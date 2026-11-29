// Replaces emoji used as icons with inline SVG icons (runs after i18n so translations still match).
const P = {
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  xc: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  rocket: '<path d="M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9z"/><circle cx="12" cy="10" r="1.5"/><path d="M9 15l-2 4 3-1M15 15l2 4-3-1"/>',
  note: '<path d="M5 4h10l4 4v12H5z"/><path d="M8 12h8M8 16h5"/>',
  pin: '<path d="M9 3h6l-1 6 3 3H7l3-3-1-6zM12 12v8"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/>',
  medal: '<circle cx="12" cy="14" r="5"/><path d="M9 3l3 5 3-5"/>',
  party: '<path d="M4 20l5-13 8 8-13 5z"/><path d="M14 4v2M19 9h2M17 3l1 2M20 13l2 1"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/>',
  brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 3 3 3 0 001 4 3 3 0 004 4h1V4H9zM15 4a3 3 0 013 3 3 3 0 012 3 3 3 0 01-1 4 3 3 0 01-4 4h-1V4h1z"/>',
  star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 13h6M9 17h6"/>',
  hand: '<path d="M7 11V5.5a1.5 1.5 0 013 0V10m0-5.5a1.5 1.5 0 013 0V10m0-4a1.5 1.5 0 013 0v6.5m0-4.5a1.5 1.5 0 013 0V15a7 7 0 01-7 7h-1a7 7 0 01-6-3.4L3 14.5a1.5 1.5 0 012.4-1.7L7 14"/>',
  sprout: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 2 6 7 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
  box: '<path d="M3 8l9-5 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  repeat: '<path d="M4 11V9a3 3 0 013-3h12M16 3l3 3-3 3M20 13v2a3 3 0 01-3 3H5M8 21l-3-3 3-3"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8 21h8"/>',
  cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  warn: '<path d="M12 3l10 18H2L12 3zM12 10v5M12 18v.5"/>',
  install: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 8v6M9.5 12l2.5 2.5 2.5-2.5"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5z"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5L2 9zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5M22 9v6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5M12 17v.5"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M2 19h20"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 3 1 4h6c0-1 0-3 1-4a6 6 0 00-4-10z"/>',
  hour: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  clip: '<path d="M20 11l-8 8a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  clap: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9h18M5 4l2 5M10 4l2 5M15 4l2 5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M4 5l3-2M20 5l-3-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 3 4 3 4-3 4-3M9 10h.01M15 10h.01"/>',
  mega: '<path d="M4 10v4h3l8 5V5L7 10H4zM18 9a4 4 0 010 6"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v12H4V8z"/><circle cx="12" cy="14" r="3.5"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',
  school: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
  wrench: '<path d="M14 6a4 4 0 005 5l-9 9a2.5 2.5 0 01-4-4l8-10z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  save: '<path d="M5 4h11l3 3v13H5V4z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  dot: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  vol: '<path d="M4 10v4h4l5 4V6l-5 4H4zM16 9a4 4 0 010 6"/>',
  mute: '<path d="M4 10v4h4l5 4V6l-5 4H4zM16 9l5 6M21 9l-5 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  refresh: '<path d="M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  sq: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  puzzle: '<path d="M10 4a2 2 0 014 0v2h4v4h-2a2 2 0 000 4h2v4h-4v-2a2 2 0 00-4 0v2H6v-4h2a2 2 0 000-4H6V6h4V4z"/>',
};
const M = { '🆓': 'star', '⌨': 'laptop', '↺': 'undo', '✅': 'check', '❌': 'xc', '✔': 'tick', '✖': 'x', '✕': 'x', '🗑': 'trash', '⬇': 'down', '📤': 'up', '🔒': 'lock', '🚀': 'rocket', '📝': 'note', '📌': 'pin', '✏': 'pencil', '🏅': 'medal', '🎉': 'party', '👑': 'crown', '🧠': 'brain', '⭐': 'star', '📄': 'file', '👋': 'hand', '🌱': 'sprout', '📦': 'box', '🔀': 'shuffle', '🔁': 'repeat', '🏆': 'trophy', '📅': 'cal', '⚠': 'warn', '📲': 'install', '📱': 'phone', '💬': 'chat', '🎓': 'cap', '❓': 'help', '💻': 'laptop', '🔥': 'flame', '👁': 'eye', '💡': 'bulb', '⏳': 'hour', '📎': 'clip', '⏱': 'timer', '🎯': 'target', '🎬': 'clap', '🎥': 'video', '🔗': 'link', '⏰': 'alarm', '📨': 'mail', '😅': 'smile', '📣': 'mega', '💳': 'card', '📷': 'cam', '⏹': 'stop', '❤': 'heart', '🤍': 'heart', '↩': 'undo', '🏫': 'school', '🖼': 'img', '🛠': 'wrench', '📊': 'chart', '💾': 'save', '🟢': 'dot', '🔊': 'vol', '🔇': 'mute', '🌐': 'globe', '🔄': 'refresh', '⟳': 'refresh', '🧾': 'receipt', '📈': 'trend', '⚙': 'gear', '⬜': 'sq', '▶': 'play', '🧩': 'puzzle', '🥇': 'medal', '🥈': 'medal', '🥉': 'medal' };
const COL = { '🥇': '#e6a700', '🥈': '#8a8f98', '🥉': '#b9702d', '🟢': '#12b24a' };
const RX = new RegExp('(' + Object.keys(M).join('|') + ')\\uFE0F?', 'g');
const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|PRE|CODE|SVG|NOSCRIPT)$/;
const svg = (k, e) => `<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="${COL[e] || 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
function fix(root) {
  if (!root || !root.nodeType) return;
  const base = root.nodeType === 3 ? root.parentNode : root; if (!base || !base.isConnected) return;
  const w = document.createTreeWalker(root.nodeType === 3 ? base : root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const todo = []; let n = w.currentNode;
  const ok = (el) => el && !SKIP.test(el.nodeName.toUpperCase()) && !el.closest('[data-noic],.cm-editor');
  while (n) {
    if (n.nodeType === 3) { if (RX.test(n.nodeValue)) { RX.lastIndex = 0; if (n.parentNode && ok(n.parentNode)) todo.push(n); } RX.lastIndex = 0; }
    else if (n.nodeType === 1) { for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute(a); if (v && RX.test(v)) { n.setAttribute(a, v.replace(RX, '').replace(/\s{2,}/g, ' ').trim()); } RX.lastIndex = 0; } }
    n = w.nextNode();
  }
  todo.forEach((t) => {
    const p = t.parentNode;
    if (p.nodeName === 'OPTION') { t.nodeValue = t.nodeValue.replace(RX, '').replace(/^\s+/, ''); return; }
    const s = t.nodeValue; const frag = document.createDocumentFragment(); let last = 0; RX.lastIndex = 0; let m;
    while ((m = RX.exec(s))) { if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index))); const sp = document.createElement('span'); sp.className = 'eicw'; sp.innerHTML = svg(M[m[1]], m[1]); frag.appendChild(sp.firstChild); last = m.index + m[0].length; }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, t);
  });
}
export function initIcons() {
  let q = new Set(), sched = false;
  const flush = () => { sched = false; const xs = [...q]; q = new Set(); xs.forEach(fix); };
  const obs = new MutationObserver((ms) => { ms.forEach((m) => { m.addedNodes.forEach((x) => { if (x.nodeType === 1 || x.nodeType === 3) q.add(x); }); if (m.type === 'characterData') q.add(m.target); }); if (!sched && q.size) { sched = true; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(flush, 0))); } });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  setTimeout(() => fix(document.body), 50);
}
