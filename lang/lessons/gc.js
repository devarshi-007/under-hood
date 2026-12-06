(() => {
  // ---- shared helpers for the `lang` course (agent C), guarded so every file can carry a copy ----
  const L = (window.LNK = window.LNK || {});
  if (!L.z) {
    const css = document.createElement('style');
    css.textContent = `svg .lkz-t{fill:var(--ink);font:600 12px var(--sans)} svg .lkz-b{fill:var(--ink);font:800 14px var(--sans)} svg .lkz-h{fill:var(--ink);font:800 30px var(--mono)}
      svg .lkz-s{fill:var(--ink2);font:600 11px var(--mono)} svg .lkz-m{fill:var(--ink);font:700 12px var(--mono)} svg .lkz-w{fill:#fff;font:800 12px var(--mono)} svg .lkz-wd{fill:var(--ink);font:800 12px var(--mono)}
      svg .lkz-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lkz-card.act{stroke:var(--accent);stroke-width:2.5} svg .lkz-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
      svg .lkz-row{fill:var(--accent-soft)} svg .lkz-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .lkz-ln{stroke:var(--ink3);stroke-width:2;fill:none}
      svg .lkz-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite} svg [data-id]{cursor:pointer}
      svg .lkz-pulse{animation:lkzpulse .5s} @keyframes lkzpulse{from{transform:scale(1.25)}}
      .lkz-wrap{position:absolute;inset:0;overflow:auto;padding:58px 16px 64px;display:flex;flex-direction:column;gap:10px}
      .lkz-wrap>*{flex:none} .lkz-wrap a{color:var(--accent);font-weight:600} .lkz-wrap.t2{padding-top:104px} .lkz-wrap.b2{padding-bottom:116px}
      .lkz-ta{flex:none;width:100%;font:600 13.5px/1.6 var(--mono);background:var(--code-bg);color:var(--code-ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;resize:none;outline:none;white-space:pre;overflow:auto;tab-size:2}
      .lkz-ta:focus{border-color:var(--accent)}
      .lkz-out{font:600 13px/1.55 var(--mono);background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;white-space:pre-wrap;overflow:auto}
      .lkz-out .e{color:var(--bad)} .lkz-out .g{color:var(--accent)} .lkz-out .d{color:var(--ink2)}
      .lkz-cols{display:flex;gap:12px;min-height:0} .lkz-cols>*{flex:1;min-width:0}
      .lkz-lab{font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin:0 0 4px}
      .lkz-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)} .lkz-seg button{border:0;background:none;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer} .lkz-seg button.on{background:var(--accent);color:#fff}
      .lkz-tbl{border-collapse:collapse;width:100%;font-size:13px} .lkz-tbl td,.lkz-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top} .lkz-tbl th{background:var(--panel2);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
      .lkz-chip{display:inline-block;border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:2px 8px;font:700 12px var(--mono);margin:2px}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="lkz-a0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink3)"/></marker>
      <marker id="lkz-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--bad)"/></marker>
      <marker id="lkz-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker>
      <marker id="lkz-a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const sp = c => s => `<span class="${c}">${s}</span>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // generic node/edge graph. nodes {id,x,y,box?}, edges {id,a,b,c?}; fn* return style objects
    function graph(nodes, edges, o) {
      const by = {}; nodes.forEach(n => by[n.id] = n);
      let s = '';
      edges.forEach(e => {
        const a = by[e.a], b = by[e.b], st = o.edge ? o.edge(e) : {};
        const ra = a.box ? 22 : 22, rb = b.box ? 22 : 24;
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const x1 = a.x + dx * ra, y1 = a.y + dy * ra, x2 = b.x - dx * (rb + 4), y2 = b.y - dy * (rb + 4);
        const cv = (e.c || 0) * 34, mx = (x1 + x2) / 2 - dy * cv, my = (y1 + y2) / 2 + dx * cv;
        const p = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        s += `<g ${e.id != null && o.clickEdges ? `data-id="${e.id}"` : ''} opacity="${st.op ?? 1}"><path d="${p}" fill="none" stroke="${st.stroke || 'var(--ink3)'}" stroke-width="${st.w || 2.4}" ${st.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lkz-a${st.m || 0})"/>${o.clickEdges ? `<path d="${p}" fill="none" stroke="transparent" stroke-width="18"/>` : ''}</g>`;
      });
      nodes.forEach(n => {
        const st = o.node(n);
        s += `<g ${o.clickNodes ? `data-id="${n.id}"` : ''} opacity="${st.op ?? 1}">${n.box
          ? `<rect x="${n.x - 22}" y="${n.y - 14}" width="44" height="28" rx="7" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="2"/>`
          : `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="${st.sw || 2.5}" ${st.dash ? 'stroke-dasharray="5 3"' : ''}/>`}
          <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" class="${st.tc || 'lkz-m'}">${n.label ?? n.id}</text>
          ${st.top != null ? `<text x="${n.x + 24}" y="${n.y - 18}" class="lkz-s" style="fill:${st.topc || 'var(--on)'};font-size:12px;font-weight:800">${st.top}</text>` : ''}
          ${st.sub != null ? `<text x="${n.x}" y="${n.y + 40}" text-anchor="middle" class="lkz-s">${st.sub}</text>` : ''}</g>`;
      });
      return s;
    }
    L.z = { SVG, K: sp('k'), N: sp('n'), C: sp('c'), S: sp('s'), esc, graph, rnd: n => Math.floor(Math.random() * n),
      onId: (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); }) };
  }
  const { SVG, K, N, C, S, esc, graph, rnd, onId } = L.z;
  const css2 = document.createElement('style');
  css2.textContent = `.lkz-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)} .lkz-sl input{width:130px}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)';

  // ---------- 1. reference counting graph ----------
  const rcNodes = [
    { id: 'a', x: 50, y: 80, box: 1 }, { id: 'b', x: 50, y: 250, box: 1 },
    { id: 'A', x: 175, y: 80 }, { id: 'B', x: 310, y: 30 }, { id: 'C', x: 310, y: 140 }, { id: 'E', x: 450, y: 80 }, { id: 'F', x: 580, y: 80 },
    { id: 'D', x: 175, y: 250 }, { id: 'G', x: 310, y: 260 },
  ];
  const rcEdges0 = () => [['a', 'A'], ['A', 'B'], ['A', 'C'], ['B', 'E'], ['C', 'E'], ['E', 'F'], ['b', 'D'], ['D', 'C'], ['D', 'G']].map(([a, b], i) => ({ id: 'e' + i, a, b }));
  const isVar = id => id === 'a' || id === 'b' || id === 'p' || id === 'q';
  const cnt = (S, id) => S.edges.filter(e => e.b === id).length;
  function cutEdge(S, id) {
    const i = S.edges.findIndex(e => e.id === id); if (i < 0) return [];
    const e = S.edges.splice(i, 1)[0], freed = [];
    const check = n => { if (!isVar(n) && !S.freed.has(n) && cnt(S, n) === 0) { S.freed.add(n); freed.push(n); S.edges.filter(x => x.a === n).forEach(x => { S.edges.splice(S.edges.indexOf(x), 1); check(x.b); }); } };
    check(e.b); return freed;
  }
  const rc0 = () => ({ edges: rcEdges0(), freed: new Set(), msg: 'Click any arrow to delete that reference.' });
  function rcSVG(S) {
    const nodes = rcNodes.map(n => ({ ...n, label: isVar(n.id) ? n.id : n.id }));
    const s = graph(nodes, S.edges, {
      clickEdges: true,
      edge: e => ({ stroke: isVar(e.a) ? ACC : 'var(--ink3)', m: isVar(e.a) ? 2 : 0 }),
      node: n => isVar(n.id) ? { fill: 'var(--accent-soft)', stroke: ACC }
        : S.freed.has(n.id) ? { op: .25, dash: 1, top: 'freed', topc: BAD, stroke: BAD }
        : { top: cnt(S, n.id), stroke: cnt(S, n.id) === 1 ? 'var(--ink2)' : 'var(--on)' },
    });
    return SVG(680, 330, s + `<text class="lkz-t" x="340" y="318" text-anchor="middle">${S.msg}</text>
      <text class="lkz-s" x="20" y="30">green = variables (names)</text><text class="lkz-s" x="20" y="46">badge = reference count</text>`);
  }

  // ---------- 2. cycles + CPython's cycle collector ----------
  const cyNodes = [
    { id: 'a', x: 50, y: 85, box: 1 }, { id: 'b', x: 50, y: 270, box: 1 },
    { id: 'A', x: 190, y: 85 }, { id: 'B', x: 330, y: 35 }, { id: 'C', x: 330, y: 150 }, { id: 'H', x: 480, y: 150 },
    { id: 'D', x: 190, y: 270 }, { id: 'E', x: 330, y: 270 },
  ];
  const cyEdges0 = () => [['a', 'A'], ['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'H'], ['b', 'D'], ['D', 'E']].map(([a, b], i) => ({ id: 'e' + i, a, b, c: a === 'C' && b === 'A' ? 0.6 : 0 }));
  const cy0 = () => ({ edges: cyEdges0(), freed: new Set(), phase: 0, g: {}, unreach: new Set(), n: null, msg: 'Delete the variable a (click the green arrow out of a).' });
  const objs = S => cyNodes.filter(n => !isVar(n.id) && !S.freed.has(n.id));
  function cyNext(S) {
    const O = objs(S).map(n => n.id), inObj = e => !isVar(e.a) && !S.freed.has(e.a);
    if (S.phase === 0) { O.forEach(id => S.g[id] = cnt(S, id)); S.phase = 1; S.msg = 'Phase 1: gc_refs = reference count, for every tracked object.'; }
    else if (S.phase === 1) { S.edges.filter(inObj).forEach(e => S.g[e.b]--); S.phase = 2; S.msg = 'Phase 2: subtract references that come from other tracked objects. What is left is "referenced from outside".'; }
    else if (S.phase === 2) {
      const reach = new Set(), work = O.filter(id => S.g[id] > 0);
      while (work.length) { const x = work.pop(); if (reach.has(x)) continue; reach.add(x); S.edges.filter(e => e.a === x).forEach(e => work.push(e.b)); }
      S.unreach = new Set(O.filter(id => !reach.has(id))); S.phase = 3;
      S.msg = S.unreach.size ? `Phase 3: gc_refs > 0 means reachable (and everything it points at). ${S.unreach.size} objects are not: garbage.` : 'Phase 3: every object is reachable from outside. Nothing to collect.';
    } else if (S.phase === 3) {
      S.n = S.unreach.size; S.unreach.forEach(id => S.freed.add(id)); S.edges = S.edges.filter(e => !S.freed.has(e.a) && !S.freed.has(e.b)); S.unreach = new Set(); S.g = {}; S.phase = 0;
      S.msg = `Phase 4: freed. gc.collect() would return ${S.n}.`;
    }
  }
  function cySVG(S) {
    const s = graph(cyNodes, S.edges, {
      clickEdges: S.phase === 0,
      edge: e => ({ stroke: isVar(e.a) ? ACC : S.unreach.has(e.a) && S.phase === 3 ? BAD : 'var(--ink3)', m: isVar(e.a) ? 2 : S.unreach.has(e.a) && S.phase === 3 ? 1 : 0 }),
      node: n => {
        if (isVar(n.id)) return { fill: 'var(--accent-soft)', stroke: ACC };
        if (S.freed.has(n.id)) return { op: .25, dash: 1, top: 'freed', topc: BAD, stroke: BAD };
        if (S.phase === 0) return { top: cnt(S, n.id), stroke: cnt(S, n.id) > 0 ? 'var(--ink2)' : BAD };
        const un = S.unreach.has(n.id) && S.phase === 3;
        return { top: 'gc_refs=' + S.g[n.id], topc: un ? BAD : 'var(--on)', stroke: un ? BAD : S.phase === 3 ? ACC : 'var(--ink2)', fill: un ? 'color-mix(in srgb,var(--bad) 15%,var(--panel))' : undefined, sub: S.phase === 0 ? null : 'rc=' + cnt(S, n.id) };
      },
    });
    return SVG(680, 330, s + `<text class="lkz-t" x="340" y="316" text-anchor="middle">${S.msg}</text>`);
  }

  // ---------- 3. tri-colour marking ----------
  const tcNodes = [{ id: 'R', x: 50, y: 170, box: 1 }, { id: 'A', x: 190, y: 70 }, { id: 'G', x: 190, y: 270 }, { id: 'Y', x: 350, y: 70 }, { id: 'W', x: 350, y: 270 }, { id: 'Z', x: 510, y: 270 }, { id: 'Q', x: 510, y: 70 }];
  const tc0 = () => ({ col: { R: 'g', A: 'w', G: 'w', Y: 'w', W: 'w', Z: 'w', Q: 'w' }, edges: [['R', 'A'], ['R', 'G'], ['A', 'Y'], ['G', 'W'], ['W', 'Z'], ['Q', 'Y']].map(([a, b]) => ({ id: a + b, a, b })), barrier: false, mutated: false, swept: false, lost: [], msg: 'R (the roots) starts grey. Click a grey node to scan it, or press Step.' });
  const tcReach = S => { const seen = new Set(['R']), w = ['R']; while (w.length) { const x = w.pop(); S.edges.filter(e => e.a === x).forEach(e => { if (!seen.has(e.b)) { seen.add(e.b); w.push(e.b); } }); } return seen; };
  function tcScan(S, id) {
    if (S.col[id] !== 'g' || S.swept) return false;
    S.edges.filter(e => e.a === id).forEach(e => { if (S.col[e.b] === 'w') S.col[e.b] = 'g'; });
    S.col[id] = 'b'; S.msg = `Scanned ${id}: its white children turn grey, ${id} turns black.`; return true;
  }
  const tcBad = S => S.edges.filter(e => S.col[e.a] === 'b' && S.col[e.b] === 'w');
  function tcMutate(S) {
    S.mutated = true;
    S.edges = S.edges.filter(e => e.id !== 'GW'); S.edges.push({ id: 'AW', a: 'A', b: 'W' });
    if (S.barrier && S.col.W === 'w') { S.col.W = 'g'; S.msg = 'Mutator: A.next = W, G.next = nil. The write barrier shaded W grey, so the invariant holds.'; }
    else S.msg = 'Mutator: A.next = W, G.next = nil. ' + (tcBad(S).length ? 'A black object now points at a white one, and the only other path is gone!' : 'A has not been scanned yet, so no harm done.');
  }
  function tcSweep(S) {
    const reach = tcReach(S); S.swept = true;
    S.lost = Object.keys(S.col).filter(id => S.col[id] === 'w' && reach.has(id));
    S.msg = S.lost.length ? `Swept all white objects, including ${S.lost.join(', ')}, which the program can still reach: use-after-free.` : 'Swept: only true garbage was freed. Nothing reachable was lost.';
  }
  function tcSVG(S) {
    const bad = tcBad(S), freed = id => S.swept && S.col[id] === 'w';
    const FILL = { w: 'var(--panel)', g: '#9a968c', b: '#25262b' };
    const s = graph(tcNodes, S.edges, {
      edge: e => bad.includes(e) ? { stroke: BAD, m: 1, w: 3.5, dash: 1 } : e.id === 'AW' ? { stroke: 'var(--on)', m: 3, w: 3 } : {},
      clickNodes: true,
      node: n => {
        if (n.box) return { fill: S.col.R === 'g' ? '#9a968c' : S.col.R === 'b' ? '#25262b' : 'var(--accent-soft)', stroke: ACC, tc: S.col.R === 'w' ? 'lkz-m' : 'lkz-w' };
        if (freed(n.id)) return { op: .3, dash: 1, stroke: BAD, top: 'freed', topc: BAD };
        const c = S.col[n.id];
        return { fill: FILL[c], stroke: c === 'g' ? 'var(--on)' : 'var(--ink2)', sw: c === 'g' ? 4 : 2.5, tc: c === 'w' ? 'lkz-m' : 'lkz-w', sub: c === 'w' ? 'white' : c === 'g' ? 'grey' : 'black' };
      },
    });
    const lg = [['white', FILL.w], ['grey (found, children not scanned)', FILL.g], ['black (done)', FILL.b]];
    let leg = ''; lg.forEach(([t, c], i) => leg += `<circle cx="${24 + i * 0}" cy="${20 + i * 20}" r="7" fill="${c}" stroke="var(--ink2)"/><text class="lkz-s" x="38" y="${24 + i * 20}">${t}</text>`);
    return SVG(680, 352, s + leg + (bad.length ? `<text class="lkz-b" x="660" y="28" text-anchor="end" style="fill:var(--bad)">INVARIANT BROKEN: black → white</text>` : `<text class="lkz-s" x="660" y="28" text-anchor="end">invariant: no black object points at a white one</text>`)
      + `<text class="lkz-t" x="340" y="346" text-anchor="middle">${S.msg}</text>`);
  }

  // ---------- 4. generational simulation ----------
  const gen0 = () => ({ t: 0, id: 0, y: [], o: [], f: [], yc: 20, oc: 40, fc: 60, p: 0.9, st: { alloc: 0, minor: 0, major: 0, prom: 0, wG: 0, wF: 0, full: 0 } });
  function genAlloc(g) {
    g.t++; g.st.alloc++;
    const o = { id: g.id++, die: g.t + (Math.random() < g.p ? 1 + rnd(3) : 60 + rnd(100)), age: 0 }, alive = x => x.die > g.t;
    if (g.y.length >= g.yc) {
      g.st.minor++; const keep = [], promo = [];
      g.y.filter(alive).forEach(x => { g.st.wG++; x.age++; (x.age >= 2 ? promo : keep).push(x); });
      g.y = keep;
      if (g.o.length + promo.length > g.oc) { g.st.major++; g.st.wG += g.o.filter(alive).length; g.o = g.o.filter(alive); if (g.o.length + promo.length > g.oc) g.oc = Math.ceil((g.o.length + promo.length) * 1.4); }
      g.o.push(...promo); g.st.prom += promo.length;
      if (g.y.length >= g.yc) { g.o.push(...g.y.splice(0, g.y.length - Math.floor(g.yc / 2))); if (g.o.length > g.oc) g.oc = g.o.length + 8; }
    }
    g.y.push(o);
    if (g.f.length >= g.fc) { g.st.full++; g.f = g.f.filter(alive); g.st.wF += g.f.length; if (g.f.length >= g.fc) g.fc = Math.ceil(g.f.length * 1.4); }
    g.f.push({ ...o });
  }
  function genSVG(g) {
    const alive = x => x.die > g.t, cell = 22;
    let s = `<text class="lkz-b" x="20" y="24">Young (nursery)</text><text class="lkz-s" x="20" y="40">full → minor GC</text>`;
    const draw = (arr, cap, x0, y0, cols, old) => { let h = ''; for (let i = 0; i < cap; i++) { const x = x0 + (i % cols) * (cell + 3), y = y0 + Math.floor(i / cols) * (cell + 3), o = arr[i];
      h += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${o ? (!alive(o) ? 'var(--line)' : old ? '#9b6ad6' : o.age ? 'var(--on)' : ACC) : 'var(--panel)'}" stroke="var(--line)"/>`; } return h; };
    s += draw(g.y, g.yc, 20, 50, 10, false);
    const oy = 50, ox = 300;
    s += `<text class="lkz-b" x="${ox}" y="24">Old generation</text><text class="lkz-s" x="${ox}" y="40">promoted after 2 minor GCs</text>` + draw(g.o, g.oc, ox, oy, 15, true);
    const ly = 175; [['live, new', ACC], ['live, survived 1 GC', 'var(--on)'], ['live, old', '#9b6ad6'], ['dead, not yet collected', 'var(--line)']].forEach(([t, c], i) => s += `<rect x="${[20,130,330,470][i]}" y="${ly}" width="12" height="12" rx="3" fill="${c}" stroke="var(--line)"/><text class="lkz-s" x="${[20,130,330,470][i] + 17}" y="${ly + 11}">${t}</text>`);
    const st = g.st, mx = Math.max(st.wG, st.wF, 1), by = 215;
    s += `<text class="lkz-b" x="20" y="${by}">Work so far: live objects the collector had to touch (same allocation stream)</text>`;
    [['Generational', st.wG, ACC], ['One flat heap, same total size', st.wF, BAD]].forEach(([t, v, c], i) => { const y = by + 16 + i * 40; s += `<rect class="lkz-slot" x="20" y="${y}" width="500" height="26" rx="6"/><rect x="20" y="${y}" width="${500 * v / mx}" height="26" rx="6" fill="${c}" opacity=".6"/><text class="lkz-m" x="28" y="${y + 17}">${t}</text><text class="lkz-m" x="530" y="${y + 17}">${v}</text>`; });
    s += `<text class="lkz-s" x="20" y="${by + 108}">allocated ${st.alloc} · minor GCs ${st.minor} · major ${st.major} · flat full GCs ${st.full} · promoted ${st.prom}</text>`;
    return SVG(680, 340, s);
  }

  // ---------- 5. pauses vs throughput ----------
  function lane(kind, H) {
    const T = 6000, ARR = 20, svc = kind === 'cc' ? 11.5 : 10, len = kind === 'stw' ? H * 60 : kind === 'cc' ? 3 : 0, P = [];
    if (len) for (let p = 500; p < T; p += len + 800) P.push([p, p + len]);
    const lat = []; let free = 0;
    for (let a = 0; a < T; a += ARR) {
      let st = Math.max(a, free), fin = st + svc;
      P.forEach(([ps, pe]) => { if (st < pe && fin > ps) { if (st >= ps) { st = pe; fin = st + svc; } else fin += pe - ps; } });
      lat.push([a, fin - a]); free = fin;
    }
    return { P, lat, max: Math.max(...lat.map(l => l[1])), slow: lat.filter(l => l[1] > 100).length };
  }
  function pauseSVG(H) {
    const T = 6000, W = 600, X = 60; let s = '';
    const lanes = [['stw', 'Stop-the-world', `pause ≈ ${H * 60} ms each (illustrative: 60 ms per GB of live data)`], ['cc', 'Concurrent collector', 'tiny pauses, ~15% less throughput (illustrative)'], ['none', 'No collector', 'C / Rust: no GC pauses at all']];
    lanes.forEach(([k, name, sub], i) => {
      const L2 = lane(k, H), y = 14 + i * 104;
      s += `<text class="lkz-b" x="20" y="${y}">${name}</text><text class="lkz-s" x="20" y="${y + 15}">${sub}</text>`;
      s += `<rect class="lkz-slot" x="${X}" y="${y + 24}" width="${W}" height="44" rx="6"/>`;
      L2.lat.forEach(([a, l]) => s += `<rect x="${X + a / T * W}" y="${y + 40}" width="1.6" height="16" fill="${l < 50 ? ACC : l < 200 ? 'var(--on)' : BAD}"/>`);
      L2.P.forEach(([ps, pe]) => s += `<rect x="${X + ps / T * W}" y="${y + 26}" width="${Math.max(2.5, (pe - ps) / T * W)}" height="40" fill="${k === 'stw' ? BAD : 'var(--ink)'}" opacity=".35"/>`);
      s += `<text class="lkz-m" x="${X}" y="${y + 84}">worst request: ${Math.round(L2.max)} ms</text><text class="lkz-s" x="${X + 220}" y="${y + 84}">requests slower than 100 ms: ${L2.slow} of ${L2.lat.length}</text>`;
    });
    return SVG(680, 330, s + `<text class="lkz-s" x="${X}" y="322">6 s of time · a request every 20 ms · green fast, amber slow, red very slow</text>`);
  }

  // ---------- 6. GOGC sawtooth ----------
  function gogcSVG(G, Lv) {
    const rate = 400, top = Lv * (1 + G / 100), per = (Lv * G / 100) / rate, T = 4, ymax = 1600;
    const X = 50, Y0 = 280, W = 600, Hh = 230, px = t => X + t / T * W, py = v => Y0 - v / ymax * Hh;
    let pts = '', t = 0;
    pts += `${px(0)},${py(Lv)} `; while (t < T) { const nt = Math.min(T, t + per); pts += `${px(nt)},${py(Lv + (nt - t) * rate)} `; if (nt < T) pts += `${px(nt)},${py(Lv)} `; t = nt; }
    let s = `<line class="lkz-ln" x1="${X}" y1="${Y0}" x2="${X + W}" y2="${Y0}"/><line class="lkz-ln" x1="${X}" y1="${Y0 - Hh}" x2="${X}" y2="${Y0}"/>`;
    s += `<line x1="${X}" x2="${X + W}" y1="${py(Lv)}" y2="${py(Lv)}" stroke="var(--accent)" stroke-dasharray="5 4"/><text class="lkz-s" x="${X + W}" y="${py(Lv) + 14}" text-anchor="end" fill="">live data ${Lv} MB</text>`;
    s += `<polyline points="${pts}" fill="none" stroke="var(--on)" stroke-width="2.5"/>`;
    s += `<text class="lkz-s" x="${X}" y="${Y0 - Hh - 6}">heap size (MB) · allocation 400 MB/s (illustrative)</text><text class="lkz-s" x="${X + W}" y="${Y0 + 16}" text-anchor="end">4 s →</text>`;
    s += `<text class="lkz-m" x="${X}" y="${Y0 + 40}">peak heap ≈ ${Math.round(top)} MB</text><text class="lkz-m" x="${X + 200}" y="${Y0 + 40}">GC every ${(per * 1000).toFixed(0)} ms</text><text class="lkz-m" x="${X + 380}" y="${Y0 + 40}">GC work vs GOGC=100: ${(100 / G).toFixed(2)}x</text>`;
    return SVG(680, 330, s);
  }

  const py = (a) => a;
  Course.register({
    id: 'gc',
    state: () => ({ rc: rc0(), cy: cy0(), tc: tc0(), gen: gen0(), H: 8, G: 100, Lv: 200 }),
    steps: [
      {
        title: 'Counting references', tag: 'Play',
        body: `<p>Every object carries a <b>reference count</b>: how many names and other objects point at it. <b>CPython</b> works this way. When the count hits zero the object is freed on the spot, and everything it pointed at loses a reference too.</p>
               <p>Click arrows to delete references and watch counts fall. (The <a href="../compilers/index.html#/runtime">Runtimes, GC &amp; JITs</a> lesson covers the basic idea; here we go deeper into real runtimes.)</p>`,
        note: ['Real life', 'In CPython, <code>sys.getrefcount(x)</code> returns one more than you expect, because passing <code>x</code> to the function creates a temporary reference.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(rcSVG(st.rc));
          onId(api, id => { const fr = cutEdge(st.rc, id); st.rc.msg = fr.length ? `Count reached zero: ${fr.join(', ')} freed immediately.` : 'Reference removed. The target still has other references, so it lives.'; draw(); api.refresh(); });
          api.overlay(`<button class="sbtn" data-a="r">Reset</button>`, 'bottom').addEventListener('click', e => { if (e.target.closest('button')) { st.rc = rc0(); draw(); api.refresh(); } });
          draw();
        },
        code: () => ({ title: 'CPython 3.12, real output', lines: [C('# python3'), `${K('import')} sys`, `a = []`, `sys.getrefcount(a)   ${C('# 2: name a + the call argument')}`, `b = a`, `sys.getrefcount(a)   ${C('# 3: a, b and the argument')}`, `${K('del')} b`, `sys.getrefcount(a)   ${C('# 2 again')}`], hl: [] }),
        panel: st => { const S = st.rc; return { title: 'Reference counts', rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(n => ({ k: n, v: S.freed.has(n) ? 'freed' : cnt(S, n), hl: S.freed.has(n) })), foot: 'C has two incoming references (from A and D). Deleting just one of them does not free it.' }; },
      },
      {
        title: 'Cycles and the cycle collector', tag: 'Play',
        body: `<p>Delete the variable <code>a</code>. Objects A, B, C still point at each other, so none of their counts reach zero: a <b>leaked cycle</b>. Counting alone can never free it.</p>
               <p>CPython adds a <b>cycle collector</b>, run as <code>gc.collect()</code> or automatically. Step through its phases.</p>`,
        note: ['Fact', 'CPython only tracks <b>container</b> objects (lists, dicts, instances) in its cycle collector. An <code>int</code> or <code>str</code> cannot be part of a cycle, so it is never scanned.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(cySVG(st.cy));
          onId(api, id => { if (st.cy.phase !== 0) return; const fr = cutEdge(st.cy, id); st.cy.msg = fr.length ? `Count reached zero: ${fr.join(', ')} freed.` : 'Reference removed, but counts did not reach zero. Leaked? Try gc.collect().'; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="n">Next phase of gc.collect()</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'r') st.cy = cy0(); else cyNext(st.cy); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'CPython real behaviour', lines: [`${K('import')} gc`, `${K('class')} N: ${K('pass')}`, `a = N(); b = N(); a.o = b; b.o = a`, `${K('del')} a, b      ${C('# counts fall to 1, not 0: leaked')}`, `gc.collect()   ${C('# -> 2 on 3.12: the two objects')}`, '', C('# collector, in four phases'), C('# 1 gc_refs = refcount'), C('# 2 subtract refs from tracked objects'), C('# 3 gc_refs > 0 ⇒ reachable; mark what it reaches'), C('# 4 free what is left')], hl: st.cy.phase ? [6 + st.cy.phase] : [] }),
        panel: st => { const S = st.cy; return { title: 'Collector', rows: [{ k: 'Phase', v: S.phase }, { k: 'Objects alive', v: objs(S).length }, { k: 'Unreachable found', v: S.unreach.size || S.n || 0, hl: true }], foot: 'Variable edges are not subtracted in phase 2, so objects held by a variable keep gc_refs above zero.' }; },
      },
      {
        title: 'Tracing and the tri-colour rule', tag: 'Play',
        body: `<p>A <b>tracing collector</b> starts at the roots and marks what it can reach. The tri-colour view: <b>white</b> = not seen, <b>grey</b> = seen but children unscanned, <b>black</b> = fully scanned. White objects at the end are garbage.</p>
               <p>The rule: <b>no black object may point at a white one</b>. Scan A, then press Mutate while the barrier is off.</p>`,
        note: ['Real life', 'Go\'s collector is concurrent and tri-colour; its write barrier is a hybrid (deletion plus insertion) introduced in Go 1.8. G1 uses snapshot-at-the-beginning marking; ZGC uses load barriers.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(tcSVG(st.tc)); api.refresh(); };
          const step = () => { const g = Object.keys(st.tc.col).find(id => st.tc.col[id] === 'g'); if (g) tcScan(st.tc, g); else if (!st.tc.swept) tcSweep(st.tc); };
          onId(api, id => { if (!tcScan(st.tc, id)) return; draw(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="m">Mutate: A→W, delete G→W</button><button class="sbtn" data-a="b"></button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          const lab = () => o.querySelector('[data-a=b]').textContent = 'Write barrier: ' + (st.tc.barrier ? 'ON' : 'off');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, S = st.tc;
            if (a === 's') step(); else if (a === 'm') { if (!S.mutated && !S.swept) tcMutate(S); } else if (a === 'b') { if (!S.mutated) S.barrier = !S.barrier; else api.toast('Reset first to change the barrier'); } else st.tc = Object.assign(tc0(), { barrier: S.barrier });
            lab(); draw(); });
          lab(); draw();
        },
        code: st => ({ title: 'Insertion write barrier (pseudocode)', lines: [`${K('func')} writePointer(slot, ptr) {`, `  ${K('if')} gcRunning && isWhite(ptr) {`, `    shade(ptr)   ${C('// white → grey')}`, '  }', '  *slot = ptr', '}'], hl: st.tc.barrier ? [1, 2] : [4] }),
        panel: st => { const c = Object.values(st.tc.col); return { title: 'Colours', rows: [{ k: 'White', v: c.filter(x => x === 'w').length }, { k: 'Grey', v: c.filter(x => x === 'g').length }, { k: 'Black', v: c.filter(x => x === 'b').length }, { k: 'Write barrier', v: st.tc.barrier ? 'on' : 'off', hl: true }, { k: 'Black→white edges', v: tcBad(st.tc).length }], foot: 'Try: scan R, scan A, Mutate, then finish scanning and sweep. Then reset, switch the barrier on, and repeat.' }; },
      },
      {
        title: 'The generational bet', tag: 'Play',
        body: `<p>The <b>generational hypothesis</b>: most objects die young. So allocate into a small <b>nursery</b>, collect only that often, and <b>promote</b> the survivors to an old generation that is collected rarely.</p>
               <p>Run the allocator and drag the slider. The bars compare the same stream collected generationally and in one flat heap of the same total size.</p>`,
        note: ['Used by', 'The JVM (young and old generations in G1 and Parallel), V8 (young and old space), .NET, and CPython up to 3.13 (three generations, used by its cycle collector).'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(genSVG(st.gen)); api.refresh(); }; let tm = null;
          const o = api.overlay(`<button class="sbtn pri" data-a="1">Allocate 1</button><button class="sbtn" data-a="10">Allocate 10</button><button class="sbtn" data-a="run">Run</button><button class="sbtn" data-a="r">Reset</button><label class="lkz-sl">die young <input type="range" min="50" max="98" value="${Math.round(st.gen.p * 100)}"><span>${Math.round(st.gen.p * 100)}%</span></label>`, 'bottom');
          const stop = () => { clearInterval(tm); tm = null; o.querySelector('[data-a=run]').textContent = 'Run'; };
          api.onLeave(() => clearInterval(tm));
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === '1') genAlloc(st.gen); else if (a === '10') for (let i = 0; i < 10; i++) genAlloc(st.gen);
            else if (a === 'r') { st.gen = Object.assign(gen0(), { p: st.gen.p }); stop(); }
            else if (a === 'run') { if (tm) stop(); else { b.textContent = 'Pause'; tm = setInterval(() => { genAlloc(st.gen); draw(); }, 70); } }
            draw(); });
          o.querySelector('input').addEventListener('input', e => { st.gen.p = e.target.value / 100; o.querySelector('span').textContent = e.target.value + '%'; });
          draw();
        },
        code: () => ({ title: 'Minor GC, in outline', lines: [`${K('def')} minor_gc():`, '  for obj in young:', '    if obj.reachable:', '      obj.age += 1', '      if obj.age >= 2: promote(obj)   # to old', '      else: keep_in_young(obj)', '  young.clear()   # dead objects cost nothing', '', C('# old→young pointers are tracked by a write'), C('# barrier ("remembered set"/card marking)')], hl: [1, 2, 3, 4] }),
        panel: st => { const s = st.gen.st; return { title: 'Collector stats', rows: [{ k: 'Allocated', v: s.alloc }, { k: 'Minor GCs', v: s.minor }, { k: 'Promoted', v: s.prom }, { k: 'Generational work', v: s.wG, hl: true }, { k: 'Flat-heap work', v: s.wF }], foot: 'Push the slider down: more objects survive, promotion grows, and the advantage shrinks. Simplified model; real nurseries copy between regions.' }; },
      },
      {
        title: 'Pauses, throughput, no collector', tag: 'Play',
        body: `<p>A <b>stop-the-world</b> pause halts your program while the collector runs, often for time proportional to live data. <b>Concurrent</b> collectors shrink pauses by working alongside the program, at some throughput cost.</p>
               <p>Grow the live heap. C and Rust have no pauses, but you (or the compiler) must decide when memory dies.</p>`,
        note: ['Illustrative', 'All timings here are made-up round numbers to show the shape. Real pause times depend on collector, heap, hardware and workload; measure your own.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(pauseSVG(st.H)); api.refresh(); };
          const o = api.overlay(`<label class="lkz-sl">live heap <input type="range" min="1" max="30" value="${st.H}"><span>${st.H} GB</span></label>`, 'bottom');
          o.querySelector('input').addEventListener('input', e => { st.H = +e.target.value; o.querySelector('span').textContent = st.H + ' GB'; draw(); });
          draw();
        },
        code: () => ({ title: 'Three ways to free memory', lines: [C('// C: you decide'), 'free(p);', '', C('// Rust: the compiler decides (next lesson)'), '}   // owner goes out of scope: Drop runs', '', C('// Java / Go / Python: the runtime decides'), C('// (a collector finds what is unreachable)')], hl: [] }),
        panel: st => { const a = lane('stw', st.H), b = lane('cc', st.H); return { title: 'Worst request', rows: [{ k: 'Stop-the-world', v: Math.round(a.max) + ' ms', hl: true }, { k: 'Concurrent', v: Math.round(b.max) + ' ms' }, { k: 'No collector', v: '10 ms' }], foot: 'The ownership model is the subject of the <a href="#/ownership">next lesson</a>.' }; },
      },
      {
        title: 'Real tuning knobs', tag: 'Deep dive',
        body: `<p>Go's <code>GOGC</code> sets how much the heap may grow past live data before the next collection: 100 means roughly double. Raise it and you collect less often but use more memory.</p>
               <p>Slide <b>GOGC</b> and the live data size to see the memory versus CPU trade.</p>`,
        note: ['Careful', 'The code panel lists only flags documented by each runtime. Check the docs for your exact version; defaults change between releases.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(gogcSVG(st.G, st.Lv)); api.refresh(); };
          const o = api.overlay(`<label class="lkz-sl">GOGC <input id="g" type="range" min="25" max="400" step="25" value="${st.G}"><span id="gv">${st.G}</span></label><label class="lkz-sl">live data <input id="l" type="range" min="100" max="400" step="50" value="${st.Lv}"><span id="lv">${st.Lv} MB</span></label>`, 'bottom');
          o.querySelector('#g').addEventListener('input', e => { st.G = +e.target.value; o.querySelector('#gv').textContent = st.G; draw(); });
          o.querySelector('#l').addEventListener('input', e => { st.Lv = +e.target.value; o.querySelector('#lv').textContent = st.Lv + ' MB'; draw(); });
          draw();
        },
        code: () => ({ title: 'Real knobs (check your version)', lines: [C('# Go'), 'GOGC=100 ./app          ' + C('# default'), 'GOMEMLIMIT=2GiB ./app   ' + C('# soft limit, Go 1.19+'), C('# JVM'), 'java -Xmx2g -XX:+UseG1GC App', 'java -XX:MaxGCPauseMillis=200 App', 'java -XX:+UseZGC App', C('# Python'), `${K('import')} gc`, 'gc.freeze()   ' + C('# move all objects to a permanent generation'), 'gc.set_threshold(700, 10, 10)', 'gc.disable()'], hl: [1] }),
        panel: st => ({ title: 'Model: Go-style GOGC', rows: [{ k: 'Next GC at', sub: 'live × (1 + GOGC/100)', v: Math.round(st.Lv * (1 + st.G / 100)) + ' MB', hl: true }, { k: 'Extra memory', v: Math.round(st.Lv * st.G / 100) + ' MB' }, { k: 'Relative GC work', v: (100 / st.G).toFixed(2) + 'x' }], foot: 'G1 is the default JVM collector since JDK 9; <code>-Xmx</code> caps the heap. <code>gc.freeze()</code> is used before forking so child processes do not touch (and copy) shared pages.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Test what stuck about reference counting, tracing and generations.</p>`,
        scene(api) { api.svg(rcSVG(Object.assign(rc0(), { msg: 'Three questions on the right.' }))); },
        quiz: [
          { q: 'Why does reference counting alone leak a cycle A→B→A after all outside names are deleted?', o: ['Each object still has a count of 1 from the other', 'Counts cannot go below 1', 'Python never frees containers', 'The names were not really deleted'], a: 0, why: 'Their counts never reach zero, so only a cycle detector (CPython\'s gc module) can free them.' },
          { q: 'What does a write barrier protect during concurrent marking?', o: ['It stops all threads', 'It keeps a black object from pointing at an unseen white one', 'It copies the heap', 'It compacts memory'], a: 1, why: 'Shading the new target grey preserves the tri-colour invariant while the program keeps mutating.' },
          { q: 'Why do generational collectors usually win?', o: ['Old objects are faster', 'Most objects die young, so cheap minor GCs free most garbage', 'They never pause', 'They avoid write barriers'], a: 1, why: 'Scanning only a small nursery frees lots of memory for little work.' },
        ],
      },
    ],
  });
})();
