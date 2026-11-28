import { sb } from './supabase.js';
import { mountResponsiveCard, downloadCard } from './card.js';
import { esc, GL, MODE_L, fmtD, fmtDay, ytEmbed, toast } from './ui.js';

let BRAND = 'PESO<span class="lt">!</span><small>CODE CLUB</small>';
const S = { rows: [], mats: [], tasks: [], subs: [], anns: [], att: [], done: [], tab: 'over', grade: '', mode: '', q: '', task: null, day: new Date().toISOString().slice(0, 10), agrade: '' };

export async function renderAdmin(app, brand) {
  if (brand) BRAND = brand;
  document.body.classList.add('ac-mode');
  const { data } = await sb.auth.getSession();
  if (!data.session) return loginView(app);
  shell(app);
}

function loginView(app) {
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">PESO!</a><a href="#top" class="btn btn--sm">الموقع</a></nav>
  <div class="acwrap narrow"><div class="pcard"><div class="pcard__h yellow"><h2>لوحة التحكم</h2><span class="sticker s4 mono" dir="ltr">ADMIN</span></div>
  <form class="form" id="lform"><label class="field"><span>Email</span><input name="email" type="email" dir="ltr" class="mono" autocomplete="username" required /></label>
  <label class="field"><span>Password</span><input name="password" type="password" dir="ltr" class="mono" autocomplete="current-password" required /></label>
  <button class="btn btn--lg btn--block" type="submit"><span>دخول</span></button><p class="err err--form" id="lerr"></p></form></div></div>`;
  document.getElementById('lform').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget; const btn = f.querySelector('button'); btn.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    btn.disabled = false;
    if (error) { document.getElementById('lerr').textContent = 'الإيميل أو الباسورد غلط'; return; }
    shell(app);
  });
}

async function loadAll() {
  const [b, m, t, s, a, at, d] = await Promise.all([
    sb.from('bookings').select('id,code,grade,seq,full_name,phone,guardian_phone,created_at,mode,last_login,admin_note').order('seq', { ascending: false }),
    sb.from('materials').select('*').order('created_at', { ascending: false }),
    sb.from('tasks').select('*').order('created_at', { ascending: false }),
    sb.from('submissions').select('*'),
    sb.from('announcements').select('*').order('created_at', { ascending: false }),
    sb.from('attendance').select('*'),
    sb.from('material_done').select('*'),
  ]);
  const err = [b, m, t, s, a, at, d].find((x) => x.error);
  if (err) return err.error;
  Object.assign(S, { rows: b.data, mats: m.data, tasks: t.data, subs: s.data, anns: a.data, att: at.data, done: d.data });
  return null;
}

const TABS = [['over', 'نظرة عامة'], ['stu', 'الطلاب'], ['mat', 'المحتوى'], ['task', 'التاسكات'], ['ann', 'الإعلانات'], ['att', 'الحضور']];
const grpOpts = (v = 'all') => ['all', 'A', 'B'].map((g) => `<option value="${g}" ${g === v ? 'selected' : ''}>${{ all: 'كل المجموعات', A: 'A · أولى', B: 'B · تانية' }[g]}</option>`).join('');
const modeOpts = (v = 'all') => ['all', 'center', 'online'].map((g) => `<option value="${g}" ${g === v ? 'selected' : ''}>${{ all: 'سنتر + أونلاين', center: 'سنتر بس', online: 'أونلاين بس' }[g]}</option>`).join('');
const tag = (g, m) => `${g === 'all' ? 'الكل' : g}${m !== 'all' ? ' · ' + MODE_L[m] : ''}`;

async function shell(app) {
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">PESO!</a><div class="navr"><button class="btn btn--sm" id="refresh">⟳</button><button class="btn btn--sm" id="logout">خروج</button></div></nav>
  <div class="acwrap wide"><div class="tabs" id="tabs">${TABS.map(([k, l]) => `<button data-t="${k}">${l}</button>`).join('')}</div><div id="pane"><p class="empty">جاري التحميل...</p></div></div>
  <div class="modal" id="modal" hidden><div class="modal__box"><button class="modal__x" id="mx">×</button><div class="cardstage" id="mstage"></div><div class="success__actions"><button class="btn" id="mdl">⬇ تنزيل الكارت</button></div></div></div>`;
  const pane = document.getElementById('pane');
  const err = await loadAll();
  if (err) { if (/JWT|PGRST30/.test(err.message + err.code)) { await sb.auth.signOut(); return loginView(app); } pane.innerHTML = `<p class="empty">error: ${esc(err.message)}</p>`; return; }
  const draw = () => { document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === S.tab)); pane.innerHTML = V[S.tab](); };
  const reload = async () => { const y = scrollY; const e = await loadAll(); if (e) toast(e.message, true); draw(); scrollTo(0, y); };
  document.getElementById('tabs').onclick = (e) => { const t = e.target.dataset.t; if (t) { S.tab = t; draw(); } };
  document.getElementById('refresh').onclick = reload;
  document.getElementById('logout').onclick = async () => { await sb.auth.signOut(); loginView(app); };
  document.getElementById('mx').onclick = () => { document.getElementById('modal').hidden = true; };
  document.getElementById('modal').onclick = (e) => { if (e.target.id === 'modal') e.currentTarget.hidden = true; };
  const guard = async (p, ok) => { const { error } = await p; if (error) { toast(error.message, true); return false; } if (ok) toast(ok); await reload(); return true; };

  pane.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; const pos = e.target.selectionStart; draw(); const q = document.getElementById('q'); q.focus(); q.setSelectionRange(pos, pos); } });
  pane.addEventListener('click', async (e) => {
    const b = e.target.closest('button,[data-task-open]'); if (!b) return; const d = b.dataset;
    if (d.fg !== undefined) { S.grade = d.fg; draw(); }
    else if (d.fm !== undefined) { S.mode = d.fm; draw(); }
    else if (d.card) { const r = S.rows.find((x) => x.id === d.card); document.getElementById('modal').hidden = false; const mc = mountResponsiveCard(document.getElementById('mstage'), { ...r, guardian_phone: r.guardian_phone }, BRAND); document.getElementById('mdl').onclick = () => downloadCard(mc.node(), r.code); }
    else if (d.del) { const r = S.rows.find((x) => x.id === d.del); if (confirm(`حذف ${r.full_name} (${r.code})؟ هيتمسح معاه تسليماته وحضوره. الكود مش هيتعاد.`)) guard(sb.from('bookings').delete().eq('id', r.id), 'اتحذف'); }
    else if (d.delmat) { if (confirm('حذف المحتوى ده؟')) { const m = S.mats.find((x) => x.id === d.delmat); if (m.url.includes('/storage/v1/object/public/materials/')) await sb.storage.from('materials').remove([decodeURIComponent(m.url.split('/materials/')[1])]); guard(sb.from('materials').delete().eq('id', m.id), 'اتحذف'); } }
    else if (d.deltask) { if (confirm('حذف التاسك وكل التسليمات؟')) guard(sb.from('tasks').delete().eq('id', d.deltask), 'اتحذف'); }
    else if (d.delann) guard(sb.from('announcements').delete().eq('id', d.delann), 'اتحذف');
    else if (d.pin) { const a = S.anns.find((x) => x.id === d.pin); guard(sb.from('announcements').update({ pinned: !a.pinned }).eq('id', a.id)); }
    else if (d.open) { S.task = S.task === d.open ? null : d.open; draw(); }
    else if (d.grade2) { const box = b.closest('.sub'); const score = box.querySelector('[name=score]').value; guard(sb.from('submissions').update({ score: score === '' ? null : +score, feedback: box.querySelector('[name=fb]').value, graded_at: score === '' ? null : new Date().toISOString() }).eq('id', d.grade2), 'اتحفظ'); }
    else if (d.att) { const [id, st] = d.att.split('|'); const ex = S.att.find((x) => x.booking_id === id && x.day === S.day); const p = ex && ex.status === st ? sb.from('attendance').delete().eq('id', ex.id) : sb.from('attendance').upsert({ booking_id: id, day: S.day, status: st }, { onConflict: 'booking_id,day' }); guard(p); }
    else if (d.attall) { const list = S.rows.filter((r) => !S.agrade || r.grade === S.agrade); guard(sb.from('attendance').upsert(list.map((r) => ({ booking_id: r.id, day: S.day, status: 'present' })), { onConflict: 'booking_id,day' }), 'الكل حاضر'); }
    else if (d.csv) {
      const lines = [['code', 'name', 'year', 'mode', 'phone', 'guardian_phone', 'booked_at'].join(',')].concat(S.rows.map((r) => [r.code, r.full_name, GL[r.grade], MODE_L[r.mode], r.phone, r.guardian_phone, r.created_at].map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'peso-students.csv'; a.click();
    }
  });
  pane.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.mode) guard(sb.from('bookings').update({ mode: t.value }).eq('id', t.dataset.mode), 'اتغير');
    else if (t.id === 'aday') { S.day = t.value; draw(); }
    else if (t.id === 'agrade') { S.agrade = t.value; draw(); }
  });
  pane.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    try {
      if (f.id === 'fmat') {
        let url = f.url.value.trim(); const kind = f.kind.value;
        if (kind === 'note') {
          const file = f.file.files[0];
          if (file) {
            if (file.size > 25 * 1024 * 1024) return toast('الملف أكبر من 25MB', true);
            const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '');
            const path = `${crypto.randomUUID()}.${ext}`;
            const up = await sb.storage.from('materials').upload(path, file, { contentType: file.type || 'application/pdf' });
            if (up.error) return toast(up.error.message, true);
            url = sb.storage.from('materials').getPublicUrl(path).data.publicUrl;
          }
        }
        if (!url) return toast('ارفع ملف أو حط لينك', true);
        if (kind === 'video' && !ytEmbed(url)) return toast('حط لينك يوتيوب صحيح', true);
        await guard(sb.from('materials').insert({ kind, title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, url, lesson: +f.lesson.value || 0 }), 'اتضاف ✓');
      } else if (f.id === 'ftask') {
        await guard(sb.from('tasks').insert({ title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, max_score: +f.max.value || 10, due_at: f.due.value ? new Date(f.due.value).toISOString() : null }), 'اتضاف ✓');
      } else if (f.id === 'fann') {
        await guard(sb.from('announcements').insert({ title: f.title.value.trim(), body: f.body.value.trim(), grp: f.grp.value, mode: f.mode.value, pinned: f.pinned.checked }), 'اتنشر ✓');
      }
    } finally { if (btn) btn.disabled = false; }
  });
  draw();
}

const kpi = (l, v, c = '') => `<div class="kpi ${c}"><b class="mono">${v}</b><span>${l}</span></div>`;
const V = {
  over() {
    const r = S.rows, a = r.filter((x) => x.grade === 'A').length, b = r.length - a, on = r.filter((x) => x.mode === 'online').length;
    const pend = S.subs.filter((s) => s.score === null).length;
    const today = new Date().toDateString();
    const recent = r.slice(0, 6).map((x) => `<li><b class="code mono">${esc(x.code)}</b> ${esc(x.full_name)} <span class="dim">· ${MODE_L[x.mode]}</span></li>`).join('');
    const lastAtt = S.att.filter((x) => x.day === S.day); 
    return `<div class="kpis">${kpi('إجمالي الطلاب', r.length, 'y')}${kpi('A · أولى', a, 'p')}${kpi('B · تانية', b, 'b')}${kpi('أونلاين', on, 'g')}${kpi('سنتر', r.length - on)}${kpi('حجوزات النهاردة', r.filter((x) => new Date(x.created_at).toDateString() === today).length)}${kpi('تسليمات مستنية تصحيح', pend, pend ? 'p' : '')}${kpi('حضور اليوم المحدد', lastAtt.length)}</div>
    <div class="two2"><div class="pcard pad"><h3>آخر الحجوزات</h3><ul class="list">${recent || '<li class="dim">لسه مفيش.</li>'}</ul></div>
    <div class="pcard pad"><h3>الأكاديمية</h3><ul class="list"><li>${S.mats.filter((m) => m.kind === 'note').length} مذكرة · ${S.mats.filter((m) => m.kind === 'video').length} فيديو</li><li>${S.tasks.length} تاسك · ${S.subs.length} تسليم</li><li>${S.anns.length} إعلان</li></ul><p class="dim">الدفع (فودافون/اتصالات/أورنج كاش): هيتضاف بعدين.</p></div></div>`;
  },
  stu() {
    const t = S.q.trim().toLowerCase();
    const list = S.rows.filter((r) => (!S.grade || r.grade === S.grade) && (!S.mode || r.mode === S.mode) && (!t || [r.full_name, r.phone, r.guardian_phone, r.code].join(' ').toLowerCase().includes(t)));
    const seg = (key, cur, items) => `<div class="seg">${items.map(([v, l]) => `<button data-${key}="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const prog = (id) => { const dn = S.done.filter((x) => x.booking_id === id).length; const sn = S.subs.filter((x) => x.booking_id === id).length; return `${dn}م · ${sn}ت`; };
    return `<div class="toolbar"><input id="q" placeholder="ابحث بالاسم أو الرقم أو الكود..." value="${esc(S.q)}" />${seg('fg', S.grade, [['', 'الكل'], ['A', 'A'], ['B', 'B']])}${seg('fm', S.mode, [['', 'الكل'], ['center', 'سنتر'], ['online', 'أونلاين']])}<button class="btn btn--sm" data-csv="1">⬇ CSV</button></div>
    <p class="dim">${list.length} طالب</p>
    <div class="tablewrap"><table class="tbl"><thead><tr><th>الكود</th><th>الاسم</th><th>النوع</th><th>تليفونه</th><th>ولي الأمر</th><th>تقدمه</th><th>آخر دخول</th><th></th></tr></thead><tbody>${list.map((r) => `<tr><td><span class="code mono">${esc(r.code)}</span></td><td>${esc(r.full_name)}</td><td><select data-mode="${r.id}"><option value="center" ${r.mode === 'center' ? 'selected' : ''}>سنتر</option><option value="online" ${r.mode === 'online' ? 'selected' : ''}>أونلاين</option></select></td><td class="mono" dir="ltr">${esc(r.phone)}</td><td class="mono" dir="ltr">${esc(r.guardian_phone)}</td><td class="mono">${prog(r.id)}</td><td class="dim">${r.last_login ? fmtD(r.last_login) : '-'}</td><td class="rowact"><button class="btn btn--sm" data-card="${r.id}">كارت</button><button class="btn btn--sm red" data-del="${r.id}">🗑</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">مفيش طلاب.</td></tr>'}</tbody></table></div>`;
  },
  mat() {
    return `<div class="two2"><form class="pcard pad form" id="fmat"><h3>إضافة محتوى</h3>
    <label class="field"><span>النوع</span><select name="kind" onchange="this.form.file.parentElement.hidden=this.value!=='note'"><option value="note">مذكرة (PDF)</option><option value="video">فيديو يوتيوب</option><option value="link">لينك</option></select></label>
    <label class="field"><span>العنوان</span><input name="title" required /></label>
    <label class="field"><span>وصف (اختياري)</span><input name="desc" /></label>
    <label class="field"><span>رقم الدرس (اختياري)</span><input name="lesson" type="number" min="0" dir="ltr" class="mono" /></label>
    <label class="field"><span>ملف المذكرة (PDF حتى 25MB)</span><input name="file" type="file" accept="application/pdf,image/*" /></label>
    <label class="field"><span>لينك (يوتيوب غير مدرج، أو لينك)</span><input name="url" dir="ltr" class="mono" placeholder="https://..." /></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <button class="btn btn--block" type="submit">إضافة</button></form>
    <div>${S.mats.map((m) => `<article class="item"><div class="item__h"><b>${m.kind === 'note' ? '📄' : m.kind === 'video' ? '🎬' : '🔗'} ${esc(m.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(m.grp, m.mode))}</span></div>${m.description ? `<p class="dim">${esc(m.description)}</p>` : ''}<p class="dim">شافه/خلصه ${S.done.filter((x) => x.material_id === m.id).length} · ${fmtDay(m.created_at)}</p><div class="rowact"><a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(m.url)}">فتح</a><button class="btn btn--sm red" data-delmat="${m.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش محتوى.</p>'}</div></div>`;
  },
  task() {
    const open = S.task && S.tasks.find((t) => t.id === S.task);
    const detail = (t) => {
      const el = S.rows.filter((r) => (t.grp === 'all' || r.grade === t.grp) && (t.mode === 'all' || r.mode === t.mode));
      const subs = S.subs.filter((s) => s.task_id === t.id);
      const sent = el.filter((r) => subs.find((s) => s.booking_id === r.id));
      const missing = el.filter((r) => !subs.find((s) => s.booking_id === r.id));
      return `<div class="pcard pad"><h3>${esc(t.title)} <span class="dim">(${sent.length}/${el.length} سلّموا)</span></h3>${sent.map((r) => { const s = subs.find((x) => x.booking_id === r.id); return `<div class="sub"><b><span class="code mono">${esc(r.code)}</span> ${esc(r.full_name)}</b><p class="dim">${fmtD(s.submitted_at)}</p>${s.answer ? `<pre class="ans">${esc(s.answer)}</pre>` : ''}${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener" class="ul mono" dir="ltr">${esc(s.link)}</a>` : ''}<div class="gr"><input name="score" type="number" min="0" max="${t.max_score}" placeholder="الدرجة / ${t.max_score}" value="${s.score ?? ''}" dir="ltr" class="mono" /><input name="fb" placeholder="تعليق" value="${esc(s.feedback || '')}" /><button class="btn btn--sm" data-grade2="${s.id}">حفظ</button></div></div>`; }).join('') || '<p class="dim">لسه محدش سلّم.</p>'}${missing.length ? `<p class="dim">لسه ماسلّموش: ${missing.map((r) => esc(r.code)).join('، ')}</p>` : ''}</div>`;
    };
    return `<div class="two2"><form class="pcard pad form" id="ftask"><h3>تاسك جديد</h3><label class="field"><span>العنوان</span><input name="title" required /></label><label class="field"><span>الوصف</span><textarea name="desc" rows="3"></textarea></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <div class="two"><label class="field"><span>آخر ميعاد</span><input name="due" type="datetime-local" dir="ltr" class="mono" /></label><label class="field"><span>الدرجة الكبرى</span><input name="max" type="number" value="10" min="1" dir="ltr" class="mono" /></label></div><button class="btn btn--block" type="submit">نشر التاسك</button></form>
    <div>${S.tasks.map((t) => { const n = S.subs.filter((s) => s.task_id === t.id); const pend = n.filter((s) => s.score === null).length; return `<article class="item"><div class="item__h"><b>${esc(t.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(t.grp, t.mode))}</span></div><p class="dim">${t.due_at ? 'آخر ميعاد ' + fmtD(t.due_at) + ' · ' : ''}${n.length} تسليم${pend ? ` · ${pend} مستني تصحيح` : ''}</p><div class="rowact"><button class="btn btn--sm" data-open="${t.id}">${S.task === t.id ? 'اقفل' : 'التسليمات'}</button><button class="btn btn--sm red" data-deltask="${t.id}">🗑</button></div></article>${S.task === t.id ? detail(t) : ''}`; }).join('') || '<p class="empty">لسه مفيش تاسكات.</p>'}</div></div>`;
  },
  ann() {
    return `<div class="two2"><form class="pcard pad form" id="fann"><h3>إعلان جديد</h3><label class="field"><span>العنوان</span><input name="title" required /></label><label class="field"><span>النص</span><textarea name="body" rows="4"></textarea></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <label class="chk"><input type="checkbox" name="pinned" /> <span>📌 ثبّته فوق</span></label><button class="btn btn--block" type="submit">نشر</button></form>
    <div>${S.anns.map((a) => `<article class="item ${a.pinned ? 'pin' : ''}"><div class="item__h"><b>${a.pinned ? '📌 ' : ''}${esc(a.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(a.grp, a.mode))}</span></div><p>${esc(a.body)}</p><div class="rowact"><button class="btn btn--sm" data-pin="${a.id}">${a.pinned ? 'فك التثبيت' : 'تثبيت'}</button><button class="btn btn--sm red" data-delann="${a.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش إعلانات.</p>'}</div></div>`;
  },
  att() {
    const list = S.rows.filter((r) => !S.agrade || r.grade === S.agrade).sort((a, b) => a.grade.localeCompare(b.grade) || a.seq - b.seq);
    const st = (id) => (S.att.find((x) => x.booking_id === id && x.day === S.day) || {}).status;
    const c = (s) => list.filter((r) => st(r.id) === s).length;
    return `<div class="toolbar"><input id="aday" type="date" value="${S.day}" dir="ltr" class="mono" /><select id="agrade"><option value="">كل المجموعات</option><option value="A" ${S.agrade === 'A' ? 'selected' : ''}>A</option><option value="B" ${S.agrade === 'B' ? 'selected' : ''}>B</option></select><button class="btn btn--sm" data-attall="1">الكل حاضر</button></div>
    <p class="dim">حاضر ${c('present')} · متأخر ${c('late')} · غايب ${c('absent')} · من ${list.length}</p>
    ${list.map((r) => `<div class="attrow"><span><b class="code mono">${esc(r.code)}</b> ${esc(r.full_name)} <small class="dim">${MODE_L[r.mode]}</small></span><div class="seg">${[['present', 'حاضر'], ['late', 'متأخر'], ['absent', 'غايب']].map(([k, l]) => `<button data-att="${r.id}|${k}" class="${st(r.id) === k ? 'on ' + k : ''}">${l}</button>`).join('')}</div></div>`).join('') || '<p class="empty">مفيش طلاب.</p>'}`;
  },
};
