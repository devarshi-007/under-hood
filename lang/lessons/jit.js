// Lesson · jit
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
  // ---------- step 1: everything can mean anything ----------
  const ADD = [
    ['i', '1 + 2', () => 1 + 2, 'two small integers', ['both are numbers? yes', 'machine add', 'overflow? no', 'result is a number']],
    ['d', '1.5 + 2', () => 1.5 + 2, 'a double and an integer', ['convert the integer to a double', 'floating-point add', 'allocate a boxed number (unless optimised away)']],
    ['s', '"a" + "b"', () => 'a' + 'b', 'two strings', ['both strings? yes', 'allocate a new string (or a rope node)', 'copy or link the pieces']],
    ['m', '1 + "2"', () => 1 + '2', 'a number and a string', ['one side is a string: convert 1 with ToString', 'concatenate "1" and "2"']],
    ['o', '{} + []', () => ({}) + [], 'two objects', ['ToPrimitive({}): look up valueOf, then toString', 'ToPrimitive([]): join the elements', 'both are strings now: concatenate']],
    ['u', '{valueOf(){return 40}} + 2', () => ({ valueOf() { return 40; } }) + 2, 'an object with user code', ['ToPrimitive: call the object\'s own valueOf', 'this runs arbitrary user JavaScript, which may do anything', 'then add the numbers']],
  ];
  const PROP = [
    ['own', '{x: 1}', o => o.x, () => ({ x: 1 }), 'an own data property', ['read the object\'s hash/shape', 'find slot for "x"', 'load the value from that slot']],
    ['inh', 'Object.create({x: 1})', o => o.x, () => Object.create({ x: 1 }), 'inherited from a prototype', ['miss on the object itself', 'walk to the prototype', 'find "x" there, load it']],
    ['get', '{get x() {…}}', o => o.x, () => ({ get x() { return 'computed'; } }), 'an accessor (getter)', ['find "x": it is a getter', 'call the getter function', 'return whatever user code returns']],
    ['prx', 'new Proxy({}, {get})', o => o.x, () => new Proxy({}, { get: (t, k) => 'trap saw "' + String(k) + '"' }), 'a Proxy', ['no real property lookup at all', 'call the handler\'s get trap with the key']],
    ['str', '"hello"', o => o.x, () => 'hello', 'a primitive string', ['wrap the primitive conceptually', 'look in String.prototype', 'not found: undefined']],
    ['non', '{}', o => o.x, () => ({}), 'a missing property', ['miss on the object', 'walk the whole prototype chain', 'reach the end: undefined']],
    ['nul', 'null', o => o.x, () => null, 'null', ['cannot read a property of null', 'throw TypeError']],
  ];
  const show = v => { try { return typeof v === 'string' ? JSON.stringify(v) : v === undefined ? 'undefined' : typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v); } catch (e) { return String(v); } };
  const runReal = f => { try { const v = f(); return { v: show(v), t: v === null ? 'null' : typeof v }; } catch (e) { return { v: e.constructor.name + ': ' + e.message, t: 'error', err: 1 }; } };

  // ---------- step 2: warm-up model ----------
  const ENG = {
    v8: { name: 'V8 (Chrome, Node)', tiers: [['Ignition', 'interpreter', 100, 0, 'var(--ink3)'], ['Sparkplug', 'baseline', 55, 40, '#4f86e8'], ['Maglev', 'mid-tier optimiser', 18, 400, '#9b6ad6'], ['TurboFan', 'top optimiser', 4, 4000, 'var(--accent)']] },
    jvm: { name: 'JVM (HotSpot)', tiers: [['Interpreter', 'bytecode loop', 100, 0, 'var(--ink3)'], ['C1', 'quick compiler', 22, 200, '#4f86e8'], ['C2', 'optimising compiler', 4, 5000, 'var(--accent)']] },
  };
  const tierAt = (E, n, sc) => { let t = 0; E.tiers.forEach((x, i) => { if (n > x[3] * sc) t = i; }); return t; };
  const totalCost = (E, n, sc) => { let s = 0; E.tiers.forEach((x, i) => { const lo = x[3] * sc, hi = i + 1 < E.tiers.length ? E.tiers[i + 1][3] * sc : Infinity; s += x[2] * Math.max(0, Math.min(n, hi) - lo); }); return s; };
  const warmChart = (E, sc, p) => {
    const W = 640, H = 210, X = n => 40 + Math.log10(Math.max(1, n)) / 5 * W, Y = c => 20 + H - c / 110 * H;
    let s = '';
    [0, 25, 50, 75, 100].forEach(c => s += `<line x1="40" x2="${40 + W}" y1="${Y(c)}" y2="${Y(c)}" stroke="var(--line)"/><text class="ts" x="34" y="${Y(c) + 4}" text-anchor="end" style="font-size:15px">${c}</text>`);
    [1, 10, 100, 1000, 10000, 100000].forEach(n => s += `<text class="ts" x="${X(n)}" y="${H + 62}" text-anchor="middle" style="font-size:15px">${n >= 1000 ? n / 1000 + 'k' : n}</text>`);
    let pts = '', avg = '';
    for (let i = 0; i <= 160; i++) { const n = Math.pow(10, i / 160 * 5); const t = tierAt(E, n, sc); const x = X(n); pts += `${x},${Y(E.tiers[t][2])} `; avg += `${x},${Y(totalCost(E, n, sc) / n)} `; }
    const nowN = Math.pow(10, p * 5);
    E.tiers.forEach((x, i) => { const lo = Math.max(1, x[3] * sc), hi = i + 1 < E.tiers.length ? E.tiers[i + 1][3] * sc : 1e5; const a = X(lo), b = X(hi); s += `<rect x="${a}" y="${H + 24}" width="${Math.max(0, b - a)}" height="18" fill="${x[4]}" opacity="${tierAt(E, nowN, sc) === i ? .9 : .35}"/>`; if (b - a > 40) s += `<text x="${(a + b) / 2}" y="${H + 38}" text-anchor="middle" style="fill:var(--ink);font:700 14px var(--mono)">${x[0]}</text>`; });
    s += `<polyline fill="none" stroke="var(--on)" stroke-width="2.5" stroke-dasharray="6 4" points="${avg}"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pts}"/>`;
    s += `<line x1="${X(nowN)}" x2="${X(nowN)}" y1="20" y2="${H + 20}" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${X(nowN)}" cy="${Y(E.tiers[tierAt(E, nowN, sc)][2])}" r="5" fill="var(--ink)"/>`;
    s += `<text class="ts" x="${40 + W / 2}" y="${H + 82}" text-anchor="middle" style="font-size:15px">number of calls so far (log scale)</text><text class="ts" x="40" y="12" style="font-size:15px">cost of ONE call (illustrative units)</text>`;
    return `<svg viewBox="0 0 700 ${H + 90}" style="width:100%;max-height:100%">${s}</svg>`;
  };

  // ---------- step 3: shapes + inline cache ----------
  const SHAPES = new Map();
  const shapeOf = o => { const k = o.props.join(','); if (!SHAPES.has(k)) SHAPES.set(k, SHAPES.size + 1); return SHAPES.get(k); };
  const mkIC = () => ({ entries: [], calls: 0, hits: 0, slow: 0, cost: 0, log: [], mega: false });
  const icState = ic => ic.mega ? 'megamorphic' : ic.entries.length === 0 ? 'uninitialised' : ic.entries.length === 1 ? 'monomorphic' : 'polymorphic';
  const MAXPOLY = 4;
  function icCall(ic, o) {
    const sh = shapeOf(o), off = o.props.indexOf('x');
    ic.calls++; let msg, c;
    if (ic.mega) { c = 15; ic.slow++; msg = `${o.n}: shape S${sh}, generic lookup (cache gave up)`; }
    else {
      const i = ic.entries.findIndex(e => e.sh === sh);
      if (i >= 0) { c = i + 1; ic.hits++; msg = `${o.n}: shape S${sh} hit entry ${i + 1}, offset ${off < 0 ? 'none (undefined)' : off}`; }
      else {
        c = 20; ic.slow++;
        if (ic.entries.length < MAXPOLY) { ic.entries.push({ sh, off }); msg = `${o.n}: shape S${sh} MISS, slow lookup, cached (S${sh} → ${off < 0 ? 'absent' : 'slot ' + off})`; }
        else { ic.mega = true; ic.entries = []; msg = `${o.n}: shape S${sh} MISS, already ${MAXPOLY} shapes: cache flips to megamorphic`; }
      }
    }
    ic.cost += c; ic.log.unshift(msg); ic.log.length = Math.min(ic.log.length, 5);
    return { c, v: off < 0 ? undefined : o.vals[off] };
  }
  const objs0 = kind => {
    const mk = (n, p) => ({ n, props: p.slice(), vals: p.map((_, i) => (n.charCodeAt(0) - 64) * 10 + i) });
    const L = 'ABCDEF';
    const P = { same: [['x', 'y'], ['x', 'y'], ['x', 'y'], ['x', 'y'], ['x', 'y'], ['x', 'y']], two: [['x', 'y'], ['x', 'y'], ['y', 'x'], ['x', 'y'], ['y', 'x'], ['x', 'y']], many: [['x', 'y'], ['y', 'x'], ['x', 'y', 'z'], ['x', 'z'], ['y', 'x', 'z'], ['x', 'w']] }[kind];
    return P.map((p, i) => mk(L[i], p));
  };

  // ---------- step 4: speculation / deopt ----------
  const kindOf = v => typeof v === 'string' ? 'string' : Number.isInteger(v) ? 'int' : 'double';
  const mkSp = () => ({ tier: 'interp', fb: 'none', n: 0, deopts: 0, calls: 0, cost: 0, log: ['Nothing has run yet.'], last: null, compiled: null });
  const rank = { none: 0, int: 1, double: 2, any: 3 };
  const widen = (fb, k) => { const need = k === 'string' ? 'any' : k; return rank[need] > rank[fb] ? need : fb; };
  const guardOk = (g, k) => g === 'any' || (g === 'int' && k === 'int') || (g === 'double' && (k === 'int' || k === 'double'));
  function spCall(S, a, b) {
    const k = [kindOf(a), kindOf(b)]; S.calls++; S.last = { a, b, flash: 'run' };
    const kind = k.includes('string') ? 'string' : k.includes('double') ? 'double' : 'int';
    if (S.tier === 'opt') {
      const g0 = S.compiled;
      if (guardOk(S.compiled, kind)) { S.cost += S.compiled === 'any' ? 6 : 1; S.log.unshift(`add(${show(a)}, ${show(b)}): guard "${S.compiled}" passed, fast machine code`); S.last.flash = 'ok'; }
      else {
        S.deopts++; S.tier = 'interp'; S.n = 0; S.fb = widen(S.fb, kind); S.cost += 60; S.compiled = null; S.last.flash = 'deopt';
        S.log.unshift(`add(${show(a)}, ${show(b)}): guard "${g0}" FAILED. DEOPT: throw away optimised code, rebuild the interpreter frame, carry on in the interpreter`);
      }
    } else {
      S.fb = widen(S.fb, kind); S.n++; S.cost += 10; S.log.unshift(`add(${show(a)}, ${show(b)}): interpreter runs it, feedback is now "${S.fb}" (${S.n}/4 calls)`);
      if (S.n >= 4) { S.tier = 'opt'; S.compiled = S.fb === 'int' ? 'int' : S.fb === 'double' ? 'double' : 'any'; S.log.unshift(`HOT: compile add() assuming feedback "${S.compiled}"`); S.last.flash = 'compile'; }
    }
    S.log.length = Math.min(S.log.length, 6);
  }

  // ---------- step 6: tracing ----------
  function traceRun(K, N, thrHot, thrExit) {
    const cells = []; let state = 'interp', trace = null, side = null, exits = 0, hot = 0, recorded = null;
    for (let i = 1; i <= N; i++) {
      const rare = i % K === 0;
      if (state === 'interp') { hot++; if (hot >= thrHot) { cells.push('rec'); trace = rare ? 'rare' : 'common'; state = 'run'; } else cells.push('int'); continue; }
      if ((rare ? 'rare' : 'common') === trace) cells.push('trace');
      else if (side) cells.push('side');
      else { exits++; cells.push('exit'); if (exits >= thrExit) { side = true; cells[cells.length - 1] = 'rec2'; } }
    }
    return { cells, trace, side, exits };
  }

  // ---------- step 7: copy and patch ----------
  const HEX = n => n.toString(16).toUpperCase().padStart(2, '0');
  const imm32 = v => [0, 8, 16, 24].map(s => HEX((v >> s) & 255));
  const STENCIL = {
    LOAD_FAST: { asm: ['mov rax, [rbp + HOLE]', 'push rax'], bytes: d => ['48', '8B', '45', d, '50'], hole: [3], arg: 'slot' },
    LOAD_CONST: { asm: ['mov rax, HOLE', 'push rax'], bytes: v => ['48', 'C7', 'C0', ...imm32(v), '50'], hole: [3, 4, 5, 6], arg: 'const' },
    ADD: { asm: ['pop rbx', 'pop rax', 'add rax, rbx', 'push rax'], bytes: () => ['5B', '58', '48', '01', 'D8', '50'], hole: [], arg: null },
    STORE_FAST: { asm: ['pop rax', 'mov [rbp + HOLE], rax'], bytes: d => ['58', '48', '89', '45', d], hole: [4], arg: 'slot' },
  };
  const SLOTS = { a: -8, b: -16, c: -24 };
  const hole = n => ['??', '??', '??', '??'].slice(0, n);

  Course.register({
    id: 'jit',
    state: () => ({
      cat: 'add', pick: { add: 'i', prop: 'own' },
      eng: 'v8', sc: 1, p: 0, running: false,
      objs: objs0('same'), sel: 0, ic: mkIC(),
      sp: mkSp(),
      N: 3, K: 5, tr: 5,
      prog: [['LOAD_FAST', 'a'], ['LOAD_CONST', 7], ['ADD'], ['STORE_FAST', 'c']], cpStep: 0,
      bench: null, trap: null,
    }),
    steps: [
      // 1 ───────────────────────────────
      {
        title: 'Every a.x could mean anything', tag: 'Concept',
        body: `<p>In C, <code>a + b</code> on two <code>int</code>s is one instruction, fixed at compile time. In JavaScript or Python the engine knows <b>nothing</b> about <code>a</code> and <code>b</code> until the code runs, and every <code>a + b</code> and <code>a.x</code> might do something different.</p>
               <p>Pick an operation and an input. The result is computed by <b>your browser's real JS engine</b>; the list is what a naive interpreter must work out each time. (Basic tiering: <a href="../compilers/index.html#/runtime">Runtimes, GC &amp; JITs</a>.)</p>`,
        note: ['The core trick', 'A JIT does not make dynamic code static. It <b>watches</b> which cases really happen, bets that the future looks like the past, and keeps an escape hatch for when it does not.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const isAdd = st.cat === 'add', list = isAdd ? ADD : PROP, pk = st.pick[st.cat];
            const it = list.find(x => x[0] === pk), r = runReal(isAdd ? it[2] : () => it[2](it[3]()));
            const exprT = isAdd ? `a + b  with  a, b = ${it[1].replace(' + ', ', ')}` : `a.x  with  a = ${it[1]}`;
            page(api, `<div class="lkb-row">${chips([['add', 'a + b'], ['prop', 'a.x']], st.cat, 'cat')}<span class="lkb-s">choose an input:</span></div>
              <div class="lkb-row">${chips(list.map(x => [x[0], esc(x[1])]), pk, 'pick', 'sq')}</div>
              <div class="lkb-card act"><div class="lkb-h">Real result, computed live</div><div class="lkb-m lkb-b" style="font-size:15px">${esc(exprT)}</div>
                <div class="lkb-big ${r.err ? 'lkb-bd' : 'lkb-ok'}" style="margin-top:4px;overflow-wrap:anywhere">${esc(r.v)}</div><div class="lkb-s">type of result: ${r.t}</div></div>
              <div class="lkb-card"><div class="lkb-h">What the engine must figure out: ${it[3] || it[4]}</div>
                <ol style="margin:0;padding-left:20px">${(isAdd ? it[4] : it[5]).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
              <div class="lkb-card warn"><div class="lkb-h">The JIT's bet</div>${isAdd ? 'After a few calls that all saw <b>two small integers</b>, compile <code>add</code> as one machine add, guarded by a type check.' : 'After a few calls that all saw the <b>same object layout</b>, compile <code>a.x</code> as one memory load at a fixed offset, guarded by a layout check.'}</div>`);
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'cat') st.cat = v; else st.pick[st.cat] = v; draw(); });
          draw();
        },
        code: st => st.cat === 'add'
          ? codeP('The slow, general path of +', ['function add(a, b) {', '  if (isNumber(a) && isNumber(b)) return a + b   // numeric', '  a = ToPrimitive(a)   // may call valueOf / toString', '  b = ToPrimitive(b)', '  if (isString(a) || isString(b))', '    return ToString(a) + ToString(b)           // concat', '  return ToNumber(a) + ToNumber(b)', '}', '// a simplified view of the language spec, not real engine code'], [1, 4])
          : codeP('The slow, general path of a.x', ['function get(a, key) {', '  if (a == null) throw new TypeError(...)', '  for (let o = box(a); o; o = o.__proto__) {', '    const p = o.ownProperty(key)', '    if (p) return p.isAccessor ? p.get.call(a) : p.value', '  }', '  return undefined', '}', '// Proxy objects intercept even this. Simplified.'], [3, 4]),
        panel: st => { const isAdd = st.cat === 'add'; return { title: 'Why it is hard', rows: [{ k: 'Possible types of a', v: 'any' }, { k: 'Can run user code?', v: isAdd ? 'valueOf, toString' : 'getters, Proxy', hl: true }, { k: 'Cost if done naively', v: 'many checks' }, { k: 'Cost if the bet holds', v: '1 check + 1 op' }], foot: 'The whole art of a dynamic-language VM is making the common case cheap while staying correct for the weird cases.' }; },
      },
      // 2 ───────────────────────────────
      {
        title: 'Tiers and the warm-up curve', tag: 'Play',
        body: `<p>Engines start in an <b>interpreter</b> and move hot code up through <b>tiers</b>: each is slower to produce but faster to run. The solid line is the cost of one call; the dashed line is the <b>average so far</b>, which is what a naive timer sees.</p>
               <p>Press play, switch engine, and raise the threshold slider to delay each tier-up.</p>`,
        note: ['Real tiers', 'V8: Ignition (interpreter), Sparkplug (baseline), Maglev (mid-tier, shipped in Chrome 117), TurboFan. HotSpot: interpreter, C1, C2. The call counts and costs here are <b>illustrative</b>; real engines also weigh loops, bytecode size and feedback.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const el = page(api, `<div class="lkb-row">${chips([['v8', 'V8'], ['jvm', 'JVM']], st.eng, 'eng')}<button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="rs">Reset</button>
              <label class="slider">threshold ×<input type="range" id="sc" min="1" max="8" step="1" value="${st.sc}"><b id="scv">${st.sc}</b></label></div>
              <div class="lkb-card" id="chart" style="flex:1;min-height:0;display:flex;align-items:center"></div><div class="lkb-card" id="rd"></div>`);
          const draw = () => {
            const E = ENG[st.eng], n = Math.max(1, Math.round(Math.pow(10, st.p * 5))), t = tierAt(E, n, st.sc);
            el.querySelector('#chart').innerHTML = warmChart(E, st.sc, st.p);
            el.querySelector('#rd').innerHTML = `<div class="lkb-row"><span class="lkb-tag lkb-pop" style="background:${E.tiers[t][4]};color:#fff;border:0">${E.tiers[t][0]}</span><span class="lkb-s">${E.tiers[t][1]}</span><span class="lkb-m">call #${n.toLocaleString()}</span><span class="lkb-m">one call: <b>${E.tiers[t][2]}</b></span><span class="lkb-m lkb-or">average so far: <b>${(totalCost(E, n, st.sc) / n).toFixed(1)}</b></span></div>`;
            api.refresh();
          };
          const tick = () => { st.p = Math.min(1, st.p + 0.008); draw(); if (st.p >= 1) { T.clear(); st.running = false; el.querySelector('[data-a=play]').textContent = '▶ Replay'; } };
          on(api, (a, b) => {
            if (a === 'play') { if (st.p >= 1) st.p = 0; st.running = !st.running; T.clear(); b.textContent = st.running ? '⏸ Pause' : '▶ Play'; if (st.running) T.every(40, tick); }
            if (a === 'rs') { T.clear(); st.running = false; st.p = 0; el.querySelector('[data-a=play]').textContent = '▶ Play'; draw(); }
            if (a.startsWith('eng:')) { st.eng = a.slice(4); el.querySelectorAll('[data-a^="eng:"]').forEach(x => x.classList.toggle('on', x.dataset.a === a)); draw(); }
          });
          el.querySelector('#sc').oninput = e => { st.sc = +e.target.value; el.querySelector('#scv').textContent = st.sc; draw(); };
          st.running = false; draw();
        },
        code: st => st.eng === 'v8'
          ? codeP('Watch V8 do it (real flags)', ['// node --trace-opt --trace-deopt app.js', 'function add(a, b) { return a + b }', 'for (let i = 0; i < 1e6; i++) add(i, 1)', '', '// V8 logs lines such as:', '//   marking <JSFunction add> for optimization', '//   compiling method ... using TurboFan', '// flags change between versions: run', '//   node --v8-options | grep -i opt'], [0, 4, 5, 6])
          : codeP('Watch HotSpot do it (real flags)', ['// java -XX:+PrintCompilation Hot', 'static int add(int a, int b) { return a + b; }', 'for (int i = 0; i < 1_000_000; i++) add(i, 1);', '', '// each log line shows a tier number', '// 1-3 = C1 code, 4 = C2 code', '// and "made not entrant" = deopt']),
        panel: st => { const E = ENG[st.eng], n = Math.max(1, Math.round(Math.pow(10, st.p * 5))); return { title: 'Warm-up numbers', rows: [{ k: 'Steady-state cost', v: E.tiers[E.tiers.length - 1][2] }, { k: 'First-call cost', v: E.tiers[0][2] }, { k: 'Slowdown at start', v: (E.tiers[0][2] / E.tiers[E.tiers.length - 1][2]).toFixed(0) + '×', hl: true }, { k: 'Calls so far', v: n.toLocaleString() }, { k: 'Average cost so far', v: (totalCost(E, n, st.sc) / n).toFixed(1) }], foot: 'All numbers illustrative. Compilation happens on background threads, so the program keeps running in the lower tier meanwhile.' }; },
      },
      // 3 ───────────────────────────────
      {
        title: 'Hidden classes and inline caches', tag: 'Play',
        body: `<p>An object is not a hash map: engines give objects with the same properties added <b>in the same order</b> one shared <b>shape</b> (V8: a hidden class), so <code>x</code> is always at the same slot. A call site remembers <b>(shape → offset)</b> in an <b>inline cache</b>.</p>
               <p>Click an object, add properties (order matters!), then call <code>getX</code>. Watch the cache go mono → poly → <b>megamorphic</b>.</p>`,
        note: ['Why order matters', '<code>{x:1, y:2}</code> and <code>{y:2, x:1}</code> end up with <b>different shapes</b> in V8, so they cannot share one cache entry. That is why constructors initialise properties in a fixed order.'],
        scene(api) {
          const st = api.st; const SH = ['', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c6'];
          const el = page(api, `<div class="lkb-row"><span class="lkb-s">presets:</span>${chips([['same', 'one shape'], ['two', 'two shapes'], ['many', 'many shapes']], '', 'pre')}</div>
            <div class="lkb-g2" id="objs" style="grid-template-columns:repeat(3,1fr)"></div>
            <div class="lkb-row" id="edit"></div>
            <div class="lkb-card" id="site"></div>`);
          const draw = () => {
            el.querySelector('#objs').innerHTML = st.objs.map((o, i) => { const sh = shapeOf(o);
              return `<div class="lkb-card ${i === st.sel ? 'act' : ''}" data-a="sel:${i}" style="cursor:pointer;padding:8px"><div class="lkb-row" style="justify-content:space-between"><b>${o.n}</b><span class="lkb-tag lkb-c${Math.min(sh, 6)}">shape S${sh}</span></div>
                <div class="lkb-row" style="gap:3px;margin-top:6px;flex-wrap:nowrap">${o.props.map((p, k) => `<div style="flex:1;text-align:center;border:1.5px solid var(--ink3);border-radius:6px;padding:2px 0"><div class="lkb-s" style="font-size:10px">slot ${k}</div><b class="lkb-m">${p}</b></div>`).join('') || '<span class="lkb-s">no properties</span>'}</div></div>`; }).join('');
            const o = st.objs[st.sel];
            el.querySelector('#edit').innerHTML = `<span class="lkb-s">edit <b>${o.n}</b>:</span>` + ['x', 'y', 'z', 'w'].map(p => `<button class="lkb-chip sq" data-a="add:${p}" ${o.props.includes(p) ? 'style="opacity:.35"' : ''}>+${p}</button>`).join('') + `<button class="lkb-chip sq" data-a="pop">undo last</button>`;
            const ic = st.ic, stt = icState(ic);
            const col = { uninitialised: 'var(--ink3)', monomorphic: 'var(--accent)', polymorphic: 'var(--on)', megamorphic: 'var(--bad)' }[stt];
            el.querySelector('#site').innerHTML = `<div class="lkb-row" style="justify-content:space-between"><span class="lkb-m lkb-b">function getX(o) { return o.x; }</span><span class="lkb-tag" style="background:${col};color:${stt === 'polymorphic' ? '#2a1d00' : '#fff'};border:0">${stt}</span></div>
              <div class="lkb-row" style="margin:8px 0">${chips([['one', 'call with ' + o.n], ['six', 'call A..F'], ['hund', 'run 120 calls'], ['clr', 'clear cache']], '', 'run', 'sq')}</div>
              <div class="lkb-h">inline cache (shape → offset of x)</div><div class="lkb-row" style="min-height:30px">${ic.mega ? '<span class="lkb-s">no entries: too many shapes, falls back to a generic lookup every call</span>' : ic.entries.map(e => `<span class="lkb-tag lkb-pop" style="border-color:var(--accent)">S${e.sh} → ${e.off < 0 ? 'absent' : 'slot ' + e.off}</span>`).join('') || '<span class="lkb-s">empty</span>'}</div>
              <div class="lkb-row lkb-m" style="margin-top:6px"><span>calls <b>${ic.calls}</b></span><span class="lkb-ok">fast hits <b>${ic.hits}</b></span><span class="lkb-bd">slow lookups <b>${ic.slow}</b></span><span>avg cost <b>${ic.calls ? (ic.cost / ic.calls).toFixed(1) : '–'}</b> <span class="lkb-s">(illustrative)</span></span></div>
              <div class="lkb-s lkb-m" style="margin-top:4px;min-height:60px">${ic.log.map(l => esc(l)).join('<br>')}</div>`;
            api.refresh();
          };
          on(api, a => {
            const [k, v] = a.split(':'), o = st.objs[st.sel];
            if (k === 'sel') st.sel = +v;
            else if (k === 'add') { if (!o.props.includes(v)) { o.props.push(v); o.vals.push(o.n.charCodeAt(0) * 10 + o.props.length); } }
            else if (k === 'pop') { o.props.pop(); o.vals.pop(); }
            else if (k === 'pre') { st.objs = objs0(v); st.ic = mkIC(); st.sel = 0; }
            else if (k === 'run') {
              if (v === 'clr') st.ic = mkIC();
              if (v === 'one') icCall(st.ic, o);
              if (v === 'six') st.objs.forEach(x => icCall(st.ic, x));
              if (v === 'hund') for (let i = 0; i < 120; i++) icCall(st.ic, st.objs[i % st.objs.length]);
            }
            draw();
          });
          draw();
        },
        code: st => codeP('What the cache does (simplified)', ['function getX(o) {          // one call site', '  const s = o.shape;', '  if (s === cache.s1) return o.slots[cache.off1];  // monomorphic', '  if (s === cache.s2) return o.slots[cache.off2];  // polymorphic', '  // ... up to ~4 entries in V8', '  return slowLookup(o, "x");  // miss: search, then update cache', '}', '// beyond that: megamorphic, use a global lookup table'], icState(st.ic) === 'monomorphic' ? [2] : icState(st.ic) === 'polymorphic' ? [2, 3] : icState(st.ic) === 'megamorphic' ? [7] : []),
        panel: st => { const ic = st.ic, shapes = new Set(st.objs.map(shapeOf)).size; return { title: 'Inline cache', rows: [{ k: 'State', v: icState(ic), hl: icState(ic) === 'megamorphic' }, { k: 'Distinct shapes alive', v: shapes }, { k: 'Cache entries', v: ic.entries.length }, { k: 'Fast hits', v: ic.hits }, { k: 'Slow lookups', v: ic.slow, hl: true }], foot: 'Monomorphic code can be compiled to one guarded load. Megamorphic code cannot, and everything that calls it loses optimisations too.' }; },
      },
      // 4 ───────────────────────────────
      {
        title: 'Speculate, then deoptimise', tag: 'Play',
        body: `<p>The optimiser compiles using <b>type feedback</b> collected so far, inserting a <b>guard</b> for each assumption. If a guard fails, the engine <b>deoptimises</b>: it throws the code away and rebuilds the interpreter's frame so execution continues exactly where it was.</p>
               <p>Call <code>add</code> with integers until it is hot, then break the assumption.</p>`,
        note: ['Not a crash', 'Deopts are invisible to the program, only slower. Engines also limit retries: a function that keeps deoptimising is eventually left unoptimised or compiled generically.'],
        scene(api) {
          const st = api.st;
          const el = page(api, `<div class="lkb-row">${chips([['int', 'add(2, 3)'], ['dbl', 'add(1.5, 0.5)'], ['str', 'add("a", "b")']], '', 'call', 'sq')}<button class="sbtn" data-a="rs">Reset</button></div>
            <div class="lkb-g2"><div class="lkb-card" id="tier"></div><div class="lkb-card" id="code"></div></div><div class="lkb-card" id="log"></div>`);
          const draw = () => {
            const S = st.sp, opt = S.tier === 'opt', fl = S.last && S.last.flash;
            el.querySelector('#tier').className = 'lkb-card ' + (fl === 'deopt' ? 'bad lkb-shake' : opt ? 'ok' : 'act');
            el.querySelector('#tier').innerHTML = `<div class="lkb-h">Running in</div><div class="lkb-big">${opt ? 'optimised code' : 'interpreter'}</div><div class="lkb-s">type feedback: <b class="lkb-m">${S.fb}</b> · calls: ${S.calls} · deopts: <b class="${S.deopts ? 'lkb-bd' : ''}">${S.deopts}</b></div>
              <div class="lkb-bar" style="margin-top:8px"><i style="width:${opt ? 100 : S.n / 4 * 100}%;background:${opt ? 'var(--accent)' : 'var(--on)'}"></i></div><div class="lkb-s">${opt ? 'compiled' : 'calls until hot: ' + (4 - S.n)}</div>`;
            const g = S.compiled;
            el.querySelector('#code').innerHTML = `<div class="lkb-h">Optimised add(a, b)</div>` + (opt ? `<pre class="lkb-pre">${g === 'any' ? 'call generic_add(a, b)   ; no bet,\n                          ; works for any type' : `guard a is ${g === 'int' ? 'small int' : 'number'}  ; else DEOPT\nguard b is ${g === 'int' ? 'small int' : 'number'}  ; else DEOPT\n${g === 'int' ? 'add  r1, r2        ; + overflow check' : 'addsd x1, x2       ; float add'}\nret`}</pre>` : '<div class="lkb-s">not compiled yet: the interpreter is still collecting feedback.</div>');
            el.querySelector('#log').innerHTML = `<div class="lkb-h">Event log</div><div class="lkb-m" style="font-size:12px;min-height:90px">${S.log.map((l, i) => `<div style="opacity:${1 - i * .13}">${esc(l)}</div>`).join('')}</div>`;
            api.refresh();
          };
          on(api, a => { const [k, v] = a.split(':'); if (k === 'rs') st.sp = mkSp(); else spCall(st.sp, ...{ int: [2, 3], dbl: [1.5, 0.5], str: ['a', 'b'] }[v]); draw(); });
          draw();
        },
        code: st => { const S = st.sp; return codeP('Reconstructing the interpreter frame', ['// at a guard failure the engine must know:', '//   which bytecode instruction to resume at', '//   where each local / temporary lives right now', '//   (registers, stack slots, or values it elided)', 'if (!isSmallInt(a)) {', '  frame = materialize(deoptInfo)   // rebuild state', '  interpreter.resume(frame, pc)    // keep going', '}'], S.last && S.last.flash === 'deopt' ? [4, 5, 6] : []); },
        panel: st => { const S = st.sp; return { title: 'Cost', rows: [{ k: 'Total cost so far', v: S.cost }, { k: 'Interpreted call', v: 10 }, { k: 'Optimised call', v: '1' }, { k: 'Deopt event', v: '60', hl: true }], foot: 'Illustrative units. A deopt is expensive, which is why engines prefer not to speculate on things that keep changing.' }; },
      },
      // 5 ───────────────────────────────
      {
        title: 'Why microbenchmarks mislead', tag: 'Play',
        body: `<p>A short benchmark measures the <b>warm-up</b>, not the program. Drag the slider to see how the same function looks "slow" when you time only a few calls. Then press <b>Measure for real</b> to time your own browser's engine over rounds.</p>`,
        note: ['Use a harness', 'Java has <b>JMH</b> for exactly this reason: it forks processes, warms up, and guards against dead-code elimination. CPython before 3.11 has almost no warm-up curve; since 3.11 its specializing interpreter has a small one, and PyPy has a large one.'],
        scene(api) {
          const st = api.st; const E = ENG.v8;
          const el = page(api, `<div class="lkb-card"><div class="lkb-h">Model: time a loop of N calls (illustrative units)</div>
              <div class="lkb-row"><label class="slider">N = <input type="range" id="n" min="1" max="60" value="${st.bn || 24}"><b id="nv"></b></label></div><div id="mod"></div></div>
            <div class="lkb-card"><div class="lkb-h">Real: your browser's engine, now</div><div class="lkb-row"><button class="sbtn pri" data-a="meas">Measure for real</button><span class="lkb-s">8 rounds of 300,000 calls, ms per round</span></div><div id="real" style="margin-top:8px"></div></div>
            <div class="lkb-row">${chips([['dce', 'dead code'], ['cf', 'constant folding'], ['gc', 'GC and noise'], ['one', 'one run']], st.trap, 'trap', 'sq')}</div><div class="lkb-card" id="trap"></div>`);
          const N_ = () => Math.round(Math.pow(10, +el.querySelector('#n').value / 12));
          const mod = () => {
            const n = N_(); el.querySelector('#nv').textContent = n.toLocaleString();
            const avg = totalCost(E, n, 1) / n, ss = E.tiers[3][2];
            el.querySelector('#mod').innerHTML = `<div class="lkb-row lkb-m" style="margin:6px 0"><span>measured average: <b class="lkb-or">${avg.toFixed(1)}</b></span><span>true steady state: <b class="lkb-ok">${ss}</b></span><span>you would conclude it is <b class="lkb-bd">${(avg / ss).toFixed(1)}×</b> slower</span></div>
              <div class="lkb-bar"><i style="width:${Math.min(100, avg)}%;background:var(--on)"></i></div><div class="lkb-bar" style="margin-top:4px"><i style="width:${ss}%"></i></div>`;
          };
          const TRAP = { dce: 'If the result is never used, the optimiser may delete the whole loop: you time nothing. Consume the result (a "black hole"/sink).', cf: 'If inputs are compile-time constants the optimiser may compute the answer once, at compile time. Vary the inputs.', gc: 'Allocation-heavy code gets timed along with garbage collection; one noisy run can differ by a lot. Repeat and look at the spread.', one: 'One run can include the interpreter, compilation pauses and cold caches. Warm up first, then measure many iterations.' };
          const trapDraw = () => el.querySelector('#trap').innerHTML = st.trap ? esc(TRAP[st.trap]) : '<span class="lkb-s">Click a trap to read about it.</span>';
          let sink = 0;
          const work = i => (i * 31 + 7) % 1000;
          const real = () => {
            const out = [];
            for (let r = 0; r < 8; r++) { const t0 = performance.now(); let s = 0; for (let i = 0; i < 300000; i++) s += work(i); sink += s; out.push(performance.now() - t0); }
            st.bench = out;
          };
          const realDraw = () => { const b = st.bench; const mx = b ? Math.max(...b) : 1; el.querySelector('#real').innerHTML = b ? `<div class="lkb-row" style="align-items:flex-end;gap:6px;height:70px">${b.map((v, i) => `<div style="flex:1;text-align:center"><div style="height:${Math.max(3, v / mx * 52)}px;background:${i === 0 ? 'var(--on)' : 'var(--accent)'};border-radius:4px 4px 0 0"></div><div class="lkb-s lkb-m" style="font-size:10.5px">${v.toFixed(1)}</div></div>`).join('')}</div><div class="lkb-s">Measured just now; yours will differ. Modern engines often warm up fast on tiny loops, so round 1 may or may not stand out.</div>` : '<span class="lkb-s">Not measured yet.</span>'; };
          on(api, a => { if (a === 'meas') { real(); realDraw(); } else if (a.startsWith('trap:')) { st.trap = a.slice(5); el.querySelectorAll('[data-a^="trap:"]').forEach(x => x.classList.toggle('on', x.dataset.a === a)); trapDraw(); } });
          el.querySelector('#n').oninput = e => { st.bn = +e.target.value; mod(); };
          mod(); realDraw(); trapDraw(); api.refresh();
        },
        code: () => codeP('A fair-ish benchmark shape', ['function bench(f, iters) {', '  for (let i = 0; i < 1e5; i++) sink += f(i)  // warm-up', '  const t0 = performance.now()', '  for (let i = 0; i < iters; i++) sink += f(i)', '  return (performance.now() - t0) / iters', '}', '// sink is read afterwards so nothing is dead code'], [1, 3]),
        panel: () => ({ title: 'Checklist', rows: [{ k: 'Warm up first', v: 'yes' }, { k: 'Use the result', v: 'yes' }, { k: 'Vary the inputs', v: 'yes' }, { k: 'Repeat, report spread', v: 'yes' }, { k: 'Real harness', sub: 'JMH, pytest-benchmark', v: 'best' }], foot: 'The goal is to measure the program as users will run it: warmed up, or cold if that is the real case (a CLI tool run once).' }),
      },
      // 6 ───────────────────────────────
      {
        title: 'Tracing JITs vs method JITs', tag: 'Deep dive',
        body: `<p>HotSpot and V8 compile <b>whole methods</b>. LuaJIT and PyPy are <b>tracing</b> JITs: they record the straight-line path one hot loop iteration takes, guard every branch, and compile just that <b>trace</b>.</p>
               <p>Change how often the rare branch fires. Off-trace iterations take a <b>side exit</b>; hot exits get their own side trace.</p>`,
        note: ['Who does what', 'LuaJIT is a tracing JIT. PyPy traces too, but its tracer is generated from the interpreter itself (a <i>meta-tracing</i> JIT built on RPython). Firefox once had TraceMonkey, later replaced by method-based JITs.'],
        scene(api) {
          const st = api.st, Nn = 60;
          const el = page(api, `<div class="lkb-card"><span class="lkb-m">for i in 1..60: &nbsp; if i % <b id="kv"></b> == 0: rare() &nbsp; else: common()</span>
              <div class="lkb-row" style="margin-top:6px"><label class="slider">rare every K = <input type="range" id="k" min="2" max="20" value="${st.K}"><b id="kk">${st.K}</b></label><label class="slider">hot-exit threshold = <input type="range" id="th" min="1" max="6" value="${st.tr}"><b id="thv">${st.tr}</b></label></div></div>
            <div class="lkb-card"><div class="lkb-h">Tracing JIT (LuaJIT, PyPy style)</div><div id="tr"></div></div>
            <div class="lkb-card"><div class="lkb-h">Method JIT (HotSpot, V8 style)</div><div id="mt"></div></div>
            <div class="lkb-row lkb-s">${[['int', 'interpreted', 'var(--ink3)'], ['rec', 'recording the trace', 'var(--on)'], ['trace', 'on trace (fast)', 'var(--accent)'], ['exit', 'side exit (slow)', 'var(--bad)'], ['side', 'on side trace', '#4f86e8']].map(([, t, c]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};vertical-align:-1px"></i> ${t}</span>`).join('')}</div>`);
          const COL = { int: 'var(--ink3)', rec: 'var(--on)', rec2: '#4f86e8', trace: 'var(--accent)', exit: 'var(--bad)', side: '#4f86e8' };
          const strip = cells => `<div style="display:flex;gap:2px">${cells.map((c, i) => `<div title="iteration ${i + 1}" style="flex:1;height:22px;border-radius:3px;background:${COL[c]}"></div>`).join('')}</div>`;
          const draw = () => {
            const r = traceRun(st.K, Nn, 3, st.tr); el.querySelector('#kv').textContent = st.K;
            const nt = r.cells.filter(c => c === 'trace').length, ne = r.cells.filter(c => c === 'exit').length, ns = r.cells.filter(c => c === 'side' || c === 'rec2').length;
            el.querySelector('#tr').innerHTML = strip(r.cells) + `<div class="lkb-m lkb-s" style="margin-top:6px">trace recorded: <b>${r.trace === 'common' ? 'the common path' : 'the RARE path (bad luck: the recorded iteration happened to be a K-th one)'}</b> · on trace <b>${nt}</b> · side exits <b>${ne}</b> · side trace ${r.side ? '<b class="lkb-ok">compiled</b>' : 'none yet'}</div>`;
            const mc = r.cells.map((_, i) => i < 3 ? 'int' : 'side');
            el.querySelector('#mt').innerHTML = strip(mc) + `<div class="lkb-m lkb-s" style="margin-top:6px">compiles the whole function once, both branches, using the profile; branches never seen become deopt points</div>`;
            st.trace = r; api.refresh();
          };
          el.querySelector('#k').oninput = e => { st.K = +e.target.value; el.querySelector('#kk').textContent = st.K; draw(); };
          el.querySelector('#th').oninput = e => { st.tr = +e.target.value; el.querySelector('#thv').textContent = st.tr; draw(); };
          draw();
        },
        code: st => { const r = st.trace || traceRun(st.K, 60, 3, st.tr); const com = r.trace !== 'rare'; return codeP('The recorded trace (simplified IR)', ['trace 1 (loop):', com ? '  guard  i % K != 0      ; else side exit' : '  guard  i % K == 0      ; else side exit', com ? '  v = common_op(i)        ; inlined, no calls' : '  v = rare_op(i)', '  i = i + 1', '  guard  i <= 60         ; loop condition', '  jump trace 1           ; straight back to the top', '', '// a side exit that fires often gets its own trace,', '// linked to this one at the exit'], [1, 2]); },
        panel: st => { const r = st.trace || traceRun(st.K, 60, 3, st.tr); return { title: 'Tracing, by the numbers', rows: [{ k: 'Iterations', v: 60 }, { k: 'On the main trace', v: r.cells.filter(c => c === 'trace').length }, { k: 'Side exits taken', v: r.cells.filter(c => c === 'exit').length, hl: true }, { k: 'Side trace?', v: r.side ? 'yes' : 'no' }], foot: 'Tracing shines on loops with one dominant path and struggles when a hot loop has many equally likely branches (trace explosion). Thresholds here are illustrative.' }; },
      },
      // 7 ───────────────────────────────
      {
        title: 'Copy-and-patch: a JIT from templates', tag: 'Deep dive',
        body: `<p>Python 3.13 ships an <b>experimental JIT</b> (PEP 744) built on <b>copy-and-patch</b>: at <i>build</i> time, small machine-code <b>stencils</b> are compiled for each micro-operation, with holes. At <i>run</i> time the JIT just copies the stencils in order and <b>patches</b> the holes.</p>
               <p>Pick operations and press <b>Copy and patch</b>.</p>`,
        note: ['Honest status', 'In 3.13 it is off by default, needs a special build, and gives modest speedups. The idea comes from a 2021 paper by Haoran Xu and Fredrik Kjolstad. The bytes below are real x86-64 encodings, but real stencils are produced by LLVM and look different.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const op = st.cpStep;
            let out = [], rows = '';
            st.prog.forEach(([name, arg], i) => {
              const S_ = STENCIL[name]; const argv = S_.arg === 'slot' ? SLOTS[arg] & 255 : S_.arg === 'const' ? arg : null;
              const raw = name === 'ADD' ? S_.bytes() : S_.arg === 'slot' ? S_.bytes(HEX(argv)) : S_.bytes(arg);
              const tmpl = name === 'ADD' ? raw : raw.map((b, k) => S_.hole.includes(k) ? '??' : b);
              const patched = i < op;
              rows += `<tr><td><b>${name}${arg !== undefined ? ' ' + arg : ''}</b></td><td>${tmpl.map(b => `<span class="lkb-tag" style="${b === '??' ? 'color:var(--bad)' : ''}">${b}</span>`).join(' ')}</td><td>${patched ? raw.map((b, k) => `<span class="lkb-tag ${S_.hole.includes(k) ? 'lkb-c3' : ''}">${b}</span>`).join(' ') : '<span class="lkb-s">not copied yet</span>'}</td></tr>`;
              if (patched) out.push(...raw);
            });
            page(api, `<div class="lkb-card"><div class="lkb-h">Micro-op program: <span class="lkb-m">c = a + 7</span></div><div class="lkb-row">${st.prog.map(([n, a]) => `<span class="lkb-tag">${n}${a !== undefined ? ' ' + a : ''}</span>`).join('')}</div>
              <div class="lkb-row" style="margin-top:8px"><button class="sbtn pri" data-a="step">Copy and patch next</button><button class="sbtn" data-a="all">All</button><button class="sbtn" data-a="rs">Reset</button>
              <span class="lkb-s">constant:</span>${[3, 7, 100].map(v => `<button class="lkb-chip sq ${st.prog[1][1] === v ? 'on' : ''}" data-a="c:${v}">${v}</button>`).join('')}<span class="lkb-s">source slot:</span>${['a', 'b'].map(v => `<button class="lkb-chip sq ${st.prog[0][1] === v ? 'on' : ''}" data-a="s:${v}">${v}</button>`).join('')}</div></div>
              <div class="lkb-card"><table class="lkb-t"><tr><th>stencil</th><th>template bytes (hole = ??)</th><th>copied and patched</th></tr>${rows}</table></div>
              <div class="lkb-card ${op >= st.prog.length ? 'ok' : ''}"><div class="lkb-h">Generated code buffer (${out.length} bytes)</div><div class="lkb-m" style="font-size:12px;overflow-wrap:anywhere">${out.join(' ') || '(empty)'}</div></div>`);
            api.refresh();
          };
          on(api, a => {
            const [k, v] = a.split(':');
            if (k === 'step') st.cpStep = Math.min(st.prog.length, st.cpStep + 1);
            if (k === 'all') st.cpStep = st.prog.length;
            if (k === 'rs') st.cpStep = 0;
            if (k === 'c') { st.prog[1][1] = +v; st.cpStep = 0; }
            if (k === 's') { st.prog[0][1] = v; st.cpStep = 0; }
            draw();
          });
          draw();
        },
        code: st => codeP('What the JIT does, in essence', ['for (uop of trace) {', '  stencil = STENCILS[uop.opcode]      // built ahead of time', '  memcpy(out, stencil.code, stencil.len)', '  for (hole of stencil.holes)         // relocations', '    patch(out + hole.offset, uop.operand)', '  out += stencil.len                  // falls into the next', '}', '// no register allocator, no instruction selection:', '// the C compiler already did that, once, offline'], st.cpStep ? [1, 2, 3, 4] : []),
        panel: st => ({ title: 'Why it is cheap', rows: [{ k: 'Heavy lifting', sub: 'LLVM, at build time', v: 'offline' }, { k: 'JIT work per op', sub: 'copy + patch', v: 'tiny' }, { k: 'Code quality', sub: 'no cross-op optimisation', v: 'modest' }, { k: 'Stencils copied', v: `${st.cpStep}/${st.prog.length}`, hl: true }], foot: 'Compile fast, optimise little: a good fit for adding a JIT to an interpreter without writing a whole optimising compiler.' }),
      },
      // 8 ───────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Three questions on warm-up, caches and speculation.</p>`,
        scene(api) {
          page(api, `<div class="lkb-card ok" style="margin:auto;max-width:520px"><div class="lkb-h">You learned</div><ol style="margin:0;padding-left:20px"><li>Dynamic languages cannot be fast without <b>watching</b> real types.</li><li>Tiers trade compile time for speed: slow first, fast later.</li><li><b>Shapes + inline caches</b> turn a.x into one guarded load.</li><li><b>Guards and deopt</b> make speculation safe.</li><li>Microbenchmarks must account for warm-up.</li></ol></div>`);
        },
        panel: () => ({ title: 'Cheat sheet', rows: [{ k: 'Monomorphic', sub: '1 shape', v: 'fastest' }, { k: 'Polymorphic', sub: '2-4 shapes', v: 'ok' }, { k: 'Megamorphic', sub: '5+ shapes', v: 'slow' }, { k: 'Guard fails', v: 'deopt' }, { k: 'Tracing JIT', sub: 'LuaJIT, PyPy', v: 'loops' }, { k: 'Method JIT', sub: 'HotSpot, V8', v: 'functions' }] }),
        quiz: [
          { q: 'Why do two objects <code>{x:1, y:2}</code> and <code>{y:2, x:1}</code> matter to a call site <code>o.x</code>?', o: ['They have different shapes, so the inline cache needs two entries', 'The second one is a syntax error', 'JavaScript sorts properties alphabetically so it makes no difference', 'Only the values matter, not the order'], a: 0, why: 'Shapes encode the order properties were added, so the cache must hold one (shape → offset) entry per shape.' },
          { q: 'A function was optimised assuming integers, then called with a string. What happens?', o: ['The program crashes with a type error', 'A guard fails and the engine deoptimises back to the interpreter', 'The string is silently converted to an integer', 'The optimised code is patched in place with no cost'], a: 1, why: 'Guards check the speculation. On failure the engine rebuilds the interpreter frame and continues; the program never notices except for speed.' },
          { q: 'You time a function with only 50 calls and conclude it is slow. The best explanation?', o: ['The JIT is never used for such functions', 'You mostly measured the interpreter and warm-up, not steady state', 'Functions always get slower with more calls', 'Timers cannot measure small loops'], a: 1, why: 'The average over a short run is dominated by the slow early tiers. Warm up first and measure many iterations.' },
        ],
      },
    ],
  });
})();
