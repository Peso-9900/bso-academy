// Student video player: YouTube iframe + landscape/fullscreen, speed, seek. Free, no extra services.
const I = {
  fs: '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  bk: '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.400 2.700L3 8M3 3v5h5"/></svg>',
  fw: '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-9-9 9 9 0 016.400 2.700L21 8M21 3v5h-5"/></svg>',
};
export function playerHTML(id) {
  const src = `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1`;
  return `<div class="vp" data-noic><div class="vid"><iframe src="${src}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="video"></iframe></div>
  <div class="vp__bar"><button type="button" class="vp__b vp__b--main" data-vfs>${I.fs}<span>ملء الشاشة (أفقي)</span></button><button type="button" class="vp__b" data-vseek="-10" aria-label="رجوع 10 ثواني">${I.bk}<span>10</span></button><button type="button" class="vp__b" data-vseek="10" aria-label="تقدّم 10 ثواني">${I.fw}<span>10</span></button><button type="button" class="vp__b vp__sp" data-vsp>1x</button><a class="vp__b" target="_blank" rel="noopener" href="https://youtu.be/${id}"><span>يوتيوب</span></a></div></div>`;
}
const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75];
const cur = new WeakMap(); // iframe -> {t, rate}
const post = (f, func, args) => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: args || [] }), '*'); } catch { /* ignore */ } };
addEventListener('message', (e) => {
  if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
  if (!d || !d.info) return;
  document.querySelectorAll('.vp iframe').forEach((f) => { if (f.contentWindow === e.source) { const o = cur.get(f) || {}; if (typeof d.info.currentTime === 'number') o.t = d.info.currentTime; cur.set(f, o); } });
});
document.addEventListener('load', (e) => { const f = e.target; if (f && f.tagName === 'IFRAME' && f.closest('.vp')) { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*'); } catch { /* ignore */ } } }, true);
const isFs = () => document.fullscreenElement || document.webkitFullscreenElement;
async function enter(w) {
  let ok = false;
  const rf = w.requestFullscreen || w.webkitRequestFullscreen;
  if (rf) { try { await rf.call(w); ok = true; } catch { ok = false; } }
  if (ok) { w.classList.add('fs'); try { await screen.orientation.lock('landscape'); } catch { /* not supported: user rotates */ } }
  else { // iPhone Safari etc: cover the screen ourselves, rotate if phone is held upright
    w.classList.add('ps'); document.body.classList.add('vp-lock');
    if (matchMedia('(orientation: portrait)').matches) w.classList.add('rot');
  }
}
async function leave(w) {
  if (isFs()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* ignore */ } }
  try { screen.orientation.unlock(); } catch { /* ignore */ }
  w.classList.remove('fs', 'ps', 'rot'); document.body.classList.remove('vp-lock');
  const s = w.querySelector('[data-vfs] span'); if (s) s.textContent = 'ملء الشاشة (أفقي)';
}
document.addEventListener('fullscreenchange', () => { if (!isFs()) document.querySelectorAll('.vp.fs').forEach(leave); });
addEventListener('orientationchange', () => { document.querySelectorAll('.vp.ps').forEach((w) => w.classList.toggle('rot', matchMedia('(orientation: portrait)').matches)); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-vfs],[data-vseek],[data-vsp]'); if (!b) return;
  const w = b.closest('.vp'); const f = w.querySelector('iframe');
  if (b.dataset.vfs !== undefined) { if (w.classList.contains('fs') || w.classList.contains('ps')) await leave(w); else { await enter(w); const s = b.querySelector('span'); if (s) s.textContent = 'خروج من ملء الشاشة'; } }
  else if (b.dataset.vseek !== undefined) { const o = cur.get(f) || {}; const t = Math.max(0, (o.t || 0) + +b.dataset.vseek); o.t = t; cur.set(f, o); post(f, 'seekTo', [t, true]); }
  else { const o = cur.get(f) || {}; const i = (SPEEDS.indexOf(o.rate || 1) + 1) % SPEEDS.length; o.rate = SPEEDS[i]; cur.set(f, o); post(f, 'setPlaybackRate', [o.rate]); b.textContent = o.rate + 'x'; }
});
