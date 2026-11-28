import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import './brutal.css';
import { typeInto } from '../fx.js';
import { controls, installBtn } from '../pwa.js';
export default {
  brand: '<span class="wm"><b>CODE</b><i>BOY</i></span><small>BY PESO</small>',
  init() { typeInto('typed', 'console.log("هلا!")', 90); },
  landing: () => `
  <nav class="bnav"><a class="logo" href="#top"><span class="wm"><b>CODE</b><i>BOY</i></span><small class="by">by PESO</small></a><div class="navr"><a href="#/courses" class="btn btn--sm navcourses">الكورسات</a>${installBtn("btn btn--sm navinst")}${controls()}<a href="#/student" class="btn btn--sm">دخول الطلاب</a><a href="#book" class="btn btn--sm navbook">احجز</a></div></nav>
  <div class="strip mono" dir="ltr"><div><span>★ LEARN TO CODE</span><span>★ BUILD STUFF</span><span>★ BREAK THINGS</span><span>★ SHIP IT</span><span>★ LEARN TO CODE</span><span>★ BUILD STUFF</span><span>★ BREAK THINGS</span><span>★ SHIP IT</span></div></div>
  <header class="bhero" id="top">
    <div class="bhero__t">
      <span class="sticker s1 mono" dir="ltr">NEW BATCH!</span>
      <h1>اتعلّم <mark>برمجة</mark><br>من الصفر،<br>وابني <mark class="m2">حاجة</mark> بجد.</h1>
      <p>مع <b>كود بوي</b> هتتعلم البرمجة من الصفر: تفكّر زي المبرمج، وتكتب أول برنامج بإيدك من أول حصة، وتخلّص بمشروع حقيقي تفتخر بيه. مجموعات صغيرة، ومتابعة من <b>Peso</b> لكل طالب.</p>
      <a class="btn btn--lg" href="#book">احجز مكانك <span class="arrow">←</span></a>
    </div>
    <div class="bhero__c" dir="ltr">
      <div class="bwin"><div class="bwin__bar"><i></i><i></i><i></i><b class="mono">hello.js</b></div><div class="bwin__body mono"><span class="c">// أول سطر ليك</span><br><span class="k">function</span> hi() {<br>&nbsp;&nbsp;<span id="typed"></span><span class="caret"></span><br>}</div></div>
      <span class="sticker s2 mono">A / B</span><span class="sticker s3 mono">&lt;/&gt;</span>
    </div>
  </header>
  <section class="section bcards">
    <div class="bc c1"><b class="mono">01</b><h3>فكّر الأول</h3><p>المنطق قبل الأوامر.</p></div>
    <div class="bc c2"><b class="mono">02</b><h3>اكتب بإيدك</h3><p>كل حاجة بتتطبق على طول.</p></div>
    <div class="bc c3"><b class="mono">03</b><h3>مجموعة صغيرة</h3><p>أماكن محدودة ومتابعة حقيقية.</p></div>
  </section>
  <section class="section book" id="book">
    <div class="bform"><div class="bform__head"><h2>احجز مكانك!</h2><span class="sticker s4 mono" dir="ltr">3 STEPS</span></div><div id="bookwrap"></div></div>
  </section>
  <footer class="footer mono" dir="ltr"><span><span class="wm"><b>CODE</b><i>BOY</i></span> <small>by PESO</small></span><span><a href="#/courses" class="ul">COURSES &amp; PRICES</a> · Built with ♥</span></footer>`,
};
