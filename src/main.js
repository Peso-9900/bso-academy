import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';
import '@fontsource/cairo/latin-400.css';
import '@fontsource/cairo/latin-700.css';
import '@fontsource/cairo/latin-900.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './style.css';
import { sb } from './supabase.js';
import { mountCard, downloadCard, fitCard, GRADE_LABEL } from './card.js';
import { renderAdmin } from './admin.js';

const app = document.getElementById('app');
const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const phoneOk = (p) => /^01[0125]\d{8}$/.test(p);

let view = '';
function route() {
  const v = location.hash.startsWith('#/admin') ? 'admin' : 'landing';
  if (v === view) return;
  view = v;
  window.scrollTo(0, 0);
  if (v === 'admin') renderAdmin(app); else renderLanding();
}

function renderLanding() {
  document.body.classList.remove('admin-mode');
  app.innerHTML = `
  <canvas id="bg" aria-hidden="true"></canvas>
  <nav class="nav">
    <a class="logo" href="#top"><span class="lt">&lt;</span>BSO<span class="lt">/&gt;</span></a>
    <div class="nav__links"><a href="#about">عن الكورس</a><a href="#path">المسار</a><a href="#book" class="btn btn--sm">احجز مكانك</a></div>
  </nav>

  <header class="hero" id="top">
    <div class="hero__text">
      <div class="pill"><i class="dot"></i> التسجيل مفتوح | دفعة السنة الجاية</div>
      <h1 class="hero__title"><span class="typed" id="typed"></span><span class="caret"></span></h1>
      <p class="hero__sub">أنا <b>Peso</b> (<span class="mono acc">BSO</span>)، وهعلّمك البرمجة من الصفر بطريقة عملية وبسيطة. اتعلم تفكّر زي المبرمج، وابني حاجات حقيقية تفتخر بيها.</p>
      <div class="hero__cta">
        <a href="#book" class="btn btn--lg">احجز مكانك دلوقتي <span class="arrow">←</span></a>
        <a href="#path" class="btn btn--ghost btn--lg">شوف المسار</a>
      </div>
      <div class="stats">
        <div><b class="mono">2</b><span>مجموعات: A و B</span></div>
        <div><b class="mono">0→1</b><span>من الصفر للمشروع</span></div>
        <div><b class="mono">100%</b><span>عملي وتطبيقي</span></div>
      </div>
    </div>
    <div class="hero__code" dir="ltr">
      <div class="win">
        <div class="win__bar"><i></i><i></i><i></i><span class="mono">bso.academy / main.js</span></div>
        <pre class="win__body mono" id="codewin"></pre>
      </div>
      <div class="float f1 mono">{ }</div>
      <div class="float f2 mono">&lt;/&gt;</div>
      <div class="float f3 mono">01</div>
    </div>
  </header>

  <section class="section" id="about">
    <div class="section__head"><span class="tag mono">// 01 about</span><h2>ليه تحجز معايا؟</h2></div>
    <div class="cards3">
      <article class="feat"><div class="feat__ico mono">&gt;_</div><h3>تفكير قبل الكود</h3><p>مش حفظ أوامر. هتفهم المنطق اللي ورا أي برنامج، فتعرف تحل أي مشكلة.</p></article>
      <article class="feat"><div class="feat__ico mono">{ }</div><h3>تطبيق من أول يوم</h3><p>كل مفهوم بتتعلمه بتكتبه بإيدك وتشوفه شغال قدامك على طول.</p></article>
      <article class="feat"><div class="feat__ico mono">&lt;/&gt;</div><h3>مجموعات صغيرة</h3><p>أماكن محدودة في كل مجموعة، عشان كل طالب ياخد حقه في المتابعة.</p></article>
    </div>
  </section>

  <section class="section" id="path">
    <div class="section__head"><span class="tag mono">// 02 path</span><h2>رحلتك خطوة بخطوة</h2></div>
    <div class="term" dir="ltr">
      <div class="win__bar"><i></i><i></i><i></i><span class="mono">~/bso-academy</span></div>
      <div class="term__body mono">
        <div><span class="acc">$</span> bso start <span class="dim"># أول خطوة</span></div>
        <div class="o">✔ أساسيات التفكير البرمجي والمنطق</div>
        <div class="o">✔ أول برنامج بتكتبه بنفسك</div>
        <div class="o">✔ شروط، تكرار، ودوال</div>
        <div class="o">✔ مشاريع صغيرة تتطور مع الوقت</div>
        <div><span class="acc">$</span> bso book --seat <span class="dim"># انت هنا</span><span class="caret"></span></div>
      </div>
    </div>
  </section>

  <section class="section book" id="book">
    <div class="section__head"><span class="tag mono">// 03 book</span><h2>احجز مكانك دلوقتي</h2>
      <p>املا بياناتك وهيظهرلك كارت الحجز بالكود بتاعك فورًا.</p></div>
    <div id="bookwrap"></div>
  </section>

  <footer class="footer mono" dir="ltr">
    <span>&lt;BSO/&gt; Code Academy</span><span>Built with ♥ and a lot of code</span>
    <a href="#/admin" class="foot-admin">admin</a>
  </footer>`;
  startBg(); startTyping(); renderBookingArea();
}

function renderBookingArea() {
  const wrap = document.getElementById('bookwrap');
  const saved = JSON.parse(localStorage.getItem('bso_card') || 'null');
  if (saved) { showCard(wrap, saved, true); return; }
  wrap.innerHTML = `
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
        <label class="year"><input type="radio" name="year" value="first" /><div><b class="mono">A</b><strong>أولى ثانوي</strong><small>كودك هيبدأ بـ A</small></div></label>
        <label class="year"><input type="radio" name="year" value="second" /><div><b class="mono">B</b><strong>تانية ثانوي</strong><small>كودك هيبدأ بـ B</small></div></label>
      </div>
      <em class="err" data-for="year"></em>
    </div>
    <button class="btn btn--lg btn--block" id="submitbtn" type="submit"><span>تأكيد الحجز</span></button>
    <p class="form__note mono" dir="ltr">// بياناتك سرية ومحدش يشوفها غير المدرّس</p>
    <p class="err err--form" id="formerr"></p>
  </form>`;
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
    const { data, error } = await sb.rpc('book_spot', { p_name: name, p_phone: phone, p_guardian: guardian, p_year: year });
    if (error) {
      btn.disabled = false; btn.classList.remove('loading'); btn.firstElementChild.textContent = 'تأكيد الحجز';
      const m = error.message || '';
      const map = { already_registered: 'الرقم ده مسجّل قبل كده. لو ضاع منك الكارت كلّم المدرّس.', invalid_name: 'الاسم لازم يكون ثلاثي.', invalid_phone: 'رقم التليفون غير صحيح.', invalid_guardian: 'رقم ولي الأمر غير صحيح.' };
      const key = Object.keys(map).find((k) => m.includes(k));
      document.getElementById('formerr').textContent = key ? map[key] : 'حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.';
      return;
    }
    const b = { ...data, full_name: data.name, seq: parseInt(data.code.slice(1), 10) };
    localStorage.setItem('bso_card', JSON.stringify(b));
    showCard(wrap, b, false);
  });
}

function showCard(wrap, b, returning) {
  wrap.innerHTML = `
  <div class="success">
    <div class="success__msg">
      <div class="check">✓</div>
      <h3>${returning ? 'حجزك مسجّل' : 'تم الحجز بنجاح!'}</h3>
      <p>كودك هو <b class="mono acc big">${b.code}</b> في مجموعة <b>${GRADE_LABEL[b.grade]}</b>. احفظ الكارت وصوّره، وهتحتاجه معاك.</p>
    </div>
    <div class="cardstage"><div class="cardscale" id="cardhost"></div></div>
    <div class="success__actions">
      <button class="btn btn--lg" id="dl">⬇ نزّل الكارت (صورة)</button>
      ${returning ? '<button class="btn btn--ghost btn--lg" id="again">حجز لطالب تاني</button>' : ''}
    </div>
  </div>`;
  const node = mountCard(document.getElementById('cardhost'), b);
  fitCard(wrap.querySelector('.cardstage'));
  document.getElementById('dl').onclick = async (e) => { const t = e.currentTarget; t.disabled = true; t.textContent = 'جاري التجهيز...'; try { await downloadCard(node, b.code); } finally { t.disabled = false; t.textContent = '⬇ نزّل الكارت (صورة)'; } };
  const again = document.getElementById('again');
  if (again) again.onclick = () => { localStorage.removeItem('bso_card'); renderBookingArea(); };
  if (!returning) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* typing + code window */
function startTyping() {
  const el = document.getElementById('typed');
  const text = 'كل فكرة عظيمة بدأت بسطر كود';
  let i = 0;
  const tick = () => { if (!document.getElementById('typed')) return; el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 70); };
  setTimeout(tick, 400);
  const code = [
    ['c', '// every great idea started'],
    ['c', '// with a single line of code'],
    ['', ''],
    ['k', 'const ', 'v', 'student', 'p', ' = ', 's', '"you"', 'p', ';'],
    ['k', 'const ', 'v', 'teacher', 'p', ' = ', 's', '"Peso (BSO)"', 'p', ';'],
    ['', ''],
    ['k', 'function ', 'f', 'start', 'p', '(', 'v', 'idea', 'p', ') {'],
    ['', '  ', 'k', 'return ', 'v', 'idea', 'p', '.', 'f', 'build', 'p', '();'],
    ['p', '}'],
    ['', ''],
    ['f', 'start', 'p', '(', 's', '"your idea"', 'p', ');', 'cur', ''],
  ];
  const html = code.map((ln) => { let o = ''; for (let j = 0; j < ln.length; j += 2) { const c = ln[j], t = ln[j + 1] ?? ''; o += c === 'cur' ? '<span class="caret"></span>' : `<span class="t-${c || 'x'}">${t.replace(/</g, '&lt;')}</span>`; } return o; });
  const pre = document.getElementById('codewin'); let n = 0;
  const step = () => { if (!document.getElementById('codewin')) return; pre.innerHTML = html.slice(0, ++n).join('\n'); if (n < html.length) setTimeout(step, 420); };
  setTimeout(step, 900);
}

/* background: drifting code glyphs */
function startBg() {
  const c = document.getElementById('bg'); if (!c) return; const ctx = c.getContext('2d');
  let w, h, cols, drops; const glyphs = '01{}[]<>/=;()$#</>'.split(''); const fs = 16;
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; cols = Math.ceil(w / fs / 2.2); drops = Array.from({ length: cols }, () => Math.random() * h / fs); };
  size(); addEventListener('resize', size);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => {
    if (!document.getElementById('bg')) return;
    ctx.fillStyle = 'rgba(5,7,13,0.12)'; ctx.fillRect(0, 0, w, h);
    ctx.font = fs + 'px JetBrains Mono, monospace';
    drops.forEach((y, i) => { ctx.fillStyle = Math.random() > 0.97 ? '#8bffd2' : 'rgba(0,255,163,0.55)'; ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * fs * 2.2, y * fs); drops[i] = y * fs > h && Math.random() > 0.975 ? 0 : y + 0.35; });
    requestAnimationFrame(draw);
  };
  ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, w, h);
  if (!reduce) draw();
}

addEventListener('hashchange', route);
route();
