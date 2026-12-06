// Lesson · generics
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
  // ---------- step 1: kinds of polymorphism ----------
  const NUMS = ['int', 'double'];
  const ARGT = ['int', 'double', 'String', 'Cat'];
  function resolve(style, a, b) {
    const num = t => NUMS.includes(t);
    if (style === 'overload') {
      if (a === 'int' && b === 'int') return { ok: 1, when: 'compile time', msg: 'picks max(int, int): the exact match.', fn: 'max(int,int)' };
      if (num(a) && num(b)) return { ok: 1, when: 'compile time', msg: 'int is widened to double, so max(double, double) is the only applicable overload.', fn: 'max(double,double)' };
      return { ok: 0, when: 'compile time', msg: `no suitable method found for max(${a},${b})\n  method max(int,int) is not applicable (argument mismatch; ${num(a) ? b : a} cannot be converted to ${num(a) ? 'int' : 'int'})\n  method max(double,double) is not applicable`, note: 'Ad hoc: someone had to write a version for each type. Real javac text, shortened.' };
    }
    if (style === 'generic') {
      if (a !== b) return { ok: 0, when: 'compile time', msg: `max(${a}, ${b}): T must be one type for both arguments, and no T fits both (simplified).` };
      if (a === 'Cat') return { ok: 0, when: 'compile time', msg: 'method maxG in class Q3 cannot be applied to given types;\n  reason: inference variable T has incompatible bounds\n    upper bounds: Comparable<T>\n    lower bounds: Cat', note: 'Real javac output. Cat has no ordering, so T = Cat is rejected.' };
      return { ok: 1, when: 'compile time', msg: `T is inferred as ${a === 'int' ? 'Integer' : a === 'double' ? 'Double' : a}: one body of code serves every T that is Comparable.`, fn: 'maxG<T>' };
    }
    if (a === 'Cat' || b === 'Cat') return { ok: 0, when: 'compile time', msg: 'incompatible types: Cat cannot be converted to Comparable', note: 'Cat does not implement Comparable.' };
    if (a !== b) return { ok: 1, when: 'run time', rt: 1, msg: `compiles, because both are Comparable. But at run time ${a === 'String' || b === 'String' ? 'String.compareTo(Integer)' : 'Integer.compareTo(Double)'} throws ClassCastException. Subtyping only checked the interface, not that the two agree.`, fn: 'a.compareTo(b)' };
    return { ok: 1, when: 'run time', msg: `compiles. At run time a.compareTo(b) is dispatched to the real class of a (${a === 'int' ? 'Integer' : a === 'double' ? 'Double' : a}).`, fn: 'a.compareTo(b)' };
  }

  // ---------- step 2: implementing generics ----------
  const INST = { int: { n: 'int', sz: 8, cls: 'Integer' }, double: { n: 'double', sz: 8, cls: 'Double' }, String: { n: 'String', sz: 40, cls: 'String' }, Point: { n: 'Point', sz: 24, cls: 'Point' } };
  const BODY = 14;
  const genSize = (strat, set) => strat === 'mono' ? set.reduce((s, k) => s + BODY + INST[k].sz, 0) : strat === 'erase' ? (set.length ? BODY + 6 + set.length * 2 : 0) : (set.length ? BODY + 8 + set.length * 4 : 0);
  const genView = (strat, set) => {
    if (!set.length) return ['// no instantiations yet: tick a type below'];
    if (strat === 'mono') return set.flatMap(k => [`// one copy per type`, `${k} max_${k}(${k} a, ${k} b) {`, `  return gt_${k}(a, b) ? a : b;   // direct call, can be inlined`, `}`]);
    if (strat === 'erase') return ['// ONE copy, T erased to its bound (Comparable)', 'Comparable max(Comparable a, Comparable b) {', '  return a.compareTo(b) > 0 ? a : b;   // interface call', '}', '// the compiler inserts casts where you use the result:', ...set.map(k => `${k} r_${k} = (${INST[k].cls}) max(x, y);   // cast at call site${k === 'int' || k === 'double' ? ' + boxing' : ''}`)];
    return ['// ONE copy; the caller passes a dictionary of operations', 'max(dict, a, b) {', '  return dict.gt(a, b) ? a : b;   // indirect call via dictionary', '}', '// one small dictionary (witness table) per type:', ...set.map(k => `dict_${k} = { gt: gt_${k}, ... }`), 'max(dict_' + set[0] + ', x, y)   // call site passes it'];
  };
  const EVID = {
    mono: ['$ g++ -c t.cpp && nm -C t.o | grep maxT      (real output)', 'W double maxT<double>(double, double)', 'W int maxT<int>(int, int)', 'W std::string maxT<std::string>(...)    (name shortened)', '', 'Three instantiations, three separate functions.'],
    erase: ['$ javap -s -p P | grep -A1 maxG            (real output)', 'static <T extends Comparable<T>> T maxG(T, T);', '  descriptor: (Ljava/lang/Comparable;Ljava/lang/Comparable;)Ljava/lang/Comparable;', '', 'new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()', '=> true        (real java output)'],
    dict: ['GHC is not installed here, so this is hand-written and simplified.', '', '-- source', 'maxG :: Ord a => a -> a -> a', '', '-- roughly what the compiler produces', 'maxG dOrd x y = if (>) dOrd x y then x else y'],
  };

  // ---------- step 3: vtables ----------
  const CLS = ['Animal', 'Dog', 'Puppy'], METH = ['speak', 'move', 'fetch'], PAR = { Animal: null, Dog: 'Animal', Puppy: 'Dog' };
  const defs0 = () => ({ Animal: { speak: 1, move: 1, fetch: 0 }, Dog: { speak: 1, move: 0, fetch: 1 }, Puppy: { speak: 0, move: 1, fetch: 0 } });
  function vtable(defs, c) {
    const chain = []; for (let k = c; k; k = PAR[k]) chain.unshift(k);
    const slots = [], impl = {};
    chain.forEach(k => METH.forEach(m => { if (defs[k][m]) { if (!slots.includes(m)) slots.push(m); impl[m] = k; } }));
    return slots.map((m, i) => ({ i, m, impl: impl[m] + '.' + m, own: impl[m] === c }));
  }

  // ---------- step 4: dispatch cost ----------
  const COSTS = {
    aot: n => ({ static: { c: 1, note: 'direct call, usually inlined', inl: 1 }, dyn: { c: 4, note: 'load vptr, load slot, indirect call: not inlinable, and the CPU must predict the target', inl: 0 } }),
    jit: n => ({ static: { c: 1, note: 'direct call, inlined', inl: 1 }, dyn: n === 1 ? { c: 1.2, note: 'only one class seen: guard + inline (devirtualised)', inl: 1 } : n === 2 ? { c: 1.8, note: 'two classes: two guards, both inlined', inl: 1 } : n <= 4 ? { c: 3, note: 'polymorphic inline cache: a short chain of checks', inl: 0 } : { c: 5, note: 'megamorphic: a real indirect call through the vtable', inl: 0 } }),
  };

  // ---------- step 5: multiple dispatch ----------
  const TT = ['Thing', 'Asteroid', 'Ship', 'Shuttle'], TPAR = { Thing: null, Asteroid: 'Thing', Ship: 'Thing', Shuttle: 'Ship' };
  const isSub = (a, b) => { for (let k = a; k; k = TPAR[k]) if (k === b) return true; return false; };
  const MD = [['Thing', 'Thing'], ['Asteroid', 'Ship'], ['Ship', 'Asteroid'], ['Ship', 'Thing'], ['Thing', 'Asteroid']];
  function mdispatch(on, a, b, single) {
    const ms = MD.filter((_, i) => on[i]);
    const app = ms.filter(m => isSub(a, m[0]) && (single || isSub(b, m[1])));
    if (!app.length) return { err: 'MethodError: no method matching collide(::' + a + ', ::' + b + ')', app };
    const more = (x, y) => isSub(x[0], y[0]) && (single || isSub(x[1], y[1]));
    const best = app.filter(m => app.every(o => o === m || more(m, o)));
    if (best.length === 1) return { m: best[0], app };
    if (single) { const b1 = app.filter(m => app.every(o => isSub(m[0], o[0]))); if (b1.length) return { m: b1[0], app, tie: b1.length > 1 }; }
    // single dispatch picks by the first argument alone: ties are resolved by declaration order here
    return { err: 'MethodError: collide(::' + a + ', ::' + b + ') is ambiguous. Candidates: ' + app.filter(m => !app.some(o => o !== m && more(o, m))).map(m => 'collide(::' + m[0] + ', ::' + m[1] + ')').join(', '), app };
  }

  // ---------- step 6: variance ----------
  const AN = ['Animal', 'Dog', 'Puppy', 'Cat'], APAR = { Animal: null, Dog: 'Animal', Puppy: 'Dog', Cat: 'Animal' };
  const sub = (a, b) => { for (let k = a; k; k = APAR[k]) if (k === b) return true; return false; };
  const tstr = t => t.k === 'list' ? `List<${t.w === 'ext' ? '? extends ' : t.w === 'sup' ? '? super ' : ''}${t.a}>` : t.k === 'arr' ? `${t.a}[]` : `Function<${t.p}, ${t.r}>`;
  function assignable(s, t) {
    if (t.k === 'list') {
      if (t.w === null) return s.w === null && s.a === t.a ? [1, 'invariant: the element types must be identical.'] : [0, s.w === null ? `invariant: List<${s.a}> is not List<${t.a}>. If it were, you could add a ${t.a} to a list that really holds ${s.a}.` : 'a wildcard list cannot be assigned to a fixed element type.'];
      if (t.w === 'ext') { const ok = s.w === 'sup' ? false : sub(s.a, t.a); return [ok ? 1 : 0, ok ? `covariant read-only view: ${s.a} is a subtype of ${t.a}.` : `${s.a} is not a subtype of ${t.a}.`]; }
      const ok = s.w === 'ext' ? false : sub(t.a, s.a); return [ok ? 1 : 0, ok ? `contravariant write-only view: ${t.a} is a subtype of ${s.a}.` : `${t.a} is not a subtype of ${s.a}.`];
    }
    if (t.k === 'arr') { const ok = sub(s.a, t.a); return [ok ? 1 : 0, ok ? `Java arrays are covariant: ${s.a}[] is a subtype of ${t.a}[]. (Convenient, but unsound.)` : `${s.a} is not a subtype of ${t.a}.`]; }
    const pOK = sub(t.p, s.p), rOK = sub(s.r, t.r);
    return [pOK && rOK ? 1 : 0, `parameter: need target param ${t.p} ⊆ source param ${s.p}: ${pOK ? 'yes (contravariant)' : 'NO'}. result: need source result ${s.r} ⊆ target result ${t.r}: ${rOK ? 'yes (covariant)' : 'NO'}.`];
  }
  function writeCat(s, t) {
    if (t.k === 'list') {
      if (t.w === 'ext') return [0, 'compile error: cannot add to List<? extends ...>; the real element type is unknown.'];
      return sub('Cat', t.a) ? [1, 'compiles: Cat fits ' + t.a + '.'] : [0, `compile error: Cat is not a ${t.a}.`];
    }
    if (t.k === 'arr') { if (!sub('Cat', t.a)) return [0, `compile error: Cat is not a ${t.a}.`]; return sub('Cat', s.a) ? [1, 'fine.'] : [2, `compiles, but the real array is ${s.a}[]: java.lang.ArrayStoreException: Cat (checked on every store at run time).`]; }
    return null;
  }

  Course.register({
    id: 'generics',
    state: () => ({
      a1: 'int', a2: 'int', sty: 'overload',
      strat: 'mono', set: ['int', 'String'], ev: false,
      defs: defs0(), obj: 'Dog', stype: 'Animal', call: 'speak', ph: -1, ran: null,
      world: 'jit', ncls: 1, runs: 0,
      md: [1, 1, 1, 0, 0], ma: 'Shuttle', mb: 'Asteroid', single: false,
      vk: 'list', S: { a: 'Dog', w: null, p: 'Animal', r: 'Dog' }, T: { a: 'Animal', w: null, p: 'Dog', r: 'Animal' },
    }),
    steps: [
      // 1 ──────────────────────────────
      {
        title: 'Three kinds of polymorphism', tag: 'Concept',
        body: `<p><b>Polymorphism</b> means one name, many types. <b>Ad hoc</b> (overloading): a separate function per type. <b>Parametric</b> (generics): one body that works for any type <code>T</code>. <b>Subtype</b>: one signature on an interface, with the real code chosen at run time.</p>
               <p>Here is <code>max</code> written all three ways in Java. Pick two argument types and a style.</p>`,
        note: ['Parametric means blind', 'A function <code>swap&lt;A,B&gt;(p: Pair&lt;A,B&gt;): Pair&lt;B,A&gt;</code> cannot look inside A or B, so it can only rearrange them. That ignorance is what makes generics so reliable.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['overload', 'ad hoc: overloads'], ['generic', 'parametric: generics'], ['subtype', 'subtype: interface']], st.sty, 'sty')}</div>
            <div class="lkb-row"><span class="lkb-m">max(</span>${chips(ARGT.map(t => [t, t]), st.a1, 'a1', 'sq')}<span class="lkb-m">,</span>${chips(ARGT.map(t => [t, t]), st.a2, 'a2', 'sq')}<span class="lkb-m">)</span></div>
            <div class="lkb-card" id="res"></div><div class="lkb-card"><div class="lkb-h">How each style is written</div><pre class="lkb-pre" id="decl"></pre></div>`);
          const draw = () => {
            ['sty', 'a1', 'a2'].forEach(k => el.querySelectorAll(`[data-a^="${k}:"]`).forEach(b => b.classList.toggle('on', b.dataset.a === k + ':' + st[k])));
            const r = resolve(st.sty, st.a1, st.a2);
            const res = el.querySelector('#res'); res.className = 'lkb-card ' + (r.ok ? (r.rt ? 'warn' : 'ok') : 'bad');
            res.innerHTML = `<div class="lkb-h">${r.ok ? 'Accepted' : 'Rejected'} · decided at <b>${r.when}</b></div>${r.fn ? `<div class="lkb-m lkb-b">calls ${esc(r.fn)}</div>` : ''}<pre class="lkb-pre" style="font-size:12px">${esc(r.msg)}</pre>${r.note ? `<div class="lkb-s">${esc(r.note)}</div>` : ''}`;
            el.querySelector('#decl').innerHTML = hi({ overload: 'static int max(int a, int b) { ... }\nstatic double max(double a, double b) { ... }\n// two different functions that share a name', generic: 'static <T extends Comparable<T>> T max(T a, T b) {\n  return a.compareTo(b) > 0 ? a : b;\n}\n// one function, any comparable T', subtype: 'static Comparable max(Comparable a, Comparable b) {\n  return a.compareTo(b) > 0 ? a : b;\n}\n// a.compareTo is looked up at run time' }[st.sty]);
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); st[k] = v; draw(); });
          draw();
        },
        code: st => codeP('The same function, three ways (real Java)', ['// ad hoc', 'static int max(int a, int b)', 'static double max(double a, double b)', '// parametric', 'static <T extends Comparable<T>> T maxG(T a, T b)', '// subtype', 'static Comparable maxS(Comparable a, Comparable b)', '', '// output of running all three: 4 2.5  /  pear 9'], st.sty === 'overload' ? [1, 2] : st.sty === 'generic' ? [4] : [6]),
        panel: st => { const r = resolve(st.sty, st.a1, st.a2); return { title: 'Dispatch', rows: [{ k: 'Style', v: { overload: 'ad hoc', generic: 'parametric', subtype: 'subtype' }[st.sty] }, { k: 'Chosen', v: r.fn || 'none' }, { k: 'Decided', v: r.when, hl: true }], foot: 'Overloads are resolved by the compiler from static types; subtype calls are resolved at run time from the real object.' }; },
      },
      // 2 ──────────────────────────────
      {
        title: 'How generics are implemented', tag: 'Play',
        body: `<p>Three strategies. <b>Monomorphisation</b> (C++ templates, Rust): a fresh copy per type, fastest, biggest. <b>Type erasure</b> (Java): one copy, types removed, casts inserted. <b>Dictionary passing</b> (Haskell type classes, Swift witness tables): one copy that takes the type's operations as a hidden argument.</p>
               <p>Switch strategy, tick the types you instantiate <code>max</code> with, and watch the code size.</p>`,
        note: ['Not absolute', 'Optimisers blur these lines: Swift and GHC can specialise a generic function per type, and Java JITs inline through erased code at run time.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['mono', 'monomorphise (C++, Rust)'], ['erase', 'erasure (Java)'], ['dict', 'dictionary (Haskell, Swift)']], st.strat, 'strat')}</div>
            <div class="lkb-row"><span class="lkb-s">instantiate max&lt;T&gt; with:</span>${Object.keys(INST).map(k => `<button class="lkb-chip sq ${st.set.includes(k) ? 'on' : ''}" data-a="t:${k}">${k}</button>`).join('')}<button class="lkb-chip sq" data-a="ev">${st.ev ? 'show code' : 'show real evidence'}</button></div>
            <div class="lkb-card" style="flex:1;min-height:120px"><div class="lkb-h" id="vh"></div><pre class="lkb-pre" id="view"></pre></div>
            <div class="lkb-card"><div class="lkb-h">Generated code size (illustrative units)</div><div id="bars"></div></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="strat:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'strat:' + st.strat));
            el.querySelectorAll('[data-a^="t:"]').forEach(b => b.classList.toggle('on', st.set.includes(b.dataset.a.slice(2))));
            el.querySelector('[data-a=ev]').textContent = st.ev ? 'show code' : 'show real evidence';
            el.querySelector('#vh').textContent = st.ev ? 'Evidence' : 'Generated code (simplified)';
            el.querySelector('#view').innerHTML = st.ev ? EVID[st.strat].map(l => esc(l)).join('\n') : genView(st.strat, st.set).map(l => hi(l)).join('\n');
            const mx = Math.max(60, ...['mono', 'erase', 'dict'].map(s => genSize(s, st.set)));
            el.querySelector('#bars').innerHTML = [['mono', 'monomorphised'], ['erase', 'erased'], ['dict', 'dictionary']].map(([k, t]) => `<div class="lkb-row" style="flex-wrap:nowrap;margin:3px 0"><span class="lkb-m" style="width:110px;font-size:12px;${k === st.strat ? 'font-weight:800' : ''}">${t}</span><div class="lkb-bar" style="flex:1"><i style="width:${genSize(k, st.set) / mx * 100}%;background:${k === st.strat ? 'var(--accent)' : 'var(--ink3)'}"></i></div><span class="lkb-m" style="width:36px;text-align:right">${genSize(k, st.set)}</span></div>`).join('');
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'strat') st.strat = v; if (k === 't') st.set = st.set.includes(v) ? st.set.filter(x => x !== v) : Object.keys(INST).filter(x => st.set.includes(x) || x === v); if (a === 'ev') st.ev = !st.ev; draw(); });
          draw();
        },
        code: st => codeP('Where each strategy shows up in the source', ['// C++: one source, many compiled functions', 'template <typename T> T maxT(T a, T b) { return a > b ? a : b; }', '// Java: T is erased to Comparable', 'static <T extends Comparable<T>> T maxG(T a, T b)', '// Swift: a generic over a protocol; witness tables behind the scenes', 'func maxG<T: Comparable>(_ a: T, _ b: T) -> T { a > b ? a : b }', '// Rust: like C++, but T needs a trait bound', 'fn max_g<T: PartialOrd>(a: T, b: T) -> T { if a > b { a } else { b } }'], st.strat === 'mono' ? [1, 7] : st.strat === 'erase' ? [3] : [5]),
        panel: st => { const n = st.set.length; return { title: 'Trade-offs', rows: [{ k: 'Instantiations', v: n }, { k: 'Monomorphised', sub: 'fast calls, more code', v: genSize('mono', st.set), hl: st.strat === 'mono' }, { k: 'Erased', sub: 'small, casts + boxing', v: genSize('erase', st.set), hl: st.strat === 'erase' }, { k: 'Dictionary', sub: 'small, indirect calls', v: genSize('dict', st.set), hl: st.strat === 'dict' }], foot: 'Rust and C++ pay compile time and binary size for speed. Java pays boxing for primitives (List<int> is not allowed).' }; },
      },
      // 3 ──────────────────────────────
      {
        title: 'Dynamic dispatch: the vtable', tag: 'Play',
        body: `<p>For subtype polymorphism the compiler cannot know the real class, so each object starts with a hidden <b>vtable pointer</b>. The class's <b>vtable</b> is an array of function pointers; a call is "load the vptr, index slot <i>k</i>, jump".</p>
               <p><b>Edit the hierarchy</b> (tick where a class defines or overrides a method), pick an object and press <b>Call</b>.</p>`,
        note: ['Real C++', 'Compiling <code>a->speak()</code> with g++ gives <code>movq (%rdi), %rax</code> then <code>call *(%rax)</code>: load the vptr, call the function in slot 0. Java and C# do the same idea; Rust uses a fat pointer (data + vtable) for <code>dyn Trait</code>.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const el = page(api, `<div class="lkb-card"><div class="lkb-h">Hierarchy: where is each method defined or overridden? <span class="lkb-s">Puppy extends Dog extends Animal</span></div><div id="ed"></div></div>
            <div class="lkb-row"><span class="lkb-s">object:</span>${chips(CLS.map(c => [c, 'new ' + c + '()']), st.obj, 'obj', 'sq')}<span class="lkb-s">variable type:</span>${chips(['Animal', 'Dog'].map(c => [c, c]), st.stype, 'stype', 'sq')}</div>
            <div class="lkb-row"><span class="lkb-s">call:</span>${chips(METH.map(m => [m, m + '()']), st.call, 'call', 'sq')}<button class="sbtn pri" data-a="go">Call</button></div>
            <div class="lkb-g2" id="mem"></div><div class="lkb-card" id="msg" style="min-height:44px"></div>`);
          const draw = () => {
            ['obj', 'stype', 'call'].forEach(k => el.querySelectorAll(`[data-a^="${k}:"]`).forEach(b => b.classList.toggle('on', b.dataset.a === k + ':' + st[k])));
            el.querySelector('#ed').innerHTML = `<table class="lkb-t"><tr><th>class</th>${METH.map(m => `<th>${m}()</th>`).join('')}</tr>${CLS.map(c => `<tr><td><b>${c}</b></td>${METH.map(m => `<td><label><input type="checkbox" data-a="def:${c}:${m}" ${st.defs[c][m] ? 'checked' : ''}> ${st.defs[c][m] ? (c !== 'Animal' && vtable(st.defs, PAR[c]).some(s => s.m === m) ? 'overrides' : 'defines') : ''}</label></td>`).join('')}</tr>`).join('')}</table>`;
            const vt = vtable(st.defs, st.obj), svt = vtable(st.defs, st.stype), slot = svt.find(s => s.m === st.call), ph = st.ph;
            const hit = slot ? vt[slot.i] : null;
            el.querySelector('#mem').innerHTML = `<div class="lkb-card ${ph === 0 || ph === 1 ? 'act' : ''}"><div class="lkb-h">Object on the heap (${st.obj})</div>
                <div class="lkb-m" style="border:1.5px solid var(--ink3);border-radius:8px;padding:6px;${ph === 1 ? 'background:var(--on-soft)' : ''}">vptr → <b>vtable(${st.obj})</b></div><div class="lkb-m lkb-s" style="border:1.5px solid var(--ink3);border-top:0;border-radius:0 0 8px 8px;padding:4px 6px">fields: name, age …</div>
                <div class="lkb-s" style="margin-top:6px">variable <code>a</code> has type <b>${st.stype}</b> but points here</div></div>
              <div class="lkb-card ${ph >= 2 ? 'act' : ''}"><div class="lkb-h">vtable(${st.obj})</div><table class="lkb-t">${vt.map(s => `<tr style="${hit && s.i === hit.i && ph >= 2 ? 'background:var(--on-soft)' : ''}"><td>[${s.i}]</td><td>${s.m}</td><td class="${s.own ? 'lkb-ok' : ''}">${s.impl}${ph >= 3 && hit && s.i === hit.i ? ' ←' : ''}</td></tr>`).join('')}</table></div>`;
            const msg = el.querySelector('#msg');
            if (!slot) { msg.className = 'lkb-card bad'; msg.innerHTML = `compile error: ${st.stype} has no method <b>${st.call}()</b>. The compiler checks the <i>variable's</i> type, not the object's.`; }
            else { msg.className = 'lkb-card ' + (ph === 4 ? 'ok' : ''); msg.innerHTML = `<span class="lkb-m">a.${st.call}()  compiles to:  <b>call *(a->vptr + ${slot.i} * 8)</b></span><div class="lkb-s">${ph < 0 ? 'Press Call to run it step by step. The slot number ' + slot.i + ' is fixed by the variable type; which function sits there depends on the object.' : ['1. follow the pointer to the object', '2. read its vptr: this is the real class', '3. index slot ' + slot.i + ' (the same slot in every subclass)', '4. jump to the function in that slot'][Math.min(ph, 3)]}${ph === 4 ? `<br><b class="lkb-ok">ran ${hit.impl}()</b>` : ''}</div>`; }
            api.refresh();
          };
          on(api, (a, b) => {
            const [k, v, w] = a.split(':');
            if (k === 'def') { st.defs[v][w] = b.checked ? 1 : 0; if (v === 'Animal') { /* base may define anything */ } st.ph = -1; }
            else if (k === 'go') { T.clear(); st.ph = 0; draw(); T.every(650, () => { st.ph++; draw(); if (st.ph >= 4) T.clear(); }); return; }
            else { st[k] = v; st.ph = -1; T.clear(); }
            draw();
          });
          st.ph = -1; draw();
        },
        code: st => { const vt = vtable(st.defs, st.obj); return codeP('A C++ view of the same thing (real: g++ -O1 -S)', ['struct Animal { virtual const char* speak(); virtual const char* move(); };', 'struct Dog : Animal { const char* speak() override; };', 'const char* call(Animal* a) { return a->speak(); }', '', '; the generated assembly for call():', 'movq (%rdi), %rax     ; rax = a->vptr', 'call *(%rax)          ; call vtable[0]', '', `// vtable(${st.obj}) here: ${vt.map(s => s.impl).join(', ')}`], st.ph >= 1 ? [5, 6] : []); },
        panel: st => { const vt = vtable(st.defs, st.obj); return { title: `vtable(${st.obj})`, rows: vt.map(s => ({ k: `[${s.i}] ${s.m}`, v: s.impl, hl: s.m === st.call })), foot: 'A subclass copies its parent\'s vtable, replaces overridden slots, and appends new methods. That is why slot numbers stay stable.' }; },
      },
      // 4 ──────────────────────────────
      {
        title: 'Static vs dynamic dispatch: the cost', tag: 'Play',
        body: `<p>A <b>static</b> call is a direct jump that the compiler can <b>inline</b>. A <b>dynamic</b> call goes through the vtable: a few extra loads, an indirect jump, and usually <b>no inlining</b>, which costs more than the call itself.</p>
               <p>Try an ahead-of-time compiler versus a JIT that knows how many classes reach this call site.</p>`,
        note: ['Rust makes you choose', '<code>fn f&lt;T: Shape&gt;(x: T)</code> is static (monomorphised); <code>fn f(x: &amp;dyn Shape)</code> is dynamic through a vtable. In C++, <code>final</code> and whole-program knowledge also let compilers devirtualise.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['aot', 'AOT compiler (no profile)'], ['jit', 'JIT (watches the call site)']], st.world, 'world')}
              <label class="slider" id="sl">classes seen at this call site <input type="range" id="nc" min="1" max="6" value="${st.ncls}"><b id="ncv">${st.ncls}</b></label></div>
            <div class="lkb-g2" id="cards"></div><div class="lkb-card" id="loop"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="world:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'world:' + st.world));
            el.querySelector('#ncv').textContent = st.ncls;
            el.querySelector('#sl').style.opacity = st.world === 'jit' ? 1 : .45;
            const C = COSTS[st.world](st.ncls), mx = 5;
            el.querySelector('#cards').innerHTML = [['static', 'Static dispatch', 'ok'], ['dyn', 'Dynamic dispatch', C.dyn.inl ? 'warn' : 'bad']].map(([k, t, cl]) => `<div class="lkb-card ${cl}"><div class="lkb-h">${t}</div><div class="lkb-big">${C[k].c}×</div><div class="lkb-bar" style="margin:6px 0"><i style="width:${C[k].c / mx * 100}%;background:${k === 'dyn' ? 'var(--on)' : 'var(--accent)'}"></i></div><div class="lkb-s">${C[k].note}</div><div class="lkb-m" style="margin-top:4px">inlined: <b>${C[k].inl ? 'yes' : 'no'}</b></div></div>`).join('');
            const n = 1000;
            el.querySelector('#loop').innerHTML = `<div class="lkb-h">A loop calling it ${n.toLocaleString()} times (illustrative cost units)</div><div class="lkb-row lkb-m"><span>static: <b class="lkb-ok">${(C.static.c * n).toLocaleString()}</b></span><span>dynamic: <b class="lkb-or">${(C.dyn.c * n).toLocaleString()}</b></span><span>penalty: <b>${(C.dyn.c / C.static.c).toFixed(1)}×</b></span></div><div class="lkb-s" style="margin-top:4px">Illustrative only: real cost depends on the CPU's branch predictor, whether the vtable is in cache, and what inlining unlocks next (constant folding, dead code removal).</div>`;
            api.refresh();
          };
          on(api, a => { st.world = a.split(':')[1]; draw(); });
          el.querySelector('#nc').oninput = e => { st.ncls = +e.target.value; draw(); };
          draw();
        },
        code: () => codeP('Same call, direct vs through the table (C++, real g++ -O1)', ['const char* direct(Dog* d) { return d->Dog::speak(); }', '//   call Dog::speak      ; known target: can be inlined', 'const char* virt(Animal* a) { return a->speak(); }', '//   movq (%rdi), %rax', '//   call *(%rax)         ; target unknown until run time', '', '// the optimiser trick: "if only Dog exists, a->speak() is Dog::speak()"', '//   (class hierarchy analysis, or a JIT guard on the vptr)'], [1, 3, 4]),
        panel: st => { const C = COSTS[st.world](st.ncls); return { title: 'Why dynamic costs more', rows: [{ k: 'Extra loads', v: '2' }, { k: 'Indirect jump', sub: 'hard to predict', v: 'yes' }, { k: 'Inlining', v: C.dyn.inl ? 'possible' : 'blocked', hl: !C.dyn.inl }], foot: 'The cost is rarely the jump itself: it is the optimisations that inlining would have enabled.' }; },
      },
      // 5 ──────────────────────────────
      {
        title: 'Multiple dispatch (Julia)', tag: 'Concept',
        body: `<p>Class-based languages pick the method from the <b>first argument</b> only (<code>a.collide(b)</code>). <b>Multiple dispatch</b>, the heart of Julia, picks the <b>most specific method for all arguments</b>.</p>
               <p>Turn methods on and off, choose two types, and call <code>collide(a, b)</code>. Switch to single dispatch to see what changes.</p>`,
        note: ['No visitor needed', 'In Java, handling every pair of shapes needs the visitor pattern ("double dispatch"). In Julia you just write the method for that pair. Julia is not installed here, so error text is from memory.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-card"><div class="lkb-h">Type tree: Thing ⊃ Asteroid, Ship ⊃ Shuttle · methods defined (click to toggle)</div><div class="lkb-row">${MD.map((m, i) => `<button class="lkb-chip sq ${st.md[i] ? 'on' : ''}" data-a="m:${i}">collide(::${m[0]}, ::${m[1]})</button>`).join('')}</div></div>
            <div class="lkb-row"><span class="lkb-m">collide(</span>${chips(TT.map(t => [t, t]), st.ma, 'ma', 'sq')}<span class="lkb-m">,</span>${chips(TT.map(t => [t, t]), st.mb, 'mb', 'sq')}<span class="lkb-m">)</span>${chips([['multi', 'multiple dispatch'], ['single', 'single (first arg only)']], st.single ? 'single' : 'multi', 'mode')}</div>
            <div class="lkb-card" id="res"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="m:"]').forEach(b => b.classList.toggle('on', !!st.md[+b.dataset.a.slice(2)]));
            ['ma', 'mb'].forEach(k => el.querySelectorAll(`[data-a^="${k}:"]`).forEach(b => b.classList.toggle('on', b.dataset.a === k + ':' + st[k])));
            el.querySelectorAll('[data-a^="mode:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'mode:' + (st.single ? 'single' : 'multi')));
            const r = mdispatch(st.md, st.ma, st.mb, st.single), res = el.querySelector('#res');
            res.className = 'lkb-card ' + (r.err ? 'bad' : 'ok');
            res.innerHTML = `<div class="lkb-h">${st.single ? 'Single dispatch: only the type of the first argument counts' : 'Multiple dispatch: both runtime types count'}</div>${r.err ? `<div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${esc(r.err)}</div>` : `<div class="lkb-m lkb-b">runs collide(::${r.m[0]}, ::${r.m[1]})</div>${st.single ? '<div class="lkb-s">second argument ignored: a single-dispatch language would need the visitor pattern to react to it</div>' : ''}${r.tie ? '<div class="lkb-s lkb-bd">several methods share this first parameter type; single dispatch cannot tell them apart</div>' : ''}`}<div class="lkb-s" style="margin-top:6px">applicable: ${r.app.map(m => `collide(::${m[0]}, ::${m[1]})`).join(', ') || 'none'}</div>`;
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'm') st.md[+v] = st.md[+v] ? 0 : 1; else if (k === 'mode') st.single = v === 'single'; else st[k] = v; draw(); });
          draw();
        },
        code: () => codeP('Julia (from memory, simplified)', ['abstract type Thing end', 'struct Asteroid <: Thing end', 'abstract type Ship <: Thing end', 'struct Shuttle <: Ship end', '', 'collide(a::Thing,    b::Thing)    = "bump"', 'collide(a::Asteroid, b::Ship)     = "ship destroyed"', 'collide(a::Ship,     b::Asteroid) = "ship destroyed"', '', 'collide(Shuttle(), Asteroid())   # picks the Ship/Asteroid method'], [6, 7, 9], '#'),
        panel: st => { const r = mdispatch(st.md, st.ma, st.mb, st.single); return { title: 'Dispatch', rows: [{ k: 'Arguments', v: st.ma + ', ' + st.mb }, { k: 'Applicable', v: r.app.length }, { k: 'Winner', v: r.m ? `(${r.m[0]}, ${r.m[1]})` : r.err ? 'error' : '-', hl: true }], foot: 'Most specific = at least as specific in every argument. If two candidates each win in a different argument, the call is ambiguous.' }; },
      },
      // 6 ──────────────────────────────
      {
        title: 'Variance: why List&lt;Dog&gt; is not List&lt;Animal&gt;', tag: 'Deep dive',
        body: `<p>If <code>Dog</code> is an <code>Animal</code>, is a <code>List&lt;Dog&gt;</code> a <code>List&lt;Animal&gt;</code>? Not if the list can be <b>written</b>: you could add a Cat. Reading is <b>covariant</b>, writing is <b>contravariant</b>, both together make it <b>invariant</b>. Java arrays cheat, and pay at run time.</p>
               <p>Build a source and a target, and see if the assignment is allowed and what writing a Cat would do.</p>`,
        note: ['Rule of thumb (PECS)', '"Producer extends, consumer super": use <code>? extends T</code> when you only read from a collection, <code>? super T</code> when you only write to it. Function parameters are contravariant, results covariant.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['list', 'List<…>'], ['arr', 'arrays'], ['fn', 'functions']], st.vk, 'vk')}</div>
            <div class="lkb-g2"><div class="lkb-card"><div class="lkb-h">source: the value you have</div><div id="src"></div></div><div class="lkb-card"><div class="lkb-h">target: the variable you assign to</div><div id="tgt"></div></div></div>
            <div class="lkb-card" id="res"></div>`);
          const mk = (side) => {
            const o = st[side], pre = side === 'S' ? 's' : 't', k = st.vk, ch = (key, label) => `<div class="lkb-row" style="margin:3px 0"><span class="lkb-s" style="width:62px">${label}</span>${chips(AN.map(a => [a, a]), o[key], pre + key, 'sq')}</div>`;
            if (k === 'list') return (side === 'T' ? `<div class="lkb-row" style="margin:3px 0"><span class="lkb-s" style="width:62px">wildcard</span>${chips([['none', 'none'], ['ext', '? extends'], ['sup', '? super']], o.w || 'none', pre + 'w', 'sq')}</div>` : '') + ch('a', 'element');
            if (k === 'arr') return ch('a', 'element');
            return ch('p', 'param') + ch('r', 'result');
          };
          const draw = () => {
            el.querySelectorAll('[data-a^="vk:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'vk:' + st.vk));
            el.querySelector('#src').innerHTML = mk('S'); el.querySelector('#tgt').innerHTML = mk('T');
            ['S', 'T'].forEach(sd => { const p = sd.toLowerCase(); ['a', 'p', 'r'].forEach(k => el.querySelectorAll(`[data-a^="${p}${k}:"]`).forEach(b => b.classList.toggle('on', b.dataset.a === p + k + ':' + st[sd][k]))); });
            const S_ = { k: st.vk, a: st.S.a, w: null, p: st.S.p, r: st.S.r }, T_ = { k: st.vk, a: st.T.a, w: st.T.w, p: st.T.p, r: st.T.r };
            const [ok, why] = assignable(S_, T_), w = ok && st.vk !== 'fn' ? writeCat(S_, T_) : null;
            el.querySelector('#res').className = 'lkb-card ' + (ok ? (w && w[0] === 2 ? 'warn' : 'ok') : 'bad');
            el.querySelector('#res').innerHTML = `<div class="lkb-m lkb-b" style="font-size:12.5px;overflow-wrap:anywhere">${esc(tstr(T_))} t = (${esc(tstr(S_))}) s;</div><div style="margin:4px 0"><b class="${ok ? 'lkb-ok' : 'lkb-bd'}">${ok ? 'Allowed' : 'Rejected'}</b>: ${esc(why)}</div>${w ? `<div class="lkb-h" style="margin-top:6px">then t.add(new Cat())</div><div class="${w[0] === 1 ? 'lkb-ok' : w[0] === 2 ? 'lkb-or' : 'lkb-bd'}">${esc(w[1])}</div>` : ''}${st.vk === 'list' && !st.T.w && st.S.a === 'Dog' && st.T.a === 'Animal' ? '<div class="lkb-s" style="margin-top:4px">Real javac: incompatible types: List&lt;Dog&gt; cannot be converted to List&lt;Animal&gt;</div>' : ''}${st.vk === 'arr' && ok && w && w[0] === 2 ? '<div class="lkb-s" style="margin-top:4px">Real java output: java.lang.ArrayStoreException: Cat</div>' : ''}`;
            api.refresh();
          };
          on(api, a => {
            const [k, v] = a.split(':');
            if (k === 'vk') { st.vk = v; }
            else { const side = k[0] === 's' ? 'S' : 'T', key = k.slice(1); st[side][key] = key === 'w' ? (v === 'none' ? null : v) : v; }
            draw();
          });
          draw();
        },
        code: () => codeP('Real Java: arrays are covariant, generics are not', ['Animal[] arr = new Dog[1];       // compiles: arrays are covariant', 'arr[0] = new Cat();             // ArrayStoreException at run time', '', 'List<Dog> dogs = new ArrayList<>();', 'List<Animal> animals = dogs;     // compile error: incompatible types', '', 'List<? extends Animal> ro = dogs;   // ok, but you cannot add to it', 'List<? super Dog> wo = new ArrayList<Animal>();  // ok: you can add Dogs'], [0, 1, 4]),
        panel: st => ({ title: 'Variance', rows: [{ k: 'Read-only producer', sub: 'List<? extends T>', v: 'covariant' }, { k: 'Write-only consumer', sub: 'List<? super T>', v: 'contravariant' }, { k: 'Read + write', sub: 'List<T>', v: 'invariant', hl: true }, { k: 'Function parameter', v: 'contravariant' }, { k: 'Function result', v: 'covariant' }], foot: 'Kotlin and C# declare variance at the type (out T, in T); Java uses wildcards at each use site.' }),
      },
      // 7 ──────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Three questions on polymorphism, implementation and variance.</p>`,
        scene(api) {
          page(api, `<div class="lkb-card ok" style="margin:auto;max-width:540px"><div class="lkb-h">You learned</div><ol style="margin:0;padding-left:20px"><li>Ad hoc, parametric and subtype polymorphism.</li><li>Generics: <b>monomorphise</b>, <b>erase</b> or pass <b>dictionaries</b>.</li><li>A virtual call is: load vptr, index the slot, jump.</li><li>Dynamic dispatch costs mostly by blocking inlining.</li><li>Multiple dispatch chooses by all argument types.</li><li>Invariance protects writes; arrays trade it for convenience.</li></ol></div>`);
        },
        panel: () => ({ title: 'Cheat sheet', rows: [{ k: 'C++ / Rust', v: 'monomorphise' }, { k: 'Java / Kotlin', v: 'erase' }, { k: 'Haskell / Swift', v: 'dictionaries' }, { k: 'vtable', sub: 'per class', v: 'fn pointers' }, { k: 'List<Dog>→List<Animal>', v: 'rejected' }] }),
        quiz: [
          { q: 'In Java, what is true of <code>new ArrayList&lt;String&gt;().getClass() == new ArrayList&lt;Integer&gt;().getClass()</code>?', o: ['false: they are different classes', 'true: type arguments are erased at run time', 'a compile error', 'true only on the JIT'], a: 1, why: 'Java erases generics: both are plain ArrayList at run time. We saw the real output "true".' },
          { q: 'A virtual call <code>a.speak()</code> compiles to roughly:', o: ['A direct jump to Animal.speak', 'Load the object\'s vptr, index the speak slot, indirect call', 'A hash-table lookup by method name on every call', 'A copy of speak() inlined for every subclass'], a: 1, why: 'The slot number is fixed by the variable\'s type; the function in that slot depends on the real object\'s vtable.' },
          { q: 'Why does Java reject <code>List&lt;Animal&gt; l = new ArrayList&lt;Dog&gt;();</code>?', o: ['Dog is not a subtype of Animal', 'You could then add a Cat to a list that really holds Dogs', 'Lists cannot hold subclasses', 'Generics are erased'], a: 1, why: 'Mutable containers are invariant. Arrays are covariant instead, and pay with ArrayStoreException at run time.' },
        ],
      },
    ],
  });
})();
