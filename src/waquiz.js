import { esc, fmtD, toast, copyText } from './ui.js';
const SITE = 'https://peso-9900.github.io/bso-academy/#/student';
const ic = (d) => `<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const WAI = ic('<path d="M21 12a8 8 0 01-11.5 7.2L4 21l1.8-5.4A8 8 0 1121 12z"/>');
const CPI = ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 012-2h10"/>');
const num = (p) => { const n = String(p || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '20'); return n.length >= 10 ? n : ''; };
export function quizMsg(q, who) {
  const manual = q.kind === 'manual';
  const L = [];
  L.push(who ? `أهلاً ${who} 👋` : 'أهلاً يا أبطال 👋');
  L.push('', '🧠 *كويز جديد على كود بوي*', `📝 ${q.title}`);
  if (q.lesson) L.push(`📚 الدرس رقم ${q.lesson}`);
  L.push(`🎯 الدرجة النهائية: ${q.max_score || 20}`);
  if (manual && q.starts_at) L.push(`⏰ بيفتح: ${fmtD(q.starts_at)}`);
  if (manual && q.ends_at) L.push(`⌛ بيقفل: ${fmtD(q.ends_at)}`);
  if (!manual) L.push('✅ متاح تحله من دلوقتي (أول محاولة هي الرسمية)');
  else L.push('⚠️ التسليم مرة واحدة بس، وبعد القفل مفيش تسليم');
  L.push('', 'ادخل بوابة الطلاب بكودك:', SITE, '', 'بالتوفيق يا بطل 💪', '— Mr. Peso · Code Boy');
  return L.join('\n');
}
export function taskMsg(t, who) {
  const L = [];
  L.push(who ? `أهلاً ${who} 👋` : 'أهلاً يا أبطال 👋');
  L.push('', '📌 *تاسك جديد على كود بوي*', `📝 ${t.title}`);
  if (t.description) L.push(`📄 ${String(t.description).slice(0, 160)}`);
  L.push(`🎯 الدرجة النهائية: ${t.max_score || 10}`);
  if (t.due_at) L.push(`⏰ آخر ميعاد للتسليم: ${fmtD(t.due_at)}`);
  L.push('⚠️ سلّمه من البوابة قبل الميعاد (تقدر تعدّل تسليمك لحد ما يتصحح)', '', 'ادخل بوابة الطلاب بكودك:', SITE, '', 'بالتوفيق يا بطل 💪', '— Mr. Peso · Code Boy');
  return L.join('\n');
}
export const openTaskWA = (t, rows) => openQuizWA(t, rows, taskMsg, 'التاسك');
export function openQuizWA(q, rows, mf = quizMsg, what = 'الكويز') {
  const tg = rows.filter((r) => (q.grp === 'all' || r.grade === q.grp) && (q.mode === 'all' || r.mode === q.mode));
  const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const grpMsg = mf(q, '');
  const list = tg.map((r) => { const s = num(r.phone), g = num(r.guardian_phone); const m1 = mf(q, first(r.full_name)); const m2 = mf(q, 'ولي أمر ' + first(r.full_name)).replace('على كود بوي', 'على كود بوي لابنك');
    return `<div class="waq__r"><b>${esc(r.full_name)} <span class="code mono">${esc(r.code)}</span></b><span class="waq__lk">${s ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="https://wa.me/${s}?text=${encodeURIComponent(m1)}">${WAI}<span>الطالب</span></a>` : '<i class="dim">مفيش رقم</i>'}${g ? `<a class="btn btn--sm" target="_blank" rel="noopener" href="https://wa.me/${g}?text=${encodeURIComponent(m2)}">${WAI}<span>ولي الأمر</span></a>` : ''}</span></div>`; }).join('') || '<p class="empty">مفيش طلاب في المجموعة دي لسه.</p>';
  const w = document.createElement('div'); w.className = 'dlgbg'; w.setAttribute('data-notr', '');
  w.innerHTML = `<div class="dlg waq" role="dialog" aria-modal="true"><h3 class="dlg__t">${WAI} ابعت ${what} على واتساب</h3><p class="dlg__m dim">${esc(q.title)} · ${tg.length} طالب. بتتفتح محادثة واتساب بتاعتك برسالة جاهزة وإنت اللي بتدوس إرسال.</p>
  <textarea class="dlg__in" id="waq-t" rows="9" data-noic readonly>${esc(grpMsg)}</textarea>
  <div class="dlg__b"><button class="btn" type="button" id="waq-c">${CPI}<span>نسخ للجروب</span></button><button class="btn btn--sm" type="button" data-no="1">قفل</button></div>
  <div class="waq__l">${list}</div></div>`;
  const done = () => { document.removeEventListener('keydown', key, true); w.remove(); document.body.classList.remove('dlg-open'); };
  const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); done(); } };
  w.addEventListener('click', async (e) => { if (e.target === w || e.target.closest('[data-no]')) done(); else if (e.target.closest('#waq-c')) toast((await copyText(grpMsg)) ? 'اتنسخت ✓ الصقها في الجروب' : 'مقدرتش أنسخ، حدد النص وانسخه', false); });
  document.addEventListener('keydown', key, true); document.body.classList.add('dlg-open'); document.body.appendChild(w);
}

export function sessMsg(x, who) {
  const st = new Date(x.starts_at); const L = [];
  L.push(who ? `أهلاً ${who} 👋` : 'أهلاً يا أبطال 👋');
  L.push('', '🎥 *تذكير بحصة كود بوي*', `📝 ${x.title}`, `📅 ${st.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}`, `⏰ الساعة ${st.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' })} (${x.duration_min || 90} دقيقة)`);
  if (x.place) L.push(`📍 المكان: ${x.place}`);
  if (x.link) L.push(`💻 اللينك: ${x.link}`);
  if (x.note) L.push(`📌 ${x.note}`);
  L.push('', 'متنساش تحضر في معادك 💪', '— Mr. Peso · Code Boy');
  return L.join('\n');
}
export const openSessWA = (x, rows) => openQuizWA(x, rows, sessMsg, 'تذكير الحصة');
