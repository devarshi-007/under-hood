// Databases course · Vector Databases
(() => {
  // ---- shared helpers for the newer Databases lessons (guarded copy in each file) ----
  window.DBB = window.DBB || (() => {
    if (!document.getElementById('dbb-css')) {
      const css = document.createElement('style'); css.id = 'dbb-css';
      css.textContent = `svg .bb-t{fill:var(--ink);font:600 12px var(--sans)} svg .bb-b{fill:var(--ink);font:800 13.5px var(--sans)} svg .bb-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .bb-s{fill:var(--ink2);font:600 11px var(--mono)} svg .bb-m{fill:var(--ink);font:700 11.5px var(--mono)} svg .bb-w{fill:#fff;font:700 11.5px var(--mono)} svg .bb-wb{fill:#fff;font:800 13px var(--sans)}
      svg .bb-a{fill:var(--accent);font:800 12px var(--sans)} svg .bb-o{fill:var(--on);font:800 12px var(--sans)} svg .bb-x{fill:var(--bad);font:800 12px var(--sans)} svg .bb-g{fill:#3fa34d;font:800 12px var(--sans)}
      svg .bb-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .bb-r.alt{fill:var(--panel2)} svg .bb-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .bb-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .bb-r.full{fill:var(--accent);stroke:var(--accent)} svg .bb-r.hot{fill:var(--on);stroke:var(--on)}
      svg .bb-r.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2} svg .bb-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .bb-r.ok{fill:color-mix(in srgb,#3fa34d 16%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .bb-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .bb-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .bb-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4} svg .bb-r.mute{fill:color-mix(in srgb,var(--ink3) 35%,var(--panel));stroke:none}
      svg .bb-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .bb-l.acc{stroke:var(--accent);stroke-width:2.5} svg .bb-l.on{stroke:var(--on);stroke-width:3} svg .bb-l.bad{stroke:var(--bad);stroke-width:2.5} svg .bb-l.thin{stroke-width:1;stroke:var(--line)} svg .bb-l.dash{stroke-dasharray:5 4}
      svg .bb-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:bb-flow .5s linear infinite} @keyframes bb-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover>.bb-r{stroke:var(--accent);stroke-width:2.5}
      svg .bb-pop{animation:bb-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes bb-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .bb-blink{animation:bb-blink 1.1s infinite} @keyframes bb-blink{50%{opacity:.35}}
      .bb-in{font:600 14px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;width:min(420px,100%);outline:none}
      .bb-in:focus{border-color:var(--accent)} .sbtn.bb-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.bb-sel{background:var(--accent);border-color:var(--accent);color:#fff}
      .slider.bb-sl input{width:130px} .slider.bb-sl b{min-width:44px;display:inline-block;text-align:right}`;
      document.head.appendChild(css);
    }
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="bb-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="bb-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="bb-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="bb-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="bb-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'bb-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="bb-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|EXISTS|ORDER BY|GROUP BY|HAVING|JOIN|LEFT JOIN|ON|AS|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|TABLE|ADD|COLUMN|INDEX|CONCURRENTLY|STATISTICS|EXTENSION|PRIMARY KEY|REFERENCES|BEGIN|COMMIT|ROLLBACK|LIMIT|DESC|ASC|COUNT|EXPLAIN|ANALYZE|VACUUM|USING|WITH|BETWEEN|LIKE|NULL|DEFAULT|INTEGER|TEXT|BIGINT|SHOW)\b/g, '<span class="k">$1</span>');
    D.wrap = (s, n) => { const out = []; let ln = ''; String(s).split(' ').forEach(w => { if (ln && (ln + w).length > n) { out.push(ln.trim()); ln = ''; } ln += w + ' '; }); if (ln.trim()) out.push(ln.trim()); return out; };
    D.para = (x, y, s, n, c = 'bb-t', lh = 16, a = 'start') => D.wrap(s, n).map((l, i) => D.T(x, y + i * lh, D.esc(l), c, a)).join('');
    D.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    D.num = n => Math.round(n).toLocaleString('en');
    D.big = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : D.num(n);
    D.btns = (list, cur, attr) => list.map(([v, label]) => `<button class="sbtn bb-chip ${String(v) === String(cur) ? 'bb-sel' : ''}" data-${attr}="${v}">${label}</button>`).join('');
    D.selBtn = (o, attr, v) => o.querySelectorAll(`[data-${attr}]`).forEach(b => b.classList.toggle('bb-sel', b.dataset[attr] === String(v)));
    return D;
  })();
  const D = window.DBB, { SVG, R, T, L, K, C, N } = D;
  if (!document.getElementById('vx-css')) {
    const css = document.createElement('style'); css.id = 'vx-css';
    css.textContent = `svg .vx-p{fill:var(--ink3)} svg .vx-hit{fill:var(--on)} svg .vx-res{fill:none;stroke:#3fa34d;stroke-width:2.2} svg .vx-ann{fill:none;stroke:var(--on);stroke-width:2.2}
      svg .vx-q{fill:var(--bad);stroke:var(--panel);stroke-width:2} svg .vx-edge{stroke:var(--ink3);stroke-width:.8;opacity:.5} svg .vx-edge.up{stroke:var(--accent);stroke-width:1.6;opacity:.8}
      svg .vx-path{stroke:var(--bad);stroke-width:3;fill:none;stroke-linecap:round} svg .vx-plane{fill:var(--panel2);stroke:var(--line)} svg.scene .vx-drag{cursor:grab}`;
    document.head.appendChild(css);
  }
  const d2 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const t = a[i] - b[i]; s += t * t; } return s; };
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function blobs(n, seed, k = 9, noise = 0.15) {
    const r = D.rng(seed), cs = Array.from({ length: k }, () => [0.1 + r() * 0.8, 0.1 + r() * 0.8, 0.03 + r() * 0.05]), out = [];
    for (let i = 0; i < n; i++) { if (r() < noise) out.push([r(), r()]); else { const c = cs[Math.floor(r() * k)]; out.push([Math.min(1, Math.max(0, c[0] + gauss(r) * c[2])), Math.min(1, Math.max(0, c[1] + gauss(r) * c[2]))]); } }
    return out;
  }
  const knn = (P, q, k) => P.map((p, i) => [d2(p, q), i]).sort((a, b) => a[0] - b[0]).slice(0, k).map(x => x[1]);
  function kmeans(P, k, seed, iters = 12) {
    const r = D.rng(seed), cen = [P[Math.floor(r() * P.length)].slice()];
    const ds = P.map(p => d2(p, cen[0]));
    while (cen.length < k) { const tot = ds.reduce((a, b) => a + b, 0); let x = r() * tot, i = 0; while (x > ds[i] && i < P.length - 1) { x -= ds[i]; i++; } const c = P[i].slice(); cen.push(c); P.forEach((p, j) => { const dd = d2(p, c); if (dd < ds[j]) ds[j] = dd; }); }
    let asg = new Array(P.length).fill(0);
    for (let it = 0; it < iters; it++) {
      asg = P.map(p => { let b = 0, bd = Infinity; cen.forEach((c, j) => { const dd = d2(p, c); if (dd < bd) { bd = dd; b = j; } }); return b; });
      const sum = cen.map(c => new Array(c.length).fill(0)), cnt = new Array(k).fill(0);
      P.forEach((p, i) => { cnt[asg[i]]++; p.forEach((v, j) => { sum[asg[i]][j] += v; }); });
      cen.forEach((c, j) => { if (cnt[j]) c.forEach((_, t) => { c[t] = sum[j][t] / cnt[j]; }); });
    }
    return { cen, asg };
  }
  const hue = (i, n) => `hsl(${Math.round(i * 360 / n * 7 % 360)} 60% 52%)`;
  const PX = 16, PY = 16, PS = 400, sx = v => PX + v * PS, sy = v => PY + v * PS;
  const toData = (api, e) => { const svg = api.stage.querySelector('svg'); if (!svg) return null; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return [(p.x - PX) / PS, (p.y - PY) / PS, p.x, p.y]; };

  // ───────── Step 1: a toy 2-D embedding map (positions are hand-placed, illustrative) ─────────
  const WORDS = [['cat', .16, .22], ['kitten', .12, .16], ['dog', .25, .24], ['puppy', .24, .15], ['wolf', .33, .31], ['lion', .2, .33],
    ['pizza', .72, .18], ['pasta', .8, .23], ['bread', .66, .27], ['sushi', .83, .12], ['apple', .73, .33],
    ['car', .7, .72], ['bus', .79, .76], ['truck', .77, .66], ['bike', .62, .8], ['train', .86, .84],
    ['happy', .2, .7], ['joyful', .15, .76], ['glad', .25, .78], ['sad', .32, .62], ['angry', .38, .7],
    ['king', .47, .47], ['queen', .53, .5], ['prince', .48, .55]];

  // ───────── Step 3: IVF ─────────
  const IVFP = blobs(1200, 5, 6, 0.55);
  const ivfCache = {};
  const ivfIndex = nl => ivfCache[nl] || (ivfCache[nl] = kmeans(IVFP, nl, 11 + nl));
  function ivfSearch(ix, q, nprobe, k) {
    const order = ix.cen.map((c, j) => [d2(c, q), j]).sort((a, b) => a[0] - b[0]).slice(0, nprobe).map(x => x[1]), probe = new Set(order);
    const cand = []; IVFP.forEach((p, i) => { if (probe.has(ix.asg[i])) cand.push([d2(p, q), i]); });
    cand.sort((a, b) => a[0] - b[0]);
    return { probe, res: cand.slice(0, k).map(x => x[1]), cost: ix.cen.length + cand.length };
  }
  const QS = (() => { const r = D.rng(99); return Array.from({ length: 40 }, () => [r(), r()]); })();
  const curveCache = {};
  function recallCurve(nl) {
    if (curveCache[nl]) return curveCache[nl];
    const ix = ivfIndex(nl), truth = QS.map(q => new Set(knn(IVFP, q, 10))), out = [];
    for (let np = 1; np <= nl; np++) { let rc = 0, cost = 0; QS.forEach((q, i) => { const s = ivfSearch(ix, q, np, 10); rc += s.res.filter(x => truth[i].has(x)).length / 10; cost += s.cost; }); out.push({ np, recall: rc / QS.length, cost: cost / QS.length }); }
    return (curveCache[nl] = out);
  }

  // ───────── Step 4: a real HNSW on 300 points ─────────
  const HP = blobs(300, 21, 7, 0.25);
  const HNSW = (() => {
    const M = 5, M0 = 10, efC = 24, mL = 1 / Math.log(M), r = D.rng(77);
    const nodes = HP.map(() => ({ lvl: 0, nb: [] }));
    let entry = -1, maxL = -1;
    const searchLayer = (q, eps, ef, lc, rec) => {
      const vis = new Set(eps), cand = eps.map(e => [d2(HP[e], q), e]), W = cand.slice(); let cnt = eps.length;
      while (cand.length) {
        cand.sort((a, b) => a[0] - b[0]); const [cd, c] = cand.shift(); W.sort((a, b) => a[0] - b[0]);
        if (cd > W[W.length - 1][0] && W.length >= ef) break;
        const ev = [];
        (nodes[c].nb[lc] || []).forEach(e => { if (vis.has(e)) return; vis.add(e); cnt++; ev.push(e); const de = d2(HP[e], q); W.sort((a, b) => a[0] - b[0]); if (W.length < ef || de < W[W.length - 1][0]) { cand.push([de, e]); W.push([de, e]); W.sort((a, b) => a[0] - b[0]); if (W.length > ef) W.pop(); } });
        if (rec) rec.push({ layer: lc, cur: c, ev, W: W.map(x => x[1]) });
      }
      return { W: W.sort((a, b) => a[0] - b[0]).map(x => x[1]), cnt };
    };
    HP.forEach((p, i) => {
      const l = Math.floor(-Math.log(Math.max(1e-9, r())) * mL); nodes[i].lvl = l; for (let lc = 0; lc <= l; lc++) nodes[i].nb[lc] = [];
      if (entry < 0) { entry = i; maxL = l; return; }
      let ep = entry;
      for (let lc = maxL; lc > l; lc--) ep = searchLayer(p, [ep], 1, lc).W[0];
      for (let lc = Math.min(maxL, l); lc >= 0; lc--) {
        const W = searchLayer(p, [ep], efC, lc).W, nb = W.slice(0, M);
        nodes[i].nb[lc] = nb.slice();
        nb.forEach(e => { const lst = nodes[e].nb[lc]; lst.push(i); const mx = lc ? M : M0; if (lst.length > mx) { lst.sort((a, b) => d2(HP[a], HP[e]) - d2(HP[b], HP[e])); lst.length = mx; } });
        ep = W[0];
      }
      if (l > maxL) { maxL = l; entry = i; }
    });
    const search = (q, ef, k) => {
      const rec = []; let ep = entry, cnt = 1;
      for (let lc = maxL; lc > 0; lc--) { const r1 = searchLayer(q, [ep], 1, lc, rec); cnt += r1.cnt; ep = r1.W[0]; }
      const r0 = searchLayer(q, [ep], Math.max(ef, k), 0, rec); cnt += r0.cnt;
      return { rec, res: r0.W.slice(0, k), cnt };
    };
    return { nodes, entry, maxL, search, M, M0, efC };
  })();

  // ───────── Step 5: metrics ─────────
  const CANDS = [['A', [0.9, 0.2]], ['B', [1.6, 1.0]], ['C', [0.35, 0.45]]];
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const metrics = (q, v) => { const dot = q[0] * v[0] + q[1] * v[1], cos = dot / ((Math.hypot(...q) || 1) * (Math.hypot(...v) || 1)), l2 = Math.hypot(q[0] - v[0], q[1] - v[1]); return { dot, cos, l2 }; };

  // ───────── Step 6: filtered search ─────────
  const FP = blobs(1000, 8);
  const FR = (() => { const r = D.rng(31); return FP.map(() => r()); })();
  function filtered(q, sel, k = 10, ef = 40) {
    const match = i => FR[i] < sel, order = FP.map((p, i) => [d2(p, q), i]).sort((a, b) => a[0] - b[0]);
    const truth = order.filter(x => match(x[1])).slice(0, k).map(x => x[1]), nMatch = FR.filter(x => x < sel).length;
    const post = order.slice(0, ef).filter(x => match(x[1])).slice(0, k).map(x => x[1]);
    let rounds = 1, it = []; while (true) { it = order.slice(0, ef * rounds).filter(x => match(x[1])).slice(0, k).map(x => x[1]); if (it.length >= k || ef * rounds >= FP.length || rounds >= 25) break; rounds++; }
    return { truth, nMatch, post, it, rounds, ef };
  }

  // ───────── Step 7: product quantization on 8-D vectors ─────────
  const PQD = 8, PQN = 600;
  const PQP = (() => { const r = D.rng(4), cs = Array.from({ length: 12 }, () => Array.from({ length: PQD }, () => r() * 2 - 1)); return Array.from({ length: PQN }, () => { const c = cs[Math.floor(r() * 12)]; return c.map(v => v + gauss(r) * 0.28); }); })();
  const PQQ = (() => { const r = D.rng(17); return Array.from({ length: 30 }, () => PQP[Math.floor(r() * PQN)].map(v => v + gauss(r) * 0.2)); })();
  const PQT = PQQ.map(q => new Set(knn(PQP, q, 10)));
  const pqCache = {};
  function pqBuild(m, ks) {
    const key = m + ':' + ks; if (pqCache[key]) return pqCache[key];
    const sd = PQD / m, books = [], codes = PQP.map(() => new Array(m));
    for (let s = 0; s < m; s++) { const sub = PQP.map(v => v.slice(s * sd, (s + 1) * sd)), km = kmeans(sub, Math.min(ks, PQN), 100 + s * 7 + ks, 8); books.push(km.cen); km.asg.forEach((a, i) => { codes[i][s] = a; }); }
    const recon = i => codes[i].flatMap((c, s) => books[s][c]);
    let err = 0; PQP.forEach((v, i) => { err += d2(v, recon(i)); });
    return (pqCache[key] = { m, ks, sd, books, codes, recon, mse: err / PQN });
  }
  function pqRecall(pq, rerank) {
    let rc = 0;
    PQQ.forEach((q, qi) => {
      const tab = pq.books.map((b, s) => b.map(c => d2(q.slice(s * pq.sd, (s + 1) * pq.sd), c)));
      const sc = PQP.map((_, i) => [pq.codes[i].reduce((a, c, s) => a + tab[s][c], 0), i]).sort((a, b) => a[0] - b[0]);
      let top = sc.slice(0, rerank ? 50 : 10).map(x => x[1]);
      if (rerank) top = top.map(i => [d2(PQP[i], q), i]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]);
      rc += top.filter(i => PQT[qi].has(i)).length / 10;
    });
    return rc / PQQ.length;
  }

  // ───────── Step 8: pick an index ─────────
  const PICKV = [
    ['Under ~100k vectors, results must be exact', 'Flat (brute force)', 'Just compute every distance. With SIMD this is milliseconds at this size, and recall is 100% by definition.'],
    ['Millions of vectors, memory is tight, data rarely changes', 'IVF (+ PQ)', 'Cluster once, probe a few lists per query. Needs a training step on representative data; add PQ codes to shrink memory 10–60×.'],
    ['Millions of vectors, best speed at high recall, frequent inserts', 'HNSW', 'The usual default (pgvector, Qdrant, Weaviate, Lucene). Costs more memory and a slower build.'],
    ['Billions of vectors', 'IVF-PQ / DiskANN-style', 'Compressed codes in RAM, full vectors on SSD for re-ranking. This is what FAISS and disk-based indexes are built for.'],
    ['Only vectors from one tenant / category', 'Filter-aware search', 'Very selective filter: pre-filter and scan exactly. Mild filter: HNSW with iterative scanning, or one index per tenant.'],
  ];

  Course.register({
    id: 'vector',
    state: () => ({ word: 0, n: 800, dim: 768, q: [0.42, 0.55], scan: -1, nl: 16, np: 1, hq: [0.62, 0.38], ef: 12, hev: 999, mq: [0.8, 0.6], unit: false, sel: 0.05, fq: [0.5, 0.5], fmode: 'post', m: 4, ks: 16, rerank: false, pick: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Meaning as points', tag: 'Concept',
        body: `<p>An <b>embedding model</b> turns text (or images) into a list of numbers, a <b>vector</b>, so that similar meanings land close together (see <a href="../ai/index.html#/tokens">Tokens & embeddings</a>). Searching by meaning becomes finding the <b>nearest points</b>.</p>
               <p>Click a word to see its nearest neighbours.</p>`,
        note: ['Real sizes', 'Real embeddings have hundreds to thousands of dimensions (384, 768, 1536…). This map is a hand-drawn 2-D cartoon of the idea; the positions are illustrative.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const w = WORDS[st.word], near = WORDS.map((x, i) => [Math.hypot(x[1] - w[1], x[2] - w[2]), i]).filter(x => x[1] !== st.word).sort((a, b) => a[0] - b[0]).slice(0, 3);
            let s = `<rect class="vx-plane" x="${PX}" y="${PY}" width="${PS}" height="${PS}" rx="12"/>`;
            near.forEach(([dd, i]) => { s += L(sx(w[1]), sy(w[2]), sx(WORDS[i][1]), sy(WORDS[i][2]), 'on') + T((sx(w[1]) + sx(WORDS[i][1])) / 2, (sy(w[2]) + sy(WORDS[i][2])) / 2 - 4, dd.toFixed(2), 'bb-s', 'middle', 'style="font-size:9.5px"'); });
            WORDS.forEach(([t, x, y], i) => { const sel = i === st.word, nn = near.some(z => z[1] === i); s += `<g data-id="w${i}"><circle cx="${sx(x)}" cy="${sy(y)}" r="${sel ? 8 : 5}" style="fill:${sel ? 'var(--bad)' : nn ? 'var(--on)' : 'var(--accent)'}"/>` + T(sx(x), sy(y) - 10, t, sel || nn ? 'bb-b' : 'bb-t', 'middle', 'style="font-size:11.5px"') + `<circle cx="${sx(x)}" cy="${sy(y)}" r="16" style="fill:transparent"/></g>`; });
            s += R(432, 16, 192, 400, 'alt', 12) + T(446, 42, `nearest to "${w[0]}"`, 'bb-b', 'start');
            near.forEach(([dd, i], j) => { s += R(446, 56 + j * 46, 164, 38, 'on', 8) + T(458, 80 + j * 46, `${j + 1}. ${WORDS[i][0]}`, 'bb-b', 'start') + T(598, 80 + j * 46, 'd = ' + dd.toFixed(2), 'bb-s', 'end'); });
            s += D.para(446, 220, 'Neighbours share meaning, not spelling: "kitten" is near "cat", "glad" near "happy". No keyword index could do that.', 26, 'bb-s', 15);
            api.svg(SVG(640, 432, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.word = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Making embeddings (Python)', lines: [K('from') + ' sentence_transformers ' + K('import') + ' SentenceTransformer', 'model = SentenceTransformer(' + "'all-MiniLM-L6-v2'" + ')   ' + C('# 384 dims'), '', 'vecs = model.encode([' + `"${WORDS[st.word][0]}"` + ', "kitten", "car"])', 'vecs.shape          ' + C('# (3, 384)'), '', C('# similarity = cosine of the angle between vectors'), K('from') + ' numpy ' + K('import') + ' dot', K('from') + ' numpy.linalg ' + K('import') + ' norm', 'cos = dot(a, b) / (norm(a) * norm(b))'], hl: [3] }),
        panel: st => ({ title: 'This map', rows: [{ k: 'Words', v: WORDS.length }, { k: 'Dimensions', v: '2 (toy)' }, { k: 'Selected', v: WORDS[st.word][0], hl: true }], foot: 'A vector database stores these vectors next to your rows and answers “the k nearest to this one” quickly.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Exact search checks everything', tag: 'Play',
        body: `<p>The simple way to find the <b>k nearest neighbours</b> (k-NN): compute the distance from the query to <b>every</b> vector and keep the k smallest. Always correct, but the cost grows with <b>N × dimensions</b>.</p>
               <p>Click to place the query, then run the scan. Raise N.</p>`,
        note: ['Still useful', 'Brute force is the right answer for small sets and for measuring recall: every approximate index is judged against it. pgvector without an index does exactly this.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const P = () => blobs(st.n, 3);
          const draw = () => {
            const pts = P(), res = new Set(knn(pts, st.q, 5)), upto = st.scan < 0 ? pts.length : Math.floor(st.scan * pts.length);
            let s = `<rect class="vx-plane" x="${PX}" y="${PY}" width="${PS}" height="${PS}" rx="12" data-id="plane"/>`;
            pts.forEach((p, i) => { s += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="2.2" class="${i < upto && st.scan >= 0 ? 'vx-hit' : 'vx-p'}" style="pointer-events:none"/>`; });
            if (st.scan < 0 || st.scan >= 1) pts.forEach((p, i) => { if (res.has(i)) s += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="6" class="vx-res" style="pointer-events:none"/>`; });
            s += `<circle cx="${sx(st.q[0])}" cy="${sy(st.q[1])}" r="7" class="vx-q" style="pointer-events:none"/>`;
            const ops = st.n * st.dim;
            s += R(432, 16, 192, 400, 'alt', 12) + T(446, 42, 'cost of one query', 'bb-b', 'start');
            s += T(446, 74, D.num(Math.min(upto, st.n)), 'bb-h', 'start', 'style="font-size:24px"') + T(446, 92, `of ${D.num(st.n)} distances`, 'bb-s', 'start');
            s += T(446, 126, D.big(ops), 'bb-h', 'start', 'style="font-size:24px"') + T(446, 144, `multiply-adds at ${st.dim} dims`, 'bb-s', 'start');
            const big = 10e6 * st.dim, ms = big / 20e9 * 1000;
            s += L(446, 162, 610, 162, 'thin') + T(446, 184, 'at 10M vectors:', 'bb-t', 'start') + T(446, 204, `${D.big(big)} ops ≈ ${ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms.toFixed(0) + ' ms'}`, 'bb-b', 'start') + T(446, 222, 'per query (illustrative,', 'bb-s', 'start') + T(446, 236, '~20 GFLOP/s, one core)', 'bb-s', 'start');
            s += D.para(446, 270, 'Green rings: the true 5 nearest. Every approximate index tries to find these while computing far fewer distances.', 26, 'bb-s', 15);
            api.svg(SVG(640, 432, s));
          };
          const run = () => { clearInterval(tmr); st.scan = 0; tmr = setInterval(() => { st.scan = Math.min(1, st.scan + 0.04); draw(); if (st.scan >= 1) { clearInterval(tmr); api.refresh(); api.toast(`${D.num(st.n)} distances computed`); } }, 40); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Scan all</button><label class="slider bb-sl">N <input type="range" min="100" max="4000" step="100" value="${st.n}" id="vx-n"><b id="vx-nv">${st.n}</b></label>` + D.btns([[2, '2-D'], [768, '768-D'], [1536, '1536-D']], st.dim, 'dm'), 'bottom');
          o.querySelector('#vx-n').addEventListener('input', e => { st.n = +e.target.value; o.querySelector('#vx-nv').textContent = st.n; st.scan = -1; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) run(); if (b.dataset.dm) { st.dim = +b.dataset.dm; D.selBtn(o, 'dm', st.dim); draw(); api.refresh(); } });
          api.stage.addEventListener('click', e => { const p = toData(api, e); if (!p || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1) return; st.q = [p[0], p[1]]; st.scan = -1; clearInterval(tmr); draw(); api.refresh(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'Brute force (NumPy)', lines: [K('import') + ' numpy ' + K('as') + ' np', `X = np.random.rand(${st.n}, ${st.dim}).astype(np.float32)`, `q = np.random.rand(${st.dim}).astype(np.float32)`, '', 'd = ((X - q) ** 2).sum(axis=1)     ' + C(`# ${D.num(st.n)} distances`), 'top5 = np.argpartition(d, 5)[:5]  ' + C('# k smallest, O(N)'), '', C('-- pgvector, no index: a sequential scan'), D.sql("SELECT id FROM items ORDER BY embedding <-> '[...]' LIMIT 5;")], hl: [4] }),
        panel: st => ({ title: 'Exact k-NN', rows: [{ k: 'Vectors (N)', v: D.num(st.n) }, { k: 'Dimensions', v: st.dim }, { k: 'Distance computations', v: D.num(st.n), hl: true }, { k: 'Recall', v: '100%' }], foot: 'Work per query = O(N·d). Indexes trade a little recall for computing only a small fraction of these distances.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'IVF: clusters and probes', tag: 'Play',
        body: `<p><b>IVF</b> (inverted file) first runs <b>k-means</b> to split the vectors into <b>nlist</b> clusters. A query compares itself with the centroids, then scans only the <b>nprobe</b> closest clusters. Neighbours just over a cluster border can be missed, so <b>recall</b> drops.</p>
               <p>Click to query; slide nprobe and watch recall vs work.</p>`,
        note: ['Recall', 'Recall@10 = how many of the true 10 nearest the index returned. 0.9 means one in ten is missed. Raising nprobe buys recall with work, the core trade-off of every ANN index.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ix = ivfIndex(st.nl), np = Math.min(st.np, st.nl), sr = ivfSearch(ix, st.hq, np, 10), truth = new Set(knn(IVFP, st.hq, 10)), rec = sr.res.filter(i => truth.has(i)).length;
            let s = `<rect class="vx-plane" x="${PX}" y="${PY}" width="${PS}" height="${PS}" rx="12"/>`;
            IVFP.forEach((p, i) => { const on = sr.probe.has(ix.asg[i]); s += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="2.3" style="fill:${hue(ix.asg[i], st.nl)};opacity:${on ? 1 : 0.18};pointer-events:none"/>`; });
            ix.cen.forEach((c, j) => { const on = sr.probe.has(j); s += `<path d="M${sx(c[0]) - 5},${sy(c[1]) - 5}L${sx(c[0]) + 5},${sy(c[1]) + 5}M${sx(c[0]) + 5},${sy(c[1]) - 5}L${sx(c[0]) - 5},${sy(c[1]) + 5}" style="stroke:var(--ink);stroke-width:${on ? 3 : 1.5};opacity:${on ? 1 : .5};pointer-events:none"/>`; });
            truth.forEach(i => { s += `<circle cx="${sx(IVFP[i][0])}" cy="${sy(IVFP[i][1])}" r="6" class="${sr.res.includes(i) ? 'vx-res' : 'vx-ann'}" style="pointer-events:none;${sr.res.includes(i) ? '' : 'stroke:var(--bad);stroke-dasharray:3 2'}"/>`; });
            s += `<circle cx="${sx(st.hq[0])}" cy="${sy(st.hq[1])}" r="7" class="vx-q" style="pointer-events:none"/>`;
            // right: stats + curve
            s += R(432, 16, 192, 400, 'alt', 12) + T(446, 40, `recall@10`, 'bb-s', 'start') + T(446, 70, `${rec}/10`, rec >= 9 ? 'bb-g' : rec >= 6 ? 'bb-o' : 'bb-x', 'start', 'style="font-size:26px"');
            s += T(540, 40, 'distances', 'bb-s', 'start') + T(540, 70, D.num(sr.cost), 'bb-h', 'start', 'style="font-size:22px"') + T(540, 86, `vs ${D.num(IVFP.length)} exact`, 'bb-s', 'start', 'style="font-size:9.5px"');
            const cv = recallCurve(st.nl), X0 = 456, X1 = 610, Y0 = 120, Y1 = 260, mxc = cv[cv.length - 1].cost;
            s += T(446, 110, 'recall vs work (40 queries)', 'bb-s', 'start', 'style="font-size:9.5px"') + L(X0, Y1, X1, Y1, 'thin') + L(X0, Y0, X0, Y1, 'thin') + T(X0 - 4, Y0 + 4, '1.0', 'bb-s', 'end', 'style="font-size:9px"') + T(X0 - 4, Y1, '0', 'bb-s', 'end', 'style="font-size:9px"');
            s += `<polyline points="${cv.map(c => `${X0 + c.cost / mxc * (X1 - X0)},${Y1 - c.recall * (Y1 - Y0)}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
            const cur = cv[np - 1]; s += `<circle cx="${X0 + cur.cost / mxc * (X1 - X0)}" cy="${Y1 - cur.recall * (Y1 - Y0)}" r="5" style="fill:var(--on)"/>` + T(X1, Y1 + 14, 'distances →', 'bb-s', 'end', 'style="font-size:9px"');
            s += T(446, 296, `avg recall at nprobe=${np}: ${cur.recall.toFixed(2)}`, 'bb-b', 'start', 'style="font-size:11.5px"') + T(446, 314, `avg work: ${D.num(cur.cost)} distances`, 'bb-s', 'start');
            s += D.para(446, 344, 'Green ring = found. Red dashed = true neighbour missed (in a cluster we did not probe).', 27, 'bb-s', 14);
            api.svg(SVG(640, 432, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">nlist <input type="range" min="4" max="32" step="4" value="${st.nl}" id="vx-nl"><b id="vx-nlv">${st.nl}</b></label><label class="slider bb-sl">nprobe <input type="range" min="1" max="${st.nl}" value="${st.np}" id="vx-np"><b id="vx-npv">${st.np}</b></label>`, 'bottom');
          const npI = o.querySelector('#vx-np');
          o.querySelector('#vx-nl').addEventListener('input', e => { st.nl = +e.target.value; o.querySelector('#vx-nlv').textContent = st.nl; npI.max = st.nl; st.np = Math.min(st.np, st.nl); npI.value = st.np; o.querySelector('#vx-npv').textContent = st.np; draw(); api.refresh(); });
          npI.addEventListener('input', e => { st.np = +e.target.value; o.querySelector('#vx-npv').textContent = st.np; draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const p = toData(api, e); if (!p || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1) return; st.hq = [p[0], p[1]]; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'IVF in FAISS and pgvector', lines: [K('import') + ' faiss', 'quantizer = faiss.IndexFlatL2(d)', `index = faiss.IndexIVFFlat(quantizer, d, ${st.nl})   ` + C('# nlist'), 'index.train(xb)                ' + C('# runs k-means'), 'index.add(xb)', `index.nprobe = ${st.np}`, 'D, I = index.search(xq, 10)', '', C('-- pgvector'), D.sql(`CREATE INDEX ON items USING ivfflat (embedding vector_l2_ops) WITH (lists = ${st.nl});`), D.sql(`SET ivfflat.probes = ${st.np};   -- default 1`)], hl: [5, 10] }),
        panel: st => { const ix = ivfIndex(st.nl), sizes = new Array(st.nl).fill(0); ix.asg.forEach(a => sizes[a]++); return { title: 'IVF index', rows: [{ k: 'Clusters (nlist)', v: st.nl }, { k: 'Probed (nprobe)', v: Math.min(st.np, st.nl), hl: true }, { k: 'Avg list size', v: Math.round(IVFP.length / st.nl) }, { k: 'Largest list', v: Math.max(...sizes) }], foot: 'Real k-means (Lloyd\'s algorithm, k-means++ start) on 1,200 points. A common starting point is nlist ≈ √N and nprobe ≈ √nlist.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'HNSW: a layered graph', tag: 'Play',
        body: `<p><b>HNSW</b> (Malkov & Yashunin, 2016) links each vector to a few near neighbours, in layers: few points and long links on top, every point on layer 0. A search starts at the top, <b>greedily</b> hops toward the query, drops a layer, and repeats, then explores <b>ef</b> candidates on layer 0.</p>
               <p>Click to place a query and watch the walk.</p>`,
        note: ['Like skip lists', 'Each point gets a random top layer (exponentially rarer upwards), the same trick as a skip list. Upper layers are express lanes; layer 0 is the local street map.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const S = HNSW.search(st.hq, st.ef, 5), evs = S.rec, at = Math.min(st.hev, evs.length - 1), e = evs[at], layer = st.hev >= evs.length ? 0 : e.layer;
            const truth = new Set(knn(HP, st.hq, 5)), done = st.hev >= evs.length;
            let s = `<rect class="vx-plane" x="${PX}" y="${PY}" width="${PS}" height="${PS}" rx="12"/>`;
            // edges of the current layer
            HNSW.nodes.forEach((nd, i) => { (nd.nb[layer] || []).forEach(j => { if (j > i || !(HNSW.nodes[j].nb[layer] || []).includes(i)) s += `<line class="vx-edge ${layer ? 'up' : ''}" x1="${sx(HP[i][0])}" y1="${sy(HP[i][1])}" x2="${sx(HP[j][0])}" y2="${sy(HP[j][1])}"/>`; }); });
            const seen = new Set(); evs.slice(0, at + 1).forEach(x => { if (x.layer === layer || done) x.ev.forEach(v => seen.add(v)); });
            HP.forEach((p, i) => { const inL = HNSW.nodes[i].lvl >= layer; s += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="${inL ? (layer ? 4.5 : 2.6) : 1.6}" style="fill:${seen.has(i) ? 'var(--on)' : inL ? 'var(--accent)' : 'var(--ink3)'};opacity:${inL ? 1 : .3};pointer-events:none"/>`; });
            // path of current nodes
            const path = []; evs.slice(0, at + 1).forEach(x => { if (path[path.length - 1] !== x.cur) path.push(x.cur); });
            s += `<polyline class="vx-path" points="${path.map(i => sx(HP[i][0]) + ',' + sy(HP[i][1])).join(' ')}" style="pointer-events:none"/>`;
            if (!done) s += `<circle cx="${sx(HP[e.cur][0])}" cy="${sy(HP[e.cur][1])}" r="8" style="fill:none;stroke:var(--bad);stroke-width:2.5;pointer-events:none"/>`;
            if (done) { truth.forEach(i => { s += `<circle cx="${sx(HP[i][0])}" cy="${sy(HP[i][1])}" r="7" class="${S.res.includes(i) ? 'vx-res' : 'vx-ann'}" style="pointer-events:none"/>`; }); }
            s += `<circle cx="${sx(st.hq[0])}" cy="${sy(st.hq[1])}" r="7" class="vx-q" style="pointer-events:none"/>`;
            // right panel: layers
            s += R(432, 16, 192, 400, 'alt', 12) + T(446, 40, 'layers', 'bb-b', 'start');
            for (let l = HNSW.maxL; l >= 0; l--) { const y = 52 + (HNSW.maxL - l) * 34, cnt = HNSW.nodes.filter(n => n.lvl >= l).length, on = l === layer; s += R(446, y, 164, 28, on ? 'on' : '', 7) + T(458, y + 19, `layer ${l}`, 'bb-b', 'start', 'style="font-size:11.5px"') + T(598, y + 19, `${cnt} nodes`, 'bb-s', 'end'); }
            const yb = 64 + (HNSW.maxL + 1) * 34, found = S.res.filter(i => truth.has(i)).length;
            s += T(446, yb + 10, done ? 'done' : `step ${at + 1} / ${evs.length}`, 'bb-s', 'start') + T(446, yb + 36, `${D.num(done ? S.cnt : seen.size)}`, 'bb-h', 'start', 'style="font-size:22px"') + T(500, yb + 36, 'distances', 'bb-s', 'start') + T(446, yb + 54, `of ${HP.length} points`, 'bb-s', 'start');
            if (done) s += T(446, yb + 86, `recall@5 = ${found}/5`, found === 5 ? 'bb-g' : 'bb-x', 'start', 'style="font-size:14px"');
            api.svg(SVG(640, 432, s));
          };
          const run = () => { clearInterval(tmr); st.hev = 0; draw(); tmr = setInterval(() => { const n = HNSW.search(st.hq, st.ef, 5).rec.length; st.hev++; draw(); if (st.hev >= n) { clearInterval(tmr); api.refresh(); } }, 260); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Search</button><label class="slider bb-sl">ef <input type="range" min="5" max="40" value="${st.ef}" id="vx-ef"><b id="vx-efv">${st.ef}</b></label>`, 'bottom');
          o.querySelector('[data-a=run]').onclick = run;
          o.querySelector('#vx-ef').addEventListener('input', e => { st.ef = +e.target.value; o.querySelector('#vx-efv').textContent = st.ef; clearInterval(tmr); st.hev = 999; draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const p = toData(api, e); if (!p || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1) return; st.hq = [p[0], p[1]]; run(); api.refresh(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'HNSW search (pseudocode)', lines: [C('# greedy descent through the upper layers'), 'ep = entry_point', K('for') + ' layer ' + K('in') + ' range(top, 0, -1):', '    ep = search_layer(q, ep, ef=1, layer)', C('# beam search with ef candidates on layer 0'), `W = search_layer(q, ep, ef=${st.ef}, layer=0)`, K('return') + ' closest(W, k=5)', '', C('-- pgvector'), D.sql('CREATE INDEX ON items USING hnsw (embedding vector_l2_ops)'), D.sql('  WITH (m = 16, ef_construction = 64);   -- the defaults'), D.sql(`SET hnsw.ef_search = ${st.ef};   -- default 40`)], hl: st.hev >= HNSW.search(st.hq, st.ef, 5).rec.length ? [5] : [3] }),
        panel: st => { const S = HNSW.search(st.hq, st.ef, 5), t = new Set(knn(HP, st.hq, 5)); return { title: 'This graph', rows: [{ k: 'Points', v: HP.length }, { k: 'Top layer', v: HNSW.maxL }, { k: 'Links per node', sub: 'M / layer 0', v: `${HNSW.M} / ${HNSW.M0}` }, { k: 'Distances this query', v: S.cnt, hl: true }, { k: 'Recall@5', v: S.res.filter(i => t.has(i)).length + '/5' }], foot: 'A real HNSW built in your browser with M = 5, ef_construction = 24 (smaller than production, so the walk is visible).' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Which distance?', tag: 'Play',
        body: `<p><b>L2</b> is straight-line distance. <b>Cosine</b> compares only the <b>angle</b>, ignoring length. <b>Dot product</b> rewards both angle and length. The three can rank the same candidates differently.</p>
               <p>Click or drag to move the query q. Then normalise every vector to length 1: all three agree.</p>`,
        note: ['Use what the model was trained with', 'Most text embedding models expect cosine. Many output unit-length vectors already, and then the cheaper dot product gives the same ranking.'],
        scene(api) {
          const st = api.st; let drag = false;
          const O = [220, 216], U = 110, toS = v => [O[0] + v[0] * U, O[1] - v[1] * U];
          const draw = () => {
            const cs = CANDS.map(([n, v]) => [n, st.unit ? norm(v) : v]), q = st.unit ? norm(st.mq) : st.mq;
            let s = `<rect class="vx-plane" x="16" y="16" width="408" height="400" rx="12" data-id="pl"/>` + `<circle cx="${O[0]}" cy="${O[1]}" r="${U}" style="fill:none;stroke:var(--ink3);stroke-dasharray:4 4;pointer-events:none"/>` + L(30, O[1], 410, O[1], 'thin', 'style="pointer-events:none"') + L(O[0], 30, O[0], 402, 'thin', 'style="pointer-events:none"') + T(O[0] + U + 4, O[1] - 4, '1', 'bb-s', 'start');
            cs.forEach(([n, v]) => { const [x, y] = toS(v); s += `<line x1="${O[0]}" y1="${O[1]}" x2="${x}" y2="${y}" style="stroke:var(--accent);stroke-width:3;pointer-events:none" marker-end="url(#bb-ara)"/>` + T(x + 10, y - 6, n, 'bb-a', 'start', 'style="font-size:14px;pointer-events:none"'); });
            const [qx, qy] = toS(q); s += `<line x1="${O[0]}" y1="${O[1]}" x2="${qx}" y2="${qy}" style="stroke:var(--bad);stroke-width:3.5;pointer-events:none" marker-end="url(#bb-arb)"/><circle class="vx-drag" data-id="hq" cx="${qx}" cy="${qy}" r="11" style="fill:var(--bad);opacity:.35"/>` + T(qx + 12, qy + 16, 'q', 'bb-x', 'start', 'style="font-size:15px;pointer-events:none"');
            // ranking table
            const M = cs.map(([n, v]) => ({ n, ...metrics(q, v) }));
            const rank = (key, asc) => M.slice().sort((a, b) => asc ? a[key] - b[key] : b[key] - a[key]);
            const cols = [['L2 distance', 'l2', true], ['cosine', 'cos', false], ['dot product', 'dot', false]];
            s += R(436, 16, 188, 400, 'alt', 12) + T(450, 40, 'nearest first', 'bb-b', 'start');
            cols.forEach(([t, k, asc], ci) => { const y = 56 + ci * 112; s += T(450, y + 10, t, 'bb-s', 'start'); rank(k, asc).forEach((m, j) => { s += R(450, y + 18 + j * 28, 160, 24, j === 0 ? 'on' : '', 6) + T(462, y + 35 + j * 28, `${j + 1}. ${m.n}`, 'bb-b', 'start') + T(598, y + 35 + j * 28, m[k].toFixed(2), 'bb-m', 'end'); }); });
            const agree = cols.map(([, k, asc]) => rank(k, asc).map(m => m.n).join('')); s += T(450, 404, agree.every(a => a === agree[0]) ? '✓ all three agree' : '✗ rankings differ', agree.every(a => a === agree[0]) ? 'bb-g' : 'bb-x', 'start');
            api.svg(SVG(640, 432, s));
          };
          const move = e => { const p = toData(api, e); if (!p) return; const v = [(p[2] - O[0]) / U, (O[1] - p[3]) / U]; if (Math.abs(v[0]) > 1.8 || Math.abs(v[1]) > 1.8) return; st.mq = v.map(x => Math.round(x * 100) / 100); if (Math.hypot(...st.mq) < 0.05) st.mq = [0.05, 0]; draw(); api.refresh(); };
          api.stage.addEventListener('pointerdown', e => { if (e.target.closest('[data-id]')) { drag = true; move(e); } });
          api.stage.addEventListener('pointermove', e => { if (drag) move(e); });
          const up = () => { drag = false; }; window.addEventListener('pointerup', up); api.onLeave(() => window.removeEventListener('pointerup', up));
          const o = api.overlay(`<button class="sbtn ${st.unit ? 'bb-sel' : ''}" data-a="u">normalise to length 1</button>`, 'bottom');
          o.querySelector('button').onclick = e => { st.unit = !st.unit; e.target.classList.toggle('bb-sel', st.unit); draw(); api.refresh(); if (st.unit) api.toast('On the unit circle, ‖q−v‖² = 2 − 2·cos'); };
          draw();
        },
        code: st => { const q = st.unit ? norm(st.mq) : st.mq; return { title: 'Distance operators', lines: [`q = [${q.map(v => v.toFixed(2)).join(', ')}]`, '', C('# L2:     sqrt(Σ (q_i − v_i)²)'), C('# cosine: (q · v) / (‖q‖ ‖v‖)'), C('# dot:    Σ q_i · v_i'), '', C('-- pgvector operators'), D.sql("ORDER BY embedding <-> '[...]'  -- L2 distance"), D.sql("ORDER BY embedding <=> '[...]'  -- cosine distance (1 − cos)"), D.sql("ORDER BY embedding <#> '[...]'  -- negative inner product"), C('-- the index opclass must match: vector_l2_ops,'), C('-- vector_cosine_ops or vector_ip_ops')], hl: [0] }; },
        panel: st => { const q = st.unit ? norm(st.mq) : st.mq; return { title: 'Query vector', rows: [{ k: 'q', v: `(${q.map(v => v.toFixed(2)).join(', ')})` }, { k: '‖q‖', v: Math.hypot(...q).toFixed(2), hl: true }, { k: 'Normalised', v: st.unit ? 'yes' : 'no' }], foot: 'B is long, so dot product loves it even when the angle is wider. Cosine ignores length; L2 punishes it.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Filters + vectors', tag: 'Play',
        body: `<p>Real queries mix both: "similar shoes, <b>in stock</b>, under $100". <b>Post-filtering</b> takes the index's top candidates, then drops non-matches: with a selective filter, few survive. <b>Pre-filtering</b> scans only matching rows exactly. <b>Iterative scans</b> keep pulling candidates until k pass.</p>
               <p>Slide the filter's selectivity and compare.</p>`,
        note: ['pgvector 0.8', 'Since version 0.8 (2024) pgvector can do iterative index scans: <code>SET hnsw.iterative_scan = relaxed_order;</code> keeps searching the HNSW graph until enough rows pass the WHERE clause.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const F = filtered(st.fq, st.sel), show = st.fmode === 'post' ? F.post : st.fmode === 'pre' ? F.truth : F.it, tset = new Set(F.truth);
            const ord = FP.map((p, i) => [d2(p, st.fq), i]).sort((a, b) => a[0] - b[0]), rad = Math.sqrt(ord[(st.fmode === 'iter' ? F.ef * F.rounds : F.ef) - 1][0]);
            let s = `<rect class="vx-plane" x="${PX}" y="${PY}" width="${PS}" height="${PS}" rx="12"/>`;
            if (st.fmode !== 'pre') s += `<circle cx="${sx(st.fq[0])}" cy="${sy(st.fq[1])}" r="${rad * PS}" style="fill:var(--on-soft);stroke:var(--on);stroke-dasharray:5 4;opacity:.8;pointer-events:none"/>`;
            FP.forEach((p, i) => { const m = FR[i] < st.sel; s += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="${m ? 3.4 : 2}" style="fill:${m ? 'var(--bad)' : 'var(--ink3)'};opacity:${m ? 1 : .45};pointer-events:none"/>`; });
            show.forEach(i => { s += `<circle cx="${sx(FP[i][0])}" cy="${sy(FP[i][1])}" r="7" class="vx-res" style="pointer-events:none"/>`; });
            s += `<circle cx="${sx(st.fq[0])}" cy="${sy(st.fq[1])}" r="7" class="vx-q" style="pointer-events:none;fill:var(--ink)"/>`;
            const rows = [['post', 'post-filter', F.post.length, F.ef, F.post.filter(i => tset.has(i)).length], ['pre', 'pre-filter (exact)', F.truth.length, F.nMatch, F.truth.length], ['iter', 'iterative scan', F.it.length, F.ef * F.rounds, F.it.filter(i => tset.has(i)).length]];
            s += R(432, 16, 192, 400, 'alt', 12) + T(446, 40, `filter matches ${D.num(F.nMatch)} of ${FP.length}`, 'bb-b', 'start', 'style="font-size:11.5px"') + T(446, 56, 'want k = 10', 'bb-s', 'start');
            rows.forEach(([id, n, got, cost, ok], j) => { const y = 70 + j * 100; s += `<g data-id="fm${id}">` + R(446, y, 164, 90, st.fmode === id ? 'on' : '', 9) + T(458, y + 20, n, 'bb-b', 'start', 'style="font-size:12px"') + T(458, y + 44, `${got}/10 returned`, got < 10 ? 'bb-x' : 'bb-g', 'start') + T(458, y + 62, `${D.num(cost)} rows examined`, 'bb-s', 'start') + T(458, y + 78, `recall ${ok}/10`, 'bb-s', 'start') + '</g>'; });
            s += T(446, 384, 'red = passes the filter', 'bb-s', 'start') + T(446, 400, 'candidates: ANN simulated', 'bb-s', 'start', 'style="font-size:9.5px"');
            api.svg(SVG(640, 432, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">filter keeps <input type="range" min="0.01" max="0.6" step="0.01" value="${st.sel}" id="vx-sel" style="width:200px"><b id="vx-selv">${Math.round(st.sel * 100)}%</b></label>` + D.btns([['post', 'post'], ['pre', 'pre'], ['iter', 'iterative']], st.fmode, 'fm'), 'bottom');
          o.querySelector('#vx-sel').addEventListener('input', e => { st.sel = +e.target.value; o.querySelector('#vx-selv').textContent = Math.round(st.sel * 100) + '%'; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.fmode = b.dataset.fm; D.selBtn(o, 'fm', st.fmode); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.fmode = g.dataset.id.slice(2); D.selBtn(o, 'fm', st.fmode); draw(); api.refresh(); return; } const p = toData(api, e); if (!p || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1) return; st.fq = [p[0], p[1]]; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'pgvector with a filter', lines: [D.sql('SELECT id, name FROM products'), D.sql("WHERE in_stock AND category = 'shoes'"), D.sql("ORDER BY embedding <=> $1 LIMIT 10;"), '', C('-- post-filter: HNSW returns ef_search candidates,'), C('-- then WHERE drops rows → maybe fewer than 10'), D.sql('SET hnsw.ef_search = 40;'), '', C('-- iterative (pgvector ≥ 0.8)'), D.sql('SET hnsw.iterative_scan = relaxed_order;'), '', C('-- pre-filter: a selective B-tree filter + exact sort'), D.sql('CREATE INDEX ON products (category);')], hl: st.fmode === 'post' ? [6] : st.fmode === 'iter' ? [9] : [12] }),
        panel: st => { const F = filtered(st.fq, st.sel); return { title: 'k = 10', rows: [{ k: 'Post-filter returns', v: F.post.length, hl: st.fmode === 'post' }, { k: 'Pre-filter examines', v: F.nMatch + ' rows', hl: st.fmode === 'pre' }, { k: 'Iterative rounds', sub: '40 candidates each', v: F.rounds, hl: st.fmode === 'iter' }], foot: 'Rule of thumb: very selective filter → pre-filter (scan the few matches). Broad filter → index + post/iterative filtering.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quantization and recall', tag: 'Deep dive',
        body: `<p>Vectors are big: 1536 floats = 6 KB each, 6 GB per million. <b>Product quantization</b> (Jégou et al., 2011) splits each vector into <b>m</b> chunks and replaces every chunk with the id of its nearest <b>codebook</b> centroid: one byte instead of many floats. Distances become table lookups, at some cost in <b>recall</b>.</p>
               <p>Change m and the codebook size. Measure recall@10.</p>`,
        note: ['Measure, don\'t guess', 'Recall is always measured the same way: run a sample of real queries exactly (brute force) and through the index, then compare the top-k sets. Re-ranking the top 50 with full vectors recovers most of the loss.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const pq = pqBuild(st.m, st.ks), rc = pqRecall(pq, st.rerank), i0 = 7, v = PQP[i0], rv = pq.recon(i0), sd = pq.sd;
            let s = T(16, 24, `one 8-D vector, split into m = ${st.m} chunks of ${sd} dim${sd > 1 ? 's' : ''}`, 'bb-b', 'start');
            const bx = 30, bw = 60, y0 = 150, sc = 52;
            for (let j = 0; j < PQD; j++) {
              const x = bx + j * (bw + 6), ch = Math.floor(j / sd), col = hue(ch, st.m);
              if (j % sd === 0) s += R(x - 3, 40, sd * (bw + 6), 196, '', 8, `style="fill:none;stroke:${col};stroke-width:2"`) + T(x - 3 + sd * (bw + 6) / 2, 254, `code ${pq.codes[i0][ch]}`, 'bb-m', 'middle', `style="fill:${col}"`);
              const h = v[j] * sc, hr = rv[j] * sc;
              s += `<rect x="${x + 8}" y="${Math.min(y0, y0 - h)}" width="${bw / 2 - 10}" height="${Math.abs(h)}" rx="2" style="fill:var(--ink3)"/><rect x="${x + bw / 2 + 2}" y="${Math.min(y0, y0 - hr)}" width="${bw / 2 - 10}" height="${Math.abs(hr)}" rx="2" style="fill:${col}"/>`;
            }
            s += L(24, y0, 560, y0, 'thin') + T(30, 280, 'grey = original value · colour = rebuilt from the codebook centroid', 'bb-s', 'start');
            const bits = st.m * Math.log2(st.ks), bytes = bits / 8;
            s += R(16, 296, 296, 120, 'alt', 12) + T(30, 320, 'memory per vector', 'bb-s', 'start') + T(30, 350, `32 B → ${bytes % 1 ? bytes.toFixed(1) : bytes} B`, 'bb-h', 'start') + T(30, 372, `${(32 / bytes).toFixed(1)}× smaller · ${st.m} codes × ${Math.log2(st.ks)} bits`, 'bb-s', 'start') + T(30, 396, `1536-D, m=96, 8 bits: 6 KB → 96 B (64×)`, 'bb-s', 'start', 'style="font-size:10px"');
            s += R(328, 296, 296, 120, rc > 0.9 ? 'ok' : rc > 0.6 ? 'on' : 'bad', 12) + T(342, 320, `recall@10 over ${PQQ.length} queries${st.rerank ? ' (re-ranked)' : ''}`, 'bb-s', 'start') + T(342, 356, rc.toFixed(2), 'bb-h', 'start', 'style="font-size:28px"') + T(342, 380, `reconstruction error ${pq.mse.toFixed(3)}`, 'bb-s', 'start') + R(430, 340, 180, 14, '', 4) + R(430, 340, 180 * rc, 14, rc > 0.9 ? 'okf' : rc > 0.6 ? 'hot' : 'badf', 4);
            api.svg(SVG(640, 432, s));
          };
          const o = api.overlay('m: ' + D.btns([[2, '2'], [4, '4'], [8, '8']], st.m, 'm') + ' &nbsp;codebook: ' + D.btns([[4, '4'], [16, '16'], [64, '64'], [256, '256']], st.ks, 'k') + `<button class="sbtn bb-chip ${st.rerank ? 'bb-sel' : ''}" data-a="rr">re-rank top 50</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { st.m = +b.dataset.m; D.selBtn(o, 'm', st.m); } if (b.dataset.k) { st.ks = +b.dataset.k; D.selBtn(o, 'k', st.ks); } if (b.dataset.a) { st.rerank = !st.rerank; b.classList.toggle('bb-sel', st.rerank); } draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Compressing vectors', lines: [C('# FAISS: IVF + product quantization'), `index = faiss.IndexIVFPQ(quantizer, d, nlist, ${st.m}, ${Math.log2(st.ks)})  ` + C('# m, bits'), '', C('-- pgvector: smaller types, then re-rank'), D.sql('CREATE INDEX ON items USING hnsw'), D.sql('  ((embedding::halfvec(1536)) halfvec_cosine_ops);  -- 2 bytes/dim'), D.sql('CREATE INDEX ON items USING hnsw'), D.sql('  ((binary_quantize(embedding)::bit(1536)) bit_hamming_ops);  -- 1 bit/dim'), '', C('-- measure recall: exact vs index on a query sample'), D.sql('SET enable_indexscan = off;  -- exact top-10'), D.sql('SET enable_indexscan = on;   -- index top-10, compare sets')], hl: [1] }),
        panel: st => { const pq = pqBuild(st.m, st.ks); return { title: 'PQ index', rows: [{ k: 'Chunks (m)', v: st.m }, { k: 'Centroids per chunk', v: st.ks }, { k: 'Recall@10', v: pqRecall(pq, st.rerank).toFixed(2), hl: true }, { k: 'Bytes per vector', v: (st.m * Math.log2(st.ks) / 8) + ' (was 32)' }], foot: 'Real k-means codebooks per chunk and asymmetric distance (exact query vs coded data) on 600 vectors in 8-D.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Vector search finds <b>nearest neighbours</b> of an embedding. Exact search is O(N); <b>IVF</b> and <b>HNSW</b> trade a little <b>recall</b> for huge speed-ups, <b>PQ</b> shrinks memory, and filters need care. Click a situation to see a good index.</p>
               <p>Next: keeping a real database healthy in production.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            PICKV.forEach((p, i) => { const y = 14 + i * 50; s += `<g data-id="pv${i}">` + R(16, y, 608, 42, st.pick === i ? 'on' : 'alt', 9) + T(30, y + 26, D.esc(p[0]), 'bb-t', 'start', 'style="font-size:13px"') + '</g>'; });
            const p = PICKV[st.pick];
            s += `<g class="bb-pop">` + R(16, 276, 608, 140, 'acc', 12) + T(34, 304, 'good fit', 'bb-s', 'start') + T(34, 332, D.esc(p[1]), 'bb-h', 'start', 'style="font-size:21px"') + D.para(34, 362, p[2], 76, 'bb-t', 18) + '</g>';
            api.svg(SVG(640, 432, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.pick = +g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'A typical setup', lines: [D.sql('CREATE EXTENSION vector;'), D.sql('CREATE TABLE docs (id bigserial PRIMARY KEY, body text,'), D.sql('  embedding vector(1536));'), D.sql('CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);'), D.sql('SELECT id, body FROM docs'), D.sql('  ORDER BY embedding <=> $1 LIMIT 5;')], hl: [3] }),
        quiz: [
          { q: 'In an IVF index, what does raising nprobe do?', o: ['Builds more clusters', 'Scans more clusters per query: higher recall, more work', 'Compresses the vectors'], a: 1, why: 'nprobe is the number of closest clusters scanned. More probes, fewer missed neighbours.' },
          { q: 'How does an HNSW search move through the graph?', o: ['Random jumps until it finds the query', 'Greedy hops toward the query on sparse top layers, then a wider ef search on layer 0', 'It scans every node on layer 0'], a: 1, why: 'Upper layers are express lanes; layer 0 is explored with ef candidates.' },
          { q: 'A filter keeps 1% of rows. Why can post-filtering return fewer than k results?', o: ['The index only returns ef candidates, and most of them fail the filter', 'Filters are applied twice', 'Vectors cannot be filtered'], a: 0, why: 'With 40 candidates and a 1% filter, you expect about 0.4 survivors. Pre-filter or iterate instead.' },
        ],
      },
    ],
  });
})();
