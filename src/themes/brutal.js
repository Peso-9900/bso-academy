import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import './brutal.css';
import { typeInto } from '../fx.js';
import { controls, installBtn } from '../pwa.js';
export default {
  brand: '<span class="wm"><b>CODE</b><i>BOY</i></span><small>BY PESO</small>',
  init() { typeInto('typed', 'console.log("هلا!")', 90); },
  landing: () => `
  <nav class="bnav"><a class="logo" href="#top"><span class="wm"><b>CODE</b><i>BOY</i></span><small class="by">by PESO</small></a><div class="navr"><a href="#/courses" class="btn btn--sm navcourses">الكورسات</a><a href="#/showcase" class="btn btn--sm navcourses">المشاريع</a>${installBtn("btn btn--sm navinst")}${controls()}<a href="#/student" class="btn btn--sm">دخول الطلاب</a><a href="#book" class="btn btn--sm navbook">احجز</a></div></nav>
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
  <section class="section book" id="book">
    <div class="bform"><div class="bform__head"><h2>احجز مكانك!</h2><span class="sticker s4 mono" dir="ltr">3 STEPS</span></div><div id="bookwrap"></div></div>
  </section>
  <section class="section bcards">
    <div class="bc c1"><b class="mono">01</b><h3>فكّر الأول</h3><p>المنطق قبل الأوامر.</p></div>
    <div class="bc c2"><b class="mono">02</b><h3>اكتب بإيدك</h3><p>كل حاجة بتتطبق على طول.</p></div>
    <div class="bc c3"><b class="mono">03</b><h3>مجموعة صغيرة</h3><p>أماكن محدودة ومتابعة حقيقية.</p></div>
  </section>
  <section class="section lp" id="features">
    <div class="lp__h"><span class="sticker s4 mono" dir="ltr">WHY CODE BOY</span><h2>ليه <mark>كود بوي</mark>؟</h2></div>
    <div class="lpgrid">
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/></svg></i><h3>محرر كود جوه الموقع</h3><p>اكتب وجرّب الكود من الموبايل أو اللابتوب من غير ما تنزّل أي حاجة.</p></div>
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></i><h3>مسار من الصفر</h3><p>خطوات مترتبة وتمارين بتتصحح لوحدها، تمشي فيها بالسرعة اللي تناسبك.</p></div>
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5h6v3H9zM8.5 13l2.5 2.5 4.5-5"/></svg></i><h3>كويزات وتاسكات</h3><p>تسليم واجبات بملفات، ودرجات وتعليق من المدرس على شغلك.</p></div>
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg></i><h3>سنتر أو أونلاين</h3><p>اختار اللي يريحك. لينك الحصة بيظهر لك قبلها بشوية مع عدّاد تنازلي.</p></div>
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg></i><h3>نقط ومتصدرين</h3><p>كل حضور ومذاكرة بياخدوا نقط، وتنافس زمايلك في مجموعتك.</p></div>
      <div class="lpc"><i><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/></svg></i><h3>شهادة وتقارير</h3><p>شهادة باسمك بعد ما تخلّص، وولي الأمر يتابع تقدمك.</p></div>
    </div>
  </section>
  <section class="section lp">
    <div class="lp__h"><span class="sticker s4 mono" dir="ltr">HOW IT WORKS</span><h2>إزاي <mark class="m2">بتبدأ</mark>؟</h2></div>
    <ol class="lpsteps"><li><b>1</b><span>احجز مكانك واختار مجموعتك (أولى أو تانية بكالوريا).</span></li><li><b>2</b><span>هتاخد كود وكارت خاص بيك تدخل بيه بوابة الطلاب.</span></li><li><b>3</b><span>ذاكر، سلّم، واتابع درجاتك ونقطك. وفي الآخر ابني مشروعك.</span></li></ol>
  </section>
  <section class="section lp" id="showpv" hidden>
    <div class="lp__h"><span class="sticker s4 mono" dir="ltr">STUDENT WORK</span><h2>شغل <mark>طلابنا</mark></h2></div>
    <div class="shgrid" id="showpvgrid"></div><p class="lpmore"><a class="btn" href="#/showcase">كل المشاريع ←</a></p>
  </section>
  <section class="section lp" id="faq">
    <div class="lp__h"><span class="sticker s4 mono" dir="ltr">FAQ</span><h2>أسئلة <mark>بتتسأل</mark></h2></div>
    <div class="lpfaq">
      <details><summary>محتاج أعرف برمجة قبل ما أبدأ؟</summary><p>لا خالص. بنبدأ من الصفر ونمشي خطوة خطوة.</p></details>
      <details><summary>الحصص سنتر ولا أونلاين؟</summary><p>الاتنين متاحين. بتختار وقت الحجز، ومواعيد الحصص بتبان لك في بوابة الطلاب.</p></details>
      <details><summary>هحتاج جهاز؟</summary><p>موبايل يكفي للبداية، لأن المحرر شغال في المتصفح. لابتوب أفضل للمشاريع الكبيرة.</p></details>
      <details><summary>إزاي أدفع وأتأكد من مكاني؟</summary><p>بعد الحجز هتاخد كود الحجز الخاص بيك، والدفع بيتم بالتنسيق مع Peso مباشرة. مفيش أي دفع بيتم من الموقع دلوقتي.</p></details>
      <details><summary>إزاي ولي الأمر يتابعني؟</summary><p>بنسجّل الحضور والدرجات، وبنطلع تقرير تقدّم للطالب لما يحتاج.</p></details>
      <details><summary>أقدر أشوف مشاريع طلاب قبل ما أحجز؟</summary><p>أكيد، في <a class="ul" href="#/showcase">معرض المشاريع</a>.</p></details>
    </div>
  </section>
  <footer class="footer mono" dir="ltr"><span><span class="wm"><b>CODE</b><i>BOY</i></span> <small>by PESO</small></span><span><a href="#/showcase" class="ul">SHOWCASE</a> · <a href="#/courses" class="ul">COURSES &amp; PRICES</a> · Built with ♥</span></footer>`,
};
