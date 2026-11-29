import { sb } from './supabase.js';
import { WM, esc, bannerHTML } from './ui.js';
import { controls } from './pwa.js';
import { t } from './i18n.js';

export async function renderCourses(app) {
  document.body.classList.add('ac-mode');
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">${WM}</a><div class="navr">${controls()}<a href="#/student" class="btn btn--sm">دخول الطلاب</a><a href="#book" class="btn btn--sm navbook">احجز</a></div></nav><div class="acwrap"><div class="skel"><i></i><i></i><i></i></div></div>`;
  const { data } = await sb.rpc('public_info');
  const p = (data && data.public) || {};
  const sec = (t, body) => body ? `<h3 class="sec">${t}</h3>${body}` : '';
  app.innerHTML = `<nav class="bnav"><a class="logo" href="#top">${WM}</a><div class="navr">${controls()}<a href="#/student" class="btn btn--sm">دخول الطلاب</a><a href="#book" class="btn btn--sm navbook">احجز</a></div></nav>${bannerHTML(data && data.banner)}
  <div class="acwrap">
    <section class="hello pcard"><div><span class="mono dim" dir="ltr">CODE BOY · COURSES</span><h1>الكورسات والمواعيد</h1>${p.about ? `<p class="prewrap">${esc(p.about)}</p>` : ''}</div></section>
    ${sec('الكورسات', (p.courses || []).length ? `<div class="cgrid">${p.courses.map((c, i) => `<article class="item cc c${i % 4}"><b>${esc(c.title)}</b><p>${esc(c.desc)}</p>${c.meta ? `<span class="sticker mono">${esc(c.meta)}</span>` : ''}</article>`).join('')}</div>` : '')}
    ${sec('المجموعات والمواعيد', (p.groups || []).length ? p.groups.map((g) => `<article class="item"><div class="item__h"><b>${esc(g.name)}</b>${g.mode ? `<span class="sticker mono">${esc(g.mode)}</span>` : ''}</div><p>${esc(g.when)}</p></article>`).join('') : '')}
    ${sec('الأسعار', (p.prices || []).length ? `<div class="cgrid">${p.prices.map((x) => `<article class="item price"><span class="dim">${esc(x.label)}</span><b class="mono">${esc(x.price)}</b>${x.note ? `<p class="dim">${esc(x.note)}</p>` : ''}</article>`).join('')}</div>` : '')}
    ${sec('أسئلة شائعة', (p.faq || []).length ? p.faq.map((f) => `<details class="item qa"><summary><b>${esc(f.q)}</b></summary><p class="prewrap">${esc(f.a)}</p></details>`).join('') : '')}
    <div class="ctarow"><a href="#book" class="btn btn--lg">احجز مكانك ←</a></div>
  </div>`;
}
