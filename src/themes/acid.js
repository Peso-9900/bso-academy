import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource/ibm-plex-sans-arabic/latin-400.css';
import '@fontsource/ibm-plex-sans-arabic/latin-700.css';
import './acid.css';
import { codeWindow } from '../fx.js';
export default {
  brand: 'BSO<span class="lt">/</span><small>CODE ACADEMY</small>',
  init() { codeWindow('codewin'); },
  landing: () => `
  <nav class="nav">
    <a class="logo" href="#top">BSO<i class="bars"><u></u><u></u></i></a>
    <div class="navmid mono" dir="ltr"><i class="dot"></i> الحجز متاح الآن • SEATS OPEN</div>
    <a href="#book" class="btn btn--sm">احجز مكانك <span class="arrow">↙</span></a>
  </nav>
  <header class="hero" id="top">
    <div class="hero__text">
      <div class="pill mono" dir="ltr"><i class="dot"></i> KEEP CODING <b>|</b> &lt;/&gt; BSO_ACADEMY</div>
      <h1 class="hero__title">كل مشروع كبير…<br>بدأ بفكرة<br><em>وسطر كود.</em></h1>
      <p class="hero__sub mono-note">// KEEP CODING &amp; BUILD REAL PROJECTS</p>
      <p class="hero__sub">جاهز تدخل عالم البرمجة؟ يلا نبدأ ونتعلم إزاي نبني حاجات حقيقية من أول يوم.</p>
      <div class="hero__cta"><a href="#book" class="btn btn--lg">احجز مكانك الآن <span class="arrow">←</span></a></div>
    </div>
    <div class="hero__code" dir="ltr">
      <div class="win"><div class="win__bar"><b class="live mono">LIVE</b><span class="mono">main.js — BSO</span><i></i><i></i><i></i></div><pre class="win__body mono" id="codewin"></pre><div class="win__foot mono"><span>UTF-8</span><span>JavaScript</span><span class="acc">● Ready to Code</span></div></div>
    </div>
  </header>
  <div class="tickwrap"><div class="ticker mono" dir="ltr"><div><span>THINK</span><span>CODE</span><span>BUILD</span><span>SHIP</span><span>THINK</span><span>CODE</span><span>BUILD</span><span>SHIP</span><span>THINK</span><span>CODE</span><span>BUILD</span><span>SHIP</span></div></div></div>
  <section class="section" id="path">
    <div class="steps">
      <div class="step"><b class="mono">01</b><div><h3>تفكير قبل الكود</h3><p>تفهم المنطق اللي ورا أي برنامج، فتحل أي مشكلة.</p></div></div>
      <div class="step"><b class="mono">02</b><div><h3>تطبيق من أول يوم</h3><p>كل مفهوم بتكتبه بإيدك وتشوفه شغال قدامك.</p></div></div>
      <div class="step"><b class="mono">03</b><div><h3>مجموعات صغيرة</h3><p>أماكن محدودة عشان كل طالب ياخد حقه في المتابعة.</p></div></div>
    </div>
  </section>
  <section class="section book" id="book">
    <div class="bookgrid">
      <div class="bookside">
        <span class="tag mono">[ 01 / حجز ]</span>
        <h2>مكانك<br><i>مستنيك.</i></h2>
        <p>٣ تفاصيل. قرار واحد. وبداية ممكن تغيّر كل حاجة.</p>
        <div class="infochip"><span>المجموعات</span><b>أولى بكالوريا = A &nbsp;•&nbsp; تانية بكالوريا = B</b></div>
      </div>
      <div class="formpanel"><div class="fp__bar mono" dir="ltr"><span>BOOKING / BSO</span><span class="acc">● LIVE</span></div><div id="bookwrap"></div></div>
    </div>
  </section>
  <footer class="footer mono" dir="ltr"><span>BSO / Code Academy</span><span>Built with ♥ and a lot of code</span></footer>`,
};
