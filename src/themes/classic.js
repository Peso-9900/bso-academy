import '../themes/classic.css';
import { typeInto, codeWindow, codeRain } from '../fx.js';
export default {
  brand: '<span class="lt">&lt;</span>BSO<span class="lt">/&gt;</span><small>CODE ACADEMY</small>',
  init() { codeRain('bg', '0,255,163', 0.4); typeInto('typed', 'كل فكرة عظيمة بدأت بسطر كود'); codeWindow('codewin'); },
  landing: () => `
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
      <div class="hero__cta"><a href="#book" class="btn btn--lg">احجز مكانك دلوقتي <span class="arrow">←</span></a><a href="#path" class="btn btn--ghost btn--lg">شوف المسار</a></div>
      <div class="stats"><div><b class="mono">2</b><span>مجموعات: A و B</span></div><div><b class="mono">0→1</b><span>من الصفر للمشروع</span></div><div><b class="mono">100%</b><span>عملي وتطبيقي</span></div></div>
    </div>
    <div class="hero__code" dir="ltr">
      <div class="win"><div class="win__bar"><i></i><i></i><i></i><span class="mono">bso.academy / main.js</span></div><pre class="win__body mono" id="codewin"></pre></div>
      <div class="float f1 mono">{ }</div><div class="float f2 mono">&lt;/&gt;</div><div class="float f3 mono">01</div>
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
    <div class="term" dir="ltr"><div class="win__bar"><i></i><i></i><i></i><span class="mono">~/bso-academy</span></div>
      <div class="term__body mono">
        <div><span class="acc">$</span> bso start <span class="dim"># أول خطوة</span></div>
        <div class="o">✔ أساسيات التفكير البرمجي والمنطق</div><div class="o">✔ أول برنامج بتكتبه بنفسك</div><div class="o">✔ شروط، تكرار، ودوال</div><div class="o">✔ مشاريع صغيرة تتطور مع الوقت</div>
        <div><span class="acc">$</span> bso book --seat <span class="dim"># انت هنا</span><span class="caret"></span></div>
      </div></div>
  </section>
  <section class="section book" id="book">
    <div class="section__head"><span class="tag mono">// 03 book</span><h2>احجز مكانك دلوقتي</h2><p>املا بياناتك وهيظهرلك كارت الحجز بالكود بتاعك فورًا.</p></div>
    <div id="bookwrap"></div>
  </section>
  <footer class="footer mono" dir="ltr"><span>&lt;BSO/&gt; Code Academy</span><span>Built with ♥ and a lot of code</span><a href="#/admin" class="foot-admin">admin</a></footer>`,
};
