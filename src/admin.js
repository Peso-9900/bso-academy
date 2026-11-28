import { sb } from './supabase.js';
import { mountResponsiveCard, downloadCard, GRADE_LABEL } from './card.js';
const BRAND = '<span class="lt">&lt;</span>PESO<span class="lt">/&gt;</span><small>CODE ACADEMY</small>';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let timer = null;

export async function renderAdmin(app) {
  document.body.classList.add('admin-mode');
  clearInterval(timer);
  const { data } = await sb.auth.getSession();
  if (!data.session) return loginView(app);
  dashView(app);
}

function loginView(app) {
  app.innerHTML = `
  <div class="login">
    <form class="login__box" id="lform">
      <div class="logo logo--big"><span class="lt">&lt;</span>PESO<span class="lt">/&gt;</span></div>
      <p class="mono dim" dir="ltr">// admin access only</p>
      <label class="field"><span>Email</span><input name="email" type="email" dir="ltr" class="mono" autocomplete="username" required /></label>
      <label class="field"><span>Password</span><input name="password" type="password" dir="ltr" class="mono" autocomplete="current-password" required /></label>
      <button class="btn btn--lg btn--block" type="submit"><span>Sign in</span></button>
      <p class="err err--form" id="lerr"></p>
      <a class="mono dim" href="#top" dir="ltr">← back to site</a>
    </form>
  </div>`;
  document.getElementById('lform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget; const btn = f.querySelector('button'); btn.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    btn.disabled = false;
    if (error) { document.getElementById('lerr').textContent = 'Wrong email or password'; return; }
    dashView(app);
  });
}

async function dashView(app) {
  app.innerHTML = `
  <div class="dash">
    <header class="dash__top">
      <div class="logo"><span class="lt">&lt;</span>PESO<span class="lt">/&gt;</span> <small class="mono dim">control panel</small></div>
      <div class="dash__actions"><button class="btn btn--ghost btn--sm" id="refresh">⟳ تحديث</button><button class="btn btn--ghost btn--sm" id="csv">⬇ CSV</button><button class="btn btn--ghost btn--sm" id="logout">خروج</button></div>
    </header>
    <section class="kpis" id="kpis"></section>
    <section class="tools">
      <input id="q" placeholder="ابحث بالاسم أو الرقم أو الكود..." />
      <div class="seg" id="seg"><button data-g="" class="on">الكل</button><button data-g="A">A · أولى</button><button data-g="B">B · تانية</button></div>
    </section>
    <div class="tablewrap"><table class="tbl" id="tbl"><thead><tr><th>الكود</th><th>الاسم</th><th>السنة</th><th>تليفون الطالب</th><th>ولي الأمر</th><th>وقت الحجز</th><th></th></tr></thead><tbody></tbody></table></div>
    <p class="dim mono" id="dstatus" dir="ltr"></p>
  </div>
  <div class="modal" id="modal" hidden><div class="modal__box"><button class="modal__x" id="mx">×</button><div class="cardstage" id="mstage"></div><div class="success__actions"><button class="btn" id="mdl">⬇ تنزيل الكارت</button></div></div></div>`;
  let rows = []; let grade = ''; let q = '';
  const tb = app.querySelector('tbody');
  const render = () => {
    const a = rows.filter((r) => r.grade === 'A').length, b = rows.filter((r) => r.grade === 'B').length;
    const today = rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length;
    document.getElementById('kpis').innerHTML = [['إجمالي الحجوزات', rows.length], ['مجموعة A · أولى ثانوي', a], ['مجموعة B · تانية ثانوي', b], ['حجوزات النهاردة', today]].map(([l, v]) => `<div class="kpi"><b class="mono">${v}</b><span>${l}</span></div>`).join('');
    const t = q.trim().toLowerCase();
    const list = rows.filter((r) => (!grade || r.grade === grade) && (!t || [r.full_name, r.phone, r.guardian_phone, r.code].join(' ').toLowerCase().includes(t)));
    tb.innerHTML = list.map((r) => `<tr><td><span class="code code--${r.grade} mono">${esc(r.code)}</span></td><td>${esc(r.full_name)}</td><td>${GRADE_LABEL[r.grade]}</td><td class="mono" dir="ltr">${esc(r.phone)}</td><td class="mono" dir="ltr">${esc(r.guardian_phone)}</td><td class="mono" dir="ltr">${new Date(r.created_at).toLocaleString('en-GB', { hour12: false })}</td><td class="rowact"><button data-card="${r.id}" title="الكارت">▣</button><button data-del="${r.id}" title="حذف">🗑</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">لسه مفيش حجوزات</td></tr>';
  };
  const load = async () => {
    const { data, error } = await sb.from('bookings').select('*').order('created_at', { ascending: false });
    if (error) { if (error.code === 'PGRST301' || /JWT/.test(error.message)) { await sb.auth.signOut(); return loginView(app); } document.getElementById('dstatus').textContent = 'error: ' + error.message; return; }
    rows = data; render();
    document.getElementById('dstatus').textContent = '// synced ' + new Date().toLocaleTimeString('en-GB');
  };
  await load();
  timer = setInterval(() => { if (location.hash.startsWith('#/admin') && document.getElementById('tbl')) load(); else clearInterval(timer); }, 15000);
  document.getElementById('refresh').onclick = load;
  document.getElementById('q').oninput = (e) => { q = e.target.value; render(); };
  document.getElementById('seg').onclick = (e) => { const g = e.target.dataset.g; if (g === undefined) return; grade = g; [...e.currentTarget.children].forEach((x) => x.classList.toggle('on', x === e.target)); render(); };
  document.getElementById('logout').onclick = async () => { await sb.auth.signOut(); clearInterval(timer); loginView(app); };
  document.getElementById('csv').onclick = () => {
    const head = ['code', 'name', 'year', 'phone', 'guardian_phone', 'booked_at'];
    const lines = [head.join(',')].concat(rows.map((r) => [r.code, r.full_name, GRADE_LABEL[r.grade], r.phone, r.guardian_phone, r.created_at].map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'peso-bookings.csv'; a.click();
  };
  tb.onclick = async (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    if (btn.dataset.del) {
      const r = rows.find((x) => x.id === btn.dataset.del);
      if (!confirm(`حذف حجز ${r.full_name} (${r.code})؟ الكود مش هيتعاد استخدامه.`)) return;
      const { error } = await sb.from('bookings').delete().eq('id', r.id);
      if (error) alert(error.message); else load();
    } else if (btn.dataset.card) {
      const r = rows.find((x) => x.id === btn.dataset.card);
      const modal = document.getElementById('modal'); modal.hidden = false;
      const mc = mountResponsiveCard(document.getElementById('mstage'), r, BRAND);
      document.getElementById('mdl').onclick = () => downloadCard(mc.node(), r.code);
    }
  };
  document.getElementById('mx').onclick = () => { document.getElementById('modal').hidden = true; };
  document.getElementById('modal').onclick = (e) => { if (e.target.id === 'modal') e.currentTarget.hidden = true; };
}
