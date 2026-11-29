import { sb } from './supabase.js';
import { askConfirm, askPrompt } from './dialog.js';
import { esc, fmtD, fmtDay, safeUrl, toast, WM, GL } from './ui.js';
import { controls, installBtn } from './pwa.js';
import { initI18n } from './i18n.js';

const ERR = { title: 'العنوان قصير أو طويل', long: 'النص طويل', url: 'اللينك لازم يبدأ بـ http', limit: 'وصلت للحد الأقصى (١٠ مشاريع)', body: 'اكتب نص أطول شوية', rate: 'براحة شوية 😅 جرّب بعد شوية', nf: 'المنشور مش موجود' };
const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'دلوقتي'; if (s < 3600) return `من ${Math.floor(s / 60)} د`; if (s < 86400) return `من ${Math.floor(s / 3600)} س`; return fmtDay(d); };

export const projCard = (p, o = {}) => `<article class="item proj ${p.featured ? 'feat' : ''}" data-pid="${p.id}">
  <div class="item__h"><b>${p.featured ? '⭐ ' : ''}${esc(p.title)}</b>${o.status ? `<span class="sticker mono ${p.status === 'approved' ? 'ok' : ''}" dir="ltr">${{ approved: 'LIVE', pending: 'PENDING', hidden: 'HIDDEN' }[p.status]}</span>` : ''}</div>
  <p class="dim">بواسطة ${esc(p.author || o.me || '')}${p.tech ? ' · ' : ''}${esc(p.tech || '')}</p>
  ${p.description ? `<p class="prewrap">${esc(p.description)}</p>` : ''}
  <div class="rowact">${p.url ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(p.url))}">شوف المشروع ↗</a>` : ''}${p.repo_url ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(p.repo_url))}">الكود ↗</a>` : ''}${o.like ? `<button class="btn btn--sm ${p.liked ? 'liked' : ''}" data-like="${p.id}">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>` : (p.likes !== undefined ? `<span class="pill">❤️ ${p.likes}</span>` : '')}${o.del ? `<button class="btn btn--sm red" data-pdel="${p.id}">🗑</button>` : ''}</div></article>`;

/* ---------- student ---------- */
export async function mountStudent(tab, pane, ctx) {
  const tok = ctx.tok; const me = ctx.me;
  if (tab === 'show') {
    pane.innerHTML = '<div class="skel" aria-label="loading"><i></i><i></i><i></i></div>';
    const draw = async () => {
      const { data } = await sb.rpc('student_showcase', { p_token: tok }); if (!data || ctx.tabNow() !== 'show') return;
      pane.innerHTML = `<div class="pcard pad"><h3>🚀 معرض المشاريع</h3><p class="dim">شارك مشروعك مع زمايلك. المدرس بيراجعه الأول وبعدين يظهر في المعرض العام.</p>
      <form class="form" id="pform" novalidate><label class="field"><span>اسم المشروع</span><input name="title" maxlength="80" required /></label>
      <label class="field"><span>وصف قصير</span><textarea name="desc" rows="3" maxlength="600"></textarea></label>
      <label class="field"><span>لينك المشروع (اختياري)</span><input name="url" dir="ltr" class="mono" placeholder="https://..." /></label>
      <label class="field"><span>لينك الكود (GitHub اختياري)</span><input name="repo" dir="ltr" class="mono" placeholder="https://github.com/..." /></label>
      <label class="field"><span>التقنيات المستخدمة</span><input name="tech" maxlength="80" placeholder="HTML, CSS, JS" /></label>
      <button class="btn" type="submit">ابعت للمراجعة</button></form></div>
      ${data.mine.length ? `<h3 class="sec">مشاريعي</h3>${data.mine.map((p) => projCard({ ...p, author: me.name.split(' ')[0] }, { status: 1, del: 1 })).join('')}` : ''}
      <h3 class="sec">المعرض</h3>${data.pub.map((p) => projCard(p, { like: 1, del: 0 })).join('') || '<p class="empty">لسه مفيش مشاريع منشورة. كون إنت الأول! 🔥</p>'}`;
    };
    pane.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.like) { b.disabled = true; await sb.rpc('student_project_like', { p_token: tok, p_id: b.dataset.like }); draw(); }
      else if (b.dataset.pdel && (await askConfirm('تمسح المشروع؟'))) { await sb.rpc('student_project_del', { p_token: tok, p_id: b.dataset.pdel }); draw(); }
    };
    pane.onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; const btn = f.querySelector('button'); btn.disabled = true;
      const { data, error } = await sb.rpc('student_project_save', { p_token: tok, p_title: f.title.value, p_desc: f.desc.value, p_url: f.url.value.trim(), p_repo: f.repo.value.trim(), p_tech: f.tech.value });
      btn.disabled = false;
      if (error || data.error) { toast(error ? 'حصلت مشكلة' : ERR[data.error] || 'حصلت مشكلة', true); return; }
      toast('اتبعت للمراجعة ✓'); draw();
    };
    draw();
  } else if (tab === 'forum') {
    pane.innerHTML = '<div class="skel" aria-label="loading"><i></i><i></i><i></i></div>';
    let open = null;
    const draw = async () => {
      const { data } = await sb.rpc('student_forum', { p_token: tok }); if (!data || ctx.tabNow() !== 'forum') return;
      pane.innerHTML = `<div class="pcard pad"><h3>💬 المنتدى</h3><p class="dim">اسأل سؤال أو جاوب على زمايلك. الأسماء الأولى بس بتظهر. خلّي الكلام محترم.</p>
      <form class="form" id="fform" novalidate><label class="field"><span>عنوان السؤال</span><input name="title" maxlength="120" required /></label>
      <label class="field"><span>تفاصيل السؤال</span><textarea name="body" rows="4" maxlength="2000" required></textarea></label>
      <button class="btn" type="submit">انشر السؤال</button></form></div>
      ${data.map((t) => `<article class="item thread ${t.pinned ? 'pin' : ''}" data-tid="${t.id}"><div class="item__h"><b>${t.pinned ? '📌 ' : ''}${esc(t.title)}</b>${t.solved ? '<span class="sticker ok mono" dir="ltr">SOLVED</span>' : `<span class="sticker mono" dir="ltr">${t.replies.length} ↩</span>`}</div>
        <p class="dim">${esc(t.author)}${t.author === 'Peso' ? ' 👑' : ''} · ${ago(t.created_at)}</p><p class="prewrap">${esc(t.body)}</p>
        ${t.replies.map((r) => `<div class="reply ${r.teacher ? 'teacher' : ''} ${r.best ? 'best' : ''}"><b>${r.teacher ? '👑 ' : ''}${esc(r.author)}${r.best ? ' ✅ أحسن إجابة' : ''}</b><span class="dim"> · ${ago(r.created_at)}</span><p class="prewrap">${esc(r.body)}</p>${r.mine ? `<button class="btn btn--sm red" data-fdel="${r.id}">🗑</button>` : ''}</div>`).join('')}
        <form class="rform"><input name="body" maxlength="2000" placeholder="اكتب ردك..." required /><button class="btn btn--sm" type="submit">رد</button></form>
        ${t.mine ? `<button class="btn btn--sm red" data-fdel="${t.id}">امسح سؤالي</button>` : ''}</article>`).join('') || '<p class="empty">لسه مفيش أسئلة. ابدأ إنت!</p>'}`;
      if (open) { const el = pane.querySelector(`[data-tid="${open}"] input`); el && el.focus(); }
    };
    pane.onclick = async (e) => { const b = e.target.closest('button'); if (b && b.dataset.fdel && (await askConfirm('تمسح؟'))) { await sb.rpc('student_forum_del', { p_token: tok, p_id: b.dataset.fdel }); draw(); } };
    pane.onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; const btn = f.querySelector('button'); btn.disabled = true;
      const reply = f.classList.contains('rform'); open = reply ? f.closest('[data-tid]').dataset.tid : null;
      const { data, error } = await sb.rpc('student_forum_post', { p_token: tok, p_title: reply ? '' : f.title.value, p_body: f.body.value, p_parent: reply ? open : null });
      btn.disabled = false;
      if (error || data.error) { toast(error ? 'حصلت مشكلة' : ERR[data.error] || 'حصلت مشكلة', true); return; }
      toast(reply ? 'اتنشر ردك ✓' : 'اتنشر سؤالك ✓'); draw();
    };
    draw();
  }
}

/* ---------- admin ---------- */
export async function mountAdmin(tab, pane, tabNow) {
  pane.innerHTML = '<div class="skel" aria-label="loading"><i></i><i></i><i></i></div>';
  const guard = async (p, ok) => { const { error } = await p; if (error) toast(error.message, true); else if (ok) toast(ok); draw(); };
  const draw = async () => {
    if (tabNow() !== tab) return;
    if (tab === 'proj') {
      const { data, error } = await sb.from('projects').select('*, bookings!projects_booking_id_fkey(full_name,code,grade)').order('created_at', { ascending: false });
      if (error) { pane.innerHTML = `<p class="empty">${esc(error.message)}</p>`; return; }
      const pend = data.filter((p) => p.status === 'pending').length;
      pane.innerHTML = `<div class="pcard pad"><h3>🚀 معرض المشاريع</h3><p class="dim">مشاريع الطلاب مش بتظهر للعامة غير بعد موافقتك. ${pend ? `<b>${pend} مستني مراجعة</b>` : 'مفيش حاجة مستنية.'} · المعرض العام: <a class="ul" href="#/showcase" target="_blank">#/showcase</a></p></div>
      ${data.map((p) => `<article class="item"><div class="item__h"><b>${p.featured ? '⭐ ' : ''}${esc(p.title)}</b><span class="sticker mono ${p.status === 'approved' ? 'ok' : p.status === 'pending' ? 's4' : ''}" dir="ltr">${p.status.toUpperCase()}</span></div>
        <p class="dim">${esc(p.bookings?.full_name || '')} · ${esc(p.bookings?.code || '')} ${p.tech ? '· ' + esc(p.tech) : ''}</p>${p.description ? `<p class="prewrap">${esc(p.description)}</p>` : ''}
        <div class="rowact">${p.url ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(p.url))}">المشروع ↗</a>` : ''}${p.repo_url ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="${esc(safeUrl(p.repo_url))}">الكود ↗</a>` : ''}
        ${p.status !== 'approved' ? `<button class="btn btn--sm" data-ps="${p.id}|approved">✅ انشر</button>` : `<button class="btn btn--sm" data-ps="${p.id}|hidden">إخفاء</button><button class="btn btn--sm" data-pf="${p.id}|${!p.featured}">${p.featured ? 'شيل التمييز' : '⭐ ميّز'}</button>`}<button class="btn btn--sm red" data-pd="${p.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش مشاريع من الطلاب.</p>'}`;
    } else {
      const { data, error } = await sb.from('forum_posts').select('*, bookings!forum_posts_booking_id_fkey(full_name,code)').order('created_at', { ascending: true });
      if (error) { pane.innerHTML = `<p class="empty">${esc(error.message)}</p>`; return; }
      const th = data.filter((p) => !p.parent_id).reverse(); const rep = (id) => data.filter((r) => r.parent_id === id);
      const who = (p) => p.booking_id ? `${esc(p.bookings?.full_name || '')} (${esc(p.bookings?.code || '')})` : '👑 Peso';
      pane.innerHTML = `<div class="pcard pad"><h3>💬 المنتدى</h3><p class="dim">رد على الطلاب، ثبّت سؤال، علّم أحسن إجابة، أو اخفي أي حاجة مش مناسبة.</p>
      <form class="form" id="nform" novalidate><label class="field"><span>منشور جديد منك</span><input name="title" maxlength="120" placeholder="العنوان" required /></label><label class="field"><textarea name="body" rows="3" maxlength="2000" placeholder="النص"></textarea></label><button class="btn btn--sm" type="submit">انشر كـ Peso</button></form></div>
      ${th.map((t) => `<article class="item thread ${t.pinned ? 'pin' : ''} ${t.hidden ? 'past' : ''}"><div class="item__h"><b>${t.pinned ? '📌 ' : ''}${esc(t.title)}</b><span class="sticker mono ${t.solved ? 'ok' : ''}" dir="ltr">${t.hidden ? 'HIDDEN' : t.solved ? 'SOLVED' : rep(t.id).length + ' ↩'}</span></div>
        <p class="dim">${who(t)} · ${ago(t.created_at)}</p><p class="prewrap">${esc(t.body)}</p>
        ${rep(t.id).map((r) => `<div class="reply ${!r.booking_id ? 'teacher' : ''} ${r.best ? 'best' : ''} ${r.hidden ? 'past' : ''}"><b>${who(r)}${r.best ? ' ✅' : ''}</b><span class="dim"> · ${ago(r.created_at)}</span><p class="prewrap">${esc(r.body)}</p><div class="rowact"><button class="btn btn--sm" data-fb="${r.id}|${!r.best}">${r.best ? 'شيل ✅' : '✅ أحسن إجابة'}</button><button class="btn btn--sm" data-fh="${r.id}|${!r.hidden}">${r.hidden ? 'إظهار' : 'إخفاء'}</button><button class="btn btn--sm red" data-fd="${r.id}">🗑</button></div></div>`).join('')}
        <form class="rform" data-parent="${t.id}"><input name="body" maxlength="2000" placeholder="رد كـ Peso..." required /><button class="btn btn--sm" type="submit">رد</button></form>
        <div class="rowact"><button class="btn btn--sm" data-fp="${t.id}|${!t.pinned}">${t.pinned ? 'فك التثبيت' : '📌 تثبيت'}</button><button class="btn btn--sm" data-fs="${t.id}|${!t.solved}">${t.solved ? 'افتح تاني' : '✔ اتحل'}</button><button class="btn btn--sm" data-fh="${t.id}|${!t.hidden}">${t.hidden ? 'إظهار' : 'إخفاء'}</button><button class="btn btn--sm red" data-fd="${t.id}">🗑</button></div></article>`).join('') || '<p class="empty">لسه مفيش أسئلة.</p>'}`;
    }
  };
  const sp = (v) => v.split('|');
  pane.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ps) { const [id, s] = sp(d.ps); guard(sb.from('projects').update({ status: s }).eq('id', id), s === 'approved' ? 'اتنشر ✓' : 'اتخفى'); }
    else if (d.pf) { const [id, v] = sp(d.pf); guard(sb.from('projects').update({ featured: v === 'true' }).eq('id', id)); }
    else if (d.pd) { if ((await askConfirm('تمسح المشروع؟'))) guard(sb.from('projects').delete().eq('id', d.pd), 'اتمسح'); }
    else if (d.fb) { const [id, v] = sp(d.fb); guard(sb.from('forum_posts').update({ best: v === 'true' }).eq('id', id)); }
    else if (d.fh) { const [id, v] = sp(d.fh); guard(sb.from('forum_posts').update({ hidden: v === 'true' }).eq('id', id)); }
    else if (d.fp) { const [id, v] = sp(d.fp); guard(sb.from('forum_posts').update({ pinned: v === 'true' }).eq('id', id)); }
    else if (d.fs) { const [id, v] = sp(d.fs); guard(sb.from('forum_posts').update({ solved: v === 'true' }).eq('id', id)); }
    else if (d.fd) { if ((await askConfirm('تمسح؟'))) guard(sb.from('forum_posts').delete().eq('id', d.fd), 'اتمسح'); }
  };
  pane.onsubmit = (e) => {
    e.preventDefault(); const f = e.target; const body = f.body.value.trim(); if (!body) return;
    if (f.id === 'nform') { if (!f.title.value.trim()) return; guard(sb.from('forum_posts').insert({ title: f.title.value.trim(), body, pinned: false }), 'اتنشر ✓'); }
    else guard(sb.from('forum_posts').insert({ parent_id: f.dataset.parent, body }), 'اتنشر ✓');
  };
  draw();
}

/* ---------- public showcase page ---------- */
export async function renderShowcase(app) {
  document.body.classList.add('ac-mode');
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">${WM}</a><div class="navr">${installBtn('btn btn--sm navinst')}${controls()}<a href="#top" class="btn btn--sm">الرئيسية</a><a href="#/student" class="btn btn--sm navbook">دخول الطلاب</a></div></nav>
  <div class="acwrap wide"><header class="shead"><span class="sticker s4 mono" dir="ltr">SHOWCASE</span><h1>مشاريع طلاب كود بوي</h1><p class="dim">حاجات اتبنت بإيد طلابنا من الصفر. 🔥</p></header><div id="shgrid" class="shgrid"><div class="skel" aria-label="loading"><i></i><i></i><i></i></div></div>
  <div class="pcard pad cta"><h3>عايز مشروعك يبقى هنا؟</h3><a class="btn" href="#book">احجز مكانك</a></div></div>`;
  const { data } = await sb.rpc('public_showcase');
  document.getElementById('shgrid').innerHTML = (data || []).map((p) => projCard(p)).join('') || '<p class="empty">المعرض بيتجهز... أول المشاريع قريب!</p>';
  initI18n();
}

/* ---------- countdown ---------- */
export function startCountdown(root, onUnlock) {
  const tick = () => {
    root.querySelectorAll('[data-cd]').forEach((el) => {
      const t = new Date(el.dataset.cd).getTime(); const unlock = +el.dataset.unlock || 0; let s = Math.floor((t - Date.now()) / 1000);
      if (s <= 0) { el.textContent = 'ابتدت!'; return; }
      const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
      const p = (n) => String(n).padStart(2, '0');
      el.textContent = (d ? d + ' يوم ' : '') + `${p(h)}:${p(m)}:${p(s)}`;
      if (unlock && !el.dataset.fired && t - Date.now() <= unlock * 1000) { el.dataset.fired = 1; onUnlock && onUnlock(); }
    });
  };
  tick(); return setInterval(tick, 1000);
}
export function icsOf(x) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const end = new Date(new Date(x.starts_at).getTime() + x.duration_min * 60000);
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Code Boy//AR', 'BEGIN:VEVENT', `UID:${x.id}@codeboy`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(x.starts_at)}`, `DTEND:${f(end)}`, `SUMMARY:Code Boy: ${x.title}`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Class starts in 15 minutes', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'class.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
