import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import './aurora.css';
import { codeWindow } from '../fx.js';
export default {
  brand: 'BSO<span class="lt">.</span>academy<small>CODE</small>',
  init() {
    codeWindow('codewin');
    const w = document.querySelector('.glasswin'); if (!w || matchMedia('(pointer:coarse)').matches) return;
    addEventListener('mousemove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; w.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  },
  landing: () => `
  <div class="aur" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
  <nav class="gnav"><a class="logo" href="#top">BSO<span class="lt">.</span>academy</a><a href="#book" class="btn btn--sm">احجز مكانك</a></nav>
  <header class="ghero" id="top">
    <div class="chip mono" dir="ltr"><i class="dot"></i> NEW BATCH · SEATS LIMITED</div>
    <h1>ابدأ <span class="grad">البرمجة</span><br>بطريقة مختلفة.</h1>
    <p>كورس عملي من الصفر مع <b>Peso</b>. تفكير، تطبيق، ومشاريع حقيقية في مجموعات صغيرة.</p>
    <a href="#book" class="btn btn--lg glow">احجز مكانك دلوقتي <span class="arrow">←</span></a>
    <div class="glasswin" dir="ltr"><div class="win__bar"><i></i><i></i><i></i><span class="mono">bso / main.js</span></div><pre class="win__body mono" id="codewin"></pre></div>
  </header>
  <section class="section bento">
    <div class="bt b-a"><span class="mono">01</span><h3>تفكير قبل الكود</h3><p>تفهم المنطق اللي ورا أي برنامج، فتحل أي مشكلة بنفسك.</p></div>
    <div class="bt b-b"><b class="mono">0→1</b><p>من الصفر لمشروع حقيقي</p></div>
    <div class="bt b-c"><b class="mono">A · B</b><p>مجموعتين بأماكن محدودة</p></div>
    <div class="bt b-d"><span class="mono">02</span><h3>تطبيق من أول يوم</h3><p>كل مفهوم بتكتبه بإيدك وتشوفه شغال قدامك على طول.</p></div>
    <div class="bt b-e"><span class="mono">03</span><h3>متابعة لكل طالب</h3><p>مجموعات صغيرة عشان كل واحد ياخد حقه.</p></div>
  </section>
  <section class="section book" id="book">
    <div class="gform"><div class="gform__head"><span class="mono tagx">BOOKING</span><h2>احجز مكانك</h2><p>املا بياناتك وهيظهرلك كارت الحجز فورًا.</p></div><div id="bookwrap"></div></div>
  </section>
  <footer class="footer mono" dir="ltr"><span>BSO.academy</span><span>Built with ♥ and a lot of code</span></footer>`,
};
