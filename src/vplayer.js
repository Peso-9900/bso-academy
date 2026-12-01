// Student video player: YouTube iframe + one tiny fullscreen/landscape button in the video corner.
// YouTube's own player already covers seek, speed and quality, so we keep no controls under the video.
const FS = '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const X = '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
// `row` = the "done" checkbox html; the fullscreen button sits beside it, below the video (never over it).
export function playerHTML(id, row = '') {
  const src = `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&modestbranding=1`;
  return `<div class="vp" data-noic><div class="vid"><iframe src="${src}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="video"></iframe><button type="button" class="vp__x" data-vfs aria-label="خروج">${X}</button></div><div class="vp__row">${row}<button type="button" class="vp__fs" data-vfs aria-label="ملء الشاشة أفقي">${FS}<span>أفقي</span></button></div></div>`;
}
const isFs = () => document.fullscreenElement || document.webkitFullscreenElement;
async function enter(w) {
  let ok = false;
  const v = w.querySelector('.vid'); const rf = v.requestFullscreen || v.webkitRequestFullscreen;
  if (rf) { try { await rf.call(v); ok = true; } catch { ok = false; } }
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
}
document.addEventListener('fullscreenchange', () => { if (!isFs()) document.querySelectorAll('.vp.fs').forEach(leave); });
addEventListener('orientationchange', () => { document.querySelectorAll('.vp.ps').forEach((w) => w.classList.toggle('rot', matchMedia('(orientation: portrait)').matches)); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-vfs]'); if (!b) return;
  const w = b.closest('.vp'); if (!w) return;
  if (w.classList.contains('fs') || w.classList.contains('ps')) await leave(w); else await enter(w);
});
