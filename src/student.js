import { aboutHTML } from './portfolio.js';
import { sb } from './supabase.js';
import { askConfirm, askPrompt } from './dialog.js';
const ATT = {};
import { playerHTML } from './vplayer.js';
import { pushCard, bindPush, resync } from './push.js';
import { WM, esc, GL, MODE_L, fmtD, fmtDay, ytEmbed, safeUrl, toast, fmtSize, copyText, bannerHTML, downloadParts } from './ui.js';
import { downloadCertPdf, certHTML } from './cert.js';
import { t } from './i18n.js';
import { controls, installBtn, installCard } from './pwa.js';
import { startCountdown, icsOf } from './community.js';
import { mountShell, unmountShell, tabBtn, IC, paintNews } from './shell.js';
let cdTimer = null;
const KEY = 'peso_student_token';
const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const nav = (right) => `<nav class="bnav"><a class="logo" href="#top">${WM}</a><div class="navr">${installBtn('btn btn--sm navinst')}${controls()}${right || ''}</div></nav>`;
let chatTimer = null;

export async function renderStudent(app) {
  unmountShell();
  document.body.classList.add('ac-mode');
  const tok = localStorage.getItem(KEY);
  if (!tok) return loginView(app);
  const { data, error } = await sb.rpc('student_data', { p_token: tok });
  if (data) { try { const r = await sb.rpc('student_task_files', { p_token: tok }); (r.data || []).forEach((x) => { ATT[x.task_id] = x; }); } catch { /* attachments are optional */ } }
  if (error) { localStorage.removeItem(KEY); return loginView(app); }
  portal(app, data, tok);
}

function loginView(app) {
  app.innerHTML = nav('<a href="#top" class="btn btn--sm">الرئيسية</a>') + `
  <div class="acwrap narrow"><div class="pcard"><div class="pcard__h green"><h2>بوابة الطلاب</h2><span class="sticker s4 mono" dir="ltr">LOGIN</span></div>
  <form class="form" id="sform" novalidate>
    <label class="field"><span>كود الحجز بتاعك</span><input name="code" dir="ltr" class="mono" placeholder="A1 أو B1" autocomplete="username" required /></label>
    <label class="field"><span>رقم تليفونك (اللي حجزت بيه)</span><input name="phone" dir="ltr" inputmode="tel" class="mono" placeholder="01XXXXXXXXX" autocomplete="tel" required /></label>
    <button class="btn btn--lg btn--block" type="submit"><span>دخول</span></button>
    <p class="err err--form" id="serr"></p>
    <p class="form__note">لسه ماحجزتش؟ <a href="#book" class="ul">احجز مكانك</a></p>
  </form></div></div>`;
  document.getElementById('sform').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget; const btn = f.querySelector('button'); btn.disabled = true;
    const { data, error } = await sb.rpc('student_login', { p_code: f.code.value.trim(), p_phone: toEn(f.phone.value).replace(/[\s-]/g, '') });
    btn.disabled = false;
    const er = document.getElementById('serr');
    if (error) { er.textContent = 'حصلت مشكلة في الاتصال. جرّب تاني.'; return; }
    if (data.error === 'locked') { er.textContent = 'محاولات كتير غلط. استنى ١٥ دقيقة وجرّب تاني.'; return; }
    if (data.error) { er.textContent = 'الكود أو الرقم مش مظبوط. راجع الكارت بتاعك.'; return; }
    localStorage.setItem(KEY, data.token); renderStudent(app);
  });
}

function portal(app, d, tok) {
  const me = d.me;
  const mats = d.materials, tasks = d.tasks;
  const doneN = mats.filter((m) => m.done).length;
  const subN = tasks.filter((t) => t.submitted_at).length;
  const total = mats.length + tasks.length;
  const pct = total ? Math.round(((doneN + subN) / total) * 100) : 0;
  const pts = d.points ?? 0, LVSTEP = 50, lv = Math.floor(pts / LVSTEP) + 1, into = pts % LVSTEP, LVN = ['مبتدئ', 'متحمّس', 'مبرمج صغير', 'محترف', 'هكر', 'أسطورة'];
  const att = d.attendance; const pres = att.filter((a) => a.status !== 'absent').length;
  clearInterval(chatTimer); clearInterval(window.__newsT);
  let news = { ...(d.news || {}) };
  const tabs = [['home', 'نظرة عامة'], ['path', 'طريقي'], ['code', 'محرر الكود'], ['notes', 'المذكرات'], ['videos', 'الفيديوهات'], ['tasks', 'التاسكات'], ['quiz', 'كويزات'], ['grades', 'درجاتي'], ['lib', 'المكتبة'], ['show', 'معرض المشاريع'], ['forum', 'المنتدى'], ['chat', 'الشات'], ['board', 'المتصدرين'], ['att', 'الحضور'], ['cert', 'شهاداتي'], ['pay', 'الدفع']];
  let tab = sessionStorage.getItem('peso_tab') || 'home';
  { const qt = (location.hash.match(/[?&]t=([a-z]+)/) || [])[1]; if (qt) { tab = qt; sessionStorage.setItem('peso_tab', qt); } }
  const heroHTML = `
    <section class="hello hero2 pcard">
      <i class="h2d h2d1"></i><i class="h2d h2d2"></i><i class="h2d h2d3"></i>
      <div class="h2-main">
        <div class="h2-av" aria-hidden="true">${esc([...me.name.trim()][0] || '?')}</div>
        <div class="h2-t"><span class="mono h2-code" dir="ltr">${esc(me.code)} · ${esc(MODE_L[me.mode])}</span>
          <h1>أهلا يا ${esc(me.name.split(' ')[0])} <svg class="h2-wave" viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-5.5a1.5 1.5 0 0 1 3 0V10m0-4a1.5 1.5 0 0 1 3 0v6.5m0-4.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L3 14.5a1.5 1.5 0 0 1 2.4-1.7L7 14"/></svg></h1>
          <p class="h2-sub">${GL[me.grade]} · مجموعة ${esc(me.grade)}</p>
          
        </div>
      </div>
      <div class="h2-chips"><span class="h2c c1"><svg viewBox="0 0 24 24" width="18" height="18" fill="#111" stroke="#111" stroke-width="1.5" stroke-linejoin="round"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg><b class="mono">${pts}</b> نقطة</span>${d.rank ? `<span class="h2c c2"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>الترتيب <b class="mono">#${d.rank}</b></span>` : ''}<span class="h2c c3"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>لفل <b class="mono">${lv}</b> · ${LVN[Math.min(lv - 1, LVN.length - 1)]}</span></div>
      <div class="h2-ring"><div class="ring" style="--p:${pct}"><b class="mono">${pct}%</b><small>تقدمك</small></div></div>
      <div class="h2-bars">
        <div class="h2-msg">${pct === 0 ? 'ابدأ أول خطوة النهاردة، وهتفرق معاك.' : pct < 40 ? 'بداية حلوة! كمّل وخلّي الحماس شغال.' : pct < 80 ? 'ماشي صح! قربت من خط النهاية.' : 'أسطورة! خلصت تقريبًا كل حاجة.'}</div>
        <div class="h2-bar"><span>اللفل الجاي <b class="mono">${into}/${LVSTEP}</b></span><i><u style="width:${Math.round((into / LVSTEP) * 100)}%"></u></i></div>
        <div class="h2-bar b2"><span>مواد خلصتها <b class="mono">${doneN}/${mats.length}</b></span><i><u style="width:${mats.length ? Math.round((doneN / mats.length) * 100) : 0}%"></u></i></div>
        <div class="h2-bar b3"><span>تاسكات سلّمتها <b class="mono">${subN}/${tasks.length}</b></span><i><u style="width:${tasks.length ? Math.round((subN / tasks.length) * 100) : 0}%"></u></i></div>
      </div>
    </section>
  `;
  app.innerHTML = nav('<a class="btn btn--sm swp" id="toadm" href="#/admin" hidden>🛠 أدمن</a><button class="btn btn--sm" id="out">خروج</button>') + bannerHTML(d.public && d.public.banner) + `
  <div class="acwrap shell">
    <div class="tabs" id="tabs">${tabs.map(([k, l]) => tabBtn(k, l, k === tab)).join('')}</div>
    <div id="pane"></div>
  </div>`;
  const pane = document.getElementById('pane');
  sb.auth.getSession().then(async ({ data: sd }) => { if (!sd || !sd.session) return; const r = await sb.rpc('is_admin'); const a = document.getElementById('toadm'); if (a && r.data === true) a.hidden = false; }).catch(() => {});
  mountShell(document.getElementById('tabs'), ['home', 'tasks', 'quiz', 'forum'], { home: 'نظرة عامة', tasks: 'التاسكات', quiz: 'كويزات', forum: 'المنتدى' });
  const lockMsg = () => me.locked ? '<div class="lockbn">🔒 المحتوى مقفول لحد ما الدفع يتقبل (اللي عليه علامة «مجاني» مفتوح ليك). <button class="btn btn--sm" data-go="pay">ادفع دلوقتي</button></div>' : '';
  const row = (m) => {
    const lk = me.locked && !m.free;
    const emb = m.kind === 'video' && !lk ? ytEmbed(m.url) : null;
    const fr = m.free && me.gate ? '<span class="sticker freebadge">🆓 مجاني</span>' : '';
    if (lk) return `<article class="item item--lock" data-id="${m.id}"><div class="item__h"><b>${m.kind === 'video' ? '🎬' : '📄'} ${esc(m.title)}</b>${m.lesson ? `<span class="sticker mono" dir="ltr">L${m.lesson}</span>` : ''}<span class="sticker lockbadge">🔒 مقفول</span></div>
      ${m.description ? `<p class="dim">${esc(m.description)}</p>` : ''}
      <div class="lockrow"><span>بيتفتح لما الدفع يتقبل</span><button class="btn btn--sm" data-go="pay">ادفع دلوقتي</button></div></article>`;
    return `<article class="item" data-id="${m.id}"><div class="item__h"><b>${esc(m.title)}</b>${m.lesson ? `<span class="sticker mono" dir="ltr">L${m.lesson}</span>` : ''}${fr}</div>
      ${m.description ? `<p class="dim">${esc(m.description)}</p>` : ''}
      ${emb ? playerHTML(emb.split('/embed/')[1], `<label class="chk"><input type="checkbox" data-done="${m.id}" ${m.done ? 'checked' : ''}/> <span>خلصت ده</span></label>`) : (m.parts && m.parts.length) ? `<button class="btn btn--sm" data-parts="${m.id}">⬇ نزّل المذكرة ${m.size_bytes ? '(' + fmtSize(m.size_bytes) + ')' : ''}</button><p class="dim partmsg" id="pm-${m.id}"></p>` : `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(m.url))}">${m.kind === 'note' ? '📄 افتح المذكرة' : '🔗 افتح اللينك'}${m.size_bytes ? ' (' + fmtSize(m.size_bytes) + ')' : ''}</a>`}
      ${emb ? '' : `<label class="chk"><input type="checkbox" data-done="${m.id}" ${m.done ? 'checked' : ''}/> <span>خلصت ده</span></label>`}</article>`;
  };
  const sessionCard = () => {
    const xs = (d.sessions || []).slice(0, 3); if (!xs.length) return '';
    return xs.map((x, i) => {
      const st = new Date(x.starts_at); const en = new Date(st.getTime() + x.duration_min * 60000); const now = new Date();
      const live = st <= now && now <= en; const soon = !live && st > now;
      return `<article class="item sess ${live ? 'live' : ''}"><div class="item__h"><b>🎥 ${live ? 'الحصة شغالة دلوقتي' : i === 0 ? 'الحصة الجاية' : 'حصة قادمة'}: ${esc(x.title)}</b><span class="sticker mono" dir="ltr">${live ? 'LIVE' : 'NEXT'}</span></div>
      <p>${fmtD(x.starts_at)} · ${x.duration_min} دقيقة${x.place ? ' · ' + esc(x.place) : ''}</p>${x.note ? `<p class="dim">${esc(x.note)}</p>` : ''}
      ${soon ? `<div class="cdbox"><small>باقي على الحصة</small><b class="cd mono" dir="ltr" data-cd="${x.starts_at}" ${x.has_link && !x.link ? `data-unlock="900"` : ''}></b></div>` : ''}
      <div class="rowact">${x.link ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(x.link))}">ادخل الحصة أونلاين ←</a>` : x.has_link ? '<p class="dim">🔒 لينك الحصة بيظهر هنا تلقائي قبل الميعاد بـ ١٥ دقيقة.</p>' : ''}${soon ? `<button class="btn btn--sm" data-ics="${x.id}">📅 ضيفها في الكالندر</button>` : ''}</div></article>`;
    }).join('');
  };
  let quizOpen = null; let quizRes = null;
  const mxOf = (q) => +q.max_score || 20; const scl = (q, v, t) => +((v / (t || 1)) * mxOf(q)).toFixed(2);
  const quizView = () => {
    const qs = d.quizzes || [];
    if (quizOpen) {
      const z = qs.find((q) => q.id === quizOpen);
      if (z.kind === 'manual') return manualView(z);
      if (quizRes) {
        return `<article class="item"><div class="item__h"><b>${esc(z.title)}</b><span class="sticker ok mono" dir="ltr">${scl(z, quizRes.score, quizRes.total)}/${mxOf(z)}</span></div>
        <p class="offc">${quizRes.attempts > 1 ? 'المحاولة دي للتدريب بس · ' : ''}🏅 الدرجة الرسمية (أول محاولة): <b class="mono" dir="ltr">${scl(z, quizRes.official, quizRes.official_total)}/${mxOf(z)}</b> <span class="dim">(${quizRes.score} من ${quizRes.total} إجابات صح)</span></p>
        <p>${quizRes.score === quizRes.total ? 'ممتاز! كله صح 🎉' : quizRes.score >= quizRes.total / 2 ? 'كويس! راجع الغلط وجرّب تاني.' : 'مفيش مشكلة، راجع الشرح وجرّب تاني.'}</p>
        ${z.questions.map((q, i) => { const r = quizRes.review[i]; const ok = r.picked === r.correct; return `<div class="qrev ${ok ? 'ok' : 'no'}"><b>${i + 1}. ${esc(q.q)}</b>${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="" loading="lazy" />` : ''}<p>${ok ? '✓ إجابتك صح: ' : '✗ إجابتك: ' + (r.picked >= 0 ? esc(q.options[r.picked]) : 'مفيش') + ' · الصح: '}<b>${esc(q.options[r.correct])}</b></p>${r.explain ? `<p class="dim">${esc(r.explain)}</p>` : ''}</div>`; }).join('')}
        <div class="rowact"><button class="btn btn--sm" data-qretry="${z.id}">جرّب تاني</button><button class="btn btn--sm" data-qback="1">رجوع</button></div></article>`;
      }
      return `<form class="item qform" data-qform="${z.id}"><div class="item__h"><b>${esc(z.title)}</b><span class="sticker mono" dir="ltr">${z.questions.length} Q</span></div>
        ${z.questions.map((q, i) => `<fieldset class="qq"><legend>${i + 1}. ${esc(q.q)}</legend>${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="" loading="lazy" />` : ''}${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}" /><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}
        <div class="rowact"><button class="btn" type="submit">سلّم الإجابات</button><button class="btn btn--sm" type="button" data-qback="1">رجوع</button></div></form>`;
    }
    return qs.map((q) => {
      if (q.kind === 'manual') {
        const st = mState(q);
        const chip = st === 'graded' ? `<span class="sticker ok mono" dir="ltr">${q.my_score}/${q.max_score}</span>` : st === 'locked' ? '<span class="sticker mono" dir="ltr">LOCKED</span>' : st === 'open' ? '<span class="sticker s4 mono" dir="ltr">OPEN</span>' : '<span class="sticker bad mono" dir="ltr">CLOSED</span>';
        const msg = { locked: '🔒 بيفتح ' + fmtD(q.starts_at) + ' · بيقفل ' + fmtD(q.ends_at), open: '⏰ مفتوح ودلوقتي · بيقفل ' + fmtD(q.ends_at) + ' · التسليم مرة واحدة', graded: '✅ اتصحح', wait: '✅ اتسلّم (مينفعش يتعدّل) · مستني تصحيح المدرس', missed: '⚠️ الميعاد خلص ومسلّمتش' }[st];
        return `<article class="item"><div class="item__h"><b>📝 ${esc(q.title)}</b>${chip}</div>${q.description ? `<p class="dim">${esc(q.description)}</p>` : ''}<p class="dim">${q.nq} سؤال · كويز بيصححه المدرس</p><p class="mstate ${st}">${msg}</p>${st === 'locked' ? '' : `<button class="btn btn--sm" data-qopen="${q.id}">${st === 'open' ? 'ابدأ الكويز' : 'افتح'}</button>`}</article>`;
      }
      return `<article class="item"><div class="item__h"><b>🧠 ${esc(q.title)}</b>${q.best !== null && q.best !== undefined ? `<span class="sticker ok mono" dir="ltr">${scl(q, q.best, q.total)}/${mxOf(q)}</span>` : ''}</div>${q.description ? `<p class="dim">${esc(q.description)}</p>` : ''}<p class="dim">${(q.questions || []).length} سؤال${q.attempts ? ` · 🏅 درجتك الرسمية (أول محاولة) ${scl(q, q.best, q.total)}/${mxOf(q)}${q.attempts > 1 ? ` · آخر محاولة ${scl(q, q.last_score, q.last_total)}/${mxOf(q)} (تدريب)` : ''}` : ''}</p><button class="btn btn--sm" data-qopen="${q.id}">${q.attempts ? 'جرّب تاني (تدريب)' : 'ابدأ الكويز'}</button></article>`;
    }).join('') || '<p class="empty">لسه مفيش كويزات.</p>';
  };
  const mState = (q) => {
    const n = Date.now(); const a = q.starts_at ? new Date(q.starts_at).getTime() : 0; const e = q.ends_at ? new Date(q.ends_at).getTime() : Infinity;
    if (q.my_graded) return 'graded'; if (q.my_at) return 'wait'; if (n < a) return 'locked'; if (n <= e) return 'open'; return q.my_at ? 'wait' : 'missed';
  };
  const manualView = (z) => {
    const st = mState(z); const ans = z.my_answers || [];
    const back = '<button class="btn btn--sm" type="button" data-qback="1">رجوع</button>';
    if (st === 'open') {
      return `<form class="item qform" data-mform="${z.id}"><div class="item__h"><b>📝 ${esc(z.title)}</b><span class="sticker s4 mono" dir="ltr">${z.nq} Q</span></div>
        <p class="mstate open">بيقفل ${fmtD(z.ends_at)} · الإجابات بتتسلّم مرة واحدة ومينفعش تتعدّل بعد التسليم</p>
        ${z.questions.map((q, i) => `<label class="field"><span>${i + 1}. ${esc(q.q)}${q.pts ? ` <small class="dim">(${+((q.pts / (z.questions.reduce((a, x) => a + (+x.pts || 0), 0) || 1)) * (+z.max_score || 1)).toFixed(2)} درجة)</small>` : ''}</span><textarea name="a${i}" rows="4" maxlength="4000" placeholder="اكتب إجابتك...">${esc(ans[i] || '')}</textarea></label>`).join('')}
        <div class="rowact"><button class="btn" type="submit">سلّم الإجابات</button>${back}</div></form>`;
    }
    return `<article class="item"><div class="item__h"><b>📝 ${esc(z.title)}</b>${st === 'graded' ? `<span class="sticker ok mono" dir="ltr">${z.my_score}/${z.max_score}</span>` : ''}</div>
      <p class="mstate ${st}">${{ graded: '✅ اتصحح', wait: '✅ اتسلّم (مينفعش يتعدّل) · مستني تصحيح المدرس', missed: '⚠️ الميعاد خلص ومسلّمتش إجابات' }[st]}</p>
      ${z.my_fb ? `<p class="fb">تعليق المدرس: ${esc(z.my_fb)}</p>` : ''}
      ${(z.questions || []).map((q, i) => `<div class="qrev"><b>${i + 1}. ${esc(q.q)}</b><p class="prewrap">${ans[i] ? esc(ans[i]) : '<span class="dim">مفيش إجابة</span>'}</p></div>`).join('')}
      <div class="rowact">${back}</div></article>`;
  };
  const gradesView = () => {
    const items = [];
    (d.quizzes || []).forEach((q) => {
      if (q.kind === 'manual') { const st = mState(q); items.push({ t: q.title, k: 'كويز', done: st === 'graded', sc: q.my_score, mx: q.max_score, note: st === 'graded' ? '' : { locked: 'لسه مفتحش', open: q.my_at ? 'اتسلّم' : 'مفتوح', wait: 'مستني التصحيح', missed: 'مسلّمتش' }[st], fb: q.my_fb }); }
      else if (q.best !== null && q.best !== undefined) items.push({ t: q.title, k: 'كويز', done: true, sc: scl(q, q.best, q.total), mx: mxOf(q), note: '' });
    });
    (d.tasks || []).forEach((t) => { const g = t.score !== null && t.score !== undefined; items.push({ t: t.title, k: 'تاسك', done: g, sc: t.score, mx: t.max_score, note: g ? '' : t.submitted_at ? (t.viewed_at ? 'المدرس شافه، مستني الدرجة' : 'اتسلّم') : 'لسه ماسلّمتش', fb: t.feedback }); });
    const done = items.filter((x) => x.done && x.mx);
    const avg = done.length ? Math.round(done.reduce((a, x) => a + (x.sc / x.mx) * 100, 0) / done.length) : null;
    return `<div class="stats3"><div><b class="mono">${avg === null ? '-' : avg + '%'}</b><span>متوسط درجاتك</span></div><div><b class="mono">${done.length}</b><span>اتصحح</span></div><div><b class="mono">${items.length - done.length}</b><span>مستني</span></div></div>` +
      (items.map((x) => `<article class="item grow"><div class="item__h"><b>${x.k === 'كويز' ? '📝' : '📌'} ${esc(x.t)}</b>${x.done ? `<span class="sticker ok mono" dir="ltr">${x.sc}/${x.mx}</span>` : `<span class="sticker mono">${esc(x.note)}</span>`}</div>${x.done && x.mx ? `<div class="bar"><i style="width:${Math.round((x.sc / x.mx) * 100)}%"></i></div>` : ''}${x.fb ? `<p class="fb">تعليق المدرس: ${esc(x.fb)}</p>` : ''}</article>`).join('') || '<p class="empty">لسه مفيش درجات.</p>');
  };
  let libQ = ''; let libK = '';
  const libView = () => {
    const t = libQ.trim().toLowerCase();
    const list = (d.kb || []).filter((k) => (!libK || k.kind === libK) && (!t || (k.title + ' ' + k.body + ' ' + k.code).toLowerCase().includes(t)));
    return `<div class="toolbar"><input id="libq" placeholder="دوّر في الأسئلة والأكواد..." value="${esc(libQ)}" /><div class="seg">${[['', 'الكل'], ['qa', 'أسئلة'], ['snippet', 'أكواد']].map(([v, l]) => `<button data-libk="${v}" class="${libK === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>` +
      (list.map((k) => k.kind === 'qa'
        ? `<details class="item qa"><summary><b>❓ ${esc(k.title)}</b></summary><p class="prewrap">${esc(k.body)}</p></details>`
        : `<article class="item"><div class="item__h"><b>💻 ${esc(k.title)}</b>${k.lang ? `<span class="sticker mono" dir="ltr">${esc(k.lang)}</span>` : ''}</div>${k.body ? `<p class="dim">${esc(k.body)}</p>` : ''}<pre class="code" dir="ltr">${esc(k.code)}</pre><button class="btn btn--sm" data-copy="${k.id}">نسخ الكود</button></article>`).join('') || '<p class="empty">مفيش نتايج.</p>');
  };
  const chatView = () => `<div class="chat"><div class="chat__list" id="chatlist"><div class="skel" aria-label="loading"><i></i><i></i><i></i></div></div>
    ${me.muted ? '<p class="dim">الشات مقفول عليك حاليًا.</p>' : `<form class="chat__in" id="chatform"><input name="m" maxlength="600" placeholder="اسأل أو رُد على زمايلك..." autocomplete="off" /><button class="btn btn--sm" type="submit">ابعت</button></form>`}</div>
    <p class="dim">الشات بتاع مجموعة ${esc(me.grade)} بس. الأسماء الأولى بس بتظهر. خلّي الكلام محترم.</p>`;
  const loadChat = async () => {
    const box = document.getElementById('chatlist'); if (!box) return;
    const { data: msgs } = await sb.rpc('student_chat_get', { p_token: tok }); if (!msgs) return;
    const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80 || box.dataset.n === undefined;
    const sig = msgs.map((m) => m.id).join(',');
    if (box.dataset.sig === sig) return; box.dataset.sig = sig; box.dataset.n = msgs.length;
    box.innerHTML = msgs.map((m) => `<div class="msg ${m.mine ? 'mine' : ''} ${m.is_teacher ? 'teacher' : ''}"><b>${m.is_teacher ? '👑 ' : ''}${esc(m.author)}</b><p>${esc(m.body)}</p><span class="mono dim" dir="ltr">${new Date(m.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('') || '<p class="empty">ابدأ أول سؤال!</p>';
    if (atEnd) box.scrollTop = box.scrollHeight;
  };
  const boardView = () => `<div class="pcard pad"><h3>🏆 متصدرين مجموعة ${esc(me.grade)}</h3>${(d.board || []).map((p, i) => `<div class="brow ${p.me ? 'me' : ''}"><span class="rk mono">${['🥇', '🥈', '🥉'][i] || '#' + (i + 1)}</span><b>${esc(p.first_name)}${p.me ? ' (إنت)' : ''}</b><span class="mono">${p.pts}</span></div>`).join('') || '<p class="empty">لسه مفيش نقط.</p>'}
    <p class="dim">النقط: حضور +١٠ · تأخير +٥ · درجات التاسكات · كل إجابة صح في الكويز +٢ · كل مادة خلصتها +٢</p></div>`;
  const certView = () => (d.certs || []).map((c) => `<article class="item"><div class="cprev">${certHTML({ ...c, name: me.name })}</div><div class="item__h"><b>${esc(c.title)}</b><span class="sticker mono" dir="ltr">${esc(c.serial)}</span></div><p>${esc(c.course || '')}</p><p class="dim">${fmtDay(c.issued_at)}</p><button class="btn btn--sm" data-cert="${c.id}">⬇ نزّل الشهادة PDF</button></article>`).join('') || '<p class="empty">لسه مفيش شهادات. هتظهر هنا لما المدرس يصدرها.</p>';
  const views = {
    path: () => '', code: () => '', show: () => '', forum: () => '', pay: () => '',
    home: () => {
      const ann = d.announcements.map((a) => `<article class="item ${a.pinned ? 'pin' : ''}"><div class="item__h"><b>${a.pinned ? '📌 ' : ''}${esc(a.title)}</b><span class="dim mono" dir="ltr">${fmtDay(a.created_at)}</span></div><p>${esc(a.body)}</p></article>`).join('') || '<p class="empty">مفيش إعلانات دلوقتي.</p>';
      const next = tasks.filter((t) => !t.submitted_at && t.due_at && new Date(t.due_at) > new Date()).slice(0, 3).map((t) => `<li>${esc(t.title)} <span class="dim">· ${fmtD(t.due_at)}</span></li>`).join('');
      const openQ = (d.quizzes || []).filter((q) => q.kind === 'manual' ? mState(q) === 'open' : q.best === null || q.best === undefined).length; const pendT = tasks.filter((t) => !t.submitted_at).length;
      const tiles = `<div class="tiles">${[['tasks', IC.tasks, 'تاسكات مستنياك', pendT], ['quiz', IC.quiz, 'كويزات متاحة', openQ], ['code', IC.code, 'محرر الكود', ''], ['forum', IC.forum, 'اسأل في المنتدى', ''], ['pay', IC.pay, me.locked ? 'فعّل اشتراكك' : 'الدفع', me.locked ? '!' : '']].map(([k, i, l, n]) => `<button class="tile" data-go="${k}"><span class="ti">${i}</span><b>${l}</b>${n !== '' ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;
      const qn = (d.quizzes || []).map((q) => {
        if (q.kind === 'manual') { const st = mState(q); if (st === 'locked') return [q, 'بيفتح ' + fmtD(q.starts_at) + ' · بيقفل ' + fmtD(q.ends_at), 'soon']; if (st === 'open') return [q, 'مفتوح دلوقتي · بيقفل ' + fmtD(q.ends_at), 'open']; return null; }
        return (q.best === null || q.best === undefined) ? [q, 'متاح تحله من دلوقتي', 'open'] : null;
      }).filter(Boolean).slice(0, 3);
      const tn = tasks.filter((t) => !t.submitted_at && (!t.due_at || new Date(t.due_at) > new Date())).slice(0, 3);
      const quizAlert = qn.length ? `<div class="qnote" data-noic><h3><svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.500 1.200-1.500 2.500M12 17.500v.01"/></svg> كويزات جديدة ليك</h3>${qn.map(([q, m, k]) => `<button type="button" class="qnote__i ${k}" data-go="quiz"><b>${esc(q.title)}</b><span>${m}</span></button>`).join('')}</div>` : '';
      const taskAlert = tn.length ? `<div class="qnote tnote" data-noic><h3><svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 12l2 2 4-4"/></svg> تاسكات مستنياك</h3>${tn.map((t) => `<button type="button" class="qnote__i open" data-go="tasks"><b>${esc(t.title)}</b><span>${t.due_at ? 'آخر ميعاد ' + fmtD(t.due_at) : 'من غير ميعاد محدد'}</span></button>`).join('')}</div>` : '';
      return `${heroHTML}<div id="paybn"></div><div id="pushbn"></div>${tiles}${installCard()}<div class="pcard pad onboard"><div><b>🚀 جديد في البرمجة؟ ابدأ من هنا</b><p class="dim">مسار خطوة بخطوة من الصفر، مع محرر كود وتمارين بتتصحح لوحدها.</p></div><button class="btn btn--sm" data-go="path">طريقي ←</button> <button class="btn btn--sm" data-go="code">محرر الكود</button></div>${sessionCard()}<h3 class="sec">الإعلانات</h3>${ann}${next ? `<h3 class="sec">تاسكات جاية</h3><ul class="list">${next}</ul>` : ''}
      <div class="stats3"><div><b class="mono">${doneN}/${mats.length}</b><span>مواد خلصتها</span></div><div><b class="mono">${subN}/${tasks.length}</b><span>تاسكات سلّمتها</span></div><div><b class="mono">${att.length ? Math.round((pres / att.length) * 100) + '%' : '-'}</b><span>حضورك</span></div></div>${aboutHTML()}`;
    },
    notes: () => lockMsg() + mats.filter((m) => m.kind !== 'video').map(row).join('') || '<p class="empty">لسه مفيش مذكرات.</p>',
    videos: () => lockMsg() + mats.filter((m) => m.kind === 'video').map(row).join('') || '<p class="empty">لسه مفيش فيديوهات.</p>',
    tasks: () => tasks.map((t) => {
      const late = t.due_at && new Date(t.due_at) < new Date();
      const graded = t.score !== null && t.score !== undefined;
      const wasLate = t.submitted_at && t.due_at && new Date(t.submitted_at) > new Date(t.due_at);
      return `<article class="item" data-task="${t.id}"><div class="item__h"><b>${esc(t.title)}</b>${graded ? `<span class="sticker ok mono" dir="ltr">${t.score}/${t.max_score}</span>` : t.submitted_at ? '<span class="sticker mono" dir="ltr">SENT</span>' : late ? '<span class="sticker bad mono" dir="ltr">LATE</span>' : ''}</div>
      <p>${esc(t.description)}</p>${ATT[t.id] ? `<div class="tatt" data-noic><div class="tatt__n"><svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5"/></svg><span dir="auto">${esc(ATT[t.id].att_name || 'ورقة التاسك')}</span><small>${fmtSize(ATT[t.id].att_size)}</small></div><div class="tatt__b"><button type="button" class="btn btn--sm" data-attopen="${t.id}">افتح الورقة</button><button type="button" class="btn btn--sm" data-attdl="${t.id}">تنزيل</button></div></div>` : ''}${t.due_at ? `<p class="dim">آخر ميعاد: ${fmtD(t.due_at)}</p>` : ''}
      ${t.submitted_at ? `<div class="subst"><span class="pill ${t.viewed_at ? 'seen' : ''}">${t.viewed_at ? '👁 المدرس شاف تسليمك · ' + fmtD(t.viewed_at) : '⏳ اتسلّم · المدرس لسه ماشافهوش'}</span>${wasLate ? '<span class="pill late">اتسلّم متأخر</span>' : ''}${t.file_name ? `<span class="pill file" dir="auto">📎 ${esc(t.file_name)} · ${fmtSize(t.file_size)}</span>` : ''}</div>` : ''}
      ${t.feedback ? `<p class="fb">تعليق المدرس: ${esc(t.feedback)}</p>` : ''}
      ${graded ? `<p class="dim">اتصحح، التسليم مقفول.</p>` : `<form class="tform"><textarea name="answer" rows="3" placeholder="اكتب حلّك هنا (اختياري لو هترفع ملف)...">${esc(t.answer || '')}</textarea><input name="link" dir="ltr" class="mono" placeholder="لينك الحل (اختياري)" value="${esc(t.link || '')}" /><label class="filepick"><span>📎 ${t.file_name ? 'غيّر الملف' : 'ارفع ملف'} (أي نوع: PDF, HTML, صورة, ZIP...) · لحد 20MB</span><input type="file" name="file" /></label><button class="btn btn--sm" type="submit">${t.submitted_at ? 'حدّث التسليم' : 'سلّم'}</button></form>`}
      </article>`;
    }).join('') || '<p class="empty">لسه مفيش تاسكات.</p>',
    quiz: quizView, grades: gradesView, lib: libView, chat: chatView, board: boardView, cert: certView,
    att: () => att.length ? `<div class="attgrid">${att.map((a) => `<div class="att ${a.status}"><b class="mono" dir="ltr">${a.day}</b><span>${{ present: 'حاضر', late: 'متأخر', absent: 'غايب' }[a.status]}</span></div>`).join('')}</div>` : '<p class="empty">لسه مفيش حضور مسجّل.</p>',
  };
  if (!window.__cbSwMsg && navigator.serviceWorker) { window.__cbSwMsg = 1; navigator.serviceWorker.addEventListener('message', (ev) => { if (ev.data && ev.data.cbGoto && window.__cbGoto) window.__cbGoto(ev.data.cbGoto); }); }
  const ctx = { tabNow: () => tab, tok, d, me, sb, S: null, goto: (tb, pre) => { codePre = pre || null; tab = tb; sessionStorage.setItem('peso_tab', tb); show(); scrollTo(0, 0); }, bump: (n) => { d.points = (d.points || 0) + (n || 0); const el = document.querySelector('.pts b'); if (el) el.textContent = d.points; } };
  let codePre = null;
  const mergeD = (f) => { Object.keys(f).forEach((k) => { if (Array.isArray(d[k]) && Array.isArray(f[k])) d[k].splice(0, d[k].length, ...f[k]); else if (k === 'me') Object.assign(d.me, f.me); else d[k] = f[k]; }); };
  const openSeen = async (t) => {
    try { const r = await sb.rpc('student_data', { p_token: tok }); if (r.data && tab === t) mergeD(r.data); } catch { /* keep old data */ }
    if (tab === t) show();
    delete news[t]; paintNews(news, tab);
    await sb.rpc('student_seen_mark', { p_token: tok, p_tab: t });
  };
  const pollNews = async () => { if (document.hidden) return; const r = await sb.rpc('student_news', { p_token: tok }); if (r.error || !r.data) return; news = r.data; paintNews(news, tab); };
  window.__newsT = setInterval(pollNews, 60000);
  const show = () => { clearInterval(chatTimer); if (pane._cleanup) { pane._cleanup(); pane._cleanup = null; } pane.onclick = null; pane.innerHTML = views[tab] ? views[tab]() : ''; clearInterval(cdTimer); cdTimer = startCountdown(pane, () => setTimeout(() => renderStudent(app), 1500)); pane.dataset.tab = tab; if (tab === 'show' || tab === 'forum') import('./community.js').then((m) => m.mountStudent(tab, pane, ctx)); if (tab === 'pay') import('./pay.js').then((m) => m.mountStudentPay(pane, ctx)); if (tab === 'path') import('./studio.js').then((m) => m.mountPath(pane, ctx)); else if (tab === 'code') { const p = codePre; codePre = null; import('./studio.js').then((m) => m.mountCode(pane, ctx, p)); } if (tab === 'cert') requestAnimationFrame(() => pane.querySelectorAll('.cprev').forEach((p) => { const x = p.firstElementChild; if (x) x.style.transform = `scale(${p.clientWidth / 1123})`; }));
    if (tab === 'home') pushCard(tok).then((h) => { const el = pane.querySelector('#pushbn'); if (el && h) { el.innerHTML = h; bindPush(el, tok, () => { el.innerHTML = ''; }); } });
    if (tab === 'home') resync(tok);
    if (tab === 'home') sb.rpc('student_payments', { p_token: tok }).then(({ data: pd }) => { const el = pane.querySelector('#paybn'); if (!el || !pd || !pd.list) return; const p = pd.list.filter((x) => x.status === 'pending').length, r = pd.list.filter((x) => x.status === 'rejected').length; el.innerHTML = p ? '<div class="okbn" style="background:#FFE45C;color:#111">⏳ طلب الدفع بتاعك قيد المراجعة. هنفتح لك المحتوى أول ما يتقبل.</div>' : (r && me.locked) ? '<div class="lockbn">❌ آخر طلب دفع اترفض. افتح الدفع وابعت إيصال تاني. <button class="btn btn--sm" data-go="pay">الدفع</button></div>' : ''; }); document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab)); if (tab === 'chat') { loadChat(); chatTimer = setInterval(loadChat, 10000); } };
  window.__cbGoto = ctx.goto;
  show(); paintNews(news, tab); if (news[tab] > 0) { const t0 = tab; delete news[t0]; paintNews(news, tab); sb.rpc('student_seen_mark', { p_token: tok, p_tab: t0 }).then(() => {}); }
  document.getElementById('tabs').onclick = async (e) => { const bt = e.target.closest('[data-t]'); const t = bt && bt.dataset.t; if (!t) return; tab = t; sessionStorage.setItem('peso_tab', t); if (news[t] > 0) await openSeen(t); else show(); };

  pane.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
    if (q.go) { ctx.goto(q.go); return; }
    if (q.ics) { icsOf(d.sessions.find((x) => x.id === q.ics)); return; }
    if (q.parts) {
      const m = mats.find((x) => x.id === q.parts); const msg = document.getElementById('pm-' + m.id); b.disabled = true;
      try { await downloadParts(m, (i, n) => { msg.textContent = i < n ? `بينزل جزء ${i + 1} من ${n}... سيب الصفحة مفتوحة` : 'تمام، الملف اتحمّل ✓'; }); } catch { msg.textContent = 'النت قطع. جرّب تاني.'; }
      b.disabled = false;
    } else if (q.qopen) { quizOpen = q.qopen; quizRes = null; show(); scrollTo(0, 0); }
    else if (q.qretry) { quizRes = null; show(); scrollTo(0, 0); }
    else if (q.qback) { quizOpen = null; quizRes = null; show(); }
    else if (q.libk !== undefined) { libK = q.libk; show(); }
    else if (q.copy) { const k = d.kb.find((x) => x.id === q.copy); toast(await copyText(k.code) ? 'اتنسخ ✓' : 'مقدرتش أنسخ', false); }
    else if (q.cert) { const c = d.certs.find((x) => x.id === q.cert); b.disabled = true; try { await downloadCertPdf({ ...c, name: me.name }); } catch { toast('حصلت مشكلة في الشهادة', true); } b.disabled = false; }
  });
  pane.addEventListener('input', (e) => { if (e.target.id === 'libq') { libQ = e.target.value; const pos = e.target.selectionStart; show(); const el = document.getElementById('libq'); el.focus(); el.setSelectionRange(pos, pos); } });
  pane.addEventListener('submit', async (e) => {
    const f = e.target;
    if (f.dataset.qform) {
      e.preventDefault(); e.stopImmediatePropagation(); const z = d.quizzes.find((x) => x.id === f.dataset.qform);
      const ans = z.questions.map((_, i) => { const r = f.querySelector(`[name=q${i}]:checked`); return r ? +r.value : -1; });
      if (ans.includes(-1) && !(await askConfirm('في أسئلة ماجاوبتهاش. تسلّم كده؟', { title: 'تسليم الكويز', icon: '📨', ok: 'سلّم', cancel: 'راجع إجاباتي', danger: false }))) return;
      const { data: res, error } = await sb.rpc('student_quiz_submit', { p_token: tok, p_quiz: z.id, p_answers: ans });
      if (error) { toast('حصلت مشكلة', true); return; }
      quizRes = res; const fresh = await sb.rpc('student_data', { p_token: tok }); if (fresh.data) mergeD(fresh.data);
      show(); scrollTo(0, 0); return;
    }
    if (f.dataset.mform) {
      e.preventDefault(); e.stopImmediatePropagation(); const z = d.quizzes.find((x) => x.id === f.dataset.mform);
      const ans = z.questions.map((_, i) => f['a' + i].value.trim());
      if (!(await askConfirm(ans.some((x) => !x) ? 'في أسئلة ماجاوبتهاش، ومش هتقدر تعدّل بعد التسليم. تسلّم كده؟' : 'بعد التسليم مش هتقدر تعدّل الإجابات. تسلّم؟', { title: 'تسليم الإجابات', icon: '📨', ok: 'سلّم', cancel: 'راجع إجاباتي', danger: false }))) return;
      const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      const { error } = await sb.rpc('student_manual_submit', { p_token: tok, p_quiz: z.id, p_answers: ans });
      if (error) { btn.disabled = false; toast(/closed/.test(error.message) ? 'الميعاد خلص' : /not_started/.test(error.message) ? 'الكويز لسه مفتحش' : /already_submitted/.test(error.message) ? 'اتسلّم قبل كده ومينفعش يتعدّل' : /graded/.test(error.message) ? 'اتصحح خلاص' : 'حصلت مشكلة', true); return; }
      const fresh = await sb.rpc('student_data', { p_token: tok }); if (fresh.data) mergeD(fresh.data);
      toast('الإجابات اتسلّمت ✓'); quizOpen = null; show(); scrollTo(0, 0); return;
    }
    if (f.id === 'chatform') {
      e.preventDefault(); e.stopImmediatePropagation(); const v = f.m.value.trim(); if (!v) return; f.m.value = '';
      const { error } = await sb.rpc('student_chat_post', { p_token: tok, p_body: v });
      if (error) { toast(/slow/.test(error.message) ? 'براحة شوية 😅' : /muted/.test(error.message) ? 'الشات مقفول عليك' : 'حصلت مشكلة', true); f.m.value = v; return; }
      const box = document.getElementById('chatlist'); if (box) delete box.dataset.sig; loadChat();
    }
  }, true);
  document.getElementById('out').onclick = () => { localStorage.removeItem(KEY); renderStudent(app); };
  pane.addEventListener('change', async (e) => {
    const id = e.target.dataset.done; if (!id) return;
    const { error } = await sb.rpc('student_done', { p_token: tok, p_material: id, p_done: e.target.checked });
    if (error) { toast('حصلت مشكلة', true); e.target.checked = !e.target.checked; } else { const m = mats.find((x) => x.id === id); m.done = e.target.checked; renderStudent(app); }
  });
  pane.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-attopen],[data-attdl]'); if (!b) return;
    const dl = b.dataset.attdl !== undefined; const id = b.dataset.attopen || b.dataset.attdl; const w = dl ? null : window.open('', '_blank'); b.disabled = true;
    try {
      const { data: r, error } = await sb.functions.invoke('task-file', { body: { token: tok, task_id: id, dl } });
      if (error || !r || !r.url) { w && w.close(); toast('مقدرتش أفتح الورقة، جرّب تاني', true); }
      else if (dl) { const a = document.createElement('a'); a.href = r.url; document.body.appendChild(a); a.click(); a.remove(); }
      else if (w) w.location = r.url; else location.href = r.url;
    } catch { w && w.close(); toast('مقدرتش أفتح الورقة، جرّب تاني', true); }
    b.disabled = false;
  });
  pane.addEventListener('submit', async (e) => {
    const f = e.target; if (!f.classList.contains('tform')) return;
    e.preventDefault(); const id = f.closest('[data-task]').dataset.task; const btn = f.querySelector('[type=submit]');
    const file = f.file && f.file.files[0];
    if (file && file.size > 20 * 1048576) { toast('الملف أكبر من 20MB', true); return; }
    btn.disabled = true; const label = btn.textContent;
    let path = null;
    if (file) {
      btn.textContent = 'بيرفع الملف...';
      path = `${me.bid}/${id}/${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-100) || 'file'}`;
      const up = await sb.storage.from('submissions').upload(path, file, { contentType: /^(application\/pdf|image\/(png|jpeg|webp|gif))$/.test(file.type) ? file.type : 'application/octet-stream' });
      if (up.error) { btn.disabled = false; btn.textContent = label; toast('رفع الملف فشل. جرّب تاني.', true); return; }
    }
    const { error } = await sb.rpc('student_submit2', { p_token: tok, p_task: id, p_answer: f.answer.value, p_link: f.link.value.trim(), p_file_path: path, p_file_name: file ? file.name.slice(0, 200) : null, p_file_size: file ? file.size : null });
    if (error) { btn.disabled = false; btn.textContent = label; toast(/empty/.test(error.message) ? 'اكتب حل أو حط لينك أو ارفع ملف' : 'التسليم مقفول أو حصلت مشكلة', true); return; }
    toast('تم التسليم ✓'); renderStudent(app);
  });
}
