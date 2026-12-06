// Lesson · oop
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
  // ---------- step 1: methods and the hidden self ----------
  const mkCounter = () => { const C = Function('return class Counter { constructor() { this.n = 0; } inc(k) { this.n += k; return this.n; } }')(); return { C, c: new C() }; };
  const FORMS = {
    py: [['m', 'c.inc(5)', 'Counter.inc(c, 5)', 'The dot call is sugar: Python looks up inc on the class and passes c as the first argument, self.'], ['f', 'Counter.inc(c, 5)', 'Counter.inc(c, 5)', 'Calling the plain function by hand with the object as self: identical result.'], ['b', 'b = c.inc; b(5)', 'bound.__func__(bound.__self__, 5)', 'c.inc is a bound method object: it remembers c, so it still works when called later or elsewhere.']],
    js: [['m', 'c.inc(5)', 'Counter.prototype.inc.call(c, 5)', 'The dot call sets this to c for the duration of the call.'], ['f', 'Counter.prototype.inc.call(c, 5)', 'Counter.prototype.inc.call(c, 5)', 'Calling the function by hand and choosing this explicitly.'], ['d', 'f = c.inc; f(5)', 'f.call(undefined, 5)', 'Detached: no dot, so no receiver. In class code (always strict mode) this is undefined and it fails.'], ['b', 'f = c.inc.bind(c); f(5)', 'bound(5)', 'bind creates a new function with this fixed to c, like Python\'s bound methods.']],
  };
  const PYREAL = ['c.inc(5)            -> 5', 'Counter.inc(c, 5)   -> 10', 'b = c.inc; b(5)     -> 15', "type(b) -> <class 'method'>, b.__self__ is c -> True, b.__func__ is Counter.inc -> True"];

  // ---------- step 2: prototype chain ----------
  const PL = ['obj', 'Dog.prototype', 'Animal.prototype'], PP = ['name', 'speak', 'eat', 'fly', 'toString'];
  const proto0 = () => ({ obj: { name: 1, speak: 0, eat: 0, fly: 0, toString: 0 }, 'Dog.prototype': { name: 0, speak: 1, eat: 0, fly: 0, toString: 0 }, 'Animal.prototype': { name: 0, speak: 0, eat: 1, fly: 0, toString: 0 } });
  function buildChain(M) {
    const A = {}, D = Object.create(A), O = Object.create(D), objs = [O, D, A], names = PL;
    objs.forEach((o, i) => PP.forEach(p => { if (M[names[i]][p]) o[p] = p + ' @ ' + names[i]; }));
    return { O, objs: [...objs, Object.prototype], names: [...names, 'Object.prototype'] };
  }
  function walk(M, prop) {
    const ch = buildChain(M), steps = []; let found = -1;
    for (let i = 0; i < ch.objs.length; i++) { const has = Object.prototype.hasOwnProperty.call(ch.objs[i], prop); steps.push({ lvl: ch.names[i], has }); if (has) { found = i; break; } }
    const v = ch.O[prop];
    return { steps, found, val: typeof v === 'function' ? 'ƒ ' + prop + '() { [native code] }' : v === undefined ? 'undefined' : JSON.stringify(v) };
  }

  // ---------- step 3: inheritance vs composition ----------
  function fragile(kind, baseVer) {
    class Base { constructor() { this.items = []; } add(s) { this.items.push(s); } addAll(c) { if (baseVer === 'loop') for (const s of c) this.add(s); else this.items.push(...c); } }
    let obj;
    if (kind === 'inh') { class Counting extends Base { constructor() { super(); this.count = 0; } add(s) { this.count++; super.add(s); } addAll(c) { this.count += c.length; super.addAll(c); } } obj = new Counting(); }
    else { class Counting { constructor() { this.inner = new Base(); this.count = 0; } add(s) { this.count++; this.inner.add(s); } addAll(c) { this.count += c.length; this.inner.addAll(c); } } obj = new Counting(); }
    obj.addAll(['a', 'b', 'c']);
    return { count: obj.count, size: kind === 'inh' ? obj.items.length : obj.inner.items.length };
  }

  // ---------- step 4: C3 ----------
  const PRE = {
    diamond: 'A()\nB(A)\nC(A)\nD(B, C)', diamond2: 'A()\nB(A)\nC(A)\nD(C, B)', mixin: 'Base()\nLog(Base)\nCache(Base)\nNet(Base)\nApp(Log, Cache, Net)',
    classic: 'O()\nA(O)\nB(O)\nC(O)\nD(O)\nE(O)\nK1(A, B, C)\nK2(D, B, E)\nK3(D, A)\nZ(K1, K2, K3)', bad: 'A()\nB()\nX(A, B)\nY(B, A)\nZ(X, Y)',
  };
  const PYMRO = { diamond: { D: 'D B C A' }, diamond2: { D: 'D C B A' }, mixin: { App: 'App Log Cache Net Base' }, classic: { Z: 'Z K1 K2 K3 D A B C E O' }, bad: { X: 'X A B', Y: 'Y B A', Z: 'ERR' } };
  const parse = txt => { const H = {}, order = []; txt.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => { const m = l.match(/^(\w+)\s*\(([^)]*)\)$/); if (m) { H[m[1]] = m[2].split(',').map(s => s.trim()).filter(Boolean); order.push(m[1]); } }); return { H, order }; };
  function c3(H, name, steps, depth = 0) {
    if (!H[name]) throw new Error('unknown class ' + name);
    if (depth > 30) throw new Error('cycle in hierarchy');
    const ls = H[name].map(b => c3(H, b, null, depth + 1)), seqs = [...ls.map(l => l.slice()), H[name].slice()], out = [name];
    while (true) {
      const live = seqs.filter(s => s.length); if (!live.length) break;
      let pick = null;
      for (const s of live) { const h = s[0]; const bad = live.find(t => t.indexOf(h) > 0); if (steps) steps.push({ lists: live.map(x => x.slice()), head: h, ok: !bad, why: bad ? `${h} is in the tail of [${bad.join(', ')}]` : 'not in any tail' }); if (!bad) { pick = h; break; } }
      if (!pick) { throw new Error('Cannot create a consistent method resolution order (MRO) for bases ' + live.map(s => s[0]).join(', ')); }
      out.push(pick); seqs.forEach(s => { if (s[0] === pick) s.shift(); });
    }
    return out;
  }

  // ---------- step 5: encapsulation ----------
  const ENC = {
    java: { name: 'Java', code: ['class Account {', '  private int balance = 42;', '  int peek() { return balance; }', '}'], tries: [['a.balance', 'outside the class', 'bad', 'B.java:2: error: balance has private access in Account', 'real javac output'], ['reflection', 'setAccessible(true)', 'ok', '42', 'real java output: reflection breaks in, unless the module system seals it'], ['a.peek()', 'a public method', 'ok', '42', 'the intended way']] },
    py: { name: 'Python', code: ['class Account:', '    def __init__(self):', '        self._bal = 5        # convention: "please don\'t"', '        self.__secret = 42   # name-mangled'], tries: [['a._bal', 'single underscore', 'ok', '5', 'real python output: nothing stops you; it is a convention'], ['a.__secret', 'double underscore', 'bad', "AttributeError: 'Account' object has no attribute '__secret'", 'real python output: the name was mangled'], ['a._Account__secret', 'the mangled name', 'ok', '42', 'real python output: mangling prevents accidents, not access']] },
    js: { name: 'JavaScript', code: ['class Account {', '  #balance = 42;          // truly private field', '  peek() { return this.#balance; }', '}'], tries: [['a.#balance', 'outside the class', 'live', "class Account { #balance = 42 }  const a = new Account(); return a.#balance", ''], ['a["#balance"]', 'as a string key', 'live', "class Account { #balance = 42 }  const a = new Account(); return a['#balance']", ''], ['a.peek()', 'a public method', 'live', "class Account { #balance = 42; peek() { return this.#balance } }  const a = new Account(); return a.peek()", '']] },
    rust: { name: 'Rust', code: ['mod bank {', '    pub struct Account { balance: i32 }   // field is private', '    impl Account { pub fn new() -> Self { Account { balance: 42 } } }', '}'], tries: [['a.balance', 'from outside the module', 'bad', 'error[E0616]: field `balance` of struct `Account` is private', 'rustc is not installed here: message from memory'], ['same module', 'code inside mod bank', 'ok', 'allowed: privacy is per module, not per type', 'by the language rules'], ['reflection', 'no such thing', 'bad', 'there is no runtime reflection to break in', 'Rust types are erased at run time']] },
  };

  // ---------- step 6: go / rust ----------
  const DES = {
    py: { name: 'Python', code: o => ['class Base:', '    def name(self): return "base"', '    def hello(self): return "hello from " + self.name()', 'class Derived(Base):', ...(o ? ['    def name(self): return "derived"'] : ['    pass']), 'print(Derived().hello())'], out: o => o ? 'hello from derived' : 'hello from base', real: 'real CPython 3.13 output', why: 'self is the real object, so self.name() finds the override.' },
    java: { name: 'Java', code: o => ['class Base { String name() { return "base"; }', '  String hello() { return "hello from " + name(); } }', 'class Derived extends Base {', ...(o ? ['  @Override String name() { return "derived"; }'] : []), '}', 'System.out.println(new Derived().hello());'], out: o => o ? 'hello from derived' : 'hello from base', real: 'real java output', why: 'Virtual dispatch: this.name() goes through the vtable of the real class.' },
    go: { name: 'Go', code: o => ['type Base struct{}', 'func (Base) Name() string    { return "base" }', 'func (b Base) Hello() string { return "hello from " + b.Name() }', 'type Derived struct{ Base }   // embedding', ...(o ? ['func (Derived) Name() string { return "derived" }'] : []), 'fmt.Println(Derived{}.Hello())'], out: () => 'hello from base', real: 'real go output (the same either way)', why: 'Embedding is composition with shortcuts. Hello was written with receiver Base, so b.Name() can only mean Base.Name. There is no late binding to the outer type.' },
    rust: { name: 'Rust', code: o => ['trait Named {', '    fn name(&self) -> String { "base".into() }', '    fn hello(&self) -> String { format!("hello from {}", self.name()) }', '}', 'struct Derived;', o ? 'impl Named for Derived { fn name(&self) -> String { "derived".into() } }' : 'impl Named for Derived {}', 'println!("{}", Derived.hello());'], out: o => o ? 'hello from derived' : 'hello from base', real: 'rustc is not installed here: written by hand, simplified', why: 'No inheritance: a trait provides default methods, and self is the implementing type, so self.name() dispatches to the impl.' },
  };

  Course.register({
    id: 'oop',
    state: () => ({
      lang: 'py', log: [], cobj: null, sel: null,
      M: proto0(), prop: 'speak', pw: null,
      fk: 'inh', fv: 'loop', fres: null,
      pre: 'diamond', htxt: PRE.diamond, tgt: 'D', c3r: null,
      el: 'java', et: null, elive: null,
      dl: 'py', dov: true,
    }),
    steps: [
      // 1 ──────────────────────────────
      {
        title: 'An object is data plus behaviour', tag: 'Concept',
        body: `<p>An <b>object</b> bundles data with the functions that act on it. But <code>c.inc(5)</code> is not magic: it is an ordinary function call with the object passed as a <b>hidden first argument</b>, called <code>self</code> in Python and <code>this</code> in JavaScript.</p>
               <p>Run the same call written different ways. JavaScript runs live in your browser; Python lines are real CPython 3.13 output.</p>`,
        note: ['Why Python spells it out', 'Python makes the hidden argument visible in <code>def inc(self, k)</code>. JavaScript hides it, which is why <code>const f = c.inc; f(5)</code> loses the object there but works in Python.'],
        scene(api) {
          const st = api.st;
          if (!st.cobj) st.cobj = mkCounter();
          const el = page(api, `<div class="lkb-row">${chips([['py', 'Python'], ['js', 'JavaScript']], st.lang, 'lang')}<button class="sbtn" data-a="rs">Reset object</button></div>
            <div class="lkb-g2"><div class="lkb-card" id="obj"></div><div class="lkb-card"><div class="lkb-h">Class</div><pre class="lkb-pre" id="cls"></pre></div></div>
            <div class="lkb-card"><div class="lkb-h">Run it</div><div class="lkb-row" id="forms"></div><div id="exp" class="lkb-s" style="margin-top:6px;min-height:36px"></div></div>
            <div class="lkb-card" id="logc" style="flex:1;min-height:70px"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="lang:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'lang:' + st.lang));
            const c = st.cobj.c;
            el.querySelector('#obj').innerHTML = `<div class="lkb-h">The object c (on the heap)</div><div class="lkb-m" style="border:1.5px solid var(--ink3);border-radius:8px;padding:8px">n = <b class="lkb-big lkb-pop" key="${c.n}">${c.n}</b></div><div class="lkb-s" style="margin-top:4px">${st.lang === 'py' ? 'its class is <code>Counter</code>' : 'its prototype is <code>Counter.prototype</code>'}</div>`;
            el.querySelector('#cls').innerHTML = st.lang === 'py' ? hi('class Counter:\n    def __init__(self): self.n = 0\n    def inc(self, k):\n        self.n += k\n        return self.n', '#') : hi('class Counter {\n  constructor() { this.n = 0; }\n  inc(k) { this.n += k; return this.n; }\n}');
            el.querySelector('#forms').innerHTML = FORMS[st.lang].map(f => `<button class="lkb-chip sq ${st.sel === f[0] ? 'on' : ''}" data-a="run:${f[0]}">${esc(f[1])}</button>`).join('');
            const f = FORMS[st.lang].find(x => x[0] === st.sel);
            el.querySelector('#exp').innerHTML = f ? `<b>Same as:</b> <code>${esc(f[2])}</code><br>${esc(f[3])}` : 'Pick a form to run.';
            el.querySelector('#logc').innerHTML = `<div class="lkb-h">Output</div><div class="lkb-m" style="font-size:12px">${st.log.map(l => `<div class="${l.err ? 'lkb-bd' : ''}">${esc(l.t)}</div>`).join('') || '<span class="lkb-s">nothing yet</span>'}</div>${st.lang === 'py' ? '<div class="lkb-s" style="margin-top:6px">Python lines match the real run: ' + esc(PYREAL.join(' | ')) + '</div>' : ''}`;
            api.refresh();
          };
          const run = k => {
            const { C, c } = st.cobj; st.sel = k; let t, err = 0;
            try {
              if (st.lang === 'py') { if (k === 'b') { const b = c.inc.bind(c); t = `b = c.inc; b(5)  ->  ${b(5)}`; } else if (k === 'f') t = `Counter.inc(c, 5)  ->  ${C.prototype.inc.call(c, 5)}`; else t = `c.inc(5)  ->  ${c.inc(5)}`; }
              else if (k === 'd') { const f = c.inc; t = 'f(5) -> ' + f(5); }
              else if (k === 'b') { const f = c.inc.bind(c); t = `f = c.inc.bind(c); f(5)  ->  ${f(5)}`; }
              else if (k === 'f') t = `Counter.prototype.inc.call(c, 5)  ->  ${C.prototype.inc.call(c, 5)}`;
              else t = `c.inc(5)  ->  ${c.inc(5)}`;
            } catch (e) { t = 'f(5)  ->  ' + e.name + ': ' + e.message; err = 1; }
            st.log.unshift({ t, err }); st.log.length = Math.min(st.log.length, 6);
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'lang') { st.lang = v; st.sel = null; st.log = []; st.cobj = mkCounter(); } else if (k === 'rs') { st.cobj = mkCounter(); st.log = []; } else if (k === 'run') run(v); draw(); });
          draw();
        },
        code: st => st.lang === 'py' ? codeP('Python: the same call, three spellings (real run)', ['c = Counter()', 'c.inc(5)            # 5', 'Counter.inc(c, 5)   # 10', 'b = c.inc; b(5)     # 15', 'type(b)             # <class \'method\'>', 'b.__self__ is c     # True', 'b.__func__ is Counter.inc   # True'], [1, 2, 3], '#') : codeP('JavaScript: this depends on how you call', ['const c = new Counter()', 'c.inc(5)                      // this = c', 'const f = c.inc; f(5)         // this = undefined', '// TypeError: Cannot read properties of undefined (reading \'n\')', 'const g = c.inc.bind(c); g(5) // this fixed to c'], [1, 2, 3]),
        panel: st => ({ title: 'Method call = function call', rows: [{ k: 'c.inc(5)', v: 'inc(c, 5)', hl: true }, { k: 'Hidden argument', v: st.lang === 'py' ? 'self' : 'this' }, { k: 'Bound method', sub: st.lang === 'py' ? 'automatic' : 'via bind', v: 'remembers c' }, { k: 'Value of c.n', v: st.cobj ? st.cobj.c.n : 0 }], foot: 'Every object-oriented call is some way of choosing the function and passing the receiver.' }),
      },
      // 2 ──────────────────────────────
      {
        title: 'Prototype chains: classes without classes', tag: 'Play',
        body: `<p>JavaScript has no class templates underneath: every object points to a <b>prototype</b> object, and <code>obj.x</code> <b>walks up that chain</b> until it finds <code>x</code> or reaches the end. <code>class</code> is just syntax over this.</p>
               <p>Tick where each property lives (the chain is built with real <code>Object.create</code>), pick one to look up, and watch where the walk stops.</p>`,
        note: ['Writes are different', 'Reading walks the chain; <i>writing</i> <code>obj.x = 1</code> always creates an own property on <code>obj</code>, <b>shadowing</b> anything above. Tick <code>obj</code> to see it.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-card"><div class="lkb-h">Where does each property live? (the chain is obj → Dog.prototype → Animal.prototype → Object.prototype → null)</div><div id="mx"></div></div>
            <div class="lkb-row"><span class="lkb-m">obj.</span>${chips(PP.map(p => [p, p]), st.prop, 'prop', 'sq')}<span class="lkb-s">← look this up</span></div>
            <div class="lkb-card" id="walk"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="prop:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'prop:' + st.prop));
            el.querySelector('#mx').innerHTML = `<table class="lkb-t"><tr><th>level</th>${PP.map(p => `<th>${p}</th>`).join('')}</tr>${PL.map(l => `<tr><td><b>${l}</b></td>${PP.map(p => `<td><input type="checkbox" data-a="cell:${l}:${p}" ${st.M[l][p] ? 'checked' : ''}></td>`).join('')}</tr>`).join('')}<tr><td><b>Object.prototype</b></td>${PP.map(p => `<td>${p === 'toString' ? '<span class="lkb-ok">built in</span>' : '·'}</td>`).join('')}</tr></table>`;
            const w = walk(st.M, st.prop);
            el.querySelector('#walk').className = 'lkb-card ' + (w.found >= 0 ? 'ok' : 'bad');
            el.querySelector('#walk').innerHTML = `<div class="lkb-h">Lookup of obj.${st.prop}</div><div class="lkb-row" style="flex-wrap:nowrap;gap:4px">${w.steps.map(s => `<div class="lkb-card ${s.has ? 'act' : ''}" style="flex:1;padding:6px;text-align:center"><div class="lkb-s" style="font-size:11px">${s.lvl}</div><b class="${s.has ? 'lkb-ok' : 'lkb-bd'}">${s.has ? 'found ✓' : 'miss ✗'}</b></div>`).join('<span style="align-self:center">→</span>')}${w.found < 0 ? '<span style="align-self:center">→ null</span><div class="lkb-card" style="flex:1;padding:6px;text-align:center"><b class="lkb-bd">end</b></div>' : ''}</div>
              <div class="lkb-m" style="margin-top:6px">result: <b>${esc(w.val)}</b> <span class="lkb-s">${w.found >= 0 ? `(${w.steps.length} level${w.steps.length > 1 ? 's' : ''} checked)` : '(the whole chain was searched)'}</span></div>`;
            api.refresh();
          };
          on(api, (a, b) => { const [k, v, w] = a.split(':'); if (k === 'prop') st.prop = v; if (k === 'cell') st.M[v][w] = b.checked ? 1 : 0; draw(); });
          draw();
        },
        code: () => codeP('class is syntax over prototypes (real JS)', ['class Animal { eat() {} }', 'class Dog extends Animal { speak() {} }', '// roughly the same thing, by hand:', 'function Animal() {}', 'Animal.prototype.eat = function () {}', 'function Dog() {}', 'Dog.prototype = Object.create(Animal.prototype)', 'Dog.prototype.speak = function () {}', 'new Dog().eat()   // found two levels up'], [6, 8]),
        panel: () => { let r; try { r = Function('class Animal{} class Dog extends Animal{} const d = new Dog(); return [typeof Dog, Object.getPrototypeOf(Dog.prototype) === Animal.prototype, Object.getPrototypeOf(d) === Dog.prototype, d instanceof Animal]')(); } catch (e) { r = ['?', '?', '?', '?']; } return { title: 'Checked live in your browser', rows: [{ k: 'typeof Dog', v: r[0] }, { k: 'Dog.prototype\'s proto is Animal.prototype', v: String(r[1]) }, { k: 'd\'s proto is Dog.prototype', v: String(r[2]) }, { k: 'd instanceof Animal', v: String(r[3]) }], foot: 'A class is a function; instanceof just walks the prototype chain looking for the constructor\'s prototype.' }; },
      },
      // 3 ──────────────────────────────
      {
        title: 'Inheritance vs composition', tag: 'Play',
        body: `<p>Inheritance couples a subclass to the <b>implementation</b> of its parent, not just its interface: the <b>fragile base class</b> problem. A set that counts adds overrides <code>add</code> and <code>addAll</code>. Does the count stay right if the base class changes how <code>addAll</code> works?</p>
               <p>Flip between the two designs and the two base versions, then add 3 items.</p>`,
        note: ['Famous example', 'This is the <code>InstrumentedHashSet</code> from Joshua Bloch\'s <i>Effective Java</i>, which recommends "favour composition over inheritance". The Java version really prints 6 for 3 items.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row"><span class="lkb-s">design:</span>${chips([['inh', 'inheritance: Counting extends Base'], ['comp', 'composition: Counting has a Base']], st.fk, 'fk')}</div>
            <div class="lkb-row"><span class="lkb-s">base class version:</span>${chips([['loop', 'v1: addAll calls add() in a loop'], ['bulk', 'v2: addAll copies in bulk']], st.fv, 'fv')}</div>
            <div class="lkb-row"><button class="sbtn pri" data-a="run">addAll(["a", "b", "c"])</button></div><div class="lkb-card" id="res"></div><div class="lkb-card"><div class="lkb-h">The two classes</div><pre class="lkb-pre" id="src"></pre></div>`);
          const draw = () => {
            ['fk', 'fv'].forEach(k => el.querySelectorAll(`[data-a^="${k}:"]`).forEach(b => b.classList.toggle('on', b.dataset.a === k + ':' + st[k])));
            const r = st.fres, res = el.querySelector('#res');
            res.className = 'lkb-card ' + (r ? (r.count === 3 ? 'ok' : 'bad') : '');
            res.innerHTML = r ? `<div class="lkb-h">Result</div><div class="lkb-big ${r.count === 3 ? 'lkb-ok' : 'lkb-bd'}">count = ${r.count}</div><div class="lkb-s">${r.count === 3 ? 'Correct: 3 items added, 3 counted.' : 'Wrong: 3 items added but counted twice. addAll counted them, then super.addAll called add(), which counted them again.'}</div>${st.fk === 'inh' && st.fv === 'loop' ? '<div class="lkb-s">Real Java run of this exact design: 6</div>' : ''}` : '<span class="lkb-s">Press the button.</span>';
            el.querySelector('#src').innerHTML = hi(st.fk === 'inh' ? 'class Counting extends Base {\n  add(s)    { count++; super.add(s); }\n  addAll(c) { count += c.size(); super.addAll(c); }\n}   // depends on HOW Base.addAll works' : 'class Counting {\n  private final Base inner = new Base();\n  add(s)    { count++; inner.add(s); }\n  addAll(c) { count += c.size(); inner.addAll(c); }\n}   // inner.addAll calling inner.add never reaches us');
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'fk') { st.fk = v; st.fres = null; } if (k === 'fv') { st.fv = v; st.fres = null; } if (a === 'run') st.fres = fragile(st.fk, st.fv); draw(); });
          draw();
        },
        code: st => codeP('Real Java (prints 6)', ['class Base { int adds = 0; void add(String s) { adds++; }', '  void addAll(Collection<String> c) { for (String s : c) add(s); } }', 'class Counting extends Base { int count = 0;', '  @Override void add(String s) { count++; super.add(s); }', '  @Override void addAll(Collection<String> c) {', '    count += c.size(); super.addAll(c);   // calls OUR add() again', '  } }', '// new Counting().addAll(List.of("a","b","c")) -> count == 6'], [5, 7]),
        panel: st => ({ title: 'Coupling', rows: [{ k: 'Inheritance', sub: 'depends on parent internals', v: 'tight', hl: st.fk === 'inh' }, { k: 'Composition', sub: 'depends on parent interface', v: 'loose', hl: st.fk === 'comp' }, { k: 'Last result', v: st.fres ? String(st.fres.count) : '-' }], foot: 'Rule of thumb: inherit only when the parent was designed for it, or use "final" and interfaces. Otherwise hold the other object and forward calls to it.' }),
      },
      // 4 ──────────────────────────────
      {
        title: 'Multiple inheritance and C3', tag: 'Play',
        body: `<p>With several parents, which method wins? Python computes a <b>method resolution order</b> with the <b>C3 linearisation</b>: merge the parents' orders so that every class comes before its parents and local order is kept. If that is impossible, the class cannot be created.</p>
               <p>Edit the hierarchy (one class per line), pick a class and run the real algorithm. Presets match CPython's <code>__mro__</code>.</p>`,
        note: ['Cooperative super()', 'In Python, <code>super()</code> does not mean "my parent": it means "the next class in the MRO of the object". That is how the diamond calls every class exactly once.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips(Object.keys(PRE).map(k => [k, k]), st.pre, 'pre', 'sq')}</div>
            <div class="lkb-g2" style="grid-template-columns:1fr 1.3fr"><div class="lkb-card"><div class="lkb-h">hierarchy: Class(Parent, …)</div><textarea class="lkb-in" id="h" rows="8" spellcheck="false"></textarea>
              <div class="lkb-row" style="margin-top:6px"><span class="lkb-s">linearise:</span><span id="tg"></span></div></div><div class="lkb-card" id="out" style="min-height:200px"></div></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="pre:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'pre:' + st.pre));
            const P = parse(st.htxt);
            if (!P.H[st.tgt]) st.tgt = P.order[P.order.length - 1];
            el.querySelector('#tg').innerHTML = P.order.map(k => `<button class="lkb-chip sq ${k === st.tgt ? 'on' : ''}" data-a="tgt:${k}">${k}</button>`).join('');
            const steps = []; let mro, err = null;
            try { mro = c3(P.H, st.tgt, steps); } catch (e) { err = e.message; }
            const ref = PYMRO[st.pre] && PYMRO[st.pre][st.tgt] && st.htxt === PRE[st.pre] ? PYMRO[st.pre][st.tgt] : null;
            const mine = err ? 'ERR' : mro.join(' ');
            const out = el.querySelector('#out');
            const part1 = `<div class="lkb-h">C3 merge for ${st.tgt}</div>` + steps.slice(0, 14).map(s => `<div class="lkb-m" style="font-size:11.5px">${s.lists.map(l => '[' + l.join(' ') + ']').join(' ')} → try <b>${s.head}</b>: <span class="${s.ok ? 'lkb-ok' : 'lkb-bd'}">${s.ok ? 'take it' : 'skip, ' + esc(s.why)}</span></div>`).join('') + (steps.length > 14 ? '<div class="lkb-s">… more steps</div>' : '') ;
            const part2 = `<div class="lkb-card ${err ? 'bad' : 'ok'}" style="margin-bottom:8px">${err ? `<b>${esc(err)}</b>` : `MRO: <b class="lkb-m">${mro.join(' → ')}</b>${st.tgt && mro.length ? `<div class="lkb-s">calling m() on a ${st.tgt}, with every class calling super().m(), runs: ${mro.join(' ')}</div>` : ''}`}${ref ? `<div class="lkb-s" style="margin-top:4px">CPython 3.13 says: ${ref === 'ERR' ? 'TypeError: Cannot create a consistent method resolution order (MRO) for bases A, B' : ref + ' (object)'} <b class="${ref === mine ? 'lkb-ok' : 'lkb-bd'}">${ref === mine ? '✓ match' : '✗ differs'}</b></div>` : '<div class="lkb-s" style="margin-top:4px">custom hierarchy: no CPython reference captured</div>'}</div>`;
            out.innerHTML = part2 + part1;
            el.querySelector('#h').value = st.htxt; api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'pre') { st.pre = v; st.htxt = PRE[v]; const P = parse(st.htxt); st.tgt = P.order[P.order.length - 1]; } if (k === 'tgt') st.tgt = v; draw(); });
          el.querySelector('#h').addEventListener('input', e => { st.htxt = e.target.value; const sv = e.target.selectionStart; draw(); const h = el.querySelector('#h'); h.focus(); h.setSelectionRange(sv, sv); });
          draw();
        },
        code: () => codeP('C3 in a few lines (the algorithm used here)', ['def c3(cls):', '  seqs = [c3(b) for b in cls.bases] + [list(cls.bases)]', '  out = [cls]', '  while any(seqs):', '    for s in (x for x in seqs if x):', '      head = s[0]', '      # a good head is in no other list\'s tail', '      if all(head not in t[1:] for t in seqs if t): break', '    else: raise TypeError("inconsistent MRO")', '    out.append(head)', '    for t in seqs:', '      if t and t[0] == head: t.pop(0)', '  return out'], [6, 7, 8]),
        panel: st => { const P = parse(st.htxt); let m = '-'; try { m = c3(P.H, st.tgt).join(' ').slice(0, 24); } catch (e) { m = 'inconsistent'; } return { title: 'Result', rows: [{ k: 'Class', v: st.tgt }, { k: 'MRO', v: m, hl: true }, { k: 'Classes', v: P.order.length }], foot: 'Java, C# and Swift allow multiple <i>interfaces</i> but one parent class, mostly to avoid this ambiguity. C++ allows both and needs "virtual inheritance" for diamonds.' }; },
      },
      // 5 ──────────────────────────────
      {
        title: 'Encapsulation: who enforces it?', tag: 'Play',
        body: `<p><b>Encapsulation</b> hides internal state behind a public interface so it can change safely. Languages enforce it very differently: Java and Rust at <b>compile time</b>, JavaScript with true <b>private fields</b>, Python only by <b>convention</b> and name mangling.</p>
               <p>Pick a language and try to reach the secret.</p>`,
        note: ['Convention is a design choice', 'Python\'s motto is "we are all consenting adults here": the underscore says "internal", and tools and reviews do the policing. JavaScript\'s <code>#field</code> is enforced by the engine itself.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips(Object.entries(ENC).map(([k, v]) => [k, v.name]), st.el, 'el')}</div>
            <div class="lkb-card"><div class="lkb-h">The class</div><pre class="lkb-pre" id="cd"></pre></div>
            <div class="lkb-card"><div class="lkb-h">Try to get at the secret</div><div class="lkb-row" id="tr"></div></div><div class="lkb-card" id="res" style="min-height:70px"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="el:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'el:' + st.el));
            const E = ENC[st.el];
            el.querySelector('#cd').innerHTML = E.code.map(l => hi(l, st.el === 'py' ? '#' : '//')).join('\n');
            el.querySelector('#tr').innerHTML = E.tries.map((t, i) => `<button class="lkb-chip sq ${st.et === i ? 'on' : ''}" data-a="try:${i}"><span style="font-weight:800">${esc(t[0])}</span> <span style="font-weight:500;opacity:.8">${esc(t[1])}</span></button>`).join('');
            const res = el.querySelector('#res'), t = E.tries[st.et];
            if (!t) { res.className = 'lkb-card'; res.innerHTML = '<span class="lkb-s">Pick an attempt.</span>'; }
            else {
              let kind = t[2], text = t[3], note = t[4];
              if (kind === 'live') { try { const v = Function('"use strict"; ' + t[3])(); text = String(v); kind = 'ok'; note = 'computed live in your browser'; } catch (e) { text = e.name + ': ' + e.message; kind = 'bad'; note = 'computed live in your browser: the engine refuses even to parse it'; } }
              res.className = 'lkb-card ' + (kind === 'ok' ? 'ok' : 'bad');
              res.innerHTML = `<div class="lkb-h">${kind === 'ok' ? 'It works' : 'Blocked'}</div><div class="lkb-m" style="font-size:12.5px;overflow-wrap:anywhere">${esc(text)}</div><div class="lkb-s" style="margin-top:4px">${esc(note)}</div>`;
            }
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'el') { st.el = v; st.et = null; } if (k === 'try') st.et = +v; draw(); });
          draw();
        },
        code: st => codeP(ENC[st.el].name + ': the declaration', ENC[st.el].code, [1], st.el === 'py' ? '#' : '//'),
        panel: () => ({ title: 'Who checks', rows: [{ k: 'Java private', sub: 'javac + JVM', v: 'compile time' }, { k: 'Rust privacy', sub: 'per module', v: 'compile time' }, { k: 'JS #field', sub: 'engine', v: 'truly hidden' }, { k: 'Python _x / __x', sub: 'convention', v: 'not enforced', hl: true }], foot: 'Rust draws the boundary at the module, not the type: code in the same module may touch private fields.' }),
      },
      // 6 ──────────────────────────────
      {
        title: 'Why Go and Rust have no inheritance', tag: 'Deep dive',
        body: `<p>Inheritance bundles three things: <b>reuse code</b>, <b>substitute types</b> and <b>share state layout</b>. Go and Rust split them: interfaces/traits for substitution, embedding or composition for reuse. Same program, four languages: does the parent's <code>hello()</code> see the child's override?</p>
               <p>Switch language and toggle the override.</p>`,
        note: ['Designed on purpose', 'Go\'s FAQ explains that it uses composition and interfaces instead of type hierarchies. Rust likewise has traits (with default methods) but no struct inheritance. Both avoid the fragile base class.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips(Object.entries(DES).map(([k, v]) => [k, v.name]), st.dl, 'dl')}<label class="lkb-chip sq" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-a="ov" ${st.dov ? 'checked' : ''}> Derived overrides name()</label></div>
            <div class="lkb-card"><div class="lkb-h" id="ch"></div><pre class="lkb-pre" id="cd"></pre></div>
            <div class="lkb-card" id="res"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="dl:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'dl:' + st.dl));
            const D = DES[st.dl];
            el.querySelector('#ch').textContent = D.name + ' source';
            el.querySelector('#cd').innerHTML = D.code(st.dov).map(l => hi(l, st.dl === 'py' ? '#' : '//')).join('\n');
            const o = D.out(st.dov), derived = o.includes('derived');
            el.querySelector('#res').className = 'lkb-card ' + (derived ? 'ok' : 'warn');
            el.querySelector('#res').innerHTML = `<div class="lkb-h">Output</div><div class="lkb-big" style="font-size:18px">${o}</div><div class="lkb-s">${D.real}</div><div style="margin-top:6px">${D.why}</div>`;
            api.refresh();
          };
          on(api, (a, b) => { const [k, v] = a.split(':'); if (k === 'dl') st.dl = v; if (k === 'ov') st.dov = b.checked; draw(); });
          draw();
        },
        code: st => codeP(DES[st.dl].name, DES[st.dl].code(st.dov), [], st.dl === 'py' ? '#' : '//'),
        panel: () => ({ title: 'What replaces inheritance', rows: [{ k: 'Reuse code', sub: 'Go embedding, Rust default methods', v: 'delegate' }, { k: 'Substitute types', sub: 'interface / trait', v: 'polymorphism' }, { k: 'Share state', sub: 'a field that holds the other struct', v: 'composition' }, { k: 'Late-bound self', sub: 'Go: no. Rust trait: yes', v: 'differs', hl: true }], foot: 'Go\'s embedding forwards calls but the embedded value never knows it is embedded. That avoids the fragile base class but removes "template method" overrides.' }),
      },
      // 7 ──────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Three questions on methods, prototypes and inheritance.</p>`,
        scene(api) {
          page(api, `<div class="lkb-card ok" style="margin:auto;max-width:540px"><div class="lkb-h">You learned</div><ol style="margin:0;padding-left:20px"><li>A method call is a function call with a <b>hidden receiver</b>.</li><li>JS lookup walks the <b>prototype chain</b>; <code>class</code> is syntax over it.</li><li><b>Fragile base class</b>: subclasses depend on parent internals; composition does not.</li><li><b>C3</b> linearises multiple inheritance; <code>super()</code> follows the MRO.</li><li>Encapsulation is enforced by compilers, engines, or only by convention.</li><li>Go and Rust split inheritance into interfaces/traits and composition.</li></ol></div>`);
        },
        panel: () => ({ title: 'Cheat sheet', rows: [{ k: 'self / this', v: 'hidden arg' }, { k: 'Lookup', v: 'prototype chain' }, { k: 'Python MRO', v: 'C3' }, { k: 'JS #x', v: 'engine-enforced' }, { k: 'Go', v: 'embed + interface' }] }),
        quiz: [
          { q: 'In JavaScript, <code>const f = c.inc; f(5)</code> inside a class method fails because:', o: ['inc is private', 'f is called with no receiver, so this is undefined', 'f is a different function from c.inc', 'JavaScript methods cannot be copied'], a: 1, why: 'The dot supplies the receiver. Detached from c, this is undefined in class (strict) code. Use bind or an arrow function.' },
          { q: 'Why does the Counting subclass that overrides both add() and addAll() report 6 for 3 items in Java?', o: ['Java counts each item twice by design', 'super.addAll() calls the overridden add(), which counts again', 'The base class has a bug', 'List.of adds duplicates'], a: 1, why: 'Fragile base class: the subclass is correct only for one particular implementation of the parent. Composition avoids it.' },
          { q: 'Why does Go print "hello from base" even when Derived defines its own Name()?', o: ['Go ignores methods with the same name', 'Embedding is composition: Base.Hello only knows about Base', 'Go has virtual methods but they are off by default', 'It is a bug in the Go compiler'], a: 1, why: 'There is no late binding of the embedded type to the outer type, so b.Name() inside Hello is Base.Name.' },
        ],
      },
    ],
  });
})();
