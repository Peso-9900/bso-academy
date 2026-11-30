import { sb } from './supabase.js';
import { askConfirm, askPrompt } from './dialog.js';
import { mountResponsiveCard, downloadCard } from './card.js';
import { WM, esc, GL, MODE_L, fmtD, fmtDay, ytEmbed, toast, fmtSize, copyText } from './ui.js';
import { openQuizWA, openTaskWA, openSessWA } from './waquiz.js';
import { notifyStudents } from './push.js';
import { downloadCertPdf } from './cert.js';
import { mountScan, localDay } from './scan.js';
import { QB, mountQB, collectQB, resetQB, loadQB } from './qbuilder.js';
import { mountShell, unmountShell, tabBtn, IC, paintNews } from './shell.js';


const MB = 1048576;
async function uploadFile(file, say) {
  const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
  const base = crypto.randomUUID();
  const pub = (p) => sb.storage.from('materials').getPublicUrl(p).data.publicUrl;
  if (file.size <= 45 * MB) {
    say(`بيرفع ${fmtSize(file.size)}...`);
    const path = `${base}.${ext}`;
    const up = await sb.storage.from('materials').upload(path, file, { contentType: file.type || 'application/octet-stream' });
    if (up.error) throw new Error(up.error.message);
    return { url: pub(path), parts: null };
  }
  const CH = 32 * MB; const n = Math.ceil(file.size / CH); const parts = [];
  for (let i = 0; i < n; i++) {
    say(`بيرفع جزء ${i + 1} من ${n} (${fmtSize(file.size)})... متقفلش الصفحة`);
    let path = '';
    let ok = false, last = null;
    for (let t = 0; t < 3 && !ok; t++) {
      path = `${base}/part-${String(i).padStart(3, '0')}${t ? '-r' + t : ''}.bin`;
      const up = await sb.storage.from('materials').upload(path, file.slice(i * CH, Math.min(file.size, (i + 1) * CH)), { contentType: 'application/octet-stream' });
      if (up.error) last = up.error; else ok = true;
    }
    if (!ok) { if (parts.length) await sb.storage.from('materials').remove(parts.map((p) => decodeURIComponent(p.url.split('/materials/')[1]))); throw new Error(last.message); }
    parts.push({ url: pub(path), size: Math.min(CH, file.size - i * CH) });
  }
  return { url: parts[0].url, parts };
}
function parseQuiz(txt) {
  const out = []; const errs = [];
  txt.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).forEach((blk, bi) => {
    const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
    const q = lines.shift().replace(/^\d+[\.\-\)]\s*/, '');
    const opts = []; let a = -1; let e = '';
    lines.forEach((l) => {
      if (/^(شرح|ش|>)\s*[:：]?/.test(l) && !/^[-•]/.test(l)) { e = l.replace(/^(شرح|ش|>)\s*[:：]?\s*/, ''); return; }
      let t = l.replace(/^[-•*]\s*/, '');
      const right = /(\*|✓|✔)\s*$/.test(t);
      t = t.replace(/\s*(\*|✓|✔)\s*$/, '');
      if (right) a = opts.length;
      opts.push(t);
    });
    if (opts.length < 2) errs.push(`السؤال ${bi + 1}: محتاج اختيارين على الأقل`);
    else if (a < 0) errs.push(`السؤال ${bi + 1}: علّم الإجابة الصح بنجمة * في آخر الاختيار`);
    else out.push({ q, options: opts, a, e });
  });
  return { qs: out, errs };
}
const waPhone = (p) => '2' + String(p).replace(/^\+?2?/, '').replace(/^0?/, '0');
function reportData(r, month) {
  const inM = (d) => String(d || '').slice(0, 7) === month;
  const att = S.att.filter((x) => x.booking_id === r.id && inM(x.day));
  const pres = att.filter((x) => x.status === 'present').length, late = att.filter((x) => x.status === 'late').length, abs = att.filter((x) => x.status === 'absent').length;
  const tasksM = S.tasks.filter((t) => inM(t.created_at) && (t.grp === 'all' || t.grp === r.grade) && (t.mode === 'all' || t.mode === r.mode));
  const subs = S.subs.filter((x) => x.booking_id === r.id && tasksM.find((t) => t.id === x.task_id));
  const graded = subs.filter((x) => x.score !== null);
  const avg = graded.length ? Math.round(graded.reduce((a, x) => a + (x.score / (S.tasks.find((t) => t.id === x.task_id).max_score || 10)) * 100, 0) / graded.length) : null;
  const qa = S.qa.filter((x) => x.booking_id === r.id && inM(x.updated_at));
  const qavg = qa.length ? Math.round(qa.reduce((a, x) => a + (x.score / x.total) * 100, 0) / qa.length) : null;
  const pts = (S.pts.find((p) => p.booking_id === r.id) || {}).pts || 0;
  return { att: att.length, pres, late, abs, tasks: tasksM.length, sent: subs.length, avg, quizzes: qa.length, qavg, pts };
}
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function reportText(r, month, note) {
  const d = reportData(r, month); const [y, m] = month.split('-');
  const pct = d.att ? Math.round(((d.pres + d.late) / d.att) * 100) : null;
  const L = [`السلام عليكم ورحمة الله، ولي أمر الطالب/ـة ${r.full_name}`, `تقرير شهر ${MONTHS[+m - 1]} ${y} من كود بوي (الكود ${r.code}):`, ''];
  L.push(d.att ? `📅 الحضور: حضر ${d.pres + d.late} حصة من ${d.att} (${pct}%)${d.late ? `، منها ${d.late} متأخر` : ''}${d.abs ? `، وغاب ${d.abs}` : ''}` : '📅 الحضور: لسه مفيش حضور مسجّل في الشهر ده');
  L.push(d.tasks ? `📝 التاسكات: سلّم ${d.sent} من ${d.tasks}${d.avg !== null ? `، ومتوسط درجاته ${d.avg}%` : ''}` : '📝 التاسكات: مفيش تاسكات في الشهر ده');
  L.push(d.quizzes ? `🧠 الكويزات: حل ${d.quizzes}، بمتوسط ${d.qavg}%` : '🧠 الكويزات: لسه ماحلش كويزات');
  L.push(`⭐ نقاطه الإجمالية: ${d.pts}`);
  if (note && note.trim()) L.push('', `ملاحظة المدرّس: ${note.trim()}`);
  L.push('', 'مع تحيات Peso · كود بوي');
  return L.join('\n');
}

let BRAND = WM + '<small>BY PESO</small>';
const S = { rows: [], mats: [], tasks: [], subs: [], anns: [], att: [], done: [], tab: 'over', grade: '', mode: '', pf: '', q: '', task: null, day: localDay(), agrade: '', quizzes: [], qa: [], qs: [], mq: null, kb: [], sess: [], certs: [], settings: {}, chat: [], pts: [], cgrade: 'A', rmonth: new Date().toISOString().slice(0, 7), rnote: {} };

export async function renderAdmin(app, brand) {
  if (brand) BRAND = brand;
  document.body.classList.add('ac-mode');
  const { data } = await sb.auth.getSession();
  if (!data.session) return loginView(app);
  shell(app);
}

function loginView(app) {
  unmountShell();
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">${WM}</a><a href="#top" class="btn btn--sm">الموقع</a></nav>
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
  const [b, m, t, s, a, at, d, qz, qa, kb, se, ce, st, ch, pt, ex, ep, rp, qsub, pys] = await Promise.all([
    sb.from('bookings').select('id,code,grade,seq,full_name,phone,guardian_phone,created_at,mode,last_login,admin_note,chat_muted').order('seq', { ascending: false }),
    sb.from('materials').select('*').order('created_at', { ascending: false }),
    sb.from('tasks').select('*').order('created_at', { ascending: false }),
    sb.from('submissions').select('*'),
    sb.from('announcements').select('*').order('created_at', { ascending: false }),
    sb.from('attendance').select('*'),
    sb.from('material_done').select('*'),
    sb.from('quizzes').select('*').order('created_at', { ascending: false }),
    sb.from('quiz_attempts').select('*'),
    sb.from('kb_items').select('*').order('created_at', { ascending: false }),
    sb.from('class_sessions').select('*').order('starts_at', { ascending: true }),
    sb.from('certificates').select('*').order('issued_at', { ascending: false }),
    sb.from('site_settings').select('*'),
    sb.from('chat_messages').select('*').order('created_at', { ascending: false }).limit(200),
    sb.rpc('admin_points'),
    sb.from('exercises').select('*').order('stage').order('sort'),
    sb.from('exercise_progress').select('booking_id,exercise_id,lang,passed_at'),
    sb.from('roadmap_progress').select('*'),
    sb.from('quiz_subs').select('*'),
    sb.from('payments').select('id,status,amount,created_at,booking_id'),
  ]);
  const err = [b, m, t, s, a, at, d, qz, qa, kb, se, ce, st, ch, pt, ex, ep, rp, qsub, pys].find((x) => x.error);
  if (err) return err.error;
  const settings = {}; st.data.forEach((x) => { settings[x.key] = x.value; });
  Object.assign(S, { pys: pys.data, rows: b.data, mats: m.data, tasks: t.data, subs: s.data, anns: a.data, att: at.data, done: d.data, quizzes: qz.data, qa: qa.data, kb: kb.data, sess: se.data, certs: ce.data, settings, chat: ch.data, pts: pt.data, exs: ex.data, exp: ep.data, rmp: rp.data, qs: qsub.data });
  return null;
}

const manualEnded = (q) => q.ends_at && new Date(q.ends_at) <= new Date();
const pendingQuiz = () => S.quizzes.filter((q) => q.kind === 'manual' && manualEnded(q)).reduce((n, q) => n + S.qs.filter((x) => x.quiz_id === q.id && !x.graded_at).length, 0);
const pendingTask = () => S.subs.filter((x) => x.score === null || x.score === undefined).length;
const badgeN = (k) => k === 'quiz' ? pendingQuiz() : k === 'task' ? pendingTask() : k === 'pay' ? (S.pys || []).filter((x) => x.status === 'pending').length : (S.news && S.news[k]) || 0;
const badge = (k) => { const n = badgeN(k); return n ? ` <em class="bd">${n}</em>` : ''; };
const el4 = (r, g, m) => (g === 'all' || r.grade === g) && (m === 'all' || r.mode === m);
const pctOf = (sc, mx) => (sc === null || sc === undefined || !mx ? null : Math.round((sc / mx) * 100));
const gradeItems = () => [
  ...S.quizzes.map((q) => ({ id: q.id, kind: 'q', title: q.title, grp: q.grp, mode: q.mode, at: q.created_at, get: (r) => { if (q.kind === 'manual') { const x = S.qs.find((y) => y.quiz_id === q.id && y.booking_id === r.id); return x && x.graded_at ? pctOf(x.score, q.max_score) : null; } const a = S.qa.find((y) => y.quiz_id === q.id && y.booking_id === r.id); return a ? pctOf(a.score, a.total) : null; } })),
  ...S.tasks.map((t) => ({ id: t.id, kind: 't', title: t.title, grp: t.grp, mode: t.mode, at: t.created_at, get: (r) => { const x = S.subs.find((y) => y.task_id === t.id && y.booking_id === r.id); return x ? pctOf(x.score, t.max_score) : null; } })),
].sort((a, b) => new Date(a.at) - new Date(b.at));
const MQEX = `اشرح الفرق بين المتغير والثابت | 5
اكتب كود بايثون بيطبع الأرقام من 1 لـ 10 | 10
إيه فايدة الـ loop؟ | 5`;
function parseManual(txt) {
  const out = []; txt.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => {
    const m = l.match(/^(.*?)\s*\|\s*(\d+(?:\.\d+)?)\s*$/); const q = (m ? m[1] : l).replace(/^\d+[\.\-\)]\s*/, '').trim(); const pts = m ? +m[2] : 1;
    if (q) out.push({ q, pts });
  });
  return out;
}
const csvDl = (name, rows) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); };
const TABS = [['over', 'نظرة عامة'], ['pay', '💳 المدفوعات'], ['stu', 'الطلاب'], ['mat', 'المحتوى'], ['task', 'التاسكات'], ['quiz', 'كويزات'], ['grades', '📊 الدرجات'], ['kb', 'المكتبة'], ['cls', 'الحصص'], ['chat', 'الشات'], ['proj', '🚀 المعرض'], ['forum', '💬 المنتدى'], ['rep', 'تقارير وشهادات'], ['ex', 'تمارين الكود'], ['ann', 'الإعلانات'], ['scan', '📷 مسح الحضور'], ['att', 'الحضور'], ['site', 'الموقع']];
const grpOpts = (v = 'all') => ['all', 'A', 'B'].map((g) => `<option value="${g}" ${g === v ? 'selected' : ''}>${{ all: 'كل المجموعات', A: 'A · أولى', B: 'B · تانية' }[g]}</option>`).join('');
const modeOpts = (v = 'all') => ['all', 'center', 'online'].map((g) => `<option value="${g}" ${g === v ? 'selected' : ''}>${{ all: 'سنتر + أونلاين', center: 'سنتر بس', online: 'أونلاين بس' }[g]}</option>`).join('');
const tag = (g, m) => `${g === 'all' ? 'الكل' : g}${m !== 'all' ? ' · ' + MODE_L[m] : ''}`;

async function shell(app) {
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">${WM}</a><div class="navr"><a class="btn btn--sm swp" id="tostu" href="#/student">🎓 طالب</a><button class="btn btn--sm" id="backup">💾 نسخة احتياطية</button><button class="btn btn--sm" id="refresh">⟳</button><button class="btn btn--sm" id="logout">خروج</button></div></nav>
  <div class="acwrap wide shell"><div class="tabs" id="tabs"></div><div id="pane"><div class="skel" aria-label="loading"><i></i><i></i><i></i></div></div></div>
  <div class="modal" id="modal" hidden><div class="modal__box"><button class="modal__x" id="mx">×</button><div class="cardstage" id="mstage"></div><div class="success__actions"><button class="btn" id="mdl">⬇ تنزيل الكارت</button></div></div></div>
  <div class="modal" id="rmodal" hidden><div class="modal__box rbox"><button class="modal__x" id="rx">×</button><div class="pcard pad" id="rbody"></div></div></div>`;
  const pane = document.getElementById('pane');
  mountShell(document.getElementById('tabs'), ['over', 'stu', 'pay', 'task'], { over: 'نظرة عامة', stu: 'الطلاب', pay: 'المدفوعات', task: 'التاسكات' });
  const err = await loadAll();
  if (err) { if (/JWT|PGRST30/.test(err.message + err.code)) { await sb.auth.signOut(); return loginView(app); } pane.innerHTML = `<p class="empty">error: ${esc(err.message)}</p>`; return; }
  const draw = () => { document.getElementById('tabs').innerHTML = TABS.map(([k, l]) => tabBtn(k, l, k === S.tab, badge(k))).join(''); if (pane._scan) { pane._scan.stop(); pane._scan = null; } pane.innerHTML = V[S.tab](); if (S.tab === 'quiz') { const qb = pane.querySelector('#qbox'); if (qb) mountQB(qb); } if (S.tab === 'pay') import('./pay.js').then((m) => m.mountAdminPay(pane, () => S.tab, S)); if (S.tab === 'proj' || S.tab === 'forum') import('./community.js').then((m) => m.mountAdmin(S.tab, pane, () => S.tab)); if (S.tab === 'scan') pane._scan = mountScan(pane.querySelector('#scanroot'), { S, sb }); };
  const paintA = () => paintNews(Object.fromEntries(TABS.map(([k]) => [k, badgeN(k)])), null, '#bbar [data-t]');
  const seenKeys = { stu: ['bookings', 'created_at'], forum: ['forum_posts', 'created_at'], proj: ['projects', 'created_at'] };
  const loadNews = async () => {
    try {
      const r = await sb.from('site_settings').select('value').eq('key', 'admin_seen').maybeSingle(); let sv = r.data && r.data.value;
      const nowI = new Date().toISOString(); if (!sv) { sv = { stu: nowI, forum: nowI, proj: nowI }; await sb.from('site_settings').upsert({ key: 'admin_seen', value: sv, updated_at: nowI }); }
      S.seenAt = sv; const nn = {};
      await Promise.all(Object.entries(seenKeys).map(async ([k, [tb, col]]) => { let q = sb.from(tb).select('id', { count: 'exact', head: true }).gt(col, sv[k] || nowI); if (tb === 'forum_posts') q = q.not('booking_id', 'is', null); const { count } = await q; nn[k] = count || 0; }));
      S.news = nn;
    } catch { /* badges are optional */ }
    const el = document.getElementById('tabs'); if (el) { el.innerHTML = TABS.map(([k, l]) => tabBtn(k, l, k === S.tab, badge(k))).join(''); } paintA();
  };
  const markSeen = async (k) => {
    if (!seenKeys[k] || !S.news || !S.news[k]) return;
    S.news[k] = 0; S.seenAt = { ...(S.seenAt || {}), [k]: new Date().toISOString() };
    await sb.from('site_settings').upsert({ key: 'admin_seen', value: S.seenAt, updated_at: new Date().toISOString() });
  };
  clearInterval(window.__admNewsT); window.__admNewsT = setInterval(() => { if (!document.hidden && document.getElementById('tabs')) loadNews(); }, 60000);
  setTimeout(loadNews, 300);
  const reload = async () => { const y = scrollY; const e = await loadAll(); if (e) toast(e.message, true); draw(); scrollTo(0, y); };
  document.getElementById('tabs').onclick = (e) => { const bt = e.target.closest('[data-t]'); const t = bt && bt.dataset.t; if (t) { S.tab = t; markSeen(t); draw(); paintA(); } };
  pane.addEventListener('click', (e) => { const g = e.target.closest('[data-gt]'); if (g) { S.tab = g.dataset.gt; draw(); scrollTo(0, 0); } });
  document.getElementById('refresh').onclick = reload;
  document.getElementById('logout').onclick = async () => { await sb.auth.signOut(); loginView(app); };
  document.getElementById('mx').onclick = () => { document.getElementById('modal').hidden = true; };
  document.getElementById('backup').onclick = doBackup;
  document.getElementById('rx').onclick = () => { document.getElementById('rmodal').hidden = true; };
  document.getElementById('rmodal').onclick = (e) => { if (e.target.id === 'rmodal') e.currentTarget.hidden = true; };
  document.getElementById('modal').onclick = (e) => { if (e.target.id === 'modal') e.currentTarget.hidden = true; };
  const pushOn = (title, body, f, tab) => notifyStudents({ title, body, grp: f.grp.value, mode: f.mode.value, tab });
  const pubT = async (p, ok) => { const r = await guard(p, ok); if (r && S.tasks[0]) { const t = S.tasks[0]; notifyStudents({ title: 'تاسك جديد: ' + t.title, body: t.due_at ? 'آخر ميعاد ' + fmtD(t.due_at) : 'ادخل شوفه', grp: t.grp, mode: t.mode, tab: 'tasks' }); openTaskWA(t, S.rows); } return r; };
  const pubQ = async (p, ok) => { const r = await guard(p, ok); if (r && S.quizzes[0]) { const q = S.quizzes[0]; notifyStudents({ title: 'كويز جديد: ' + q.title, body: q.kind === 'manual' && q.starts_at ? 'بيفتح ' + fmtD(q.starts_at) : 'متاح تحله دلوقتي', grp: q.grp, mode: q.mode, tab: 'quiz' }); openQuizWA(q, S.rows); } return r; };
  const guard = async (p, ok) => { const { error } = await p; if (error) { toast(error.message, true); return false; } if (ok) toast(ok); await reload(); return true; };

  pane.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; const pos = e.target.selectionStart; draw(); const q = document.getElementById('q'); q.focus(); q.setSelectionRange(pos, pos); } });
  pane.addEventListener('click', async (e) => {
    const b = e.target.closest('button,[data-task-open]'); if (!b) return; const d = b.dataset;
    if (d.fg !== undefined) { S.grade = d.fg; draw(); }
    else if (d.fm !== undefined) { S.mode = d.fm; draw(); }
    else if (d.fp !== undefined) { S.pf = d.fp; draw(); }
    else if (d.card) { const r = S.rows.find((x) => x.id === d.card); document.getElementById('modal').hidden = false; const mc = mountResponsiveCard(document.getElementById('mstage'), { ...r, guardian_phone: r.guardian_phone }, BRAND); document.getElementById('mdl').onclick = () => downloadCard(mc.node(), r.code); }
    else if (d.del) { const r = S.rows.find((x) => x.id === d.del); if ((await askConfirm(`حذف ${r.full_name} (${r.code})؟ هيتمسح معاه تسليماته وحضوره. الكود مش هيتعاد.`))) guard(sb.from('bookings').delete().eq('id', r.id), 'اتحذف'); }
    else if (d.free) { const m = S.mats.find((x) => x.id === d.free); guard(sb.from('materials').update({ free: !m.free }).eq('id', m.id), m.free ? 'بقى مدفوع' : 'بقى مجاني ✓'); }
    else if (d.freelesson !== undefined) { const n = +d.freelesson; const g = S.mats.filter((m) => (m.lesson || 0) === n); const to = !g.every((m) => m.free); guard(sb.from('materials').update({ free: to }).in('id', g.map((m) => m.id)), to ? 'الدرس بقى مجاني ✓' : 'الدرس بقى مدفوع'); }
    else if (d.delmat) { if ((await askConfirm('حذف المحتوى ده؟'))) { const m = S.mats.find((x) => x.id === d.delmat); const urls = (m.parts && m.parts.length ? m.parts.map((p) => p.url) : [m.url]).filter((u) => u.includes('/storage/v1/object/public/materials/')); if (urls.length) await sb.storage.from('materials').remove(urls.map((u) => decodeURIComponent(u.split('/materials/')[1]))); guard(sb.from('materials').delete().eq('id', m.id), 'اتحذف'); } }
    else if (d.deltask) { if ((await askConfirm('حذف التاسك وكل التسليمات؟'))) { const tt = S.tasks.find((x) => x.id === d.deltask); if (tt && tt.att_path) sb.storage.from('task-files').remove([tt.att_path]); guard(sb.from('tasks').delete().eq('id', d.deltask), 'اتحذف'); } }
    else if (d.viewatt) { const tt = S.tasks.find((x) => x.id === d.viewatt); const w = window.open('', '_blank'); const { data: u, error } = await sb.storage.from('task-files').createSignedUrl(tt.att_path, 300); if (error) { w && w.close(); return toast('مقدرتش أفتح الملف', true); } if (w) w.location = u.signedUrl; else location.href = u.signedUrl; }
    else if (d.viewfile) { const x = S.subs.find((y) => y.id === d.viewfile); const w = window.open('', '_blank'); const { data: u, error } = await sb.storage.from('submissions').createSignedUrl(x.file_path, 300); if (error) { w && w.close(); return toast('مقدرتش أفتح الملف', true); } if (w) w.location = u.signedUrl; else location.href = u.signedUrl; }
    else if (d.delann) guard(sb.from('announcements').delete().eq('id', d.delann), 'اتحذف');
    else if (d.pin) { const a = S.anns.find((x) => x.id === d.pin); guard(sb.from('announcements').update({ pinned: !a.pinned }).eq('id', a.id)); }
    else if (d.open) {
      S.task = S.task === d.open ? null : d.open; draw();
      if (S.task) { const ids = S.subs.filter((x) => x.task_id === S.task && !x.viewed_at && !x.file_path).map((x) => x.id); if (ids.length) { const t0 = new Date().toISOString(); sb.from('submissions').update({ viewed_at: t0 }).in('id', ids).then((r) => { if (!r.error) { S.subs.forEach((x) => { if (ids.includes(x.id)) x.viewed_at = t0; }); draw(); } }); } }
    }
    else if (d.grade2) { const box = b.closest('.sub'); const score = box.querySelector('[name=score]').value; guard(sb.from('submissions').update({ score: score === '' ? null : +score, feedback: box.querySelector('[name=fb]').value, graded_at: score === '' ? null : new Date().toISOString() }).eq('id', d.grade2), 'اتحفظ'); }
    else if (d.att) { const [id, st] = d.att.split('|'); const ex = S.att.find((x) => x.booking_id === id && x.day === S.day); const p = ex && ex.status === st ? sb.from('attendance').delete().eq('id', ex.id) : sb.from('attendance').upsert({ booking_id: id, day: S.day, status: st }, { onConflict: 'booking_id,day' }); guard(p); }
    else if (d.attall) { const list = S.rows.filter((r) => !S.agrade || r.grade === S.agrade); guard(sb.from('attendance').upsert(list.map((r) => ({ booking_id: r.id, day: S.day, status: 'present' })), { onConflict: 'booking_id,day' }), 'الكل حاضر'); }
    else if (d.mq) { S.mq = S.mq === d.mq ? null : d.mq; draw(); }
    else if (d.mgrade) { const box = b.closest('.sub'); const score = box.querySelector('[name=score]').value; const q = S.quizzes.find((x) => x.id === box.dataset.quiz); if (score !== '' && (+score < 0 || +score > +q.max_score)) return toast('الدرجة لازم تبقى من 0 لـ ' + q.max_score, true); guard(sb.from('quiz_subs').update({ score: score === '' ? null : +score, feedback: box.querySelector('[name=fb]').value, graded_at: score === '' ? null : new Date().toISOString() }).eq('id', d.mgrade), 'اتحفظ'); }
    else if (d.mcsv) { const q = S.quizzes.find((x) => x.id === d.mcsv); csvDl(`quiz-${q.title}.csv`, [['code', 'name', 'submitted_at', 'score', 'max', 'feedback']].concat(S.rows.filter((r) => el4(r, q.grp, q.mode)).map((r) => { const x = S.qs.find((y) => y.quiz_id === q.id && y.booking_id === r.id); return [r.code, r.full_name, x ? x.submitted_at : '', x && x.graded_at ? x.score : '', q.max_score, x ? x.feedback || '' : '']; }))); }
    else if (d.gcsv !== undefined) { const its = gradeItems(); const rows = S.rows.filter((r) => !S.agrade || r.grade === S.agrade); csvDl('peso-gradebook.csv', [['code', 'name', ...its.map((i) => i.title + ' (%)'), 'average (%)']].concat(rows.map((r) => { const v = its.map((i) => (el4(r, i.grp, i.mode) ? i.get(r) : null)); const ok = v.filter((x) => x !== null); return [r.code, r.full_name, ...v.map((x) => (x === null ? '' : x)), ok.length ? Math.round(ok.reduce((a, x) => a + x, 0) / ok.length) : '']; }))); }
    else if (d.getfile) {
      const x = S.subs.find((y) => y.id === d.getfile); b.disabled = true;
      const { data: u, error } = await sb.storage.from('submissions').createSignedUrl(x.file_path, 300, { download: x.file_name || true });
      b.disabled = false; if (error) return toast('مقدرتش أفتح الملف: ' + error.message, true);
      const a = document.createElement('a'); a.href = u.signedUrl; a.download = x.file_name || ''; document.body.appendChild(a); a.click(); a.remove();
      if (!x.viewed_at) { const t0 = new Date().toISOString(); const r = await sb.from('submissions').update({ viewed_at: t0 }).eq('id', x.id); if (!r.error) { x.viewed_at = t0; draw(); } }
    }
    else if (d.editquiz) { const q = S.quizzes.find((x) => x.id === d.editquiz); const n = S.qa.filter((a) => a.quiz_id === q.id).length; if (n && !(await askConfirm(`${n} طالب حلّوا الكويز ده. لو غيّرت الأسئلة، درجاتهم القديمة هتفضل زي ما هي. تكمّل؟`, { title: 'الكويز اتحل قبل كده', icon: '⚠️', ok: 'كمّل التعديل', danger: false }))) return; loadQB(q); draw(); const f = pane.querySelector('#fquiz'); f.title.value = q.title; f.desc.value = q.description || ''; f.lesson.value = q.lesson || ''; f.max.value = q.max_score || 20; f.grp.value = q.grp; f.mode.value = q.mode; f.kind.disabled = true; f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (d.qcancel) { resetQB(); draw(); }
    else if (d.twa) { const t = S.tasks.find((x) => x.id === d.twa); if (t) openTaskWA(t, S.rows); }
    else if (d.qwa) { const q = S.quizzes.find((x) => x.id === d.qwa); if (q) openQuizWA(q, S.rows); }
    else if (d.delquiz) { if ((await askConfirm('حذف الكويز ونتايجه؟'))) guard(sb.from('quizzes').delete().eq('id', d.delquiz), 'اتحذف'); }
    else if (d.delex) { if ((await askConfirm('حذف التمرين ده (وتقدّم الطلاب فيه)؟'))) guard(sb.from('exercises').delete().eq('id', d.delex), 'اتحذف'); }
    else if (d.delkb) guard(sb.from('kb_items').delete().eq('id', d.delkb), 'اتحذف');
    else if (d.delcls) { if (await askConfirm('حذف الحصة دي؟')) guard(sb.from('class_sessions').delete().eq('id', d.delcls), 'اتحذف'); }
    else if (d.ecls) { S.ecls = d.ecls; draw(); document.getElementById('fcls')?.scrollIntoView({ block: 'center' }); }
    else if (d.cclsx) { S.ecls = null; draw(); }
    else if (d.dupcls) { const x = S.sess.find((y) => y.id === d.dupcls); if (x) { const n = new Date(x.starts_at); n.setDate(n.getDate() + 7); const { id, created_at, ...rest } = x; guard(sb.from('class_sessions').insert({ ...rest, starts_at: n.toISOString() }), 'اتنسخت لأسبوع بعده ✓'); } }
    else if (d.clswa) { const x = S.sess.find((y) => y.id === d.clswa); if (x) openSessWA(x, S.rows); }
    else if (d.delchat) guard(sb.from('chat_messages').delete().eq('id', d.delchat), 'اتحذفت');
    else if (d.mute) { const r = S.rows.find((x) => x.id === d.mute); guard(sb.from('bookings').update({ chat_muted: !r.chat_muted }).eq('id', r.id), r.chat_muted ? 'اتفتح الشات للطالب' : 'اتكتم الطالب'); }
    else if (d.cg) { S.cgrade = d.cg; draw(); }
    else if (d.cert) { const r = S.rows.find((x) => x.id === d.cert); const course = (await askPrompt(`اسم الكورس اللي ${r.full_name} أتمّه؟`, 'كورس البرمجة من الصفر', { title: 'إصدار شهادة', icon: '🎓', ok: 'أصدر الشهادة', cancel: 'إلغاء', danger: false })); if (course === null) return; guard(sb.from('certificates').insert({ booking_id: r.id, course: course.trim() }), 'اتصدرت الشهادة ✓'); }
    else if (d.certdl) { const c = S.certs.find((x) => x.id === d.certdl); const r = S.rows.find((x) => x.id === c.booking_id); b.disabled = true; try { await downloadCertPdf({ ...c, name: r.full_name }); } catch { toast('حصلت مشكلة', true); } b.disabled = false; }
    else if (d.delcert) { if ((await askConfirm('حذف الشهادة؟'))) guard(sb.from('certificates').delete().eq('id', d.delcert), 'اتحذفت'); }
    else if (d.rep) {
      const r = S.rows.find((x) => x.id === d.rep); const box = document.getElementById('rbody'); document.getElementById('rmodal').hidden = false;
      const paint = () => { const txt = reportText(r, S.rmonth, S.rnote[r.id] || ''); box.innerHTML = `<h3>تقرير ${esc(r.full_name)} · ${S.rmonth}</h3><p class="dim">ده مجرد مسودة جاهزة. الموقع مابيبعتش حاجة لأي حد. انسخها وابعتها إنت لولي الأمر.</p><textarea id="rnote" rows="2" placeholder="ملاحظة تضيفها (اختياري)">${esc(S.rnote[r.id] || '')}</textarea><textarea id="rtxt" rows="11" class="rtxt">${esc(txt)}</textarea><div class="rowact"><button class="btn" id="rcopy">نسخ النص</button><a class="btn btn--sm" id="rwa" target="_blank" rel="noopener" href="https://wa.me/${waPhone(r.guardian_phone)}?text=${encodeURIComponent(txt)}">فتح واتساب ولي الأمر</a></div>`; };
      paint();
      box.oninput = (ev) => { if (ev.target.id === 'rnote') { S.rnote[r.id] = ev.target.value; const t = reportText(r, S.rmonth, ev.target.value); document.getElementById('rtxt').value = t; document.getElementById('rwa').href = `https://wa.me/${waPhone(r.guardian_phone)}?text=${encodeURIComponent(t)}`; } else if (ev.target.id === 'rtxt') document.getElementById('rwa').href = `https://wa.me/${waPhone(r.guardian_phone)}?text=${encodeURIComponent(ev.target.value)}`; };
      box.onclick = async (ev) => { if (ev.target.id === 'rcopy') toast(await copyText(document.getElementById('rtxt').value) ? 'اتنسخ ✓' : 'مقدرتش أنسخ', false); };
    }
    else if (d.csv) {
      const lines = [['code', 'name', 'year', 'mode', 'phone', 'guardian_phone', 'booked_at'].join(',')].concat(S.rows.map((r) => [r.code, r.full_name, GL[r.grade], MODE_L[r.mode], r.phone, r.guardian_phone, r.created_at].map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'peso-students.csv'; a.click();
    }
  });
  pane.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.mode) guard(sb.from('bookings').update({ mode: t.value }).eq('id', t.dataset.mode), 'اتغير');
    else if (t.id === 'aday') { S.day = t.value; draw(); }
    else if (t.id === 'rmonth') { S.rmonth = t.value || S.rmonth; draw(); }
    else if (t.id === 'agrade') { S.agrade = t.value; draw(); }
  });
  pane.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    try {
      if (f.id === 'fmat') {
        let url = f.url.value.trim(); const kind = f.kind.value;
        let parts = null, size = null, filename = null;
        if (kind === 'note') {
          const file = f.file.files[0];
          if (file) {
            if (file.size > 900 * MB) return toast('الملف أكبر من 900MB. قسّمه لملفين.', true);
            try { const r = await uploadFile(file, (t) => { if (btn) btn.textContent = t; }); url = r.url; parts = r.parts; size = file.size; filename = file.name; } catch (er) { return toast('الرفع فشل: ' + er.message, true); }
          }
        }
        if (!url) return toast('ارفع ملف أو حط لينك', true);
        if (kind === 'video' && !ytEmbed(url)) return toast('حط لينك يوتيوب صحيح', true);
        if (await guard(sb.from('materials').insert({ kind, title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, url, lesson: +f.lesson.value || 0, parts, size_bytes: size, filename, free: !!f.free.checked }), 'اتضاف ✓')) pushOn('محتوى جديد: ' + f.title.value.trim(), kind === 'video' ? 'فيديو جديد على كود بوي' : 'مذكرة جديدة على كود بوي', f, 'home');
      } else if (f.id === 'ftask') {
        const tf = f.tfile && f.tfile.files[0]; let att = {};
        if (tf) {
          if (!/^(application\/pdf|image\/(png|jpeg|webp|gif))$/.test(tf.type)) return toast('الملف لازم يكون PDF أو صورة (PNG/JPG/WEBP)', true);
          if (tf.size > 10 * 1048576) return toast('الملف أكبر من 10MB', true);
          if (btn) btn.textContent = 'بيرفع الملف...';
          const ext = tf.type === 'application/pdf' ? 'pdf' : tf.type.split('/')[1].replace('jpeg', 'jpg'); const path = `${crypto.randomUUID()}.${ext}`;
          const up = await sb.storage.from('task-files').upload(path, tf, { contentType: tf.type });
          if (up.error) return toast('رفع الملف فشل: ' + up.error.message, true);
          att = { att_path: path, att_name: tf.name.slice(0, 200), att_size: tf.size, att_type: tf.type };
        }
        await pubT(sb.from('tasks').insert({ title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, max_score: +f.max.value || 10, due_at: f.due.value ? new Date(f.due.value).toISOString() : null, ...att }), 'اتضاف ✓');
      } else if (f.id === 'fquiz' && f.kind.value === 'manual') {
        const qs = parseManual(f.qtext.value); if (!qs.length) return toast('اكتب سؤال واحد على الأقل', true);
        if (!f.starts.value || !f.ends.value) return toast('حدد وقت البداية والنهاية', true);
        const st = new Date(f.starts.value), en = new Date(f.ends.value); if (en <= st) return toast('النهاية لازم تبقى بعد البداية', true);
        await pubQ(sb.from('quizzes').insert({ title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, lesson: +f.lesson.value || 0, questions: qs, kind: 'manual', starts_at: st.toISOString(), ends_at: en.toISOString(), max_score: +f.max.value || qs.reduce((a, x) => a + x.pts, 0) }), `اتنشر ✓ (${qs.length} سؤال)`);
      } else if (f.id === 'fquiz') {
        const { qs, err } = collectQB(); if (err) return toast(err, true);
        const row = { title: f.title.value.trim(), description: f.desc.value.trim(), grp: f.grp.value, mode: f.mode.value, lesson: +f.lesson.value || 0, questions: qs, max_score: +f.max.value > 0 ? +f.max.value : 20 };
        const wasEdit = QB.editId;
        const ok = wasEdit ? await guard(sb.from('quizzes').update(row).eq('id', wasEdit), `اتحفظ ✓ (${qs.length} سؤال)`) : await pubQ(sb.from('quizzes').insert(row), `اتنشر ✓ (${qs.length} سؤال)`);
        if (ok) { resetQB(); draw(); }
      } else if (f.id === 'fex') {
        const { tests, errs } = parseTests(f.tests.value); if (errs.length) return toast(errs[0], true); if (!tests.length) return toast('اكتب اختبار واحد على الأقل', true);
        const langs = ['python', 'javascript'].filter((l) => f['l_' + l].checked); if (!langs.length) return toast('اختار لغة واحدة على الأقل', true);
        const starter = {}; if (f.sp.value.trim()) starter.python = f.sp.value; if (f.sj.value.trim()) starter.javascript = f.sj.value;
        await guard(sb.from('exercises').insert({ title: f.title.value.trim(), stage: +f.stage.value, pts: +f.pts.value || 10, body: f.body.value.trim(), hint: f.hint.value.trim(), langs, starter, tests, grp: f.grp.value, mode: f.mode.value, sort: 50 }), 'اتضاف التمرين ✓');
      } else if (f.id === 'fkb') {
        const kind = f.kind.value;
        if (kind === 'snippet' && !f.code.value.trim()) return toast('حط الكود', true);
        if (kind === 'qa' && !f.body.value.trim()) return toast('اكتب الإجابة', true);
        await guard(sb.from('kb_items').insert({ kind, title: f.title.value.trim(), body: f.body.value.trim(), code: kind === 'snippet' ? f.code.value : '', lang: f.lang.value.trim(), grp: f.grp.value, mode: f.mode.value }), 'اتضاف ✓');
      } else if (f.id === 'fcls') {
        if (!f.at.value) return toast('اختار الميعاد', true);
        const durM = Math.max(10, +f.dur.value || 90); const st0 = new Date(f.at.value).getTime(); const eid = S.ecls;
        if (!eid && st0 < Date.now() && !(await askConfirm('الميعاد ده فات. تضيفه كده؟'))) return;
        const clash = S.sess.find((x) => x.id !== eid && (x.grp === 'all' || f.grp.value === 'all' || x.grp === f.grp.value) && (x.mode === 'all' || f.mode.value === 'all' || x.mode === f.mode.value) && st0 < new Date(x.starts_at).getTime() + (x.duration_min || 90) * 60000 && st0 + durM * 60000 > new Date(x.starts_at).getTime());
        if (clash && !(await askConfirm('فيه حصة تانية في نفس الوقت (' + clash.title + '). تكمّل برضه؟'))) return;
        if (eid) { const ok = await guard(sb.from('class_sessions').update({ title: f.title.value.trim(), grp: f.grp.value, mode: f.mode.value, starts_at: new Date(f.at.value).toISOString(), duration_min: durM, link: f.link.value.trim(), place: f.place.value.trim(), note: f.note.value.trim() }).eq('id', eid), 'اتعدلت ✓'); if (ok) { S.ecls = null; draw(); } return; }
        const weeks = Math.max(1, Math.min(26, +f.weeks.value || 1)); const rows = [];
        for (let i = 0; i < weeks; i++) { const d0 = new Date(f.at.value); d0.setDate(d0.getDate() + 7 * i); rows.push({ title: f.title.value.trim(), grp: f.grp.value, mode: f.mode.value, starts_at: d0.toISOString(), duration_min: +f.dur.value || 90, link: f.link.value.trim(), place: f.place.value.trim(), note: f.note.value.trim() }); }
        await guard(sb.from('class_sessions').insert(rows), weeks > 1 ? `اتضافت ${weeks} حصص ✓` : 'اتضافت ✓');
      } else if (f.id === 'fchat') {
        const v = f.m.value.trim(); if (!v) return;
        const ok = await guard(sb.from('chat_messages').insert({ grp: S.cgrade, author: 'Peso', is_teacher: true, body: v }));
        if (ok) { f.m.value = ''; }
      } else if (f.id === 'fbanner') {
        await guard(sb.from('site_settings').upsert({ key: 'banner', value: { on: f.on.checked, text: f.text.value.trim(), link: f.link.value.trim() }, updated_at: new Date().toISOString() }), 'اتحفظ ✓ (بيظهر في الموقع والبوابة)');
      } else if (f.id === 'fpub') {
        const lines = (v) => v.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split('|').map((x) => x.trim()));
        const val = {
          about: f.about.value.trim(),
          courses: lines(f.courses.value).map(([title, desc, meta]) => ({ title: title || '', desc: desc || '', meta: meta || '' })),
          groups: lines(f.groups.value).map(([name, when, mode]) => ({ name: name || '', when: when || '', mode: mode || '' })),
          prices: lines(f.prices.value).map(([label, price, note]) => ({ label: label || '', price: price || '', note: note || '' })),
          faq: lines(f.faq.value).map(([q, a]) => ({ q: q || '', a: a || '' })),
        };
        await guard(sb.from('site_settings').upsert({ key: 'public', value: val, updated_at: new Date().toISOString() }), 'اتحفظ ✓ (صفحة الكورسات اتحدّثت)');
      } else if (f.id === 'fann') {
        if (await guard(sb.from('announcements').insert({ title: f.title.value.trim(), body: f.body.value.trim(), grp: f.grp.value, mode: f.mode.value, pinned: f.pinned.checked }), 'اتنشر ✓')) pushOn(f.title.value.trim(), f.body.value.trim(), f, 'home');
      }
    } finally { if (btn) { btn.disabled = false; btn.textContent = f.id === 'fmat' ? 'إضافة' : btn.textContent; } }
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
    const pp = (S.pys || []).filter((x) => x.status === 'pending').length; const pq = pendingQuiz(), pt = pendingTask();
    const todo = [['pay', IC.pay, 'دفعات مستنية مراجعتك', pp], ['quiz', IC.quiz, 'كويزات محتاجة تصحيح', pq], ['task', IC.task, 'تسليمات محتاجة تصحيح', pt]].filter((x) => x[3] > 0);
    const attn = todo.length ? `<div class="attn"><h3>محتاج انتباهك</h3><div class="attn__g">${todo.map(([k, i, l, n]) => `<button type="button" class="attn__i" data-gt="${k}"><span class="ti">${i}</span><span>${l}</span><b class="mono">${n}</b></button>`).join('')}</div></div>` : '<div class="attn attn--ok"><b>كله تمام ✅</b> مفيش حاجة مستنية مراجعتك دلوقتي.</div>';
    return `${attn}<div class="kpis">${kpi('إجمالي الطلاب', r.length, 'y')}${kpi('مدفوعات مستنية', (S.pys || []).filter((x) => x.status === 'pending').length, 'p')}${kpi('إيرادات مقبولة (ج)', (S.pys || []).filter((x) => x.status === 'approved').reduce((a, x) => a + Number(x.amount), 0).toLocaleString('en'), 'g')}${kpi('A · أولى', a, 'p')}${kpi('B · تانية', b, 'b')}${kpi('أونلاين', on, 'g')}${kpi('سنتر', r.length - on)}${kpi('حجوزات النهاردة', r.filter((x) => new Date(x.created_at).toDateString() === today).length)}${kpi('تسليمات مستنية تصحيح', pend, pend ? 'p' : '')}${kpi('حضور اليوم المحدد', lastAtt.length)}</div><p class="dim bkinfo" id="bkinfo" data-noic></p>
    <div class="two2"><div class="pcard pad"><h3>آخر الحجوزات</h3><ul class="list">${recent || '<li class="dim">لسه مفيش.</li>'}</ul></div>
    <div class="pcard pad"><h3>الأكاديمية</h3><ul class="list"><li>${S.mats.filter((m) => m.kind === 'note').length} مذكرة · ${S.mats.filter((m) => m.kind === 'video').length} فيديو</li><li>${S.tasks.length} تاسك · ${S.subs.length} تسليم</li><li>${S.anns.length} إعلان</li></ul><p class="dim">الدفع (فودافون/اتصالات/أورنج كاش): هيتضاف بعدين.</p></div></div>`;
  },
  stu() {
    const t = S.q.trim().toLowerCase();
    const pst = (id) => { const ps = (S.pys || []).filter((x) => x.booking_id === id); return ps.some((x) => x.status === 'approved') ? 'ok' : ps.some((x) => x.status === 'pending') ? 'wait' : 'none'; };
    const list = S.rows.filter((r) => (!S.grade || r.grade === S.grade) && (!S.mode || r.mode === S.mode) && (!S.pf || pst(r.id) === S.pf) && (!t || [r.full_name, r.phone, r.guardian_phone, r.code].join(' ').toLowerCase().includes(t)));
    const wa = (p) => { const n = String(p || '').replace(/\D/g, '').replace(/^0/, '20'); return n.length > 8 ? `<a class="wal" href="https://wa.me/${n}" target="_blank" rel="noopener" title="واتساب">💬</a>` : ''; };
    const payB = (id) => { const ps = (S.pys || []).filter((x) => x.booking_id === id); return ps.some((x) => x.status === 'approved') ? '<span class="pill st-approved">مدفوع</span>' : ps.some((x) => x.status === 'pending') ? '<span class="pill st-pending">مستني</span>' : '<span class="dim">-</span>'; };
    const seg = (key, cur, items) => `<div class="seg">${items.map(([v, l]) => `<button data-${key}="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const prog = (id) => { const dn = S.done.filter((x) => x.booking_id === id).length; const sn = S.subs.filter((x) => x.booking_id === id).length; return `${dn}م · ${sn}ت`; };
    return `<div class="toolbar"><input id="q" placeholder="ابحث بالاسم أو الرقم أو الكود..." value="${esc(S.q)}" />${seg('fg', S.grade, [['', 'الكل'], ['A', 'A'], ['B', 'B']])}${seg('fm', S.mode, [['', 'الكل'], ['center', 'سنتر'], ['online', 'أونلاين']])}${seg('fp', S.pf, [['', 'كل الدفع'], ['ok', 'مدفوع'], ['wait', 'مستني'], ['none', 'لسه']])}<button class="btn btn--sm" data-csv="1">⬇ CSV</button></div>
    <p class="dim">${list.length} طالب</p>
    <div class="tablewrap"><table class="tbl"><thead><tr><th>الكود</th><th>الاسم</th><th>النوع</th><th>تليفونه</th><th>ولي الأمر</th><th>الدفع</th><th>تقدمه</th><th>آخر دخول</th><th></th></tr></thead><tbody>${list.map((r) => `<tr><td><span class="code mono">${esc(r.code)}</span></td><td>${esc(r.full_name)}</td><td><select data-mode="${r.id}"><option value="center" ${r.mode === 'center' ? 'selected' : ''}>سنتر</option><option value="online" ${r.mode === 'online' ? 'selected' : ''}>أونلاين</option></select></td><td class="mono" dir="ltr">${esc(r.phone)} ${wa(r.phone)}</td><td class="mono" dir="ltr">${esc(r.guardian_phone)} ${wa(r.guardian_phone)}</td><td>${payB(r.id)}</td><td class="mono">${prog(r.id)}</td><td class="dim">${r.last_login ? fmtD(r.last_login) : '-'}</td><td class="rowact"><button class="btn btn--sm" data-card="${r.id}">كارت</button><button class="btn btn--sm red" data-del="${r.id}">🗑</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">مفيش طلاب.</td></tr>'}</tbody></table></div>`;
  },
  mat() {
    const freeBar = () => { const ls = [...new Set(S.mats.map((m) => m.lesson || 0))].sort((a, b) => a - b); if (!S.mats.length) return ''; return `<div class="pcard pad freebar"><h3>🆓 المحتوى المجاني</h3><p class="dim">المحتوى مقفول على اللي مدفعش، إلا اللي تعلّمه مجاني. دوس على زرار في الدرس يقلب كل محتواه مرة واحدة، أو اقلب كل حاجة لوحدها تحت.</p><div class="rowact">${ls.map((n) => { const g = S.mats.filter((m) => (m.lesson || 0) === n); const all = g.every((m) => m.free); return `<button class="btn btn--sm ${all ? 'on' : ''}" data-freelesson="${n}">${n ? 'درس ' + n : 'من غير درس'}: ${all ? '🆓 مجاني ✓' : '🔒 مدفوع'}</button>`; }).join('')}</div></div>`; };
    return `<div class="two2"><form class="pcard pad form" id="fmat"><h3>إضافة محتوى</h3>
    <label class="field"><span>النوع</span><select name="kind" onchange="this.form.file.parentElement.hidden=this.value!=='note'"><option value="note">مذكرة (PDF)</option><option value="video">فيديو يوتيوب</option><option value="link">لينك</option></select></label>
    <label class="field"><span>العنوان</span><input name="title" required /></label>
    <label class="field"><span>وصف (اختياري)</span><input name="desc" /></label>
    <label class="field"><span>رقم الدرس (اختياري)</span><input name="lesson" type="number" min="0" dir="ltr" class="mono" /></label>
    <label class="field"><span>ملف المذكرة (أي حجم لحد 900MB)</span><input name="file" type="file" accept="application/pdf,image/*,.zip,.rar,.pptx,.docx,.txt" /></label>
    <label class="field"><span>لينك (يوتيوب غير مدرج، أو لينك)</span><input name="url" dir="ltr" class="mono" placeholder="https://..." /></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <label class="chk"><input type="checkbox" name="free" /> <span>🆓 مجاني (يتفتح لكل الطلاب حتى لو مدفعوش)</span></label>
    <button class="btn btn--block" type="submit">إضافة</button></form>
    <div>${freeBar()}${S.mats.map((m) => `<article class="item"><div class="item__h"><b>${m.kind === 'note' ? '📄' : m.kind === 'video' ? '🎬' : '🔗'} ${esc(m.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(m.grp, m.mode))}</span>${m.lesson ? `<span class="sticker mono" dir="ltr">L${m.lesson}</span>` : ''}${m.free ? '<span class="sticker freebadge">🆓 مجاني</span>' : ''}</div>${m.description ? `<p class="dim">${esc(m.description)}</p>` : ''}<p class="dim">شافه/خلصه ${S.done.filter((x) => x.material_id === m.id).length} · ${fmtDay(m.created_at)}</p><div class="rowact"><button class="btn btn--sm ${m.free ? 'on' : ''}" data-free="${m.id}">${m.free ? '🆓 مجاني ✓ (دوس يبقى مدفوع)' : '🔒 مدفوع (دوس يبقى مجاني)'}</button><a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(m.url)}">فتح</a><button class="btn btn--sm red" data-delmat="${m.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش محتوى.</p>'}</div></div>`;
  },
  task() {
    const open = S.task && S.tasks.find((t) => t.id === S.task);
    const detail = (t) => {
      const el = S.rows.filter((r) => (t.grp === 'all' || r.grade === t.grp) && (t.mode === 'all' || r.mode === t.mode));
      const subs = S.subs.filter((s) => s.task_id === t.id);
      const sent = el.filter((r) => subs.find((s) => s.booking_id === r.id));
      const missing = el.filter((r) => !subs.find((s) => s.booking_id === r.id));
      return `<div class="pcard pad"><h3>${esc(t.title)} <span class="dim">(${sent.length}/${el.length} سلّموا)</span></h3>${sent.map((r) => { const s = subs.find((x) => x.booking_id === r.id); return `<div class="sub"><b><span class="code mono">${esc(r.code)}</span> ${esc(r.full_name)}</b> ${s.viewed_at ? '<span class="sticker mono" dir="ltr">👁 SEEN</span>' : '<span class="sticker s4 mono" dir="ltr">NEW</span>'}${t.due_at && new Date(s.submitted_at) > new Date(t.due_at) ? ' <span class="sticker bad mono" dir="ltr">LATE</span>' : ''}<p class="dim">${fmtD(s.submitted_at)}</p>${s.file_path ? `<div class="rowact"><button class="btn btn--sm" data-viewfile="${s.id}">عرض</button><button class="btn btn--sm" data-getfile="${s.id}">📎 ${esc(s.file_name || 'الملف')} (${fmtSize(s.file_size)})</button></div>` : ''}${s.answer ? `<pre class="ans">${esc(s.answer)}</pre>` : ''}${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener" class="ul mono" dir="ltr">${esc(s.link)}</a>` : ''}<div class="gr"><input name="score" type="number" min="0" max="${t.max_score}" placeholder="الدرجة / ${t.max_score}" value="${s.score ?? ''}" dir="ltr" class="mono" /><input name="fb" placeholder="تعليق" value="${esc(s.feedback || '')}" /><button class="btn btn--sm" data-grade2="${s.id}">حفظ</button></div></div>`; }).join('') || '<p class="dim">لسه محدش سلّم.</p>'}${missing.length ? `<p class="dim">لسه ماسلّموش: ${missing.map((r) => esc(r.code)).join('، ')}</p>` : ''}</div>`;
    };
    return `<div class="two2"><form class="pcard pad form" id="ftask"><h3>تاسك جديد</h3><label class="field"><span>العنوان</span><input name="title" required /></label><label class="field"><span>الوصف</span><textarea name="desc" rows="3"></textarea></label><label class="field filepick"><span>ورقة التاسك (اختياري): PDF أو صورة، لحد 10MB</span><input type="file" name="tfile" accept="application/pdf,image/png,image/jpeg,image/webp,image/gif" /></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <div class="two"><label class="field"><span>آخر ميعاد</span><input name="due" type="datetime-local" dir="ltr" class="mono" /></label><label class="field"><span>الدرجة الكبرى</span><input name="max" type="number" value="10" min="1" dir="ltr" class="mono" /></label></div><button class="btn btn--block" type="submit">نشر التاسك</button></form>
    <div>${S.tasks.map((t) => { const n = S.subs.filter((s) => s.task_id === t.id); const pend = n.filter((s) => s.score === null).length; return `<article class="item"><div class="item__h"><b>${esc(t.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(t.grp, t.mode))}</span></div><p class="dim">${t.due_at ? 'آخر ميعاد ' + fmtD(t.due_at) + ' · ' : ''}${n.length} تسليم${pend ? ` · ${pend} مستني تصحيح` : ''}</p>${t.att_path ? `<p class="dim">📎 ${esc(t.att_name || 'ورقة التاسك')} (${fmtSize(t.att_size)})</p>` : ''}<div class="rowact">${t.att_path ? `<button class="btn btn--sm" data-viewatt="${t.id}">عرض الورقة</button>` : ''}<button class="btn btn--sm" data-open="${t.id}">${S.task === t.id ? 'اقفل' : 'التسليمات'}</button><button class="btn btn--sm" data-twa="${t.id}">📲 واتساب</button><button class="btn btn--sm red" data-deltask="${t.id}">🗑</button></div></article>${S.task === t.id ? detail(t) : ''}`; }).join('') || '<p class="empty">لسه مفيش تاسكات.</p>'}</div></div>`;
  },
  ann() {
    return `<div class="two2"><form class="pcard pad form" id="fann"><h3>إعلان جديد</h3><label class="field"><span>العنوان</span><input name="title" required /></label><label class="field"><span>النص</span><textarea name="body" rows="4"></textarea></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <label class="chk"><input type="checkbox" name="pinned" /> <span>📌 ثبّته فوق</span></label><button class="btn btn--block" type="submit">نشر</button></form>
    <div>${S.anns.map((a) => `<article class="item ${a.pinned ? 'pin' : ''}"><div class="item__h"><b>${a.pinned ? '📌 ' : ''}${esc(a.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(a.grp, a.mode))}</span></div><p>${esc(a.body)}</p><div class="rowact"><button class="btn btn--sm" data-pin="${a.id}">${a.pinned ? 'فك التثبيت' : 'تثبيت'}</button><button class="btn btn--sm red" data-delann="${a.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش إعلانات.</p>'}</div></div>`;
  },
  scan() { return '<div id="scanroot"></div>'; },
  proj() { return ''; },
  pay() { return ''; },
  forum() { return ''; },
  att() {
    const list = S.rows.filter((r) => !S.agrade || r.grade === S.agrade).sort((a, b) => a.grade.localeCompare(b.grade) || a.seq - b.seq);
    const st = (id) => (S.att.find((x) => x.booking_id === id && x.day === S.day) || {}).status;
    const c = (s) => list.filter((r) => st(r.id) === s).length;
    return `<div class="toolbar"><input id="aday" type="date" value="${S.day}" dir="ltr" class="mono" /><select id="agrade"><option value="">كل المجموعات</option><option value="A" ${S.agrade === 'A' ? 'selected' : ''}>A</option><option value="B" ${S.agrade === 'B' ? 'selected' : ''}>B</option></select><button class="btn btn--sm" data-attall="1">الكل حاضر</button></div>
    <p class="dim">حاضر ${c('present')} · متأخر ${c('late')} · غايب ${c('absent')} · من ${list.length}</p>
    ${list.map((r) => `<div class="attrow"><span><b class="code mono">${esc(r.code)}</b> ${esc(r.full_name)} <small class="dim">${MODE_L[r.mode]}</small></span><div class="seg">${[['present', 'حاضر'], ['late', 'متأخر'], ['absent', 'غايب']].map(([k, l]) => `<button data-att="${r.id}|${k}" class="${st(r.id) === k ? 'on ' + k : ''}">${l}</button>`).join('')}</div></div>`).join('') || '<p class="empty">مفيش طلاب.</p>'}`;
  },
};

const QEX = `إيه ناتج 2 + 2 في بايثون؟
- 3
- 4 *
- 22
شرح: الجمع الحسابي بيطلع 4

أنهي دالة بتطبع في بايثون؟
- print() *
- echo()
- write()`;
const sfx = (s, k, d = '') => (S.settings[s] || {})[k] ?? d;
Object.assign(V, {
  quiz() {
    const detail = (q) => {
      const rows = S.rows.filter((r) => el4(r, q.grp, q.mode)); const subs = S.qs.filter((x) => x.quiz_id === q.id);
      if (!manualEnded(q)) return `<div class="pcard pad"><p class="dim">🔒 الإجابات هتظهر لك بعد الميعاد (${fmtD(q.ends_at)}). لحد دلوقتي ${subs.length} من ${rows.length} سلّموا.</p></div>`;
      const gr = subs.filter((x) => x.graded_at); const sc = gr.map((x) => pctOf(x.score, q.max_score));
      const stat = gr.length ? ` · متوسط ${Math.round(sc.reduce((a, x) => a + x, 0) / sc.length)}% · أعلى ${Math.max(...gr.map((x) => +x.score))} · أقل ${Math.min(...gr.map((x) => +x.score))}` : '';
      const sent = rows.filter((r) => subs.find((x) => x.booking_id === r.id)); const miss = rows.filter((r) => !subs.find((x) => x.booking_id === r.id));
      return `<div class="pcard pad"><h3>${esc(q.title)} <span class="dim">(${subs.length}/${rows.length} سلّموا · ${gr.length} اتصحح${stat})</span></h3><div class="rowact"><button class="btn btn--sm" data-mcsv="${q.id}">⬇ CSV الدرجات</button></div>
      ${sent.map((r) => { const x = subs.find((y) => y.booking_id === r.id); return `<div class="sub" data-quiz="${q.id}"><b><span class="code mono">${esc(r.code)}</span> ${esc(r.full_name)}</b> ${x.graded_at ? '<span class="sticker ok mono" dir="ltr">GRADED</span>' : ''}<p class="dim">${fmtD(x.submitted_at)}</p>${q.questions.map((qq, i) => `<div class="qrev"><b>${i + 1}. ${esc(qq.q)} <small class="dim">(${qq.pts})</small></b><pre class="ans">${esc((x.answers || [])[i] || '—')}</pre></div>`).join('')}<div class="gr"><input name="score" type="number" step="0.5" min="0" max="${q.max_score}" placeholder="الدرجة / ${q.max_score}" value="${x.score ?? ''}" dir="ltr" class="mono" /><input name="fb" placeholder="تعليق" value="${esc(x.feedback || '')}" /><button class="btn btn--sm" data-mgrade="${x.id}">حفظ</button></div></div>`; }).join('') || '<p class="dim">محدش سلّم.</p>'}
      ${miss.length ? `<p class="dim">ماسلّموش: ${miss.map((r) => esc(r.code)).join('، ')}</p>` : ''}</div>`;
    };
    const stt = (q) => { const n = Date.now(); return n < new Date(q.starts_at) ? '🔒 لسه ما بدأش' : n <= new Date(q.ends_at) ? '🟢 مفتوح' : '⏹ اتقفل'; };
    return `<div class="two2"><form class="pcard pad form" id="fquiz" data-aex="${esc(QEX)}" data-mex="${esc(MQEX)}"><h3>${QB.editId ? '✏️ تعديل كويز' : 'كويز جديد'}</h3>
    <label class="field"><span>النوع</span><select name="kind" onchange="const m=this.value==='manual',f=this.form;document.getElementById('mqf').hidden=!m;document.getElementById('qtextwrap').hidden=!m;document.getElementById('qbwrap').hidden=m;f.qtext.value=f.dataset.mex;f.qtext.placeholder=f.dataset.mex"><option value="auto">اختيارات (بيتصحح لوحده)</option><option value="manual">مقالي (إنت اللي بتصححه، بميعاد بداية ونهاية)</option></select></label>
    <label class="field"><span>العنوان</span><input name="title" required /></label><label class="field"><span>وصف (اختياري)</span><input name="desc" /></label>
    <label class="field"><span>رقم الدرس (اختياري)</span><input name="lesson" type="number" min="0" dir="ltr" class="mono" /></label>
    <label class="field"><span>الدرجة النهائية للكويز (أي رقم: 5 أو 10 أو 20...)</span><input name="max" type="number" min="1" max="1000" step="any" value="20" dir="ltr" class="mono" required /></label>
    <div id="mqf" hidden><div class="two"><label class="field"><span>بيبدأ</span><input name="starts" type="datetime-local" dir="ltr" class="mono" /></label><label class="field"><span>بيقفل (الإجابات بتوصلك بعده)</span><input name="ends" type="datetime-local" dir="ltr" class="mono" /></label></div></div>
    <div id="qtextwrap" hidden><label class="field"><span>الأسئلة</span><textarea name="qtext" rows="8" placeholder="${esc(MQEX)}"></textarea></label>
    <p class="dim" id="qhint">سؤال في كل سطر، وبعده | وزنه. الدرجة النهائية بتتظبط على الرقم اللي كاتبه فوق. مثال: اشرح الـ loop | 5</p></div>
    <div id="qbwrap"><div id="qbox" class="qb"></div></div>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <button class="btn btn--block" type="submit">${QB.editId ? 'حفظ التعديل' : 'نشر الكويز'}</button>${QB.editId ? '<button class="btn btn--block" type="button" data-qcancel="1">إلغاء التعديل</button>' : ''}</form>
    <div>${S.quizzes.map((q) => {
    if (q.kind === 'manual') { const subs = S.qs.filter((x) => x.quiz_id === q.id); const un = subs.filter((x) => !x.graded_at).length; return `<article class="item"><div class="item__h"><b>📝 ${esc(q.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(q.grp, q.mode))}</span></div><p class="dim">${q.questions.length} سؤال · ${q.max_score} درجة · ${stt(q)}</p><p class="dim">${fmtD(q.starts_at)} ← ${fmtD(q.ends_at)} · ${subs.length} سلّم${manualEnded(q) && un ? ` · ${un} مستني تصحيح` : ''}</p><div class="rowact"><button class="btn btn--sm" data-mq="${q.id}">${S.mq === q.id ? 'اقفل' : 'الإجابات والتصحيح'}</button><button class="btn btn--sm" data-qwa="${q.id}">📲 واتساب</button><button class="btn btn--sm red" data-delquiz="${q.id}">🗑</button></div></article>${S.mq === q.id ? detail(q) : ''}`; }
    const at = S.qa.filter((a) => a.quiz_id === q.id); const avg = at.length ? Math.round(at.reduce((a, x) => a + (x.score / x.total) * 100, 0) / at.length) : null; return `<article class="item"><div class="item__h"><b>🧠 ${esc(q.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(q.grp, q.mode))}</span></div><p class="dim">${q.questions.length} سؤال · الدرجة النهائية ${q.max_score || 20} · ${at.length} طالب حلّه${avg !== null ? ` · متوسط ${avg}%` : ''}</p><div class="rowact"><button class="btn btn--sm" data-editquiz="${q.id}">✏️ تعديل الأسئلة</button><button class="btn btn--sm" data-qwa="${q.id}">📲 واتساب</button><button class="btn btn--sm red" data-delquiz="${q.id}">🗑</button></div></article>`; }).join('') || '<p class="empty">لسه مفيش كويزات.</p>'}</div></div>`;
  },
  grades() {
    const its = gradeItems(); const rows = S.rows.filter((r) => !S.agrade || r.grade === S.agrade).sort((a, b) => a.grade.localeCompare(b.grade) || a.seq - b.seq);
    const avgOf = (r) => { const v = its.filter((i) => el4(r, i.grp, i.mode)).map((i) => i.get(r)).filter((x) => x !== null); return v.length ? Math.round(v.reduce((a, x) => a + x, 0) / v.length) : null; };
    const cell = (v) => (v === null ? '<td class="na">·</td>' : `<td class="${v >= 85 ? 'g1' : v >= 50 ? 'g2' : 'g3'} mono">${v}</td>`);
    return `<div class="toolbar"><select id="agrade"><option value="">كل المجموعات</option><option value="A" ${S.agrade === 'A' ? 'selected' : ''}>A</option><option value="B" ${S.agrade === 'B' ? 'selected' : ''}>B</option></select><button class="btn btn--sm" data-gcsv="1">⬇ CSV دفتر الدرجات</button></div>
    <p class="dim">كل الدرجات بالنسبة المئوية. الخانة الفاضية (·) = لسه ماتصححتش أو ماسلّمش. المتوسط على اللي اتصحح بس.</p>
    <div class="gbwrap"><table class="gb"><thead><tr><th>الطالب</th>${its.map((i) => `<th title="${esc(i.title)}">${i.kind === 'q' ? '📝' : '📌'} ${esc(i.title.slice(0, 14))}</th>`).join('')}<th>المتوسط</th></tr></thead><tbody>${rows.map((r) => { const a = avgOf(r); return `<tr><th><span class="code mono">${esc(r.code)}</span> ${esc(r.full_name.split(' ').slice(0, 2).join(' '))}</th>${its.map((i) => (el4(r, i.grp, i.mode) ? cell(i.get(r)) : '<td class="na">-</td>')).join('')}<td class="avg mono">${a === null ? '·' : a + '%'}</td></tr>`; }).join('')}</tbody></table></div>${its.length ? '' : '<p class="empty">لسه مفيش كويزات أو تاسكات.</p>'}`;
  },
  kb() {
    return `<div class="two2"><form class="pcard pad form" id="fkb"><h3>إضافة للمكتبة</h3>
    <label class="field"><span>النوع</span><select name="kind" onchange="document.getElementById('kbcode').hidden=this.value!=='snippet'"><option value="qa">سؤال وإجابة (بنك الأسئلة)</option><option value="snippet">كود جاهز (Snippet)</option></select></label>
    <label class="field"><span>السؤال / عنوان الكود</span><input name="title" required /></label>
    <label class="field"><span>الإجابة / شرح</span><textarea name="body" rows="4"></textarea></label>
    <div id="kbcode" hidden><label class="field"><span>اللغة</span><input name="lang" dir="ltr" class="mono" placeholder="python / js / html" /></label><label class="field"><span>الكود</span><textarea name="code" rows="6" dir="ltr" class="mono"></textarea></label></div>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <button class="btn btn--block" type="submit">إضافة</button></form>
    <div>${S.kb.map((k) => `<article class="item"><div class="item__h"><b>${k.kind === 'qa' ? '❓' : '💻'} ${esc(k.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(k.grp, k.mode))}</span></div><p class="dim prewrap">${esc((k.kind === 'qa' ? k.body : k.code).slice(0, 160))}</p><div class="rowact"><button class="btn btn--sm red" data-delkb="${k.id}">🗑</button></div></article>`).join('') || '<p class="empty">المكتبة فاضية.</p>'}</div></div>`;
  },
  cls() {
    const p2 = (n) => String(n).padStart(2, '0'); const lv = (s) => { const d = new Date(s); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
    const e = S.ecls ? S.sess.find((x) => x.id === S.ecls) : null; const now = Date.now();
    const endOf = (x) => new Date(x.starts_at).getTime() + (x.duration_min || 90) * 60000;
    const rel = (x) => { const s = new Date(x.starts_at).getTime(); if (now >= s && now < endOf(x)) return ['شغالة دلوقتي', 'live']; if (now >= endOf(x)) return ['خلصت', 'done']; const m = Math.round((s - now) / 60000); return [m < 60 ? `بعد ${m} دقيقة` : m < 1440 ? `بعد ${Math.floor(m / 60)} ساعة` : `بعد ${Math.floor(m / 1440)} يوم`, 'soon']; };
    const card = (x) => { const [rt, rc] = rel(x); const st = new Date(x.starts_at); const day = st.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); const tm = (d) => d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
      return `<article class="item clsc ${rc}"><div class="item__h"><b>${esc(x.title)}</b><span class="sticker mono" dir="ltr">${esc(tag(x.grp, x.mode))}</span></div><p class="clsc__t"><span class="clsc__st ${rc}">${rt}</span> ${day} · ${tm(st)} إلى ${tm(new Date(endOf(x)))} (${x.duration_min} د)</p>${x.place ? `<p class="dim">المكان: ${esc(x.place)}</p>` : ''}${x.note ? `<p class="dim">${esc(x.note)}</p>` : ''}${x.link ? `<p class="dim mono" dir="ltr"><a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.link)}</a></p>` : ''}<div class="rowact"><button class="btn btn--sm" data-clswa="${x.id}">📲 واتساب</button><button class="btn btn--sm" data-ecls="${x.id}">✏️ تعديل</button><button class="btn btn--sm" data-dupcls="${x.id}">نسخ لأسبوع بعده</button><button class="btn btn--sm red" data-delcls="${x.id}">🗑</button></div></article>`; };
    const up = S.sess.filter((x) => endOf(x) >= now).sort((x, y) => new Date(x.starts_at) - new Date(y.starts_at));
    const past = S.sess.filter((x) => endOf(x) < now).sort((x, y) => new Date(y.starts_at) - new Date(x.starts_at));
    return `<div class="two2"><details class="clsnew pcard" ${e || innerWidth >= 900 ? 'open' : ''}><summary>${e ? 'تعديل الحصة' : '＋ حصة جديدة'}</summary><form class="pad form" id="fcls">
    <label class="field"><span>اسم الحصة</span><input name="title" required placeholder="مثلا: حصة المتغيرات" value="${e ? esc(e.title) : ''}" /></label>
    <div class="two"><label class="field"><span>الميعاد</span><input name="at" type="datetime-local" dir="ltr" class="mono" required value="${e ? lv(e.starts_at) : ''}" /></label><label class="field"><span>المدة (دقيقة)</span><input name="dur" type="number" value="${e ? e.duration_min : 90}" min="10" dir="ltr" class="mono" /></label></div>
    <label class="field"><span>لينك الأونلاين (Zoom/Meet) - بيظهر للطلاب قبلها بـ١٥ دقيقة</span><input name="link" dir="ltr" class="mono" placeholder="https://..." value="${e ? esc(e.link || '') : ''}" /></label>
    <label class="field"><span>المكان (للسنتر)</span><input name="place" value="${e ? esc(e.place || '') : ''}" /></label><label class="field"><span>ملاحظة</span><input name="note" value="${e ? esc(e.note || '') : ''}" /></label>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts(e ? e.grp : 'all')}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts(e ? e.mode : 'all')}</select></label></div>
    ${e ? '' : '<label class="field"><span>كرّرها كل أسبوع لمدة (أسابيع)</span><input name="weeks" type="number" value="1" min="1" max="26" dir="ltr" class="mono" /></label>'}
    <button class="btn btn--block" type="submit">${e ? 'حفظ التعديل' : 'إضافة'}</button>${e ? '<button class="btn btn--block" type="button" data-cclsx="1">إلغاء التعديل</button>' : ''}</form></details>
    <div><h3 class="clsh">الجاية (${up.length})</h3>${up.map(card).join('') || '<p class="empty">مفيش حصص جاية. ضيف حصة من الفورم.</p>'}${past.length ? `<details class="clspast"><summary>حصص فاتت (${past.length})</summary>${past.map(card).join('')}</details>` : ''}</div></div>`;
  },
  chat() {
    const list = S.chat.filter((m) => m.grp === S.cgrade);
    const byId = (id) => S.rows.find((r) => r.id === id);
    return `<div class="toolbar"><div class="seg">${['A', 'B'].map((g) => `<button data-cg="${g}" class="${S.cgrade === g ? 'on' : ''}">شات ${g}</button>`).join('')}</div></div>
    <form class="chat__in" id="fchat"><input name="m" maxlength="600" placeholder="رُد كـ Peso (بيظهر بتاج 👑)..." autocomplete="off" /><button class="btn btn--sm" type="submit">ابعت</button></form>
    ${list.map((m) => { const r = m.booking_id && byId(m.booking_id); return `<article class="item"><div class="item__h"><b>${m.is_teacher ? '👑 ' : ''}${esc(m.author)}${r ? ` <span class="code mono">${esc(r.code)}</span>` : ''}</b><span class="dim mono" dir="ltr">${fmtD(m.created_at)}</span></div><p class="prewrap">${esc(m.body)}</p><div class="rowact"><button class="btn btn--sm red" data-delchat="${m.id}">🗑 حذف</button>${r ? `<button class="btn btn--sm" data-mute="${r.id}">${r.chat_muted ? '🔊 فك الكتم' : '🔇 اكتم'}</button>` : ''}</div></article>`; }).join('') || '<p class="empty">لسه مفيش رسايل في الشات ده.</p>'}`;
  },
  rep() {
    const list = S.rows.slice().sort((a, b) => a.grade.localeCompare(b.grade) || a.seq - b.seq);
    return `<div class="toolbar"><label class="dim">الشهر:</label><input id="rmonth" type="month" value="${S.rmonth}" dir="ltr" class="mono" /></div>
    <p class="dim">التقرير مسودة جاهزة للنسخ. مفيش حاجة بتتبعت لأي طالب أو ولي أمر من الموقع.</p>
    <div class="tablewrap"><table class="tbl"><thead><tr><th>الكود</th><th>الاسم</th><th>حضور</th><th>تاسكات</th><th>كويز</th><th>نقاط</th><th></th></tr></thead><tbody>${list.map((r) => { const d = reportData(r, S.rmonth); return `<tr><td><span class="code mono">${esc(r.code)}</span></td><td>${esc(r.full_name)}</td><td class="mono">${d.att ? Math.round(((d.pres + d.late) / d.att) * 100) + '%' : '-'}</td><td class="mono">${d.sent}/${d.tasks}</td><td class="mono">${d.qavg !== null ? d.qavg + '%' : '-'}</td><td class="mono">${d.pts}</td><td class="rowact"><button class="btn btn--sm" data-rep="${r.id}">تقرير</button><button class="btn btn--sm" data-cert="${r.id}">🎓 شهادة</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">مفيش طلاب.</td></tr>'}</tbody></table></div>
    <h3 class="sec">الشهادات الصادرة (${S.certs.length})</h3>
    ${S.certs.map((c) => { const r = S.rows.find((x) => x.id === c.booking_id); return `<article class="item"><div class="item__h"><b>🎓 ${esc(r ? r.full_name : '?')}</b><span class="sticker mono" dir="ltr">${esc(c.serial)}</span></div><p class="dim">${esc(c.course)} · ${fmtDay(c.issued_at)}</p><div class="rowact"><button class="btn btn--sm" data-certdl="${c.id}">⬇ PDF</button><button class="btn btn--sm red" data-delcert="${c.id}">🗑</button></div></article>`; }).join('') || '<p class="empty">لسه مفيش شهادات.</p>'}`;
  },
  site() {
    const p = S.settings.public || {}; const L = (arr, f) => (arr || []).map(f).join('\n');
    return `<div class="two2"><div><form class="pcard pad form" id="fbanner"><h3>📣 إعلان أعلى الموقع</h3><p class="dim">شريط بيظهر فوق الصفحة الرئيسية وبوابة الطلاب وصفحة الكورسات.</p>
    <label class="chk"><input type="checkbox" name="on" ${sfx('banner', 'on', false) ? 'checked' : ''}/> <span>شغّل الإعلان</span></label>
    <label class="field"><span>النص</span><input name="text" maxlength="160" value="${esc(sfx('banner', 'text'))}" /></label>
    <label class="field"><span>لينك (اختياري)</span><input name="link" dir="ltr" class="mono" value="${esc(sfx('banner', 'link'))}" placeholder="https://..." /></label>
    <button class="btn btn--block" type="submit">حفظ</button></form>
    <p class="dim">صفحة الكورسات العامة: <a class="ul" href="#/courses" target="_blank">/#/courses</a></p></div>
    <form class="pcard pad form" id="fpub"><h3>🌐 صفحة الكورسات والأسعار</h3><p class="dim">النصوص دي تجريبية. عدّلها زي ما تحب. كل سطر = عنصر، والفاصل بينهم الخط العمودي |</p>
    <label class="field"><span>نبذة عن الأكاديمية</span><textarea name="about" rows="3">${esc(p.about || '')}</textarea></label>
    <label class="field"><span>الكورسات (عنوان | وصف | مدة)</span><textarea name="courses" rows="4">${esc(L(p.courses, (c) => `${c.title} | ${c.desc} | ${c.meta}`))}</textarea></label>
    <label class="field"><span>المجموعات والمواعيد (اسم | المواعيد | سنتر/أونلاين)</span><textarea name="groups" rows="3">${esc(L(p.groups, (c) => `${c.name} | ${c.when} | ${c.mode}`))}</textarea></label>
    <label class="field"><span>الأسعار (الباقة | السعر | ملاحظة)</span><textarea name="prices" rows="3">${esc(L(p.prices, (c) => `${c.label} | ${c.price} | ${c.note}`))}</textarea></label>
    <label class="field"><span>أسئلة شائعة (سؤال | إجابة)</span><textarea name="faq" rows="3">${esc(L(p.faq, (c) => `${c.q} | ${c.a}`))}</textarea></label>
    <button class="btn btn--block" type="submit">حفظ ونشر</button></form></div>`;
  },
});


function parseTests(txt) {
  const tests = [], errs = [];
  txt.split(/\n-{3,}\s*\n/).map((x) => x.trim()).filter(Boolean).forEach((blk, i) => {
    const k = blk.split('\n'); const idx = k.findIndex((l) => l.trim() === '=>');
    if (idx < 0) { errs.push(`الاختبار ${i + 1}: ناقص سطر => (فوقه المدخلات وتحته الناتج)`); return; }
    const out = k.slice(idx + 1).join('\n').trim(); if (!out) { errs.push(`الاختبار ${i + 1}: الناتج المتوقع فاضي`); return; }
    tests.push({ input: k.slice(0, idx).join('\n'), output: out });
  });
  return { tests, errs };
}
const BK = ['bookings', 'materials', 'material_done', 'tasks', 'submissions', 'announcements', 'attendance', 'quizzes', 'quiz_attempts', 'kb_items', 'class_sessions', 'certificates', 'site_settings', 'chat_messages', 'exercises', 'exercise_progress', 'roadmap_progress'];
async function doBackup() {
  const btn = document.getElementById('backup'); const old = btn.textContent; btn.disabled = true; btn.textContent = 'بيجهّز...';
  try {
    const out = { app: 'code-boy', exported_at: new Date().toISOString(), tables: {} };
    for (const t of BK) {
      let all = [], from = 0;
      for (;;) { const { data, error } = await sb.from(t).select('*').range(from, from + 999); if (error) throw new Error(t + ': ' + error.message); all = all.concat(data); if (data.length < 1000) break; from += 1000; }
      out.tables[t] = all;
    }
    const day = new Date().toISOString().slice(0, 10);
    const dl = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
    dl(`codeboy-backup-${day}.json`, new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    const cols = ['code', 'grade', 'full_name', 'phone', 'guardian_phone', 'mode', 'created_at'];
    const csv = '\ufeff' + [cols.join(',')].concat(out.tables.bookings.map((r) => cols.map((c) => '"' + String(r[c] ?? '').replace(/"/g, '""') + '"').join(','))).join('\n');
    setTimeout(() => dl(`codeboy-students-${day}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' })), 600);
    toast(`تم ✓ اتحفظ ${Object.values(out.tables).reduce((a, x) => a + x.length, 0)} سجل (ملف JSON وملف طلاب CSV)`);
  } catch (e) { toast('النسخة الاحتياطية فشلت: ' + e.message, true); }
  btn.disabled = false; btn.textContent = old;
}
Object.assign(V, {
  ex() {
    const stat = (e) => S.exp.filter((p) => p.exercise_id === e.id).length;
    return `<div class="two2"><form class="pcard pad form" id="fex"><h3>تمرين كود جديد (بيتصحح لوحده)</h3>
    <label class="field"><span>عنوان التمرين</span><input name="title" required /></label>
    <div class="two"><label class="field"><span>المرحلة</span><select name="stage">${[[1, '١ أول كود'], [2, '٢ متغيرات'], [3, '٣ شروط'], [4, '٤ تكرار'], [5, '٥ دوال ونصوص'], [6, '٦ مشروع']].map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><label class="field"><span>النقاط</span><input name="pts" type="number" value="10" min="1" dir="ltr" class="mono" /></label></div>
    <label class="field"><span>المطلوب (شرح للطالب)</span><textarea name="body" rows="3" required></textarea></label>
    <label class="field"><span>تلميح (اختياري)</span><input name="hint" /></label>
    <div class="two"><label class="chk"><input type="checkbox" name="l_python" checked /> <span>Python</span></label><label class="chk"><input type="checkbox" name="l_javascript" checked /> <span>JavaScript</span></label></div>
    <label class="field"><span>كود البداية بايثون (اختياري)</span><textarea name="sp" rows="3" dir="ltr" class="mono"></textarea></label>
    <label class="field"><span>كود البداية جافاسكريبت (اختياري)</span><textarea name="sj" rows="3" dir="ltr" class="mono"></textarea></label>
    <label class="field"><span>الاختبارات</span><textarea name="tests" rows="7" dir="ltr" class="mono" required placeholder="2\n3\n=>\n5\n---\n10\n-4\n=>\n6"></textarea></label>
    <p class="dim">كل اختبار: المدخلات (كل قيمة في سطر) ثم سطر فيه => ثم الناتج المتوقع. اختبارين بيفصل بينهم سطر ---. لو مفيش مدخلات سيب فوق => فاضي.</p>
    <div class="two"><label class="field"><span>المجموعة</span><select name="grp">${grpOpts()}</select></label><label class="field"><span>للمين</span><select name="mode">${modeOpts()}</select></label></div>
    <button class="btn btn--block" type="submit">إضافة التمرين</button></form>
    <div><p class="dim">فيه ${S.exs.length} تمرين جاهز (اتضافوا تلقائي). الطلاب بيحلّوهم من تاب "محرر الكود" وبياخدوا نقط لما الحل يطلع صح.</p>${S.exs.map((e) => `<article class="item"><div class="item__h"><b>🎯 ${esc(e.title)}</b><span class="sticker mono" dir="ltr">S${e.stage} · ${esc(tag(e.grp, e.mode))}</span></div><p class="dim">${e.tests.length} اختبار · ${e.pts} نقطة · حلّه ${stat(e)} طالب</p><div class="rowact"><button class="btn btn--sm red" data-delex="${e.id}">🗑</button></div></article>`).join('') || '<p class="empty">مفيش تمارين.</p>'}</div></div>`;
  },
});

let bkObs = null;
function bkFill() {
  const el = document.getElementById('bkinfo'); if (!el || el.dataset.f) return; el.dataset.f = '1';
  sb.from('backups').select('taken_at,rows_total').order('id', { ascending: false }).limit(1).then(({ data }) => {
    const x = data && data[0]; const e2 = document.getElementById('bkinfo'); if (!e2) return;
    e2.textContent = x ? `آخر نسخة احتياطية تلقائية: ${new Date(x.taken_at).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })} (${x.rows_total} سجل). بتتاخد لوحدها كل أسبوع وبنحتفظ بآخر 8.` : 'النسخ الاحتياطي التلقائي الأسبوعي شغال، لسه مفيش نسخة.';
  });
}
if (!bkObs) { bkObs = new MutationObserver(bkFill); bkObs.observe(document.documentElement, { childList: true, subtree: true }); }
