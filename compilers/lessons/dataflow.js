// Lesson · Dataflow Analysis (Compiler Craft)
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

  // ---------- the running example: one statement per CFG node ----------
  const MINI = ['fn f(c: int, n: int): int {', '  let a = 0;', '  while (a < n) {', '    let b = a + 1;', '    c = c + b;', '    a = b * 2;', '  }', '  return c;', '}'];
  const BASE = [
    { id: 1, t: 'a = 0', use: [], def: ['a'], succ: [2], mini: 1 },
    { id: 2, t: 'if a >= n goto 6', use: ['a', 'n'], def: [], succ: [3, 6], mini: 2 },
    { id: 3, t: 'b = a + 1', use: ['a'], def: ['b'], succ: [4], mini: 3 },
    { id: 4, t: 'c = c + b', use: ['c', 'b'], def: ['c'], succ: [5], mini: 4 },
    { id: 5, t: 'a = b * 2', use: ['b'], def: ['a'], succ: [2], mini: 5 },
    { id: 6, t: 'return c', use: ['c'], def: [], succ: [], mini: 7 },
  ];
  // the same CFG with an extra (dead) statement z = a * 3 between nodes 3 and 4
  const WITHZ = () => { const N = BASE.map(n => ({ ...n, succ: n.succ.slice() })); N.splice(3, 0, { id: 7, t: 'z = a * 3', use: ['a'], def: ['z'], succ: [4], mini: 3, extra: 1 }); N[2].succ = [7]; return N; };
  const preds = (N, id) => N.filter(n => n.succ.includes(id)).map(n => n.id);
  const byId = (N, id) => N.find(n => n.id === id);
  const VORD = ['a', 'b', 'c', 'n', 'z'], DORD = ['c0', 'n0', 'd1', 'd3', 'd4', 'd5'];
  const sortS = (s, ord) => [...s].sort((x, y) => ord.indexOf(x) - ord.indexOf(y));
  const show = (s, ord) => '{' + sortS(s, ord).join(' ') + '}';
  const eq = (A, B) => A.size === B.size && [...A].every(x => B.has(x));
  // reaching definitions: definition labels and the variable each one defines
  const DEFS = { c0: 'c', n0: 'n', d1: 'a', d3: 'b', d4: 'c', d5: 'a' }, GEN = { 1: 'd1', 3: 'd3', 4: 'd4', 5: 'd5' };

  // ---------- a generic iterative solver (liveness: backward; reaching defs: forward) ----------
  function mkSolver(kind, order, N = BASE) {
    const S = { kind, order, N, IN: {}, OUT: {}, it: 1, pos: 0, chg: false, done: false, last: null, steps: 0, trail: {} };
    N.forEach(n => { S.IN[n.id] = new Set(); S.OUT[n.id] = new Set(); S.trail[n.id] = ['']; });
    return S;
  }
  function stepNode(S) {
    if (S.done) return;
    const n = byId(S.N, S.order[S.pos]); let inn, out;
    if (S.kind === 'live') {
      out = new Set(); n.succ.forEach(s => S.IN[s].forEach(v => out.add(v)));
      inn = new Set(n.use); out.forEach(v => { if (!n.def.includes(v)) inn.add(v); });
    } else {
      inn = new Set(n.id === 1 ? ['c0', 'n0'] : []); preds(S.N, n.id).forEach(p => S.OUT[p].forEach(d => inn.add(d)));
      const g = GEN[n.id]; out = new Set(g ? [g] : []); inn.forEach(d => { if (!g || DEFS[d] !== DEFS[g]) out.add(d); });
    }
    const ci = !eq(inn, S.IN[n.id]), co = !eq(out, S.OUT[n.id]);
    S.IN[n.id] = inn; S.OUT[n.id] = out; S.last = { id: n.id, ci, co }; S.steps++;
    const key = sortS(S.kind === 'live' ? inn : out, VORD).join(','); const tr = S.trail[n.id]; if (tr[tr.length - 1] !== key) tr.push(key);
    if (ci || co) S.chg = true;
    if (++S.pos >= S.order.length) { if (!S.chg) S.done = true; else { S.it++; S.pos = 0; S.chg = false; } }
  }
  const solveAll = S => { let g = 0; while (!S.done && g++ < 500) stepNode(S); return S; };
  const ORD = { back: [6, 5, 4, 3, 2, 1], fwd: [1, 2, 3, 4, 5, 6] };

  // ---------- drawing a CFG with IN / OUT chips ----------
  function cfg(S, o = {}) {
    const N = S ? S.N : o.N || BASE, y0 = o.y0 || 40, gap = o.gap || 62, X = 140, W = 210, H = 40, ord = S && S.kind === 'reach' ? DORD : VORD;
    const Y = i => y0 + i * gap, idx = id => N.findIndex(n => n.id === id);
    let s = '';
    if (S) s += `<text class="h" x="400" y="${y0 - 14}">${S.kind === 'live' ? 'IN (live before)' : 'IN (reaching)'}</text><text class="h" x="540" y="${y0 - 14}">${S.kind === 'live' ? 'OUT (live after)' : 'OUT'}</text>`;
    N.forEach((n, i) => n.succ.forEach(t => {
      const j = idx(t), y1 = Y(i) + H, y2 = Y(j);
      const hi = o.path && o.path.edge === n.id + '>' + t;
      if (j === i + 1) s += `<path class="ed ${hi ? 'hi' : ''}" d="M${X + W / 2} ${y1}V${y2 - 2}" marker-end="url(#${hi ? 'bkAh' : 'bkA'})"/>`;
      else if (j < i) s += `<path class="ed ${hi ? 'hi' : ''}" d="M${X} ${Y(i) + H / 2}H${X - 40}V${Y(j) + H / 2}H${X - 3}" marker-end="url(#${hi ? 'bkAh' : 'bkA'})"/><text class="s" x="${X - 48}" y="${(Y(i) + Y(j)) / 2 + H / 2}" text-anchor="end">loop</text>`;
      else s += `<path class="ed ${hi ? 'hi' : ''}" d="M${X + W} ${Y(i) + H / 2}H${X + W + 26}V${Y(j) + H / 2}H${X + W + 3}" marker-end="url(#${hi ? 'bkAh' : 'bkA'})"/><text class="s" x="${X + W + 6}" y="${Y(i) + H / 2 - 6}">exit</text>`;
    }));
    N.forEach((n, i) => {
      const y = Y(i), cur = S && S.last && S.last.id === n.id, sel = o.sel === n.id, dead = o.dead && o.dead.has(n.id);
      s += `<g data-id="${n.id}" class="${dead ? 'dead' : ''}"><rect class="bx ${cur || sel ? 'hi' : n.extra ? 'ac' : ''}" x="${X}" y="${y}" width="${W}" height="${H}" rx="9"/>
        <text class="s" x="${X + 10}" y="${y + 25}">${n.extra ? '+' : n.id}</text><text class="m" x="${X + 30}" y="${y + 25}">${esc(n.t)}</text></g>`;
      if (dead) s += `<line class="strike" x1="${X + 26}" y1="${y + H / 2}" x2="${X + W - 10}" y2="${y + H / 2}"/>`;
      if (o.token === n.id) s += `<circle cx="${X + W - 16}" cy="${y + H / 2}" r="9" fill="var(--on)" stroke="var(--ink)" stroke-width="1.5" class="pop"/>`;
      if (S) [['IN', 400], ['OUT', 540]].forEach(([k, x]) => {
        const set = S[k][n.id], ch = cur && (k === 'IN' ? S.last.ci : S.last.co);
        s += `<rect class="bx ${ch ? 'on' : set.size ? 'ac' : 'alt'} ${ch ? 'pop' : ''}" x="${x}" y="${y + 4}" width="128" height="${H - 8}" rx="8"/><text class="m mid" x="${x + 64}" y="${y + 25}" style="font-size:${ord === DORD ? 11 : 13}px">${show(set, ord)}</text>`;
      });
      if (o.extra) s += o.extra(n, y, i);
    });
    return { s, h: Y(N.length - 1) + H + 20 };
  }

  // straight-line block for the intro
  const BLOCK = [{ t: 'a = x + 1', use: ['x'], def: 'a' }, { t: 'b = a * 2', use: ['a'], def: 'b' }, { t: 'd = b - 1', use: ['b'], def: 'd' }, { t: 'c = a + b', use: ['a', 'b'], def: 'c' }, { t: 'return c', use: ['c'], def: null }];
  const blockLive = () => { const L = []; let cur = new Set(); L[BLOCK.length] = new Set(cur); for (let i = BLOCK.length - 1; i >= 0; i--) { const n = new Set(cur); if (BLOCK[i].def) n.delete(BLOCK[i].def); BLOCK[i].use.forEach(v => n.add(v)); L[i] = n; cur = n; } return L; };
  const BV = ['x', 'a', 'b', 'c', 'd'];

  // solver controls shared by steps 3 and 4
  function solverToy(api, key, kind) {
    const st = api.st, T = timers(api);
    const draw = () => { const { s, h } = cfg(st[key], { sel: kind === 'reach' ? st.selR : 0 }); let extra = '';
      const S = st[key]; extra += `<text class="b" x="30" y="${h + 14}">iteration ${S.it}${S.done ? ' · fixpoint reached ✓' : ''}</text><text class="s" x="300" y="${h + 14}">${S.steps} node visits · order ${S.order.join(' → ')}</text>`;
      if (kind === 'reach' && st.selR) { const n = byId(BASE, st.selR); const defs = n.use.map(v => sortS([...S.IN[n.id]].filter(d => DEFS[d] === v), DORD).join(', ') || 'none yet').map((d, i) => n.use[i] + ' ← ' + d);
        extra += `<text class="m" x="30" y="${h + 40}">node ${n.id} reads ${n.use.length ? defs.join(' · ') : 'nothing'}</text>`; }
      api.svg(SVG(680, h + (kind === 'reach' ? 54 : 30), s + extra)); api.refresh(); };
    const fin = () => { const S = st[key]; if (S.done) { T.clear(); api.toast(`Fixpoint after <b>${S.it}</b> iterations (${S.steps} visits)`); } };
    const ctl = () => `<button class="sbtn pri" data-a="node">Step node</button><button class="sbtn" data-a="iter">Step iteration</button><button class="sbtn" data-a="run">▶ Run to fixpoint</button><button class="sbtn" data-a="rs">Reset</button>` + (kind === 'live' ? `<button class="sbtn" data-a="ord">Order: ${st[key].order[0] === 6 ? 'backward' : 'forward'}</button>` : '');
    const o = ov(api, ctl(), a => {
      const S = st[key]; T.clear();
      if (a === 'node') { stepNode(S); fin(); }
      if (a === 'iter') { const it = S.it; while (!S.done && S.it === it) stepNode(S); fin(); }
      if (a === 'run') { T.every(260, () => { stepNode(st[key]); draw(); fin(); }); }
      if (a === 'rs' || a === 'ord') { const ord = a === 'ord' ? (S.order[0] === 6 ? ORD.fwd : ORD.back) : S.order; st[key] = mkSolver(kind, ord); o.innerHTML = ctl(); }
      draw();
    });
    if (kind === 'reach') onId(api, id => { st.selR = +id; draw(); });
    draw();
  }

  // power set lattice of {a,b,c,n}
  const LAT = (() => { const V = ['a', 'b', 'c', 'n'], P = []; for (let m = 0; m < 16; m++) { const s = V.filter((_, i) => m >> i & 1); P.push({ m, s, k: s.join(','), r: s.length }); } return P; })();

  Course.register({
    id: 'dataflow',
    state: () => ({ bl: -1, bscan: -1, sel: 1, tok: null, path: null, live: mkSolver('live', ORD.back), reach: mkSolver('reach', ORD.fwd), selR: 3, z: false, dce: false, lat: mkSolver('live', ORD.fwd), latN: 3 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Is this value still needed?', tag: 'Concept',
        body: `<p>A variable is <b>live</b> at a point if its current value might still be read later. Once it is dead, its register can be reused, and a store to it is wasted work.</p>
               <p>Liveness flows <b>backwards</b>: start at the end and walk up. A use makes a variable live; a definition kills it. Press Scan, or click a line.</p>`,
        note: ['Spot the waste', '<code>d</code> is never live: nothing reads it. That makes <code>d = b - 1</code> a <b>dead store</b>.'],
        scene(api) {
          const st = api.st, T = timers(api), L = blockLive();
          const draw = () => {
            const y0 = 60, rh = 56; let s = `<text class="h" x="40" y="34">STRAIGHT-LINE CODE</text><text class="h" x="380" y="34">LIVE RANGES</text>`;
            BV.forEach((v, j) => s += `<text class="mb mid" x="${400 + j * 54}" y="52">${v}</text>`);
            BLOCK.forEach((b, i) => {
              const y = y0 + i * rh + 14, sel = st.bl === i, scanned = st.bscan >= 0 && i >= st.bscan;
              s += `<g data-id="${i}"><rect class="bx ${sel ? 'hi' : scanned ? 'ac' : ''}" x="40" y="${y}" width="230" height="36" rx="8"/><text class="m" x="56" y="${y + 23}">${esc(b.t)}</text></g>`;
            });
            for (let p = 0; p <= BLOCK.length; p++) {
              const y = y0 + p * rh + 7, shown = st.bscan < 0 || p >= st.bscan;
              s += `<text class="s end" x="${p === st.bl || p === st.bscan ? 330 : 330}" y="${y + 4}" ${p === st.bscan ? 'style="fill:var(--on)"' : ''}>${shown ? show(L[p], VORD.concat(['x'])) : ''}</text>`;
              if (p === st.bscan) s += `<path class="ed hi" d="M276 ${y}H360"/>`;
            }
            BV.forEach((v, j) => {
              const x = 400 + j * 54;
              s += `<line x1="${x}" y1="62" x2="${x}" y2="${y0 + BLOCK.length * rh + 10}" stroke="var(--line)" stroke-dasharray="3 4"/>`;
              for (let p = 0; p < BLOCK.length; p++) {
                if (st.bscan >= 0 && p + 1 < st.bscan) continue;
                if (L[p + 1].has(v) || (L[p].has(v) && BLOCK[p].use.includes(v))) {
                  const lv = L[p].has(v) && L[p + 1].has(v), ya = y0 + p * rh + 7, yb = ya + rh;
                  if (L[p].has(v) && L[p + 1].has(v)) s += `<rect x="${x - 7}" y="${ya}" width="14" height="${rh}" rx="4" fill="${COL[j]}"/>`;
                  else if (L[p + 1].has(v)) s += `<rect x="${x - 7}" y="${ya + rh / 2}" width="14" height="${rh / 2}" rx="4" fill="${COL[j]}"/><circle cx="${x}" cy="${ya + rh / 2}" r="5" fill="var(--ink)"/>`;
                  else s += `<rect x="${x - 7}" y="${ya}" width="14" height="${rh / 2}" rx="4" fill="${COL[j]}"/>`;
                }
              }
              if (v === 'd' && (st.bscan < 0 || st.bscan <= 2)) s += `<text class="s mid" x="${x}" y="${y0 + 2 * rh + 50}" style="fill:var(--bad)">dead</text>`;
            });
            api.svg(SVG(680, y0 + BLOCK.length * rh + 40, s)); api.refresh();
          };
          const scan = () => { T.clear(); st.bscan = BLOCK.length; st.bl = -1; draw(); T.every(650, () => { st.bscan--; draw(); if (st.bscan <= 0) { T.clear(); api.toast('Only <b>x</b> is live on entry: it is the input'); } }); };
          ov(api, `<button class="sbtn pri" data-a="scan">▶ Scan backwards</button><button class="sbtn" data-a="rs">Show all</button>`, a => { if (a === 'scan') scan(); else { T.clear(); st.bscan = -1; st.bl = -1; draw(); } });
          onId(api, id => { T.clear(); st.bscan = -1; st.bl = +id; draw(); });
          draw();
        },
        code: st => ({ title: 'Liveness for one block', lines: ['live = {}            // after return', 'for ins in reversed(block):', '  live -= {ins.def}   // def kills', '  live |= ins.uses    // use revives', '  print(ins, live)'].map(src), hl: st.bscan >= 0 ? [1, 2, 3] : [] }),
        panel: st => { const L = blockLive(), i = st.bl; return { title: i >= 0 ? BLOCK[i].t : 'Click a line', rows: i >= 0 ? [{ k: 'Uses', v: BLOCK[i].use.join(', ') }, { k: 'Defines', v: BLOCK[i].def || '–' }, { k: 'Live before', v: show(L[i], BV) }, { k: 'Live after', v: show(L[i + 1], BV), hl: true }, { k: 'Dead store?', v: BLOCK[i].def && !L[i + 1].has(BLOCK[i].def) ? 'yes' : 'no' }] : [{ k: 'Most live at once', v: '2 values' }], foot: 'Most values live at once = the registers this block needs.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The control flow graph', tag: 'Concept',
        body: `<p>Real code branches and loops, so we analyse the <b>control flow graph</b> (CFG) from the last unit. Here each node is one statement, and edges show where control can go next.</p>
               <p>Click a node to see its <b>use</b> and <b>def</b> sets. Then walk a few random paths. Liveness must hold for <b>every</b> path, because the compiler can't know which one will run.</p>`,
        note: ['Blocks vs statements', 'Real compilers use one node per <b>basic block</b> and summarise each block\'s uses and defs. One statement per node is easier to follow.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => { const { s, h } = cfg(null, { sel: st.sel, token: st.tok, path: st.path,
            extra: (n, y) => `<text class="s" x="400" y="${y + 18}">use ${n.use.length ? '{' + n.use.join(' ') + '}' : '{}'}</text><text class="s" x="400" y="${y + 34}">def ${n.def.length ? '{' + n.def.join(' ') + '}' : '{}'}</text>` });
            api.svg(SVG(680, h + 10, s)); api.refresh(); };
          const walk = () => { T.clear(); let cur = 1, trips = 0; st.tok = 1; st.path = null; st.trace = [1]; draw();
            T.every(480, () => { const n = byId(BASE, cur); if (!n.succ.length) { T.clear(); api.toast(`This run went round the loop <b>${trips}</b> time${trips === 1 ? '' : 's'}`); return; }
              let nx = n.succ.length > 1 ? (Math.random() < 0.6 && trips < 4 ? 3 : 6) : n.succ[0]; if (cur === 5) trips++; st.path = { edge: cur + '>' + nx }; cur = nx; st.tok = cur; st.sel = cur; draw(); }); };
          ov(api, `<button class="sbtn pri" data-a="walk">▶ Walk a random path</button>`, walk);
          onId(api, id => { T.clear(); st.tok = null; st.path = null; st.sel = +id; draw(); });
          draw();
        },
        code: st => ({ title: 'Mini source', lines: MINI.map(src), hl: [byId(BASE, st.sel).mini] }),
        panel: st => { const n = byId(BASE, st.sel); return { title: 'Node ' + n.id + ': ' + n.t, rows: [{ k: 'use', sub: 'read here', v: show(n.use, VORD) }, { k: 'def', sub: 'written here', v: show(n.def, VORD) }, { k: 'Successors', v: n.succ.join(', ') || 'none (exit)', hl: true }, { k: 'Predecessors', v: preds(BASE, n.id).join(', ') || 'entry' }], foot: 'Node 2 has two successors (loop body, or exit). Node 2 also has two predecessors (entry, or back edge).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Iterate to a fixpoint', tag: 'Play',
        body: `<p>Loops make liveness circular: node 2 needs node 5, and node 5 needs node 2. The fix is to start every set <b>empty</b> and apply two equations over and over until nothing changes. That stable state is the <b>fixpoint</b>.</p>
               <p><code>OUT = ∪ IN(successors)</code> and <code>IN = use ∪ (OUT − def)</code>. Step through it, then try the forward order.</p>`,
        note: ['Order matters for speed', 'Liveness flows backwards, so visiting nodes in reverse finishes in fewer iterations. Either order reaches the <b>same</b> answer.'],
        scene(api) { solverToy(api, 'live', 'live'); },
        code: st => { const S = st.live; return { title: 'Iterative liveness', lines: ['for n in nodes: IN[n] = OUT[n] = {}', 'repeat:', '  for n in order:', '    OUT[n] = union(IN[s] for s in succ[n])', '    IN[n]  = use[n] | (OUT[n] - def[n])', 'until no set changed'].map(src), hl: S.done ? [5] : S.last ? [3, 4] : [0] }; },
        panel: st => { const S = st.live, back = solveAll(mkSolver('live', ORD.back)), fwd = solveAll(mkSolver('live', ORD.fwd)); return { title: S.done ? 'Fixpoint ✓' : 'Iteration ' + S.it, rows: [{ k: 'Node visits so far', v: S.steps }, { k: 'Backward order', sub: 'to converge', v: back.it + ' iterations', hl: S.order[0] === 6 }, { k: 'Forward order', sub: 'to converge', v: fwd.it + ' iterations', hl: S.order[0] === 1 }], foot: 'The last iteration changes nothing. That is how the solver knows it is done.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Reaching definitions', tag: 'Concept',
        body: `<p>The same machinery answers other questions. <b>Reaching definitions</b> asks: which assignments might have produced the value read here? It flows <b>forwards</b>, and a new assignment to <code>a</code> <b>kills</b> the older ones.</p>
               <p>Run it, then click node 3. Both <code>d1</code> (<code>a = 0</code>) and <code>d5</code> (<code>a = b * 2</code>) reach it, so <code>a</code> is <b>not</b> a constant there.</p>`,
        note: ['Labels', '<code>c0</code> and <code>n0</code> are the parameter values on entry. <code>d4</code> kills <code>c0</code>, because it overwrites <code>c</code>.'],
        scene(api) { solverToy(api, 'reach', 'reach'); },
        code: st => ({ title: 'Iterative reaching definitions', lines: ['for n in nodes: IN[n] = OUT[n] = {}', 'repeat:', '  for n in order:              // forward', '    IN[n]  = union(OUT[p] for p in pred[n])', '    OUT[n] = gen[n] | (IN[n] - kill[n])', 'until no set changed'].map(src), hl: st.reach.done ? [5] : st.reach.last ? [3, 4] : [0] }),
        panel: st => { const n = byId(BASE, st.selR), S = st.reach; return { title: 'Node ' + n.id + ': ' + n.t, rows: [{ k: 'gen', v: GEN[n.id] ? '{' + GEN[n.id] + '}' : '{}' }, { k: 'kill', v: GEN[n.id] ? show(Object.keys(DEFS).filter(d => DEFS[d] === DEFS[GEN[n.id]] && d !== GEN[n.id]), DORD) : '{}' }, { k: 'IN', v: show(S.IN[n.id], DORD), hl: true }, { k: 'Status', v: S.done ? 'fixpoint' : 'iteration ' + S.it }], foot: 'Liveness: backward, sets of variables. Reaching definitions: forward, sets of definitions. Same solver.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'What dataflow powers', tag: 'Play',
        body: `<p>Liveness drives two big clients. <b>Dead code elimination</b>: if <code>z</code> is not live after <code>z = a * 3</code>, delete the statement. <b>Register allocation</b>: the number of values live at once (the <b>register pressure</b>) is how many registers you need.</p>
               <p>Insert the useless statement, then run DCE.</p>`,
        note: ['Coming up', 'Two variables that are live at the same time can\'t share a register. That one fact drives the whole <b>register allocation</b> lesson.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const N = st.z ? WITHZ() : BASE, S = solveAll(mkSolver('live', N.map(n => n.id).reverse(), N)), mx = Math.max(...N.map(n => S.OUT[n.id].size));
            const dead = new Set(st.dce ? N.filter(n => n.def.length && !S.OUT[n.id].has(n.def[0])).map(n => n.id) : []);
            const { s, h } = cfg(S, { gap: 56, y0: 84, dead, extra: () => '' });
            let e = s.replace(/class="bx on pop"/g, 'class="bx ac"');
            e += `<text class="h" x="30" y="${h + 16}">REGISTER PRESSURE (values live after each node)</text>`;
            N.forEach((n, i) => { const v = S.OUT[n.id].size, x = 30 + i * 90; e += `<rect class="bx ${v === mx ? 'on' : 'acc'}" x="${x}" y="${h + 64 - v * 10}" width="60" height="${v * 10}" rx="4"/><text class="s mid" x="${x + 30}" y="${h + 80}">${n.extra ? '+z' : 'n' + n.id}: ${v}</text>`; });
            api.svg(SVG(680, h + 92, e)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.z ? 'pri' : ''}" data-a="z">${st.z ? '✓ ' : ''}Insert z = a * 3</button><button class="sbtn ${st.dce ? 'pri' : ''}" data-a="dce">${st.dce ? '✓ ' : ''}Run DCE</button>`;
          const o = ov(api, ctl(), a => {
            if (a === 'z') { st.z = !st.z; st.dce = false; }
            if (a === 'dce') { st.dce = !st.dce; if (st.dce) api.toast(st.z ? '<b>z</b> is not live after its definition: deleted' : 'Nothing dead here. Insert z first'); }
            o.innerHTML = ctl(); draw();
          }, 'top');
          draw();
        },
        code: st => ({ title: 'Mini source', lines: (st.z ? [...MINI.slice(0, 4), '    let z = a * 3;   // never read', ...MINI.slice(4)] : MINI).map(src), hl: st.z ? [4] : [] }),
        panel: st => { const N = st.z ? WITHZ() : BASE, S = solveAll(mkSolver('live', N.map(n => n.id).reverse(), N)); const mx = Math.max(...N.map(n => S.OUT[n.id].size)); return { title: 'What liveness tells us', rows: [{ k: 'Max live at once', v: mx + ' values', hl: true }, { k: 'Registers needed', sub: 'at least', v: mx }, { k: 'Dead statements', v: st.z ? (st.dce ? 'z = a * 3 (deleted)' : 'z = a * 3') : 'none' }], foot: 'Inserting <code>z</code> doesn\'t raise the pressure, because <code>z</code> is never live. A dead store costs time but no register.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Lattices & termination', tag: 'Deep dive',
        body: `<p>Why must the loop stop? Each set lives in a <b>lattice</b>: here all subsets of <code>{a,b,c,n}</code>, ordered by ⊆. The transfer functions are <b>monotone</b>, so sets only ever <b>grow</b>, moving up the diagram.</p>
               <p>The lattice has <b>height</b> 4, so each set can change at most 4 times. The solver must reach a fixpoint. Step it and watch one node climb.</p>`,
        note: ['The theory', 'Kildall (1973) framed this general setting. Monotone functions on a finite-height lattice always reach the least fixpoint. Constant propagation uses a different lattice: ⊤ → each constant → ⊥.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = st.lat, tr = S.trail[st.latN], cur = tr[tr.length - 1];
            const rows = [0, 1, 2, 3, 4].map(r => LAT.filter(p => p.r === r));
            const pos = {}; rows.forEach((R, r) => R.forEach((p, i) => pos[p.k] = [340 + (i - (R.length - 1) / 2) * 104, 350 - r * 72]));
            let s = `<text class="h" x="30" y="28">LATTICE OF SUBSETS · watching IN of node ${st.latN} (${esc(byId(BASE, st.latN).t)})</text>`;
            LAT.forEach(p => LAT.forEach(q => { if (q.r === p.r + 1 && (q.m & p.m) === p.m) { const [x1, y1] = pos[p.k], [x2, y2] = pos[q.k], on = tr.includes(p.k) && tr.includes(q.k) && tr.indexOf(q.k) === tr.indexOf(p.k) + 1; s += `<line x1="${x1}" y1="${y1 - 14}" x2="${x2}" y2="${y2 + 14}" class="ed ${on ? 'hi' : ''}" style="stroke-width:${on ? 4 : 1.2}"/>`; } }));
            LAT.forEach(p => { const [x, y] = pos[p.k], vis = tr.includes(p.k), isCur = p.k === cur;
              s += `<rect class="bx ${isCur ? 'on pop' : vis ? 'hi' : ''}" x="${x - 40}" y="${y - 14}" width="80" height="28" rx="14"/><text class="m mid" x="${x}" y="${y + 5}" style="font-size:12px">{${p.s.join(',')}}</text>`; });
            [0, 1, 2, 3, 4].forEach(r => s += `<text class="s" x="0" y="${354 - r * 72}">h ${r}</text>`);
            s += `<text class="s" x="30" y="394">iteration ${S.it}${S.done ? ' · fixpoint' : ''} · this set changed ${tr.length - 1} time${tr.length === 2 ? '' : 's'} (max 4)</text>`;
            api.svg(SVG(680, 410, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn pri" data-a="it">Step iteration</button><button class="sbtn" data-a="rs">Reset</button>` + [1, 3, 4, 5].map(n => `<button class="sbtn ${st.latN === n ? 'pri' : ''}" data-a="n${n}">node ${n}</button>`).join('');
          const o = ov(api, ctl(), a => {
            const S = st.lat;
            if (a === 'it') { const it = S.it; while (!S.done && S.it === it) stepNode(S); if (S.done) api.toast('Fixpoint: nothing can climb any more'); }
            if (a === 'rs') st.lat = mkSolver('live', ORD.fwd);
            if (a[0] === 'n') st.latN = +a.slice(1);
            o.innerHTML = ctl(); draw();
          });
          draw();
        },
        code: () => ({ title: 'Why it terminates', lines: ['// lattice: subsets of V, ordered by ⊆', '// height = |V| = 4,  meet = union', '// monotone: X ⊆ Y  ⇒  f(X) ⊆ f(Y)', '//', '// 12 sets, each climbs ≤ 4 times', '// ⇒ at most 48 changes, then stop'].map(src), hl: [2, 5] }),
        panel: st => { const tr = st.lat.trail[st.latN]; return { title: 'Node ' + st.latN + ' IN, over time', rows: tr.map((k, i) => ({ k: i ? 'change ' + i : 'start', v: '{' + k.split(',').filter(Boolean).join(',') + '}', hl: i === tr.length - 1 })), foot: 'Forward order is used here, so you see more climbing steps.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Dataflow analysis solves equations over the CFG by iterating to a fixpoint. Liveness flows backwards, reaching definitions forwards, and lattices guarantee it stops. Next: turning IR into real <b>instructions</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Liveness is a … analysis.', o: ['forward', 'backward', 'random-order', 'one-pass only'], a: 1, why: 'Whether a value is needed depends on what happens later, so information flows from uses back to definitions.' },
          { q: 'When does the iterative solver stop?', o: ['After exactly 2 iterations', 'When one full iteration changes no set', 'When every set is full', 'After visiting each node once'], a: 1, why: 'A pass with no changes means the fixpoint has been reached.' },
          { q: 'If <code>z</code> is not in OUT of <code>z = a * 3</code>, then…', o: ['z must be spilled', 'the statement is dead and can be removed', 'a is dead too', 'the loop never ends'], a: 1, why: 'Nobody reads that value, so DCE can delete the statement (it has no side effects).' },
        ],
        scene(api) { const { s, h } = cfg(solveAll(mkSolver('live', ORD.back))); api.svg(SVG(680, h, s.replace(/class="bx on pop"/g, 'class="bx ac"'))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Live variable', sub: 'may be read later', v: 'backward' }, { k: 'CFG', sub: 'all paths', v: 'nodes + edges' }, { k: 'Fixpoint', sub: 'repeat until stable', v: 'IN/OUT' }, { k: 'Reaching defs', sub: 'which assignment?', v: 'forward' }, { k: 'Lattice', sub: 'monotone, finite', v: 'terminates' }], foot: 'Next up: <b>instruction selection</b>, covering IR trees with x86-64 instructions.' }),
      },
    ],
  });
})();
