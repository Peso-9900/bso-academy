import { sb } from './supabase.js';
import { askConfirm, askPrompt } from './dialog.js';
import { esc, fmtD, toast, copyText } from './ui.js';

import etisalatUrl from './logos/etisalat-cash.webp';
import orangeUrl from './logos/orange-cash.png';
export const LOGO = {
  etisalat: `<img src="${etisalatUrl}" class="plogo plogo--e" alt="Etisalat Cash" />`,
  orange: `<img src="${orangeUrl}" class="plogo plogo--o" alt="Orange Cash" />`,
};
export const MNAME = { etisalat: 'اتصالات كاش', orange: 'أورنج كاش' };
const ST = { pending: ['⏳ بتتراجع', 'wait'], approved: ['✔ اتقبلت', 'ok'], rejected: ['✖ اترفضت', 'bad'] };
const ERR = { item: 'اختار الدفع لإيه', method: 'اختار طريقة الدفع', amount: 'اكتب المبلغ صح', proof: 'ارفع صورة التحويل', limit: 'عندك ٥ طلبات مستنية بالفعل. استنى المراجعة.' };

export const methodCard = (m, num, pick) => `<label class="pm ${m}">${pick ? `<input type="radio" name="method" value="${m}" />` : ''}${LOGO[m]}<span class="pm__t"><b>${MNAME[m]}</b><span class="mono" dir="ltr">${esc(num || '')}</span></span>${pick ? '' : `<button type="button" class="btn btn--sm" data-copynum="${esc(num)}">نسخ</button>`}</label>`;

async function shrink(file) {
  if (!/^image\//.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82)); return blob && blob.size < file.size ? blob : file;
  } catch { return file; }
}

export async function mountStudentPay(pane, ctx) {
  const { tok, me } = ctx; pane.innerHTML = '<div class="skel" aria-label="loading"><i></i><i></i><i></i></div>';
  const draw = async () => {
    const { data } = await sb.rpc('student_payments', { p_token: tok }); if (!data || ctx.tabNow() !== 'pay') return;
    const pay = data.pay || {}; const prices = data.prices || []; const courses = data.courses || [];
    const opts = [...prices.map((p) => ({ l: p.label, v: p.price })), ...courses.map((c) => ({ l: c.title, v: '' })), { l: 'حصة واحدة', v: '' }, { l: 'أخرى', v: '' }];
    const amt = (v) => { const m = String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(?:\.\d+)?/); return m ? m[0] : ''; };
    const pending = data.list.filter((x) => x.status === 'pending').length;
    pane.innerHTML = `${data.locked ? '<div class="lockbn">🔒 المحتوى مقفول لحد ما الدفع يتراجع ويتقبل. ادفع وابعت الإيصال هنا وهيتفتح لك.</div>' : data.list.some((x) => x.status === 'approved') ? '<div class="okbn"><span class="okc"><svg viewBox="0 0 24 24" fill="none" stroke="#a6f21b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>اشتراكك مفعّل. كل المحتوى مفتوح لك.</span></div>' : ''}
    <div class="payhead pcard pad"><h3>💳 طرق الدفع</h3><p class="dim">حوّل المبلغ على أحد الرقمين، وبعدين ارفع صورة التحويل تحت. هنراجعها ونفتح لك الكورس.</p>
      <div class="pmgrid">${methodCard('etisalat', pay.etisalat)}${methodCard('orange', pay.orange)}</div></div>
    <div class="pcard pad"><h3>📤 ابعت إيصال التحويل</h3>
      <form class="form payform" id="payform" novalidate>
        <label class="field"><span>بتدفع لإيه؟</span><select name="item">${opts.map((o) => `<option value="${esc(o.l)}" data-amt="${esc(amt(o.v))}">${esc(o.l)}${o.v ? ' · ' + esc(o.v) : ''}</option>`).join('')}</select></label>
        <label class="field"><span>المبلغ اللي حولته (جنيه)</span><input name="amount" type="number" inputmode="decimal" min="1" dir="ltr" class="mono" value="${amt(opts[0] && opts[0].v)}" required /></label>
        <div class="field"><span>حولت على أنهي رقم؟</span><div class="pmgrid">${methodCard('etisalat', pay.etisalat, 1)}${methodCard('orange', pay.orange, 1)}</div></div>
        <label class="field"><span>الرقم اللي حولت منه</span><input name="from" dir="ltr" inputmode="tel" class="mono" placeholder="01XXXXXXXXX" value="${esc(me.phone || '')}" /></label>
        <label class="field"><span>صورة التحويل (سكرين شوت)</span><input name="file" type="file" accept="image/*" required /></label>
        <img id="pprev" class="pprev" alt="" hidden />
        <button class="btn btn--lg btn--block" type="submit">ابعت للمراجعة</button>
      </form></div>
    ${data.list.length ? `<h3 class="sec">طلباتي ${pending ? `<span class="sticker s4 mono" dir="ltr">${pending} PENDING</span>` : ''}</h3>${data.list.map((x) => `<article class="item payitem ${x.status}"><div class="item__h"><b>${esc(x.item)}</b><span class="pill st-${x.status}">${ST[x.status][0]}</span></div><div class="payrow">${LOGO[x.method]}<div><b class="mono">${Number(x.amount)} ج</b><p class="dim">${MNAME[x.method]} · ${fmtD(x.created_at)}</p></div></div>${x.admin_note ? `<p class="fb">ملاحظة المدرس: ${esc(x.admin_note)}</p>` : ''}</article>`).join('')}` : ''}`;
    pane.querySelectorAll('.payitem').forEach((el, i) => { const x = data.list[i]; if (x && x.status === 'approved') el.insertAdjacentHTML('beforeend', `<div class="rowact"><button class="btn btn--sm" type="button" data-rcpt="${i}">🧾 اطبع الإيصال</button></div>`); });
    pane.onclick = async (e) => {
      const r = e.target.closest('[data-rcpt]');
      if (r) { const x = data.list[+r.dataset.rcpt]; const w = window.open('', '_blank'); if (!w) { toast('اسمح بالنوافذ المنبثقة', true); return; } const d = new Date(x.decided_at || x.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
        w.document.write(`<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>إيصال دفع</title><style>body{font-family:Cairo,Tahoma,sans-serif;max-width:520px;margin:30px auto;padding:24px;border:4px solid #111;border-radius:18px}h1{margin:0 0 4px}.r{display:flex;justify-content:space-between;border-bottom:2px dashed #999;padding:10px 0}.big{font-size:28px;font-weight:900}button{margin-top:18px;padding:10px 18px;font:inherit;font-weight:700}@media print{button{display:none}}</style><h1>Code Boy كود بوي</h1><p>إيصال استلام دفع</p><div class="r"><span>الاسم</span><b>${esc(me.name || '')}</b></div><div class="r"><span>كود الطالب</span><b>${esc(me.code || '')}</b></div><div class="r"><span>عن</span><b>${esc(x.item)}</b></div><div class="r"><span>طريقة الدفع</span><b>${MNAME[x.method]}</b></div><div class="r"><span>التاريخ</span><b>${d}</b></div><div class="r"><span>المبلغ</span><b class="big">${Number(x.amount)} جنيه</b></div><p>تم استلام المبلغ وتفعيل الاشتراك. شكرًا لك!</p><button onclick="print()">طباعة / حفظ PDF</button>`); w.document.close(); return; }
      const b = e.target.closest('[data-copynum]'); if (b) { e.preventDefault(); toast(await copyText(b.dataset.copynum) ? 'اتنسخ ✓' : 'مقدرتش أنسخ', false); } };
    const f = pane.querySelector('#payform');
    f.item.onchange = () => { const a = f.item.selectedOptions[0].dataset.amt; if (a) f.amount.value = a; };
    f.file.onchange = () => { const x = f.file.files[0]; const im = pane.querySelector('#pprev'); if (x && /^image\//.test(x.type)) { im.src = URL.createObjectURL(x); im.hidden = false; } else im.hidden = true; };
    f.onsubmit = async (e) => {
      e.preventDefault(); const btn = f.querySelector('[type=submit]'); const file = f.file.files[0]; const method = (f.querySelector('[name=method]:checked') || {}).value;
      if (!method) { toast(ERR.method, true); return; } if (!file) { toast(ERR.proof, true); return; } if (file.size > 12 * 1048576) { toast('الصورة كبيرة قوي', true); return; }
      btn.disabled = true; const lab = btn.textContent; btn.textContent = 'بيرفع الصورة...';
      const blob = await shrink(file); const path = `${me.bid}/${crypto.randomUUID()}/proof.${blob.type === 'image/jpeg' ? 'jpg' : 'png'}`;
      const up = await sb.storage.from('payments').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
      if (up.error) { btn.disabled = false; btn.textContent = lab; toast('رفع الصورة فشل. جرّب تاني.', true); return; }
      const { data: r, error } = await sb.rpc('student_pay_submit', { p_token: tok, p_item: f.item.value, p_amount: +f.amount.value, p_method: method, p_from: f.from.value.trim(), p_path: path });
      if (error || r.error) { btn.disabled = false; btn.textContent = lab; toast(error ? 'حصلت مشكلة' : ERR[r.error] || 'حصلت مشكلة', true); return; }
      toast('الإيصال اتبعت ✓ هنراجعه ونفتح لك'); draw();
    };
  };
  draw();
}

export async function mountAdminPay(pane, tabNow, S) {
  let flt = 'all'; let qq = '';
  pane.innerHTML = '<div class="skel" aria-label="loading"><i></i><i></i><i></i></div>';
  const draw = async () => {
    if (tabNow() !== 'pay') return;
    const [{ data: list, error }, { data: st }] = await Promise.all([sb.from('payments').select('*, bookings!payments_booking_id_fkey(full_name,code,phone,grade,mode)').order('created_at', { ascending: false }), sb.from('site_settings').select('value').eq('key', 'pay').maybeSingle()]);
    if (error) { pane.innerHTML = `<p class="empty">${esc(error.message)}</p>`; return; }
    const pay = (st && st.value) || {};
    const ok = list.filter((x) => x.status === 'approved'); const pend = list.filter((x) => x.status === 'pending');
    const total = ok.reduce((a, x) => a + Number(x.amount), 0);
    const urls = {}; const paths = pend.map((x) => x.proof_path).filter(Boolean);
    if (paths.length) { const { data: sg } = await sb.storage.from('payments').createSignedUrls(paths, 3600); (sg || []).forEach((s) => { urls[s.path] = s.signedUrl; }); }
    const card = (x) => { const b = x.bookings || {}; return `<article class="item payitem ${x.status}"><div class="item__h"><b>${esc(b.full_name || '')} <span class="code mono">${esc(b.code || '')}</span></b><span class="pill st-${x.status}">${ST[x.status][0]}</span></div>
      <div class="payrow">${LOGO[x.method]}<div><b class="mono">${Number(x.amount)} ج</b> · ${esc(x.item)}<p class="dim">${MNAME[x.method]} · من <span class="mono" dir="ltr">${esc(x.from_number || '-')}</span> · ${fmtD(x.created_at)}</p></div></div>
      ${urls[x.proof_path] ? `<a href="${esc(urls[x.proof_path])}" target="_blank" rel="noopener"><img class="proof" src="${esc(urls[x.proof_path])}" alt="إيصال" loading="lazy" /></a>` : x.proof_path ? `<button class="btn btn--sm" data-proof="${esc(x.proof_path)}">عرض الإيصال</button>` : ''}
      ${x.admin_note ? `<p class="fb">${esc(x.admin_note)}</p>` : ''}
      <div class="rowact">${x.status === 'pending' ? `<button class="btn btn--sm okb" data-pa="${x.id}|approved">✅ قبول وفتح الكورس</button><button class="btn btn--sm red" data-pa="${x.id}|rejected">❌ رفض</button>` : `<button class="btn btn--sm" data-pa="${x.id}|pending">رجّعه للمراجعة</button>`}<button class="btn btn--sm red" data-pdel="${x.id}">🗑</button></div></article>`; };
    const mk = {}; ok.forEach((x) => { const k = x.created_at.slice(0, 7); mk[k] = (mk[k] || 0) + Number(x.amount); });
    const months = []; const nd = new Date(); for (let i = 5; i >= 0; i--) { const d = new Date(nd.getFullYear(), nd.getMonth() - i, 1); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); months.push([k.slice(5), mk[k] || 0]); }
    const mx = Math.max(1, ...months.map((m) => m[1]));
    const chart = `<div class="pcard pad"><h3>📈 الإيرادات (آخر 6 شهور)</h3><svg viewBox="0 0 300 130" class="rchart" role="img" aria-label="الإيرادات">${months.map(([k, v], i) => { const h = Math.round(v / mx * 80); return `<rect x="${i * 50 + 8}" y="${100 - h}" width="34" height="${h}" rx="4" fill="${v ? '#a6f21b' : '#eee'}" stroke="#111" stroke-width="2.500"/><text x="${i * 50 + 25}" y="118" text-anchor="middle" font-size="11" font-weight="700">${k}</text>${v ? `<text x="${i * 50 + 25}" y="${94 - h}" text-anchor="middle" font-size="10" font-weight="900">${v}</text>` : ''}`; }).join('')}</svg></div>`;
    const hist = list.filter((x) => x.status !== 'pending' && (flt === 'all' || x.status === flt) && (!qq || ((x.bookings || {}).full_name + ' ' + (x.bookings || {}).code + ' ' + x.item + ' ' + x.from_number).toLowerCase().includes(qq)));
    const bar = `<div class="pbar"><div class="chips">${[['all', 'الكل'], ['approved', 'المقبولة'], ['rejected', 'المرفوضة']].map(([k, l]) => `<button type="button" class="chip ${flt === k ? 'on' : ''}" data-flt="${k}">${l}</button>`).join('')}</div><input id="pq" type="search" placeholder="ابحث بالاسم أو الكود أو الرقم" value="${esc(qq)}" /><button type="button" class="btn btn--sm" data-csv="1">⬇️ تصدير CSV</button></div>`;
    S.payList = list; S.pys = list;
    setTimeout(() => { const pq = pane.querySelector('#pq'); if (qq && pq) { pq.focus(); pq.setSelectionRange(qq.length, qq.length); } }, 0);
    pane.innerHTML = `<div class="kpis">${[['مستنية مراجعة', pend.length, 'p'], ['اتقبلت', ok.length, 'g'], ['إجمالي المقبول (ج)', total.toLocaleString('en'), 'y'], ['كل الطلبات', list.length, 'b']].map(([l, v, c]) => `<div class="kpi ${c}"><b class="mono">${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="two2"><div>
      ${chart}
      <div class="pcard pad"><h3>⚙️ إعدادات الدفع</h3><form class="form" id="paycfg" novalidate>
        <label class="field"><span>رقم اتصالات كاش</span><input name="e" dir="ltr" class="mono" value="${esc(pay.etisalat || '')}" /></label>
        <label class="field"><span>رقم أورنج كاش</span><input name="o" dir="ltr" class="mono" value="${esc(pay.orange || '')}" /></label>
        <label class="chk"><input type="checkbox" name="gate" ${pay.gate ? 'checked' : ''}/> <span>اقفل المحتوى (مذكرات وفيديوهات) على اللي مدفعش (اللي تعلّمه «مجاني» في صفحة المحتوى بيفضل مفتوح)</span></label>
        <p class="dim">لو القفل مش متعلّم الطلاب بيشوفوا كل حاجة والدفع بيتسجل بس. لو متعلّم، المحتوى بيتقفل لحد ما الدفع يتقبل، إلا اللي معلّم مجاني.</p>
        <button class="btn btn--sm" type="submit">حفظ</button></form></div></div>
    <div>${pend.length ? `<h3 class="sec">مستنية مراجعة (${pend.length})</h3>${pend.map(card).join('')}` : '<p class="empty">مفيش طلبات دفع مستنية. 🎉</p>'}
    ${list.length > pend.length ? `<h3 class="sec">السجل</h3>${bar}${hist.map(card).join('') || '<p class="empty">مفيش نتايج.</p>'}` : ''}</div></div>`;
  };
  pane.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.flt) { flt = d.flt; draw(); return; }
    if (d.csv) { const rows = [['التاريخ', 'الاسم', 'الكود', 'العنصر', 'المبلغ', 'الطريقة', 'من رقم', 'الحالة']].concat((S.payList || []).map((x) => { const bk = x.bookings || {}; return [x.created_at.slice(0, 10), bk.full_name, bk.code, x.item, x.amount, x.method, x.from_number, x.status]; })); const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'payments.csv'; a.click(); return; }
    if (d.pa) {
      const [id, s] = d.pa.split('|'); let note = '';
      if (s === 'rejected') { note = (await askPrompt('اكتب سبب الرفض وهيظهر للطالب:', 'الصورة مش واضحة أو المبلغ ناقص', { title: 'رفض طلب الدفع', icon: '❌', ok: 'ارفض الطلب', cancel: 'رجوع', danger: true, rows: 3 })) ; if (note === null) return; }
      if (s === 'approved' && !(await askConfirm('اتأكد إنك استلمت الفلوس فعلًا. أول ما تقبل، كل كورسات الطالب هتتفتح له.', { title: 'قبول الدفع', icon: '✅', ok: 'أيوه، اقبل الدفع', cancel: 'رجوع', danger: false }))) return;
      const { error } = await sb.from('payments').update({ status: s, admin_note: note, decided_at: s === 'pending' ? null : new Date().toISOString() }).eq('id', id);
      if (error) toast(error.message, true); else { toast(s === 'approved' ? 'اتقبل وفُتح للطالب ✓' : s === 'rejected' ? 'الطلب اترفض والسبب ظاهر للطالب' : 'اتحدّث'); S.paypend = null; draw(); }
    } else if (d.pdel) { if ((await askConfirm('تمسح طلب الدفع ده؟', { title: 'مسح الطلب' }))) { await sb.from('payments').delete().eq('id', d.pdel); draw(); } }
    else if (d.proof) { const { data } = await sb.storage.from('payments').createSignedUrl(d.proof, 600); data && window.open(data.signedUrl, '_blank'); }
  };
  pane.oninput = (e) => { if (e.target.id === 'pq') { qq = e.target.value.trim().toLowerCase(); clearTimeout(pane._t); pane._t = setTimeout(async () => { draw(); }, 250); } };
  pane.onsubmit = async (e) => {
    e.preventDefault(); const f = e.target; if (f.id !== 'paycfg') return;
    const { error } = await sb.from('site_settings').upsert({ key: 'pay', value: { etisalat: f.e.value.trim(), orange: f.o.value.trim(), gate: f.gate.checked, note: '' } });
    toast(error ? error.message : 'اتحفظ ✓', !!error);
  };
  draw();
}
