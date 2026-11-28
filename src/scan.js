// QR attendance scanner (admin). Camera + jsQR / BarcodeDetector, plus manual code entry.
import { esc, MODE_L, toast } from './ui.js';

const localDay = (d = new Date()) => { const z = new Date(d - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
export { localDay };
export const parseCode = (txt) => {
  const s = String(txt || '').trim(); let m;
  if ((m = s.match(/(?:^|\n)\s*Code:\s*([A-Za-z]{1,2}\d{1,5})\b/))) return m[1].toUpperCase();
  if ((m = s.match(/^([A-Za-z]{1,2}\d{1,5})$/))) return m[1].toUpperCase();
  return '';
};

export function mountScan(root, { S, sb }) {
  let stream = null; let raf = 0; let stopped = false; let last = { code: '', t: 0 }; let detector = null; let jsqr = null; let busy = false;
  const dayRows = () => S.att.filter((x) => x.day === S.day);
  const sessOf = (day) => S.sess.filter((x) => localDay(new Date(x.starts_at)) === day);
  root.innerHTML = `
  <div class="scan">
    <div class="toolbar scan-bar">
      <label class="dim">${'التاريخ'} <input id="sc-day" type="date" dir="ltr" class="mono" value="${S.day}"></label>
      <label class="dim">${'الحصة'} <select id="sc-sess"></select></label>
      <label class="scan-late"><input id="sc-late" type="checkbox"> متأخر (+٥ بدل +١٠)</label>
    </div>
    <div class="two2 scan-grid">
      <div>
        <div class="pcard pad scan-cam">
          <div class="scan-vid" id="sc-box"><video id="sc-v" playsinline muted></video><div class="scan-frame"></div></div>
          <p class="dim scan-msg" id="sc-cam">الكاميرا مقفولة</p>
          <div class="scan-btns"><button class="btn btn--ok" id="sc-start">📷 افتح الكاميرا</button><button class="btn btn--sm" id="sc-flip" hidden>🔄 قلب الكاميرا</button><button class="btn btn--sm" id="sc-stop" hidden>⏹ قفل</button></div>
        </div>
        <form class="pcard pad form scan-manual" id="sc-form"><h3>⌨️ أدخل كود الطالب</h3><p class="dim">لو الكاميرا مش شغالة اكتب الكود (مثلاً A1 أو B2)</p>
          <div class="scan-row"><input id="sc-code" dir="ltr" class="mono" placeholder="B2" autocomplete="off" autocapitalize="characters" maxlength="8"><button class="btn btn--pink" type="submit">سجّل حضور</button></div></form>
      </div>
      <div>
        <div id="sc-res" class="scan-res" aria-live="polite"></div>
        <div class="pcard pad"><h3>الحاضرين النهارده <span class="sticker mono" id="sc-n"></span></h3><div id="sc-list"></div></div>
      </div>
    </div>
  </div>`;
  const $ = (id) => root.querySelector('#' + id);
  const fillSess = () => { const l = sessOf(S.day); $('sc-sess').innerHTML = `<option value="">${l.length ? 'اختار الحصة (اختياري)' : 'مفيش حصص في اليوم ده'}</option>` + l.map((x) => `<option value="${esc(x.title)}">${esc(x.title)} · ${new Date(x.starts_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</option>`).join(''); if (l.length === 1) $('sc-sess').selectedIndex = 1; };
  const renderList = () => {
    const rows = dayRows().filter((x) => x.status !== 'absent').map((x) => ({ x, r: S.rows.find((r) => r.id === x.booking_id) })).filter((o) => o.r).sort((a, b) => (a.x.ts || '') < (b.x.ts || '') ? 1 : -1);
    $('sc-n').textContent = String(rows.length); $('sc-list').innerHTML = rows.length ? rows.map(({ x, r }) => `<div class="attrow"><span><b class="code mono">${esc(r.code)}</b> ${esc(r.full_name)} <small class="dim">${esc(MODE_L[r.mode] || '')}</small></span><span class="sticker ${x.status === 'late' ? 'late' : ''}">${x.status === 'late' ? 'متأخر' : 'حاضر ✅'}</span></div>`).join('') : '<p class="dim">لسه محدش اتسجل.</p>';
  };
  const show = (kind, title, sub, extra = '') => { $('sc-res').className = 'scan-res ' + kind; $('sc-res').innerHTML = `<div class="scan-card"><div class="scan-ico">${{ ok: '✅', dup: '⚠️', err: '❌' }[kind]}</div><div><b class="scan-t">${title}</b><div class="scan-s">${sub}</div>${extra}</div></div>`; };
  const beep = (ok) => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(); const g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = ok ? 880 : 220; g.gain.value = 0.06; o.start(); o.stop(c.currentTime + (ok ? 0.12 : 0.3)); } catch { /* ignore */ } try { navigator.vibrate && navigator.vibrate(ok ? 60 : [80, 60, 80]); } catch { /* ignore */ } };
  async function handle(raw, source) {
    if (busy) return; const code = parseCode(raw);
    if (!code) { show('err', 'الكود ده مش كود طالب', 'الـ QR مش من كارت Code Boy، أو الكود مكتوب غلط. جرّب تاني أو اكتب الكود بإيدك.'); beep(false); return; }
    const r = S.rows.find((x) => x.code === code);
    if (!r) { show('err', `مفيش طالب بالكود ${esc(code)}`, 'الكود مش مسجّل عندنا. راجع الكود أو الكارت.'); beep(false); return; }
    busy = true;
    try {
      const day = S.day; const ex = S.att.find((x) => x.booking_id === r.id && x.day === day);
      const who = `${esc(r.full_name)}`; const meta = `<span class="mono">${esc(r.code)}</span> · مجموعة ${esc(r.grade)} · ${esc(MODE_L[r.mode] || '')}`;
      const sess = $('sc-sess').value ? ` · ${esc($('sc-sess').value)}` : '';
      if (ex && ex.status !== 'absent') { show('dup', who, `${meta}<br><b>اتسجل حضوره قبل كده النهارده</b> (${ex.status === 'late' ? 'متأخر' : 'حاضر'}). مفيش تغيير.`); beep(false); return; }
      const status = $('sc-late').checked ? 'late' : 'present';
      const { data, error } = await sb.from('attendance').upsert({ booking_id: r.id, day, status }, { onConflict: 'booking_id,day' }).select().single();
      if (error) { show('err', 'مقدرتش أسجّل الحضور', esc(error.message)); beep(false); return; }
      const row = { ...data, ts: new Date().toISOString() };
      const i = S.att.findIndex((x) => x.booking_id === r.id && x.day === day); if (i >= 0) S.att[i] = row; else S.att.push(row);
      show('ok', who, `${meta}${sess}`, `<div class="scan-ok">${status === 'late' ? 'متأخر ⏰' : 'حاضر ✅'}</div>`); beep(true); renderList();
    } finally { busy = false; }
  }
  // ---- camera ----
  const msg = (s, bad) => { const el = $('sc-cam'); el.textContent = s; el.classList.toggle('bad', !!bad); };
  async function loop() {
    if (stopped || !stream) return; const v = $('sc-v');
    if (v.readyState >= 2 && v.videoWidth) {
      let txt = '';
      try {
        if (detector) { const f = await detector.detect(v); if (f.length) txt = f[0].rawValue; }
        else if (jsqr) { const w = Math.min(640, v.videoWidth); const h = Math.round(v.videoHeight * w / v.videoWidth); const cv = loop.cv || (loop.cv = document.createElement('canvas')); cv.width = w; cv.height = h; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(v, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h); const q = jsqr(d.data, w, h, { inversionAttempts: 'dontInvert' }); if (q) txt = q.data; }
      } catch { /* ignore frame */ }
      if (txt) { const now = Date.now(); if (txt !== last.code || now - last.t > 3500) { last = { code: txt, t: now }; await handle(txt, 'cam'); } }
    }
    setTimeout(() => { raf = requestAnimationFrame(loop); }, 120);
  }
  let facing = 'environment';
  async function start() {
    stopCam();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('المتصفح ده مش بيدعم الكاميرا (أو الصفحة مش HTTPS). استخدم إدخال الكود بإيدك تحت.', true); return; }
    msg('بيفتح الكاميرا... وافق على الإذن لو ظهر');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1280 } }, audio: false });
    } catch (e) {
      const n = e && e.name;
      msg(n === 'NotAllowedError' || n === 'SecurityError' ? 'مسموحتش للكاميرا. اضغط على القفل 🔒 جنب العنوان واسمح بالكاميرا، وبعدين ادوس "افتح الكاميرا" تاني. أو استخدم إدخال الكود بإيدك.' : n === 'NotFoundError' ? 'مفيش كاميرا على الجهاز ده. استخدم إدخال الكود بإيدك.' : 'الكاميرا مش شغالة (' + (n || 'error') + '). ممكن تكون مستخدمة في تطبيق تاني. جرّب تقفله أو استخدم إدخال الكود بإيدك.', true); stream = null; return;
    }
    const v = $('sc-v'); v.srcObject = stream; try { await v.play(); } catch { /* ignore */ }
    if (!detector && !jsqr) { if ('BarcodeDetector' in window) { try { detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch { detector = null; } } if (!detector) { try { jsqr = (await import('jsqr')).default; } catch { msg('مقدرتش أحمّل قارئ الـ QR. اتأكد من النت أو استخدم إدخال الكود بإيدك.', true); stopCam(); return; } } }
    $('sc-start').hidden = true; $('sc-stop').hidden = false; $('sc-flip').hidden = false; $('sc-box').classList.add('on'); msg('وجّه الكاميرا على الـ QR بتاع الكارت');
    loop();
  }
  function stopCam() { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } cancelAnimationFrame(raf); const b = root.querySelector('#sc-box'); if (b) b.classList.remove('on'); const s = root.querySelector('#sc-start'); if (s) { s.hidden = false; root.querySelector('#sc-stop').hidden = true; root.querySelector('#sc-flip').hidden = true; msg('الكاميرا مقفولة'); } }
  $('sc-start').onclick = start; $('sc-stop').onclick = stopCam; $('sc-flip').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; start(); };
  $('sc-day').onchange = (e) => { if (e.target.value) { S.day = e.target.value; fillSess(); renderList(); } };
  $('sc-form').onsubmit = (e) => { e.preventDefault(); const v = $('sc-code').value.trim(); if (!v) return; handle(v, 'manual').then(() => { $('sc-code').select(); }); };
  fillSess(); renderList();
  return { stop: () => { stopped = true; stopCam(); }, handle };
}
