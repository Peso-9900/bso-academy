import { esc, toast } from './ui.js';
import { askConfirm, askPrompt } from './dialog.js';
import { t, lang } from './i18n.js';

const STAGES = () => [
  { id: 0, ic: '🌱', title: t('إيه هي البرمجة أصلاً؟', 'What is programming, really?'),
    why: t('هنا بنبدأ من الصفر. مش محتاج تعرف أي حاجة قبل كده.', 'We start from zero. You do not need to know anything yet.'),
    steps: [t('البرمجة يعني إنك تكتب خطوات واضحة والكمبيوتر ينفّذها. زي وصفة الأكل: خطوة بعد خطوة.', 'Programming means writing clear steps that the computer follows, like a recipe: one step after another.'),
      t('الكمبيوتر مش بيخمّن. بينفّذ بالحرف اللي كتبته، مش اللي كنت تقصده.', 'The computer does not guess. It does exactly what you wrote, not what you meant.'),
      t('لغة البرمجة (زي Python) هي اللغة اللي بنكلم بيها الكمبيوتر. إحنا هنبدأ بيها لأنها أسهل لغة.', 'A programming language (like Python) is how we talk to the computer. We start with it because it is the friendliest.'),
      t('الغلط (Error) حاجة طبيعية جدا. كل مبرمج بيشوف أخطاء كل يوم، وكل غلطة بتعلّمك حاجة.', 'Errors are normal. Every programmer sees them daily, and every error teaches you something.')],
    sample: { python: 'print("Hello, I am learning to code!")\n', javascript: 'console.log("Hello, I am learning to code!");\n' }, tryNote: t('دوس شغّل وشوف الكمبيوتر بيعمل إيه:', 'Press Run and see what the computer does:') },
  { id: 1, ic: '▶️', title: t('أول كود ليك', 'Your first code'),
    why: t('هتكتب أمر بسيط يخلّي الكمبيوتر يطبع جملة.', 'You will write a tiny command that makes the computer print a sentence.'),
    steps: [t('الأمر print (في بايثون) أو console.log (في جافاسكريبت) بيعرض كلام على الشاشة.', 'The command print (Python) or console.log (JavaScript) shows text on screen.'),
      t('الكلام لازم يبقى بين علامتين تنصيص "هكذا".', 'Text must be inside quotes, like "this".'),
      t('غيّر الجملة بتاعتك وشغّل تاني. جرّب تكتب اسمك!', 'Change the sentence and run again. Try your own name!')],
    sample: { python: 'print("Hello Code Boy")\nprint("My name is ...")\n', javascript: 'console.log("Hello Code Boy");\nconsole.log("My name is ...");\n' } },
  { id: 2, ic: '📦', title: t('المتغيرات والمدخلات', 'Variables and input'),
    why: t('المتغير زي صندوق عليه اسم، بنحط جواه معلومة ونستخدمها بعدين.', 'A variable is a labelled box. You put information in and use it later.'),
    steps: [t('age = 15 معناها: اعمل صندوق اسمه age وحط فيه 15.', 'age = 15 means: make a box called age and put 15 in it.'),
      t('input() بيخلّي البرنامج يسأل المستخدم ويستنى إجابته.', 'input() lets the program ask the user and wait for an answer.'),
      t('الأرقام بتتجمع وتتضرب: 2 + 3 . والكلام بيتلزق مع بعض.', 'Numbers can be added and multiplied. Text can be glued together.')],
    sample: { python: 'name = input()\nage = 15\nprint("Hi", name)\nprint("Next year you will be", age + 1)\n', javascript: 'const name = input();\nconst age = 15;\nconsole.log("Hi " + name);\nconsole.log("Next year you will be " + (age + 1));\n' }, stdin: 'Ali' },
  { id: 3, ic: '🔀', title: t('الشروط (لو... يبقى...)', 'Conditions (if... then...)'),
    why: t('البرنامج بيختار بين طريقين حسب الموقف، زي ما إنت بتاخد قرارات.', 'The program chooses between paths, just like you make decisions.'),
    steps: [t('if معناها "لو": لو الشرط صح نفّذ الكود اللي تحتها.', 'if means "when": if the condition is true, run the code under it.'),
      t('else معناها "غير كده". التكوين (المسافات قبل السطر) مهم جدا في بايثون.', 'else means "otherwise". Indentation (spaces before a line) matters a lot in Python.'),
      t('المقارنات: == يساوي ، != مش يساوي ، > أكبر ، < أصغر.', 'Comparisons: == equal, != not equal, > greater, < smaller.')],
    sample: { python: 'n = int(input())\nif n >= 50:\n    print("pass")\nelse:\n    print("try again")\n', javascript: 'const n = Number(input());\nif (n >= 50) {\n  console.log("pass");\n} else {\n  console.log("try again");\n}\n' }, stdin: '70' },
  { id: 4, ic: '🔁', title: t('التكرار (اللوب)', 'Loops (repeating)'),
    why: t('بدل ما تكتب نفس السطر 100 مرة، اللوب بيكرره لوحده.', 'Instead of writing the same line 100 times, a loop repeats it for you.'),
    steps: [t('for بتكرر عدد معروف من المرات.', 'for repeats a known number of times.'),
      t('while بتكرر طول ما الشرط صح. خلّي بالك متعملش لوب ما بينتهيش!', 'while repeats as long as the condition is true. Careful with loops that never end!'),
      t('اللوب مع المتغيرات بيعمل حاجات جامدة: مجاميع وجداول ضرب.', 'Loops with variables do powerful things: sums and times tables.')],
    sample: { python: 'for i in range(1, 6):\n    print("Round", i)\n', javascript: 'for (let i = 1; i <= 5; i++) {\n  console.log("Round " + i);\n}\n' } },
  { id: 5, ic: '🧩', title: t('الدوال والنصوص', 'Functions and text'),
    why: t('الدالة هي أمر من اختراعك، بتكتبه مرة وتستخدمه كتير.', 'A function is a command you invent: write it once, use it many times.'),
    steps: [t('def (في بايثون) و function (في جافاسكريبت) بيعرّفوا دالة جديدة.', 'def (Python) and function (JavaScript) define a new function.'),
      t('return بترجّع النتيجة للي ناداها.', 'return hands the result back to the caller.'),
      t('النصوص ليها أدوات جاهزة: تقلبها، تعدّ حروفها، تحوّلها لحروف كبيرة.', 'Text has ready-made tools: reverse it, count letters, make it uppercase.')],
    sample: { python: 'def greet(name):\n    return "Hello " + name\n\nprint(greet("Code Boy"))\n', javascript: 'function greet(name) {\n  return "Hello " + name;\n}\nconsole.log(greet("Code Boy"));\n' } },
  { id: 6, ic: '🚀', title: t('مشروعك الأول', 'Your first project'),
    why: t('دلوقتي تجمع كل اللي اتعلمته في برنامج صغير من تأليفك.', 'Now combine everything into a small program of your own.'),
    steps: [t('فكرة: برنامج بيسأل عن اسمك وعمرك ويقولك هتبقى عمرك كام سنة 2030.', 'Idea: a program that asks your name and age and tells you how old you will be in 2030.'),
      t('أو لعبة تخمين رقم: البرنامج يختار رقم وإنت تخمّن.', 'Or a number guessing game: the program picks a number and you guess.'),
      t('ابعت الكود لـ Peso واتناقشوا فيه. أي فكرة تعجبك تنفع!', 'Share the code with Peso and talk about it. Any idea you like is fine!')],
    sample: { python: 'name = input()\nage = int(input())\nprint("Hi", name)\nprint("In 2030 you will be", age + (2030 - 2026))\n', javascript: 'const name = input();\nconst age = Number(input());\nconsole.log("Hi " + name);\nconsole.log("In 2030 you will be " + (age + 4));\n' }, stdin: 'Ali\n15' },
];

function badges(S) {
  const done = new Set(S.stages); const ex = S.exercises; const passed = ex.filter((e) => e.passed).length; const d = S.d;
  const pres = d.attendance.filter((a) => a.status !== 'absent').length;
  const perfect = d.quizzes.some((q) => q.best != null && q.total && q.best >= q.total);
  const subs = d.tasks.filter((x) => x.submitted_at).length;
  return [
    ['🌱', t('أول خطوة', 'First step'), t('اقرا مرحلة "إيه هي البرمجة"', 'Finish the "What is programming" stage'), done.has(0)],
    ['▶️', t('شغّلت أول كود', 'First run'), t('شغّل أي كود في المحرر', 'Run any code in the editor'), done.has(100)],
    ['✅', t('أول تمرين', 'First exercise'), t('حل تمرين واحد', 'Solve one exercise'), passed >= 1],
    ['🔥', t('٥ تمارين', '5 exercises'), t('حل ٥ تمارين', 'Solve 5 exercises'), passed >= 5],
    ['🏆', t('بطل التمارين', 'Exercise champion'), t('حل كل التمارين', 'Solve every exercise'), ex.length > 0 && passed === ex.length],
    ['🔀', t('الشروط', 'Conditions'), t('خلّص مرحلة الشروط', 'Finish the conditions stage'), done.has(3)],
    ['🔁', t('اللوب', 'Loops'), t('خلّص مرحلة التكرار', 'Finish the loops stage'), done.has(4)],
    ['🚀', t('خريج المسار', 'Path graduate'), t('خلّص كل المراحل', 'Finish all stages'), [0, 1, 2, 3, 4, 5, 6].every((x) => done.has(x))],
    ['🧠', t('كويز كامل', 'Perfect quiz'), t('خد الدرجة النهائية في كويز', 'Get full marks in a quiz'), perfect],
    ['📦', t('سلّمت تاسك', 'Task submitted'), t('سلّم أول تاسك', 'Submit your first task'), subs >= 1],
    ['📅', t('منتظم', 'Regular'), t('احضر ٤ حصص', 'Attend 4 classes'), pres >= 4],
    ['⭐', t('١٠٠ نقطة', '100 points'), t('اجمع ١٠٠ نقطة', 'Collect 100 points'), (d.points || 0) >= 100],
  ];
}
export const pathStats = (S) => {
  const total = S.exercises.length + 7; const got = S.exercises.filter((e) => e.passed).length + [0, 1, 2, 3, 4, 5, 6].filter((x) => S.stages.includes(x)).length;
  return Math.round((got / total) * 100);
};

async function load(ctx) {
  if (ctx.S) return ctx.S;
  const { data, error } = await ctx.sb.rpc('student_code', { p_token: ctx.tok });
  if (error) throw error;
  ctx.S = { exercises: data.exercises, stages: data.stages, d: ctx.d }; return ctx.S;
}
const stageDone = async (ctx, n) => { const S = await load(ctx); if (!S.stages.includes(n)) { S.stages.push(n); await ctx.sb.rpc('student_stage_done', { p_token: ctx.tok, p_stage: n }); } };

// ================= learning path =================
export async function mountPath(pane, ctx) {
  pane.innerHTML = `<p class="empty">${t('بيحمّل...', 'Loading...')}</p>`;
  let S; try { S = await load(ctx); } catch { pane.innerHTML = `<p class="empty">${t('حصلت مشكلة في التحميل', 'Could not load')}</p>`; return; }
  const st = STAGES(); const pct = pathStats(S); const doneSet = new Set(S.stages);
  const cur = st.find((s) => !doneSet.has(s.id));
  const bd = badges(S); const got = bd.filter((b) => b[3]).length;
  const exOf = (id) => S.exercises.filter((e) => e.stage === id);
  pane.innerHTML = `
  <section class="pcard pad path-hero"><div class="ring" style="--p:${pct}"><b class="mono">${pct}%</b><small>${t('المسار', 'path')}</small></div>
   <div><h3>${cur ? t('خطوتك الجاية', 'Your next step') : t('خلّصت المسار كله! 🎉', 'You finished the whole path! 🎉')}</h3>
   <p>${cur ? `<b>${cur.ic} ${esc(cur.title)}</b><br><span class="dim">${esc(cur.why)}</span>` : t('كمّل تمارين وتاسكات واتحدّى نفسك.', 'Keep solving exercises and challenge yourself.')}</p></div></section>
  ${doneSet.size === 0 ? `<div class="pcard pad hint-card"><b>👋 ${t('جديد في البرمجة؟', 'New to programming?')}</b><p>${t('مفيش مشكلة. ابدأ بالمرحلة الأولى تحت (دقيقتين بس) وبعدين امشي خطوة خطوة. مش لازم تفهم كل حاجة من أول مرة.', 'No problem. Start with the first stage below (just two minutes) and go one step at a time. You do not need to understand everything at once.')}</p></div>` : ''}
  <h3 class="sec">${t('مراحل التعلّم', 'Learning stages')}</h3>
  <div class="stages">${st.map((s, i) => {
    const ex = exOf(s.id); const pn = ex.filter((e) => e.passed).length; const dn = doneSet.has(s.id); const isCur = cur && cur.id === s.id;
    return `<details class="stage ${dn ? 'done' : ''} ${isCur ? 'cur' : ''}" ${isCur ? 'open' : ''} data-stage="${s.id}">
     <summary><span class="stage__n">${dn ? '✓' : i}</span><span class="stage__t"><b>${s.ic} ${esc(s.title)}</b>${ex.length ? `<small class="dim"> · ${pn}/${ex.length} ${t('تمارين', 'exercises')}</small>` : ''}</span>${isCur ? `<span class="sticker s1">${t('ابدأ من هنا', 'Start here')}</span>` : ''}</summary>
     <div class="stage__b"><p class="dim">${esc(s.why)}</p><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      ${s.tryNote ? `<p><b>${esc(s.tryNote)}</b></p>` : ''}
      <pre class="code" dir="ltr" data-notr>${esc(s.sample.python)}</pre>
      <div class="rowact"><button class="btn btn--sm" data-try="${s.id}|python">▶ ${t('جرّبه بايثون', 'Try in Python')}</button><button class="btn btn--sm" data-try="${s.id}|javascript">▶ ${t('جرّبه جافاسكريبت', 'Try in JavaScript')}</button></div>
      ${ex.length ? `<div class="stage__ex"><b>${t('تمارين المرحلة', 'Stage exercises')}</b>${ex.map((e) => `<button class="exchip ${e.passed ? 'ok' : ''}" data-ex="${e.id}">${e.passed ? '✅' : '⬜'} ${esc(e.title)}</button>`).join('')}</div>` : ''}
      <button class="btn btn--sm ${dn ? '' : 'btn--ok'}" data-sdone="${s.id}" ${dn ? 'disabled' : ''}>${dn ? t('خلّصت المرحلة ✓', 'Stage done ✓') : t('خلّصت المرحلة دي', 'Mark stage as done')}</button>
     </div></details>`; }).join('')}</div>
  <h3 class="sec">🏅 ${t('إنجازاتك', 'Your badges')} (${got}/${bd.length})</h3>
  <div class="badges">${bd.map(([ic, n, how, ok]) => `<div class="badge ${ok ? 'on' : ''}"><span class="badge__i">${ok ? ic : '🔒'}</span><b>${esc(n)}</b><small>${esc(how)}</small></div>`).join('')}</div>`;
  pane.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.try) { const [id, lg] = b.dataset.try.split('|'); const s = STAGES().find((x) => x.id === +id); ctx.goto('code', { lang: lg, code: s.sample[lg], stdin: s.stdin || '' }); }
    else if (b.dataset.ex) ctx.goto('code', { ex: b.dataset.ex });
    else if (b.dataset.sdone) { b.disabled = true; await stageDone(ctx, +b.dataset.sdone); toast(t('برافو! 🎉', 'Great job! 🎉')); ctx.bump && ctx.bump(); mountPath(pane, ctx); }
  };
}

// ================= code studio =================
const PYSTAR = 'python';
export async function mountCode(pane, ctx, pre) {
  pane.innerHTML = `<p class="empty">${t('بيحمّل المحرر...', 'Loading the editor...')}</p>`;
  let S, ed; try { [S, ed] = await Promise.all([load(ctx), import('./editor.js')]); } catch (er) { console.error("EDITOR", er);  pane.innerHTML = `<p class="empty">${t("حصلت مشكلة في تحميل المحرر", 'Could not load the editor')}</p>`; return; }
  const { LANGS, langById, makeEditor, runCode, checkTests, warmPython, errLine, norm } = ed;
  const key = (ex, lg) => `cb_code_${ctx.me.code}_${ex || 'free'}_${lg}`;
  let exo = pre && pre.ex ? S.exercises.find((e) => e.id === pre.ex) : null;
  let lg = (pre && pre.lang) || (exo ? (exo.langs.includes('python') ? 'python' : exo.langs[0]) : (localStorage.getItem('cb_lang_pick') || 'python'));
  const starter = () => (exo ? ((exo.starter && exo.starter[lg]) || '') : langById(lg).starter);
  const initial = () => (pre && pre.code && !pre.used ? (pre.used = true, pre.code) : (localStorage.getItem(key(exo && exo.id, lg)) ?? starter()));
  const groups = (list) => `<optgroup label="${t('بيشتغل في المتصفح (من غير نت بعد أول مرة)', 'Runs in your browser (offline after first load)')}">${list.filter((l) => l.engine !== 'j0').map((l) => `<option value="${l.id}">${l.label}</option>`).join('')}</optgroup><optgroup label="${t('سيرفر مجاني خارجي (محتاج نت)', 'Free online runner (needs internet)')}">${list.filter((l) => l.engine === 'j0').map((l) => `<option value="${l.id}">${l.label}</option>`).join('')}</optgroup>`;
  const stageName = (n) => (STAGES().find((s) => s.id === n) || {}).title || '';
  pane.innerHTML = `
  <div class="cs">
   <div class="cs-exlist"><b>${t('تمارين بتتصحح لوحدها', 'Auto-checked exercises')}</b>
     <div class="cs-chips"><button class="exchip ${exo ? '' : 'sel'}" data-ex="">${t('✏️ تجربة حرة', '✏️ Free play')}</button>${S.exercises.map((e) => `<button class="exchip ${e.passed ? 'ok' : ''} ${exo && exo.id === e.id ? 'sel' : ''}" data-ex="${e.id}">${e.passed ? '✅' : '⬜'} ${esc(e.title)}</button>`).join('')}</div></div>
   <div class="cs-info" id="cs-info"></div>
   <div class="cs-top"><select id="cs-lang" aria-label="language"></select>
     <button class="btn btn--sm btn--ok" id="cs-run">▶ ${t('شغّل', 'Run')} <small class="mono">Ctrl+Enter</small></button>
     <button class="btn btn--sm btn--pink" id="cs-check" hidden>✅ ${t('اتحقق من الحل', 'Check solution')}</button>
     <button class="btn btn--sm" id="cs-reset">↺ ${t('من الأول', 'Reset')}</button>
     <button class="btn btn--sm" id="cs-copy">⧉ ${t('نسخ', 'Copy')}</button>
     <button class="btn btn--sm" id="cs-dl">⬇ ${t('حفظ الملف', 'Save file')}</button></div>
   <div class="cs-status" id="cs-status" data-s="idle" role="status" aria-live="polite"><span class="cs-dot"></span><b id="cs-st"></b><span id="cs-stl" class="cs-stl" dir="ltr" data-notr></span></div>
   <div class="cs-main">
     <div class="codebox" dir="ltr" data-notr><div id="cs-ed" class="cs-ed"></div></div>
     <div class="cs-side">
       <div id="cs-cli">
       <label class="cs-lbl">${t('المدخلات (input) - كل سطر في سطر', 'Input (stdin) - one value per line')}</label>
       <textarea id="cs-in" class="codebox cs-in" dir="ltr" rows="3" data-notr placeholder="${t('لو برنامجك بيسأل (input) اكتب الإجابات هنا', 'If your program asks for input, type the answers here')}"></textarea>
       <label class="cs-lbl">${t('النتيجة', 'Output')} <span id="cs-stat" class="dim"></span></label>
       <pre id="cs-out" class="codebox cs-out" dir="ltr" data-notr></pre>
       </div>
       <label class="cs-lbl" id="cs-weblbl" hidden>👁 ${t('معاينة حيّة (بتتحدّث وإنت بتكتب)', 'Live preview (updates as you type)')}</label>
       <iframe id="cs-web" class="codebox cs-web" sandbox="allow-scripts allow-modals" hidden title="preview"></iframe>
       <div id="cs-tests"></div>
     </div></div>
   <p class="dim cs-foot">${t('بايثون وجافاسكريبت بيشتغلوا جوه جهازك. باقي اللغات بتتبعت لسيرفر مجاني عام (Judge0) وممكن يزحم أو يقف أحياناً. كودك مابيتحفظش غير على جهازك.', 'Python and JavaScript run on your device. Other languages are sent to a free public runner (Judge0) which can be slow or down at times. Your code is stored only on your device.')}</p>
  </div>`;
  const $ = (id) => pane.querySelector('#' + id);
  const sel = $('cs-lang'); const out = $('cs-out'); const stat = $('cs-stat'); const web = $('cs-web'); const tests = $('cs-tests'); const info = $('cs-info');
  const fill = () => { const list = exo ? LANGS.filter((l) => exo.langs.includes(l.id)) : LANGS; sel.innerHTML = groups(list); if (!list.find((l) => l.id === lg)) lg = list[0].id; sel.value = lg; };
  fill();
  const editor = makeEditor($('cs-ed'), { doc: initial(), lang: lg, onRun: () => run() });
  let saveT = null; editor.view.dom.addEventListener('keyup', () => { clearTimeout(saveT); saveT = setTimeout(() => localStorage.setItem(key(exo && exo.id, lg), editor.get()), 400); });
  if (pre && pre.stdin) $('cs-in').value = pre.stdin;
  const renderInfo = () => {
    $('cs-check').hidden = !exo;
    if (!exo) { info.innerHTML = `<div class="pcard pad cs-card"><b>${t('تجربة حرة', 'Free play')}</b> · ${t('اكتب أي كود في أي لغة وشغّله. حاجة تانية: اختار تمرين فوق عشان يتصحح لوحده.', 'Write code in any language and run it. Or pick an exercise above to get it auto-checked.')}</div>`; return; }
    const ts = exo.tests.slice(0, 1).map((x) => `<div class="cs-ex1" dir="ltr" data-notr><div><b>input</b><pre>${esc(x.input || '-')}</pre></div><div><b>output</b><pre>${esc(x.output)}</pre></div></div>`).join('');
    info.innerHTML = `<div class="pcard pad cs-card ${exo.passed ? 'ok' : ''}"><div class="cs-card__h"><b>${exo.passed ? '✅' : '🎯'} ${esc(exo.title)}</b><span class="sticker mono" dir="ltr">+${exo.pts}</span></div><p class="prewrap">${esc(exo.body)}</p><b>${t('مثال', 'Example')}</b>${ts}<details class="hintd"><summary>💡 ${t('محتاج تلميح؟', 'Need a hint?')}</summary><p>${esc(exo.hint || '')}</p></details>${exo.passed ? `<p class="okmsg">${t('حليته قبل كده. تقدر تحاول بحل تاني.', 'You already solved this. Try another approach if you like.')}</p>` : ''}</div>`;
  };
  renderInfo();
  const root = pane.querySelector('.cs'); const stEl = $('cs-status'); const stT = $('cs-st'); const stL = $('cs-stl');
  const setStatus = (kind, msg, line) => { stEl.dataset.s = kind; stT.textContent = msg || ''; stL.textContent = line || ''; };
  const IDLE = () => setStatus('idle', langById(lg).engine === 'web' ? t('المعاينة بتتحدّث لوحدها وإنت بتكتب', 'The preview updates by itself as you type') : t('جاهز. دوس ▶ شغّل', 'Ready. Press ▶ Run'));
  const lineText = (n) => (n ? `${t('السطر', 'Line')} ${n}: ` + (editor.get().split('\n')[n - 1] || '').trim().slice(0, 60) : '');
  const put = (s, cls) => { const sp = document.createElement('span'); if (cls) sp.className = cls; sp.textContent = s; out.appendChild(sp); out.scrollTop = out.scrollHeight; };
  let errBuf = '';
  const hooks = { out: (s) => put(s), err: (s) => { errBuf += s; put(s, 'cs-err'); }, note: (s) => { stat.textContent = s; }, status: (k, w) => { if (k === 'load') setStatus('load', w === 'python' ? t('بيحمّل بايثون أول مرة (حوالي ١٠ ميجا)... استنى', 'Loading Python for the first time (~10 MB)... please wait') : t('بيبعت الكود للسيرفر المجاني... ممكن ياخد ثواني', 'Sending your code to the free server... may take a few seconds')); else setStatus('run', t('بيشتغل...', 'Running...')); } };
  let busy = false;
  const isWeb = () => langById(lg).engine === 'web';
  const WEBERR = '<scr' + 'ipt>addEventListener("error",function(e){parent.postMessage({cb:1,msg:String(e.message),line:e.lineno||0},"*")});</scr' + 'ipt>';
  let webT = null; let webErr = null;
  const renderWeb = () => { webErr = null; web.srcdoc = WEBERR + editor.get(); setStatus('live', t('معاينة حيّة شغّالة', 'Live preview is on'), ''); };
  addEventListener('message', (e) => { if (e.data && e.data.cb && isWeb() && pane.isConnected) { webErr = e.data; setStatus('err', t('فيه غلط في الجافاسكريبت: ', 'JavaScript error: ') + e.data.msg, e.data.line ? `${t('السطر', 'Line')} ${Math.max(1, e.data.line - 0)}` : ''); } });
  const layout = () => {
    const w = isWeb(); root.classList.toggle('cs--web', w); $('cs-cli').hidden = w; web.hidden = !w; $('cs-weblbl').hidden = !w;
    if (w) renderWeb(); else IDLE();
  };
  editor.view.dom.addEventListener('keyup', () => { if (isWeb()) { clearTimeout(webT); webT = setTimeout(renderWeb, 350); } });
  editor.view.dom.addEventListener('input', () => { if (isWeb()) { clearTimeout(webT); webT = setTimeout(renderWeb, 350); } });
  if (exo && !(pre && pre.stdin) && exo.tests[0]) $('cs-in').value = exo.tests[0].input || '';
  layout();
  async function run() {
    if (busy) return; const l = langById(lg);
    localStorage.setItem(key(exo && exo.id, lg), editor.get());
    if (l.engine === 'web') { renderWeb(); web.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (!ctx.S.stages.includes(100)) stageDone(ctx, 100); return; }
    busy = true; $('cs-run').disabled = true; tests.innerHTML = ''; stat.textContent = ''; errBuf = '';
    out.textContent = ''; setStatus('run', t('بيشتغل...', 'Running...'));
    if (innerWidth <= 820) $('cs-cli').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const t0 = performance.now();
    let r; try { r = await runCode(lg, editor.get(), $('cs-in').value, hooks); } catch (er) { r = { ok: false }; hooks.err(String(er && er.message || er) + '\n'); }
    const ms = Math.round(performance.now() - t0); stat.textContent = ms + 'ms' + (r.mem ? ' · ' + Math.round(r.mem / 1024) + 'MB' : '');
    if (r.ok) {
      if (!out.textContent) put(t('(البرنامج خلص من غير ما يطبع حاجة. استخدم print أو console.log عشان تشوف نتيجة)', '(finished with no output. Use print / console.log to see a result)'), 'dim');
      setStatus('ok', t('اشتغل تمام ✓', 'Ran successfully ✓'), ms + 'ms');
    } else if (r.timeout) setStatus('err', t('البرنامج وقف: خد وقت طويل (لوب ما بينتهيش؟)', 'Stopped: it took too long (endless loop?)'), '');
    else if (r.offline) setStatus('err', t('مقدرتش أشغّل. اتأكد من النت وجرّب تاني', 'Could not run. Check your internet and try again'), '');
    else { const n = errLine(lg, errBuf); setStatus('err', t('فيه غلط في الكود', 'There is an error in your code') + (n ? ' ' + t('في السطر', 'at line') + ' ' + n : ''), lineText(n)); if (!out.textContent) put(t('فيه مشكلة ومفيش رسالة. راجع الكود.', 'Something went wrong with no message. Check the code.'), 'cs-err'); }
    if (exo && r.ok) {
      const stdin = norm($('cs-in').value); const tc = exo.tests.find((x) => norm(x.input || '') === stdin);
      if (tc) { const same = norm(out.textContent) === norm(tc.output); tests.innerHTML = same ? `<div class="tres ok"><b>✅ ${t('الناتج زي المطلوب بالظبط في المثال ده', 'Output matches the expected result for this input')}</b><div class="dim">${t('دوس "اتحقق من الحل" عشان يجرّب كل الاختبارات', 'Press "Check solution" to try all the tests')}</div></div>` : `<div class="tres no"><b>❌ ${t('الناتج مش زي المطلوب', 'Output is not what is expected')}</b><div dir="ltr" data-notr class="cs-ex1"><div><b>expected</b><pre>${esc(tc.output)}</pre></div><div><b>yours</b><pre>${esc(out.textContent.slice(0, 300) || '-')}</pre></div></div></div>`; }
    }
    if (!ctx.S.stages.includes(100)) stageDone(ctx, 100);
    busy = false; $('cs-run').disabled = false;
  }
  const tries = {};
  const why = (x) => {
    if (x.err) { const n = errLine(lg, x.err); return t('الكود فيه غلط', 'Your code has an error') + (n ? ` (${t('السطر', 'line')} ${n})` : '') + ': ' + x.err.trim().split('\n').slice(-1)[0].slice(0, 120); }
    if (!norm(x.out)) return t('البرنامج ماطبعش حاجة. استخدم print / console.log.', 'Your program printed nothing. Use print / console.log.');
    if (norm(x.out).toLowerCase() === norm(x.expected).toLowerCase()) return t('قريب! الفرق في الحروف الكبيرة والصغيرة.', 'Close! The difference is upper/lower case.');
    if (norm(x.out).replace(/\s+/g, '') === norm(x.expected).replace(/\s+/g, '')) return t('قريب! الفرق في المسافات أو الأسطر.', 'Close! The difference is spaces or line breaks.');
    const a = norm(x.out).split('\n'), b = norm(x.expected).split('\n'); if (a.length !== b.length) return t(`المطلوب ${b.length} سطر وإنت طبعت ${a.length}.`, `Expected ${b.length} line(s), you printed ${a.length}.`);
    const i = a.findIndex((v, k) => v !== b[k]); return t(`أول اختلاف في السطر ${i + 1} من الناتج.`, `First difference is on output line ${i + 1}.`);
  };
  async function check() {
    if (busy || !exo) return; busy = true; $('cs-check').disabled = true; setStatus('run', t('بيتحقق من الحل على كل الاختبارات...', 'Checking your solution on all tests...')); tests.innerHTML = '';
    if (innerWidth <= 820) tests.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    localStorage.setItem(key(exo.id, lg), editor.get());
    const res = await checkTests(lg, editor.get(), exo.tests);
    const allOk = res.length === exo.tests.length && res.every((x) => x.ok);
    const bad = res.find((x) => !x.ok);
    tests.innerHTML = (allOk ? '' : (bad ? `<div class="verdict no">❌ ${t('لسه مش مظبوط', 'Not quite yet')}<small>${esc(why(bad))}</small></div>` : '')) + res.map((x, i) => `<div class="tres ${x.ok ? 'ok' : 'no'}"><b>${x.ok ? '✅' : '❌'} ${t('اختبار', 'Test')} ${i + 1}</b>${x.ok ? '' : `<div dir="ltr" data-notr class="cs-ex1"><div><b>input</b><pre>${esc(x.input || '-')}</pre></div><div><b>expected</b><pre>${esc(x.expected)}</pre></div><div><b>yours</b><pre>${esc((x.out + (x.err ? '\n' + x.err : '')).slice(0, 400) || '-')}</pre></div></div>`}</div>`).join('');
    if (allOk) {
      setStatus('ok', t('الحل صح ✓ (' + res.length + '/' + res.length + ' اختبارات)', 'Correct ✓ (' + res.length + '/' + res.length + ' tests)'), '');
      tests.insertAdjacentHTML('afterbegin', `<div class="winmsg">🎉 ${t('برافو! الحل صح', 'Nice! Correct solution')} ${exo.passed ? '' : '+' + exo.pts}</div>`);
      if (!exo.passed) { const { error } = await ctx.sb.rpc('student_exercise_pass', { p_token: ctx.tok, p_ex: exo.id, p_lang: lg, p_code: editor.get() }); if (!error) { exo.passed = true; ctx.bump && ctx.bump(exo.pts); renderInfo(); } }
    } else if (!res.length) { tests.innerHTML = `<p class="dim">${t('مقدرتش أشغّل الاختبارات', 'Could not run the tests')}</p>`; setStatus('err', t('مقدرتش أشغّل الاختبارات. جرّب تاني', 'Could not run the tests. Try again'), ''); }
    else {
      tries[exo.id] = (tries[exo.id] || 0) + 1; const passedN = res.filter((x) => x.ok).length;
      setStatus('err', t(`لسه مش مظبوط (${passedN}/${res.length} اختبارات صح)`, `Not quite yet (${passedN}/${res.length} tests pass)`), '');
      if (exo.hint) tests.insertAdjacentHTML('beforeend', tries[exo.id] >= 2 ? `<div class="hintbox">💡 <b>${t('تلميح', 'Hint')}:</b> ${esc(exo.hint)}</div>` : `<div class="dim" style="margin-top:8px">💡 ${t('لو علقت، جرّب تاني. التلميح هيظهر هنا بعد المحاولة الجاية.', 'Stuck? Try again. The hint shows here after your next try.')}</div>`);
    }
    busy = false; $('cs-check').disabled = false;
  }
  $('cs-run').onclick = run; $('cs-check').onclick = check;
  sel.onchange = () => { localStorage.setItem(key(exo && exo.id, lg), editor.get()); lg = sel.value; if (!exo) localStorage.setItem('cb_lang_pick', lg); editor.set(localStorage.getItem(key(exo && exo.id, lg)) ?? starter(), lg); out.hidden = false; tests.innerHTML = ''; layout(); if (langById(lg).engine === 'py') warmPython(); };
  $('cs-reset').onclick = async () => { if (!(await askConfirm(t('تمسح كودك وترجع للبداية؟', 'Reset your code to the starting point?')))) return; localStorage.removeItem(key(exo && exo.id, lg)); editor.set(starter()); out.textContent = ''; tests.innerHTML = ''; layout(); };
  $('cs-copy').onclick = async () => { try { await navigator.clipboard.writeText(editor.get()); toast(t('اتنسخ ✓', 'Copied ✓')); } catch { toast(t('مقدرتش أنسخ', 'Could not copy'), true); } };
  $('cs-dl').onclick = () => { const l = langById(lg); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([editor.get()], { type: 'text/plain' })); a.download = (lg === 'java' ? 'Main' : 'code') + '.' + l.ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  pane.querySelector('.cs-exlist').onclick = (e) => { const b = e.target.closest('[data-ex]'); if (!b) return; localStorage.setItem(key(exo && exo.id, lg), editor.get()); editor.destroy(); mountCode(pane, ctx, b.dataset.ex ? { ex: b.dataset.ex } : { lang: lg }); };
  if (langById(lg).engine === 'py') warmPython();
  pane._cleanup = () => { try { editor.destroy(); } catch { /* ignore */ } };
}
