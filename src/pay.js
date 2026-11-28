import { sb } from './supabase.js';
import { esc, fmtD, toast, copyText } from './ui.js';

export const LOGO = {
  etisalat: '<svg viewBox="0 0 64 64" class="plogo" aria-label="Etisalat"><rect width="64" height="64" rx="14" fill="#e60000"/><text x="32" y="43" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="30" fill="#fff">e&amp;</text></svg>',
  orange: '<svg viewBox="0 0 64 64" class="plogo" aria-label="Orange"><rect width="64" height="64" rx="6" fill="#ff7900"/><rect x="6" y="46" width="12" height="12" fill="#fff" opacity="0"/><text x="6" y="56" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#fff">orange</text></svg>',
};
export const MNAME = { etisalat: 'اتصالات كاش', orange: 'أورنج كاش' };
const ST = { pending: ['⏳ بتتراجع', 'wait'], approved: ['✅ اتقبلت', 'ok'], rejected: ['❌ اترفضت', 'bad'] };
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
  const { tok, me } = ctx; pane.innerHTML = '<p class="empty">جاري التحميل...</p>';
  const draw = async () => {
    const { data } = await sb.rpc('student_payments', { p_token: tok }); if (!data || ctx.tabNow() !== 'pay') return;
    const pay = data.pay || {}; const prices = data.prices || []; const courses = data.courses || [];
    const opts = [...prices.map((p) => ({ l: p.label, v: p.price })), ...courses.map((c) => ({ l: c.title, v: '' })), { l: 'حصة واحدة', v: '' }, { l: 'أخرى', v: '' }];
    const amt = (v) => { const m = String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(?:\.\d+)?/); return m ? m[0] : ''; };
    const pending = data.list.filter((x) => x.status === 'pending').length;
    pane.innerHTML = `${data.locked ? '<div class="lockbn">🔒 المحتوى مقفول لحد ما الدفع يتراجع ويتقبل. ادفع وابعت الإيصال هنا وهيتفتح لك.</div>' : data.list.some((x) => x.status === 'approved') ? '<div class="okbn">✅ اشتراكك مفعّل. كل المحتوى مفتوح لك.</div>' : ''}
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
  pane.onclick = async (e) => { const b = e.target.closest('[data-copynum]'); if (b) { e.preventDefault(); toast(await copyText(b.dataset.copynum) ? 'اتنسخ ✓' : 'مقدرتش أنسخ', false); } };
  draw();
}

export async function mountAdminPay(pane, tabNow, S) {
  pane.innerHTML = '<p class="empty">جاري التحميل...</p>';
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
    pane.innerHTML = `<div class="kpis">${[['مستنية مراجعة', pend.length, 'p'], ['اتقبلت', ok.length, 'g'], ['إجمالي المقبول (ج)', total.toLocaleString('en'), 'y'], ['كل الطلبات', list.length, 'b']].map(([l, v, c]) => `<div class="kpi ${c}"><b class="mono">${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="two2"><div>
      <div class="pcard pad"><h3>⚙️ إعدادات الدفع</h3><form class="form" id="paycfg" novalidate>
        <label class="field"><span>رقم اتصالات كاش</span><input name="e" dir="ltr" class="mono" value="${esc(pay.etisalat || '')}" /></label>
        <label class="field"><span>رقم أورنج كاش</span><input name="o" dir="ltr" class="mono" value="${esc(pay.orange || '')}" /></label>
        <label class="chk"><input type="checkbox" name="gate" ${pay.gate ? 'checked' : ''}/> <span>اقفل المحتوى (مذكرات وفيديوهات) على الطالب لحد ما دفعه يتقبل</span></label>
        <p class="dim">لو القفل مقفول (الوضع الحالي) الطلاب بيشوفوا كل حاجة زي الأول، والدفع بيتسجل بس.</p>
        <button class="btn btn--sm" type="submit">حفظ</button></form></div></div>
    <div>${pend.length ? `<h3 class="sec">مستنية مراجعة (${pend.length})</h3>${pend.map(card).join('')}` : '<p class="empty">مفيش طلبات دفع مستنية. 🎉</p>'}
    ${list.length > pend.length ? `<h3 class="sec">السجل</h3>${list.filter((x) => x.status !== 'pending').map(card).join('')}` : ''}</div></div>`;
  };
  pane.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.pa) {
      const [id, s] = d.pa.split('|'); let note = '';
      if (s === 'rejected') { note = prompt('سبب الرفض (هيظهر للطالب):', 'الصورة مش واضحة أو المبلغ ناقص') ; if (note === null) return; }
      if (s === 'approved' && !confirm('تأكد إنك استلمت الفلوس، وهيتفتح الكورس للطالب.')) return;
      const { error } = await sb.from('payments').update({ status: s, admin_note: note, decided_at: s === 'pending' ? null : new Date().toISOString() }).eq('id', id);
      if (error) toast(error.message, true); else { toast(s === 'approved' ? 'اتقبل وفُتح للطالب ✓' : 'اتحدّث'); S.paypend = null; draw(); }
    } else if (d.pdel) { if (confirm('تمسح الطلب؟')) { await sb.from('payments').delete().eq('id', d.pdel); draw(); } }
    else if (d.proof) { const { data } = await sb.storage.from('payments').createSignedUrl(d.proof, 600); data && window.open(data.signedUrl, '_blank'); }
  };
  pane.onsubmit = async (e) => {
    e.preventDefault(); const f = e.target; if (f.id !== 'paycfg') return;
    const { error } = await sb.from('site_settings').upsert({ key: 'pay', value: { etisalat: f.e.value.trim(), orange: f.o.value.trim(), gate: f.gate.checked, note: '' } });
    toast(error ? error.message : 'اتحفظ ✓', !!error);
  };
  draw();
}
