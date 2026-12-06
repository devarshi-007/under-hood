// Lesson · typesys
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
  // ---------- step 1: the 2x2 map ----------
  const LANGS = {
    C: { st: 1, sg: 0, x: .82, y: .22, why: ['Static: every variable has a type fixed at compile time.', 'Weak: ints, floats, chars and pointers convert freely, and a cast can reinterpret any bytes.'] },
    Python: { st: 0, sg: 1, x: .2, y: .8, why: ['Dynamic: types belong to values and are checked when the code runs.', 'Strong: "5" + 2 is a TypeError, not 52.'] },
    JavaScript: { st: 0, sg: 0, x: .2, y: .2, why: ['Dynamic: types are checked at run time.', 'Weak: "5" - 2 is 3 and [] + {} is a string. The engine coerces for you.'] },
    Java: { st: 1, sg: 1, x: .72, y: .7, why: ['Static: javac checks types before the program runs.', 'Strong: no implicit string-to-number; a bad cast fails with ClassCastException.'] },
    Go: { st: 1, sg: 1, x: .78, y: .8, why: ['Static: checked at compile time.', 'Strong: even int and int64 will not mix without an explicit conversion.'] },
    Rust: { st: 1, sg: 1, x: .9, y: .9, why: ['Static: checked at compile time.', 'Strong: no implicit numeric conversions at all; unsafe is explicit.'] },
    TypeScript: { st: 1, sg: 1, x: .8, y: .58, why: ['Static: tsc checks before running, then erases the types.', 'Mostly strong in what it checks, but any and casts are escape hatches, and the running code is plain JavaScript.'] },
    Haskell: { st: 1, sg: 1, x: .92, y: .95, why: ['Static: checked at compile time, mostly inferred.', 'Strong: no implicit conversions; even Int to Double needs fromIntegral.'] },
  };
  const QUAD = { x: 'dynamic  ←  when types are checked  →  static', y: 'weak  ←  how freely values convert  →  strong' };

  // ---------- step 2: coercion explorer ----------
  const COER = [
    ['[] + {}', "TypeError: can only concatenate list (not \"dict\") to list", 'Both sides become strings (ToPrimitive): "" + "[object Object]".'],
    ["'5' - 2", "TypeError: unsupported operand type(s) for -: 'str' and 'int'", '"-" only means numbers, so "5" is converted to 5.'],
    ["'5' + 2", "TypeError: can only concatenate str (not \"int\") to str", '"+" with a string means concatenation, so 2 becomes "2".'],
    ['0.1 + 0.2', '0.30000000000000004', 'Not coercion: both languages use IEEE-754 doubles, so they agree.'],
    ['null == undefined', 'None == None → True', 'A special rule: only null and undefined are loosely equal to each other. (Python has one None.)'],
    ['[] == ![]', 'False (for [] == (not []))', '![] is false, which becomes 0; [] becomes "" which becomes 0. So true.'],
    ["'b' + 'a' + +'a' + 'a'", "TypeError: bad operand type for unary +: 'str'", 'Unary + turns "a" into NaN, and NaN becomes the text "NaN".'],
    ['[10, 9, 1].sort()', '[1, 9, 10] for sorted([10, 9, 1])', 'JS sorts elements as strings by default: "1" < "10" < "9".'],
    ["0 == '0'", 'False', 'The string is converted to a number first.'],
    ['null >= 0', "TypeError: '>=' not supported between instances of 'NoneType' and 'int'", 'Relational operators convert null to 0, but == does not: null == 0 is false.'],
    ["'5' * '2'", "TypeError: can't multiply sequence by non-int of type 'str'", 'Both strings are converted to numbers.'],
    ['typeof NaN', '', '"Not a Number" is of type number: it is an IEEE-754 value.'],
  ];
  const evalJS = src => { try { const v = Function('"use strict"; return (' + src + ')')(); const t = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; const txt = typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.join(', ') + ']' : typeof v === 'object' && v !== null ? '{' + Object.keys(v).join(', ') + '}' : String(v); return { v: txt, t, ok: 1 }; } catch (e) { return { v: e.name + ': ' + e.message, t: 'error', ok: 0 }; } };

  // ---------- step 3: type eraser (toy) ----------
  const stripParams = p => p.split(',').map(s => s.replace(/^(\s*\.{0,3}\w+)\??\s*:\s*([^=]+?)(\s*=.*)?$/, '$1$3')).join(',');
  const TYPE = '[^{=;\\n]+?';
  function eraseTS(src) {
    let s = src;
    s = s.replace(/^[ \t]*(export\s+)?interface\s+\w+(<[^>]*>)?\s*\{[^}]*\}[ \t]*\n?/gm, '');
    s = s.replace(/^[ \t]*(export\s+)?type\s+\w+(<[^>]*>)?\s*=\s*[^;\n]+;?[ \t]*\n?/gm, '');
    s = s.replace(new RegExp('(\\bfunction\\s*\\w*\\s*|\\b\\w+\\s*)\\(([^()]*)\\)\\s*(:\\s*' + TYPE + ')?(?=\\s*(\\{|=>))', 'g'), (m, h, p) => h + '(' + stripParams(p) + ')');
    s = s.replace(/\b(const|let|var)\s+(\w+)\s*:\s*[^=;\n]+?(?=\s*=)/g, '$1 $2');
    s = s.replace(/\s+as\s+\w+(\[\])?/g, '').replace(/<[A-Z]\w*>(?=\s*["'(\w])/g, '');
    return s;
  }
  const runJS = src => { const out = []; const con = { log: (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')) }; try { Function('console', src)(con); } catch (e) { out.push(e.name + ': ' + e.message); } return out.join('\n') || '(no output)'; };

  // ---------- step 4: structural vs nominal ----------
  const TYPES = { Duck: { m: ['quack'], impl: true, py: 'Quack' }, Robot: { m: ['quack'], impl: false }, Dog: { m: ['bark'], impl: false } };
  function checkCall(mode, name, T) {
    const t = T[name], has = t.m.includes('quack');
    if (mode === 'nominal') return t.impl ? { ok: 1, msg: `compiles. ${name} declares "implements Quacker".` } : { ok: 0, msg: has ? `Q.java: error: incompatible types: ${name} cannot be converted to Quacker  (it has quack() but never said "implements Quacker")` : `Q.java: error: incompatible types: ${name} cannot be converted to Quacker` };
    if (mode === 'structural') return has ? { ok: 1, msg: `compiles. ${name} has a quack() method, which is all Quacker asks for. (Go and TypeScript both work like this.)` } : { ok: 0, msg: `m.go: cannot use ${name}{} (value of struct type ${name}) as Quacker value in argument to make: ${name} does not implement Quacker (missing method Quack)` };
    return has ? { ok: 1, msg: `runs: Python just calls x.quack() and it exists. No check before the call.`, rt: 1 } : { ok: 0, msg: `AttributeError: '${name}' object has no attribute 'quack'  (found only when that line runs)`, rt: 1 };
  }

  // ---------- step 5: null ----------
  const NUL = {
    null: {
      lang: 'Java', title: 'null allowed in every reference type',
      progs: {
        A: ['System.out.println(user.name());', 'compiles', (f) => f ? 'prints Ada' : 'NullPointerException: Cannot invoke "Q$User.name()" because "<local1>" is null'],
        B: ['if (user != null) System.out.println(user.name());', 'compiles', (f) => f ? 'prints Ada' : 'prints nothing (you remembered the check)'],
        C: ['System.out.println(user == null ? "guest" : user.name());', 'compiles', (f) => f ? 'prints Ada' : 'prints guest'],
        D: ['System.out.println(Objects.requireNonNull(user).name());', 'compiles', (f) => f ? 'prints Ada' : 'NullPointerException (thrown by requireNonNull, at least on the right line)'],
      },
      head: 'User user = findUser(id);   // may return null; the type does not say so',
    },
    opt: {
      lang: 'Rust', title: 'absence is a different type: Option<User>',
      progs: {
        A: ['println!("{}", user.name);', 'COMPILE ERROR: error[E0609]: no field `name` on type `Option<User>`', () => 'never runs'],
        B: ['if let Some(u) = user { println!("{}", u.name); }', 'compiles', (f) => f ? 'prints Ada' : 'prints nothing (handled, and the compiler made you)'],
        C: ['println!("{}", user.map(|u| u.name).unwrap_or("guest".into()));', 'compiles', (f) => f ? 'prints Ada' : 'prints guest'],
        D: ['println!("{}", user.unwrap().name);', 'compiles', (f) => f ? 'prints Ada' : 'panic: called `Option::unwrap()` on a `None` value'],
      },
      head: 'let user: Option<User> = find_user(id);   // the type says it may be absent',
    },
  };

  // ---------- step 7: escape hatches ----------
  const HATCH = {
    any: { lang: 'TypeScript', code: ['let v: any = JSON.parse(\'"hi"\');', 'v.toFixed(2);   // tsc: no error'], check: 'tsc accepts it: any switches the checker off for v.', run: () => { const v = JSON.parse('"hi"'); try { v.toFixed(2); return 'ok'; } catch (e) { return e.name + ': ' + e.message; } }, live: true },
    cast: { lang: 'TypeScript', code: ['const o = JSON.parse(\'{"a":1}\') as { b: string };', 'o.b.length;     // tsc: no error'], check: 'tsc trusts the cast. A cast is a promise you make, not a check.', run: () => { const o = JSON.parse('{"a":1}'); try { return String(o.b.length); } catch (e) { return e.name + ': ' + e.message; } }, live: true },
    java: { lang: 'Java', code: ['List raw = new ArrayList<String>(); raw.add(42);', 'List<String> s = (List<String>) raw;   // unchecked warning', 'String x = s.get(0);'], check: 'javac compiles it with an "unchecked" note.', run: () => 'Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String', live: false },
    c: { lang: 'C', code: ['float f = 1.0f; unsigned u;', 'memcpy(&u, &f, sizeof u);', 'printf("%08x %u\\n", u, u);'], check: 'Fine: a type is just a way of reading bytes, and C lets you re-read them.', run: () => '3f800000 1065353216', live: false },
    rust: { lang: 'Rust', code: ['let n: u32 = unsafe { std::mem::transmute(1.0f32) };', 'println!("{}", n);'], check: 'Allowed only inside unsafe: the promise is visible and greppable.', run: () => '1065353216', live: false },
  };
  const MEMBERS = {
    string: 'hello', number: 3.14, array: [1, 2],
  };

  Course.register({
    id: 'typesys',
    state: () => ({
      pos: {}, sel: null, rev: false,
      coer: "'5' + 2", cust: '', gtab: 'ts', gsrc: 'interface User { name: string }\nfunction greet(u: User, times: number = 1): string {\n  return ("Hi " + u.name + "! ").repeat(times);\n}\nconst id: string = "u1";\nconsole.log(greet({ name: "Ada" } as User), id);\n', gcall: 'ok', gran: null,
      mode: 'nominal', T: JSON.parse(JSON.stringify(TYPES)), tried: null,
      nm: 'null', np: 'A', nf: false, nran: false,
      hat: 'any', hran: false, htab: 'hatch', mem: 'string',
    }),
    steps: [
      // 1 ──────────────────────────────
      {
        title: 'Four words, two questions', tag: 'Concept',
        body: `<p><b>Static vs dynamic</b> is <i>when</i> types are checked: before the program runs, or while it runs. <b>Strong vs weak</b> is <i>how freely</i> values convert between types. They are independent, so there are four combinations.</p>
               <p><b>Drag</b> each language onto the map (or click a chip, then click the map), then read why.</p>`,
        note: ['No official definition', 'Strong and weak are a spectrum with no standard definition. This is a common convention, and some languages sit in the middle. Static and dynamic are the crisp pair.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row" id="tray"></div>
            <div style="display:flex;gap:8px;flex:1;min-height:0"><div style="writing-mode:vertical-rl;transform:rotate(180deg);text-align:center" class="lkb-s">${QUAD.y}</div>
              <div style="flex:1;display:flex;flex-direction:column;min-width:0"><div id="grid" style="position:relative;flex:1;min-height:250px;border:1.5px solid var(--ink3);border-radius:10px;overflow:hidden;background:var(--panel)">
                <div style="position:absolute;left:50%;top:0;bottom:0;border-left:1.5px dashed var(--ink3)"></div><div style="position:absolute;top:50%;left:0;right:0;border-top:1.5px dashed var(--ink3)"></div>
                <div class="lkb-s" style="position:absolute;left:8px;top:6px">dynamic + strong</div><div class="lkb-s" style="position:absolute;right:8px;top:6px">static + strong</div><div class="lkb-s" style="position:absolute;left:8px;bottom:6px">dynamic + weak</div><div class="lkb-s" style="position:absolute;right:8px;bottom:6px">static + weak</div>
                <div id="dots"></div></div><div class="lkb-s" style="text-align:center;margin-top:4px">${QUAD.x}</div></div></div>
            <div class="lkb-card" id="why" style="min-height:76px"></div>`);
          const draw = () => {
            const names = Object.keys(LANGS), placed = names.filter(n => st.pos[n]);
            el.querySelector('#tray').innerHTML = `<span class="lkb-s">tray:</span>` + names.filter(n => !st.pos[n]).map(n => `<span class="lkb-chip ${st.sel === n ? 'on' : ''}" data-lang="${n}" style="touch-action:none">${n}</span>`).join('') + `<button class="lkb-chip sq" data-a="rev">${st.rev ? 'hide answers' : 'show answers'}</button><button class="lkb-chip sq" data-a="rs">reset</button>`;
            let d = '';
            if (st.rev) d += names.map(n => `<div style="position:absolute;left:${LANGS[n].x * 100}%;top:${(1 - LANGS[n].y) * 100}%;width:16px;height:16px;margin:-8px;border-radius:50%;border:2px dashed var(--accent)" title="${n}"></div>`).join('');
            d += placed.map(n => { const p = st.pos[n], L = LANGS[n], ok = (p.x > .5) === !!L.st && (p.y > .5) === !!L.sg; return `<span class="lkb-chip ${st.sel === n ? 'on' : ''}" data-lang="${n}" style="position:absolute;left:${p.x * 100}%;top:${(1 - p.y) * 100}%;transform:translate(-50%,-50%);touch-action:none;border-color:${ok ? 'var(--accent)' : 'var(--bad)'}">${n} ${ok ? '✓' : '✗'}</span>`; }).join('');
            el.querySelector('#dots').innerHTML = d;
            const n = st.sel, L = n && LANGS[n], p = n && st.pos[n];
            const good = placed.filter(k => (st.pos[k].x > .5) === !!LANGS[k].st && (st.pos[k].y > .5) === !!LANGS[k].sg).length;
            el.querySelector('#why').innerHTML = !n ? `<span class="lkb-s">Placed ${placed.length} of 8, <b>${good}</b> in the right quadrant. Select a language to read why.</span>` : `<b>${n}</b>${p ? ` · you put it <b class="${(p.x > .5) === !!L.st ? 'lkb-ok' : 'lkb-bd'}">${p.x > .5 ? 'static' : 'dynamic'}</b> and <b class="${(p.y > .5) === !!L.sg ? 'lkb-ok' : 'lkb-bd'}">${p.y > .5 ? 'strong' : 'weak'}</b>` : ''}<br>${esc(L.why[0])}<br>${esc(L.why[1])}`;
            api.refresh();
          };
          const place = (n, cx, cy) => { const r = el.querySelector('#grid').getBoundingClientRect(); if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return false; st.pos[n] = { x: Math.min(.97, Math.max(.03, (cx - r.left) / r.width)), y: Math.min(.95, Math.max(.05, 1 - (cy - r.top) / r.height)) }; return true; };
          let drag = null;
          api.stage.addEventListener('pointerdown', e => { const c = e.target.closest('[data-lang]'); if (!c) return; e.preventDefault(); drag = { n: c.dataset.lang, x: e.clientX, y: e.clientY, moved: false, g: null }; });
          const mv = e => { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) { drag.moved = true; const g = document.createElement('div'); g.className = 'lkb-chip on'; g.textContent = drag.n; g.style.cssText = 'position:fixed;z-index:50;pointer-events:none;transform:translate(-50%,-50%)'; document.body.appendChild(g); drag.g = g; } if (drag.g) { drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; } };
          const up = e => { if (!drag) return; const d = drag; drag = null; if (d.g) d.g.remove(); st.sel = d.n; if (d.moved) { if (!place(d.n, e.clientX, e.clientY) && st.pos[d.n] && false) delete st.pos[d.n]; } draw(); };
          addEventListener('pointermove', mv); addEventListener('pointerup', up);
          api.onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); document.querySelectorAll('body>.lkb-chip').forEach(x => x.remove()); });
          api.stage.addEventListener('click', e => {
            if (e.target.closest('[data-lang]')) return;
            const b = e.target.closest('[data-a]'); if (b) { if (b.dataset.a === 'rev') st.rev = !st.rev; if (b.dataset.a === 'rs') { st.pos = {}; st.sel = null; } draw(); return; }
            if (e.target.closest('#grid') && st.sel) { place(st.sel, e.clientX, e.clientY); draw(); }
          });
          draw();
        },
        code: () => codeP('The same idea in four languages', ['"5" + 2           // Python: TypeError (dynamic, strong)', '"5" + 2           // JavaScript: "52" (dynamic, weak)', 'int x = "5" + 2;  // Java: compile error (static, strong)', "int x = 'A' + 2.7;  // C: compiles, x is 67 (static, weak)"], []),
        panel: st => { const names = Object.keys(LANGS), placed = names.filter(n => st.pos[n]); return { title: 'Your map', rows: [{ k: 'Placed', v: placed.length + ' / 8' }, { k: 'Static', sub: 'checked before running', v: placed.filter(n => st.pos[n].x > .5).length }, { k: 'Dynamic', sub: 'checked while running', v: placed.filter(n => st.pos[n].x <= .5).length }, { k: 'Strong', v: placed.filter(n => st.pos[n].y > .5).length }, { k: 'Weak', v: placed.filter(n => st.pos[n].y <= .5).length }], foot: 'Static types usually cost nothing at run time. Dynamic types are checked on every operation, which is why JITs exist.' }; },
      },
      // 2 ──────────────────────────────
      {
        title: 'Coercion explorer: weak vs strong', tag: 'Play',
        body: `<p>A <b>weak</b> language quietly converts values so an operation can proceed. JavaScript's answers below are computed by <b>your browser's real engine</b>; Python's are real output from CPython 3.13.</p>
               <p>Pick an expression or type your own JavaScript.</p>`,
        note: ['Not "bad"', 'Coercion is a design choice made so early web scripts would not crash on messy input. Strong languages push those decisions to you with explicit calls like <code>int(x)</code>.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row" style="gap:6px">${COER.map(([e]) => `<button class="lkb-chip sq ${e === st.coer ? 'on' : ''}" data-a="p:${esc(e)}" style="font-size:11.5px">${esc(e)}</button>`).join('')}</div>
            <div class="lkb-row"><input class="lkb-in" id="cu" style="flex:1" placeholder="or type any JavaScript expression" value="${esc(st.cust)}"><button class="sbtn" data-a="go">Evaluate</button></div>
            <div class="lkb-g2" id="res"></div><div class="lkb-card" id="exp"></div>`);
          const draw = () => {
            const ex = st.cust || st.coer, r = evalJS(ex), pre = !st.cust && COER.find(c => c[0] === st.coer);
            el.querySelectorAll('[data-a^="p:"]').forEach(b => b.classList.toggle('on', !st.cust && b.dataset.a === 'p:' + st.coer));
            el.querySelector('#res').innerHTML = `<div class="lkb-card ${r.ok ? 'ok' : 'bad'}"><div class="lkb-h">JavaScript (live, this browser)</div><div class="lkb-m lkb-b" style="font-size:12px">${esc(ex)}</div><div class="lkb-big" style="margin-top:4px;overflow-wrap:anywhere">${esc(r.v)}</div><div class="lkb-s">type: ${r.t}</div></div>
              <div class="lkb-card ${pre && /Error/.test(pre[1]) ? 'bad' : 'ok'}"><div class="lkb-h">Python 3.13 (real output)</div>${pre ? `<div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${esc(pre[1] || 'type(float("nan")) → <class \'float\'>')}</div>` : '<div class="lkb-s">Presets only: Python output was captured from real runs.</div>'}</div>`;
            el.querySelector('#exp').innerHTML = pre ? `<div class="lkb-h">Why</div>${esc(pre[2])}` : `<div class="lkb-h">Why</div><span class="lkb-s">Try <code>[] + []</code>, <code>"3" * "4"</code>, <code>true + true</code>, <code>[1,2] + [3]</code>.</span>`;
            api.refresh();
          };
          on(api, (a, b) => { if (a.startsWith('p:')) { st.coer = a.slice(2); st.cust = ''; el.querySelector('#cu').value = ''; } else if (a === 'go') st.cust = el.querySelector('#cu').value.trim(); draw(); });
          el.querySelector('#cu').addEventListener('keydown', e => { if (e.key === 'Enter') { st.cust = e.target.value.trim(); draw(); } });
          draw();
        },
        code: st => codeP('Python refuses; you convert explicitly', ['"5" + 2           # TypeError', 'int("5") + 2      # 7: you chose to convert', '"5" + str(2)      # "52": you chose the other way', '', '// JavaScript decides for you', '"5" + 2   // "52"', '"5" - 2   // 3'], [1, 2], '#'),
        panel: st => { const r = evalJS(st.cust || st.coer); return { title: 'Result', rows: [{ k: 'JS value', v: r.v.length > 18 ? r.v.slice(0, 17) + '…' : r.v, hl: true }, { k: 'JS type', v: r.t }, { k: 'Coercions', sub: 'ToPrimitive, ToNumber', v: 'implicit' }], foot: 'The == operator is where JS coercion bites most. Most style guides say: use ===, which never converts.' }; },
      },
      // 3 ──────────────────────────────
      {
        title: 'Gradual typing: hints that vanish', tag: 'Play',
        body: `<p><b>Gradual typing</b> adds optional static types to a dynamic language. Python's hints are checked by tools like <b>mypy</b>, never by Python itself. TypeScript types are checked by <code>tsc</code> and then <b>erased</b>: only JavaScript runs.</p>
               <p>Edit the TypeScript, see what is erased, and run it. (Types can also be <i>inferred</i>: <a href="../compilers/index.html#/inference">Type Inference</a>.)</p>`,
        note: ['Erasure', 'Because types vanish, <code>JSON.parse</code> data can contradict your types at run time, and nothing notices. Libraries like zod re-check at the boundary.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['ts', 'TypeScript'], ['py', 'Python hints']], st.gtab, 'tab')}</div><div id="body" class="lkb-col" style="flex:1"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="tab:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tab:' + st.gtab));
            const b = el.querySelector('#body');
            if (st.gtab === 'ts') {
              const er = eraseTS(st.gsrc);
              b.innerHTML = `<div class="lkb-card"><div class="lkb-h">your TypeScript (edit me)</div><textarea class="lkb-in" id="src" rows="6" spellcheck="false">${esc(st.gsrc)}</textarea></div>
                <div class="lkb-card ok"><div class="lkb-h">after erasure: this is all that runs <span class="lkb-s">(toy eraser; tsc and esbuild parse the real grammar)</span></div><pre class="lkb-pre">${esc(er)}</pre>
                <div class="lkb-row" style="margin-top:6px"><button class="sbtn pri" data-a="runts">Run the erased JS</button></div><div class="lkb-m lkb-b" id="out" style="margin-top:4px">${st.gran === null ? '' : esc(st.gran)}</div></div>`;
              b.querySelector('#src').oninput = e => { st.gsrc = e.target.value; st.gran = null; const pr = b.querySelector('.lkb-card.ok pre'); pr.textContent = eraseTS(st.gsrc); b.querySelector('#out').textContent = ''; };
            } else {
              const c = st.gcall === 'ok' ? ['add(1, 2)', 3, null] : ['add("x", "y")', 'xy', 'error: Argument 1 to "add" has incompatible type "str"; expected "int"  [arg-type]'];
              b.innerHTML = `<div class="lkb-card"><div class="lkb-h">Python source</div><pre class="lkb-pre">${hi('def add(a: int, b: int) -> int:\n    return a + b\n\nprint(' + c[0] + ')', '#')}</pre><div class="lkb-row" style="margin-top:6px">${chips([['ok', 'call with ints'], ['bad', 'call with strings']], st.gcall, 'call', 'sq')}</div></div>
                <div class="lkb-g2"><div class="lkb-card ${c[2] ? 'bad' : 'ok'}"><div class="lkb-h">mypy (static, before running)</div><div class="lkb-m" style="font-size:12px">${c[2] ? esc(c[2]) : 'Success: no issues found'}</div><div class="lkb-s" style="margin-top:4px">${c[2] ? 'message from memory: mypy is not installed here' : ''}</div></div>
                <div class="lkb-card warn"><div class="lkb-h">python (real run, 3.13)</div><div class="lkb-big">${c[1]}</div><div class="lkb-s">${c[2] ? 'the hints are ignored: it just concatenates' : 'hints are ignored at run time either way'}</div></div></div>
                <div class="lkb-card"><div class="lkb-s">Python stores hints in <code>__annotations__</code> and does nothing else with them. Gradual typing is a tool for you, not an enforcement mechanism for the VM.</div></div>`;
            }
            api.refresh();
          };
          on(api, a => {
            const [k, v] = a.split(':');
            if (k === 'tab') st.gtab = v; if (k === 'call') st.gcall = v;
            if (a === 'runts') { st.gran = runJS(eraseTS(st.gsrc)); el.querySelector('#out').textContent = st.gran; api.refresh(); return; }
            draw();
          });
          draw();
        },
        code: st => st.gtab === 'ts'
          ? codeP('Typical tsc output (abridged)', ['// input', 'function add(a: number, b: number): number { return a + b; }', 'add("x", "y");', '// tsc --strict says:', '//   error TS2345: Argument of type \'string\' is not assignable', '//   to parameter of type \'number\'.', '// and the emitted JavaScript is:', 'function add(a, b) { return a + b; }', 'add("x", "y");   // still runs, gives "xy"'], [4, 5, 7])
          : codeP('What Python keeps', ['def add(a: int, b: int) -> int: ...', '', 'add.__annotations__', "# {'a': <class 'int'>, 'b': <class 'int'>, 'return': <class 'int'>}", '', '# nothing enforces it at run time'], [3], '#'),
        panel: st => ({ title: 'Who checks what', rows: [{ k: 'Python + mypy', sub: 'separate tool', v: 'before run' }, { k: 'Python itself', v: 'ignores hints', hl: st.gtab === 'py' }, { k: 'TypeScript tsc', v: 'before run' }, { k: 'JS engine', v: 'never sees types', hl: st.gtab === 'ts' }], foot: 'Hints you can adopt one function at a time: that is the "gradual" part.' }),
      },
      // 4 ──────────────────────────────
      {
        title: 'Structural vs nominal typing', tag: 'Play',
        body: `<p>Is a <code>Robot</code> a <code>Quacker</code>? <b>Nominal</b> typing (Java, C#) says yes only if it <i>declares</i> it. <b>Structural</b> typing (Go interfaces, TypeScript) says yes if it has the right <i>shape</i>. <b>Duck typing</b> (Python) never checks until you call it.</p>
               <p>Switch the rule, tick "declares it", and pass each type in.</p>`,
        note: ['Go and Java compared', 'In Go, a type satisfies an interface just by having the methods, without importing or naming it. That lets you define an interface <i>after</i> the types exist, even for types you do not own.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['nominal', 'nominal (Java)'], ['structural', 'structural (Go, TS)'], ['duck', 'duck typing (Python)']], st.mode, 'mode')}</div>
            <div class="lkb-card"><span class="lkb-m">interface Quacker { quack() }<br>make(q: Quacker) { return q.quack() }</span></div>
            <div class="lkb-g2" id="cards" style="grid-template-columns:repeat(3,1fr)"></div><div class="lkb-card" id="res" style="min-height:90px"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="mode:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'mode:' + st.mode));
            el.querySelector('#cards').innerHTML = Object.entries(st.T).map(([n, t]) => `<div class="lkb-card ${st.tried === n ? 'act' : ''}"><div class="lkb-b">${n}</div><div class="lkb-m lkb-s">methods: ${t.m.map(x => x + '()').join(', ')}</div>
              <label class="lkb-s" style="display:block;margin:6px 0;${st.mode === 'nominal' ? '' : 'opacity:.4'}"><input type="checkbox" data-a="impl:${n}" ${t.impl ? 'checked' : ''}> declares "implements Quacker"</label>
              <button class="sbtn pri" data-a="try:${n}" style="width:100%">make(${n})</button></div>`).join('');
            const r = st.tried && checkCall(st.mode, st.tried, st.T);
            const res = el.querySelector('#res'); res.className = 'lkb-card ' + (r ? (r.ok ? 'ok' : 'bad') : '');
            res.innerHTML = r ? `<div class="lkb-h">make(${st.tried}) under ${st.mode} rules · ${r.rt ? 'found at <b>run time</b>' : 'found at <b>compile time</b>'}</div><div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${esc(r.msg)}</div>` : '<span class="lkb-s">Pass a type in. Error text is from real javac, go and CPython runs.</span>';
            api.refresh();
          };
          on(api, (a, b) => { const [k, v] = a.split(':'); if (k === 'mode') st.mode = v; if (k === 'impl') st.T[v].impl = b.checked; if (k === 'try') st.tried = v; draw(); });
          draw();
        },
        code: st => st.mode === 'nominal' ? codeP('Java: the declaration is the contract', ['interface Quacker { String quack(); }', 'class Duck implements Quacker { ... }', 'class Robot { public String quack() { ... } }', '', 'make(new Duck());    // ok', 'make(new Robot());   // error: incompatible types'], [1, 5])
          : st.mode === 'structural' ? codeP('Go: having the methods is enough', ['type Quacker interface { Quack() string }', 'type Robot struct{}', 'func (Robot) Quack() string { return "Beep" }', '', 'make(Robot{})   // ok: no "implements" anywhere', 'make(Dog{})     // error: missing method Quack'], [2, 4])
          : codeP('Python: ask the object when you call', ['class Duck:', '    def quack(self): return "Quack"', 'class Dog:', '    def bark(self): return "Woof"', '', 'def make(x): return x.quack()', 'make(Dog())   # AttributeError at run time'], [5, 6], '#'),
        panel: st => ({ title: 'Compared', rows: [{ k: 'Nominal', sub: 'Java, C#, Rust traits', v: 'must declare', hl: st.mode === 'nominal' }, { k: 'Structural', sub: 'Go, TypeScript', v: 'shape matches', hl: st.mode === 'structural' }, { k: 'Duck', sub: 'Python, Ruby, JS', v: 'checked on use', hl: st.mode === 'duck' }], foot: 'Rust traits are nominal: you write impl Trait for Type, but you can do it for a type you did not define (within the orphan rule).' }),
      },
      // 5 ──────────────────────────────
      {
        title: 'null: the billion-dollar mistake', tag: 'Play',
        body: `<p>Tony Hoare added the null reference to ALGOL W in 1965 and in 2009 called it his <b>"billion-dollar mistake"</b>. With null in every type, any value might be absent and the compiler stays silent. With <b>Option/Maybe</b>, absence is a separate type you must handle.</p>
               <p>Pick a way to use the result of <code>findUser</code>, then run it.</p>`,
        note: ['Who does what', 'Option/Maybe: Rust <code>Option</code>, Haskell <code>Maybe</code>, Swift and Kotlin optionals (<code>T?</code>). Java kept null but added <code>Optional</code> as a convention; C# 8 added opt-in nullable reference types.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['null', 'null in every type (Java)'], ['opt', 'Option type (Rust)']], st.nm, 'nm')}</div>
            <div class="lkb-card"><div class="lkb-h" id="ttl"></div><pre class="lkb-pre" id="head"></pre></div>
            <div class="lkb-card"><div class="lkb-h">choose how to use it</div><div id="progs" class="lkb-col"></div></div>
            <div class="lkb-row"><label class="lkb-s"><input type="checkbox" data-a="found" ${st.nf ? 'checked' : ''}> the user exists (id found)</label><button class="sbtn pri" data-a="run">Compile and run</button></div>
            <div class="lkb-g2" id="res"></div>`);
          const draw = () => {
            const M = NUL[st.nm];
            el.querySelectorAll('[data-a^="nm:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'nm:' + st.nm));
            el.querySelector('#ttl').textContent = M.lang + ': ' + M.title; el.querySelector('#head').innerHTML = hi(M.head);
            el.querySelector('#progs').innerHTML = Object.entries(M.progs).map(([k, p]) => `<button class="lkb-chip sq ${k === st.np ? 'on' : ''}" data-a="np:${k}" style="text-align:left;border-radius:8px">${esc(p[0])}</button>`).join('');
            const p = M.progs[st.np], comp = p[1];
            const bad = comp !== 'compiles';
            el.querySelector('#res').innerHTML = st.nran ? `<div class="lkb-card ${bad ? 'bad' : 'ok'}"><div class="lkb-h">Compiler</div><div class="lkb-m" style="font-size:12px">${esc(comp)}</div>${st.nm === 'opt' ? '<div class="lkb-s" style="margin-top:4px">rustc is not installed here: message from memory, simplified</div>' : ''}</div>
              <div class="lkb-card ${bad ? '' : (/Exception|panic/.test(p[2](st.nf)) ? 'bad' : 'ok')}"><div class="lkb-h">At run time (${st.nf ? 'found' : 'not found'})</div><div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${esc(p[2](st.nf))}</div>${st.nm === 'null' && !st.nf && st.np === 'A' ? '<div class="lkb-s" style="margin-top:4px">real java output (JDK 26)</div>' : ''}</div>` : '<div class="lkb-card" style="grid-column:span 2"><span class="lkb-s">Press compile and run.</span></div>';
            api.refresh();
          };
          on(api, (a, b) => { const [k, v] = a.split(':'); if (k === 'nm') { st.nm = v; st.nran = false; } if (k === 'np') { st.np = v; st.nran = false; } if (k === 'found') st.nf = b.checked; if (k === 'run') st.nran = true; draw(); });
          draw();
        },
        code: st => st.nm === 'null' ? codeP('Java: nothing marks which values can be null', ['record User(String name) {}', 'static User findUser(boolean ok) {', '  return ok ? new User("Ada") : null;', '}', 'User u = findUser(false);', 'System.out.println(u.name());', '// Exception in thread "main" java.lang.NullPointerException:', '//   Cannot invoke "Q$User.name()" because "<local1>" is null'], [5, 6, 7])
          : codeP('Rust: absence is in the type', ['struct User { name: String }', 'fn find_user(ok: bool) -> Option<User> {', '    if ok { Some(User { name: "Ada".into() }) } else { None }', '}', 'let user = find_user(false);', '// user.name   // does not compile: Option<User> has no field name', 'match user {', '    Some(u) => println!("{}", u.name),', '    None => println!("guest"),', '}'], [5, 6]),
        panel: st => ({ title: 'Where the bug shows up', rows: [{ k: 'null world', sub: 'Java, C, JS', v: 'at run time', hl: st.nm === 'null' }, { k: 'Option world', sub: 'Rust, Swift, Kotlin', v: 'at compile time', hl: st.nm === 'opt' }, { k: 'Cost of the safe way', v: 'handle both cases' }], foot: 'Hoare introduced null in 1965 (ALGOL W) because it was easy to implement. The 2009 "billion dollar mistake" talk estimated decades of crashes and vulnerabilities.' }),
      },
      // 6 ──────────────────────────────
      {
        title: 'Soundness and escape hatches', tag: 'Deep dive',
        body: `<p>A type system is <b>sound</b> if a program that type-checks can never hit a type error at run time. Real languages poke holes: <b>escape hatches</b> where you promise the checker something it cannot verify.</p>
               <p>Click a hatch, run it, and see what the checker said versus what actually happened. Then see what types are <i>for</i>.</p>`,
        note: ['TypeScript is not sound', 'This is deliberate and documented: TypeScript aims to be a useful tool over existing JavaScript, not a proof system. Haskell, Rust (outside <code>unsafe</code>) and Java (outside casts and raw types) are closer to sound.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['hatch', 'escape hatches'], ['use', 'what types buy you']], st.htab, 'tab')}</div><div id="body" class="lkb-col" style="flex:1"></div>`);
          const draw = () => {
            el.querySelectorAll('[data-a^="tab:"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tab:' + st.htab));
            const b = el.querySelector('#body');
            if (st.htab === 'hatch') {
              const H = HATCH[st.hat], out = st.hran ? H.run() : null;
              b.innerHTML = `<div class="lkb-row">${chips([['any', 'TS any'], ['cast', 'TS as'], ['java', 'Java raw type'], ['c', 'C cast'], ['rust', 'Rust unsafe']], st.hat, 'hat', 'sq')}</div>
                <div class="lkb-card"><div class="lkb-h">${H.lang}</div><pre class="lkb-pre">${H.code.map(l => hi(l)).join('\n')}</pre></div>
                <div class="lkb-g2"><div class="lkb-card ok"><div class="lkb-h">The checker says</div>${esc(H.check)}</div>
                <div class="lkb-card ${out ? (/Error|Exception/.test(out) ? 'bad' : 'ok') : ''}"><div class="lkb-h">Run it</div>${out ? `<div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${esc(out)}</div><div class="lkb-s" style="margin-top:4px">${H.live ? 'computed live in your browser' : 'captured from a real run' + (st.hat === 'rust' ? ' (rustc missing here: known value, 1.0f32 is 0x3f800000)' : '')}</div>` : '<button class="sbtn pri" data-a="run">Run</button>'}</div></div>`;
            } else {
              const v = MEMBERS[st.mem], P = Object.getPrototypeOf(Object(v)), names = Object.getOwnPropertyNames(P).filter(k => k !== 'constructor' && typeof P[k] === 'function' && !/^(to(Locale|Exponential|Fixed|Precision)|__)/.test(k));
              b.innerHTML = `<div class="lkb-card"><div class="lkb-h">1. Tooling: the editor knows the members</div><div class="lkb-row"><span class="lkb-m">const x: </span>${chips([['string', 'string'], ['number', 'number'], ['array', 'number[]']], st.mem, 'mem', 'sq')}<span class="lkb-m">; x.▍</span></div>
                <div class="lkb-row" style="margin-top:6px;gap:5px">${names.slice(0, 14).map(n => `<span class="lkb-tag">${n}</span>`).join('')}<span class="lkb-s">… ${names.length} methods, read live from the real prototype</span></div></div>
                <div class="lkb-g2"><div class="lkb-card"><div class="lkb-h">2. Speed: static types, one instruction</div><pre class="lkb-pre">${hi('int add(int a, int b) {\n  return a + b;\n}')}\n${hi('; compiles to roughly: add edi, esi')}</pre></div>
                <div class="lkb-card"><div class="lkb-h">Dynamic, before a JIT has learned</div><pre class="lkb-pre">${hi('add(a, b):\n  if is_int(a) and is_int(b): ...\n  elif is_str(a): ...\n  else: call generic_add')}</pre><div class="lkb-s"><a href="#/jit/4">JIT lesson: speculation</a></div></div></div>
                <div class="lkb-card"><div class="lkb-h">3. Safety and documentation</div>Types are checked documentation: they stay true as code changes, enable safe refactors (rename, find usages), and let compilers like Rust's prove things such as "no data races" from types alone.</div>`;
            }
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'tab') st.htab = v; if (k === 'hat') { st.hat = v; st.hran = false; } if (k === 'mem') st.mem = v; if (k === 'run') st.hran = true; draw(); });
          draw();
        },
        code: () => codeP('Same promise, different hatch', ['// TypeScript', 'const n = value as number   // I promise', '// Java', '(String) obj               // checked later: ClassCastException', '// Rust', 'unsafe { ... }             // I promise, in a visible block', '// C', '(int *) p                  // compiler trusts you completely'], []),
        panel: st => ({ title: 'Soundness', rows: [{ k: 'Sound', sub: 'no type errors at run time', v: 'rare' }, { k: 'TypeScript', v: 'unsound by design', hl: true }, { k: 'Java', sub: 'casts, raw types', v: 'run-time checks' }, { k: 'Rust', sub: 'outside unsafe', v: 'sound goal' }], foot: 'The escape hatch is not a flaw: it is how real programs talk to the untyped outside world (JSON, hardware, C libraries).' }),
      },
      // 7 ──────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Three questions on the four words, null, and erasure.</p>`,
        scene(api) {
          page(api, `<div class="lkb-card ok" style="margin:auto;max-width:540px"><div class="lkb-h">You learned</div><ol style="margin:0;padding-left:20px"><li><b>Static/dynamic</b>: when types are checked. <b>Strong/weak</b>: how freely values convert.</li><li>Python is dynamic and strong; JavaScript is dynamic and weak; C is static and weak.</li><li>Gradual typing: hints and TypeScript types are checked by tools, then <b>erased</b>.</li><li>Nominal needs a declaration; structural needs a shape; duck typing checks at call time.</li><li><b>Option</b> types move null bugs from run time to compile time.</li><li>Every sound-looking system has escape hatches.</li></ol></div>`);
        },
        panel: () => ({ title: 'Cheat sheet', rows: [{ k: 'C', v: 'static, weak' }, { k: 'Python', v: 'dynamic, strong' }, { k: 'JavaScript', v: 'dynamic, weak' }, { k: 'Java / Go / Rust', v: 'static, strong' }, { k: 'TypeScript', v: 'static, erased' }] }),
        quiz: [
          { q: 'In Python, <code>"5" + 2</code> raises TypeError, but in JavaScript it gives <code>"52"</code>. This difference is mainly about:', o: ['Static vs dynamic typing', 'Strong vs weak typing', 'Compiled vs interpreted', 'Nominal vs structural typing'], a: 1, why: 'Both are dynamic. Python refuses to convert implicitly (strong); JavaScript coerces the number to a string (weak).' },
          { q: 'You annotate a TypeScript function parameter as <code>number</code>. At run time, what does that annotation do?', o: ['It makes the JS engine reject strings', 'It is erased: the engine never sees it', 'It is converted to a runtime assertion', 'It speeds the function up'], a: 1, why: 'tsc checks types and then erases them. Only plain JavaScript runs, so data from outside can still violate the type.' },
          { q: 'Why does an <code>Option&lt;User&gt;</code> type help compared with allowing null everywhere?', o: ['It makes the program run faster', 'The compiler forces you to handle the missing case before using the value', 'It removes the need for any checks', 'It turns missing values into zero'], a: 1, why: 'Absence is part of the type, so using the value without handling None is a compile error rather than a run-time crash.' },
        ],
      },
    ],
  });
})();
