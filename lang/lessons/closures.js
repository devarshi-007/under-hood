// Lesson · closures
(() => {
  // ---- shared mini-kit (namespaced LKB so it cannot clash with other lesson files) ----
  const LKB = window.LKB = window.LKB || (() => {
    const css = document.createElement('style');
    css.textContent = `
.lkb-page{position:absolute;inset:0;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.45}
.lkb-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;min-width:0}
.lkb-card.act{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}
.lkb-card.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--panel))}
.lkb-card.ok{border-color:var(--accent);background:var(--accent-soft)}
.lkb-card.warn{border-color:var(--on);background:var(--on-soft)}
.lkb-h{font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin:0 0 6px}
.lkb-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.lkb-col{display:flex;flex-direction:column;gap:8px}
.lkb-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.lkb-chip{border:1.5px solid var(--line);background:var(--panel);border-radius:999px;padding:4px 11px;font:700 12.5px var(--mono);cursor:pointer;color:var(--ink);white-space:nowrap}
.lkb-chip:hover{border-color:var(--accent)} .lkb-chip.on{background:var(--accent);border-color:var(--accent);color:#fff}
.lkb-chip.sq{border-radius:8px}
.lkb-m{font-family:var(--mono)} .lkb-s{color:var(--ink2);font-size:12px} .lkb-b{font-weight:800}
.lkb-big{font:800 22px var(--mono)}
.lkb-pre{font:12.5px/1.6 var(--mono);white-space:pre-wrap;margin:0;overflow-wrap:anywhere}
.lkb-bar{height:10px;border-radius:6px;background:var(--line);overflow:hidden}.lkb-bar i{display:block;height:100%;background:var(--accent);transition:width .25s}
.lkb-tag{display:inline-block;border-radius:6px;padding:1px 7px;font:700 11.5px var(--mono);background:var(--panel2);border:1px solid var(--line);white-space:nowrap}
table.lkb-t{border-collapse:collapse;width:100%;font:12.5px var(--mono)} .lkb-t td,.lkb-t th{border-bottom:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top} .lkb-t th{font:700 10.5px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink2)}
.lkb-ok{color:var(--accent)} .lkb-bd{color:var(--bad)} .lkb-or{color:#c47d00}
:root[data-theme=dark] .lkb-or{color:var(--on)}
.lkb-in{font:700 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:8px;padding:6px 10px;outline:none;min-width:0}
.lkb-in:focus{border-color:var(--accent)}
textarea.lkb-in{width:100%;resize:vertical;font-weight:500;line-height:1.5}
.lkb-c1{background:#4f86e8;color:#fff}.lkb-c2{background:#d1497a;color:#fff}.lkb-c3{background:#16a394;color:#fff}.lkb-c4{background:#9b6ad6;color:#fff}.lkb-c5{background:#e08a00;color:#fff}.lkb-c6{background:#7a7f8c;color:#fff}
.lkb-pop{animation:lkbpop .35s cubic-bezier(.2,1.5,.4,1)} @keyframes lkbpop{from{transform:scale(.85);opacity:.4}}
.lkb-shake{animation:shake .3s}
.lkb-page svg text{font-family:var(--mono)}
.lkb-page svg .t{fill:var(--ink);font:600 12px var(--sans)} .lkb-page svg .ts{fill:var(--ink2);font:600 11px var(--mono)} .lkb-page svg .tm{fill:var(--ink);font:700 12px var(--mono)}
`;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
    const KW = 'function|return|const|let|var|if|else|elif|for|while|in|is|not|and|or|None|True|False|new|this|self|def|class|extends|implements|interface|import|from|lambda|try|except|catch|throw|raise|public|private|static|void|final|fn|impl|trait|struct|enum|match|mut|pub|use|func|defer|package|typeof|null|undefined|true|false|yield|await|async|with|as|pass|break|continue|switch|case|int|double|String|let|super|instanceof|where|data|mod';
    const mk = cm => new RegExp(`(${cm === '#' ? '#.*' : cm === '--' ? '--.*' : '\\/\\/.*'})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`[^\`]*\`)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${KW})\\b`, 'g');
    const RE = { '//': mk('//'), '#': mk('#'), '--': mk('--') };
    const hi = (line, cm = '//') => { const re = RE[cm]; re.lastIndex = 0; let out = '', last = 0, m; while ((m = re.exec(line))) { out += esc(line.slice(last, m.index)); const t = esc(m[0]); out += m[1] ? C(t) : m[2] ? S(t) : m[3] ? N(t) : K(t); last = re.lastIndex; } return out + esc(line.slice(last)); };
    const code = (title, lines, hl, cm) => ({ title, lines: lines.map(l => hi(l, cm)), hl: hl || [] });
    const page = (api, html) => { api.stage.innerHTML = `<div class="lkb-page">${html}</div>`; api.stage.dataset.drawn = 1; return api.stage.firstChild; };
    const on = (api, fn) => api.stage.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && api.stage.contains(b)) fn(b.dataset.a, b, e); });
    const chips = (items, cur, attr = 'a', cls = '') => items.map(([k, t]) => `<button class="lkb-chip ${cls} ${k === cur ? 'on' : ''}" data-a="${attr}:${k}">${t}</button>`).join('');
    const timers = api => { const ids = []; api.onLeave(() => ids.forEach(clearInterval)); return { every(ms, f) { const i = setInterval(f, ms); ids.push(i); return i; }, clear() { ids.forEach(clearInterval); ids.length = 0; } }; };
    return { esc, K, N, C, S, hi, code, page, on, chips, timers };
  })();
  const { esc, K, N, C, S, hi, code: codeP, page, on, chips, timers } = LKB;
  // ---------- step 1: first-class functions ----------
  const FNS = { double: ['x => x * 2', x => x * 2], square: ['x => x * x', x => x * x], negate: ['x => -x', x => -x], inc: ['x => x + 1', x => x + 1] };

  // ---------- step 2: counter factory ----------
  const FCOL = ['#4f86e8', '#d1497a', '#16a394', '#9b6ad6', '#e08a00'];
  const mkEv = () => ({ frames: [], a: null, b: null, log: [], n: 0, real: {}, stack: false });
  const factory = Function('return function makeCounter() { let count = 0; return function () { count += 1; return count; }; }')();

  // ---------- step 3: loops ----------
  const LOOPS = {
    js: {
      var: { label: 'var i', code: ['const fns = [];', 'for (var i = 0; i < 3; i++) {', '  fns.push(() => i);', '}'], make: 'const fns = []; for (var i = 0; i < 3; i++) { fns.push(() => i); } return fns;', shared: true, why: 'var is function-scoped: there is ONE i for the whole loop, and every closure captured that same variable. By the time they run, the loop has finished and i is 3.' },
      let: { label: 'let i', code: ['const fns = [];', 'for (let i = 0; i < 3; i++) {', '  fns.push(() => i);', '}'], make: 'const fns = []; for (let i = 0; i < 3; i++) { fns.push(() => i); } return fns;', shared: false, why: 'let is block-scoped, and a for loop gives each iteration its own fresh i, so each closure captured a different variable.' },
      iife: { label: 'copy via function', code: ['const fns = [];', 'for (var i = 0; i < 3; i++) {', '  fns.push(((k) => () => k)(i));', '}'], make: 'const fns = []; for (var i = 0; i < 3; i++) { fns.push(((k) => () => k)(i)); } return fns;', shared: false, why: 'The old fix: call a function each iteration so its parameter k is a new variable holding a copy of i.' },
    },
    py: {
      late: { label: 'late binding', code: ['fs = [lambda: i for i in range(3)]', 'print([f() for f in fs])'], out: '[2, 2, 2]', shared: true, why: 'Python closures capture the variable, not its value ("late binding"). All three lambdas share the one i, which ends at 2.' },
      dflt: { label: 'default argument', code: ['fs = [lambda i=i: i for i in range(3)]', 'print([f() for f in fs])'], out: '[0, 1, 2]', shared: false, why: 'Default arguments are evaluated when the lambda is created, so each one stores its own copy of i.' },
      part: { label: 'functools.partial', code: ['from functools import partial', 'fs = [partial(lambda i: i, i) for i in range(3)]', 'print([f() for f in fs])'], out: '[0, 1, 2]', shared: false, why: 'partial freezes the argument value at creation time.' },
    },
  };

  // ---------- step 4: escape analysis ----------
  const ESC = {
    ret: { label: 'closure is returned', code: ['func makeCounter() func() int {', '  count := 0', '  return func() int {', '    count++', '    return count', '  }', '}'], real: ['./main.go:6:2: moved to heap: count', './main.go:7:9: func literal escapes to heap'], where: 'heap', why: 'The closure outlives makeCounter\'s stack frame, so the compiler must move count to the heap. Each call to makeCounter allocates a fresh one.' },
    local: { label: 'closure used only locally', code: ['func sumLocal(xs []int) int {', '  total := 0', '  add := func(n int) { total += n }', '  for _, x := range xs { add(x) }', '  return total', '}'], real: ['./main.go:15:9: func literal does not escape', '(no "moved to heap: total" line)'], where: 'stack', why: 'The closure never leaves the function, so total can stay on the stack (or in a register), and the call can even be inlined.' },
  };

  // ---------- step 5: pipelines ----------
  const curry = f => a => b => f(a, b);
  const mul = curry((a, b) => a * b), add = curry((a, b) => a + b), gt = curry((a, b) => b > a), mod0 = curry((a, b) => b % a === 0);
  const STG = {
    map: { label: 'map', mk: k => ({ t: 'map', f: mul(k), txt: `map(mul(${k}))`, src: `mul(${k})` }), ks: [2, 3] },
    plus: { label: 'map +k', mk: k => ({ t: 'map', f: add(k), txt: `map(add(${k}))`, src: `add(${k})` }), ks: [1, 10] },
    sq: { label: 'map square', mk: () => ({ t: 'map', f: x => x * x, txt: 'map(x => x * x)', src: 'x => x * x' }), ks: [0] },
    even: { label: 'filter divisible by k', mk: k => ({ t: 'filter', f: mod0(k), txt: `filter(divBy(${k}))`, src: `divBy(${k})` }), ks: [2, 3] },
    big: { label: 'filter > k', mk: k => ({ t: 'filter', f: gt(k), txt: `filter(gt(${k}))`, src: `gt(${k})` }), ks: [5, 20] },
    sum: { label: 'reduce sum', mk: () => ({ t: 'reduce', f: (a, b) => a + b, init: 0, txt: 'reduce(+, 0)', src: '(a, b) => a + b' }), ks: [0] },
    max: { label: 'reduce max', mk: () => ({ t: 'reduce', f: Math.max, init: -Infinity, txt: 'reduce(max)', src: 'Math.max' }), ks: [0] },
  };
  const applyStage = (s, xs) => s.t === 'map' ? xs.map(s.f) : s.t === 'filter' ? xs.filter(s.f) : [xs.reduce(s.f, s.init)];

  // ---------- step 6: lua upvalues ----------
  const LSTEPS = [
    { t: 'local inc, get = make()', d: 'make() is called. Its frame goes on the stack and local n = 0 takes slot 0.' },
    { t: 'local function inc() n = n + 1 end', d: 'A closure is created that mentions n. n lives on the stack right now, so Lua creates an OPEN upvalue: a small object that points at stack slot 0.' },
    { t: 'local function get() return n end', d: 'A second closure also mentions n. Lua looks for an existing open upvalue for that slot, finds it, and shares it. Both closures see one variable.' },
    { t: 'n = 5   -- still inside make', d: 'make() assigns n. It writes to the stack slot, and because the upvalue is open (it points at the slot) both closures see 5.' },
    { t: 'return inc, get   -- scope ends', d: 'The frame is about to vanish, so Lua CLOSES the upvalue: it copies the value 5 out of the slot into the upvalue object itself. It now owns its value.' },
    { t: 'inc()', d: 'inc reads and writes through its upvalue. The stack slot is gone; the closed upvalue holds the value: 6.' },
    { t: 'inc()', d: 'Again: 7.' },
    { t: 'print(get())', d: 'get shares the same upvalue, so it sees 7. Real Lua 5.4 prints 7.' },
  ];
  const luaSnap = k => ({ slot: k <= 3 ? (k === 3 ? 5 : 0) : null, uv: k < 1 ? null : { open: k < 4, v: k < 4 ? null : k === 4 ? 5 : k === 5 ? 6 : 7 }, inc: k >= 1, get: k >= 2, frame: k < 4 });

  // ---------- step 7: lambda calculus ----------
  const lcTok = s => s.replace(/λ|\\/g, ' λ ').replace(/[().]/g, m => ' ' + m + ' ').trim().split(/\s+/).filter(Boolean);
  function lcParse(src) {
    const t = lcTok(src); let i = 0;
    const atom = () => { const x = t[i]; if (x === '(') { i++; const e = expr(); if (t[i++] !== ')') throw new Error('missing )'); return e; } if (!x || x === ')' || x === '.' || x === 'λ') throw new Error('unexpected ' + (x || 'end')); i++; return { v: x }; };
    const expr = () => {
      if (t[i] === 'λ') { i++; const ps = []; while (t[i] && t[i] !== '.') { if (!/^[a-z_]\w*$/.test(t[i])) throw new Error('bad parameter ' + t[i]); ps.push(t[i++]); } if (t[i++] !== '.') throw new Error('missing . after parameters'); if (!ps.length) throw new Error('λ needs a parameter'); let b = expr(); for (let k = ps.length - 1; k >= 0; k--) b = { p: ps[k], b }; return b; }
      let e = atom(); while (i < t.length && t[i] !== ')') { if (t[i] === 'λ') { e = { f: e, a: expr() }; break; } e = { f: e, a: atom() }; } return e;
    };
    const r = expr(); if (i < t.length) throw new Error('unexpected ' + t[i]); return r;
  }
  const num = n => 'λf.λx.' + 'f ('.repeat(n) + 'x' + ')'.repeat(n);
  const LCMAC = { I: 'λx.x', TRUE: 'λt.λf.t', FALSE: 'λt.λf.f', NOT: 'λp.p FALSE TRUE', AND: 'λp.λq.p q p', OR: 'λp.λq.p p q', IF: 'λp.λa.λb.p a b', SUCC: 'λn.λf.λx.f (n f x)', PLUS: 'λm.λn.λf.λx.m f (n f x)', MUL: 'λm.λn.λf.m (n f)', ISZERO: 'λn.n (λz.FALSE) TRUE' };
  for (let n = 0; n <= 6; n++) LCMAC['N' + n] = num(n);
  const lcFree = (t, s = new Set()) => { if (t.v !== undefined) s.add(t.v); else if (t.p !== undefined) { const r = lcFree(t.b); r.delete(t.p); r.forEach(x => s.add(x)); } else { lcFree(t.f, s); lcFree(t.a, s); } return s; };
  let lcFresh = 0;
  const lcSubst = (t, x, v) => {
    if (t.v !== undefined) return t.v === x ? v : t;
    if (t.f !== undefined) return { f: lcSubst(t.f, x, v), a: lcSubst(t.a, x, v) };
    if (t.p === x) return t;
    if (lcFree(v).has(t.p)) { const np = t.p.replace(/\d+$/, '') + (++lcFresh); return { p: np, b: lcSubst(lcSubst(t.b, t.p, { v: np }), x, v) }; }
    return { p: t.p, b: lcSubst(t.b, x, v) };
  };
  const lcStep = t => {
    if (t.f !== undefined) {
      if (t.f.p !== undefined) return lcSubst(t.f.b, t.f.p, t.a);
      const f2 = lcStep(t.f); if (f2) return { f: f2, a: t.a };
      const a2 = lcStep(t.a); return a2 ? { f: t.f, a: a2 } : null;
    }
    if (t.p !== undefined) { const b2 = lcStep(t.b); return b2 ? { p: t.p, b: b2 } : null; }
    return null;
  };
  const lcShow = (t, top = true) => t.v !== undefined ? t.v : t.p !== undefined ? (top ? '' : '(') + 'λ' + t.p + '.' + lcShow(t.b, true) + (top ? '' : ')') : (t.f.p !== undefined ? '(' + lcShow(t.f, true) + ')' : lcShow(t.f, true)) + ' ' + (t.a.v !== undefined ? t.a.v : '(' + lcShow(t.a, true) + ')');
  const lcExpand = (src) => { let s = src; for (let k = 0; k < 6; k++) { const n = s.replace(/\b(N\d|[A-Z]+)\b/g, m => LCMAC[m] ? '(' + LCMAC[m] + ')' : m); if (n === s) break; s = n; } return s; };
  const lcDecode = t => {
    if (t.p === undefined) return null;
    if (t.b.p !== undefined && t.b.b.v !== undefined) { if (t.b.b.v === t.p) return 'TRUE (λa.λb.a)'; if (t.b.b.v === t.b.p) return 'FALSE or 0 (λa.λb.b)'; }
    if (t.b.p === undefined) return null;
    let n = 0, e = t.b.b; while (e.f !== undefined && e.f.v === t.p) { n++; e = e.a; }
    return e.v === t.b.p ? 'the Church numeral ' + n : null;
  };
  const LCPRE = [['I I', 'identity applied to itself'], ['TRUE a b', 'TRUE picks its first argument'], ['FALSE a b', 'FALSE picks its second'], ['AND TRUE FALSE', 'booleans from functions'], ['IF TRUE N1 N2', 'if-then-else is just application'], ['SUCC N2', 'the successor of 2'], ['PLUS N2 N3', '2 + 3'], ['MUL N2 N3', '2 × 3'], ['ISZERO N0', 'is it zero?']];

  Course.register({
    id: 'closures',
    state: () => ({
      tab: 'store', fn: 'double', x: 5, name: 'double',
      ev: mkEv(),
      ll: 'js', lv: { js: 'var', py: 'late' }, lout: null, lasync: [],
      esc: 'ret',
      stg: [], kk: { map: 2, plus: 1, even: 2, big: 5 }, comp: false,
      lua: 0,
      lc: 'PLUS N2 N3', lcs: null,
    }),
    steps: [
      // 1 ──────────────────────────────
      {
        title: 'Functions are values', tag: 'Concept',
        body: `<p>In a language with <b>first-class functions</b> a function is just a value: you can <b>store</b> it in a variable or list, <b>pass</b> it to another function, and <b>return</b> it from one. That is the foundation for callbacks, <code>map</code>, and closures.</p>
               <p>Pick a function, then try the three things you can do with it. Results are computed live by JavaScript.</p>`,
        note: ['Not in every language', 'C has function <i>pointers</i> but no closures; Java got lambdas in Java 8 (2014) and they capture only effectively final variables. Python, JavaScript, Lua, Go, Rust, Swift all have real closures.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row"><span class="lkb-s">function value:</span>${chips(Object.entries(FNS).map(([k, v]) => [k, k]), st.fn, 'fn', 'sq')}<label class="slider">x = <input type="range" id="x" min="1" max="9" value="${st.x}"><b id="xv">${st.x}</b></label></div>
            <div class="lkb-row">${chips([['store', '1. store it'], ['pass', '2. pass it'], ['ret', '3. return it']], st.tab, 'tab')}</div><div class="lkb-card" id="demo" style="flex:1"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="fn:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'fn:' + st.fn));
            el.querySelectorAll('[data-a^="tab:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tab:' + st.tab));
            el.querySelector('#xv').textContent = st.x;
            const [src, f] = FNS[st.fn], d = el.querySelector('#demo'), x = st.x;
            let code, out;
            if (st.tab === 'store') { code = `const ops = { ${Object.entries(FNS).map(([k, v]) => k + ': ' + v[0]).join(', ')} };\nops.${st.fn}(${x})`; out = f(x); }
            else if (st.tab === 'pass') { code = `const ${st.fn} = ${src};\nfunction twice(f, x) { return f(f(x)); }\ntwice(${st.fn}, ${x})`; out = f(f(x)); }
            else { code = `const add = a => b => a + b;   // returns a function\nconst add${x} = add(${x});         // a function that remembers ${x}\nadd${x}(10)                      // uses the remembered ${x}\n// ${st.fn} then add${x}:\nadd${x}(${st.fn}(10))`; out = (a => b => a + b)(x)((f)(10)); }
            d.innerHTML = `<div class="lkb-h">${{ store: 'Stored in a data structure', pass: 'Passed as an argument', ret: 'Returned, and it remembers x (currying and partial application)' }[st.tab]}</div><pre class="lkb-pre">${hi(code)}</pre><div class="lkb-row" style="margin-top:8px"><span class="lkb-s">result (live):</span><span class="lkb-big lkb-ok">${out}</span></div>${st.tab === 'ret' ? `<div class="lkb-s" style="margin-top:6px"><code>add(2)(3)</code> is <b>currying</b>: a two-argument function written as a chain of one-argument functions. <code>add(${x})</code> is a <b>partial application</b>: some arguments fixed, the rest still to come. The returned function carries ${x} with it: a closure.</div>` : ''}`;
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); st[k] = v; draw(); });
          el.querySelector('#x').oninput = e => { st.x = +e.target.value; draw(); };
          draw();
        },
        code: st => codeP('The three things, in JavaScript', ['// store', 'const ops = { double: x => x * 2 }', '// pass', 'function twice(f, x) { return f(f(x)) }', '// return', 'const add = a => b => a + b', 'const add5 = add(5)   // remembers a = 5'], st.tab === 'store' ? [1, 2] : st.tab === 'pass' ? [3, 4] : [5, 6]),
        panel: st => ({ title: 'First-class', rows: [{ k: 'Store', sub: 'in variables, lists, objects', v: 'yes' }, { k: 'Pass', sub: 'as arguments (callbacks)', v: 'yes' }, { k: 'Return', sub: 'from functions', v: 'yes', hl: st.tab === 'ret' }, { k: 'Anonymous', sub: 'lambda / arrow', v: 'yes' }], foot: 'Returning a function that uses a variable from its parent is what creates a closure: next step.' }),
      },
      // 2 ──────────────────────────────
      {
        title: 'A closure is a function plus its environment', tag: 'Play',
        body: `<p>A <b>closure</b> is a function bundled with the <b>environment</b> it was created in. When <code>makeCounter</code> returns, its stack frame is gone but the returned function still points at its variable <code>count</code>, so that variable is kept alive on the heap.</p>
               <p>Create two counters and call them. The results come from real closures; the diagram follows their environments.</p>`,
        note: ['Each call, a new environment', 'Every call to <code>makeCounter()</code> creates a <b>new</b> <code>count</code>, so counters are independent. Re-creating <code>a</code> orphans its old environment, which the garbage collector then reclaims.'],
        scene(api) {
          const st = api.st, T = timers(api), ev = st.ev;
          const el = page(api, `<div class="lkb-card"><pre class="lkb-pre">${hi('function makeCounter() {\n  let count = 0;\n  return function () { count += 1; return count; };\n}')}</pre></div>
            <div class="lkb-row"><button class="sbtn pri" data-a="mk:a">a = makeCounter()</button><button class="sbtn pri" data-a="mk:b">b = makeCounter()</button><button class="sbtn" data-a="call:a">a()</button><button class="sbtn" data-a="call:b">b()</button><button class="sbtn" data-a="rs">Reset</button></div>
            <div class="lkb-g2" style="grid-template-columns:.7fr 1fr 1.3fr;align-items:start"><div class="lkb-card" id="stk"></div><div class="lkb-card" id="glb"></div><div class="lkb-card" id="heap"></div></div><div class="lkb-card" id="log"></div>`);
          const owner = id => ['a', 'b'].filter(k => ev[k] && ev[k].frame.id === id);
          const draw = () => {
            el.querySelector('#stk').innerHTML = `<div class="lkb-h">call stack</div><div class="lkb-card" style="padding:6px;margin-bottom:4px"><span class="lkb-m">main</span></div>${ev.stack ? '<div class="lkb-card act lkb-pop" style="padding:6px"><span class="lkb-m">makeCounter()</span></div>' : ''}`;
            el.querySelector('#glb').innerHTML = `<div class="lkb-h">global variables</div>${['a', 'b'].map(k => `<div class="lkb-row" style="margin:4px 0"><b class="lkb-m">${k}</b><span>→</span>${ev[k] ? `<span class="lkb-tag" style="background:${ev[k].frame.col};color:#fff;border:0">fn #${ev[k].frame.id}</span>` : '<span class="lkb-s">undefined</span>'}</div>`).join('')}`;
            el.querySelector('#heap').innerHTML = `<div class="lkb-h">heap</div>` + (ev.frames.length ? ev.frames.map(f => { const o = owner(f.id), dead = !o.length; return `<div class="lkb-card ${ev.flash === f.id ? 'act lkb-pop' : ''}" style="padding:6px;margin-bottom:6px;border-left:6px solid ${f.col};${dead ? 'opacity:.45;border-style:dashed' : ''}"><div class="lkb-row" style="justify-content:space-between"><span class="lkb-m"><b>fn #${f.id}</b> = code + env</span><span class="lkb-m">env #${f.id}: count = <b class="lkb-big" style="font-size:17px">${f.count}</b></span></div><div class="lkb-s">${dead ? 'unreachable: garbage collected' : 'referenced by ' + o.join(', ')}</div></div>`; }).join('') : '<span class="lkb-s">empty</span>');
            el.querySelector('#log').innerHTML = `<div class="lkb-h">What happened</div><div class="lkb-m" style="font-size:12px;min-height:50px">${ev.log.map(l => `<div>${esc(l)}</div>`).join('') || '<span class="lkb-s">Create a counter first.</span>'}</div>`;
            api.refresh();
          };
          const say = t => { ev.log.unshift(t); ev.log.length = Math.min(ev.log.length, 4); };
          on(api, (a) => {
            const [k, v] = a.split(':');
            if (k === 'rs') { st.ev = mkEv(); Object.assign(ev, st.ev); ev.frames = []; ev.a = null; ev.b = null; ev.log = []; ev.real = {}; }
            else if (k === 'mk') { const f = { id: ++ev.n, count: 0, col: FCOL[(ev.n - 1) % FCOL.length] }; ev.frames.push(f); ev[v] = { frame: f }; ev.real[v] = factory(); ev.stack = true; ev.flash = f.id; say(`${v} = makeCounter(): a new env #${f.id} with count = 0 is created, and the returned function points at it. When makeCounter returns, its stack frame disappears but env #${f.id} survives on the heap.`); T.clear(); T.every(900, () => { ev.stack = false; T.clear(); draw(); }); }
            else if (k === 'call') { if (!ev[v]) say(`${v} is undefined: create it first.`); else { const r = ev.real[v](); ev[v].frame.count++; ev.flash = ev[v].frame.id; say(`${v}() reads and updates count in env #${ev[v].frame.id} and returns ${r}  (real result: ${r}, diagram: ${ev[v].frame.count})`); } }
            draw();
          });
          draw();
        },
        code: () => codeP('The same thing in Python (real run: 1 2 2)', ['def make():', '    n = 0', '    def inc():', '        nonlocal n', '        n += 1', '        return n', '    return inc', 'f = make(); f(), f()                 # 1, 2', 'f.__closure__[0].cell_contents       # 2', "f.__code__.co_freevars               # ('n',)"], [1, 3, 8, 9], '#'),
        panel: st => { const ev = st.ev; return { title: 'Environments alive', rows: [{ k: 'Counters created', v: ev.n }, ...ev.frames.map(f => ({ k: `env #${f.id}`, sub: 'count', v: f.count, hl: ev.flash === f.id })), { k: 'Reachable', v: ev.frames.filter(f => ['a', 'b'].some(k => ev[k] && ev[k].frame.id === f.id)).length }], foot: 'Python even lets you inspect it: the closure cell holds the value, and co_freevars names the captured variables.' }; },
      },
      // 3 ──────────────────────────────
      {
        title: 'Captured variable, not captured value', tag: 'Play',
        body: `<p>Closures capture the <b>variable</b>, not a snapshot of its value. In a loop that matters: with <code>var</code> (or Python's lambda) all closures share <b>one</b> loop variable and see its final value. Fix it by giving each closure its own variable.</p>
               <p>Pick a language and a variant, then run. JavaScript runs for real, including a <b>setTimeout</b> version, which is why callbacks need closures.</p>`,
        note: ['Callbacks need closures', 'A callback runs <i>later</i>, long after the code that created it returned. Only a closure can still know which request or user it belongs to. See <a href="#/concurrency">Concurrency Models</a> for how the event loop schedules them.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const el = page(api, `<div class="lkb-row">${chips([['js', 'JavaScript (live)'], ['py', 'Python (real output)']], st.ll, 'll')}<span id="vs" class="lkb-row"></span></div>
            <div class="lkb-g2"><div class="lkb-card"><div class="lkb-h">code</div><pre class="lkb-pre" id="cd"></pre><div class="lkb-row" style="margin-top:8px" id="runs"></div></div><div class="lkb-card" id="dia"></div></div>
            <div class="lkb-card" id="res"></div>`);
          const cur = () => LOOPS[st.ll][st.lv[st.ll]];
          const draw = () => {
            el.querySelectorAll('[data-a^="ll:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'll:' + st.ll));
            el.querySelector('#vs').innerHTML = Object.entries(LOOPS[st.ll]).map(([k, v]) => `<button class="lkb-chip sq ${st.lv[st.ll] === k ? 'on' : ''}" data-a="lv:${k}">${v.label}</button>`).join('');
            const V = cur();
            el.querySelector('#cd').innerHTML = V.code.map(l => hi(l, st.ll === 'py' ? '#' : '//')).join('\n') + (st.ll === 'js' ? '\n' + hi('fns.map(f => f())') : '');
            el.querySelector('#runs').innerHTML = st.ll === 'js' ? '<button class="sbtn pri" data-a="now">Run now</button><button class="sbtn" data-a="later">Run with setTimeout</button>' : '<button class="sbtn pri" data-a="now">Run (show real output)</button>';
            const cols = ['#4f86e8', '#d1497a', '#16a394'];
            el.querySelector('#dia').innerHTML = `<div class="lkb-h">${V.shared ? 'one shared variable' : 'three separate variables'}</div>` + (V.shared ? `<div class="lkb-row" style="align-items:center"><div class="lkb-card" style="padding:8px;text-align:center"><span class="lkb-s">${st.ll === 'js' ? 'var i' : 'i'}</span><div class="lkb-big">${st.ll === 'js' ? 3 : 2}</div><span class="lkb-s">final value</span></div><div>${[0, 1, 2].map(k => `<div class="lkb-m" style="color:${cols[k]}">closure ${k} ─────→</div>`).join('')}</div></div>` : `<div class="lkb-row" style="gap:8px">${[0, 1, 2].map(k => `<div style="text-align:center"><div class="lkb-m" style="color:${cols[k]}">closure ${k}</div><div>↓</div><div class="lkb-card" style="padding:6px"><span class="lkb-s">${st.ll === 'js' && st.lv.js === 'iife' ? 'k' : 'i'}</span><div class="lkb-big">${k}</div></div></div>`).join('')}</div>`) + `<div class="lkb-s" style="margin-top:6px">${esc(V.why)}</div>`;
            const r = st.lout, res = el.querySelector('#res');
            res.className = 'lkb-card ' + (r ? (r.bad ? 'bad' : 'ok') : '');
            res.innerHTML = r ? `<div class="lkb-h">${r.title}</div><div class="lkb-big">${esc(r.text)}</div>${r.sub ? `<div class="lkb-s">${r.sub}</div>` : ''}` : '<span class="lkb-s">Press a run button. Expected for a correct loop: 0, 1, 2.</span>';
            api.refresh();
          };
          on(api, a => {
            const [k, v] = a.split(':'); T.clear();
            if (k === 'll') { st.ll = v; st.lout = null; } else if (k === 'lv') { st.lv[st.ll] = v; st.lout = null; }
            else if (a === 'now') {
              if (st.ll === 'py') st.lout = { title: 'real CPython 3.13 output', text: cur().out, bad: cur().out === '[2, 2, 2]', sub: cur().out === '[2, 2, 2]' ? 'every lambda saw the final i' : '' };
              else { const r = Function(cur().make)().map(f => f()); st.lout = { title: 'live result', text: '[' + r.join(', ') + ']', bad: r[0] === r[1] }; }
            } else if (a === 'later') {
              const fns = Function(cur().make)(), got = []; st.lout = { title: 'live: timers fired in order…', text: '…', sub: 'each callback runs after the loop is over' }; draw();
              fns.forEach((f, i) => setTimeout(() => { got.push(f()); st.lout = { title: 'live: setTimeout callbacks ran', text: '[' + got.join(', ') + ']', bad: got.length > 1 && got[0] === got[1], sub: got.length < 3 ? 'waiting…' : '' }; if (document.body.contains(el)) draw(); }, 40 * (i + 1)));
              return;
            }
            draw();
          });
          draw();
        },
        code: st => st.ll === 'js' ? codeP('Real JavaScript results', ['for (var i = 0; i < 3; i++) fns.push(() => i)', '// [ 3, 3, 3 ]', 'for (let i = 0; i < 3; i++) fns.push(() => i)', '// [ 0, 1, 2 ]', 'for (var i = 0; i < 3; i++) fns.push(((k) => () => k)(i))', '// [ 0, 1, 2 ]'], st.lv.js === 'var' ? [0, 1] : st.lv.js === 'let' ? [2, 3] : [4, 5]) : codeP('Real Python results', ['[lambda: i for i in range(3)]          # [2, 2, 2]', '[lambda i=i: i for i in range(3)]      # [0, 1, 2]', '[partial(lambda i: i, i) ...]          # [0, 1, 2]'], st.lv.py === 'late' ? [0] : st.lv.py === 'dflt' ? [1] : [2], '#'),
        panel: st => ({ title: 'Why', rows: [{ k: 'Closure captures', v: 'the variable', hl: true }, { k: 'var / Python loop', sub: 'one variable', v: 'shared' }, { k: 'let / default arg', sub: 'one per iteration', v: 'separate' }, { k: 'Fix', v: 'new scope per iteration' }], foot: 'ES2015 gave each iteration of a let-loop its own binding precisely to remove this trap.' }),
      },
      // 4 ──────────────────────────────
      {
        title: 'Where do captured variables live?', tag: 'Concept',
        body: `<p>Normally a local variable lives on the <b>stack</b> and dies with its function. A <b>captured</b> variable may outlive the call, so it has to live in a <b>heap-allocated environment</b>. Compilers avoid that cost with <b>escape analysis</b>: if the closure never escapes, the variable can stay on the stack.</p>
               <p>Pick a program and see what the real Go compiler decided.</p>`,
        note: ['Engines differ', 'V8 keeps captured variables in a heap "Context" object and can remove it when the optimising compiler proves the closure does not escape. Go decides at compile time and tells you with <code>-gcflags=-m</code>.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips(Object.entries(ESC).map(([k, v]) => [k, v.label]), st.esc, 'esc', 'sq')}</div>
            <div class="lkb-g2"><div class="lkb-card"><div class="lkb-h">Go source</div><pre class="lkb-pre" id="cd"></pre></div><div class="lkb-card" id="mem"></div></div><div class="lkb-card" id="out"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="esc:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'esc:' + st.esc));
            const E = ESC[st.esc], heap = E.where === 'heap', v = st.esc === 'ret' ? 'count' : 'total';
            el.querySelector('#cd').innerHTML = E.code.map(l => hi(l)).join('\n');
            el.querySelector('#mem').innerHTML = `<div class="lkb-h">Where does <b>${v}</b> live?</div><div class="lkb-g2"><div class="lkb-card ${heap ? '' : 'ok'}" style="padding:8px;opacity:${heap ? .5 : 1}"><div class="lkb-s">stack frame</div>${heap ? '<span class="lkb-s">frame is popped when the function returns</span>' : `<div class="lkb-m lkb-b">${v}</div><div class="lkb-s">freed for free on return</div>`}</div>
              <div class="lkb-card ${heap ? 'warn' : ''}" style="padding:8px;opacity:${heap ? 1 : .4}"><div class="lkb-s">heap</div>${heap ? `<div class="lkb-m lkb-b">${v}</div><div class="lkb-s">needs the garbage collector</div>` : '<span class="lkb-s">nothing allocated</span>'}</div></div>`;
            el.querySelector('#out').className = 'lkb-card ' + (heap ? 'warn' : 'ok');
            el.querySelector('#out').innerHTML = `<div class="lkb-h">Real compiler output: go build -gcflags='-m -l'</div><pre class="lkb-pre">${E.real.map(esc).join('\n')}</pre><div style="margin-top:6px">${esc(E.why)}</div>`;
            api.refresh();
          };
          on(api, a => { st.esc = a.split(':')[1]; draw(); });
          draw();
        },
        code: st => codeP('How a closure is represented', ['// conceptually, a closure is two pointers:', 'struct Closure {', '  code: *Function,      // shared by all closures from this lambda', '  env:  *Environment,   // per-creation: holds captured variables', '}', '', '// calling it: jump to code, passing env as a hidden argument', '// (the same trick as the hidden self of a method)'], [3, 6]),
        panel: st => { const E = ESC[st.esc]; return { title: 'Decision', rows: [{ k: 'Closure escapes?', v: st.esc === 'ret' ? 'yes' : 'no' }, { k: 'Variable lives on', v: E.where, hl: true }, { k: 'Cost', v: E.where === 'heap' ? 'allocation + GC' : 'none' }], foot: 'A closure is "code + environment": like an object with one method and some fields.' }; },
      },
      // 5 ──────────────────────────────
      {
        title: 'Pipelines: map, filter, reduce, compose', tag: 'Play',
        body: `<p>Because functions are values, you can build programs by <b>snapping small functions together</b>. <code>map</code> transforms, <code>filter</code> keeps, <code>reduce</code> folds a list into one value. Stages like <code>mul(3)</code> are <b>partially applied</b> curried functions, so they remember the 3 (a closure).</p>
               <p>Click stages to assemble a pipeline over 1..10, then see it <b>composed</b> into one function.</p>`,
        note: ['Same idea everywhere', 'Python\'s comprehensions, Java\'s streams, Rust\'s iterators, SQL\'s SELECT/WHERE/SUM and Unix pipes are all this pipeline in different clothes.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-card"><div class="lkb-h">add a stage</div><div class="lkb-row" id="pal"></div></div>
            <div class="lkb-card"><div class="lkb-h">pipeline (click a stage to remove it)</div><div id="pipe"></div></div><div class="lkb-card" id="out"></div>`);
          const build = () => st.stg.map(s => STG[s.k].mk(s.p));
          const draw = () => {
            el.querySelector('#pal').innerHTML = Object.entries(STG).map(([k, v]) => v.ks[0] === 0 ? `<button class="lkb-chip sq" data-a="add:${k}:0">${v.label}</button>` : `<span class="lkb-row" style="gap:3px"><button class="lkb-chip sq" data-a="add:${k}:${v.ks[0]}">${v.label.replace('k', v.ks[0])}</button><button class="lkb-chip sq" data-a="add:${k}:${v.ks[1]}">${v.ks[1]}</button></span>`).join('') + '<button class="lkb-chip sq" data-a="clr">clear</button>';
            const stages = build(); let data = Array.from({ length: 10 }, (_, i) => i + 1), rows = [`<div class="lkb-m" style="font-size:12px">[${data.join(', ')}]</div>`], bad = false;
            stages.forEach((s, i) => { if (bad) return; if (data.length === 1 && s.t !== 'reduce' && st.stg[i - 1] && STG[st.stg[i - 1].k].mk(0).t === 'reduce') { bad = true; } data = applyStage(s, data); rows.push(`<div class="lkb-row" style="margin:3px 0"><button class="lkb-chip sq on" data-a="del:${i}">${s.txt}</button><span>→</span><span class="lkb-m" style="font-size:12px">[${data.map(x => Number.isFinite(x) ? x : String(x)).join(', ')}]</span></div>`); });
            el.querySelector('#pipe').innerHTML = rows.join('') + (st.stg.length ? '' : '<div class="lkb-s">Empty: add a stage.</div>');
            let direct = Array.from({ length: 10 }, (_, i) => i + 1); stages.forEach(s => direct = applyStage(s, direct));
            const composed = stages.reduceRight((acc, s) => xs => acc(applyStage(s, xs)), xs => xs);
            const c = composed(Array.from({ length: 10 }, (_, i) => i + 1)), same = JSON.stringify(c) === JSON.stringify(direct);
            el.querySelector('#out').className = 'lkb-card ' + (st.stg.length ? 'ok' : '');
            el.querySelector('#out').innerHTML = st.stg.length ? `<div class="lkb-h">composed: one function that does it all</div><pre class="lkb-pre">${hi('const pipeline = compose(' + stages.map(s => s.t + '(' + s.src + ')').join(', ') + ');\npipeline([1..10])')}</pre><div class="lkb-row"><span class="lkb-s">result (live):</span><b class="lkb-m">[${c.map(x => Number.isFinite(x) ? x : String(x)).join(', ')}]</b><span class="${same ? 'lkb-ok' : 'lkb-bd'}">${same ? '✓ equals the step-by-step result' : '✗ differs'}</span></div>` : '<span class="lkb-s">Build a pipeline to see its composition.</span>';
            api.refresh();
          };
          on(api, a => { const [k, v, p] = a.split(':'); if (k === 'add' && st.stg.length < 5) st.stg.push({ k: v, p: +p }); if (k === 'del') st.stg.splice(+v, 1); if (k === 'clr') st.stg = []; draw(); });
          if (!st.stg.length) st.stg = [{ k: 'even', p: 2 }, { k: 'map', p: 3 }, { k: 'sum', p: 0 }];
          draw();
        },
        code: () => codeP('The building blocks (live code)', ['const curry = f => a => b => f(a, b)', 'const mul = curry((a, b) => a * b)', 'const triple = mul(3)           // partial application', 'triple(7)                       // 21', '', 'const compose = (...fs) => x => fs.reduceRight((v, f) => f(v), x)', '[1, 2, 3].map(triple)           // [3, 6, 9]'], [2, 5]),
        panel: st => ({ title: 'Pipeline', rows: [{ k: 'Stages', v: st.stg.length }, { k: 'map', sub: 'transform each', v: 'same length' }, { k: 'filter', sub: 'keep some', v: 'shorter' }, { k: 'reduce', sub: 'fold to one', v: 'one value', hl: true }], foot: 'Each stage is a closure over its parameter (the 3 in mul(3)). Composition is itself just a function that returns a function.' }),
      },
      // 6 ──────────────────────────────
      {
        title: 'Lua upvalues: open and closed', tag: 'Deep dive',
        body: `<p>Lua 5 implements closures with <b>upvalues</b>. While the enclosing function is running, a captured variable still lives on the <b>stack</b> and the upvalue is <b>open</b>: a pointer to the slot. When the scope ends, the upvalue is <b>closed</b>: the value is copied into the upvalue object. Closures from one scope <b>share</b> an upvalue.</p>
               <p>Step through <code>make()</code> with Next.</p>`,
        note: ['Real Lua 5.4', 'We ran this program: <code>get()</code> prints 7, <code>debug.getupvalue(inc, 1)</code> gives <code>n 7</code>, and <code>debug.upvalueid(inc,1) == debug.upvalueid(get,1)</code> is <code>true</code>: one shared upvalue.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row"><button class="sbtn" data-a="prev">← Back</button><button class="sbtn pri" data-a="next">Next →</button><button class="sbtn" data-a="rs">Restart</button><span class="lkb-s" id="cnt"></span></div>
            <div class="lkb-card" id="cur"></div><div class="lkb-g2" style="grid-template-columns:1fr 1fr 1fr;align-items:start"><div class="lkb-card" id="stk"></div><div class="lkb-card" id="uvs"></div><div class="lkb-card" id="cls"></div></div>`);
          const draw = () => {
            const k = st.lua, S = luaSnap(k), L = LSTEPS[k];
            el.querySelector('#cnt').textContent = `step ${k + 1} of ${LSTEPS.length}`;
            el.querySelector('#cur').innerHTML = `<div class="lkb-m lkb-b" style="font-size:13px">${esc(L.t)}</div><div style="margin-top:4px">${esc(L.d)}</div>`;
            el.querySelector('#stk').innerHTML = `<div class="lkb-h">Lua stack</div><div class="lkb-card" style="padding:6px;margin-bottom:4px"><span class="lkb-m">main: inc, get</span></div>${S.frame ? `<div class="lkb-card ${k === 3 ? 'act' : ''}" style="padding:6px"><div class="lkb-s">make() frame</div><div class="lkb-m">slot 0: n = <b class="lkb-big" style="font-size:17px">${S.slot}</b></div></div>` : '<div class="lkb-s">make() has returned: its frame, and slot 0, are gone</div>'}`;
            const uv = S.uv;
            el.querySelector('#uvs').innerHTML = `<div class="lkb-h">upvalue objects</div>${uv ? `<div class="lkb-card ${uv.open ? 'warn' : 'ok'} ${k === 4 ? 'lkb-pop' : ''}" style="padding:6px"><div class="lkb-m"><b>UV1</b> <span class="lkb-tag">${uv.open ? 'OPEN' : 'CLOSED'}</span></div>${uv.open ? `<div class="lkb-m">→ points at stack slot 0<br><span class="lkb-s">(currently reads ${S.slot})</span></div>` : `<div class="lkb-m">value = <b class="lkb-big" style="font-size:17px">${uv.v}</b><br><span class="lkb-s">owns its value now</span></div>`}</div>` : '<span class="lkb-s">none yet</span>'}`;
            el.querySelector('#cls').innerHTML = `<div class="lkb-h">closures</div>${['inc', 'get'].map(n => S[n] ? `<div class="lkb-card" style="padding:6px;margin-bottom:4px"><span class="lkb-m"><b>${n}</b> → UV1</span></div>` : '').join('') || '<span class="lkb-s">none yet</span>'}${S.inc && S.get ? '<div class="lkb-s">both point at the same upvalue</div>' : ''}`;
            api.refresh();
          };
          on(api, a => { if (a === 'next') st.lua = Math.min(LSTEPS.length - 1, st.lua + 1); if (a === 'prev') st.lua = Math.max(0, st.lua - 1); if (a === 'rs') st.lua = 0; draw(); });
          draw();
        },
        code: st => codeP('Real Lua 5.4 (output: 7, "n 7", true)', ['local function make()', '  local n = 0', '  local function inc() n = n + 1 end', '  local function get() return n end', '  n = 5', '  return inc, get', 'end', 'local inc, get = make()', 'inc(); inc()', 'print(get())                    --> 7', 'print(debug.getupvalue(inc, 1)) --> n  7', 'print(debug.upvalueid(inc, 1) == debug.upvalueid(get, 1))  --> true'].map(l => l), [[7, 2, 3, 4, 5, 8, 8, 9][st.lua]], '--'),
        panel: st => { const S = luaSnap(st.lua); return { title: 'Upvalue state', rows: [{ k: 'Upvalue', v: S.uv ? (S.uv.open ? 'open' : 'closed') : 'none', hl: true }, { k: 'Stack slot 0', v: S.frame ? S.slot : 'gone' }, { k: 'Closures sharing', v: S.inc && S.get ? 2 : S.inc ? 1 : 0 }], foot: 'Why two states? Open upvalues avoid copying and keep sharing exact while the function runs; closing happens once, only if closures escaped.' }; },
      },
      // 7 ──────────────────────────────
      {
        title: 'Lambda calculus in five minutes', tag: 'Deep dive',
        body: `<p>Strip a language down to <b>only functions</b>: <code>λx.body</code> and application. That is the <b>lambda calculus</b> (Church, 1930s) and it is enough to compute anything. Numbers and booleans become functions: <b>TRUE = λt.λf.t</b>, <b>2 = λf.λx.f (f x)</b>.</p>
               <p>Pick an expression and step through the real <b>β-reductions</b> (leftmost-outermost, capture-avoiding), or type your own.</p>`,
        note: ['Closures all the way down', 'Every closure you met is lambda calculus: λx.λy.x + y is add, and applying it to one argument returns a closure remembering x. Names like <code>N2</code>, <code>PLUS</code> are macros that expand to λ-terms.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row" style="gap:5px">${LCPRE.map(([e, d]) => `<button class="lkb-chip sq ${st.lc === e ? 'on' : ''}" data-a="pre:${esc(e)}" title="${esc(d)}" style="font-size:11.5px">${esc(e)}</button>`).join('')}</div>
            <div class="lkb-row"><input class="lkb-in" id="e" style="flex:1" value="${esc(st.lc)}" placeholder="e.g. PLUS N2 N3, or (λx.x x) (λy.y)"><button class="sbtn pri" data-a="load">Load</button></div>
            <div class="lkb-row"><button class="sbtn" data-a="step">Step β</button><button class="sbtn" data-a="all">Run to the end</button><span class="lkb-s" id="info"></span></div>
            <div class="lkb-card" id="trace" style="flex:1;min-height:100px"></div>`);
          const load = () => { try { const t = lcParse(lcExpand(st.lc)); st.lcs = { terms: [t], done: false, err: null }; } catch (e) { st.lcs = { terms: [], done: true, err: e.message }; } };
          const draw = () => {
            el.querySelectorAll('[data-a^="pre:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'pre:' + st.lc));
            const S_ = st.lcs, tr = el.querySelector('#trace');
            if (S_.err) { tr.className = 'lkb-card bad'; tr.innerHTML = `<b>${S_.err.startsWith('stopped') ? 'Not finished' : 'Parse error'}:</b> ${esc(S_.err)}`; el.querySelector('#info').textContent = ''; api.refresh(); return; }
            const last = S_.terms[S_.terms.length - 1], dec = S_.done ? lcDecode(last) : null;
            tr.className = 'lkb-card ' + (S_.done ? 'ok' : '');
            tr.innerHTML = `<div class="lkb-h">reduction trace (${S_.terms.length - 1} step${S_.terms.length === 2 ? '' : 's'})</div>` + S_.terms.slice(-9).map((t, i, arr) => `<div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere;${i === arr.length - 1 ? 'font-weight:800' : 'opacity:.7'}">${i === arr.length - 1 && !S_.done ? '▶ ' : S_.terms.length > 9 && i === 0 ? '… ' : '→ '}${esc(lcShow(t))}</div>`).join('') + (S_.done ? `<div class="lkb-card" style="margin-top:8px;padding:8px"><b>Normal form reached.</b>${dec ? ` This is <b>${dec}</b>.` : ''}</div>` : '');
            el.querySelector('#info').textContent = S_.done ? 'done' : 'press Step β';
            api.refresh();
          };
          const step = () => { const S_ = st.lcs; if (S_.done || S_.err) return; const t = lcStep(S_.terms[S_.terms.length - 1]); if (!t) S_.done = true; else { S_.terms.push(t); if (S_.terms.length > 400 || lcShow(t).length > 1500) { S_.done = true; S_.err = 'stopped: the term keeps growing (it may never terminate)'; } } };
          on(api, a => {
            if (a.startsWith('pre:')) { st.lc = a.slice(4); el.querySelector('#e').value = st.lc; load(); }
            else if (a === 'load') { st.lc = el.querySelector('#e').value; load(); }
            else if (a === 'step') step();
            else if (a === 'all') { let g = 0; while (!st.lcs.done && !st.lcs.err && g++ < 400) step(); }
            draw();
          });
          if (!st.lcs) load(); draw();
        },
        code: () => codeP('The core of the evaluator (as run here)', ['// terms: variable | λx.body | function argument', 'function step(t) {', '  if (isApp(t) && isLambda(t.fn))           // a redex!', '    return substitute(t.fn.body, t.fn.param, t.arg)  // β-reduction', '  if (isApp(t)) return step(t.fn) ?? step(t.arg)', '  if (isLambda(t)) return step(t.body)', '  return null                                // normal form', '}', '// substitute renames bound variables to avoid capture'], [2, 3]),
        panel: () => ({ title: 'Everything is a function', rows: [{ k: 'TRUE', v: 'λt.λf.t' }, { k: 'FALSE', v: 'λt.λf.f' }, { k: 'IF', v: 'λp.λa.λb.p a b' }, { k: 'Number n', sub: 'apply f n times', v: 'λf.λx.fⁿ x' }, { k: 'PLUS', v: 'λm.λn.λf.λx.m f (n f x)', hl: true }], foot: 'Not every term terminates: (λx.x x)(λx.x x) reduces to itself forever. Try it.' }),
      },
      // 8 ──────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Three questions on closures.</p>`,
        scene(api) {
          page(api, `<div class="lkb-card ok" style="margin:auto;max-width:540px"><div class="lkb-h">You learned</div><ol style="margin:0;padding-left:20px"><li>Functions are values: store, pass, return.</li><li>A <b>closure</b> = code + the environment it captured; the environment lives on as long as a closure points at it.</li><li>Closures capture <b>variables</b>, so loop variables are shared unless you give each closure its own.</li><li>Captured variables live in <b>heap environments</b>, unless <b>escape analysis</b> proves they do not escape.</li><li>Lua uses <b>open and closed upvalues</b>.</li><li>All of it reduces to the <b>lambda calculus</b>.</li></ol></div>`);
        },
        panel: () => ({ title: 'Cheat sheet', rows: [{ k: 'Closure', v: 'code + env' }, { k: 'Captures', v: 'variables' }, { k: 'Escapes', v: 'heap env' }, { k: 'Does not escape', v: 'stack ok' }, { k: 'Lua', v: 'open / closed UV' }] }),
        quiz: [
          { q: 'In JavaScript, <code>for (var i = 0; i &lt; 3; i++) fns.push(() =&gt; i)</code> then calling each function gives:', o: ['0, 1, 2', '3, 3, 3', '2, 2, 2', 'an error'], a: 1, why: 'All three closures share the single function-scoped var i, which is 3 when the loop ends. We ran it: [3, 3, 3]. With let, each iteration has its own i.' },
          { q: 'Why can <code>makeCounter</code>\'s variable <code>count</code> still be used after makeCounter returned?', o: ['The stack frame is never freed', 'The returned function holds a reference to its environment, which lives on the heap', 'count is copied into every call', 'count becomes a global variable'], a: 1, why: 'A closure keeps its environment alive. Go\'s compiler even reports "moved to heap: count" for this program.' },
          { q: 'What does Lua do to an upvalue when the function that declared the variable returns?', o: ['Deletes it', 'Closes it: copies the value out of the stack slot into the upvalue itself', 'Moves the whole stack to the heap', 'Turns it into a global'], a: 1, why: 'Open upvalues point at the stack slot; closing copies the value so closures keep working after the frame is gone.' },
        ],
      },
    ],
  });
})();
