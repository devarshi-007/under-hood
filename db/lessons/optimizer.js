// Databases course · The Query Optimizer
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

  // ───────── the 4-table query used by steps 1–2 ─────────
  // customers ⋈ orders ⋈ items ⋈ products, cardinalities after local filters
  const RELS = {
    C: { name: 'customers', a: 'c', card: 200, base: 10000, f: "country = 'NZ'" },
    O: { name: 'orders', a: 'o', card: 1e6, base: 1e6, f: '' },
    I: { name: 'items', a: 'i', card: 4e6, base: 4e6, f: '' },
    P: { name: 'products', a: 'p', card: 50, base: 1000, f: "category = 'books'" },
  };
  const KEYS = ['C', 'O', 'I', 'P'];
  const EDGES = [['C', 'O', 1e-4, 'o.cust_id = c.id'], ['O', 'I', 1e-6, 'i.order_id = o.id'], ['I', 'P', 1e-3, 'i.prod_id = p.id']];
  const bit = k => 1 << KEYS.indexOf(k);
  const members = m => KEYS.filter(k => m & bit(k));
  const sizeOf = m => { let s = members(m).reduce((a, k) => a * RELS[k].card, 1); EDGES.forEach(([x, y, sel]) => { if ((m & bit(x)) && (m & bit(y))) s *= sel; }); return s; };
  const linked = (a, b) => EDGES.some(([x, y]) => ((a & bit(x)) && (b & bit(y))) || ((a & bit(y)) && (b & bit(x))));
  const connected = m => { const ks = members(m); if (ks.length < 2) return true; let seen = bit(ks[0]), grow = true; while (grow) { grow = false; ks.forEach(k => { if (!(seen & bit(k)) && linked(seen, bit(k))) { seen |= bit(k); grow = true; } }); } return seen === m; };
  const label = m => members(m).join('');
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
  const ORDERS = perms(KEYS).map(o => {
    let m = bit(o[0]), cost = 0, cross = 0; const steps = [];
    o.slice(1).forEach(k => { const x = !linked(m, bit(k)); if (x) cross++; m |= bit(k); const sz = sizeOf(m); cost += sz; steps.push({ k, sz, x }); });
    return { o, cost, cross, steps };
  }).sort((a, b) => a.cost - b.cost);
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const bushy = n => fact(2 * n - 2) / fact(n - 1);
  const dur = us => { const s = us / 1e6; return s < 1e-3 ? (s * 1e6).toFixed(0) + ' µs' : s < 1 ? (s * 1e3).toFixed(1) + ' ms' : s < 60 ? s.toFixed(1) + ' s' : s < 3600 ? (s / 60).toFixed(0) + ' min' : s < 86400 * 2 ? (s / 3600).toFixed(0) + ' hours' : s < 86400 * 365 * 2 ? (s / 86400).toFixed(0) + ' days' : (s / 86400 / 365).toExponential(1).replace('e+', '×10^') + ' years'; };

  // ───────── Step 2: Selinger-style DP over subsets (bushy, C_out cost) ─────────
  function dpEvents(noCross) {
    const ev = [], memo = {}, FULL = 15;
    KEYS.forEach(k => { memo[bit(k)] = { cost: 0, L: 0, R: 0 }; });
    ev.push({ kind: 'init', memo: { ...memo } });
    for (let size = 2; size <= 4; size++) {
      for (let S = 1; S <= FULL; S++) {
        if (members(S).length !== size) continue;
        if (noCross && !connected(S)) { ev.push({ kind: 'skipS', S, memo: { ...memo } }); continue; }
        const low = S & -S;
        for (let Lm = (S - 1) & S; Lm > 0; Lm = (Lm - 1) & S) {
          if (!(Lm & low)) continue;
          const Rm = S ^ Lm;
          if (!memo[Lm] || !memo[Rm]) continue;
          const cross = !linked(Lm, Rm);
          if (noCross && cross) { ev.push({ kind: 'skip', S, Lm, Rm, memo: { ...memo } }); continue; }
          const cost = memo[Lm].cost + memo[Rm].cost + sizeOf(S);
          const better = !memo[S] || cost < memo[S].cost;
          if (better) memo[S] = { cost, L: Lm, R: Rm };
          ev.push({ kind: 'try', S, Lm, Rm, cost, better, cross, memo: { ...memo } });
        }
      }
    }
    ev.push({ kind: 'done', memo: { ...memo } });
    return ev;
  }
  const planStr = (memo, m) => members(m).length === 1 ? label(m) : `(${planStr(memo, memo[m].L)} ⋈ ${planStr(memo, memo[m].R)})`;

  // ───────── Step 3: a real skewed column + equi-depth histogram + MCV list ─────────
  const AMOUNTS = (() => {
    const r = D.rng(42), out = [];
    const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    for (let i = 0; i < 10000; i++) {
      const x = r();
      if (x < 0.06) out.push(9.99); else if (x < 0.15) out.push(19.99); else if (x < 0.20) out.push(49.99);
      else { let v; do { v = Math.round(Math.exp(Math.log(38) + 0.75 * gauss()) * 100) / 100; } while (v < 1 || v > 199); out.push(v); }
    }
    return out.sort((a, b) => a - b);
  })();
  function buildStats(B, useMcv) {
    const n = AMOUNTS.length, cnt = {};
    AMOUNTS.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; });
    const mcv = useMcv ? Object.entries(cnt).filter(([, c]) => c >= n * 0.005).map(([v, c]) => [+v, c / n]).sort((a, b) => b[1] - a[1]) : [];
    const mset = new Set(mcv.map(m => m[0])), rest = AMOUNTS.filter(v => !mset.has(v));
    const bounds = []; for (let i = 0; i <= B; i++) bounds.push(rest[Math.min(rest.length - 1, Math.round(i * (rest.length - 1) / B))]);
    return { mcv, bounds, B, histFrac: rest.length / n };
  }
  function estRange(st, lo, hi) {
    let mcvPart = 0; st.mcv.forEach(([v, f]) => { if (v >= lo && v <= hi) mcvPart += f; });
    let h = 0; const b = st.bounds;
    for (let i = 0; i < st.B; i++) { const a = b[i], z = b[i + 1], w = z - a; const ov = Math.max(0, Math.min(hi, z) - Math.max(lo, a)); h += (w > 0 ? ov / w : (lo <= a && a <= hi ? 1 : 0)) / st.B; }
    return { sel: mcvPart + st.histFrac * h, mcvPart, h };
  }
  const actualRange = (lo, hi) => AMOUNTS.filter(v => v >= lo && v <= hi).length;

  // ───────── Step 4: city and zip, perfectly correlated ─────────
  const CITIES = [['Paris', 0.40, ['75001', '75002', '75003', '75004', '75005']], ['Lyon', 0.25, ['69001', '69002', '69003', '69004', '69005']],
    ['Marseille', 0.20, ['13001', '13002', '13003', '13004', '13005']], ['Lille', 0.15, ['59000', '59160', '59260', '59777', '59800']]];
  const ZSH = [0.30, 0.25, 0.20, 0.15, 0.10], NP = 100000;
  const ZIPS = CITIES.flatMap(([c, p, zs]) => zs.map((z, i) => ({ z, city: c, p: p * ZSH[i] })));
  const pCity = c => CITIES.find(x => x[0] === c)[1], pZip = z => ZIPS.find(x => x.z === z).p;
  const actualCZ = (c, z) => { const r = ZIPS.find(x => x.z === z); return r.city === c ? Math.round(NP * r.p) : 0; };
  function estCZ(mode, c, z) {
    if (mode === 'none') return NP * pCity(c) * pZip(z);
    if (mode === 'dep') { const deg = 1.0; return NP * pZip(z) * (deg + (1 - deg) * pCity(c)); }
    return Math.max(1, actualCZ(c, z));   // multivariate MCV list covers all 20 real (city, zip) pairs
  }

  // ───────── Step 5: rewrite rules ─────────
  function rwTree(f) {
    const sub = !f.unnest, amt = f.fold ? '100' : '10 * 10';
    const o = { n: 'Seq Scan orders', d: f.push ? 'amount > ' + amt : '', rows: f.push ? 300000 : 1e6, pushed: f.push };
    const c = { n: 'Seq Scan customers', d: f.push ? "country = 'NZ'" : '', rows: f.push ? 200 : 10000, pushed: f.push };
    let j = { n: 'Hash Join', d: 'o.cust_id = c.id', rows: f.push ? 6000 : 1e6, kids: [o, c] };
    if (!f.elim) j = { n: 'Hash Left Join', d: 'r.id = c.region_id', rows: j.rows, kids: [j, { n: 'Seq Scan regions', d: '', rows: 50 }] };
    if (f.unnest) j = { n: 'Hash Semi Join', d: 'r.order_id = o.id', rows: f.push ? 120 : 20000, kids: [j, { n: 'Seq Scan returns', d: '', rows: 20000 }], hot: true };
    const q = []; if (!f.push) q.push("country='NZ'", 'amount > ' + amt); if (sub) q.push('EXISTS(SubPlan)');
    if (q.length) j = { n: 'Filter', d: q.join(' AND '), rows: 120, kids: [j], sub };
    const root = { n: 'Result', d: 'o.id, o.amount', rows: 120, kids: [j] };
    let work = 0; const walk = t => { work += t.rows; (t.kids || []).forEach(walk); }; walk(root);
    const subRows = sub ? 6000 * 20000 : 0; work += subRows;
    const mults = f.fold ? 1 : 1e6;
    return { root, work, subRows, mults };
  }
  const RW = [['elim', 'join elimination'], ['fold', 'constant folding'], ['push', 'predicate pushdown'], ['unnest', 'subquery → semi-join']];
  const RWWHY = {
    elim: 'regions.id is a primary key and no column of r is used, so the LEFT JOIN cannot change the result: drop it.',
    fold: '10 * 10 is computed once at plan time instead of once per row.',
    push: 'Filters move down to the scans, so the join sees 6,000 rows instead of a million.',
    unnest: 'EXISTS (...) becomes a Semi Join: one hash of returns instead of running the subquery per row.',
  };

  // ───────── Step 6: error compounding + adaptive joins ─────────
  function compound(f, seed) {
    const r = D.rng(seed), s = Math.log(f), res = [];
    const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const trials = Array.from({ length: 400 }, () => 0);
    for (let k = 1; k <= 8; k++) {
      const q = trials.map((x, i) => { trials[i] = x + s * gauss(); return Math.exp(Math.abs(trials[i])); }).sort((a, b) => a - b);
      res.push({ k, med: q[200], p95: q[380] });
    }
    return res;
  }
  // illustrative cost model (ms): nested loop with index probes vs hash join vs adaptive
  const NL = n => 0.02 * n, HJ = n => 40 + 0.0015 * n, TH = 2700;
  const AJ = n => n < TH ? NL(n) * 1.05 : NL(TH) * 1.05 + 40 + 0.0015 * n;

  // ───────── Step 7: which statistic answers which predicate ─────────
  const RECAP = [
    { q: "WHERE city = 'Paris'", stat: 'most_common_vals / freqs', est: 'MCV list: freq 0.40 → 40,000 rows', ok: true },
    { q: 'WHERE amount BETWEEN 20 AND 40', stat: 'histogram_bounds', est: 'count whole buckets, interpolate partial ones', ok: true },
    { q: 'WHERE id = 42', stat: 'n_distinct = -1 (unique)', est: '1 / reltuples → 1 row', ok: true },
    { q: "WHERE city = 'Paris' AND zip = '75001'", stat: 'pg_statistic_ext (mcv)', est: 'without CREATE STATISTICS: 0.40 × 0.12 → 2.5× too low', ok: false },
    { q: 'WHERE lower(email) = $1', stat: 'none, unless an expression index exists', est: 'default guess 0.5% of rows (DEFAULT_EQ_SEL)', ok: false },
  ];

  Course.register({
    id: 'optimizer',
    state: () => ({ n: 4, pick: 0, noCross: true, ev: 0, B: 10, mcv: true, lo: 15, hi: 45, cz: ['Paris', '75001'], czMode: 'none',
      rw: { elim: false, fold: false, push: false, unnest: false }, err: 3, seed: 1, act: 300, hint: false, rc: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'So many plans', tag: 'Concept',
        body: `<p>A query joining four tables can run in many <b>join orders</b>, all giving the same answer. Their costs can differ a million times, mostly because of the size of the <b>intermediate results</b>.</p>
               <p>Click an order to see its tree. Then slide the table count and watch the number of plans explode (<b>n!</b>).</p>`,
        note: ['Cross products', 'An order that joins two tables with no join condition between them (customers × items) makes every pair of rows. Those are the red bars.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = st.n, ld = fact(n), bu = bushy(n);
            let s = R(16, 12, 608, 66, 'alt', 12);
            s += T(32, 36, `${n} tables`, 'bb-h', 'start');
            s += T(170, 32, 'left-deep orders (n!)', 'bb-s', 'start') + T(170, 56, D.num(ld), 'bb-b', 'start');
            s += T(330, 32, 'bushy trees', 'bb-s', 'start') + T(330, 56, bu > 1e15 ? bu.toExponential(1) : D.num(bu), 'bb-b', 'start');
            s += T(480, 32, 'at 1 µs per plan', 'bb-s', 'start') + T(480, 56, dur(bu), bu > 1e9 ? 'bb-x' : 'bb-b', 'start');
            s += T(16, 100, 'All 24 join orders · cost = rows made by joins (log scale)', 'bb-s', 'start');
            const lx = 70, lw = 270, lg = c => Math.max(0, (Math.log10(c) - 4.5) / (10 - 4.5)) * lw;
            ORDERS.forEach((p, i) => {
              const y = 110 + i * 14.6, sel = st.pick === i;
              s += `<g data-id="o${i}">` + R(14, y - 1, 342, 14, sel ? 'on' : 'alt', 3, 'style="stroke:none"') + T(20, y + 10, p.o.join(' '), 'bb-m', 'start', 'style="font-size:10.5px"') + R(lx, y + 2, lg(p.cost), 9, p.cross ? 'badf' : i === 0 ? 'okf' : 'full', 2) + T(lx + lg(p.cost) + 4, y + 10, D.big(p.cost), 'bb-s', 'start', 'style="font-size:9.5px"') + '</g>';
            });
            // tree of the selected order
            const p = ORDERS[st.pick], o = p.o;
            s += R(372, 96, 252, 368, 'alt', 12) + T(386, 118, st.pick === 0 ? 'cheapest order' : `#${st.pick + 1} of 24`, 'bb-b', 'start') + T(610, 118, D.big(p.cost) + ' rows', p.cross ? 'bb-x' : 'bb-a', 'end');
            const J = [[536, 160], [494, 236], [452, 312]], LF = [[410, 398], [512, 398], [554, 322], [596, 246]];
            const leaf = (k, x, y) => R(x - 34, y - 16, 68, 34, 'acc', 7) + T(x, y - 1, RELS[k].name, 'bb-t', 'middle', 'style="font-size:10.5px"') + T(x, y + 12, D.big(RELS[k].card), 'bb-s');
            s += L(J[0][0], J[0][1], J[1][0], J[1][1]) + L(J[1][0], J[1][1], J[2][0], J[2][1]) + L(J[2][0], J[2][1], LF[0][0], LF[0][1]) + L(J[2][0], J[2][1], LF[1][0], LF[1][1]) + L(J[1][0], J[1][1], LF[2][0], LF[2][1]) + L(J[0][0], J[0][1], LF[3][0], LF[3][1]);
            [2, 1, 0].forEach((ji, si) => { const [x, y] = J[ji], stp = p.steps[si]; s += R(x - 44, y - 18, 88, 36, stp.x ? 'bad' : 'on', 8) + T(x, y - 2, stp.x ? '× cross' : '⋈ join', stp.x ? 'bb-x' : 'bb-b') + T(x, y + 12, D.big(stp.sz) + ' rows', 'bb-s'); });
            s += leaf(o[0], ...LF[0]) + leaf(o[1], ...LF[1]) + leaf(o[2], ...LF[2]) + leaf(o[3], ...LF[3]);
            s += D.para(386, 440, p.cross ? 'A cross product blows up the middle of the plan.' : st.pick === 0 ? 'Start small (200 NZ customers), stay small.' : 'Same answer, more rows in the middle.', 38, 'bb-s', 14);
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">tables in the query <input type="range" min="2" max="16" value="${st.n}" id="op-n"><b id="op-nv">${st.n}</b></label>`, 'bottom');
          o.querySelector('#op-n').addEventListener('input', e => { st.n = +e.target.value; o.querySelector('#op-nv').textContent = st.n; draw(); api.refresh(); if (st.n === 12) api.toast('12 tables: PostgreSQL stops exhaustive search here (<code>geqo_threshold</code>)'); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.pick = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => {
          const p = ORDERS[st.pick], o = p.o, r = k => RELS[k], lines = [D.sql('SELECT count(*) FROM customers c'), D.sql('  JOIN orders o   ON o.cust_id = c.id'), D.sql('  JOIN items i    ON i.order_id = o.id'), D.sql('  JOIN products p ON i.prod_id = p.id'), D.sql("WHERE c.country = 'NZ' AND p.category = 'books';"), '', C(`-- plan shape for order ${o.join(' ')}:`)];
          const j = (d, t) => ' '.repeat(d * 4) + (d ? '->  ' : '') + t;
          lines.push(D.esc(j(0, `${p.steps[2].x ? 'Nested Loop' : 'Hash Join'}  (rows=${Math.round(p.steps[2].sz)})`)), D.esc(j(1, `${p.steps[1].x ? 'Nested Loop' : 'Hash Join'}  (rows=${Math.round(p.steps[1].sz)})`)), D.esc(j(2, `${p.steps[0].x ? 'Nested Loop' : 'Hash Join'}  (rows=${Math.round(p.steps[0].sz)})`)));
          [0, 1].forEach(i => lines.push(D.esc(j(3, `Seq Scan on ${r(o[i]).name} ${r(o[i]).a}`))));
          lines.push(D.esc(j(2, `Seq Scan on ${r(o[2]).name} ${r(o[2]).a}`)), D.esc(j(1, `Seq Scan on ${r(o[3]).name} ${r(o[3]).a}`)), '', D.sql('SHOW join_collapse_limit;  -- 8'), D.sql('SHOW geqo_threshold;      -- 12'));
          return { title: 'The query', lines, hl: [7] };
        },
        panel: st => ({ title: 'Search space', rows: [{ k: 'Tables', v: st.n }, { k: 'Left-deep orders', sub: 'n!', v: D.big(fact(st.n)) }, { k: 'Bushy trees', sub: '(2n−2)!/(n−1)!', v: D.big(bushy(st.n)), hl: true }, { k: 'Best ÷ worst (4 tables)', v: '1 : ' + D.big(ORDERS[23].cost / ORDERS[0].cost) }], foot: 'Cost here is C<sub>out</sub>: the total rows produced by every join. It is a classic textbook measure; real optimizers add I/O and CPU terms.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Dynamic programming', tag: 'Play',
        body: `<p>IBM's <b>System R</b> (Selinger et al., 1979) avoided checking every plan. It finds the best plan for each <b>subset</b> of tables, from pairs upward, and builds bigger plans only from the best smaller ones. Bad sub-plans are thrown away early.</p>
               <p>Step through it. Toggle cross products to prune more.</p>`,
        note: ['Still in use', 'PostgreSQL\'s <code>standard_join_search</code> is this same bottom-up search. With 12 or more FROM items it switches to a genetic algorithm (GEQO).'],
        scene(api) {
          const st = api.st; let tmr = null; let EV = dpEvents(st.noCross);
          const draw = () => {
            const e = EV[Math.min(st.ev, EV.length - 1)], memo = e.memo;
            let s = '';
            const rowsY = [24, 112, 200, 288], perLv = [1, 2, 3, 4].map(n => Array.from({ length: 15 }, (_, i) => i + 1).filter(m => members(m).length === n));
            perLv.forEach((ms, li) => {
              s += T(16, rowsY[li] + 40, ['1 table', '2 tables', '3 tables', 'all 4'][li], 'bb-s', 'start');
              const w = li === 1 ? 84 : 120, gap = li === 1 ? 6 : 12, tot = ms.length * w + (ms.length - 1) * gap, x0 = 80 + (548 - tot) / 2;
              ms.forEach((m, i) => {
                const x = x0 + i * (w + gap), y = rowsY[li], best = memo[m], cur = e.S === m, part = e.Lm === m || e.Rm === m, dead = st.noCross && !connected(m);
                const cls = cur ? 'on' : part ? 'acc' : best ? (li === 3 && e.kind === 'done' ? 'ok' : '') : dead ? 'ghost' : 'alt';
                s += R(x, y, w, 70, cls, 9) + T(x + w / 2, y + 18, '{' + members(m).join(',') + '}', 'bb-b', 'middle', 'style="font-size:12.5px"');
                if (best) s += T(x + w / 2, y + 36, li ? 'cost ' + D.big(best.cost) : D.big(RELS[members(m)[0]].card) + ' rows', 'bb-m', 'middle', 'style="font-size:10.5px"') + (li ? T(x + w / 2, y + 54, D.esc(planStr(memo, m).replace(/^\((.*)\)$/, '$1')), 'bb-s', 'middle', 'style="font-size:9.5px"') : '');
                else s += T(x + w / 2, y + 44, dead ? 'no join edge' : '?', 'bb-s', 'middle', 'style="font-size:9.5px"');
              });
            });
            // explanation bar
            let msg = '';
            if (e.kind === 'init') msg = 'Start: the best plan for a single table is just scanning it.';
            else if (e.kind === 'try') msg = `{${members(e.S).join(',')}} = best{${label(e.Lm)}} ⋈ best{${label(e.Rm)}}: ${D.big(memo[e.Lm].cost)} + ${D.big(memo[e.Rm].cost)} + ${D.big(sizeOf(e.S))} rows = ${D.big(e.cost)}${e.cross ? ' (cross product!)' : ''} → ${e.better ? 'new best, keep it' : 'worse, discard'}`;
            else if (e.kind === 'skip') msg = `${label(e.Lm)} and ${label(e.Rm)} share no join condition: skip this cross product.`;
            else if (e.kind === 'skipS') msg = `{${members(e.S).join(',')}} has no join edges connecting it: never build it.`;
            else msg = `Done. Best plan: ${planStr(memo, 15)} with cost ${D.big(memo[15].cost)}.`;
            s += R(16, 376, 608, 70, e.kind === 'done' ? 'ok' : e.kind === 'try' && e.better ? 'on' : 'alt', 10);
            s += T(30, 398, `${st.ev + 1} / ${EV.length}`, 'bb-s', 'start') + D.para(30, 418, msg, 92, 'bb-t', 16);
            api.svg(SVG(640, 520, s));
          };
          const stop = () => { clearInterval(tmr); tmr = null; };
          const o = api.overlay(`<button class="sbtn" data-a="back">◀</button><button class="sbtn pri" data-a="next">Step ▶</button><button class="sbtn" data-a="play">⏵ Auto</button><button class="sbtn" data-a="reset">Reset</button><button class="sbtn ${st.noCross ? 'bb-sel' : ''}" data-a="x">skip cross products</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'next') { stop(); st.ev = Math.min(EV.length - 1, st.ev + 1); if (st.ev === EV.length - 1) api.toast('Best plan found without trying all 120 trees'); }
            if (a === 'back') { stop(); st.ev = Math.max(0, st.ev - 1); }
            if (a === 'reset') { stop(); st.ev = 0; }
            if (a === 'x') { stop(); st.noCross = !st.noCross; e.target.classList.toggle('bb-sel', st.noCross); EV = dpEvents(st.noCross); st.ev = 0; }
            if (a === 'play') { if (tmr) stop(); else { if (st.ev >= EV.length - 1) st.ev = 0; tmr = setInterval(() => { st.ev++; draw(); api.refresh(); if (st.ev >= EV.length - 1) stop(); }, 700); } }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => { const EV = dpEvents(st.noCross), e = EV[Math.min(st.ev, EV.length - 1)]; const hl = { init: [1], try: [7, 8], skip: [6], skipS: [4], done: [10] }[e.kind];
          return { title: 'Join enumeration (pseudocode)', lines: [C('-- best[S] = cheapest plan joining exactly the tables in S'), K('for') + ' t ' + K('in') + ' tables: best[{t}] = scan(t)', K('for') + ' size ' + K('in') + ' 2..n:', '  ' + K('for') + ' S ' + K('in') + ' subsets(tables, size):', '    ' + K('if') + ' skip_cross ' + K('and not') + ' connected(S): ' + K('continue'), '    ' + K('for') + ' L ' + K('in') + ' proper_subsets(S): R = S - L', '      ' + K('if') + ' skip_cross ' + K('and not') + ' joinable(L, R): ' + K('continue'), '      c = cost(best[L]) + cost(best[R]) + rows(S)', '      ' + K('if') + ' c < cost(best[S]): best[S] = join(best[L], best[R])', '', K('return') + ' best[all tables]'], hl }; },
        panel: st => { const EV = dpEvents(st.noCross), tries = EV.filter(e => e.kind === 'try').length; return { title: 'Work done', rows: [{ k: 'Splits costed', v: tries, hl: true }, { k: 'Skipped (cross products)', v: EV.filter(e => e.kind === 'skip' || e.kind === 'skipS').length }, { k: 'Brute force', sub: 'all bushy trees', v: 120 }, { k: 'Grows like', sub: 'DP vs brute force', v: '3ⁿ vs n!' }], foot: 'For 10 tables: 3¹⁰ ≈ 59,000 vs 17.6 billion bushy trees. Original System R only built left-deep trees to shrink the space further.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Histograms estimate ranges', tag: 'Play',
        body: `<p>Every cost depends on <b>how many rows</b> a filter keeps. For ranges, <code>ANALYZE</code> stores an <b>equi-depth histogram</b>: bucket boundaries chosen so each bucket holds the same number of rows. Inside a bucket, the planner assumes values are spread evenly.</p>
               <p>Drag the range. Very common values (here prices like 19.99) go in a separate <b>MCV</b> list.</p>`,
        note: ['Bucket count', '<code>default_statistics_target = 100</code> gives up to 100 buckets and 100 MCVs per column. Raise it per column with <code>ALTER TABLE … SET STATISTICS</code> when estimates are off.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = buildStats(st.B, st.mcv), X0 = 50, X1 = 610, Y0 = 62, Y1 = 280, MAXV = 200, YM = 0.028;
            const xs = v => X0 + v / MAXV * (X1 - X0), ys = d => Y1 - Math.min(1, d / YM) * (Y1 - Y0);
            let s = T(16, 24, '10,000 order amounts · grey = real data · teal = what the histogram assumes', 'bb-s', 'start');
            // range shading
            s += `<rect x="${xs(st.lo)}" y="${Y0 - 14}" width="${xs(st.hi) - xs(st.lo)}" height="${Y1 - Y0 + 14}" style="fill:var(--on-soft)"/>`;
            // real distribution
            const bins = new Array(100).fill(0); AMOUNTS.forEach(v => { bins[Math.min(99, Math.floor(v / 2))]++; });
            bins.forEach((c, i) => { const d = c / 10000 / 2, y = ys(d); s += `<rect x="${xs(i * 2) + 0.4}" y="${y}" width="${(X1 - X0) / 100 - 0.8}" height="${Y1 - y}" style="fill:var(--ink3);opacity:.55"/>`; if (d > YM) s += T(xs(i * 2 + 1), Y0 - 18, '▲', 'bb-s'); });
            // histogram buckets
            for (let i = 0; i < S.B; i++) { const a = S.bounds[i], z = S.bounds[i + 1], w = Math.max(0.01, z - a), d = S.histFrac / S.B / w, y = ys(d); s += `<rect x="${xs(a)}" y="${y}" width="${Math.max(0.5, xs(z) - xs(a))}" height="${Y1 - y}" style="fill:var(--accent);fill-opacity:.18;stroke:var(--accent);stroke-width:1.2"/>`; }
            // MCV spikes
            S.mcv.slice().sort((a, b) => a[0] - b[0]).forEach(([v, f], i) => { s += L(xs(v), Y1, xs(v), Y0 - 4, 'on') + `<circle cx="${xs(v)}" cy="${Y0 - 4}" r="4" style="fill:var(--on)"/>` + R(xs(v) + 4, Y0 + 2 + i * 16, 84, 14, 'on', 3, 'style="stroke:none"') + T(xs(v) + 8, Y0 + 13 + i * 16, `MCV ${v}: ${(f * 100).toFixed(1)}%`, 'bb-s', 'start', 'style="font-size:9.5px;fill:var(--ink)"'); });
            s += L(X0, Y1, X1, Y1);
            [0, 25, 50, 75, 100, 125, 150, 175, 200].forEach(v => { s += L(xs(v), Y1, xs(v), Y1 + 4) + T(xs(v), Y1 + 16, '$' + v, 'bb-s'); });
            s += L(xs(st.lo), Y0 - 14, xs(st.lo), Y1, 'on') + L(xs(st.hi), Y0 - 14, xs(st.hi), Y1, 'on');
            // estimate vs actual
            const e = estRange(S, st.lo, st.hi), est = Math.round(e.sel * 10000), act = actualRange(st.lo, st.hi), qe = Math.max(est, 1) / Math.max(act, 1), qerr = qe >= 1 ? qe : 1 / qe;
            const bx = 140, bw = 420, mx = Math.max(est, act, 1);
            s += T(16, 326, `WHERE amount BETWEEN ${st.lo} AND ${st.hi}`, 'bb-b', 'start');
            s += T(130, 354, 'estimated', 'bb-s', 'end') + R(bx, 343, bw * est / mx, 16, 'full', 4) + T(bx + bw * est / mx + 6, 355, D.num(est), 'bb-m', 'start');
            s += T(130, 378, 'actual', 'bb-s', 'end') + R(bx, 367, bw * act / mx, 16, 'hot', 4) + T(bx + bw * act / mx + 6, 379, D.num(act), 'bb-m', 'start');
            s += T(16, 404, `MCV part ${(e.mcvPart * 100).toFixed(1)}% + histogram part ${(S.histFrac * e.h * 100).toFixed(1)}%   ·   off by ${qerr.toFixed(2)}×`, qerr > 1.5 ? 'bb-x' : 'bb-g', 'start');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">from <input type="range" min="0" max="200" value="${st.lo}" id="op-lo"><b id="op-lov">$${st.lo}</b></label><label class="slider bb-sl">to <input type="range" min="0" max="200" value="${st.hi}" id="op-hi"><b id="op-hiv">$${st.hi}</b></label>` + D.btns([[5, '5'], [10, '10'], [20, '20'], [100, '100']], st.B, 'b') + `<button class="sbtn bb-chip ${st.mcv ? 'bb-sel' : ''}" data-a="mcv">MCV list</button>`, 'bottom');
          const sync = () => { if (st.lo > st.hi) [st.lo, st.hi] = [st.hi, st.lo]; o.querySelector('#op-lov').textContent = '$' + st.lo; o.querySelector('#op-hiv').textContent = '$' + st.hi; draw(); api.refresh(); };
          o.querySelector('#op-lo').addEventListener('input', e => { st.lo = +e.target.value; sync(); });
          o.querySelector('#op-hi').addEventListener('input', e => { st.hi = +e.target.value; sync(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.b) { st.B = +b.dataset.b; D.selBtn(o, 'b', st.B); } if (b.dataset.a === 'mcv') { st.mcv = !st.mcv; b.classList.toggle('bb-sel', st.mcv); if (!st.mcv) api.toast('Without MCVs the spikes squash buckets together'); } draw(); api.refresh(); });
          draw();
        },
        code: st => { const S = buildStats(st.B, st.mcv), b = S.bounds, show = b.length > 12 ? b.slice(0, 6).concat(['…'], b.slice(-3)) : b;
          return { title: 'pg_stats', lines: [D.sql('SELECT most_common_vals, most_common_freqs, histogram_bounds'), D.sql("  FROM pg_stats WHERE tablename = 'orders' AND attname = 'amount';"), '', C('-- most_common_vals'), S.mcv.length ? '{' + S.mcv.map(m => m[0]).join(',') + '}' : 'NULL', C('-- most_common_freqs'), S.mcv.length ? '{' + S.mcv.map(m => m[1].toFixed(4)).join(',') + '}' : 'NULL', C(`-- histogram_bounds (${st.B} buckets, ${st.B + 1} bounds)`), '{' + show.join(',') + '}', '', D.sql(`ALTER TABLE orders ALTER COLUMN amount SET STATISTICS ${st.B};`), D.sql('ANALYZE orders;')], hl: [8] }; },
        panel: st => { const S = buildStats(st.B, st.mcv), e = estRange(S, st.lo, st.hi), est = Math.round(e.sel * 10000), act = actualRange(st.lo, st.hi); return { title: 'Estimate', rows: [{ k: 'Estimated rows', v: D.num(est), hl: true }, { k: 'Actual rows', v: D.num(act) }, { k: 'Rows per bucket', v: D.num(S.histFrac * 10000 / S.B) }, { k: 'MCV share', v: (S.mcv.reduce((a, m) => a + m[1], 0) * 100).toFixed(1) + '%' }], foot: 'Same arithmetic as PostgreSQL\'s <code>ineq_histogram_selectivity</code>: whole buckets count fully, the edge buckets by linear interpolation.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'When columns are correlated', tag: 'Play',
        body: `<p>For <code>city = 'Paris' AND zip = '75001'</code> the planner multiplies the two selectivities. That is the <b>independence assumption</b>, and here it is false: the zip already tells you the city.</p>
               <p>Click any (city, zip) cell. Then try <code>CREATE STATISTICS</code>, PostgreSQL's <b>extended statistics</b>, and watch the estimate.</p>`,
        note: ['Why it matters', 'Under-estimates compound through joins. A plan built for 10 rows (nested loops) that meets 10,000 rows is how a 50 ms query becomes a 5 minute one.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const [c, z] = st.cz;
            let s = T(16, 22, `people: ${D.num(NP)} rows · cell colour = real row count · click a cell to query it`, 'bb-s', 'start');
            const gx = 96, gy = 44, cw = 26, ch = 34, mx = NP * 0.4 * 0.3;
            CITIES.forEach(([cn], ri) => { s += T(gx - 8, gy + ri * ch + 22, cn, 'bb-t', 'end'); });
            ZIPS.forEach((zr, ci) => {
              s += T(gx + ci * cw + cw / 2 + 4, gy + 4 * ch + 8, zr.z, 'bb-s', 'end', `transform="rotate(-60 ${gx + ci * cw + cw / 2 + 4} ${gy + 4 * ch + 8})" style="font-size:9.5px"`);
              CITIES.forEach(([cn], ri) => {
                const a = actualCZ(cn, zr.z), sel = cn === c && zr.z === z;
                s += `<g data-id="cz${ri}_${ci}"><rect x="${gx + ci * cw + 1}" y="${gy + ri * ch + 1}" width="${cw - 2}" height="${ch - 2}" rx="3" style="fill:${a ? `color-mix(in srgb,var(--accent) ${Math.round(18 + 82 * a / mx)}%,var(--panel))` : 'var(--panel2)'};stroke:${sel ? 'var(--on)' : 'var(--line)'};stroke-width:${sel ? 3 : 1}"/></g>`;
              });
            });
            // estimates for all three modes
            const act = actualCZ(c, z), modes = [['none', 'independence: N · P(city) · P(zip)'], ['dep', 'dependencies: N · P(zip) · (d + (1−d)·P(city))'], ['mcv', 'multivariate MCV list']];
            const lg = v => Math.max(0, Math.log10(Math.max(1, v))) / Math.log10(20000) * 300;
            s += T(16, 278, `WHERE city = '${c}' AND zip = '${z}'`, 'bb-b', 'start');
            modes.forEach(([m, d], i) => {
              const y = 296 + i * 40, e = Math.round(estCZ(m, c, z)), on = st.czMode === m, off = Math.max(e, 1) / Math.max(act, 1), q = off >= 1 ? off : 1 / off;
              s += `<g data-id="m${m}">` + R(16, y, 608, 34, on ? 'on' : 'alt', 8) + T(28, y + 14, d, 'bb-s', 'start') + R(28, y + 19, lg(e), 9, 'full', 2) + T(34 + lg(e), y + 28, D.num(e) + (act || e > 1 ? '' : ''), 'bb-m', 'start', 'style="font-size:10.5px"') + T(612, y + 22, q < 1.05 ? '✓ exact' : `off ${q > 1e4 ? D.big(q) : q.toFixed(1)}×`, q < 1.5 ? 'bb-g' : 'bb-x', 'end') + '</g>';
            });
            const y = 418; s += R(16, y, 608, 30, 'dark', 8) + T(28, y + 20, 'actual rows', 'bb-w', 'start') + R(130, y + 10, lg(act), 10, 'hot', 2) + T(136 + lg(act), y + 20, D.num(act), 'bb-w', 'start');
            if (!act) s += T(612, y + 20, 'no such pair exists', 'bb-w', 'end');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(D.btns([['none', 'no extended stats'], ['dep', '(dependencies)'], ['mcv', '(mcv)']], st.czMode, 'm'), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.czMode = b.dataset.m; D.selBtn(o, 'm', st.czMode); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => {
            const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id;
            if (id.startsWith('cz')) { const [ri, ci] = id.slice(2).split('_').map(Number); st.cz = [CITIES[ri][0], ZIPS[ci].z]; if (!actualCZ(...st.cz) && st.czMode === 'dep') api.toast('Dependencies still guess thousands: they cannot see that this pair never occurs'); }
            else { st.czMode = id.slice(1); D.selBtn(o, 'm', st.czMode); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const [c, z] = st.cz, e = Math.round(estCZ(st.czMode, c, z)), a = actualCZ(c, z);
          return { title: 'Extended statistics (PostgreSQL 12+ for mcv)', lines: [D.sql('CREATE STATISTICS people_city_zip (dependencies, mcv)'), D.sql('  ON city, zip FROM people;'), D.sql('ANALYZE people;'), '', D.sql(`EXPLAIN ANALYZE SELECT * FROM people`), D.sql(`  WHERE city = '${c}' AND zip = '${z}';`), '', D.esc(`Seq Scan on people  (cost=0.00..2137.00 rows=${Math.max(1, e)} width=40)`), D.esc(`  (actual rows=${a} loops=1)`), '', C('-- dependencies: zip → city has degree 1.00'), D.sql('SELECT dependencies FROM pg_stats_ext;'), '{"2 => 1": 1.000000}'], hl: [7] }; },
        panel: st => { const [c, z] = st.cz; return { title: 'Selectivities', rows: [{ k: `P(city = ${c})`, v: pCity(c).toFixed(2) }, { k: `P(zip = ${z})`, v: pZip(z).toFixed(3) }, { k: 'Product (independent)', v: (pCity(c) * pZip(z)).toFixed(4) }, { k: 'Real P(both)', v: (actualCZ(c, z) / NP).toFixed(4), hl: true }], foot: 'Functional dependencies help when the pair is consistent, but cannot tell that Paris + 69001 never happens. The multivariate MCV list stores real pair frequencies, so it can.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Rewrite before you cost', tag: 'Play',
        body: `<p>Before searching join orders, the optimizer <b>rewrites</b> the query into an equivalent, cheaper shape. <b>Predicate pushdown</b> moves filters as close to the scans as possible, so fewer rows ever reach a join.</p>
               <p>Switch the rules on one by one and watch the rows flowing through the plan shrink.</p>`,
        note: ['Rules vs costs', 'Rewrites that always help (folding, pushdown) are applied without costing. Choices that depend on the data (join order, which index) are left to the cost-based search.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const t = rwTree(st.rw);
            let s = '';
            // layout: leaves get x slots, depth gives y
            const nodes = []; let slot = 0;
            const lay = (n, d) => { if (!n.kids) { n.x = slot++; } else { n.kids.forEach(k => lay(k, d + 1)); n.x = n.kids.reduce((a, k) => a + k.x, 0) / n.kids.length; } n.dep = d; nodes.push(n); };
            lay(t.root, 0);
            const maxD = Math.max(...nodes.map(n => n.dep)), W = 600, sx = i => 20 + (i + 0.5) * W / slot, sy = d => 30 + d * (330 / Math.max(maxD, 1));
            const lw = r => 1 + Math.min(10, Math.log10(Math.max(1, r)) * 1.6);
            nodes.forEach(n => (n.kids || []).forEach(k => { s += `<line x1="${sx(n.x)}" y1="${sy(n.dep) + 18}" x2="${sx(k.x)}" y2="${sy(k.dep) - 18}" style="stroke:${k.rows >= 1e5 ? 'var(--bad)' : 'var(--accent)'};stroke-width:${lw(k.rows)};stroke-linecap:round;opacity:.75"/>` + T((sx(n.x) + sx(k.x)) / 2 + 8, (sy(n.dep) + sy(k.dep)) / 2 + 4, D.big(k.rows), 'bb-m', 'start', 'style="font-size:10.5px"'); }));
            nodes.forEach(n => {
              const x = sx(n.x), y = sy(n.dep), w = 150;
              s += `<g class="${n.pushed || n.hot ? 'bb-pop' : ''}">` + R(x - w / 2, y - 18, w, 36, n.n === 'Filter' ? (n.sub ? 'bad' : 'on') : n.pushed || n.hot ? 'ok' : n.n === 'Result' ? 'full' : 'acc', 8) + T(x, y - 3, n.n, n.n === 'Result' ? 'bb-wb' : 'bb-b', 'middle', 'style="font-size:12px"') + T(x, y + 11, D.esc(n.d.length > 24 ? n.d.slice(0, 23) + '…' : n.d), n.n === 'Result' ? 'bb-w' : 'bb-s', 'middle', 'style="font-size:9.5px"') + '</g>';
            });
            s += R(16, 392, 608, 58, 'alt', 10) + T(30, 414, 'rows touched', 'bb-s', 'start') + T(30, 438, D.big(t.work), t.work > 1e7 ? 'bb-x' : 'bb-g', 'start', 'style="font-size:20px"');
            s += T(190, 414, t.subRows ? `incl. ${D.big(t.subRows)} rows scanned by the SubPlan` : 'no per-row subquery any more', 'bb-s', 'start');
            s += T(190, 434, `10 * 10 evaluated ${t.mults === 1 ? 'once, at plan time' : D.big(t.mults) + ' times'}`, 'bb-s', 'start');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(RW.map(([k, n]) => `<button class="sbtn bb-chip ${st.rw[k] ? 'bb-sel' : ''}" data-r="${k}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.r; st.rw[k] = !st.rw[k]; b.classList.toggle('bb-sel', st.rw[k]); if (st.rw[k]) api.toast(RWWHY[k]); draw(); api.refresh(); });
          draw();
        },
        code: st => { const f = st.rw; return { title: 'The query', lines: [D.sql('SELECT o.id, o.amount'), D.sql('FROM orders o'), D.sql('JOIN customers c ON c.id = o.cust_id'), f.elim ? C('-- LEFT JOIN regions r … removed (r.id is unique, r unused)') : D.sql('LEFT JOIN regions r ON r.id = c.region_id'), D.sql("WHERE c.country = 'NZ'"), D.sql(`  AND o.amount > ${f.fold ? '100' : '10 * 10'}`), D.sql('  AND EXISTS (SELECT 1 FROM returns r2'), D.sql('              WHERE r2.order_id = o.id);'), '', C('-- PostgreSQL applies all four automatically.'), C('-- See the result with EXPLAIN; compare'), C('-- with SET enable_hashjoin = off; etc.')], hl: [f.elim ? 3 : -1, f.fold ? 5 : -1, f.push ? 4 : -1, f.unnest ? 6 : -1].filter(x => x >= 0) }; },
        panel: st => { const t = rwTree(st.rw), base = rwTree({}).work; return { title: 'Effect', rows: RW.map(([k, n]) => ({ k: n, v: st.rw[k] ? 'on' : 'off', hl: st.rw[k] })).concat([{ k: 'Speed-up', sub: 'rows touched', v: (base / t.work).toFixed(0) + '×' }]), foot: 'Row counts are computed from the table sizes in the query (1M orders, 10k customers, 200 in NZ, 20k returns).' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Why optimizers still fail', tag: 'Deep dive',
        body: `<p>Each estimate is a little wrong, and errors <b>multiply</b> through joins. Leis et al. (<i>How Good Are Query Optimizers, Really?</i>, VLDB 2015) found estimates off by orders of magnitude on real data. Fixes: <b>plan hints</b> that pin a choice, and <b>adaptive execution</b> that changes the plan mid-query.</p>
               <p>Left: compound the error. Right: slide the real row count past the estimate.</p>`,
        note: ['Adaptive in the wild', 'SQL Server 2017 added Adaptive Joins (picks hash or nested loop after counting rows). Oracle 12c added adaptive plans. PostgreSQL has neither built in; the <code>pg_hint_plan</code> extension adds hints.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const res = compound(st.err, st.seed);
            let s = T(20, 22, `q-error after k joins (each ×${st.err} off)`, 'bb-b', 'start');
            const X0 = 50, X1 = 300, Y0 = 40, Y1 = 300, xk = k => X0 + (k - 1) / 7 * (X1 - X0), yq = q => Y1 - Math.min(1, Math.log10(q) / 6) * (Y1 - Y0);
            [1, 10, 100, 1e3, 1e4, 1e5, 1e6].forEach(q => { s += L(X0, yq(q), X1, yq(q), 'thin') + T(X0 - 6, yq(q) + 4, q >= 1e3 ? D.big(q) : q, 'bb-s', 'end'); });
            for (let k = 1; k <= 8; k++) s += T(xk(k), Y1 + 16, k, 'bb-s');
            s += T((X0 + X1) / 2, Y1 + 32, 'joins in the query', 'bb-s');
            s += `<polyline points="${res.map(r => xk(r.k) + ',' + yq(r.p95)).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:3"/><polyline points="${res.map(r => xk(r.k) + ',' + yq(r.med)).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:3"/>`;
            res.forEach(r => { s += `<circle cx="${xk(r.k)}" cy="${yq(r.p95)}" r="3.5" style="fill:var(--bad)"/><circle cx="${xk(r.k)}" cy="${yq(r.med)}" r="3.5" style="fill:var(--accent)"/>`; });
            s += T(X0 + 6, Y0 + 12, '95th percentile', 'bb-x', 'start', 'style="font-size:11px"') + T(X0 + 6, Y0 + 28, 'median', 'bb-a', 'start', 'style="font-size:11px"');
            s += T(20, 360, `8 joins: median ${D.big(res[7].med)}×, worst 5% ≥ ${D.big(res[7].p95)}× off`, 'bb-s', 'start');
            // adaptive join chart
            const A0 = 360, A1 = 620, B0 = 40, B1 = 300, lo = 1, hi = 6, xa = n => A0 + (Math.log10(n) - lo) / (hi - lo) * (A1 - A0), ya = ms => B1 - Math.min(1, Math.log10(Math.max(0.1, ms) * 10) / 5) * (B1 - B0);
            s += T(A0 - 10, 22, 'estimate 100 rows → Nested Loop chosen', 'bb-b', 'start');
            [0.1, 1, 10, 100, 1000, 10000].forEach(ms => { s += L(A0, ya(ms), A1, ya(ms), 'thin') + T(A0 - 4, ya(ms) + 4, ms >= 1000 ? ms / 1000 + 's' : ms + 'ms', 'bb-s', 'end'); });
            [10, 100, 1e3, 1e4, 1e5, 1e6].forEach(n => { s += T(xa(n), B1 + 16, D.big(n), 'bb-s'); });
            s += T((A0 + A1) / 2, B1 + 32, 'actual outer rows (log)', 'bb-s');
            const pts = f => { const a = []; for (let e = lo; e <= hi + 1e-9; e += 0.05) a.push(xa(Math.pow(10, e)) + ',' + ya(f(Math.pow(10, e)))); return a.join(' '); };
            s += `<polyline points="${pts(NL)}" style="fill:none;stroke:var(--bad);stroke-width:${st.hint ? 1.5 : 3};opacity:${st.hint ? .4 : 1}"/><polyline points="${pts(HJ)}" style="fill:none;stroke:var(--ink2);stroke-width:${st.hint ? 3 : 1.5}"/><polyline points="${pts(AJ)}" style="fill:none;stroke:var(--accent);stroke-width:3;stroke-dasharray:6 4"/>`;
            s += L(xa(100), B0, xa(100), B1, 'dash') + T(xa(100) + 4, B0 + 10, 'estimate', 'bb-s', 'start');
            const n = st.act, x = xa(n); s += L(x, B0, x, B1, 'on');
            const ys = [[NL(n), 'var(--bad)'], [HJ(n), 'var(--ink2)'], [AJ(n), 'var(--accent)']]; ys.forEach(([v, c]) => { s += `<circle cx="${x}" cy="${ya(v)}" r="5" style="fill:${c}"/>`; });
            const leg = [['Nested Loop (static plan)', 'bb-x', NL(n)], ['Hash Join (hinted)', 'bb-t', HJ(n)], ['Adaptive join', 'bb-a', AJ(n)]];
            leg.forEach(([t, c, v], i) => { s += T(A0 - 10, 360 + i * 22, t, c, 'start') + T(A1, 360 + i * 22, v >= 1000 ? (v / 1000).toFixed(1) + ' s' : v.toFixed(1) + ' ms', 'bb-m', 'end'); });
            s += T(A0 - 10, 436, st.hint ? 'hint on: the planner must use the hash join' : 'hint off: the planner trusts its estimate', 'bb-s', 'start');
            s += T(20, 384, 'timings on the right are illustrative', 'bb-s', 'start', 'style="font-style:italic"');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">error per join ×<input type="range" min="1.2" max="6" step="0.1" value="${st.err}" id="op-e"><b id="op-ev">${st.err}</b></label><button class="sbtn bb-chip" data-a="roll">re-roll</button><label class="slider bb-sl">actual rows <input type="range" min="1" max="6" step="0.05" value="${Math.log10(st.act)}" id="op-a"><b id="op-av">${D.big(st.act)}</b></label><button class="sbtn bb-chip ${st.hint ? 'bb-sel' : ''}" data-a="hint">hint: HashJoin</button>`, 'bottom');
          o.querySelector('#op-e').addEventListener('input', e => { st.err = +e.target.value; o.querySelector('#op-ev').textContent = st.err; draw(); api.refresh(); });
          o.querySelector('#op-a').addEventListener('input', e => { st.act = Math.round(Math.pow(10, +e.target.value)); o.querySelector('#op-av').textContent = D.big(st.act); draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'roll') st.seed++; if (b.dataset.a === 'hint') { st.hint = !st.hint; b.classList.toggle('bb-sel', st.hint); } draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Pinning a plan', lines: [C('-- PostgreSQL + pg_hint_plan extension'), D.esc('/*+ Leading((c o)) HashJoin(c o) */'), D.sql('SELECT * FROM customers c JOIN orders o ON o.cust_id = c.id'), D.sql("WHERE c.signup > now() - interval '1 day';"), '', C('-- Oracle'), D.esc('SELECT /*+ LEADING(c o) USE_HASH(o) */ ...'), '', C('-- SQL Server'), D.sql('SELECT ... OPTION (HASH JOIN);'), '', C('-- or fix the cause instead:'), D.sql('ANALYZE customers;'), D.sql('CREATE STATISTICS ... ON col_a, col_b FROM t;')], hl: st.hint ? [1] : [12] }),
        panel: st => ({ title: 'At ' + D.big(st.act) + ' rows', rows: [{ k: 'Nested Loop', v: NL(st.act).toFixed(1) + ' ms', hl: !st.hint }, { k: 'Hash Join', v: HJ(st.act).toFixed(1) + ' ms', hl: st.hint }, { k: 'Adaptive', sub: `switches at ${D.num(TH)} rows`, v: AJ(st.act).toFixed(1) + ' ms' }, { k: 'Estimate off by', v: (Math.max(st.act, 100) / Math.min(st.act, 100)).toFixed(0) + '×' }], foot: 'A hint fixes one query forever, even after the data changes and the hint becomes wrong. Fixing statistics is usually the better first move.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The optimizer rewrites the query, estimates rows from <b>statistics</b>, and searches join orders with <b>dynamic programming</b>. Bad estimates are the usual cause of bad plans. Click a predicate to see which statistic it uses.</p>
               <p>Next: two queries touching the same rows at once. Transactions.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            RECAP.forEach((r, i) => { const y = 16 + i * 52; s += `<g data-id="rc${i}">` + R(16, y, 608, 44, st.rc === i ? 'on' : 'alt', 9) + T(30, y + 27, D.esc(r.q), 'bb-m', 'start', 'style="font-size:12.5px"') + T(610, y + 27, r.ok ? '✓' : '⚠', r.ok ? 'bb-g' : 'bb-x', 'end', 'style="font-size:16px"') + '</g>'; });
            const r = RECAP[st.rc];
            s += `<g class="bb-pop">` + R(16, 290, 608, 150, 'acc', 12) + T(34, 320, 'statistic used', 'bb-s', 'start') + T(34, 344, D.esc(r.stat), 'bb-b', 'start', 'style="font-size:16px"') + T(34, 380, 'how the estimate is made', 'bb-s', 'start') + D.para(34, 402, r.est, 70, 'bb-t', 18) + '</g>';
            api.svg(SVG(640, 470, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.rc = +g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Inspect the estimate', lines: [D.sql('EXPLAIN SELECT * FROM t ' + RECAP[st.rc].q + ';'), '', C('-- the numbers behind it'), D.sql('SELECT null_frac, n_distinct, most_common_vals,'), D.sql('       histogram_bounds, correlation'), D.sql("  FROM pg_stats WHERE tablename = 't';")], hl: [0] }),
        quiz: [
          { q: 'Why does System R-style dynamic programming beat trying every join order?', o: ['It uses more memory to cache query results', 'It keeps only the best plan for each subset of tables and builds on those', 'It ignores join order entirely'], a: 1, why: 'Optimal sub-plans are reused, so work grows roughly like 3ⁿ instead of n!.' },
          { q: 'city and zip are strongly correlated. What does the planner do by default with city = X AND zip = Y?', o: ['Multiplies the two selectivities, usually under-estimating', 'Uses the smaller selectivity', 'Scans the table to count'], a: 0, why: 'The independence assumption multiplies. CREATE STATISTICS (dependencies, mcv) fixes it.' },
          { q: 'What does predicate pushdown do?', o: ['Moves filters below joins, close to the scans', 'Pushes the query to a replica', 'Sorts the predicates alphabetically'], a: 0, why: 'Filtering early means fewer rows flow into joins and aggregates.' },
        ],
      },
    ],
  });
})();
