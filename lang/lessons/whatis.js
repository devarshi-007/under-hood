// Lesson · What Is a Programming Language?
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .lkw-pg{width:min(96%,900px);max-height:100%;overflow:auto;padding:10px 4px 70px}
    .lkw-row{display:flex;gap:16px;align-items:stretch}
    .lkw-list{display:flex;flex-direction:column;gap:8px;flex:0 0 250px}
    .lkw-card{border:1.5px solid var(--line);background:var(--panel);border-radius:11px;padding:9px 12px;cursor:pointer;font:700 13px var(--mono);color:var(--ink)}
    .lkw-card:hover{border-color:var(--accent)} .lkw-card.sel{border-color:var(--accent);background:var(--accent-soft)}
    .lkw-pipe{flex:1;display:flex;flex-direction:column;gap:8px;min-width:0}
    .lkw-src{font:800 20px var(--mono);background:var(--code-bg);color:var(--code-ink);border-radius:11px;padding:11px 16px}
    .lkw-st{border:1.5px solid var(--line);border-radius:11px;background:var(--panel);padding:9px 14px;font-size:13.5px}
    .lkw-st b{display:block;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin-bottom:2px}
    .lkw-st.ok{border-color:var(--accent);background:var(--accent-soft)} .lkw-st.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--panel))}
    .lkw-st.skip{opacity:.45;border-style:dashed}
    .lkw-st code{font-size:13px} .lkw-arr{text-align:center;color:var(--ink3);line-height:.6;font-size:15px}
    .lkw-code{font:600 12.5px/1.5 var(--mono);background:var(--code-bg);color:var(--code-ink);border-radius:12px;padding:10px 14px;white-space:pre;overflow:auto;margin-bottom:6px}
    .lkw-code .br,.lkw-code .ty{border-radius:4px;padding:0 2px}
    .lkw-pg.hbr .lkw-code .br{background:#16867d;color:#fff} .lkw-pg.hty .lkw-code .ty{background:#f4a51c;color:#2a1d00}
    .lkw-tbl{width:100%;border-collapse:collapse;font-size:12px;line-height:1.35}
    .lkw-tbl th{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink2);text-align:left;padding:4px 8px}
    .lkw-tbl td{padding:4px 8px;border-top:1px solid var(--line);vertical-align:top}
    .lkw-tbl tr[data-id]{cursor:pointer} .lkw-tbl tr[data-id]:hover td{background:var(--panel2)} .lkw-tbl tr.sel td{background:var(--accent-soft)}
    .lkw-tbl td:first-child{font-weight:800}
    .lkw-ide{display:flex;gap:14px;align-items:stretch}
    .lkw-ide textarea{flex:1.15;min-height:250px;font:600 15px/1.6 var(--mono);background:var(--code-bg);color:var(--code-ink);border:2px solid var(--line);border-radius:12px;padding:12px 14px;resize:none;outline:none}
    .lkw-ide textarea:focus{border-color:var(--accent)}
    .lkw-out{flex:1;display:flex;flex-direction:column;gap:8px}
    .lkw-term{flex:1;background:#0f1013;color:#9be3a9;border-radius:12px;padding:12px 14px;font:600 14px/1.55 var(--mono);white-space:pre-wrap;min-height:120px}
    .lkw-term .e{color:#ff8b85}
    .lkw-vars{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font:600 13px var(--mono);min-height:42px}
    .lkw-vars i{font-style:normal;color:var(--ink2)}
    .lkw-chip{display:inline-block;border:1px solid var(--line);background:var(--panel2);border-radius:8px;padding:2px 9px;margin:2px 4px 2px 0}
    .lkw-bf{display:flex;flex-direction:column;gap:12px;align-items:center}
    .lkw-prog{display:flex;gap:3px;flex-wrap:wrap;justify-content:center}
    .lkw-prog span{font:800 20px var(--mono);width:34px;height:40px;display:grid;place-items:center;border-radius:8px;background:var(--panel);border:1.5px solid var(--line)}
    .lkw-prog span.on{background:var(--on);border-color:var(--on);color:#2a1d00}
    .lkw-tape{display:flex;gap:6px}
    .lkw-cell{width:62px;text-align:center;border:2px solid var(--ink);border-radius:10px;background:var(--panel);padding:6px 0 4px;font:800 24px var(--mono);position:relative}
    .lkw-cell small{display:block;font:600 10px var(--mono);color:var(--ink2)}
    .lkw-cell.on{background:var(--on);color:#2a1d00;border-color:var(--on)} .lkw-cell.on small{color:#5a3d00}
    .lkw-lbl{font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--ink2)}
    svg .lkw-t{fill:var(--ink);font:700 13px var(--mono)} svg .lkw-s{fill:var(--ink2);font:600 12px var(--sans)}
    svg .lkw-chip rect{fill:var(--panel);stroke:var(--ink);stroke-width:1.8} svg .lkw-chip.hl rect{fill:var(--on);stroke:var(--on)} svg .lkw-chip.ghost rect{stroke-dasharray:4 3;opacity:.5}
    svg .lkw-chip text{fill:var(--ink);font:800 16px var(--mono);text-anchor:middle;dominant-baseline:central} svg .lkw-chip.hl text{fill:#2a1d00}
    svg .lkw-cap{fill:var(--ink);font:700 16px var(--mono)} svg .lkw-rl{fill:var(--ink2);font:700 12px var(--sans);letter-spacing:.1em;text-transform:uppercase}
    svg .lkw-lyr{cursor:pointer}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const html = (api, h) => { api.stage.innerHTML = `<div class="lkw-pg" style="margin:auto">${h}</div>`; return api.stage.firstChild; };

  // ---------- 1. syntax vs semantics (messages are real CPython 3.12 output) ----------
  const SYN = [
    { c: 'print(1 + 2)', syn: true, sem: 'Add the numbers 1 and 2, hand the result to <code>print</code>.', out: '3' },
    { c: 'print(1 +)', syn: false, out: 'SyntaxError: invalid syntax', why: '<code>+</code> needs a right-hand side. The sentence is not in the grammar, so the machine cannot even ask what it means.' },
    { c: 'print(a)', syn: true, sem: 'Look up the name <code>a</code>, then print what it holds.', out: "NameError: name 'a' is not defined", err: 1 },
    { c: 'print(1 / 0)', syn: true, sem: 'Divide 1 by 0, then print.', out: 'ZeroDivisionError: division by zero', err: 1 },
    { c: 'print("1" + 2)', syn: true, sem: 'Python never turns a number into text on its own, so adding text and a number has no meaning.', out: 'TypeError: can only concatenate str (not "int") to str', err: 1 },
    { c: 'print(7 / 2)', syn: true, multi: { Python: ['<code>/</code> always means true division.', '3.5'], JavaScript: ['All numbers are doubles, so <code>/</code> divides exactly.', '3.5'], 'C / Java': ['Both sides are <code>int</code>, so <code>/</code> is integer division and drops the remainder.', '3'] } },
  ];
  function synHTML(st) {
    const s = SYN[st.syn], lang = st.synLang;
    let b = `<div class="lkw-row"><div class="lkw-list">${SYN.map((x, i) => `<div class="lkw-card ${i === st.syn ? 'sel' : ''}" data-id="s${i}">${esc(x.c)}</div>`).join('')}</div><div class="lkw-pipe">`;
    b += `<div class="lkw-src">${esc(s.c)}</div><div class="lkw-arr">▼</div>`;
    b += `<div class="lkw-st ${s.syn ? 'ok' : 'bad'}"><b>1 · Syntax: is it a well-formed sentence?</b>${s.syn ? 'Yes. It follows the grammar.' : 'No. ' + s.why}</div><div class="lkw-arr">▼</div>`;
    if (s.multi) {
      b += `<div class="lkw-st ok"><b>2 · Semantics: what does it mean in...</b>` + Object.keys(s.multi).map(l => `<span class="lkw-card ${l === lang ? 'sel' : ''}" style="display:inline-block;padding:3px 10px;margin:2px 6px 4px 0" data-id="l${l}">${l}</span>`).join('') + `<br>${s.multi[lang][0]}</div><div class="lkw-arr">▼</div>`;
      b += `<div class="lkw-st ok"><b>3 · Result</b><code>${s.multi[lang][1]}</code></div>`;
    } else if (s.syn) {
      b += `<div class="lkw-st ${s.err ? 'bad' : 'ok'}"><b>2 · Semantics: what should the machine do?</b>${s.sem}</div><div class="lkw-arr">▼</div>`;
      b += `<div class="lkw-st ${s.err ? 'bad' : 'ok'}"><b>3 · ${s.err ? 'Error at run time' : 'Result'}</b><code>${esc(s.out)}</code></div>`;
    } else {
      b += `<div class="lkw-st skip"><b>2 · Semantics</b>never reached</div><div class="lkw-arr">▼</div><div class="lkw-st bad"><b>3 · Error before running</b><code>${esc(s.out)}</code></div>`;
    }
    return b + `</div></div>`;
  }

  // ---------- 2. same task, six languages ----------
  const B = s => `<b class="br">${s}</b>`, T = s => `<b class="ty">${s}</b>`;
  const LANGS = [
    { n: 'Python', run: ['python3 a.py', '# source → bytecode → CPython VM'],
      code: `total = 0\nfor i in range(1, 11):\n${B('    ')}total += i\nprint(total)`,
      blocks: 'Indentation', types: 'Dynamic: any value', mem: 'Automatic (refcount + cycle GC)', exec: 'Bytecode on a VM' },
    { n: 'JavaScript', run: ['node a.js', '# source → bytecode → V8 (interpreter + JIT)'],
      code: `${T('let')} total = 0;\nfor (${T('let')} i = 1; i <= 10; i++) ${B('{')}\n  total += i;\n${B('}')}\nconsole.log(total);`,
      blocks: 'Braces', types: 'Dynamic: any value', mem: 'Automatic (tracing GC)', exec: 'Bytecode + JIT (V8)' },
    { n: 'Java', run: ['javac Main.java', 'java Main', '# source → .class bytecode → JVM (interpreter + JIT)'],
      code: `public class Main ${B('{')}\n    public static void main(${T('String[]')} args) ${B('{')}\n        ${T('int')} total = 0;\n        for (${T('int')} i = 1; i <= 10; i++) ${B('{')}\n            total += i;\n        ${B('}')}\n        System.out.println(total);\n    ${B('}')}\n${B('}')}`,
      blocks: 'Braces', types: 'Static, declared', mem: 'Automatic (tracing GC)', exec: 'JVM bytecode + JIT' },
    { n: 'Go', run: ['go run a.go', '# source → machine code (go build) → run'],
      code: `package main\n\nimport "fmt"\n\nfunc main() ${B('{')}\n\ttotal := 0   ${'// type int is inferred'}\n\tfor i := 1; i <= 10; i++ ${B('{')}\n\t\ttotal += i\n\t${B('}')}\n\tfmt.Println(total)\n${B('}')}`,
      blocks: 'Braces', types: 'Static, inferred (:=)', mem: 'Automatic (concurrent GC)', exec: 'Compiled to machine code' },
    { n: 'Rust', run: ['rustc a.rs', './a', '# source → LLVM → machine code'],
      code: `fn main() ${B('{')}\n    let ${T('mut')} total = 0;   ${'// i32 is inferred'}\n    for i in 1..=10 ${B('{')}\n        total += i;\n    ${B('}')}\n    println!("{}", total);\n${B('}')}`,
      blocks: 'Braces', types: 'Static, inferred', mem: 'No GC: ownership rules', exec: 'Compiled to machine code' },
    { n: 'C', run: ['gcc a.c -o a', './a', '# source → machine code'],
      code: `#include &lt;stdio.h&gt;\n\n${T('int')} main(${T('void')}) ${B('{')}\n    ${T('int')} total = 0;\n    for (${T('int')} i = 1; i <= 10; i++) ${B('{')}\n        total += i;\n    ${B('}')}\n    printf("%d\\n", total);\n    return 0;\n${B('}')}`,
      blocks: 'Braces', types: 'Static, declared', mem: 'Manual: malloc / free', exec: 'Compiled to machine code' },
  ];
  // Python/Go/Rust snippets contain bare "//" comments: colour them as comments
  LANGS.forEach(L => { L.code = L.code.replace(/(\/\/ [^\n]*)/g, '<span style="color:#7d8290">$1</span>'); });
  function langHTML(st) {
    const L = LANGS[st.lang];
    return `<div class="lkw-code">${L.code}</div><div style="font:700 13px var(--mono);margin:-2px 0 10px;color:var(--ink2)">prints <span style="color:var(--accent)">55</span> in all six</div>
      <table class="lkw-tbl"><tr><th>Language</th><th>Blocks</th><th>Types</th><th>Memory</th><th>Runs as</th></tr>${LANGS.map((x, i) => `<tr data-id="g${i}" class="${i === st.lang ? 'sel' : ''}"><td>${x.n}</td><td>${x.blocks}</td><td>${x.types}</td><td>${x.mem}</td><td>${x.exec}</td></tr>`).join('')}</table>`;
  }

  // ---------- 3. Tiny: a toy language that really runs ----------
  function tinyRun(src) {
    const env = {}, out = []; let err = null;
    const lines = src.split('\n');
    const tok = s => { const t = []; const re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|([A-Za-z_]\w*)|(<=|>=|==|!=|[-+*\/%<>():=]))/y; let m; re.lastIndex = 0; let i = 0;
      while (i < s.length) { re.lastIndex = i; if (/^\s*$/.test(s.slice(i))) break; m = re.exec(s); if (!m) throw new Error(`I do not understand "${s.slice(i).trim()[0]}"`); i = re.lastIndex;
        t.push(m[1] !== undefined ? { k: 'num', v: +m[1] } : m[2] !== undefined ? { k: 'str', v: m[2] } : m[3] !== undefined ? { k: 'id', v: m[3] } : { k: 'op', v: m[4] }); } return t; };
    for (let ln = 0; ln < lines.length && !err; ln++) {
      const raw = lines[ln]; if (!raw.trim() || raw.trim().startsWith('#')) continue;
      try {
        const t = tok(raw); let p = 0;
        const peek = () => t[p], isOp = v => t[p] && t[p].k === 'op' && t[p].v === v;
        const prim = () => { const x = t[p++]; if (!x) throw new Error('the line ends too early');
          if (x.k === 'num' || x.k === 'str') return x.v;
          if (x.k === 'id') { if (!(x.v in env)) throw new Error(`"${x.v}" has no value yet`); return env[x.v]; }
          if (x.v === '(') { const v = cmp(); if (!isOp(')')) throw new Error('missing )'); p++; return v; }
          if (x.v === '-') return -num(prim());
          throw new Error(`unexpected "${x.v}"`); };
        const num = v => { if (typeof v !== 'number') throw new Error('cannot do arithmetic on text'); return v; };
        const mul = () => { let a = prim(); while (isOp('*') || isOp('/') || isOp('%')) { const o = t[p++].v, b = prim(); if (o !== '*' && num(b) === 0) throw new Error('division by zero'); a = o === '*' ? num(a) * num(b) : o === '/' ? num(a) / num(b) : num(a) % num(b); } return a; };
        const add = () => { let a = mul(); while (isOp('+') || isOp('-')) { const o = t[p++].v, b = mul(); a = o === '+' ? (typeof a === 'string' && typeof b === 'string' ? a + b : num(a) + num(b)) : num(a) - num(b); } return a; };
        const cmp = () => { let a = add(); while (t[p] && t[p].k === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(t[p].v)) { const o = t[p++].v, b = add(); a = { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '==': a === b, '!=': a !== b }[o] ? 1 : 0; } return a; };
        const stmt = () => {
          const h = t[p++];
          if (h && h.k === 'id' && h.v === 'let') { const n = t[p++]; if (!n || n.k !== 'id') throw new Error('let needs a name'); if (!isOp('=')) throw new Error('let needs ='); p++; env[n.v] = cmp(); }
          else if (h && h.k === 'id' && h.v === 'print') { const v = cmp(); out.push(String(v)); }
          else if (h && h.k === 'id' && h.v === 'if') { const c = cmp(); if (!isOp(':')) throw new Error('if needs : after the condition'); p++; if (c) stmt(); else p = t.length; }
          else throw new Error(`a statement starts with let, print or if, not "${h ? h.v : ''}"`);
        };
        stmt(); if (p < t.length) throw new Error(`extra "${t[p].v}" at the end`);
      } catch (e) { err = { ln: ln + 1, msg: e.message }; }
    }
    return { env, out, err };
  }
  const TINY0 = `let price = 12\nlet qty = 3\nlet total = price * qty\nprint total\nif total > 30 : print "big order"`;

  // ---------- 4. four paradigms ----------
  const NUMS = [1, 2, 3, 4, 5, 6];
  function parFrames(m) {
    const F = [], base = { nums: NUMS };
    if (m === 'imp') {
      F.push({ ...base, rows: [['total', [0]]], cap: 'total = 0' });
      let t = 0; NUMS.forEach(n => { const odd = n % 2; if (odd) t += n * n; F.push({ ...base, hl: n, rows: [['total', [t]]], cap: odd ? `i = ${n}: odd, so total += ${n}*${n}  →  ${t}` : `i = ${n}: even, skip` }); });
      F.push({ ...base, rows: [['total', [t]]], cap: 'print(total)  →  35', done: 1 });
    } else if (m === 'fun') {
      F.push({ ...base, rows: [], cap: 'nums  (a value that is never changed)' });
      F.push({ ...base, rows: [['filter odd', [1, 3, 5]]], cap: '.filter(n => n % 2 === 1): a new list' });
      F.push({ ...base, rows: [['filter odd', [1, 3, 5]], ['map square', [1, 9, 25]]], cap: '.map(n => n * n): another new list' });
      F.push({ ...base, rows: [['filter odd', [1, 3, 5]], ['map square', [1, 9, 25]], ['reduce +', [35]]], cap: '.reduce((a, b) => a + b, 0)  →  35', done: 1 });
    } else if (m === 'oop') {
      F.push({ ...base, rows: [['Summer', [0]]], cap: 's = Summer()  : an object that owns its own total' });
      let t = 0; NUMS.filter(n => n % 2).forEach(n => { t += n * n; F.push({ ...base, hl: n, rows: [['Summer', [t]]], cap: `s.add(${n})  : the object updates its own state  →  ${t}` }); });
      F.push({ ...base, rows: [['Summer', [t]]], cap: 's.total  →  35', done: 1 });
    } else {
      F.push({ ...base, rows: [], cap: 'SELECT SUM(n * n) FROM nums WHERE n % 2 = 1' });
      F.push({ ...base, rows: [['result', [35]]], cap: 'You said WHAT you want. The engine chose HOW (scan, index...).', done: 1 });
    }
    return F;
  }
  const PAR = {
    imp: { n: 'Imperative', t: 'Python', lines: ['nums = [1, 2, 3, 4, 5, 6]', 'total = 0', 'for n in nums:', '    if n % 2 == 1:', '        total += n * n', 'print(total)   # 35'], hl: (f, i) => i === 0 ? [1] : f.done ? [5] : f.hl % 2 ? [2, 3, 4] : [2, 3] },
    fun: { n: 'Functional', t: 'JavaScript', lines: ['const nums = [1, 2, 3, 4, 5, 6];', 'const total = nums', '  .filter(n => n % 2 === 1)', '  .map(n => n * n)', '  .reduce((a, b) => a + b, 0);', 'console.log(total);   // 35'], hl: (f, i) => [[0], [2], [3], [4, 5]][i] },
    oop: { n: 'Object-oriented', t: 'Python', lines: ['class Summer:', '    def __init__(self):', '        self.total = 0', '    def add(self, n):', '        self.total += n * n', '', 's = Summer()', 'for n in [1, 3, 5]:', '    s.add(n)', 'print(s.total)   # 35'], hl: (f, i) => i === 0 ? [6] : f.done ? [9] : [7, 8] },
    dec: { n: 'Declarative', t: 'SQL', lines: ['CREATE TABLE nums(n INT);', 'INSERT INTO nums VALUES (1),(2),(3),(4),(5),(6);', 'SELECT SUM(n * n) FROM nums WHERE n % 2 = 1;', '-- 35'], hl: (f, i) => i === 0 ? [2] : [3] },
  };
  function parSVG(st) {
    const F = parFrames(st.pm)[st.pf], W = 700;
    let s = `<text class="lkw-rl" x="20" y="34">nums</text>`;
    NUMS.forEach((n, i) => s += `<g class="lkw-chip ${F.hl === n ? 'hl' : ''}"><rect x="${150 + i * 66}" y="12" width="56" height="42" rx="9"/><text x="${178 + i * 66}" y="34">${n}</text></g>`);
    F.rows.forEach((r, k) => {
      const y = 82 + k * 62; s += `<text class="lkw-rl" x="20" y="${y + 22}">${r[0]}</text>`;
      r[1].forEach((v, i) => s += `<g class="lkw-chip ${F.done && k === F.rows.length - 1 ? 'hl' : ''}"><rect x="${150 + i * 66}" y="${y}" width="56" height="42" rx="9"/><text x="${178 + i * 66}" y="${y + 22}">${v}</text></g>`);
    });
    s += `<text class="lkw-cap" x="20" y="${Math.max(250, 100 + F.rows.length * 62 + 40)}">${esc(F.cap)}</text>`;
    return `<svg class="scene" viewBox="0 0 ${W} 330" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  }

  // ---------- 5. layers (isometric) ----------
  const LAY = ['CPU', 'Machine code', 'VM / interpreter / JIT', 'Bytecode', 'Compiler front end', 'Your source code'];
  const PATHS = {
    c: { n: 'C / Go / Rust', on: [5, 4, 1, 0], tag: { 5: 'main.c', 4: 'gcc, clang, rustc, go', 1: 'native executable', 0: 'x86-64 / ARM' }, say: 'A compiler translates everything <b>ahead of time</b>. At run time there is no language left, only machine code.' },
    py: { n: 'Python (CPython)', on: [5, 4, 3, 2, 0], tag: { 5: 'script.py', 4: 'compile()', 3: 'code objects / .pyc', 2: 'CPython eval loop', 0: 'runs the VM' }, say: 'CPython compiles to <b>bytecode</b>, then a loop written in C walks the bytecode. The CPU only ever sees the machine code of the interpreter itself.' },
    java: { n: 'Java (JVM)', on: [5, 4, 3, 2, 1, 0], tag: { 5: 'Main.java', 4: 'javac', 3: 'Main.class', 2: 'HotSpot: interpret, then JIT', 1: 'JIT output (hot code)', 0: 'x86-64 / ARM' }, say: 'javac produces <b>portable bytecode</b>. The JVM starts by interpreting it, and compiles the hot parts to machine code while the program runs.' },
    js: { n: 'JavaScript (V8)', on: [5, 4, 3, 2, 1, 0], tag: { 5: 'app.js', 4: 'V8 parser', 3: 'Ignition bytecode', 2: 'interpreter + JIT tiers', 1: 'JIT output (hot code)', 0: 'x86-64 / ARM' }, say: 'V8 does all of it <b>at run time</b>: parse, bytecode, interpret, then optimise hot functions into machine code.' },
  };
  function layerSVG(st) {
    const P = PATHS[st.path]; Iso.reset(36);
    let s = '';
    for (let z = 0; z < 6; z++) {
      const on = P.on.includes(z), zz = z * 1.25, sel = st.layer === z;
      s += Iso.box(0, 0, zz, 7, 1.5, 0.75, { cls: (on ? 'on' : 'ghost') + ' click' + (sel ? ' sel' : ''), id: z, extra: Iso.textL(3.5, 1.5, zz + 0.375, LAY[z], on ? '' : 'dark', 12) });
      if (P.tag[z]) s += Iso.pill(8, -3.2, zz + 0.4, P.tag[z], on ? 'soft' : '');
    }
    return Iso.svg(s, 24, 640, 420);
  }
  const LAYTXT = [
    ['CPU', 'Executes machine instructions: add, load, store, jump. It knows nothing about any language.'],
    ['Machine code', 'The CPU\'s own instructions as bytes. Ahead-of-time compilers write this to a file; JITs write it into memory while running.'],
    ['VM / interpreter / JIT', 'A program (itself machine code) that executes bytecode, or the source tree, on behalf of the language.'],
    ['Bytecode', 'A compact instruction set for an imaginary machine. Same bytes run anywhere the VM exists.'],
    ['Compiler front end', 'Reads text, checks the grammar, builds a tree. See the Compilers course for how.'],
    ['Your source code', 'Text. Meaningless until something agrees on what it means.'],
  ];

  // ---------- 6. counter machine / brainf*ck ----------
  const BFP = { add: ['[->+<]', 'add: move cell 0 into cell 1', 5], mul: ['[>[->+>+<<]>>[-<<+>>]<<<-]', 'multiply: cell 0 × cell 1 into cell 2 (cell 3 is scratch)', 6] };
  const bf0 = (p, a, b) => ({ p, a, b, tape: [a, b, 0, 0, 0, 0], ptr: 0, ip: 0, steps: 0, done: false });
  function bfStep(m) {
    if (m.done || m.ip >= m.p.length) { m.done = true; return false; }
    const c = m.p[m.ip]; m.steps++;
    if (c === '+') m.tape[m.ptr] = (m.tape[m.ptr] + 1) & 255;
    else if (c === '-') m.tape[m.ptr] = (m.tape[m.ptr] - 1) & 255;
    else if (c === '>') m.ptr = Math.min(5, m.ptr + 1);
    else if (c === '<') m.ptr = Math.max(0, m.ptr - 1);
    else if (c === '[' && !m.tape[m.ptr]) { let d = 1; while (d && ++m.ip < m.p.length) d += m.p[m.ip] === '[' ? 1 : m.p[m.ip] === ']' ? -1 : 0; }
    else if (c === ']' && m.tape[m.ptr]) { let d = 1; while (d && --m.ip >= 0) d += m.p[m.ip] === ']' ? 1 : m.p[m.ip] === '[' ? -1 : 0; }
    m.ip++; if (m.ip >= m.p.length) m.done = true; if (m.steps > 20000) m.done = true;
    return true;
  }
  const bfHTML = m => `<div class="lkw-bf"><div class="lkw-lbl">program (6 symbols: + - &lt; &gt; [ ])</div><div class="lkw-prog">${[...m.p].map((c, i) => `<span class="${i === m.ip && !m.done ? 'on' : ''}">${esc(c)}</span>`).join('')}</div>
    <div class="lkw-lbl">tape · pointer under the amber cell · ${m.steps} steps${m.done ? ' · halted' : ''}</div><div class="lkw-tape">${m.tape.map((v, i) => `<div class="lkw-cell ${i === m.ptr ? 'on' : ''}">${v}<small>cell ${i}</small></div>`).join('')}</div></div>`;

  Course.register({
    id: 'whatis',
    state: () => ({ syn: 0, synLang: 'Python', lang: 0, hl: { br: 1, ty: 1 }, tiny: TINY0, pm: 'imp', pf: 0, path: 'py', layer: 5, bfk: 'add', bf: bf0(BFP.add[0], 3, 4), bfa: 3, bfb: 4 }),
    steps: [
      // 1 ─────────────────
      {
        title: 'Syntax and semantics', tag: 'Concept',
        body: `<p>A programming language is two things. <b>Syntax</b> is what you may write: the grammar. <b>Semantics</b> is what a written program <b>means</b>: what the machine must do.</p><p>Click the programs. A sentence can fail at either level, and the same text can mean different things in different languages.</p>`,
        note: ['Why two layers', 'Every error message belongs to one of them. A <b>SyntaxError</b> comes before anything runs. NameError, TypeError and ZeroDivisionError are semantic problems found when the meaning is carried out. These messages are real CPython 3.12 output.'],
        scene(api) {
          const st = api.st, draw = () => { html(api, synHTML(st)); };
          onId(api, id => { if (id[0] === 's') st.syn = +id.slice(1); else st.synLang = id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'python3 -c ...', lines: [`${K('import')} ast`, `${C('# syntax only: builds a tree or raises SyntaxError')}`, `ast.parse(${S("'" + SYN[st.syn].c.replace(/'/g, '') + "'")})`, `${C('# semantics: actually carry out the meaning')}`, `exec(${S("'" + SYN[st.syn].c.replace(/'/g, '') + "'")})`], hl: SYN[st.syn].syn ? [4] : [2] }),
        panel: st => { const s = SYN[st.syn]; return { title: 'Verdict', rows: [{ k: 'Grammar (syntax)', v: s.syn ? 'valid' : 'invalid', hl: !s.syn }, { k: 'Meaning (semantics)', v: s.multi ? 'depends on language' : s.syn ? (s.err ? 'no valid meaning' : 'defined') : 'never reached', hl: !!s.err }] }; },
      },
      // 2 ─────────────────
      {
        title: 'One task, six languages', tag: 'Play',
        body: `<p>Print the sum of 1 to 10. Same idea, six surfaces. Click a row. Toggle what to highlight: <b>blocks</b> (how groups of statements are marked) and <b>types</b> (what must be declared).</p>`,
        note: ['Run here', 'Python 3.12, Node 22, Java 26, Go and C (gcc) all printed 55 on the author\'s machine. The Rust snippet was checked by hand (rustc is not installed here).'],
        scene(api) {
          const st = api.st; let root;
          const draw = () => { root = html(api, langHTML(st)); root.classList.toggle('hbr', !!st.hl.br); root.classList.toggle('hty', !!st.hl.ty); };
          onId(api, id => { st.lang = +id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn ${st.hl.br ? 'pri' : ''}" data-h="br">Highlight blocks</button><button class="sbtn ${st.hl.ty ? 'pri' : ''}" data-h="ty">Highlight types</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; st.hl[b.dataset.h] = !st.hl[b.dataset.h]; b.classList.toggle('pri', st.hl[b.dataset.h]); draw(); });
          draw();
        },
        code: st => ({ title: 'How ' + LANGS[st.lang].n + ' runs it', lines: LANGS[st.lang].run.map(l => l[0] === '#' ? C(esc(l)) : esc(l)) }),
        panel: st => { const L = LANGS[st.lang]; return { title: L.n, rows: [{ k: 'Blocks', v: L.blocks }, { k: 'Types', v: L.types.replace(/<[^>]+>/g, '') }, { k: 'Memory', v: L.mem.replace(/<[^>]+>/g, '') }, { k: 'Runs as', v: L.exec }] }; },
      },
      // 3 ─────────────────
      {
        title: 'Write your own language', tag: 'Play',
        body: `<p>Here is <b>Tiny</b>, a language with exactly three statements: <code>let</code>, <code>print</code> and <code>if cond : statement</code>. It really runs in this page. Edit the program and the result updates.</p><p>Try a typo in a variable name, or <code>print 1 +</code>.</p>`,
        note: ['That is all it takes', 'Tiny reads a line, splits it into words and symbols, builds a little tree, and evaluates it. Real languages do the same with more rules. The next lessons take that machinery apart.'],
        scene(api) {
          const st = api.st;
          const root = html(api, `<div class="lkw-ide"><textarea spellcheck="false" id="lkw-ta"></textarea><div class="lkw-out"><div class="lkw-lbl">output</div><div class="lkw-term" id="lkw-out"></div><div class="lkw-lbl">variables</div><div class="lkw-vars" id="lkw-vars"></div></div></div>`);
          const ta = root.querySelector('#lkw-ta'); ta.value = st.tiny;
          const run = () => { st.tiny = ta.value; const r = tinyRun(ta.value); st.tinyR = r;
            root.querySelector('#lkw-out').innerHTML = esc(r.out.join('\n')) + (r.err ? `${r.out.length ? '\n' : ''}<span class="e">line ${r.err.ln}: ${esc(r.err.msg)}</span>` : '');
            root.querySelector('#lkw-vars').innerHTML = Object.keys(r.env).length ? Object.entries(r.env).map(([k, v]) => `<span class="lkw-chip">${esc(k)} <i>=</i> ${esc(typeof v === 'string' ? '"' + v + '"' : v)}</span>`).join('') : '<i>none yet</i>'; api.refresh(); };
          ta.addEventListener('input', run); run();
        },
        code: () => ({ title: 'Tiny: the three jobs of any interpreter', lines: [`${C('// 1. split the line into tokens')}`, `${K('const')} tokens = tokenize(line);   ${C('// ["let","x","=","2","+","3"]')}`, `${C('// 2. build structure from the tokens')}`, `${K('const')} tree = parse(tokens);      ${C('// let x = (2 + 3)')}`, `${C('// 3. carry out the meaning')}`, `env[name] = evaluate(tree, env);   ${C('// x → 5')}`] }),
        panel: st => { const r = st.tinyR || tinyRun(st.tiny); return { title: 'Run result', rows: [{ k: 'Lines printed', v: r.out.length }, { k: 'Variables', v: Object.keys(r.env).length }, { k: 'Status', v: r.err ? 'error on line ' + r.err.ln : 'ok', hl: !!r.err }], foot: 'Tiny has numbers, text, + - * / % and comparisons. Comparisons give 1 or 0.' }; },
      },
      // 4 ─────────────────
      {
        title: 'Four ways to say the same thing', tag: 'Concept',
        body: `<p>A <b>paradigm</b> is a style a language encourages. The job: sum the squares of the odd numbers in 1..6. <b>Imperative</b>: change a variable step by step. <b>Functional</b>: pipe values through functions. <b>Object-oriented</b>: an object owns its state. <b>Declarative</b>: say what you want.</p>`,
        note: ['Mix and match', 'Most languages blend several. Python and JavaScript are imperative, object-oriented and functional at once; SQL is mostly declarative. Real runs of the Python, JavaScript and SQLite versions all print 35.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(parSVG(st));
          const o = api.overlay(Object.keys(PAR).map(k => `<button class="sbtn ${st.pm === k ? 'pri' : ''}" data-m="${k}">${PAR[k].n}</button>`).join('') + `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const nF = parFrames(st.pm).length;
            if (b.dataset.m) { st.pm = b.dataset.m; st.pf = 0; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') st.pf = Math.min(nF - 1, st.pf + 1); else if (b.dataset.a === 'b') st.pf = Math.max(0, st.pf - 1); else st.pf = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const P = PAR[st.pm], f = parFrames(st.pm)[st.pf]; return { title: P.n + ' · ' + P.t, lines: P.lines.map(l => esc(l)), hl: P.hl(f, st.pf) || [] }; },
        panel: st => { const f = parFrames(st.pm)[st.pf]; return { title: 'This frame', rows: [{ k: 'Paradigm', v: PAR[st.pm].n }, { k: 'Frame', v: (st.pf + 1) + ' / ' + parFrames(st.pm).length }], foot: esc(f.cap) }; },
      },
      // 5 ─────────────────
      {
        title: 'From source to silicon', tag: 'Concept',
        body: `<p>A CPU runs only <b>machine code</b>. Every language is some route from text to that. Pick a language and see which layers it uses; click a layer for what it does.</p><p>Compilers lessons cover these layers in depth: <a href="../compilers/index.html#/overview">What a Compiler Does</a>.</p>`,
        note: ['Not the whole picture', 'The operating system sits under all of this too (loading the program, memory, files). And even an interpreter is a program that was compiled once. The stack always bottoms out in machine code.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(layerSVG(st));
          onId(api, id => { st.layer = +id; draw(); api.refresh(); });
          const o = api.overlay(Object.keys(PATHS).map(k => `<button class="sbtn ${st.path === k ? 'pri' : ''}" data-p="${k}">${PATHS[k].n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.path = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        panel: st => { const P = PATHS[st.path], L = LAYTXT[st.layer]; return { title: P.n, rows: LAY.map((l, i) => ({ k: l, v: P.on.includes(i) ? 'used' : '-', hl: i === st.layer })).reverse(), foot: `<b>${L[0]}.</b> ${L[1]}<br><br>${P.say}` }; },
      },
      // 6 ─────────────────
      {
        title: 'Why all languages can compute the same things', tag: 'Deep dive',
        body: `<p>A language is <b>Turing-complete</b> if it can simulate any Turing machine (given unlimited memory). Surprisingly little is needed: unbounded memory cells, increment, decrement, and a loop that repeats while a cell is not zero.</p><p>This tape language has just six symbols, and it adds. Change the inputs and step through.</p>`,
        note: ['Church-Turing thesis', 'Anything one Turing-complete language can compute, any other can. They differ in speed, safety and how pleasant they are, not in what is computable. This six-command design is a subset of Brainf*ck (Urban Müller, 1993), which also has two I/O commands. Its cells are 8-bit here, so - on 0 wraps to 255.'],
        scene(api) {
          const st = api.st; let timer = null;
          const root = html(api, '<div id="lkw-bfz"></div>'), z = root.querySelector('#lkw-bfz');
          const draw = () => { z.innerHTML = bfHTML(st.bf); };
          const stop = () => { clearInterval(timer); timer = null; const b = api.stage.ownerDocument.querySelector('#overlay [data-a="run"]'); if (b) b.textContent = '▶ Run'; };
          const o = api.overlay(`<span class="slider">cell 0 <input type="range" min="0" max="9" value="${st.bfa}" data-x="a"><b>${st.bfa}</b></span><span class="slider">cell 1 <input type="range" min="0" max="9" value="${st.bfb}" data-x="b"><b>${st.bfb}</b></span><button class="sbtn ${st.bfk === 'add' ? 'pri' : ''}" data-k="add">add</button><button class="sbtn ${st.bfk === 'mul' ? 'pri' : ''}" data-k="mul">multiply</button><button class="sbtn" data-a="step">Step</button><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          const reset = () => { stop(); st.bf = bf0(BFP[st.bfk][0], st.bfa, st.bfb); draw(); api.refresh(); };
          o.addEventListener('input', e => { const x = e.target.dataset.x; if (!x) return; st['bf' + x] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; reset(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { st.bfk = b.dataset.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); reset(); }
            else if (b.dataset.a === 'step') { stop(); bfStep(st.bf); draw(); api.refresh(); }
            else if (b.dataset.a === 'reset') reset();
            else if (timer) stop(); else { if (st.bf.done) reset(); b.textContent = '⏸ Pause'; timer = setInterval(() => { for (let i = 0; i < (st.bfk === 'mul' ? 3 : 1); i++) bfStep(st.bf); draw(); api.refresh(); if (st.bf.done) stop(); }, 140); } });
          api.onLeave(stop); draw();
        },
        code: st => st.bfk === 'add'
          ? { title: 'The same program in Python', lines: [`${C('# [->+<]  with cell0 = a, cell1 = b')}`, `${K('while')} cell0 != ${N(0)}:      ${C('# [')}`, `    cell0 -= ${N(1)}          ${C('# -')}`, `    cell1 += ${N(1)}          ${C('# > + <')}`, `${C('# ]   (cell1 is now a + b)')}`], hl: [] }
          : { title: 'Multiply in Python', lines: [`${K('while')} c0 != ${N(0)}:             ${C('# outer [ ... -]')}`, `    ${K('while')} c1 != ${N(0)}:         ${C('# [->+>+<<]')}`, `        c1 -= ${N(1)}; c2 += ${N(1)}; c3 += ${N(1)}`, `    ${K('while')} c3 != ${N(0)}:         ${C('# >>[-<<+>>]')}`, `        c3 -= ${N(1)}; c1 += ${N(1)}   ${C('# put b back')}`, `    c0 -= ${N(1)}`, `${C('# c2 = a * b')}`], hl: [] },
        panel: st => { const m = st.bf; return { title: 'Machine state', rows: [{ k: 'Program', v: m.p.length + ' symbols' }, { k: 'Pointer', v: m.ptr }, { k: 'Steps run', v: m.steps }, { k: m.done ? 'Result' : 'Expected result', sub: st.bfk === 'add' ? 'cell 1' : 'cell 2', v: st.bfk === 'add' ? st.bfa + st.bfb : st.bfa * st.bfb, hl: m.done }], foot: BFP[st.bfk][1] }; },
      },
      // 7 ─────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A language is syntax plus semantics, reaches the CPU by compiling, interpreting or both, and even a six-symbol language can compute anything. Optional quiz:</p>`,
        quiz: [
          { q: 'Which error is a syntax error?', o: ['print(a) when a was never defined', 'print(1 / 0)', 'print(1 +)', '"1" + 2'], a: 2, why: 'The text is not a valid sentence of the grammar, so it is rejected before anything runs. The others are well-formed but have no valid meaning.' },
          { q: 'Why does Python print 3.5 for 7 / 2 while C prints 3?', o: ['Their syntax differs', 'Their semantics for / differ', 'Python is slower', 'C rounds on output'], a: 1, why: 'Identical text, different meaning: that is what semantics means. C divides two ints with integer division.' },
          { q: 'What does it mean that a language is Turing-complete?', o: ['It is fast', 'It has static types', 'It can compute anything any other such language can, given enough memory', 'It compiles to machine code'], a: 2, why: 'Increment, decrement and a loop already suffice, which is why very different languages compute the same set of functions.' },
        ],
        scene(api) { api.svg(layerSVG({ path: 'java', layer: 5 })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Syntax', sub: 'grammar', v: 'what is allowed' }, { k: 'Semantics', sub: 'meaning', v: 'what it does' }, { k: 'Paradigm', sub: 'style', v: 'how you think' }, { k: 'Layers', sub: 'source → CPU', v: 'compile / interpret' }, { k: 'Turing complete', sub: '+ - loop', v: 'universal' }] }),
      },
    ],
  });
})();
