// Visual quiz builder (multiple choice, optional image per question, auto-graded)
import { sb } from './supabase.js';
import { esc, toast } from './ui.js';
export const QB = { editId: null, qs: [] };
export const blankQ = () => ({ q: '', img: '', opts: ['', '', '', ''], a: 0, e: '' });
export const resetQB = () => { QB.editId = null; QB.qs = [blankQ()]; };
export const loadQB = (quiz) => { QB.editId = quiz.id; QB.qs = (quiz.questions || []).map((x) => ({ q: x.q || '', img: x.img || '', opts: (x.options || []).slice(), a: +x.a || 0, e: x.e || '' })); if (!QB.qs.length) QB.qs = [blankQ()]; };
if (!QB.qs.length) resetQB();

async function shrink(file) {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return { blob: file, ext: (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'png', type: file.type };
  const url = URL.createObjectURL(file);
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const M = 1400, sc = Math.min(1, M / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86));
  return { blob, ext: 'jpg', type: 'image/jpeg' };
}

const card = (q, i, n) => `<div class="qbc" data-i="${i}">
  <div class="qbc__h"><b>سؤال ${i + 1}</b><span class="rowact"><button type="button" class="btn btn--sm" data-qb="up" ${i === 0 ? 'disabled' : ''} aria-label="فوق">↑</button><button type="button" class="btn btn--sm" data-qb="down" ${i === n - 1 ? 'disabled' : ''} aria-label="تحت">↓</button><button type="button" class="btn btn--sm" data-qb="dup" aria-label="نسخ">⧉</button><button type="button" class="btn btn--sm red" data-qb="del" aria-label="مسح">🗑</button></span></div>
  <label class="field"><span>نص السؤال</span><textarea data-f="q" rows="2" placeholder="اكتب السؤال هنا...">${esc(q.q)}</textarea></label>
  <div class="qbimg">${q.img ? `<div class="qbimg__p"><img src="${esc(q.img)}" alt="" /><button type="button" class="btn btn--sm red" data-qb="rmimg">شيل الصورة</button></div>` : `<label class="filepick"><span>🖼 ضيف صورة للسؤال (اختياري)</span><input type="file" accept="image/*" data-f="img" /></label>`}</div>
  <div class="qbopts"><span class="dim">الاختيارات · دوس على الدايرة عند الإجابة الصح</span>
    ${q.opts.map((o, j) => `<div class="qbo ${q.a === j ? 'right' : ''}"><input type="radio" name="qa${i}" data-f="a" data-j="${j}" ${q.a === j ? 'checked' : ''} aria-label="الإجابة الصح" /><input class="qbot" data-f="o" data-j="${j}" value="${esc(o)}" placeholder="اختيار ${j + 1}" /><button type="button" class="btn btn--sm" data-qb="rmo" data-j="${j}" ${q.opts.length <= 2 ? 'disabled' : ''} aria-label="شيل الاختيار">✕</button></div>`).join('')}
    <button type="button" class="btn btn--sm" data-qb="addo" ${q.opts.length >= 8 ? 'disabled' : ''}>＋ اختيار</button></div>
  <label class="field"><span>شرح الإجابة (اختياري، بيظهر للطالب بعد التصحيح)</span><input data-f="e" value="${esc(q.e)}" /></label></div>`;

export function renderQB(box) {
  box.innerHTML = `<div class="qbhead"><b>الأسئلة (${QB.qs.length})</b>${QB.editId ? '<span class="sticker freebadge">بتعدّل كويز</span>' : ''}</div>${QB.qs.map((q, i) => card(q, i, QB.qs.length)).join('')}<button type="button" class="btn btn--block" data-qb="add">＋ سؤال جديد</button>`;
}

export function mountQB(box) {
  renderQB(box);
  box.oninput = (e) => {
    const t = e.target, c = t.closest('.qbc'); if (!c) return; const q = QB.qs[+c.dataset.i], f = t.dataset.f;
    if (f === 'q') q.q = t.value; else if (f === 'e') q.e = t.value; else if (f === 'o') q.opts[+t.dataset.j] = t.value;
  };
  box.onchange = async (e) => {
    const t = e.target, c = t.closest('.qbc'); if (!c) return; const q = QB.qs[+c.dataset.i];
    if (t.dataset.f === 'a') { q.a = +t.dataset.j; c.querySelectorAll('.qbo').forEach((r, k) => r.classList.toggle('right', k === q.a)); }
    else if (t.dataset.f === 'img' && t.files[0]) {
      const file = t.files[0]; if (file.size > 12 * 1048576) { toast('الصورة كبيرة (أقصى 12MB)', true); t.value = ''; return; }
      t.disabled = true; const sp = t.closest('label').querySelector('span'); sp.textContent = 'بترفع...';
      try {
        const { blob, ext, type } = await shrink(file); const path = `quizimg/${crypto.randomUUID()}.${ext}`;
        const up = await sb.storage.from('materials').upload(path, blob, { contentType: type }); if (up.error) throw up.error;
        q.img = sb.storage.from('materials').getPublicUrl(path).data.publicUrl; renderQB(box);
      } catch (er) { toast('رفع الصورة فشل: ' + (er.message || ''), true); renderQB(box); }
    }
  };
  box.onclick = (e) => {
    const b = e.target.closest('[data-qb]'); if (!b) return; const c = b.closest('.qbc'); const i = c ? +c.dataset.i : -1; const a = b.dataset.qb;
    if (a === 'add') { QB.qs.push(blankQ()); renderQB(box); box.querySelector('.qbc:last-of-type textarea')?.focus(); return; }
    if (a === 'up' && i > 0) [QB.qs[i - 1], QB.qs[i]] = [QB.qs[i], QB.qs[i - 1]];
    else if (a === 'down' && i < QB.qs.length - 1) [QB.qs[i + 1], QB.qs[i]] = [QB.qs[i], QB.qs[i + 1]];
    else if (a === 'dup') QB.qs.splice(i + 1, 0, JSON.parse(JSON.stringify(QB.qs[i])));
    else if (a === 'del') { if (QB.qs.length === 1) QB.qs[0] = blankQ(); else QB.qs.splice(i, 1); }
    else if (a === 'rmimg') QB.qs[i].img = '';
    else if (a === 'addo') QB.qs[i].opts.push('');
    else if (a === 'rmo') { const j = +b.dataset.j; const q = QB.qs[i]; if (q.opts.length > 2) { q.opts.splice(j, 1); if (q.a === j) q.a = 0; else if (q.a > j) q.a--; } }
    renderQB(box);
  };
}

// returns { qs, err }
export function collectQB() {
  const qs = [];
  for (let i = 0; i < QB.qs.length; i++) {
    const x = QB.qs[i]; const q = x.q.trim();
    if (!q && !x.img) return { err: `سؤال ${i + 1}: اكتب نص السؤال أو ضيف صورة` };
    const keep = x.opts.map((o, j) => ({ o: o.trim(), j })).filter((r) => r.o);
    if (keep.length < 2) return { err: `سؤال ${i + 1}: محتاج اختيارين على الأقل` };
    const ai = keep.findIndex((r) => r.j === x.a); if (ai < 0) return { err: `سؤال ${i + 1}: حدد الإجابة الصح (الدايرة)` };
    const o = { q: q || '', options: keep.map((r) => r.o), a: ai };
    if (x.img) o.img = x.img; if (x.e.trim()) o.e = x.e.trim(); qs.push(o);
  }
  return { qs };
}
