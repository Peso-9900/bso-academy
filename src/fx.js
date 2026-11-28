export function typeInto(id, text, speed = 70) {
  const el = document.getElementById(id); if (!el) return; let i = 0;
  const tick = () => { if (!document.getElementById(id)) return; el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, speed); };
  setTimeout(tick, 400);
}
const CODE = [
  ['c', '// every great idea started'], ['c', '// with a single line of code'], ['', ''],
  ['k', 'const ', 'v', 'student', 'p', ' = ', 's', '"you"', 'p', ';'],
  ['k', 'const ', 'v', 'teacher', 'p', ' = ', 's', '"Peso (BSO)"', 'p', ';'], ['', ''],
  ['k', 'function ', 'f', 'start', 'p', '(', 'v', 'idea', 'p', ') {'],
  ['', '  ', 'k', 'return ', 'v', 'idea', 'p', '.', 'f', 'build', 'p', '();'], ['p', '}'], ['', ''],
  ['f', 'start', 'p', '(', 's', '"your idea"', 'p', ');', 'cur', ''],
];
export function codeWindow(id) {
  const html = CODE.map((ln) => { let o = ''; for (let j = 0; j < ln.length; j += 2) { const c = ln[j], t = ln[j + 1] ?? ''; o += c === 'cur' ? '<span class="caret"></span>' : `<span class="t-${c || 'x'}">${t.replace(/</g, '&lt;')}</span>`; } return o; });
  const pre = document.getElementById(id); let n = 0; if (!pre) return;
  const step = () => { if (!document.getElementById(id)) return; pre.innerHTML = html.slice(0, ++n).join('\n'); if (n < html.length) setTimeout(step, 420); };
  setTimeout(step, 900);
}
export function codeRain(id, rgb = '0,255,163', alpha = 0.4) {
  const c = document.getElementById(id); if (!c) return; const ctx = c.getContext('2d');
  let w, h, cols, drops; const glyphs = '01{}[]<>/=;()$#</>'.split(''); const fs = 16;
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; cols = Math.ceil(w / fs / 2.2); drops = Array.from({ length: cols }, () => Math.random() * h / fs); };
  size(); addEventListener('resize', size);
  const draw = () => {
    if (!document.getElementById(id)) return;
    ctx.fillStyle = 'rgba(2,3,10,0.12)'; ctx.fillRect(0, 0, w, h); ctx.font = fs + 'px JetBrains Mono, monospace';
    drops.forEach((y, i) => { ctx.fillStyle = `rgba(${rgb},${alpha + Math.random() * 0.3})`; ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * fs * 2.2, y * fs); drops[i] = y * fs > h && Math.random() > 0.975 ? 0 : y + 0.35; });
    requestAnimationFrame(draw);
  };
  ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, w, h);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
}
