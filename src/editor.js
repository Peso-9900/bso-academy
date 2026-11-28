import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor } from '@codemirror/view';
import { EditorState, Compartment } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, bracketMatching, StreamLanguage, syntaxHighlighting, HighlightStyle, foldGutter, foldKeymap } from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { tags as t } from '@lezer/highlight';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { rust } from '@codemirror/lang-rust';
import { php } from '@codemirror/lang-php';
import { sql } from '@codemirror/lang-sql';
import { go } from '@codemirror/legacy-modes/mode/go';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { lua } from '@codemirror/legacy-modes/mode/lua';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import { kotlin, csharp, dart, scala } from '@codemirror/legacy-modes/mode/clike';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { perl } from '@codemirror/legacy-modes/mode/perl';
import { r } from '@codemirror/legacy-modes/mode/r';
import { haskell } from '@codemirror/legacy-modes/mode/haskell';
import { pascal } from '@codemirror/legacy-modes/mode/pascal';
import { fortran } from '@codemirror/legacy-modes/mode/fortran';
import { oCaml } from '@codemirror/legacy-modes/mode/mllike';

const L = (m) => () => StreamLanguage.define(m);
// engine: js / py = runs inside the browser; web = live preview; j0 = free public runner (Judge0 CE)
export const LANGS = [
  { id: 'python', label: 'Python', engine: 'py', cm: () => python(), ext: 'py', starter: 'name = input("اسمك؟ ")\nprint("أهلا يا", name)\nfor i in range(1, 4):\n    print(i, "x 2 =", i * 2)\n' },
  { id: 'javascript', label: 'JavaScript', engine: 'js', cm: () => javascript(), ext: 'js', starter: 'const name = input();\nconsole.log("أهلا يا " + name);\nfor (let i = 1; i <= 3; i++) {\n  console.log(i, "x 2 =", i * 2);\n}\n' },
  { id: 'html', label: 'HTML / CSS / JS', engine: 'web', cm: () => html(), ext: 'html', starter: '<!doctype html>\n<html lang="ar" dir="rtl">\n<body style="font-family:sans-serif;text-align:center;padding:30px">\n  <h1 id="t">أهلا من Code Boy 👋</h1>\n  <button onclick="document.getElementById(\'t\').style.color=\'hotpink\'">غيّر اللون</button>\n</body>\n</html>\n' },
  { id: 'cpp', label: 'C++', engine: 'j0', j0: 105, cm: () => cpp(), ext: 'cpp', starter: '#include <iostream>\nusing namespace std;\nint main() {\n  int n;\n  cin >> n;\n  cout << "x2 = " << n * 2 << endl;\n  return 0;\n}\n' },
  { id: 'c', label: 'C', engine: 'j0', j0: 103, cm: () => cpp(), ext: 'c', starter: '#include <stdio.h>\nint main() {\n  int n;\n  scanf("%d", &n);\n  printf("x2 = %d\\n", n * 2);\n  return 0;\n}\n' },
  { id: 'java', label: 'Java', engine: 'j0', j0: 91, cm: () => java(), ext: 'java', starter: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    System.out.println("x2 = " + (n * 2));\n  }\n}\n' },
  { id: 'csharp', label: 'C#', engine: 'j0', j0: 51, cm: L(csharp), ext: 'cs', starter: 'using System;\nclass Program {\n  static void Main() {\n    int n = int.Parse(Console.ReadLine());\n    Console.WriteLine("x2 = " + (n * 2));\n  }\n}\n' },
  { id: 'go', label: 'Go', engine: 'j0', j0: 107, cm: L(go), ext: 'go', starter: 'package main\nimport "fmt"\nfunc main() {\n  var n int\n  fmt.Scan(&n)\n  fmt.Println("x2 =", n*2)\n}\n' },
  { id: 'rust', label: 'Rust', engine: 'j0', j0: 108, cm: () => rust(), ext: 'rs', starter: 'use std::io;\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_line(&mut s).unwrap();\n    let n: i32 = s.trim().parse().unwrap();\n    println!("x2 = {}", n * 2);\n}\n' },
  { id: 'php', label: 'PHP', engine: 'j0', j0: 98, cm: () => php(), ext: 'php', starter: '<?php\n$n = intval(trim(fgets(STDIN)));\necho "x2 = " . ($n * 2) . "\\n";\n' },
  { id: 'ruby', label: 'Ruby', engine: 'j0', j0: 72, cm: L(ruby), ext: 'rb', starter: 'n = gets.to_i\nputs "x2 = #{n * 2}"\n' },
  { id: 'kotlin', label: 'Kotlin', engine: 'j0', j0: 111, cm: L(kotlin), ext: 'kt', starter: 'fun main() {\n    val n = readLine()!!.toInt()\n    println("x2 = ${n * 2}")\n}\n' },
  { id: 'swift', label: 'Swift', engine: 'j0', j0: 83, cm: L(swift), ext: 'swift', starter: 'let n = Int(readLine()!)!\nprint("x2 =", n * 2)\n' },
  { id: 'typescript', label: 'TypeScript', engine: 'j0', j0: 101, cm: () => javascript({ typescript: true }), ext: 'ts', starter: 'declare const require: any;\nconst lines = require("fs").readFileSync(0, "utf8").split("\\n");\nconst n: number = Number(lines[0]);\nconsole.log("x2 = " + n * 2);\n' },
  { id: 'dart', label: 'Dart', engine: 'j0', j0: 90, cm: L(dart), ext: 'dart', starter: 'import "dart:io";\nvoid main() {\n  int n = int.parse(stdin.readLineSync()!);\n  print("x2 = ${n * 2}");\n}\n' },
  { id: 'lua', label: 'Lua', engine: 'j0', j0: 64, cm: L(lua), ext: 'lua', starter: 'local n = io.read("*n")\nprint("x2 = " .. n * 2)\n' },
  { id: 'r', label: 'R', engine: 'j0', j0: 99, cm: L(r), ext: 'R', starter: 'n <- as.integer(readLines("stdin", n = 1))\ncat("x2 =", n * 2, "\\n")\n' },
  { id: 'bash', label: 'Bash', engine: 'j0', j0: 46, cm: L(shell), ext: 'sh', starter: 'read n\necho "x2 = $((n * 2))"\n' },
  { id: 'sql', label: 'SQL (SQLite)', engine: 'j0', j0: 82, cm: () => sql(), ext: 'sql', starter: "CREATE TABLE students(name TEXT, score INT);\nINSERT INTO students VALUES ('Ali', 90), ('Sara', 95);\nSELECT name, score FROM students ORDER BY score DESC;\n" },
  { id: 'perl', label: 'Perl', engine: 'j0', j0: 85, cm: L(perl), ext: 'pl', starter: 'my $n = <STDIN>;\nprint "x2 = ", $n * 2, "\\n";\n' },
  { id: 'haskell', label: 'Haskell', engine: 'j0', j0: 61, cm: L(haskell), ext: 'hs', starter: 'main :: IO ()\nmain = do\n  n <- readLn :: IO Int\n  putStrLn ("x2 = " ++ show (n * 2))\n' },
  { id: 'scala', label: 'Scala', engine: 'j0', j0: 112, cm: L(scala), ext: 'scala', starter: 'object Main extends App {\n  val n = scala.io.StdIn.readInt()\n  println(s"x2 = ${n * 2}")\n}\n' },
  { id: 'pascal', label: 'Pascal', engine: 'j0', j0: 67, cm: L(pascal), ext: 'pas', starter: 'var n: integer;\nbegin\n  readln(n);\n  writeln(\'x2 = \', n * 2);\nend.\n' },
  { id: 'fortran', label: 'Fortran', engine: 'j0', j0: 59, cm: L(fortran), ext: 'f90', starter: 'program main\n  integer :: n\n  read *, n\n  print *, "x2 =", n * 2\nend program main\n' },
  { id: 'ocaml', label: 'OCaml', engine: 'j0', j0: 65, cm: L(oCaml), ext: 'ml', starter: 'let () =\n  let n = read_int () in\n  Printf.printf "x2 = %d\\n" (n * 2)\n' },
];
export const langById = (id) => LANGS.find((l) => l.id === id) || LANGS[0];

// ---------- CodeMirror (always a dark, code-friendly editor) ----------
const hl = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier, t.controlKeyword], color: '#ff79c6' },
  { tag: [t.string, t.special(t.string), t.regexp], color: '#a6f21b' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#ffd60a' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#7d8590', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: '#8be9fd' },
  { tag: [t.typeName, t.className, t.namespace], color: '#ffb86c' },
  { tag: [t.variableName, t.propertyName], color: '#f8f8f2' },
  { tag: [t.tagName], color: '#ff79c6' }, { tag: [t.attributeName], color: '#8be9fd' },
  { tag: [t.operator, t.punctuation, t.bracket], color: '#d0d4dc' },
]);
const theme = EditorView.theme({
  '&': { backgroundColor: '#0f1117', color: '#f8f8f2', fontSize: '15px', height: '100%' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono','Space Mono',monospace", lineHeight: '1.6', overflow: 'auto' },
  '.cm-content': { caretColor: '#ffd60a', padding: '10px 0' },
  '.cm-gutters': { backgroundColor: '#171a23', color: '#5c6370', border: 'none' },
  '.cm-activeLine': { backgroundColor: '#ffffff0d' }, '.cm-activeLineGutter': { backgroundColor: '#ffffff12', color: '#ffd60a' },
  '&.cm-focused': { outline: 'none' }, '.cm-cursor': { borderLeftColor: '#ffd60a', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#3b4a7a !important' },
  '.cm-tooltip': { backgroundColor: '#1d2130', border: '2px solid #ffd60a', color: '#f8f8f2' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: '#ff3d8b', color: '#111' },
  '.cm-matchingBracket': { backgroundColor: '#ffd60a33', outline: '1px solid #ffd60a' },
}, { dark: true });

export function makeEditor(parent, { doc, lang, onRun }) {
  const lc = new Compartment();
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [lineNumbers(), highlightActiveLineGutter(), foldGutter(), history(), drawSelection(), dropCursor(), indentOnInput(), bracketMatching(), closeBrackets(), autocompletion(), highlightActiveLine(), highlightSelectionMatches(),
        syntaxHighlighting(hl), theme, EditorState.tabSize.of(4), EditorView.lineWrapping,
        keymap.of([{ key: 'Mod-Enter', run: () => { onRun && onRun(); return true; } }, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
        lc.of(langById(lang).cm())],
    }),
  });
  return {
    view,
    get: () => view.state.doc.toString(),
    set: (code, lg) => { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, effects: lg ? lc.reconfigure(langById(lg).cm()) : [] }); },
    destroy: () => view.destroy(),
  };
}

// ---------- engines ----------
const b64 = (s) => { const b = new TextEncoder().encode(s); let x = ''; b.forEach((c) => { x += String.fromCharCode(c); }); return btoa(x); };
const unb64 = (s) => { if (!s) return ''; try { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); } catch { return s; } };
const TIMEOUT = 10000;

const JS_WORKER = `
let lines=[],li=0,buf=[];
const flush=()=>{if(buf.length){postMessage({t:'out',s:buf.join('')});buf=[]}};
const fmt=(a)=>a.map(x=>{if(typeof x==='string')return x;try{return typeof x==='function'?String(x):JSON.stringify(x,(k,v)=>typeof v==='bigint'?String(v):v)??String(x)}catch{return String(x)}}).join(' ');
const con={log:(...a)=>{buf.push(fmt(a)+'\\n');if(buf.length>50)flush()},info:(...a)=>con.log(...a),warn:(...a)=>con.log(...a),debug:(...a)=>con.log(...a),error:(...a)=>{flush();postMessage({t:'err',s:fmt(a)+'\\n'})}};
self.onmessage=async(e)=>{const {code,stdin}=e.data;lines=String(stdin||'').split('\\n');if(lines.length&&lines[lines.length-1]==='')lines.pop();li=0;
 const input=()=>li<lines.length?lines[li++]:null;
 try{const AF=Object.getPrototypeOf(async function(){}).constructor;await new AF('console','input','prompt',code)(con,input,input);flush();postMessage({t:'done'})}
 catch(err){flush();postMessage({t:'err',s:(err&&err.stack?String(err.name+': '+err.message)+((String(err.stack).match(/<anonymous>:\\d+:\\d+/)||[''])[0]?' ('+String(err.stack).match(/<anonymous>:\\d+:\\d+/)[0]+')':''):String(err))+'\\n'});postMessage({t:'done',failed:true})}};`;

function runJs(code, stdin, hooks) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([JS_WORKER], { type: 'text/javascript' }));
    const w = new Worker(url); let finished = false;
    const end = (r) => { if (finished) return; finished = true; clearTimeout(tm); w.terminate(); URL.revokeObjectURL(url); resolve(r); };
    const tm = setTimeout(() => { hooks.err('\n⏱ وقف البرنامج: خد أكتر من 10 ثواني (يمكن لوب ما بينتهيش).\n'); end({ ok: false, timeout: true }); }, TIMEOUT);
    w.onmessage = (e) => { const m = e.data; if (m.t === 'out') hooks.out(m.s); else if (m.t === 'err') hooks.err(m.s); else if (m.t === 'done') end({ ok: !m.failed }); };
    w.onerror = (e) => { hooks.err(String(e.message || e) + '\n'); end({ ok: false }); };
    w.postMessage({ code, stdin });
  });
}

const PYV = 'v0.26.4';
const PY_WORKER = `
importScripts('https://cdn.jsdelivr.net/pyodide/${PYV}/full/pyodide.js');
let py=null,lines=[],li=0;
const ready=(async()=>{try{py=await loadPyodide();py.setStdout({batched:(s)=>postMessage({t:'out',s:s+'\\n'})});py.setStderr({batched:(s)=>postMessage({t:'err',s:s+'\\n'})});py.setStdin({stdin:()=>li<lines.length?lines[li++]:undefined});postMessage({t:'ready'})}catch(er){postMessage({t:'loaderr',s:String(er&&er.message||er)})}})();
self.onmessage=async(e)=>{await ready;if(!py)return;const {code,stdin}=e.data;lines=String(stdin||'').split('\\n');if(lines.length&&lines[lines.length-1]==='')lines.pop();li=0;
 try{await py.loadPackagesFromImports(code);await py.runPythonAsync(code);postMessage({t:'done'})}
 catch(err){let m=String(err.message||err);const i=m.indexOf('File "<exec>"');if(i>0)m=m.slice(i);postMessage({t:'err',s:m+'\\n'});postMessage({t:'done',failed:true})}};`;
let pyW = null; let pyReady = false;
export const pyState = () => pyReady;
let pyErr = null;
function getPy() {
  if (pyW) return pyW;
  const url = URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' }));
  pyW = new Worker(url); pyReady = false; pyErr = null;
  pyW.addEventListener('message', (e) => { if (e.data.t === 'ready') pyReady = true; else if (e.data.t === 'loaderr') pyErr = e.data.s || 'load'; });
  pyW.addEventListener('error', (e) => { pyErr = String((e && e.message) || 'worker'); });
  return pyW;
}
export function warmPython() { try { getPy(); } catch { /* ignore */ } }
function runPy(code, stdin, hooks) {
  return new Promise((resolve) => {
    const w = getPy(); let finished = false; let tm = null; let poll = null;
    const end = (r) => { if (finished) return; finished = true; clearTimeout(tm); clearInterval(poll); w.removeEventListener('message', on); resolve(r); };
    const on = (e) => { const m = e.data; if (m.t === 'out') hooks.out(m.s); else if (m.t === 'err') hooks.err(m.s); else if (m.t === 'done') end({ ok: !m.failed }); };
    w.addEventListener('message', on);
    const arm = () => { tm = setTimeout(() => { hooks.err('\n⏱ وقف البرنامج: خد أكتر من 10 ثواني (يمكن لوب ما بينتهيش).\n'); w.terminate(); pyW = null; end({ ok: false, timeout: true }); }, TIMEOUT); };
    const go = () => { hooks.status && hooks.status('run'); arm(); w.postMessage({ code, stdin }); };
    if (pyReady) return go();
    hooks.status && hooks.status('load', 'python');
    hooks.note('بيحمّل بايثون أول مرة (حوالي ١٠ ميجا)، استنى ثواني...');
    const t0 = Date.now();
    poll = setInterval(() => {
      if (pyReady) { clearInterval(poll); go(); }
      else if (pyErr || Date.now() - t0 > 90000) { hooks.err('مقدرتش أحمّل بايثون. اتأكد إن النت شغال وجرّب تاني (أول مرة بس محتاجة نت). ممكن تجرّب جافاسكريبت في الوقت ده.\n'); try { w.terminate(); } catch { /* ignore */ } pyW = null; end({ ok: false, offline: true }); }
    }, 300);
  });
}

const J0 = ['https://ce.judge0.com'];
async function runJ0(l, code, stdin, hooks) {
  hooks.status && hooks.status('load', 'server'); hooks.note('بيبعت الكود للسيرفر المجاني...');
  let res = null;
  for (const base of J0) {
    try {
      const ac = new AbortController(); const tmo = setTimeout(() => ac.abort(), 30000);
      const r = await fetch(`${base}/submissions?base64_encoded=true&wait=true&fields=stdout,stderr,compile_output,message,status,time,memory`, { signal: ac.signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language_id: l.j0, source_code: b64(code), stdin: b64(stdin || '') }) });
      clearTimeout(tmo);
      if (r.status === 429) { hooks.err('السيرفر المجاني زحمة دلوقتي. استنى شوية وجرّب تاني.\n'); return { ok: false }; }
      if (!r.ok) throw new Error('http ' + r.status);
      res = await r.json(); break;
    } catch { /* try next */ }
  }
  if (!res) { hooks.err('السيرفر الخارجي مش متاح دلوقتي (أو مفيش نت). جرّب بايثون أو جافاسكريبت، بيشتغلوا من غير نت بعد أول تحميل.\n'); return { ok: false, offline: true }; }
  const out = unb64(res.stdout), er = unb64(res.stderr), co = unb64(res.compile_output), msg = unb64(res.message);
  if (out) hooks.out(out); if (co) hooks.err(co + (co.endsWith('\n') ? '' : '\n')); if (er) hooks.err(er + (er.endsWith('\n') ? '' : '\n')); if (msg && !er && !co) hooks.err(msg + '\n');
  const sid = res.status && res.status.id;
  if (sid === 5) hooks.err('⏱ وقف البرنامج: عدّى الوقت المسموح.\n');
  return { ok: sid === 3, time: res.time, mem: res.memory, status: res.status && res.status.description };
}

export function runCode(langId, code, stdin, hooks) {
  const l = langById(langId);
  if (l.engine === 'js') return runJs(code, stdin, hooks);
  if (l.engine === 'py') return runPy(code, stdin, hooks);
  if (l.engine === 'j0') return runJ0(l, code, stdin, hooks);
  return Promise.resolve({ ok: true });
}
export const norm = (s) => String(s || '').replace(/\r/g, '').split('\n').map((x) => x.replace(/\s+$/, '')).join('\n').trim();

// Run every test of an exercise; returns [{ok,out,expected,input,err}]
export async function checkTests(langId, code, tests) {
  const res = [];
  for (const tc of tests) {
    let out = '', err = '';
    const r = await runCode(langId, code, tc.input || '', { out: (s) => { out += s; }, err: (s) => { err += s; }, note: () => {} });
    res.push({ ok: r.ok !== false && norm(out) === norm(tc.output), out, err, input: tc.input || '', expected: tc.output });
    if (r.offline || r.timeout) break;
  }
  return res;
}

// Find the line number an error points at (best effort)
export function errLine(langId, text) {
  const s = String(text || ''); let m;
  if ((m = s.match(/File "<exec>", line (\d+)/))) return +m[1];
  if ((m = s.match(/<anonymous>:(\d+):\d+/))) return Math.max(1, +m[1] - 2);
  if ((m = s.match(/(?:main|Main|script|prog|source|solution|input)\.\w+:(\d+)/i))) return +m[1];
  if ((m = s.match(/\bline (\d+)/i))) return +m[1];
  if ((m = s.match(/:(\d+):\d+: (?:error|fatal)/))) return +m[1];
  return 0;
}
