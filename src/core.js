import { sb } from './supabase.js';
import { mountResponsiveCard, downloadCard, GRADE_LABEL } from './card.js';

const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const phoneOk = (p) => /^01[0125]\d{8}$/.test(p);
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

export const FORM_HTML = `
  <form class="form" id="bform" novalidate>
    <label class="field"><span>الاسم ثلاثي</span>
      <input name="name" autocomplete="name" placeholder="مثال: أحمد محمد علي" required />
      <em class="err" data-for="name"></em></label>
    <div class="two">
      <label class="field"><span>رقم تليفونك</span>
        <input name="phone" inputmode="tel" dir="ltr" class="mono" placeholder="01XXXXXXXXX" maxlength="14" required />
        <em class="err" data-for="phone"></em></label>
      <label class="field"><span>رقم تليفون ولي الأمر</span>
        <input name="guardian" inputmode="tel" dir="ltr" class="mono" placeholder="01XXXXXXXXX" maxlength="14" required />
        <em class="err" data-for="guardian"></em></label>
    </div>
    <div class="field"><span>انت في أنهي سنة؟</span>
      <div class="years">
        <label class="year"><input type="radio" name="year" value="first" /><div><b class="mono">A</b><strong>أولى بكالوريا</strong><small>كودك هيبدأ بـ A</small></div></label>
        <label class="year"><input type="radio" name="year" value="second" /><div><b class="mono">B</b><strong>تانية بكالوريا</strong><small>كودك هيبدأ بـ B</small></div></label>
      </div>
      <em class="err" data-for="year"></em>
    </div>
    <div class="field"><span>هتحضر إزاي؟</span>
      <div class="years">
        <label class="year"><input type="radio" name="mode" value="center" checked /><div><b>🏫</b><strong>في السنتر</strong><small>حضور وجهًا لوجه</small></div></label>
        <label class="year"><input type="radio" name="mode" value="online" /><div><b>💻</b><strong>أونلاين</strong><small>من البيت</small></div></label>
      </div>
    </div>
    <button class="btn btn--lg btn--block" id="submitbtn" type="submit"><span>تأكيد الحجز</span></button>
    <p class="form__note mono" dir="ltr">// بياناتك سرية ومحدش يشوفها غير المدرّس</p>
    <p class="err err--form" id="formerr"></p>
  </form>`;

export function renderBooking(wrap, theme) {
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo) {
    const g = demo === 'a' ? 'A' : 'B';
    showCard(wrap, theme, { id: 'demo', code: g + '7', seq: 7, grade: g, full_name: 'محمد أحمد علي حسن', mode: demo === 'a' ? 'center' : 'online', phone: '01012345678', guardian_phone: '01198765432', created_at: new Date().toISOString() }, true, true);
    return;
  }
  const saved = !PREVIEW && JSON.parse(localStorage.getItem('bso_card') || 'null');
  if (saved) { showCard(wrap, theme, saved, true); return; }
  wrap.innerHTML = FORM_HTML;
  const form = document.getElementById('bform');
  const setErr = (k, m) => { const e = form.querySelector(`[data-for="${k}"]`); if (e) e.textContent = m || ''; };
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const name = form.name.value.replace(/\s+/g, ' ').trim();
    const phone = toEn(form.phone.value).replace(/[\s-]/g, '');
    const guardian = toEn(form.guardian.value).replace(/[\s-]/g, '');
    const year = form.year.value;
    ['name', 'phone', 'guardian', 'year'].forEach((k) => setErr(k, ''));
    document.getElementById('formerr').textContent = '';
    let bad = false;
    if (name.split(' ').length < 3) { setErr('name', 'اكتب الاسم ثلاثي (اسمك واسم أبوك وجدك)'); bad = true; }
    if (!phoneOk(phone)) { setErr('phone', 'اكتب رقم موبايل مصري صحيح (11 رقم)'); bad = true; }
    if (!phoneOk(guardian)) { setErr('guardian', 'اكتب رقم ولي الأمر صحيح (11 رقم)'); bad = true; }
    if (phone && phone === guardian) { setErr('guardian', 'رقم ولي الأمر لازم يكون مختلف عن رقمك'); bad = true; }
    if (!year) { setErr('year', 'اختار السنة الدراسية'); bad = true; }
    if (bad) return;
    const btn = document.getElementById('submitbtn');
    btn.disabled = true; btn.classList.add('loading'); btn.firstElementChild.textContent = 'جاري الحجز...';
    let data, error = null;
    if (PREVIEW) { // design preview only: nothing is written to the database
      const g = year === 'first' ? 'A' : 'B';
      data = { id: 'preview', code: g + (1 + Math.floor(Math.random() * 9)), grade: g, name, phone, guardian_phone: guardian, mode: form.mode.value, created_at: new Date().toISOString() };
    } else {
      ({ data, error } = await sb.rpc('book_spot', { p_name: name, p_phone: phone, p_guardian: guardian, p_year: year, p_mode: form.mode.value === 'online' ? 'online' : 'center' }));
    }
    if (error) {
      btn.disabled = false; btn.classList.remove('loading'); btn.firstElementChild.textContent = 'تأكيد الحجز';
      const m = error.message || '';
      const map = { already_registered: 'الرقم ده مسجّل قبل كده. لو ضاع منك الكارت كلّم المدرّس.', invalid_name: 'الاسم لازم يكون ثلاثي.', invalid_phone: 'رقم التليفون غير صحيح.', invalid_guardian: 'رقم ولي الأمر غير صحيح.' };
      const key = Object.keys(map).find((k) => m.includes(k));
      document.getElementById('formerr').textContent = key ? map[key] : 'حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.';
      return;
    }
    const b = { ...data, full_name: data.name, seq: parseInt(data.code.slice(1), 10) };
    if (!PREVIEW) localStorage.setItem('bso_card', JSON.stringify(b));
    showCard(wrap, theme, b, false);
  });
}

export function showCard(wrap, theme, b, returning, demo) {
  wrap.innerHTML = `
  <div class="success">
    <div class="success__msg">
      <div class="check">✓</div>
      <h3>${returning ? 'حجزك مسجّل' : 'تم الحجز بنجاح!'}</h3>
      <p>كودك هو <b class="mono acc big">${b.code}</b> في مجموعة <b>${GRADE_LABEL[b.grade]}</b>.<br class="br-m"> احفظ الكارت وصوّره، وهتحتاجه معاك.</p>
      <p><a class="btn btn--sm" href="#/student">ادخل بوابة الطلاب ←</a></p>
    </div>
    <div class="cardstage" id="cardstage"></div>
    <div class="success__actions">
      <button class="btn btn--lg" id="dl">⬇ نزّل الكارت (صورة)</button>
      ${returning && !demo ? '<button class="btn btn--ghost btn--lg" id="again">حجز لطالب تاني</button>' : ''}
    </div>
  </div>`;
  const mc = mountResponsiveCard(document.getElementById('cardstage'), b, theme.brand);
  document.getElementById('dl').onclick = async (e) => { const t = e.currentTarget; t.disabled = true; t.textContent = 'جاري التجهيز...'; try { await downloadCard(mc.node(), b.code); } finally { t.disabled = false; t.textContent = '⬇ نزّل الكارت (صورة)'; } };
  const again = document.getElementById('again');
  if (again) again.onclick = () => { localStorage.removeItem('bso_card'); renderBooking(wrap, theme); };
  if (!returning) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
