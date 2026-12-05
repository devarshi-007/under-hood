// Lesson · Instruction Selection (Compiler Craft)
(() => {
  // ---------- shared helpers for the back-end lessons (guarded: load order is not guaranteed) ----------
  window.BK = window.BK || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg.bk text{font:600 13px var(--sans);fill:var(--ink)} svg.bk .m{font:600 13px var(--mono)} svg.bk .mb{font:800 14px var(--mono)}
      svg.bk .s{font:600 11px var(--mono);fill:var(--ink2)} svg.bk .b{font:800 15px var(--sans)} svg.bk .h{font:800 12px var(--sans);letter-spacing:.08em;fill:var(--ink2)}
      svg.bk .w{fill:#fff} svg.bk .dk{fill:#17181c} svg.bk .mid{text-anchor:middle} svg.bk .end{text-anchor:end}
      svg.bk .bx{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg.bk .bx.alt{fill:var(--panel2)}
      svg.bk .bx.hi{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg.bk .bx.ac{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
      svg.bk .bx.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg.bk .bx.ink{fill:var(--ink);stroke:var(--ink)}
      svg.bk .bx.on{fill:var(--on);stroke:var(--on)} svg.bk .bx.acc{fill:var(--accent);stroke:var(--accent)} svg.bk .bx.red{fill:var(--bad);stroke:var(--bad)}
      svg.bk .bx.on+text.m,svg.bk .bx.on+text.mb{fill:#2a1d00}
      svg.bk .dead{opacity:.32} svg.bk .strike{stroke:var(--bad);stroke-width:2}
      svg.bk .ed{fill:none;stroke:var(--ink3);stroke-width:2} svg.bk .ed.hi{stroke:var(--on);stroke-width:3} svg.bk .ed.ac{stroke:var(--accent);stroke-width:3}
      svg.bk .ed.bad{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:6 4} svg.bk .ed.dash{stroke-dasharray:5 4}
      svg.bk .ed.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:9 7;animation:flow .5s linear infinite}
      svg.bk .arh{fill:var(--ink3)} svg.bk .arh.hi{fill:var(--on)} svg.bk .arh.ac{fill:var(--accent)}
      svg.bk [data-id]{cursor:pointer} svg.bk [data-id]:hover .bx,svg.bk [data-id]:hover .nd{stroke:var(--accent);stroke-width:2.5}
      svg.bk .nd{stroke:var(--ink);stroke-width:1.6}
      svg.bk .pop{animation:bkpop .4s cubic-bezier(.2,1.5,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes bkpop{from{transform:scale(.6);opacity:0}}
      svg.bk .fadein{animation:bkfade .5s ease-out} @keyframes bkfade{from{opacity:0}}
      svg.bk .flash{animation:bkflash .9s ease-out} @keyframes bkflash{0%,30%{fill:var(--on)}}
      svg.bk .slide{animation:bkslide .6s cubic-bezier(.2,.9,.3,1)} @keyframes bkslide{from{transform:translate(var(--dx,0px),var(--dy,0px))}}
      svg.bk .blink{animation:blink 1.1s infinite}
    `;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const SVG = (w, h, s) => `<svg class="scene bk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="bkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh"/></marker>
      <marker id="bkAh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh hi"/></marker>
      <marker id="bkAa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh ac"/></marker></defs>${s}</svg>`;
    // syntax colouring for the code panel: x86 assembly (Intel syntax)
    const asm = l => {
      const i = l.indexOf(';'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      let h = esc(code).replace(/^(\s*)([.\w]+:)/, '$1<span class="s">$2</span>').replace(/^(\s*)([a-z]+)(?=\s|$)/, '$1<span class="k">$2</span>')
        .replace(/(^|[^\w>#])(-?(?:0x[0-9a-f]+|\d+))\b/g, '$1<span class="n">$2</span>');
      return h + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    // three-address code / Mini / C
    const KW = /\b(let|fn|if|else|while|return|print|true|false|goto|int|bool|void|call|param|for|function|const|await|def|while|in|not)\b/g;
    const src = l => {
      const i = l.indexOf('//'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      return esc(code).replace(KW, '<span class="k">$1</span>').replace(/(^|[^\w])(\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    const timers = api => {
      const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
      api.onLeave(clear);
      return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
    };
    // overlay with delegated clicks on [data-a]
    const ov = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    // a second, independent overlay (e.g. top + bottom rows of controls)
    const ov2 = (api, html, fn, pos = 'top') => { const o = document.createElement('div'); o.className = 'overlay ' + pos; o.innerHTML = html; api.stage.parentElement.appendChild(o); api.onLeave(() => o.remove()); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const COL = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf', '#ff7a45', '#c0ca33'];
    return { esc, SVG, asm, src, timers, ov, ov2, onId, COL };
  })();
  const { esc, SVG, asm, src, timers, ov, ov2, onId, COL } = window.BK;

  // ---------- expressions → low-level IR trees ----------
  // a b c d are parameters (in edi esi edx ecx); x y are locals kept in the stack frame
  const ARG = { a: 'edi', b: 'esi', c: 'edx', d: 'ecx' }, R64 = { edi: 'rdi', esi: 'rsi', edx: 'rdx', ecx: 'rcx', eax: 'rax' }, SLOT = { x: 'rbp-4', y: 'rbp-8' };
  function parse(src) {
    const toks = src.match(/\d+|[a-z_]\w*|[-+*()]|\S/gi) || []; let p = 0, id = 0;
    const node = o => (o.id = id++, o), peek = () => toks[p];
    function atom() {
      const t = toks[p++]; if (t == null) throw new Error('the expression ends too early');
      if (/^\d+$/.test(t)) { if (+t > 100000) throw new Error('keep numbers small (≤ 100000)'); return node({ t: 'const', k: +t }); }
      if (ARG[t]) return node({ t: 'reg', v: t }); if (SLOT[t]) return node({ t: 'mem', v: t });
      if (t === '(') { const e = add(); if (toks[p++] !== ')') throw new Error('missing ")"'); return e; }
      throw new Error(/^[a-z_]/i.test(t) ? `unknown name "${t}": use a b c d (params) or x y (locals)` : `unexpected "${t}"`);
    }
    function mul() { let l = atom(); while (peek() === '*') { p++; l = node({ t: 'bin', op: '*', l, r: atom() }); } return l; }
    function add() { let l = mul(); while (peek() === '+' || peek() === '-') { const op = toks[p++]; l = node({ t: 'bin', op, l, r: mul() }); } return l; }
    const e = add(); if (p < toks.length) throw new Error(`unexpected "${toks[p]}"`);
    return e;
  }
  const nodes = (n, out = []) => { out.push(n); if (n.t === 'bin') { nodes(n.l, out); nodes(n.r, out); } return out; };
  const label = n => n.t === 'reg' ? ARG[n.v] : n.t === 'mem' ? 'MEM' : n.t === 'const' ? String(n.k) : { '+': 'ADD', '-': 'SUB', '*': 'MUL' }[n.op];
  const sub = n => n.t === 'reg' ? n.v : n.t === 'mem' ? n.v + ' @ ' + SLOT[n.v] : '';
  const memOp = n => `DWORD PTR [${SLOT[n.v]}]`;
  const MN = { '+': 'add', '-': 'sub', '*': 'imul' };
  const comm = op => op !== '-';

  // ---------- tiles: patterns rooted at a node ----------
  // each tile: name, cov (nodes covered), kids [{n, how: 'into'|'val'}], asm(dst, ops) → lines
  function addrDecomps(n, top) {
    const out = [];
    if (!top) out.push({ terms: [{ n, s: 1 }], disp: 0, cov: [] });
    if (!top && n.t === 'const') out.push({ terms: [], disp: n.k, cov: [n] });
    if (n.t === 'bin' && n.op === '+') addrDecomps(n.l, false).forEach(A => addrDecomps(n.r, false).forEach(B => out.push({ terms: A.terms.concat(B.terms), disp: A.disp + B.disp, cov: [n, ...A.cov, ...B.cov] })));
    if (n.t === 'bin' && n.op === '-' && n.r.t === 'const') addrDecomps(n.l, false).forEach(A => out.push({ terms: A.terms, disp: A.disp - n.r.k, cov: [n, n.r, ...A.cov] }));
    if (n.t === 'bin' && n.op === '*') [[n.l, n.r], [n.r, n.l]].forEach(([X, C]) => {
      if (C.t !== 'const') return;
      if ([2, 4, 8].includes(C.k)) out.push({ terms: [{ n: X, s: C.k }], disp: 0, cov: [n, C] });
      if ([3, 5, 9].includes(C.k)) out.push({ terms: [{ n: X, s: 1 }, { n: X, s: C.k - 1 }], disp: 0, cov: [n, C] });
    });
    return out;
  }
  function tiles(n) {
    if (n.t !== 'bin') return [];
    const T = [], { op, l, r } = n;
    T.push({ name: `${MN[op]} r, r`, cov: [n], kids: [{ n: l, how: 'into' }, { n: r, how: 'val' }], asm: (d, o) => [`${MN[op]} ${d}, ${o[1]}`] });
    [[l, r], ...(comm(op) ? [[r, l]] : [])].forEach(([X, Y]) => {
      if (Y.t === 'const') T.push(op === '*' ? { name: 'imul r, r, imm', cov: [n, Y], kids: [{ n: X, how: 'val' }], asm: (d, o) => [`imul ${d}, ${o[0]}, ${Y.k}`] }
        : { name: `${MN[op]} r, imm`, cov: [n, Y], kids: [{ n: X, how: 'into' }], asm: d => [`${MN[op]} ${d}, ${Y.k}`] });
      if (Y.t === 'mem') T.push({ name: `${MN[op]} r, [mem]`, cov: [n, Y], kids: [{ n: X, how: 'into' }], asm: d => [`${MN[op]} ${d}, ${memOp(Y)}`] });
    });
    addrDecomps(n, true).forEach(D => {
      const sc = D.terms.filter(t => t.s > 1);
      if (!D.terms.length || D.terms.length > 2 || sc.length > 1 || D.cov.length < 2 && D.terms.length < 2) return;
      if (D.terms.length === 1 && D.terms[0].s === 1 && !D.disp) return;
      const uniq = [...new Set(D.terms.map(t => t.n))];
      const ord = D.terms.slice().sort((a, b) => a.s - b.s);
      const T0 = { name: '', cov: D.cov, kids: uniq.map(u => ({ n: u, how: 'val' })), lea: 1,
        asm: (d, o) => { const reg = t => { const v = o[uniq.indexOf(t.n)]; return R64[v] || v; };
          const parts = ord.length === 1 && ord[0].s > 1 ? ['0', reg(ord[0]) + '*' + ord[0].s] : ord.map(t => reg(t) + (t.s > 1 ? '*' + t.s : ''));
          return [`lea ${d}, [${parts.join('+')}${D.disp > 0 ? '+' + D.disp : D.disp < 0 ? D.disp : ''}]`]; } };
      T0.name = T0.asm('r', uniq.map(u => u.t === 'reg' ? ARG[u.v] : 't'))[0]; T.push(T0);
    });
    // dedupe identical lea tiles
    const seen = new Set(); return T.filter(t => { const k = t.name + t.cov.map(c => c.id).sort().join(',') + t.asm('d', ['p', 'q']).join(); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  // cost (instructions) of putting n into a register, under a tile picker
  function cost(n, how, pick) { if (n.t === 'reg') return how === 'val' ? 0 : 1; if (n.t !== 'bin') return 1; const t = pick(n); return 1 + t.kids.reduce((a, k) => a + cost(k.n, k.how, pick), 0); }
  function optimalPicker() {
    const memo = new Map();
    const pick = n => { if (memo.has(n)) return memo.get(n); let best = null, bc = 1e9; tiles(n).forEach(t => { const c = 1 + t.kids.reduce((a, k) => a + cost(k.n, k.how, pick), 0); if (c < bc) { bc = c; best = t; } }); memo.set(n, best); return best; };
    return pick;
  }
  function munchPicker() { const opt = optimalPicker(); return n => { const T = tiles(n), mx = Math.max(...T.map(t => t.cov.length)); const big = T.filter(t => t.cov.length === mx); return big.reduce((b, t) => (1 + t.kids.reduce((a, k) => a + cost(k.n, k.how, opt), 0)) < (1 + b.kids.reduce((a, k) => a + cost(k.n, k.how, opt), 0)) ? t : b, big[0]); }; }

  // ---------- code generation from a tiling ----------
  function generate(root, mode, pick) {
    const E = { lines: [], k: 0, tiles: [] };
    const tileOf = (t, n) => { const i = E.tiles.length; E.tiles.push({ t, n, cov: t ? t.cov : [n] }); return i; };
    const leaf = (n, d) => { const ti = tileOf(null, n); if (n.t === 'reg') E.lines.push([`mov ${d}, ${ARG[n.v]}`, ti]); else if (n.t === 'const') E.lines.push([`mov ${d}, ${n.k}`, ti]); else E.lines.push([`mov ${d}, ${memOp(n)}`, ti]); };
    const val = n => { if (n.t === 'reg') return ARG[n.v]; const t = 't' + (++E.k); gen(n, t); return t; };
    function gen(n, d) {
      if (n.t !== 'bin') return leaf(n, d);
      if (mode === 'naive') { const a = val(n.l), b = val(n.r), ti = tileOf(null, n); E.lines.push([`mov ${d}, ${a}`, ti], [`${MN[n.op]} ${d}, ${b}`, ti]); return; }
      const t = pick(n), ops = [];
      t.kids.forEach((k, i) => { if (k.how === 'into') { gen(k.n, d); ops[i] = d; } else ops[i] = val(k.n); });
      const ti = tileOf(t, n); t.asm(d, ops).forEach(l => E.lines.push([l, ti]));
    }
    gen(root, 'eax');
    return E;
  }
  const manualPicker = man => n => { const T = tiles(n); return T[(man[n.id] || 0) % T.length]; };
  const PICK = { naive: null, munch: munchPicker, opt: optimalPicker };
  const run = (src, mode, man) => { const root = parse(src); return { root, E: generate(root, mode, mode === 'manual' ? manualPicker(man || {}) : mode === 'naive' ? null : PICK[mode]()) }; };

  // ---------- drawing an IR tree with tiles ----------
  function layout(root) {
    let i = 0; const P = new Map(); let depth = 0;
    (function walk(n, d) { depth = Math.max(depth, d); if (n.t === 'bin') { walk(n.l, d + 1); P.set(n, { x: i++, d }); walk(n.r, d + 1); } else P.set(n, { x: i++, d }); })(root, 0);
    return { P, cols: i, depth };
  }
  function tree(root, E, o = {}) {
    const { P, cols, depth } = layout(root), W = o.w || 400, x0 = o.x0 || 30, dx = Math.min(78, (W - 40) / Math.max(1, cols - 1)), dy = Math.min(84, 300 / Math.max(1, depth));
    const XY = n => { const p = P.get(n); return [x0 + 20 + p.x * dx + (W - 40 - (cols - 1) * dx) / 2, (o.y0 || 70) + p.d * dy]; };
    let s = '';
    const shown = o.upto == null ? E.tiles : E.tiles.slice(0, o.upto);
    // tile blobs
    shown.forEach((T, i) => {
      const col = COL[i % COL.length];
      T.cov.forEach(n => { if (n.t === 'bin') [n.l, n.r].forEach(k => { if (T.cov.includes(k)) { const [a, b] = XY(n), [c, d] = XY(k); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="46" stroke-linecap="round" opacity=".32"/>`; } }); });
      T.cov.forEach(n => { const [a, b] = XY(n); s += `<circle cx="${a}" cy="${b}" r="27" fill="${col}" opacity=".32"/>`; });
    });
    nodes(root).forEach(n => { if (n.t === 'bin') [n.l, n.r].forEach(k => { const [a, b] = XY(n), [c, d] = XY(k); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="ed"/>`; }); });
    nodes(root).forEach(n => {
      const [x, y] = XY(n), hi = o.hi === n.id;
      const fill = n.t === 'bin' ? 'var(--on)' : n.t === 'reg' ? '#4d8dff' : n.t === 'mem' ? '#a07cff' : '#3ccf6e';
      s += `<g ${o.click && n.t === 'bin' ? `data-id="${n.id}"` : ''}>${n.t === 'bin' ? `<circle class="nd" cx="${x}" cy="${y}" r="20" fill="${fill}" ${hi ? 'style="stroke:var(--bad);stroke-width:4"' : ''}/>` : `<rect class="nd" x="${x - 24}" y="${y - 15}" width="48" height="30" rx="8" fill="${fill}"/>`}
        <text class="mid" x="${x}" y="${y + 4}" style="font:800 ${n.t === 'bin' ? 11 : 12}px var(--mono);fill:${n.t === 'bin' ? '#2a1d00' : '#fff'}">${label(n)}</text>${sub(n) && n.t === 'mem' ? `<text class="s mid" x="${x}" y="${y + 30}">${n.v}: [${SLOT[n.v]}]</text>` : ''}</g>`;
    });
    return s;
  }
  // listing of emitted instructions coloured by tile
  function listing(E, x, y, o = {}) {
    let s = ''; const L = o.upto == null ? E.lines : E.lines.filter(l => l[1] < o.upto);
    L.forEach(([l, ti], i) => { const yy = y + i * 30; s += `<rect x="${x}" y="${yy}" width="${o.w || 250}" height="25" rx="6" fill="${COL[ti % COL.length]}" opacity=".3"/><rect x="${x}" y="${yy}" width="5" height="25" rx="2" fill="${COL[ti % COL.length]}"/><text class="m" x="${x + 14}" y="${yy + 17}" style="font-size:12px">${esc(l)}</text>`; });
    return { s, h: L.length * 30 };
  }
  const codeOf = (E, title, extra = []) => ({ title, lines: [...E.lines.map(([l]) => '  ' + l), '  ret', ...extra].map(asm) });

  const EX = 'a + b * 4 + 8', PRESETS = ['a + b * 4 + 8', 'c + x', '(a + 1) * (c - x)', 'a * 9 + y', 'b * 4 + c - 3'];
  const RISC = [
    { k: 'a + b', c: 'int add(int a, int b) { return a + b; }', x: [['lea eax, [rdi+rsi]', 3], ['ret', 1]], r: ['add w0, w0, w1', 'ret'] },
    { k: 'a + b*4 + 8', c: 'int f(int a, int b) { return a + b*4 + 8; }', x: [['lea eax, [rdi+rsi*4+8]', 4], ['ret', 1]], r: ['add w0, w0, w1, lsl 2', 'add w0, w0, 8', 'ret'] },
    { k: 'a[i]', c: 'int get(int *a, long i) { return a[i]; }', x: [['mov eax, DWORD PTR [rdi+rsi*4]', 3], ['ret', 1]], r: ['ldr w0, [x0, x1, lsl 2]', 'ret'] },
    { k: '*p += 5', c: 'void bump(int *p) { *p += 5; }', x: [['add DWORD PTR [rdi], 5', 3], ['ret', 1]], r: ['ldr w1, [x0]', 'add w1, w1, 5', 'str w1, [x0]', 'ret'] },
  ];

  Course.register({
    id: 'isel',
    state: () => ({ upto: 0, man: {}, hiN: null, src: EX, mode: 'opt', err: '', am: { i: 3, s: 4, d: 0 }, rk: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Trees in, instructions out', tag: 'Concept',
        body: `<p>After optimisation, the back end lowers IR into small <b>trees</b> that look like the machine: <b>MEM</b> for a memory load, registers, constants. <b>Instruction selection</b> picks real x86-64 instructions to compute each tree.</p>
               <p>The simplest strategy handles <b>one node at a time</b>. Step through <code>a + b * 4 + 8</code> and count.</p>`,
        note: ['Virtual registers', '<code>t1</code>, <code>t2</code>… are virtual registers. There are as many as we like, and picking real ones is the next lesson. Parameters <code>a</code> and <code>b</code> arrive in <code>edi</code> and <code>esi</code>.'],
        scene(api) {
          const st = api.st, T = timers(api), { root, E } = run(EX, 'naive');
          const draw = () => { let s = `<text class="h" x="30" y="30">IR TREE</text><text class="h" x="420" y="30">EMITTED, ONE NODE AT A TIME</text>` + tree(root, E, { upto: st.upto, w: 360 });
            const L = listing(E, 410, 46, { upto: st.upto }); s += L.s;
            s += `<text class="b" x="410" y="${Math.max(80, 56 + L.h + 10)}">${E.lines.filter(l => l[1] < st.upto).length} instructions</text>`;
            api.svg(SVG(680, 380, s)); api.refresh(); };
          const step = () => { if (st.upto < E.tiles.length) st.upto++; draw(); if (st.upto === E.tiles.length) { T.clear(); api.toast(`<b>${E.lines.length}</b> instructions. gcc needs just <b>1</b>`); } };
          ov(api, `<button class="sbtn pri" data-a="s">Emit next node</button><button class="sbtn" data-a="all">▶ Emit all</button><button class="sbtn" data-a="rs">Reset</button>`, a => {
            T.clear(); if (a === 's') step(); if (a === 'all') { if (st.upto >= E.tiles.length) st.upto = 0; T.every(380, step); } if (a === 'rs') { st.upto = 0; draw(); } });
          draw();
        },
        code: st => { const { E } = run(EX, 'naive'), L = E.lines.filter(l => l[1] < st.upto); return { title: 'Naive output (x86-64, Intel syntax)', lines: (L.length ? L.map(([l]) => '  ' + l) : ['  ; press Emit']).concat(st.upto >= E.tiles.length ? ['  ret', '', '; gcc -O2 for the same thing:', '  lea eax, [rdi+rsi*4+8]'] : []).map(asm), hl: L.length ? [L.length - 1] : [] }; },
        panel: st => { const { E } = run(EX, 'naive'); return { title: 'One node at a time', rows: [{ k: 'Nodes visited', v: st.upto + ' / ' + E.tiles.length }, { k: 'Instructions so far', v: E.lines.filter(l => l[1] < st.upto).length, hl: true }, { k: 'Best possible', v: '1' }], foot: 'x86 arithmetic is <b>two-address</b> (<code>add dst, src</code> overwrites dst), which is why naive code needs so many <code>mov</code>s.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Tiling the tree', tag: 'Play',
        body: `<p>Each x86 instruction is a <b>tile</b>: a small tree pattern it can compute in one go. <code>add r, imm</code> covers an ADD with a constant child. <code>lea</code> can cover <b>two adds and a multiply</b> at once.</p>
               <p>Instruction selection means covering the whole tree with tiles. Click an operator node to cycle through the tiles that fit there, and watch the cost.</p>`,
        note: ['Tiles can swallow children', 'Pick the big <code>lea</code> tile at the root and the nodes below it disappear into it. Their own tile choices no longer matter.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const { root, E } = run(EX, 'manual', st.man);
            let s = `<text class="h" x="30" y="30">CLICK AN OPERATOR NODE TO CHANGE ITS TILE</text>` + tree(root, E, { click: true, w: 380, hi: st.hiN });
            s += `<text class="h" x="430" y="30">OUTPUT</text>` + listing(E, 420, 46, { w: 240 }).s;
            const n = st.hiN != null ? nodes(root).find(q => q.id === st.hiN) : null;
            if (n) { const T = tiles(n), cur = (st.man[n.id] || 0) % T.length; s += `<text class="h" x="430" y="236">TILES THAT FIT AT ${label(n)}</text>`; T.forEach((t, i) => s += `<text class="m" x="430" y="${258 + i * 22}" style="font-size:12px;${i === cur ? 'fill:var(--accent);font-weight:800' : 'fill:var(--ink2)'}">${i === cur ? '▸ ' : '  '}${esc(t.name)} · covers ${t.cov.length}</text>`); }
            s += `<text class="b" x="30" y="370">total: ${E.lines.length} instruction${E.lines.length === 1 ? '' : 's'}</text>`;
            api.svg(SVG(680, 384, s)); api.refresh(); return E;
          };
          onId(api, id => {
            const { root, E } = run(EX, 'manual', st.man), n = nodes(root).find(q => q.id === +id);
            const covered = E.tiles.find(T => T.cov.includes(n) && T.n !== n);
            st.hiN = n.id;
            if (covered) { draw(); return api.toast(`That node is inside the <b>${covered.t ? covered.t.name : ''}</b> tile above it`); }
            st.man[n.id] = (st.man[n.id] || 0) + 1; const E2 = draw();
            if (E2.lines.length === 1) api.toast('One <b>lea</b> covers the whole tree!');
          });
          ov(api, `<button class="sbtn" data-a="rs">Reset tiles</button>`, () => { st.man = {}; st.hiN = null; draw(); });
          draw();
        },
        code: st => { const { E } = run(EX, 'manual', st.man); return codeOf(E, 'Your tiling'); },
        panel: st => { const { E } = run(EX, 'manual', st.man); return { title: 'Your tiling', rows: [{ k: 'Tiles used', v: E.tiles.length }, { k: 'Instructions', v: E.lines.length, hl: true }, { k: 'Optimal', v: 1 }], foot: 'Colours link each tile in the tree to the instructions it produced.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Naive vs smart', tag: 'Play',
        body: `<p>Compilers tile automatically. <b>Maximal munch</b> works top-down and grabs the biggest tile that fits. <b>Dynamic programming</b> finds the cheapest tiling bottom-up. LLVM and gcc use pattern tables written for each target.</p>
               <p>Type an expression using parameters <code>a b c d</code>, locals <code>x y</code> (kept in memory) and numbers, then compare the three strategies.</p>`,
        note: ['Memory operands', 'x86 can read memory inside arithmetic: <code>add eax, DWORD PTR [rbp-4]</code>. That one tile replaces a load and an add.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            try {
              const R = { naive: run(st.src, 'naive'), munch: run(st.src, 'munch'), opt: run(st.src, 'opt') }, cur = R[st.mode]; st.err = '';
              s += tree(cur.root, cur.E, { w: 380, y0: 50 }) + listing(cur.E, 420, 20, { w: 240 }).s;
              const by = 362, mx = Math.max(...Object.values(R).map(r => r.E.lines.length));
              [['naive', 'one node at a time'], ['munch', 'maximal munch'], ['opt', 'optimal (DP)']].forEach(([k, t], i) => {
                const n = R[k].E.lines.length, x = 30 + i * 215;
                s += `<text class="t" x="${x}" y="${by}" style="${k === st.mode ? 'font-weight:800' : ''}">${t}</text><rect class="bx alt" x="${x}" y="${by + 8}" width="190" height="18" rx="5"/><rect class="bx ${k === 'naive' ? 'red' : 'acc'}" x="${x}" y="${by + 8}" width="${Math.max(8, 190 * n / mx)}" height="18" rx="5"/><text class="s" x="${x + 196}" y="${by + 21}" class="end">${n}</text>`;
              });
            } catch (e) { st.err = e.message; s += `<text class="b mid" x="340" y="190" style="fill:var(--bad)">${esc(e.message)}</text>`; }
            api.svg(SVG(680, 400, s)); api.refresh();
          };
          const ctl = () => `<input class="sinput" data-src value="${esc(st.src)}" spellcheck="false" style="width:230px;font-size:16px">` + [['naive', 'Naive'], ['munch', 'Munch'], ['opt', 'Optimal']].map(([k, t]) => `<button class="sbtn ${st.mode === k ? 'pri' : ''}" data-a="${k}">${t}</button>`).join('') + `<button class="sbtn" data-a="ex">Next example</button>`;
          let ei = 0;
          const o = ov(api, ctl(), a => { if (a === 'ex') { st.src = PRESETS[++ei % PRESETS.length]; } else st.mode = a; o.innerHTML = ctl(); wire(); draw(); }, 'bottom');
          const wire = () => { const i = o.querySelector('[data-src]'); i.oninput = () => { st.src = i.value; draw(); }; };
          wire(); draw();
        },
        code: st => { try { const { E } = run(st.src, st.mode); return codeOf(E, { naive: 'Naive', munch: 'Maximal munch', opt: 'Optimal tiling' }[st.mode] + ' · ' + E.lines.length + ' instr'); } catch (e) { return { title: 'Error', lines: ['; ' + esc(e.message)] }; } },
        panel: st => { try { const c = m => run(st.src, m).E.lines.length; return { title: st.src, rows: [{ k: 'Naive', v: c('naive') }, { k: 'Maximal munch', v: c('munch'), hl: st.mode === 'munch' }, { k: 'Optimal (DP)', v: c('opt'), hl: st.mode === 'opt' }], foot: 'Try <code>x + c</code> (memory operand) or <code>a * 9 + y</code>. On small trees munch is usually optimal too.' }; } catch (e) { return { title: 'Fix the expression', rows: [], foot: esc(e.message) }; } },
      },
      // 4 ─────────────────────────────
      {
        title: 'Addressing modes', tag: 'Play',
        body: `<p>Every x86 memory operand can compute <code>[base + index × scale + disp]</code> for free, with scale 1, 2, 4 or 8. That one shape covers array indexing, struct fields and stack slots. It is why <code>lea</code> tiles are so powerful.</p>
               <p>Mini has no arrays yet, so here is C. Move the sliders and watch which <code>int</code> gets loaded.</p>`,
        note: ['lea = the address, not the load', '<code>mov eax, [rdi+rsi*4]</code> loads the int at that address. <code>lea eax, [rdi+rsi*4]</code> just computes the address, which is why compilers use it for plain arithmetic.'],
        scene(api) {
          const st = api.st, A = st.am, BASE = 0x1000;
          const draw = () => {
            const addr = BASE + A.i * A.s + A.d, cw = 38;
            let s = `<text class="m" x="30" y="40">mov eax, DWORD PTR [rdi + rsi*${A.s} + ${A.d}]</text>`;
            [['base rdi', '0x1000', '#4d8dff'], ['index rsi', String(A.i), '#3ccf6e'], ['× scale', String(A.s), '#f4a51c'], ['+ disp', String(A.d), '#a07cff'], ['= address', '0x' + addr.toString(16), 'var(--ink)']].forEach(([k, v, c], i) => {
              const x = 30 + i * 128; s += `<rect class="bx" x="${x}" y="60" width="116" height="56" rx="10" style="stroke:${c};stroke-width:2.5"/><text class="s" x="${x + 10}" y="80">${k}</text><text class="mb" x="${x + 10}" y="104">${v}</text>`;
            });
            
            for (let b = 0; b < 16; b++) {
              const x = 30 + b * cw, ad = BASE + b * 2, el = Math.floor(b / 2), hit = ad >= addr && ad < addr + 4;
              s += `<rect class="bx ${hit ? 'on' : el % 2 ? 'alt' : ''}" x="${x}" y="170" width="${cw - 3}" height="44" rx="5"/>`;
              if (b % 2 === 0) s += `<text class="s mid" x="${x + cw}" y="232">a[${el}]</text><text class="s mid" x="${x + cw}" y="248">0x${ad.toString(16)}</text>`;
            }
            s += `<text class="s" x="30" y="272">MEMORY: int a[8] at 0x1000. Each box is 2 bytes, so one int spans two boxes.</text>`;
            const ok = (addr - BASE) % 4 === 0 && addr < BASE + 32;
            s += `<path class="ed hi" d="M${30 + (addr - BASE) / 2 * cw + 4} 128V164" marker-end="url(#bkAh)"/>`;
            s += `<text class="b" x="30" y="304">${addr >= BASE + 32 ? 'past the end of the array!' : ok ? `loads a[${(addr - BASE) / 4}]` : 'misaligned: straddles two ints'}</text>`;
            api.svg(SVG(680, 330, s)); api.refresh();
          };
          const ctl = () => `<span class="slider">i <input type="range" min="0" max="7" value="${A.i}" data-k="i"><b>${A.i}</b></span>` + [1, 2, 4, 8].map(v => `<button class="sbtn ${A.s === v ? 'pri' : ''}" data-a="s${v}">×${v}</button>`).join('') + [0, 4, 8].map(v => `<button class="sbtn ${A.d === v ? 'pri' : ''}" data-a="d${v}">+${v}</button>`).join('');
          const o = ov(api, ctl(), a => { A[a[0]] = +a.slice(1); o.innerHTML = ctl(); wire(); draw(); if (a === 's4' || a === 's8' && A.i) api.toast(a === 's4' ? 'Scale 4 = sizeof(int): <b>a[i]</b>' : 'Scale 8 skips every other int'); });
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { A.i = +i.value; i.nextElementSibling.textContent = A.i; draw(); }; };
          wire(); draw();
        },
        code: st => { const A = st.am, c = A.s === 4 ? (A.d === 0 ? 'return a[i];' : A.d === 8 ? 'return a[i + 2];' : 'return a[i + 1];') : A.s === 1 && A.d === 4 ? '// p->y, if i = 0' : '// no common C idiom'; return { title: 'C → x86-64', lines: [src('int get(int *a, long i) {'), src('  ' + c), src('}'), '', asm(`mov eax, DWORD PTR [rdi+rsi*${A.s}${A.d ? '+' + A.d : ''}]`), asm('ret'), '', asm('; real gcc -O2 examples:'), asm(';   a[i]    → [rdi+rsi*4]'), asm(';   a[i+2]  → [rdi+rsi*4+8]'), asm(';   p->y    → [rdi+4]')], hl: [4] }; },
        panel: st => { const A = st.am, addr = 0x1000 + A.i * A.s + A.d; return { title: 'Effective address', rows: [{ k: 'base', v: '0x1000' }, { k: 'index × scale', v: A.i + ' × ' + A.s + ' = ' + A.i * A.s }, { k: 'disp', v: A.d }, { k: 'address', v: '0x' + addr.toString(16), hl: true }], foot: 'All of this happens inside one instruction, at no extra cost.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'CISC vs RISC', tag: 'Deep dive',
        body: `<p>x86-64 is <b>CISC</b>: instructions vary from 1 to 15 bytes, and arithmetic can read and write memory directly. ARM64 is <b>RISC</b>: every instruction is exactly 4 bytes, and only <code>ldr</code>/<code>str</code> touch memory (a <b>load-store</b> design).</p>
               <p>Same C, two targets. Pick a function.</p>`,
        note: ['Why it matters to a compiler', 'The tile sets are completely different. ARM64 has its own tricks, such as shifted operands (<code>add w0, w0, w1, lsl 2</code>). The middle end stays the same for both, and only the back end changes.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const F = RISC[st.rk], xb = F.x.reduce((a, l) => a + l[1], 0), rb = F.r.length * 4;
            let s = `<text class="m" x="30" y="34">${esc(F.c)}</text>`;
            [['x86-64 (CISC)', F.x.map(l => l[0]), F.x.map(l => l[1]), 30], ['ARM64 (RISC)', F.r, F.r.map(() => 4), 360]].forEach(([t, L, B, x]) => {
              s += `<text class="b" x="${x}" y="72">${t}</text>`;
              L.forEach((l, i) => { const mem = /\[/.test(l) && !/^lea/.test(l), y = 88 + i * 46, ldst = /^(ldr|str)/.test(l);
                s += `<g class="pop" style="animation-delay:${i * 0.1}s"><rect class="bx ${mem ? 'hi' : 'ac'}" x="${x}" y="${y}" width="300" height="38" rx="8"/><text class="m" x="${x + 12}" y="${y + 24}" style="font-size:12.5px">${esc(l)}</text><text class="s end" x="${x + 290}" y="${y + 24}">${mem ? (ldst ? 'load/store' : 'memory op') : ''}</text></g>`; });
              const by = 300; s += `<text class="s" x="${x}" y="${by - 8}">encoding: ${B.reduce((a, b) => a + b, 0)} bytes</text>`;
              let bx = x; B.forEach((b, i) => { for (let k = 0; k < b; k++) { s += `<rect x="${bx}" y="${by}" width="14" height="20" rx="3" fill="${COL[i % COL.length]}" opacity=".85"/>`; bx += 16; } bx += 6; });
            });
            s += `<text class="s" x="30" y="350">x86: ${F.x.length} instructions, ${xb} bytes · ARM64: ${F.r.length} instructions, ${rb} bytes</text>`;
            api.svg(SVG(680, 366, s)); api.refresh();
          };
          const ctl = () => RISC.map((F, i) => `<button class="sbtn ${st.rk === i ? 'pri' : ''}" data-a="${i}">${esc(F.k)}</button>`).join('');
          const o = ov(api, ctl(), a => { st.rk = +a; o.innerHTML = ctl(); draw(); if (a === '3') api.toast('x86 adds <b>straight into memory</b>; ARM must load, add, store'); });
          draw();
        },
        code: st => { const F = RISC[st.rk]; return { title: 'gcc -O2, both targets', lines: [src(F.c), '', asm('; x86-64'), ...F.x.map(l => asm('  ' + l[0])), '', asm('; ARM64 (AArch64)'), ...F.r.map(l => asm('  ' + l))] }; },
        panel: st => { const F = RISC[st.rk]; return { title: F.k, rows: [{ k: 'x86-64 instructions', v: F.x.length }, { k: 'x86-64 bytes', sub: 'variable length', v: F.x.reduce((a, l) => a + l[1], 0) }, { k: 'ARM64 instructions', v: F.r.length }, { k: 'ARM64 bytes', sub: '4 each, always', v: F.r.length * 4, hl: true }], foot: 'x86 byte counts are from <code>objdump</code>. Modern x86 chips split CISC instructions into RISC-like micro-ops internally.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Instruction selection covers IR trees with target-specific tiles. Big tiles (like <code>lea</code>, memory operands and immediates) mean fewer instructions. The result still uses virtual registers, so next comes <b>register allocation</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why can one <code>lea</code> compute <code>a + b*4 + 8</code>?', o: ['It is a multiply instruction', 'The address form base + index×scale + disp matches that tree', 'It reads memory', 'gcc cheats'], a: 1, why: 'The addressing hardware does an add, a scaled add and a displacement in one go.' },
          { q: 'Maximal munch…', o: ['tiles bottom-up with dynamic programming', 'picks the largest tile at each node, top-down', 'emits one instruction per node', 'only works on ARM'], a: 1, why: 'It greedily munches the biggest pattern that fits, then recurses on what is left.' },
          { q: 'On ARM64, <code>*p += 5</code> needs a separate load and store because…', o: ['ARM is slower', 'it is a load-store architecture: arithmetic works only on registers', 'ARM has no add', 'the int is too big'], a: 1, why: 'RISC designs keep memory access in dedicated ldr/str instructions.' },
        ],
        scene(api) { const { root, E } = run(EX, 'opt'); api.svg(SVG(680, 380, tree(root, E, { w: 380 }) + listing(E, 420, 70, { w: 240 }).s + `<text class="b" x="420" y="56">optimal: 1 instruction</text>`)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'IR trees', sub: 'MEM, REG, CONST, ops', v: 'input' }, { k: 'Tiles', sub: 'patterns = instructions', v: 'cover the tree' }, { k: 'Munch / DP', sub: 'greedy vs optimal', v: 'strategies' }, { k: 'Addressing', sub: '[b + i×s + d]', v: 'free math' }, { k: 'CISC vs RISC', sub: 'x86-64 vs ARM64', v: 'different tiles' }], foot: 'Next up: <b>register allocation</b>, squeezing virtual registers into 16 real ones.' }),
      },
    ],
  });
})();
