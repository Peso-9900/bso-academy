import { sb } from './supabase.js';
import { WM, esc, GL, MODE_L, fmtD, fmtDay, ytEmbed, safeUrl, toast } from './ui.js';
const KEY = 'peso_student_token';
const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const nav = (right) => `<nav class="bnav"><a class="logo" href="#top">${WM}</a>${right || ''}</nav>`;

export async function renderStudent(app) {
  document.body.classList.add('ac-mode');
  const tok = localStorage.getItem(KEY);
  if (!tok) return loginView(app);
  const { data, error } = await sb.rpc('student_data', { p_token: tok });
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
  const att = d.attendance; const pres = att.filter((a) => a.status !== 'absent').length;
  const tabs = [['home', 'الرئيسية'], ['notes', 'المذكرات'], ['videos', 'الفيديوهات'], ['tasks', 'التاسكات'], ['att', 'الحضور']];
  let tab = sessionStorage.getItem('peso_tab') || 'home';
  app.innerHTML = nav('<button class="btn btn--sm" id="out">خروج</button>') + `
  <div class="acwrap">
    <section class="hello pcard"><div><span class="mono dim" dir="ltr">${esc(me.code)} · ${esc(MODE_L[me.mode])}</span><h1>أهلا يا ${esc(me.name.split(' ')[0])} 👋</h1><p>${GL[me.grade]} · مجموعة ${esc(me.grade)}</p></div>
      <div class="ring" style="--p:${pct}"><b class="mono">${pct}%</b><small>تقدمك</small></div></section>
    <div class="tabs" id="tabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="pane"></div>
  </div>`;
  const pane = document.getElementById('pane');
  const row = (m) => {
    const emb = m.kind === 'video' ? ytEmbed(m.url) : null;
    return `<article class="item" data-id="${m.id}"><div class="item__h"><b>${esc(m.title)}</b>${m.lesson ? `<span class="sticker mono" dir="ltr">L${m.lesson}</span>` : ''}</div>
      ${m.description ? `<p class="dim">${esc(m.description)}</p>` : ''}
      ${emb ? `<div class="vid"><iframe src="${emb}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(m.url))}">${m.kind === 'note' ? '📄 افتح المذكرة' : '🔗 افتح اللينك'}</a>`}
      <label class="chk"><input type="checkbox" data-done="${m.id}" ${m.done ? 'checked' : ''}/> <span>خلصت ده</span></label></article>`;
  };
  const views = {
    home: () => {
      const ann = d.announcements.map((a) => `<article class="item ${a.pinned ? 'pin' : ''}"><div class="item__h"><b>${a.pinned ? '📌 ' : ''}${esc(a.title)}</b><span class="dim mono" dir="ltr">${fmtDay(a.created_at)}</span></div><p>${esc(a.body)}</p></article>`).join('') || '<p class="empty">مفيش إعلانات دلوقتي.</p>';
      const next = tasks.filter((t) => !t.submitted_at && t.due_at && new Date(t.due_at) > new Date()).slice(0, 3).map((t) => `<li>${esc(t.title)} <span class="dim">· ${fmtD(t.due_at)}</span></li>`).join('');
      return `<h3 class="sec">الإعلانات</h3>${ann}${next ? `<h3 class="sec">تاسكات جاية</h3><ul class="list">${next}</ul>` : ''}
      <div class="stats3"><div><b class="mono">${doneN}/${mats.length}</b><span>مواد خلصتها</span></div><div><b class="mono">${subN}/${tasks.length}</b><span>تاسكات سلّمتها</span></div><div><b class="mono">${att.length ? Math.round((pres / att.length) * 100) + '%' : '-'}</b><span>حضورك</span></div></div>`;
    },
    notes: () => mats.filter((m) => m.kind !== 'video').map(row).join('') || '<p class="empty">لسه مفيش مذكرات.</p>',
    videos: () => mats.filter((m) => m.kind === 'video').map(row).join('') || '<p class="empty">لسه مفيش فيديوهات.</p>',
    tasks: () => tasks.map((t) => {
      const late = t.due_at && new Date(t.due_at) < new Date();
      const graded = t.score !== null && t.score !== undefined;
      return `<article class="item" data-task="${t.id}"><div class="item__h"><b>${esc(t.title)}</b>${graded ? `<span class="sticker ok mono" dir="ltr">${t.score}/${t.max_score}</span>` : t.submitted_at ? '<span class="sticker mono" dir="ltr">SENT</span>' : late ? '<span class="sticker bad mono" dir="ltr">LATE</span>' : ''}</div>
      <p>${esc(t.description)}</p>${t.due_at ? `<p class="dim">آخر ميعاد: ${fmtD(t.due_at)}</p>` : ''}
      ${graded && t.feedback ? `<p class="fb">تعليق المدرس: ${esc(t.feedback)}</p>` : ''}
      ${graded ? `<p class="dim">اتصحح، التسليم مقفول.</p>` : `<form class="tform"><textarea name="answer" rows="3" placeholder="اكتب حلّك هنا...">${esc(t.answer || '')}</textarea><input name="link" dir="ltr" class="mono" placeholder="لينك الحل (اختياري)" value="${esc(t.link || '')}" /><button class="btn btn--sm" type="submit">${t.submitted_at ? 'حدّث التسليم' : 'سلّم'}</button></form>`}
      </article>`;
    }).join('') || '<p class="empty">لسه مفيش تاسكات.</p>',
    att: () => att.length ? `<div class="attgrid">${att.map((a) => `<div class="att ${a.status}"><b class="mono" dir="ltr">${a.day}</b><span>${{ present: 'حاضر', late: 'متأخر', absent: 'غايب' }[a.status]}</span></div>`).join('')}</div>` : '<p class="empty">لسه مفيش حضور مسجّل.</p>',
  };
  const show = () => { pane.innerHTML = views[tab](); document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab)); };
  show();
  document.getElementById('tabs').onclick = (e) => { const t = e.target.dataset.t; if (!t) return; tab = t; sessionStorage.setItem('peso_tab', t); show(); };
  document.getElementById('out').onclick = () => { localStorage.removeItem(KEY); renderStudent(app); };
  pane.addEventListener('change', async (e) => {
    const id = e.target.dataset.done; if (!id) return;
    const { error } = await sb.rpc('student_done', { p_token: tok, p_material: id, p_done: e.target.checked });
    if (error) { toast('حصلت مشكلة', true); e.target.checked = !e.target.checked; } else { const m = mats.find((x) => x.id === id); m.done = e.target.checked; renderStudent(app); }
  });
  pane.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const id = f.closest('[data-task]').dataset.task;
    const { error } = await sb.rpc('student_submit', { p_token: tok, p_task: id, p_answer: f.answer.value, p_link: f.link.value.trim() });
    if (error) { toast(/empty/.test(error.message) ? 'اكتب حل أو حط لينك' : 'التسليم مقفول أو حصلت مشكلة', true); return; }
    toast('تم التسليم ✓'); renderStudent(app);
  });
}
