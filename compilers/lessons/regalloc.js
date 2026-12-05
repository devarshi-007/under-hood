// Lesson · Register Allocation (Compiler Craft)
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

  // ---------- the program: straight-line code over virtual registers ----------
  const MINI = ['fn calc(x: int, y: int): int {', '  let a = x + y;', '  let b = x * 2;', '  let c = a + b;', '  let d = a * y;', '  let e = c - d;', '  let f = b + e;', '  let g = e * d;', '  let h = f + g;', '  return h;', '}'];
  const PROG = [['a', 'x', '+', 'y'], ['b', 'x', '*', 2], ['c', 'a', '+', 'b'], ['d', 'a', '*', 'y'], ['e', 'c', '-', 'd'], ['f', 'b', '+', 'e'], ['g', 'e', '*', 'd'], ['h', 'f', '+', 'g'], [null, 'h', 'ret']];
  const VR = ['x', 'y', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const tac = i => { const [d, a, op, b] = PROG[i]; return op === 'ret' ? `return ${a}` : `${d} = ${a} ${op} ${b}`; };
  // live interval of each vreg: [definition point, last use]; parameters are defined at -1
  const IV = (() => { const R = {}; VR.forEach(v => R[v] = { v, s: v === 'x' || v === 'y' ? -1 : PROG.findIndex(p => p[0] === v), e: -1, uses: 0 });
    PROG.forEach(([d, a, , b], i) => [a, b].forEach(u => { if (R[u]) { R[u].e = i; R[u].uses++; } })); return R; })();
  const overlap = (p, q) => p.s < q.e && q.s < p.e;
  const EDGES = []; VR.forEach((p, i) => VR.slice(i + 1).forEach(q => { if (overlap(IV[p], IV[q])) EDGES.push([p, q]); }));
  const nbrs = v => EDGES.filter(e => e.includes(v)).map(e => e[0] === v ? e[1] : e[0]);
  const liveAt = p => VR.filter(v => IV[v].s < p && p <= IV[v].e || IV[v].s === p - 0.5); // p = instruction index
  const liveAcross = i => VR.filter(v => IV[v].s <= i && IV[v].e > i); // live just after instruction i
  const REGS = ['eax', 'ecx', 'edx', 'esi', 'edi', 'r8d'];
  const RC = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf'];

  // ---------- x86 code for an allocation (v → register index, or 'S' for spilled) ----------
  function genAsm(A) {
    const slot = {}; let ns = 0; VR.forEach(v => { if (A[v] === 'S') slot[v] = `DWORD PTR [rbp-${4 * ++ns}]`; });
    const R = v => A[v] === 'S' ? slot[v] : REGS[A[v]], out = [], MN = { '+': 'add', '-': 'sub', '*': 'imul' };
    let mem = 0;
    out.push([`; params: x in ${R('x').replace('DWORD PTR ', '')}, y in ${R('y').replace('DWORD PTR ', '')} (simplified: the real ABI passes them in edi and esi)`, -1]);
    if (ns) out.push(['; spilled: ' + VR.filter(v => A[v] === 'S').map(v => v + ' → ' + slot[v].replace('DWORD PTR ', '')).join(', '), -1]);
    PROG.forEach(([d, a, op, b], i) => {
      if (op === 'ret') { if (R(a) !== 'eax') { out.push([`mov eax, ${R(a)}`, i]); if (A[a] === 'S') mem++; } out.push(['ret', i]); return; }
      const dst = A[d] === 'S' ? 'r11d' : R(d), ra = R(a), rb = typeof b === 'number' ? b : R(b);
      const memA = A[a] === 'S', memB = typeof b !== 'number' && A[b] === 'S';
      if (typeof b === 'number' && op === '*') { out.push([`imul ${dst}, ${ra}, ${b}`, i]); mem += memA; }
      else if (dst === rb && op !== '-' && dst !== ra) { out.push([`${MN[op]} ${dst}, ${ra}`, i]); mem += memA; }
      else { if (dst !== ra) { out.push([`mov ${dst}, ${ra}`, i]); mem += memA; } out.push([`${MN[op]} ${dst}, ${rb}`, i]); mem += memB; }
      if (A[d] === 'S') { out.push([`mov ${slot[d]}, r11d`, i]); mem++; }
    });
    return { lines: out, mem, ns };
  }
  const asmPanel = (A, title, hlI) => { const G = genAsm(A); return { title, lines: G.lines.map(([l]) => asm(l.startsWith(';') ? l : '  ' + l)), hl: G.lines.map((l, k) => l[1] === hlI ? k : -1).filter(k => k >= 0) }; };

  // ---------- Chaitin–Briggs: simplify / spill / select, one step at a time ----------
  function mkColor(k) { return { k, stack: [], gone: new Set(), col: {}, phase: 'simplify', last: null, spills: [], log: '' }; }
  const cost = v => (IV[v].uses + 1) / Math.max(1, nbrs(v).length);
  function colorStep(C) {
    if (C.phase === 'simplify') {
      const left = VR.filter(v => !C.gone.has(v)); if (!left.length) { C.phase = 'select'; C.log = 'graph empty: now pop and colour'; return colorStep(C); }
      const deg = v => nbrs(v).filter(u => !C.gone.has(u)).length;
      let pick = left.filter(v => deg(v) < C.k).sort((p, q) => deg(p) - deg(q))[0], how = 'simplify';
      if (!pick) { pick = left.slice().sort((p, q) => cost(p) - cost(q))[0]; how = 'spill?'; }
      C.log = how === 'simplify' ? `${pick} has ${deg(pick)} neighbour${deg(pick) === 1 ? '' : 's'} (< ${C.k}): push` : `every node has ≥ ${C.k} neighbours: push ${pick} as a possible spill`;
      C.gone.add(pick); C.stack.push({ v: pick, how }); C.last = pick; return;
    }
    if (C.phase === 'select') {
      if (!C.stack.length) { C.phase = 'done'; C.log = C.spills.length ? `done: ${C.spills.join(', ')} spilled to the stack` : `done: coloured with ${C.k} registers`; return; }
      const { v } = C.stack.pop(); C.gone.delete(v); C.last = v;
      const used = new Set(nbrs(v).map(u => C.col[u]).filter(c => c != null && c !== 'S'));
      let c = 0; while (used.has(c)) c++;
      if (c < C.k) { C.col[v] = c; C.log = `pop ${v}: neighbours use ${used.size ? [...used].map(x => REGS[x]).join(', ') : 'nothing'} → ${REGS[c]}`; }
      else { C.col[v] = 'S'; C.spills.push(v); C.log = `pop ${v}: all ${C.k} registers taken by neighbours → spill`; }
    }
  }
  const colorAll = k => { const C = mkColor(k); let g = 0; while (C.phase !== 'done' && g++ < 99) colorStep(C); return C; };

  // ---------- linear scan (Poletto & Sarkar 1999) ----------
  function linearScan(k, upto = 99) {
    const order = VR.slice().sort((p, q) => IV[p].s - IV[q].s || IV[p].e - IV[q].e), A = {}; let active = [], free = [...Array(k).keys()], log = [];
    order.slice(0, upto).forEach(v => {
      const I = IV[v];
      active = active.filter(u => { if (IV[u].e <= I.s) { free.push(A[u]); return false; } return true; }); free.sort();
      if (active.length < k) { A[v] = free.shift(); active.push(v); log = `${v}: take ${REGS[A[v]]}`; }
      else { const far = active.slice().sort((p, q) => IV[q].e - IV[p].e)[0];
        if (IV[far].e > I.e) { A[v] = A[far]; A[far] = 'S'; active = active.filter(u => u !== far).concat(v); log = `${v}: full, spill ${far} (it ends last)`; }
        else { A[v] = 'S'; log = `${v}: full, spill ${v} itself`; } }
    });
    return { A, order, active, log, n: Math.min(upto, order.length) };
  }

  // ---------- drawing helpers ----------
  const POS = (() => { const P = {}; VR.forEach((v, i) => { const a = -Math.PI / 2 + i / VR.length * 2 * Math.PI; P[v] = [510 + 130 * Math.cos(a), 205 + 130 * Math.sin(a)]; }); return P; })();
  function graph(o = {}) {
    let s = '';
    const E = o.edges || EDGES;
    E.forEach(([p, q]) => { const [x1, y1] = POS[p], [x2, y2] = POS[q], hide = o.gone && (o.gone.has(p) || o.gone.has(q)), hi = o.sel && (p === o.sel || q === o.sel);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ed ${hi ? 'hi' : ''} ${o.fresh && o.fresh.has(p + q) ? 'fadein' : ''}" style="${hide ? 'opacity:.12' : ''}"/>`; });
    VR.forEach(v => { const [x, y] = POS[v], c = o.col && o.col[v], gone = o.gone && o.gone.has(v), last = o.last === v;
      const fill = c === 'S' ? 'var(--bad)' : c != null ? RC[c] : 'var(--panel)';
      s += `<g data-id="${v}" style="${gone ? 'opacity:.25' : ''}"><circle class="nd ${last ? 'pop' : ''}" cx="${x}" cy="${y}" r="21" fill="${fill}" ${last ? 'style="stroke:var(--on);stroke-width:4"' : ''}/><text class="mb mid" x="${x}" y="${y + 5}" style="fill:${c != null ? '#fff' : 'var(--ink)'}">${v}</text></g>`;
      if (c != null) s += `<text class="s mid" x="${x}" y="${y + 36}">${c === 'S' ? 'spill' : REGS[c]}</text>`; });
    return s;
  }
  // live-interval chart; o.col colours bars; o.cursor draws a sweep line at a point
  function intervals(o = {}) {
    const x0 = o.x0 ?? 150, w = o.w || 200, y0 = o.y0 || 50, rh = o.rh || 32, cw = w / VR.length;
    let s = '';
    if (o.code !== false) PROG.forEach((_, i) => s += `<text class="m" x="${o.cx ?? 20}" y="${y0 + (i + 1) * rh + 5}" style="font-size:12px;${o.cursor != null && Math.floor(o.cursor) === i ? 'fill:var(--accent);font-weight:800' : ''}">${i}: ${esc(tac(i))}</text>`);
    VR.forEach((v, j) => {
      const I = IV[v], x = x0 + j * cw + cw / 2, c = o.col && o.col[v], sel = o.sel === v;
      s += `<text class="mb mid" x="${x}" y="${y0 - 4}">${v}</text><line x1="${x}" y1="${y0 + 8}" x2="${x}" y2="${y0 + PROG.length * rh + rh / 2}" stroke="var(--line)" stroke-dasharray="2 4"/>`;
      const ya = y0 + (I.s + 1) * rh + 4, yb = y0 + (I.e + 1) * rh - 2;
      if (o.upto != null && I.s >= o.upto) return;
      const fill = c === 'S' ? 'var(--bad)' : c != null ? RC[c] : COL[j % COL.length];
      s += `<g data-id="${v}"><rect x="${x - 8}" y="${ya}" width="16" height="${Math.max(6, yb - ya)}" rx="5" fill="${fill}" ${c === 'S' ? 'opacity=".45"' : ''} ${sel ? 'stroke="var(--ink)" stroke-width="3"' : ''}/>${I.s >= 0 ? `<circle cx="${x}" cy="${ya}" r="4" fill="var(--ink)"/>` : ''}</g>`;
    });
    if (o.cursor != null) { const y = y0 + (o.cursor + 1) * rh + rh / 2; s += `<line x1="${(o.cx ?? 20) - 6}" y1="${y}" x2="${x0 + w + 6}" y2="${y}" class="ed hi"/>`; }
    return s;
  }

  // ---------- NP-hard deep dive: random graphs, greedy vs exact ----------
  function randGraph(n, p) { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < p) E.push([i, j]); return { n, E }; }
  const adj = G => { const A = Array.from({ length: G.n }, () => new Set()); G.E.forEach(([i, j]) => { A[i].add(j); A[j].add(i); }); return A; };
  function greedy(G, order) { const A = adj(G), c = []; order.forEach(v => { let k = 0; const u = new Set([...A[v]].map(w => c[w]).filter(x => x != null)); while (u.has(k)) k++; c[v] = k; }); return { c, k: Math.max(...c) + 1 }; }
  function exact(G) { const A = adj(G), c = new Array(G.n).fill(-1); let tries = 0;
    const ok = (v, k) => { if (v === G.n) return true; for (let col = 0; col < k; col++) { tries++; if ([...A[v]].every(w => c[w] !== col)) { c[v] = col; if (ok(v + 1, k)) return true; c[v] = -1; } } return false; };
    for (let k = 1; k <= G.n; k++) { c.fill(-1); if (ok(0, k)) return { c: c.slice(), k, tries }; } }
  const degOrder = G => { const A = adj(G); return [...Array(G.n).keys()].sort((a, b) => A[b].size - A[a].size); };

  Course.register({
    id: 'regalloc',
    state: () => ({ live: 6, cur: 2, sel: null, build: -1, fresh: new Set(), k: 3, C: mkColor(3), lk: 3, lsUpto: 0, sp: {}, G: randGraph(8, 0.45), gm: 'deg', seed: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Infinite registers, only 16 real', tag: 'Concept',
        body: `<p>Instruction selection used <b>virtual registers</b>: <code>t1</code>, <code>t2</code>, as many as it liked. x86-64 has only <b>16</b> general-purpose registers, and <code>rsp</code> (and usually <code>rbp</code>) are taken by the stack.</p>
               <p>Slide up how many values are needed at once. When registers run out, the extras <b>spill</b> to the stack in memory.</p>`,
        note: ['Why it matters', 'A register read is effectively free. Even an L1 cache hit costs about 4–5 cycles. Good allocation is one of the biggest wins in the back end.'],
        scene(api) {
          const st = api.st;
          const NAMES = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.5, -0.5, -0.4, 17.3, 4.4, 0.4, { cls: 'board' });
            const usable = NAMES.filter(n => n !== 'rsp' && n !== 'rbp'); let used = 0;
            const items = [];
            NAMES.forEach((n, i) => { const x = (i % 8) * 2.1, y = Math.floor(i / 8) * 1.7, res = n === 'rsp' || n === 'rbp', on = !res && usable.indexOf(n) < st.live;
              items.push({ x, y, f: () => (res ? `<g style="--tint:#8d99ae">` : '') + Iso.box(x, y, 0, 1.7, 1.3, on ? 0.9 : 0.45, { cls: res ? 'tint' : on ? 'on pop' : 'plain', extra: Iso.textL(x + 0.85, y + 1.3, on ? 0.45 : 0.22, n, '', 11) }) + (res ? '</g>' : '') }); if (on) used++; });
            items.sort((p, q) => p.x + p.y - q.x - q.y).forEach(it => s += it.f());
            const sp = Math.max(0, st.live - 14);
            s += Iso.box(-0.5, 5, -0.4, 17.3, 2.6, 0.4, { cls: 'board' });
            for (let k = 0; k < 14; k++) { const x = k * 1.2; s += Iso.box(x, 5.6, 0, 1, 1.4, k < sp ? 0.6 : 0.15, { cls: k < sp ? 'pop' : 'ghost' }); }
            s += Iso.pill(-0.5, 7.4, 0.2, 'stack (memory): spill slots', 'soft', 0);
            s += Iso.pill(8, 0, 1.2, `${used} of 14 usable registers busy`, st.live > 14 ? 'on' : 'acc', 50);
            if (sp) s += Iso.pill(2, 5.6, 0.7, `${sp} value${sp > 1 ? 's' : ''} spilled`, 'on blink', 46);
            api.svg(Iso.svg(s, 30, 640, 400)); api.refresh();
          };
          const o = ov(api, `<span class="slider">values live at once <input type="range" min="1" max="22" value="${st.live}" data-k><b>${st.live}</b></span>`, () => {});
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { const was = st.live; st.live = +inp.value; inp.nextElementSibling.textContent = st.live; draw(); if (was <= 14 && st.live > 14) api.toast('Out of registers: <b>spill</b> to the stack'); };
          draw();
        },
        code: () => ({ title: 'x86-64 general-purpose registers', lines: ['rax          ; return value', 'rdi rsi rdx rcx r8 r9   ; arguments 1-6', 'r10 r11      ; scratch (caller-saved)', 'rbx r12-r15  ; callee-saved', 'rbp          ; frame pointer (often)', 'rsp          ; stack pointer: never allocated', '', '; each also has 32-bit names: eax, edi, r8d…'].map(asm), hl: [5] }),
        panel: st => ({ title: st.live + ' values live', rows: [{ k: 'In registers', v: Math.min(14, st.live) }, { k: 'Spilled to memory', v: Math.max(0, st.live - 14), hl: st.live > 14 }, { k: 'Register access', v: '~0 cycles' }, { k: 'L1 cache access', v: '~4-5 cycles' }], foot: 'ARM64 has 31 general-purpose registers, so it spills less often.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Live ranges', tag: 'Concept',
        body: `<p>Remember liveness? Each value is live from its <b>definition</b> (dot) to its <b>last use</b>. Draw that as an interval and the program becomes a set of bars.</p>
               <p>Drag the cursor. The number of bars it crosses is the <b>register pressure</b> at that point. Here it peaks at 4, so 4 registers are enough for this code.</p>`,
        note: ['Sharing is fine', '<code>a</code> dies at line 3, where <code>d</code> is born. A value can take over a register on the very instruction that kills the old one.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const L = liveAcross(st.cur);
            let s = intervals({ x0: 250, w: 400, rh: 34, cursor: st.cur, sel: st.sel, cx: 20 }) + `<text class="h" x="20" y="28">THREE-ADDRESS CODE</text><text class="h" x="250" y="20">LIVE INTERVALS</text>`;
            s += `<text class="b" x="20" y="${50 + 10 * 34 + 14}">live after line ${st.cur}: ${L.length ? L.join(', ') : 'nothing'} → pressure ${L.length}</text>`;
            api.svg(SVG(680, 50 + 10 * 34 + 30, s)); api.refresh(); };
          const o = ov(api, `<span class="slider">cursor <input type="range" min="0" max="7" value="${st.cur}" data-k><b>after line ${st.cur}</b></span>`, () => {});
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { st.cur = +inp.value; inp.nextElementSibling.textContent = 'after line ' + st.cur; draw(); if (liveAcross(st.cur).length === 4) api.toast('Peak pressure: <b>4</b> values live'); };
          onId(api, v => { st.sel = v; draw(); });
          draw();
        },
        code: st => ({ title: 'Mini source', lines: MINI.map(src), hl: [st.cur + 1] }),
        panel: st => { const v = st.sel; return { title: v ? 'Value ' + v : 'Click a bar', rows: v ? [{ k: 'Defined', v: IV[v].s < 0 ? 'parameter' : 'line ' + IV[v].s }, { k: 'Last use', v: 'line ' + IV[v].e }, { k: 'Uses', v: IV[v].uses }, { k: 'Overlaps', v: nbrs(v).join(' ') || 'none', hl: true }] : [{ k: 'Pressure here', v: liveAcross(st.cur).length, hl: true }, { k: 'Peak', v: Math.max(...PROG.map((_, i) => liveAcross(i).length)) }], foot: 'Values whose bars never overlap can share one register.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The interference graph', tag: 'Play',
        body: `<p>Two values <b>interfere</b> if their live ranges overlap: they can't share a register. Make each value a node, and join every interfering pair with an edge. That is the <b>interference graph</b>.</p>
               <p>Sweep down the program and watch the edges appear. Click a node to see its neighbours.</p>`,
        note: ['Cliques', '<code>y</code>, <code>a</code>, <code>b</code> and <code>c</code> are all live together, so they are all connected to each other: a 4-<b>clique</b>. That proves at least 4 registers are needed.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const shown = st.build < 0 ? EDGES : EDGES.filter(([p, q]) => Math.max(IV[p].s, IV[q].s) < st.build);
            let s = intervals({ x0: 20, w: 260, rh: 33, code: false, cursor: st.build >= 0 ? Math.min(st.build - 0.5, 8) : null, sel: st.sel, cx: 20 });
            s += graph({ edges: shown, sel: st.sel, fresh: st.fresh });
            s += `<text class="h" x="20" y="22">LIVE INTERVALS</text><text class="h" x="400" y="22">INTERFERENCE GRAPH · ${shown.length} edges</text>`;
            api.svg(SVG(680, 400, s)); api.refresh();
          };
          const sweep = () => { T.clear(); st.build = 0; st.fresh = new Set(); draw(); T.every(600, () => { const before = new Set(EDGES.filter(([p, q]) => Math.max(IV[p].s, IV[q].s) < st.build).map(e => e.join(''))); st.build++; st.fresh = new Set(EDGES.filter(([p, q]) => Math.max(IV[p].s, IV[q].s) < st.build).map(e => e.join('')).filter(k => !before.has(k))); draw(); if (st.build > 8) { T.clear(); st.build = -1; draw(); api.toast(`<b>${EDGES.length}</b> interference edges`); } }); };
          ov(api, `<button class="sbtn pri" data-a="go">▶ Sweep &amp; build</button>`, sweep);
          onId(api, v => { st.sel = st.sel === v ? null : v; draw(); });
          draw();
        },
        code: () => ({ title: 'Building the graph', lines: ['for each instruction i (bottom-up):', '  for d in defs(i):', '    for v in live_out(i):', '      if v != d: add_edge(d, v)', '  live = (live - defs(i)) | uses(i)'].map(src), hl: [3] }),
        panel: st => ({ title: st.sel ? st.sel + ' interferes with' : 'Interference graph', rows: st.sel ? [{ k: 'Neighbours', v: nbrs(st.sel).join(' '), hl: true }, { k: 'Degree', v: nbrs(st.sel).length }] : [{ k: 'Nodes', v: VR.length }, { k: 'Edges', v: EDGES.length }, { k: 'Biggest clique', v: '4 (y a b c)', hl: true }], foot: 'Allocation is now a colouring puzzle: give neighbours different colours (registers).' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Colour with k registers', tag: 'Play',
        body: `<p><b>Chaitin's algorithm</b> (1981): a node with fewer than <b>k</b> neighbours can always be coloured later, so remove it and push it on a stack. Repeat. If you get stuck, push a likely <b>spill</b>. Then pop each node and give it a colour its neighbours aren't using.</p>
               <p>Each colour is a real register. Set k and step through it. At k = 3, something must spill.</p>`,
        note: ['Optimistic colouring', 'Briggs\'s improvement: a "possible spill" often still gets a colour when popped, because its neighbours happened to share colours. It only spills if it truly can\'t.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => { const C = st.C;
            let s = graph({ col: C.col, gone: C.gone, last: C.last });
            s += `<text class="h" x="20" y="28">STACK (top first)</text>`;
            C.stack.slice().reverse().forEach((it, i) => s += `<rect class="bx ${it.how === 'spill?' ? 'bad' : 'ac'} ${i === 0 && C.phase === 'simplify' ? 'pop' : ''}" x="20" y="${40 + i * 32}" width="150" height="26" rx="6"/><text class="m" x="32" y="${58 + i * 32}">${it.v}${it.how === 'spill?' ? '  (spill?)' : ''}</text>`);
            s += `<text class="h" x="20" y="380">${C.phase.toUpperCase()}</text><text class="m" x="20" y="400" style="font-size:12px">${esc(C.log || 'press Step')}</text>`;
            s += REGS.slice(0, st.k).map((r, i) => `<rect x="${370 + i * 52}" y="384" width="46" height="22" rx="6" fill="${RC[i]}"/><text class="s mid" x="${393 + i * 52}" y="399" style="fill:#fff">${r}</text>`).join('');
            api.svg(SVG(680, 416, s)); api.refresh(); };
          const fin = () => { if (st.C.phase === 'done') { T.clear(); api.toast(st.C.spills.length ? `k = ${st.k}: spilled <b>${st.C.spills.join(', ')}</b>` : `k = ${st.k}: <b>no spills</b>`); } };
          const ctl = () => `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="run">▶ Run</button><span class="slider">k = <input type="range" min="2" max="6" value="${st.k}" data-k><b>${st.k}</b></span>`;
          const o = ov(api, ctl(), a => { T.clear(); if (a === 's') { colorStep(st.C); fin(); draw(); } if (a === 'run') { if (st.C.phase === 'done') st.C = mkColor(st.k); T.every(420, () => { colorStep(st.C); draw(); fin(); }); } });
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { T.clear(); st.k = +inp.value; inp.nextElementSibling.textContent = st.k; st.C = mkColor(st.k); draw(); };
          onId(api, () => {});
          draw();
        },
        code: st => st.C.phase === 'done' ? asmPanel(st.C.col, `Allocated with k = ${st.k}`) : { title: 'Chaitin–Briggs', lines: ['while graph not empty:', '  if some n has degree < k:', '    remove n, push n    // simplify', '  else:', '    remove cheapest n, push n  // spill?', 'while stack not empty:', '  n = pop()', '  give n a colour unused by its neighbours', '  if none left: spill n'].map(src), hl: st.C.phase === 'simplify' ? (st.C.stack.length && st.C.stack[st.C.stack.length - 1].how === 'spill?' ? [3, 4] : [1, 2]) : [6, 7, 8] },
        panel: st => { const C = st.C; return { title: 'k = ' + st.k + ' registers', rows: [{ k: 'Phase', v: C.phase }, { k: 'On the stack', v: C.stack.length }, { k: 'Coloured', v: Object.values(C.col).filter(c => c !== 'S').length }, { k: 'Spilled', v: C.spills.join(' ') || '–', hl: C.spills.length > 0 }], foot: 'Run it to the end to see the real x86 code in the code panel.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Linear scan', tag: 'Play',
        body: `<p>Graph colouring is slow for huge functions and for JITs. <b>Linear scan</b> just sweeps the intervals in order of start. It frees registers whose intervals have ended, and when all <b>k</b> are busy it spills the interval that <b>ends furthest away</b>.</p>
               <p>It is fast and nearly as good. Sweep it and compare the spills with the graph colouring.</p>`,
        note: ['In the wild', 'Linear scan came from Poletto and Sarkar (1999). HotSpot\'s C1 JIT uses a variant of it. LLVM\'s default "greedy" allocator is a smarter cousin that splits live ranges.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => { const R = linearScan(st.lk, st.lsUpto), cur = R.order[R.n - 1];
            let s = intervals({ x0: 250, w: 400, rh: 34, col: R.A, upto: 99, cursor: R.n ? IV[cur].s : null, sel: cur }).replace(/<g data-id="(\w)">/g, (m, v) => R.order.indexOf(v) < R.n ? m : `<g data-id="${v}" opacity=".25">`);
            s += `<text class="h" x="20" y="28">THREE-ADDRESS CODE</text><text class="h" x="250" y="20">INTERVALS, SORTED BY START</text>`;
            s += `<text class="m" x="20" y="${50 + 10 * 34 + 12}" style="font-size:12.5px">${R.n ? esc(R.log) : 'press Step'} · active: ${R.active.join(' ') || '–'}</text>`;
            s += REGS.slice(0, st.lk).map((r, i) => `<rect x="${250 + i * 54}" y="${50 + 10 * 34 + 22}" width="48" height="20" rx="5" fill="${RC[i]}"/><text class="s mid" x="${274 + i * 54}" y="${50 + 10 * 34 + 36}" style="fill:#fff">${r}</text>`).join('');
            api.svg(SVG(680, 50 + 10 * 34 + 50, s)); api.refresh(); };
          const fin = () => { if (st.lsUpto >= VR.length) { T.clear(); const sp = VR.filter(v => linearScan(st.lk).A[v] === 'S'); api.toast(sp.length ? `Spilled <b>${sp.join(', ')}</b> · colouring spilled ${colorAll(st.lk).spills.join(', ') || 'nothing'}` : 'No spills'); } };
          const o = ov(api, `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="run">▶ Sweep</button><span class="slider">k = <input type="range" min="2" max="6" value="${st.lk}" data-k><b>${st.lk}</b></span>`, a => {
            T.clear(); if (a === 's') { st.lsUpto = Math.min(VR.length, st.lsUpto + 1); draw(); fin(); }
            if (a === 'run') { if (st.lsUpto >= VR.length) st.lsUpto = 0; T.every(500, () => { st.lsUpto = Math.min(VR.length, st.lsUpto + 1); draw(); fin(); }); } });
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { T.clear(); st.lk = +inp.value; inp.nextElementSibling.textContent = st.lk; st.lsUpto = 0; draw(); };
          draw();
        },
        code: st => st.lsUpto >= VR.length ? asmPanel(linearScan(st.lk).A, `Linear scan, k = ${st.lk}`) : { title: 'Linear scan', lines: ['active = []', 'for i in intervals sorted by start:', '  expire j in active if end(j) <= start(i)', '  if len(active) < k: i gets a free reg', '  else:', '    s = the one in active+{i} ending last', '    spill s (i may take its register)'].map(src), hl: st.lsUpto ? [2, 3] : [0] },
        panel: st => { const R = linearScan(st.lk); return { title: 'Linear scan vs colouring', rows: [{ k: 'Linear scan spills', v: VR.filter(v => R.A[v] === 'S').join(' ') || 'none', hl: true }, { k: 'Graph colouring spills', v: colorAll(st.lk).spills.join(' ') || 'none' }, { k: 'Work', sub: 'linear scan', v: 'one pass' }], foot: 'Different heuristics can spill different values, with different costs.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Spilling to the stack', tag: 'Play',
        body: `<p>A <b>spilled</b> value lives in a stack slot such as <code>[rbp-4]</code>. Each definition becomes a store, and each use becomes a load. On x86 the load can often hide inside a <b>memory operand</b>: <code>add eax, DWORD PTR [rbp-4]</code>.</p>
               <p>Click values to spill them yourself. Watch the pressure fall and the memory traffic rise.</p>`,
        note: ['Choosing what to spill', 'Allocators estimate <b>spill cost</b> as uses ÷ degree, weighted by loop depth. Spilling a value used inside a hot loop is the worst choice.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const A = {}; const C = colorAll(6); VR.forEach(v => A[v] = st.sp[v] ? 'S' : C.col[v]);
            let s = intervals({ x0: 250, w: 400, rh: 30, col: A, y0: 46 }) + `<text class="h" x="20" y="24">CLICK A BAR TO SPILL / UNSPILL IT</text>`;
            const by = 46 + 10 * 30 + 14, live = i => liveAcross(i).filter(v => !st.sp[v]).length;
            s += `<text class="h" x="20" y="${by + 6}">PRESSURE AFTER EACH LINE</text>`;
            PROG.slice(0, 8).forEach((_, i) => { const v = live(i); s += `<rect class="bx ${v >= 4 ? 'on' : 'acc'}" x="${250 + i * 50}" y="${by + 40 - v * 9}" width="34" height="${v * 9}" rx="3"/><text class="s mid" x="${267 + i * 50}" y="${by + 54}">${v}</text>`; });
            const G = genAsm(A); s += `<text class="b" x="20" y="${by + 40}">${G.mem} memory access${G.mem === 1 ? '' : 'es'}</text>`;
            api.svg(SVG(680, by + 64, s)); api.refresh();
          };
          onId(api, v => { st.sp[v] = !st.sp[v]; draw(); if (st.sp[v]) api.toast(`<b>${v}</b> now lives in memory`); });
          ov(api, `<button class="sbtn" data-a="rs">Unspill all</button><button class="sbtn" data-a="b">Spill b (long range)</button>`, a => { st.sp = a === 'b' ? { b: true } : {}; draw(); });
          draw();
        },
        code: st => { const A = {}; const C = colorAll(6); VR.forEach(v => A[v] = st.sp[v] ? 'S' : C.col[v]); return asmPanel(A, 'x86-64 with your spills'); },
        panel: st => { const A = {}; const C = colorAll(6); VR.forEach(v => A[v] = st.sp[v] ? 'S' : C.col[v]); const G = genAsm(A); return { title: 'Spill report', rows: [{ k: 'Spilled', v: VR.filter(v => st.sp[v]).join(' ') || 'none' }, { k: 'Stack slots', v: G.ns }, { k: 'Memory accesses', v: G.mem, hl: true }, { k: 'Peak pressure', v: Math.max(...PROG.map((_, i) => liveAcross(i).filter(v => !st.sp[v]).length)) }], foot: '<code>r11d</code> is used as a scratch register to compute a spilled value before storing it.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'NP-hard, so heuristics', tag: 'Deep dive',
        body: `<p>Is this graph k-colourable? For k ≥ 3 that is <b>NP-complete</b> (Karp, 1972), and Chaitin showed that <b>any</b> graph can be some program's interference graph. So no allocator can be both fast and always optimal.</p>
               <p>Compare a cheap <b>greedy</b> colouring with an <b>exact</b> backtracking search. Then make some new graphs.</p>`,
        note: ['A loophole', 'Programs in <b>SSA</b> form have <i>chordal</i> interference graphs (Hack et al., 2006), and chordal graphs can be coloured optimally in polynomial time. Modern allocators exploit this.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const G = st.G, order = st.gm === 'deg' ? degOrder(G) : st.gm === 'rand' ? st.ro : [...Array(G.n).keys()], g = greedy(G, order), x = exact(G);
            st.res = { g: g.k, x: x.k, tries: x.tries };
            const pos = i => [Math.cos(-Math.PI / 2 + i / G.n * 2 * Math.PI), Math.sin(-Math.PI / 2 + i / G.n * 2 * Math.PI)];
            let s = '';
            [[g.c, `GREEDY (${{ deg: 'highest degree first', rand: 'random order', id: 'in order 0,1,2…' }[st.gm]})`, 175, g.k], [x.c, 'EXACT (backtracking)', 505, x.k]].forEach(([c, t, cx, k]) => {
              s += `<text class="h mid" x="${cx}" y="26">${t}</text>`;
              G.E.forEach(([i, j]) => { const [a, b] = pos(i), [p, q] = pos(j); s += `<line x1="${cx + a * 120}" y1="${190 + b * 120}" x2="${cx + p * 120}" y2="${190 + q * 120}" class="ed"/>`; });
              for (let i = 0; i < G.n; i++) { const [a, b] = pos(i); s += `<circle class="nd pop" cx="${cx + a * 120}" cy="${190 + b * 120}" r="17" fill="${RC[c[i] % RC.length]}"/><text class="s mid" x="${cx + a * 120}" y="${194 + b * 120}" style="fill:#fff">${i}</text>`; }
              s += `<text class="b mid" x="${cx}" y="350">${k} colour${k > 1 ? 's' : ''}</text>`;
            });
            s += `<text class="s mid" x="340" y="380">${g.k > x.k ? 'greedy used ' + (g.k - x.k) + ' more register' + (g.k - x.k > 1 ? 's' : '') + ' than needed' : 'greedy matched the optimum this time'} · exact search tried ${x.tries} colourings</text>`;
            api.svg(SVG(680, 396, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn pri" data-a="new">New graph</button>` + [['deg', 'By degree'], ['rand', 'Random order'], ['id', 'In order']].map(([k, t]) => `<button class="sbtn ${st.gm === k ? 'pri' : ''}" data-a="${k}">${t}</button>`).join('');
          const shuffle = () => { st.ro = [...Array(st.G.n).keys()].sort(() => Math.random() - 0.5); };
          shuffle();
          const o = ov(api, ctl(), a => { if (a === 'new') { st.G = randGraph(7 + Math.floor(Math.random() * 3), 0.35 + Math.random() * 0.25); shuffle(); } else { st.gm = a; if (a === 'rand') shuffle(); } o.innerHTML = ctl(); draw(); if (st.res.g > st.res.x) api.toast('Greedy was <b>not optimal</b> here'); });
          draw();
        },
        code: () => ({ title: 'Greedy vs exact', lines: ['// greedy: fast, not always optimal', 'for v in order:', '  v.colour = lowest unused by nbrs', '// exact: try k = 1, 2, 3 ...', 'def colour(v, k):', '  for c in range(k):', '    if no neighbour of v has c:', '      v.colour = c', '      if colour(v + 1, k): return True', '  return False             // worst case: k^V tries'].map(src), hl: [2, 9] }),
        panel: st => ({ title: 'This graph', rows: [{ k: 'Nodes', v: st.G.n }, { k: 'Edges', v: st.G.E.length }, { k: 'Greedy colours', v: st.res ? st.res.g : '–' }, { k: 'Optimal colours', v: st.res ? st.res.x : '–', hl: true }, { k: 'Exact search steps', v: st.res ? st.res.tries : '–' }], foot: 'With 9 nodes exact search is instant. With the thousands of values in a real function, it is hopeless.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Register allocation maps unlimited virtual registers onto 16 real ones: compute live ranges, build the interference graph, colour it (or linear-scan it), and spill what doesn't fit. Next: <b>calling conventions</b> and complete functions. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Two values interfere when…', o: ['they have the same name', 'their live ranges overlap', 'one is a parameter', 'they are used in the same instruction'], a: 1, why: 'If both are live at once they need different registers.' },
          { q: 'In Chaitin\'s simplify phase, a node can be removed safely when…', o: ['it has fewer than k neighbours', 'it has the most neighbours', 'it is spilled', 'it is a parameter'], a: 0, why: 'With fewer than k neighbours there is always a free colour left for it later.' },
          { q: 'When linear scan runs out of registers, it spills…', o: ['the newest interval', 'the interval that ends furthest away', 'a random interval', 'every interval'], a: 1, why: 'The interval that ends last would occupy its register longest.' },
        ],
        scene(api) { const C = colorAll(4); api.svg(SVG(680, 400, graph({ col: C.col }) + intervals({ x0: 20, w: 260, rh: 33, code: false, col: C.col }))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Live range', sub: 'def → last use', v: 'interval' }, { k: 'Interference', sub: 'overlapping ranges', v: 'graph edge' }, { k: 'Chaitin–Briggs', sub: 'simplify / select', v: 'k-colouring' }, { k: 'Linear scan', sub: 'fast, JIT-friendly', v: 'one sweep' }, { k: 'Spill', sub: 'value lives in memory', v: '[rbp-4]' }, { k: 'NP-hard', sub: 'so: heuristics', v: 'Karp 1972' }], foot: 'Next up: <b>calling conventions & code generation</b>, putting whole functions together.' }),
      },
    ],
  });
})();
