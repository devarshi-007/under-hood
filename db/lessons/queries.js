// Databases course · Query Planning & Execution
(() => {
  // ---- shared Databases-course helpers (guarded copy in every db lesson) ----
  window.DBK = window.DBK || (() => {
    const css = document.createElement('style'); css.id = 'dbk-css';
    css.textContent = `svg .db-t{fill:var(--ink);font:600 12px var(--sans)} svg .db-b{fill:var(--ink);font:800 14px var(--sans)} svg .db-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .db-s{fill:var(--ink2);font:600 11px var(--mono)} svg .db-m{fill:var(--ink);font:700 12px var(--mono)} svg .db-w{fill:#fff;font:700 12px var(--mono)} svg .db-wb{fill:#fff;font:800 13px var(--sans)}
      svg .db-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .db-r.alt{fill:var(--panel2)} svg .db-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .db-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .db-r.full{fill:var(--accent);stroke:var(--accent)} svg .db-r.hot{fill:var(--on);stroke:var(--on)}
      svg .db-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .db-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .db-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .db-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .db-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .db-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .db-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .db-l.acc{stroke:var(--accent);stroke-width:2.5} svg .db-l.on{stroke:var(--on);stroke-width:3} svg .db-l.bad{stroke:var(--bad);stroke-width:2.5} svg .db-l.thin{stroke-width:1;stroke:var(--line)}
      svg .db-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:db-flow .5s linear infinite} @keyframes db-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .db-r{stroke:var(--accent);stroke-width:2.5}
      svg .db-pop{animation:db-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes db-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .db-blink{animation:db-blink 1.1s infinite} @keyframes db-blink{50%{opacity:.35}}
      .db-sql{font:600 14px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;width:min(640px,100%);outline:none}
      .db-sql:focus{border-color:var(--accent)} .db-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.db-sel{background:var(--accent);border-color:var(--accent);color:#fff}`;
    if (!document.getElementById('dbk-css')) document.head.appendChild(css);
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="db-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="db-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="db-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="db-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="db-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'db-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="db-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    // simple SQL keyword highlighter for code-panel lines (input is plain text)
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|ORDER BY|GROUP BY|HAVING|JOIN|ON|AS|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|PRIMARY KEY|REFERENCES|BEGIN|COMMIT|ROLLBACK|LIMIT|DESC|ASC|COUNT|SUM|AVG|MIN|MAX|EXPLAIN|ANALYZE|USING|ISOLATION LEVEL|SET TRANSACTION|FOR UPDATE|NULL|INTEGER|TEXT|NUMERIC|SERIAL|DATE|BTREE|HASH)\b/g, '<span class="k">$1</span>');
    // draw a small table grid. cols: [name, ...]; rows: [[...], ...]; opts: {cw:[widths], rh, hl:Set(rowIdx), dim:Set, cls:(ri)=>cls, title, key:colIdx}
    D.table = (x, y, cols, rows, o = {}) => {
      const cw = o.cw || cols.map(() => 80), rh = o.rh || 24, W = cw.reduce((a, b) => a + b, 0);
      let s = '';
      if (o.title) s += D.T(x, y - 8, o.title, 'db-b', 'start');
      s += D.R(x, y, W, rh, 'dark', 6);
      let cx = x; cols.forEach((c, i) => { s += D.T(cx + 8, y + rh / 2 + 4, (o.key === i ? '🔑 ' : '') + c, 'db-w', 'start'); cx += cw[i]; });
      rows.forEach((r, ri) => {
        const yy = y + rh * (ri + 1), cls = o.cls ? o.cls(ri) : (o.hl && o.hl.has(ri) ? 'on' : ri % 2 ? 'alt' : '');
        s += `<g ${o.rid ? `data-id="${o.rid(ri)}"` : ''} ${o.dim && o.dim.has(ri) ? 'opacity=".35"' : ''}>` + D.R(x, yy, W, rh, cls, 0);
        cx = x; r.forEach((v, i) => { s += D.T(cx + 8, yy + rh / 2 + 4, D.esc(v === null ? 'NULL' : v), 'db-m', 'start'); cx += cw[i]; });
        s += '</g>';
      });
      return s;
    };
    return D;
  })();
  const D = window.DBK, { SVG, R, T, L, K, C, N, S } = D;
  if (!document.getElementById('qp-css')) {
    const css = document.createElement('style'); css.id = 'qp-css';
    css.textContent = `svg .qp-chip{stroke-width:1.2} svg .qp-dot{fill:var(--on);stroke:var(--stroke);stroke-width:1}
      svg .qp-curve{fill:none;stroke-width:3} svg .qp-curve.seq{stroke:var(--ink2)} svg .qp-curve.idx{stroke:var(--accent)}
      svg .qp-pg{fill:var(--panel);stroke:var(--line);stroke-width:.6} svg .qp-pg.hit{fill:var(--on);stroke:var(--on)} svg .qp-pg.all{fill:color-mix(in srgb,var(--ink3) 45%,var(--panel))}
      .qp-sl input{width:220px} .qp-sl b{min-width:64px;display:inline-block;text-align:right}`;
    document.head.appendChild(css);
  }
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const fmt = (x, d = 2) => Number(x).toFixed(d);
  const big = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : String(Math.round(n));

  // ───────── Step 1: the pipeline (a real little tokenizer + clause parser + catalog check) ─────────
  const KW = new Set(['SELECT', 'FROM', 'WHERE', 'JOIN', 'ON', 'AND', 'OR', 'NOT', 'ORDER', 'GROUP', 'BY', 'LIMIT', 'AS', 'DESC', 'ASC', 'INNER', 'LEFT', 'HAVING']);
  const FUNCS = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
  const CATALOG = { customers: { oid: 16384, cols: ['id', 'name', 'city'] }, orders: { oid: 16391, cols: ['id', 'cust_id', 'amount'] } };
  const PRESETS = [
    "SELECT name, city FROM customers WHERE city = 'London' ORDER BY name;",
    'SELECT c.name, o.amount FROM orders o JOIN customers c ON o.cust_id = c.id WHERE o.amount > 50;',
    'SELECT city, count(*) FROM customers GROUP BY city;',
    "SELECT name FROM custmers WHERE city = 'Oslo';",
  ];
  function tokenize(q) {
    const re = /\s*(?:(--[^\n]*)|('(?:[^']|'')*')|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<=|>=|<>|!=|[(),;*=<>.+\-\/]))/y, out = [];
    let m; re.lastIndex = 0;
    while (re.lastIndex < q.length) {
      const at = re.lastIndex; m = re.exec(q);
      if (!m) { if (q.slice(at).trim()) out.push({ ty: 'bad', v: q.slice(at).trim()[0] }); break; }
      if (m[1]) continue;
      if (m[2]) out.push({ ty: 'str', v: m[2] }); else if (m[3]) out.push({ ty: 'num', v: m[3] });
      else if (m[4]) out.push({ ty: KW.has(m[4].toUpperCase()) ? 'kw' : 'id', v: m[4] }); else if (m[5]) out.push({ ty: 'op', v: m[5] });
    }
    return out;
  }
  function analyse(q) {
    const toks = tokenize(q), r = { toks, err: null, clauses: [], tables: [], plan: [], cols: [] };
    const bad = toks.find(t => t.ty === 'bad'); if (bad) { r.err = `syntax error at or near "${D.esc(bad.v)}"`; r.errAt = 0; return r; }
    if (!toks.length) { r.err = 'empty query'; r.errAt = 0; return r; }
    if (toks[0].ty !== 'kw' || toks[0].v.toUpperCase() !== 'SELECT') { r.err = `syntax error at or near "${D.esc(toks[0].v)}"`; r.errAt = 0; return r; }
    // split into clauses
    const heads = { SELECT: 'target list', FROM: 'FROM', JOIN: 'JOIN', ON: 'join qual', WHERE: 'WHERE qual', GROUP: 'GROUP BY', ORDER: 'ORDER BY', LIMIT: 'LIMIT', HAVING: 'HAVING' };
    let cur = null;
    toks.forEach(t => {
      const U = t.v.toUpperCase();
      if (t.ty === 'kw' && heads[U] && !(U === 'ON' && !cur)) { cur = { k: U, label: heads[U], toks: [] }; r.clauses.push(cur); }
      else if (t.ty === 'kw' && (U === 'BY' || U === 'INNER' || U === 'LEFT')) { /* part of GROUP BY / ORDER BY / JOIN */ }
      else if (cur && t.v !== ';') cur.toks.push(t);
    });
    const has = k => r.clauses.find(c => c.k === k);
    if (!has('FROM')) { r.err = 'syntax error: SELECT without FROM (in this toy)'; r.errAt = 0; return r; }
    for (const c of r.clauses) if (!c.toks.length) { r.err = `syntax error at end of ${c.label}`; r.errAt = 0; return r; }
    // analyzer: resolve tables + aliases + columns against the catalog
    const alias = {};
    r.clauses.filter(c => c.k === 'FROM' || c.k === 'JOIN').forEach(c => {
      const ids = c.toks.filter(t => t.ty === 'id');
      for (let i = 0; i < ids.length; i++) {
        const name = ids[i].v.toLowerCase();
        if (CATALOG[name]) { r.tables.push(name); alias[name] = name; if (ids[i + 1] && !CATALOG[ids[i + 1].v.toLowerCase()]) { alias[ids[i + 1].v.toLowerCase()] = name; i++; } }
        else if (!r.err) { r.err = `relation "${D.esc(ids[i].v)}" does not exist`; r.errAt = 1; }
      }
    });
    if (r.err) return r;
    r.clauses.filter(c => !['FROM', 'JOIN', 'LIMIT'].includes(c.k)).forEach(c => c.toks.forEach((t, i) => {
      if (t.ty !== 'id' || r.err) return;
      const nx = c.toks[i + 1], pv = c.toks[i - 1];
      if (FUNCS.has(t.v.toUpperCase()) && nx && nx.v === '(') return;
      if (nx && nx.v === '.') { if (!alias[t.v.toLowerCase()]) { r.err = `missing FROM-clause entry for table "${D.esc(t.v)}"`; r.errAt = 1; } return; }
      const tabs = pv && pv.v === '.' ? [alias[c.toks[i - 2].v.toLowerCase()]] : r.tables;
      const own = tabs.filter(tb => tb && CATALOG[tb].cols.includes(t.v.toLowerCase()));
      if (!own.length) { r.err = `column "${D.esc(t.v)}" does not exist`; r.errAt = 1; }
      else r.cols.push(`${t.v} → ${own[0]}.${t.v.toLowerCase()}`);
    }));
    if (r.err) return r;
    // planner: build a plausible tree
    const txt = c => c ? c.toks.map(t => t.v).join(' ').replace(/ \. /g, '.').replace(/ \( /g, '(').replace(/\( \*/g, '(*').replace(/ \)/g, ')').replace(/ ,/g, ',') : '';
    const w = has('WHERE'), scans = r.tables.map((tb, i) => ({ n: `Seq Scan on ${tb}`, d: w && (r.tables.length === 1 || txt(w).includes(Object.keys(alias).find(a => alias[a] === tb && a !== tb) + '.')) ? 'Filter: ' + txt(w) : '' }));
    let tree = scans.length > 1 ? { n: 'Hash Join', d: 'Hash Cond: ' + txt(has('ON')), kids: [scans[0], { n: 'Hash', kids: [scans[1]] }] } : scans[0];
    if (has('GROUP')) tree = { n: 'HashAggregate', d: 'Group Key: ' + txt(has('GROUP')), kids: [tree] };
    if (has('ORDER')) tree = { n: 'Sort', d: 'Sort Key: ' + txt(has('ORDER')), kids: [tree] };
    if (has('LIMIT')) tree = { n: 'Limit', kids: [tree] };
    const walk = (t, dep) => { r.plan.push({ dep, n: t.n, d: t.d }); (t.kids || []).forEach(k => walk(k, dep + 1)); };
    walk(tree, 0);
    return r;
  }
  const planLines = plan => plan.flatMap(p => [(p.dep ? ' '.repeat(p.dep * 6 - 4) + '->  ' : '') + p.n].concat(p.d ? [' '.repeat(p.dep * 6 + 2) + p.d] : []));

  // ───────── Step 2: Volcano iterator over two tiny tables ─────────
  const CUST = [[1, 'Ada', 'London'], [2, 'Bo', 'Paris'], [3, 'Cy', 'London'], [4, 'Di', 'Oslo']];
  const ORD = [[101, 1, 30], [102, 2, 75], [103, 3, 20], [104, 1, 90], [105, 4, 15], [106, 3, 60], [107, 2, 40], [108, 1, 55]];
  const EVENTS = (() => {
    const ev = [], hash = {}, buf = [], out = [], rows = { scanC: 0, hash: 0, scanO: 0, join: 0, sort: 0 };
    const push = (at, msg, cur = '') => ev.push({ at, msg, cur, hash: { ...hash }, buf: buf.slice(), out: out.slice(), rows: { ...rows } });
    push('sort', 'The client asks the top node, <b>Sort</b>, for a row. Sort needs ALL its input first, so it calls next() on Hash Join.');
    push('join', 'Hash Join must <b>build</b> its hash table before it can probe. It calls next() on Hash.');
    CUST.forEach(c => {
      rows.scanC += c[2] === 'London' ? 1 : 0;
      if (c[2] === 'London') { push('scanC', `Seq Scan reads customers (${c.join(', ')}): Filter passes`, `(${c[0]}, ${c[1]})`); hash[c[0]] = c[1]; rows.hash++; push('hash', `Hash inserts key ${c[0]} → ${c[1]}`); }
      else push('scanC', `Seq Scan reads customers (${c.join(', ')}): Filter fails, row dropped`, `(${c[0]}, ${c[1]}) ✗`);
    });
    push('join', 'customers exhausted: hash table built with ' + Object.keys(hash).length + ' entries. Now <b>probe</b> with orders.');
    ORD.forEach(o => {
      rows.scanO++;
      if (hash[o[1]]) { rows.join++; buf.push([hash[o[1]], o[2]]); push('join', `orders ${o[0]} (cust ${o[1]}, $${o[2]}) → hash[${o[1]}] = ${hash[o[1]]}: match! Sort buffers (${hash[o[1]]}, ${o[2]})`, `${o[0]}: cust ${o[1]}`); }
      else push('scanO', `orders ${o[0]} (cust ${o[1]}, $${o[2]}) → hash[${o[1]}] is empty: no match`, `${o[0]}: cust ${o[1]} ✗`);
    });
    buf.sort((a, b) => b[1] - a[1]);
    push('sort', `Hash Join returns NULL (done). Sort sorts its ${buf.length} rows by amount DESC.`);
    while (buf.length) { out.push(buf.shift()); rows.sort++; push('sort', `Sort returns (${out[out.length - 1].join(', ')}) to the client`); }
    push('sort', 'Sort returns NULL: query complete. Every operator only ever answered <b>next()</b>.');
    return ev;
  })();
  const NODES = { sort: [180, 34, 'Sort', 'Key: amount DESC'], join: [180, 118, 'Hash Join', 'o.cust_id = c.id'], scanO: [95, 214, 'Seq Scan orders', ''], hash: [272, 214, 'Hash', ''], scanC: [272, 298, 'Seq Scan customers', "city = 'London'"] };
  const EXPLAIN2 = ['Sort  (rows=5)', '  Sort Key: o.amount DESC', '  ->  Hash Join  (rows=5)', '        Hash Cond: (o.cust_id = c.id)', '        ->  Seq Scan on orders o  (rows=8)', '        ->  Hash  (rows=2)', '              ->  Seq Scan on customers c  (rows=2)', "                    Filter: (city = 'London'::text)"];
  const EXL = { sort: [0, 1], join: [2, 3], scanO: [4], hash: [5], scanC: [6, 7] };

  // ───────── Step 3: PostgreSQL-style cost model ─────────
  const TB = { N: 100000, P: 1000, IP: 275 };
  function costs(sel, corr) {
    const k = Math.max(1, Math.round(sel * TB.N));
    const seq = TB.P * 1.0 + TB.N * 0.01 + TB.N * 0.0025;                      // seq_page_cost + cpu_tuple_cost + cpu_operator_cost
    const idxIO = Math.ceil(k * TB.IP / TB.N) * 4.0;                           // index leaf pages at random_page_cost
    const pf = corr ? Math.max(1, Math.ceil(sel * TB.P)) : TB.P * (1 - Math.pow(1 - 1 / TB.P, k)); // distinct heap pages touched
    const heapIO = corr ? 4.0 + (pf - 1) * 1.0 : pf * 4.0;                     // first page random, rest sequential if correlated
    const cpu = k * (0.005 + 0.0025) + k * 0.01;                               // cpu_index_tuple_cost + operator + cpu_tuple_cost
    return { k, seq, idx: 0.42 + idxIO + heapIO + cpu, pf: Math.round(pf), heapIO, idxIO, cpu };
  }
  const SELS = (() => { const a = []; for (let e = -4; e <= 0.0001; e += 0.05) a.push(Math.pow(10, e)); return a; })();

  // ───────── Step 4: three real join algorithms with operation counters ─────────
  function joinRace(n, m, sorted, seed) {
    const r = rng(seed), K = Math.max(4, Math.round(n * 0.9));
    const A = Array.from({ length: n }, () => 1 + Math.floor(r() * K)), B = Array.from({ length: m }, () => 1 + Math.floor(r() * K));
    // nested loop
    let nl = 0, nlMatch = 0; for (const a of A) for (const b of B) { nl++; if (a === b) nlMatch++; }
    // hash join: build on A (smaller), probe with B; count hash ops + in-bucket key comparisons
    let nb = 1; while (nb < n) nb *= 2; const buckets = Array.from({ length: nb }, () => []);
    const h = x => Math.imul(x, 2654435761) >>> 0;
    let hb = 0, hp = 0, hMatch = 0; A.forEach(a => { buckets[h(a) % nb].push(a); hb++; });
    B.forEach(b => { hp++; for (const a of buckets[h(b) % nb]) { hp++; if (a === b) hMatch++; } });
    // merge join: real merge sort (counting comparisons) then merge
    let sc = 0; const msort = arr => { if (arr.length < 2) return arr; const md = arr.length >> 1, x = msort(arr.slice(0, md)), y = msort(arr.slice(md)), o = []; let i = 0, j = 0; while (i < x.length && j < y.length) { sc++; o.push(x[i] <= y[j] ? x[i++] : y[j++]); } return o.concat(x.slice(i), y.slice(j)); };
    const SA = sorted ? A.slice().sort((a, b) => a - b) : msort(A), SB = sorted ? B.slice().sort((a, b) => a - b) : msort(B);
    if (sorted) sc = 0;
    let mc = 0, mMatch = 0, i = 0, j = 0;
    while (i < SA.length && j < SB.length) { mc++; if (SA[i] < SB[j]) i++; else if (SA[i] > SB[j]) j++; else { let j2 = j; while (j2 < SB.length && SB[j2] === SA[i]) { mc++; mMatch++; j2++; } i++; } }
    return [
      { id: 'nl', name: 'Nested Loop', node: 'Nested Loop', phases: [['compare every pair', nl]], total: nl, match: nlMatch, formula: `${n} × ${m}` },
      { id: 'hj', name: 'Hash Join', node: 'Hash Join', phases: [['build hash', hb], ['probe', hp]], total: hb + hp, match: hMatch, formula: `≈ ${n} + ${m}` },
      { id: 'mj', name: 'Merge Join', node: 'Merge Join', phases: (sorted ? [] : [['sort both', sc]]).concat([['merge', mc]]), total: sc + mc, match: mMatch, formula: sorted ? `≈ ${n} + ${m}` : `n log n + m log m` },
    ];
  }
  const SIZES = [[8, 10], [60, 80], [400, 600]];

  // ───────── Step 5: pg_stats, ANALYZE and estimates ─────────
  const CITY0 = [['London', 0.40], ['Paris', 0.25], ['Oslo', 0.10], ['Rome', 0.05]]; // + 200 small towns sharing 20%
  const NTOWNS = 200, BASE = 100000, LIMA = 300000;
  function trueFreq(city, loaded) { const tot = BASE + (loaded ? LIMA : 0); const c = CITY0.find(x => x[0] === city); const cnt = city === 'Lima' ? (loaded ? LIMA : 0) : city === 'Tromsø' ? BASE * 0.2 / NTOWNS : BASE * c[1]; return { cnt, tot }; }
  function analyzeSample(loaded, seed) {
    // ANALYZE reads a random sample of 300 × default_statistics_target(100) = 30,000 rows
    const r = rng(seed), tot = BASE + (loaded ? LIMA : 0), n = 30000, counts = {};
    for (let i = 0; i < n; i++) {
      let x = r() * tot, v;
      if (loaded && x >= BASE) v = 'Lima'; else { x = x / BASE; let acc = 0; v = null; for (const [c, f] of CITY0) { acc += f; if (x < acc) { v = c; break; } } if (!v) v = 'town' + Math.floor(r() * NTOWNS); }
      counts[v] = (counts[v] || 0) + 1;
    }
    const d = Object.keys(counts).length, f1 = Object.values(counts).filter(c => c === 1).length;
    const nd = Math.round(n * d / (n - f1 + f1 * n / tot));        // Haas–Stokes estimator, as in PostgreSQL's analyze.c
    const avg = n / d, mcv = Object.entries(counts).filter(([, c]) => c > avg * 1.25).sort((a, b) => b[1] - a[1]).slice(0, 100).map(([v, c]) => [v, c / n]);
    return { tot, nd, mcv, n };
  }
  function estimate(stats, city, reltuples) {
    const m = stats.mcv.find(x => x[0] === city);
    if (m) return { sel: m[1], how: 'MCV list' };
    const rest = 1 - stats.mcv.reduce((a, x) => a + x[1], 0);
    return { sel: rest / Math.max(1, stats.nd - stats.mcv.length), how: '(1 − Σ mcv) / (n_distinct − #mcv)' };
  }

  // ───────── Step 6: EXPLAIN ANALYZE output ─────────
  const EA = [
    'HashAggregate  (cost=1890.42..1892.92 rows=200 width=40) (actual time=31.204..31.251 rows=187 loops=1)',
    '  Group Key: c.name',
    '  Buffers: shared hit=1204 read=96',
    '  ->  Nested Loop  (cost=0.71..1840.42 rows=10000 width=16) (actual time=0.052..27.880 rows=9911 loops=1)',
    '        Buffers: shared hit=1204 read=96',
    '        ->  Index Scan using customers_city_idx on customers c  (cost=0.29..42.10 rows=200 width=12) (actual time=0.031..0.402 rows=187 loops=1)',
    "              Index Cond: (city = 'Oslo'::text)",
    '        ->  Index Scan using orders_customer_id_idx on orders o  (cost=0.42..8.49 rows=50 width=12) (actual time=0.010..0.131 rows=53 loops=187)',
    '              Index Cond: (customer_id = c.id)',
    'Planning Time: 0.412 ms',
    'Execution Time: 31.338 ms',
  ];
  const EAN = [
    { id: 'agg', l: [0, 1, 2], name: 'HashAggregate', est: 200, act: 187, loops: 1, t: 31.251, x: 300, y: 40, why: 'Groups rows by c.name in a hash table. Startup ≈ total (31.204..31.251): it must eat ALL input before emitting its first group.' },
    { id: 'nl', l: [3, 4], name: 'Nested Loop', est: 10000, act: 9911, loops: 1, t: 27.880, x: 300, y: 130, why: 'For each outer customer, run the inner index scan once. Buffers: 1204 pages found in shared_buffers (hit), 96 had to be read from the OS/disk.' },
    { id: 'c', l: [5, 6], name: 'Index Scan customers', est: 200, act: 187, loops: 1, t: 0.402, x: 160, y: 230, why: 'Estimate 200 vs actual 187: within 10%, the statistics are healthy. Uses the B-tree on city.' },
    { id: 'o', l: [7, 8], name: 'Index Scan orders', est: 50, act: 53, loops: 187, t: 0.131, x: 440, y: 230, why: 'loops=187! The times and rows are PER LOOP: 53 rows × 187 = 9,911 rows, 0.131 ms × 187 ≈ 24.5 ms. This node is where the time goes.' },
  ];

  // ───────── Step 7: recap planner ─────────
  const RECAP = [
    { q: 'SELECT * FROM orders WHERE id = 42;', plan: ['Index Scan using orders_pkey on orders  (cost=0.29..8.31 rows=1)', '  Index Cond: (id = 42)'], why: 'Primary key: 1 row of 100,000. Selectivity 0.001%: the B-tree wins by a mile.', tree: [['Index Scan', 'orders_pkey']] },
    { q: 'SELECT * FROM orders WHERE amount > 10;', plan: ['Seq Scan on orders  (cost=0.00..2250.00 rows=99990)', '  Filter: (amount > 10)'], why: 'Nearly every row matches. Random index lookups would cost far more than one sequential sweep.', tree: [['Seq Scan', 'orders']] },
    { q: 'SELECT c.name, o.amount FROM customers c JOIN orders o ON o.cust_id = c.id;', plan: ['Hash Join  (cost=30.50..2580.00 rows=100000)', '  Hash Cond: (o.cust_id = c.id)', '  ->  Seq Scan on orders o', '  ->  Hash', '        ->  Seq Scan on customers c'], why: 'Big unfiltered join on equality: build a hash on the small side, stream the big side past it.', tree: [['Hash Join', ''], ['Seq Scan', 'orders'], ['Hash', 'customers']] },
    { q: 'SELECT * FROM orders ORDER BY id LIMIT 10;', plan: ['Limit  (cost=0.29..0.60 rows=10)', '  ->  Index Scan using orders_pkey on orders'], why: 'The B-tree already returns rows in id order, so the planner reads 10 entries and stops: no Sort at all.', tree: [['Limit', ''], ['Index Scan', 'orders_pkey']] },
  ];

  Course.register({
    id: 'queries',
    state: () => ({ q: PRESETS[0], stage: -1, ev: 0, sel: 0.002, corr: false, size: 0, sorted: false, race: null,
      city: 'Lima', loaded: true, stats: null, statsSeed: 7, ea: 'o', eaRun: 1, rc: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'From text to rows', tag: 'Concept',
        body: `<p>SQL is a sentence, not a program. PostgreSQL first <b>parses</b> it into a tree, the <b>analyzer</b> resolves names against the catalog, the <b>planner</b> picks an execution strategy, and only then the <b>executor</b> touches data.</p>
               <p>Edit the query, break it (typo a table name), and run it through the pipeline.</p>`,
        note: ['Same in every engine', 'SQLite compiles SQL into bytecode for its VDBE virtual machine; PostgreSQL builds a plan tree. Both separate “what you asked” from “how it runs”.'],
        scene(api) {
          const st = api.st; let tm = [];
          const STG = [['Parser', 'tokens → parse tree'], ['Analyzer', 'names → catalog'], ['Planner', 'pick a plan'], ['Executor', 'run it, return rows']];
          const draw = () => {
            const a = analyse(st.q), errStage = a.err ? (a.errAt === 1 ? 1 : 0) : 9;
            let s = '';
            STG.forEach(([n, d], i) => {
              const x = 20 + i * 172, act = st.stage === i, done = st.stage > i, bad = st.stage >= errStage && i === errStage;
              s += `<g data-id="stg${i}">` + R(x, 16, 150, 58, bad ? 'bad' : act ? 'on' : done ? 'acc' : '', 10) + T(x + 75, 40, n, 'db-b') + T(x + 75, 60, d, 'db-s') + '</g>';
              if (i < 3) s += L(x + 152, 45, x + 170, 45, done ? 'acc' : '', `marker-end="url(#db-ar${done ? 'a' : ''})"`);
            });
            const show = Math.min(st.stage, errStage);
            s += R(20, 90, 668, 236, 'alt', 12);
            if (st.stage < 0) s += T(354, 210, 'press ▶ Run to send the query down the pipeline', 'db-s');
            if (show === 0 || (st.stage >= 0 && errStage === 0)) {
              s += T(36, 112, 'lexer: ' + a.toks.length + ' tokens', 'db-s', 'start');
              let x = 36, y = 124;
              a.toks.forEach(t => { const w = Math.min(200, t.v.length * 7.4 + 14); if (x + w > 672) { x = 36; y += 30; } if (y > 214) return; const c = t.ty === 'kw' ? 'full' : t.ty === 'id' ? 'acc' : t.ty === 'bad' ? 'badf' : t.ty === 'op' ? 'dark' : 'on'; s += R(x, y, w, 22, c + ' qp-chip', 5) + T(x + w / 2, y + 15, D.esc(t.v.length > 26 ? t.v.slice(0, 24) + '…' : t.v), c === 'full' || c === 'dark' || c === 'badf' ? 'db-w' : 'db-m'); x += w + 6; });
              s += [['full', 'keyword'], ['acc', 'identifier'], ['on', 'literal'], ['dark', 'operator']].map(([c, n], i) => R(36 + i * 110, 296, 14, 14, c, 3) + T(56 + i * 110, 307, n, 'db-s', 'start')).join('');
            }
            if (show === 1 && errStage !== 0) {
              s += T(36, 112, 'parse tree (SelectStmt) + name resolution', 'db-s', 'start');
              s += R(270, 120, 160, 28, 'dark', 6) + T(350, 139, 'SelectStmt', 'db-w');
              const cl = a.clauses, w = Math.min(150, 640 / cl.length - 8);
              cl.forEach((c, i) => { const x = 36 + i * (w + 8), txt = c.toks.map(t => t.v).join(' '); s += L(350, 148, x + w / 2, 168) + R(x, 168, w, 50, 'acc', 6) + T(x + w / 2, 186, c.label, 'db-b', 'middle', 'style="font-size:11.5px"') + T(x + w / 2, 206, D.esc(txt.length > w / 7 ? txt.slice(0, Math.floor(w / 7) - 1) + '…' : txt), 'db-s'); });
              if (a.err) s += R(36, 236, 636, 44, 'bad', 8) + T(52, 263, 'ERROR:  ' + a.err, 'db-m', 'start');
              else { s += T(36, 246, 'catalog lookups (pg_class / pg_attribute):', 'db-s', 'start'); a.tables.forEach((tb, i) => { s += T(36, 266 + i * 18, `${tb} → relation oid ${CATALOG[tb].oid} (${CATALOG[tb].cols.join(', ')})`, 'db-m', 'start'); }); s += T(36, 266 + a.tables.length * 18, a.cols.slice(0, 4).join('   '), 'db-s', 'start'); }
            }
            if (show >= 2 && !a.err) {
              s += T(36, 112, show === 2 ? 'chosen plan (what EXPLAIN prints)' : 'executor: rows flow up from the leaves, one next() at a time', 'db-s', 'start');
              a.plan.forEach((p, i) => { const x = 46 + p.dep * 46, y = 124 + i * 36; s += (p.dep ? L(x - 30, y - 10, x - 30, y + 13) + L(x - 30, y + 13, x - 4, y + 13) : '') + R(x, y, 210, 28, show === 3 ? 'on' : 'acc', 6) + T(x + 10, y + 19, p.n, 'db-b', 'start', 'style="font-size:12.5px"') + (p.d ? T(x + 222, y + 19, D.esc(p.d.length > 44 ? p.d.slice(0, 43) + '…' : p.d), 'db-s', 'start') : ''); if (show === 3) s += `<circle class="qp-dot" r="5" cx="${x + 200}" cy="${y + 14}"><animate attributeName="cy" from="${y + 14}" to="${120}" dur="${0.6 + i * 0.25}s" repeatCount="indefinite"/></circle>`; });
            }
            api.svg(SVG(708, 340, s));
          };
          const run = () => { tm.forEach(clearTimeout); tm = []; st.stage = 0; draw(); api.refresh(); [1, 2, 3].forEach(i => tm.push(setTimeout(() => { const a = analyse(st.q); if (a.err && i > (a.errAt === 1 ? 1 : 0)) return; st.stage = i; draw(); api.refresh(); if (i === 3) api.toast('Rows returned to the client'); }, 900 * i))); };
          const o = api.overlay(`<input class="db-sql" id="qp-in" spellcheck="false" value="${D.esc(st.q)}"><button class="sbtn pri" data-a="run">▶ Run</button>` + PRESETS.map((p, i) => `<button class="sbtn db-chip" data-p="${i}">${['filter', 'join', 'group', 'typo'][i]}</button>`).join(''), 'bottom');
          const inp = o.querySelector('#qp-in');
          inp.addEventListener('input', () => { st.q = inp.value; st.stage = -1; draw(); api.refresh(); });
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { st.q = PRESETS[+b.dataset.p]; inp.value = st.q; } run(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { tm.forEach(clearTimeout); st.stage = +g.dataset.id.slice(3); draw(); api.refresh(); } });
          api.onLeave(() => tm.forEach(clearTimeout));
          draw();
        },
        code: st => { const a = analyse(st.q); const lines = [D.sql(st.q), '']; if (a.err) lines.push('<span class="k">ERROR:</span>  ' + a.err); else { lines.push(C('-- EXPLAIN shows the planner\'s choice:')); planLines(a.plan).forEach(l => lines.push(D.esc(l))); } return { title: 'psql', lines, hl: st.stage >= 2 && !a.err ? [3] : a.err && st.stage >= 0 ? [2] : [0] }; },
        panel: st => { const a = analyse(st.q); return { title: 'Pipeline', rows: [{ k: 'Tokens', v: a.toks.length }, { k: 'Clauses', v: a.clauses.length }, { k: 'Tables', v: a.tables.join(', ') || '–' }, { k: 'Status', v: a.err ? 'ERROR' : st.stage === 3 ? 'rows returned' : st.stage < 0 ? 'ready' : ['parsing', 'analysing', 'planning'][st.stage], hl: true }], foot: 'Tokens are coloured by kind. A misspelt table passes the parser but fails in the analyzer.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'A plan is a tree of iterators', tag: 'Play',
        body: `<p>Each box in a plan is an <b>operator</b> with one method: <b>next()</b>, which returns one row. The top asks its child, the child asks its own children, and rows <b>flow upward</b>. This is the <b>Volcano</b> (iterator) model PostgreSQL uses.</p>
               <p>Step through the plan and watch every next() call.</p>`,
        note: ['Pipelines and blockers', 'Seq Scan and Hash Join probe <b>stream</b> rows as they go. Sort and Hash are <b>blocking</b>: they must swallow all their input first. That is why <code>ORDER BY</code> can delay the first row.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const e = EVENTS[st.ev];
            let s = '';
            const edge = (a, b) => { const A = NODES[a], B = NODES[b]; return L(A[0], A[1] + 24, B[0], B[1] - 24, e.at === b ? 'on' : ''); };
            s += edge('sort', 'join') + edge('join', 'scanO') + edge('join', 'hash') + edge('hash', 'scanC');
            Object.entries(NODES).forEach(([k, [x, y, n, d]]) => { const act = e.at === k; s += R(x - 80, y - 24, 160, 48, act ? 'on' : 'acc', 10) + T(x, y - 4, n, 'db-b', 'middle', 'style="font-size:12.5px"') + T(x, y + 14, d || 'rows out: ' + e.rows[k], 'db-s') + (d ? T(x + 76, y - 28, 'rows ' + e.rows[k], 'db-s', 'end') : ''); });
            if (e.cur) { const [x, y] = NODES[e.at]; s += `<g class="db-pop">` + R(x - 56, y + 28, 112, 20, 'hot', 10) + T(x, y + 42, e.cur, 'db-m', 'middle', 'style="font-size:11px"') + '</g>'; }
            // right side: hash table, sort buffer, output
            s += T(378, 26, 'hash table (bucket → row)', 'db-s', 'start') + R(378, 34, 310, 54, 'alt', 8);
            Object.entries(e.hash).forEach(([k, v], i) => { s += R(390 + i * 100, 46, 90, 30, 'acc', 6) + T(435 + i * 100, 66, `${k} → ${v}`, 'db-m'); });
            s += T(378, 110, 'Sort buffer (unsorted input)', 'db-s', 'start') + R(378, 118, 310, 54, 'alt', 8);
            e.buf.forEach((b, i) => { s += R(386 + i * 60, 130, 54, 30, 'on', 6) + T(413 + i * 60, 150, `${b[0]} ${b[1]}`, 'db-m', 'middle', 'style="font-size:11px"'); });
            s += T(378, 194, 'returned to client', 'db-s', 'start') + R(378, 202, 310, 120, 'alt', 8);
            e.out.forEach((b, i) => { s += R(390, 210 + i * 21, 286, 18, 'ok', 4) + T(400, 223 + i * 21, `${b[0]}  $${b[1]}`, 'db-m', 'start', 'style="font-size:11px"'); });
            const words = (`${st.ev + 1}/${EVENTS.length}  ` + e.msg.replace(/<\/?b>/g, '')).split(' '); let ln = '', lines = []; words.forEach(w => { if ((ln + w).length > 88) { lines.push(ln); ln = ''; } ln += w + ' '; }); lines.push(ln);
            s += R(20, 334, 668, 52, 'dark', 10) + lines.slice(0, 2).map((l, i) => T(34, 356 + i * 18, D.esc(l), 'db-w', 'start', 'style="font-size:11.5px"')).join('');
            api.svg(SVG(708, 396, s));
          };
          const stop = () => { clearInterval(tmr); tmr = null; };
          const o = api.overlay(`<button class="sbtn" data-a="back">◀</button><button class="sbtn pri" data-a="next">next() ▶</button><button class="sbtn" data-a="play">⏵ Auto</button><button class="sbtn" data-a="reset">Reset</button>`, 'top');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'next') { stop(); st.ev = Math.min(EVENTS.length - 1, st.ev + 1); }
            if (a === 'back') { stop(); st.ev = Math.max(0, st.ev - 1); }
            if (a === 'reset') { stop(); st.ev = 0; }
            if (a === 'play') { if (tmr) stop(); else { if (st.ev >= EVENTS.length - 1) st.ev = 0; tmr = setInterval(() => { st.ev++; draw(); api.refresh(); if (st.ev >= EVENTS.length - 1) { stop(); api.toast('5 rows, sorted: done'); } }, 650); } }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'EXPLAIN', lines: [D.sql("SELECT c.name, o.amount FROM orders o"), D.sql("  JOIN customers c ON o.cust_id = c.id"), D.sql("  WHERE c.city = 'London' ORDER BY o.amount DESC;"), ''].concat(EXPLAIN2.map(D.esc)), hl: EXL[EVENTS[st.ev].at].map(i => i + 4) }),
        panel: st => { const e = EVENTS[st.ev]; return { title: 'Rows produced so far', rows: [['scanC', 'Seq Scan customers'], ['hash', 'Hash'], ['scanO', 'Seq Scan orders'], ['join', 'Hash Join'], ['sort', 'Sort']].map(([k, n]) => ({ k: n, v: e.rows[k], hl: e.at === k })), foot: 'Each operator is a small loop calling next() on its children. No operator knows the whole query.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Seq scan or index scan?', tag: 'Play',
        body: `<p>The planner prices every plan in <b>cost units</b>: reading a page sequentially costs <code>seq_page_cost = 1</code>, a random page <code>random_page_cost = 4</code>, processing a row <code>cpu_tuple_cost = 0.01</code>.</p>
               <p>Slide the <b>selectivity</b> (fraction of rows matching). Few rows: the B-tree from the <a href="#/indexes">Indexes</a> lesson wins. Many: each match is a random page jump, and one sequential sweep wins.</p>`,
        note: ['Correlation', 'If the table is physically sorted by the indexed column (pg_stats.correlation ≈ 1), the matching rows sit on neighbouring pages and the index stays cheap for much longer. Toggle it.'],
        scene(api) {
          const st = api.st;
          const X0 = 60, X1 = 400, Y0 = 40, Y1 = 230, xm = sel => X0 + (Math.log10(sel) + 4) / 4 * (X1 - X0), ym = c => Y1 - Math.min(1, c / 6000) * (Y1 - Y0);
          const draw = () => {
            const c = costs(st.sel, st.corr), win = c.idx < c.seq ? 'idx' : 'seq';
            let s = T(X0, 26, 'estimated cost vs selectivity (log scale)', 'db-s', 'start');
            [0, 2000, 4000, 6000].forEach(v => { s += L(X0, ym(v), X1, ym(v), 'thin') + T(X0 - 6, ym(v) + 4, v, 'db-s', 'end'); });
            ['0.01%', '0.1%', '1%', '10%', '100%'].forEach((t, i) => { const x = X0 + i * (X1 - X0) / 4; s += L(x, Y1, x, Y1 + 5) + T(x, Y1 + 18, t, 'db-s'); });
            s += `<polyline class="qp-curve seq" points="${SELS.map(v => xm(v) + ',' + ym(costs(v, st.corr).seq)).join(' ')}"/>`;
            s += `<polyline class="qp-curve idx" points="${SELS.map(v => xm(v) + ',' + ym(costs(v, st.corr).idx)).join(' ')}"/>`;
            s += T(X0 + 4, ym(c.seq) - 8, 'Seq Scan', 'db-s', 'start', 'style="fill:var(--ink2)"') + T(X0 + 4, ym(costs(1e-4, st.corr).idx) - 8, 'Index Scan', 'db-s', 'start', 'style="fill:var(--accent)"');
            const xs = xm(st.sel); s += L(xs, Y0 - 6, xs, Y1, 'on') + `<circle cx="${xs}" cy="${ym(c.seq)}" r="5" style="fill:var(--ink2)"/><circle cx="${xs}" cy="${ym(c.idx)}" r="5" style="fill:var(--accent)"/>`;
            // cost cards
            s += `<g>` + R(430, 34, 258, 88, win === 'seq' ? 'on' : '', 10) + T(444, 56, 'Seq Scan' + (win === 'seq' ? '  ✓ chosen' : ''), 'db-b', 'start') + T(444, 78, `${TB.P} pages × 1.0 = ${TB.P}`, 'db-s', 'start') + T(444, 96, `${big(TB.N)} rows × 0.0125 = 1250`, 'db-s', 'start') + T(674, 114, 'cost ' + fmt(c.seq), 'db-m', 'end') + '</g>';
            s += `<g>` + R(430, 132, 258, 104, win === 'idx' ? 'on' : '', 10) + T(444, 154, 'Index Scan' + (win === 'idx' ? '  ✓ chosen' : ''), 'db-b', 'start') + T(444, 176, `index leaf pages ≈ ${fmt(c.idxIO, 0)}`, 'db-s', 'start') + T(444, 194, `${c.pf} heap pages × ${st.corr ? '≈1 (sequential)' : '4.0 (random)'}`, 'db-s', 'start') + T(444, 212, `${big(c.k)} rows × 0.0175 cpu`, 'db-s', 'start') + T(674, 228, 'cost ' + fmt(c.idx), 'db-m', 'end') + '</g>';
            // page map: 1000 heap pages
            s += T(20, 268, `heap: ${TB.P} pages of 8 KB. Highlighted = pages the ${win === 'seq' ? 'seq scan' : 'index scan'} reads`, 'db-s', 'start');
            const hit = new Set();
            if (win === 'idx') { if (st.corr) { for (let p = 0; p < c.pf; p++) hit.add(p); } else { const r = rng(3); for (let i = 0; i < Math.min(c.k, 20000); i++) hit.add(Math.floor(r() * TB.P)); } }
            for (let p = 0; p < TB.P; p++) { const x = 20 + (p % 100) * 6.68, y = 276 + Math.floor(p / 100) * 10; s += `<rect class="qp-pg ${win === 'seq' ? 'all' : hit.has(p) ? 'hit' : ''}" x="${x}" y="${y}" width="5.6" height="8.6"/>`; }
            api.svg(SVG(708, 386, s));
          };
          const toS = v => Math.pow(10, -4 + v / 100 * 4);
          const fromS = s => Math.round((Math.log10(s) + 4) / 4 * 100);
          const o = api.overlay(`<label class="slider qp-sl">selectivity <input type="range" min="0" max="100" value="${fromS(st.sel)}" id="qp-s"><b id="qp-sv"></b></label><button class="sbtn ${st.corr ? 'db-sel' : ''}" id="qp-c">correlated: ${st.corr ? 'yes' : 'no'}</button>`, 'bottom');
          const lab = () => { o.querySelector('#qp-sv').textContent = (st.sel * 100 < 0.1 ? (st.sel * 100).toFixed(3) : (st.sel * 100).toFixed(st.sel < 0.1 ? 2 : 0)) + '%'; };
          let last = null;
          o.querySelector('#qp-s').addEventListener('input', e => { st.sel = toS(+e.target.value); lab(); draw(); api.refresh(); const c = costs(st.sel, st.corr), w = c.idx < c.seq ? 'idx' : 'seq'; if (last && w !== last) api.toast(w === 'seq' ? 'Flip! Now a <b>Seq Scan</b> is cheaper' : 'Flip! Now an <b>Index Scan</b> is cheaper'); last = w; });
          o.querySelector('#qp-c').onclick = e => { st.corr = !st.corr; e.target.classList.toggle('db-sel', st.corr); e.target.textContent = 'correlated: ' + (st.corr ? 'yes' : 'no'); draw(); api.refresh(); };
          lab(); draw();
        },
        code: st => { const c = costs(st.sel, st.corr), X = Math.round(100000 * (1 - st.sel)); const seq = c.seq <= c.idx;
          return { title: 'EXPLAIN', lines: [D.sql(`EXPLAIN SELECT * FROM orders WHERE amount > ${X};`), '', seq ? D.esc(`Seq Scan on orders  (cost=0.00..${fmt(c.seq)} rows=${c.k} width=24)`) : D.esc(`Index Scan using orders_amount_idx on orders  (cost=0.42..${fmt(c.idx)} rows=${c.k} width=24)`), seq ? D.esc(`  Filter: (amount > ${X})`) : D.esc(`  Index Cond: (amount > ${X})`), '', C('-- the knobs (postgresql.conf defaults)'), 'seq_page_cost = ' + N('1.0'), 'random_page_cost = ' + N('4.0'), 'cpu_tuple_cost = ' + N('0.01'), 'cpu_index_tuple_cost = ' + N('0.005'), 'cpu_operator_cost = ' + N('0.0025')], hl: [2] }; },
        panel: st => { const c = costs(st.sel, st.corr); return { title: 'Planner arithmetic', rows: [{ k: 'Matching rows', sub: 'of 100,000', v: c.k.toLocaleString('en') }, { k: 'Seq Scan cost', v: fmt(c.seq, 0), hl: c.seq <= c.idx }, { k: 'Index Scan cost', v: fmt(c.idx, 0), hl: c.idx < c.seq }, { k: 'Heap pages touched', sub: 'index scan', v: c.pf }], foot: 'Expected distinct pages for k random rows: P·(1 − (1 − 1/P)<sup>k</sup>). Real PostgreSQL also considers a <b>Bitmap Heap Scan</b> in the middle range: collect matching page numbers first, then read them in order.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Race the join algorithms', tag: 'Play',
        body: `<p>To join two tables the executor has three tools. <b>Nested Loop</b> compares every pair. <b>Hash Join</b> builds a hash table on one side and probes it with the other. <b>Merge Join</b> sorts both sides, then zips them together.</p>
               <p>They run at the same speed per operation. Pick a size and race them.</p>`,
        note: ['When the loser wins', 'Nested Loop is unbeatable when the outer side has a handful of rows and the inner side has an index: each “compare everything” becomes one B-tree lookup.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const fresh = () => { const [n, m] = SIZES[st.size]; st.race = { algs: joinRace(n, m, st.sorted, 11 + st.size), t: 0, done: false }; };
          if (!st.race) fresh();
          const draw = () => {
            const R0 = st.race, max = Math.max(...R0.algs.map(a => a.total)), [n, m] = SIZES[st.size];
            let s = T(20, 26, `customers (${n} rows) ⋈ orders (${m} rows) on cust_id. Everyone gets the same ops per tick.`, 'db-s', 'start');
            const fin = R0.algs.map(a => a.total).sort((x, y) => x - y);
            R0.algs.forEach((a, i) => {
              const y = 46 + i * 104, done = Math.min(a.total, R0.t), frac = done / max, place = done >= a.total ? fin.indexOf(a.total) + 1 : 0;
              s += R(20, y, 668, 92, place === 1 ? 'on' : '', 12) + T(36, y + 24, a.name, 'db-b', 'start') + T(36, y + 42, a.formula, 'db-s', 'start');
              s += T(674, y + 24, done.toLocaleString('en') + ' ops', 'db-m', 'end');
              if (place) s += T(674, y + 42, ['', '🥇 1st', '🥈 2nd', '🥉 3rd'][place] + `  ${a.match} matches`, 'db-s', 'end');
              // phase segments on track
              const tx = 160, tw = 510; s += R(tx, y + 54, tw, 22, 'alt', 6);
              let acc = 0; a.phases.forEach(([pn, cnt], pi) => { const w0 = acc / max * tw, w1 = Math.max(0, Math.min(cnt, done - acc)) / max * tw; if (w1 > 0) s += R(tx + w0, y + 54, w1, 22, pi === a.phases.length - 1 ? 'full' : 'hot', 4); if (cnt / max * tw > 70) s += T(tx + w0 + cnt / max * tw / 2, y + 69, pn, done >= acc + cnt / 2 ? 'db-w' : 'db-s'); acc += cnt; });
              s += L(tx + frac * tw, y + 50, tx + frac * tw, y + 80, 'on');
              s += T(36, y + 70, a.node, 'db-s', 'start');
            });
            api.svg(SVG(708, 370, s));
          };
          const stop = () => { clearInterval(tmr); tmr = null; };
          const go = () => { stop(); fresh(); const max = Math.max(...st.race.algs.map(a => a.total)), stepN = Math.max(1, max / 200); tmr = setInterval(() => { st.race.t += stepN; if (st.race.t >= max) { st.race.t = max; stop(); api.toast('Hash Join: ' + st.race.algs[1].total.toLocaleString('en') + ' ops vs Nested Loop: ' + st.race.algs[0].total.toLocaleString('en')); } draw(); api.refresh(); }, 30); };
          const o = api.overlay(`<button class="sbtn pri" data-a="go">▶ Race</button>` + SIZES.map(([n, m], i) => `<button class="sbtn db-chip ${st.size === i ? 'db-sel' : ''}" data-s="${i}">${n}×${m}</button>`).join('') + `<button class="sbtn ${st.sorted ? 'db-sel' : ''}" data-a="sorted">inputs pre-sorted (index)</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.s) { st.size = +b.dataset.s; o.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('db-sel', x === b)); }
            if (b.dataset.a === 'sorted') { st.sorted = !st.sorted; b.classList.toggle('db-sel', st.sorted); }
            go();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The three loops', lines: [C('-- Nested Loop'), K('for') + ' r ' + K('in') + ' R: ' + K('for') + ' s ' + K('in') + ' S:', '    ' + K('if') + ' r.id == s.cust_id: emit(r, s)', C('-- Hash Join'), 'h = {r.id: r ' + K('for') + ' r ' + K('in') + ' R}        ' + C('# build (smaller side)'), K('for') + ' s ' + K('in') + ' S: ' + K('if') + ' s.cust_id ' + K('in') + ' h: emit(h[..], s)', C('-- Merge Join'), 'R, S = sort(R), sort(S)        ' + C('# skip if index-ordered'), K('while') + ' both: advance the smaller key; emit on =='], hl: (() => { if (!st.race) return []; const a = st.race.algs, mx = Math.max(...a.map(x => x.total)); if (st.race.t < mx) return []; const w = a.reduce((b, x) => x.total < b.total ? x : b); return { nl: [1, 2], hj: [4, 5], mj: [7, 8] }[w.id]; })() }),
        panel: st => { const a = st.race ? st.race.algs : joinRace(...SIZES[st.size], st.sorted, 11); return { title: 'Operation counts', rows: a.map(x => ({ k: x.name, v: x.total.toLocaleString('en'), hl: x.total === Math.min(...a.map(y => y.total)) })).concat([{ k: 'Matches (all agree)', v: a[0].match }]), foot: 'Hash Join needs an <b>=</b> condition and memory (<code>work_mem</code>). Merge Join also handles ranges and gives sorted output. Nested Loop works for ANY condition.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Statistics and bad estimates', tag: 'Deep dive',
        body: `<p>Costs depend on <b>row estimates</b>, which come from <code>pg_stats</code>: <b>most common values</b>, <b>n_distinct</b> and histograms, gathered by <code>ANALYZE</code> from a random sample.</p>
               <p>Bulk-load 300,000 rows of a new city without re-analysing, then query it. The planner thinks it is rare, picks a Nested Loop, and is badly wrong. Run ANALYZE to fix it.</p>`,
        note: ['Real life', 'Autovacuum re-analyses after about 10% of a table changes (autovacuum_analyze_scale_factor = 0.1), but a big load can still run before it catches up. Run <code>ANALYZE</code> after bulk loads.'],
        scene(api) {
          const st = api.st;
          const CITIES = ['London', 'Oslo', 'Tromsø', 'Lima'];
          const draw = () => {
            if (!st.stats) st.stats = analyzeSample(false, st.statsSeed);
            const stale = st.loaded && st.stats.tot === BASE;
            const reltuples = BASE + (st.loaded ? LIMA : 0);
            let s = T(20, 26, `people: ${reltuples.toLocaleString('en')} rows   ·   stats gathered on ${st.stats.tot.toLocaleString('en')} rows ${stale ? '(STALE)' : '(fresh)'}`, 'db-b', 'start', stale ? 'style="fill:var(--bad)"' : '');
            // MCV panel
            s += R(20, 40, 250, 196, 'alt', 10) + T(32, 60, 'pg_stats.most_common_vals', 'db-s', 'start');
            st.stats.mcv.slice(0, 5).forEach(([v, f], i) => { const y = 72 + i * 26; s += T(32, y + 14, v, 'db-m', 'start') + R(110, y, 140 * Math.min(1, f / 0.8) + 2, 18, 'full', 4) + T(256, y + 14, f.toFixed(3), 'db-s', 'end'); });
            s += T(32, 214, `n_distinct ≈ ${st.stats.nd}`, 'db-m', 'start') + T(32, 230, `sample: ${st.stats.n.toLocaleString('en')} rows`, 'db-s', 'start');
            // estimate vs actual
            const e = estimate(st.stats, st.city), est = Math.max(1, Math.round(e.sel * reltuples)), tf = trueFreq(st.city, st.loaded), act = Math.round(tf.cnt);
            const sc = v => Math.log10(Math.max(1, v)) / Math.log10(400000) * 360;
            s += T(290, 60, `WHERE city = '${st.city}'`, 'db-b', 'start');
            s += T(290, 88, 'estimated', 'db-s', 'start') + R(290, 94, sc(est) + 2, 22, 'acc', 4) + T(298 + sc(est), 110, est.toLocaleString('en'), 'db-m', 'start');
            s += T(290, 136, 'actual', 'db-s', 'start') + R(290, 142, sc(act) + 2, 22, 'hot', 4) + T(298 + sc(act), 158, act.toLocaleString('en'), 'db-m', 'start');
            s += T(290, 184, 'estimated via ' + e.how, 'db-s', 'start');
            const ratio = Math.max(est, act) / Math.max(1, Math.min(est, act));
            s += T(290, 204, ratio > 10 ? `off by ${Math.round(ratio)}×` : 'estimate is close', 'db-b', 'start', ratio > 10 ? 'style="fill:var(--bad)"' : 'style="fill:#3fa34d"');
            // plan choice
            const nl = est < 2000, good = act < 2000;
            const tNL = act * 0.02, tHJ = 140 + act * 0.002;
            const t = nl ? tNL : tHJ, best = Math.min(tNL, tHJ);
            s += R(20, 250, 668, 92, nl === good ? 'ok' : 'bad', 12);
            s += T(36, 274, 'planner picks: ' + (nl ? 'Nested Loop + Index Scan on visits (good for few rows)' : 'Hash Join (good for many rows)'), 'db-b', 'start');
            s += T(36, 298, `runtime ≈ ${t < 1000 ? fmt(t, 1) + ' ms' : fmt(t / 1000, 1) + ' s'}   (best possible ≈ ${best < 1000 ? fmt(best, 1) + ' ms' : fmt(best / 1000, 1) + ' s'})`, 'db-m', 'start');
            s += T(36, 322, nl === good ? '✓ estimate good enough → right plan' : `✗ bad estimate → wrong plan, ${Math.round(t / best)}× slower than it should be (illustrative timings)`, 'db-t', 'start');
            api.svg(SVG(708, 360, s));
          };
          const o = api.overlay(CITIES.map(c => `<button class="sbtn db-chip ${st.city === c ? 'db-sel' : ''}" data-c="${c}">${c}</button>`).join('') + `<button class="sbtn ${st.loaded ? 'db-sel' : ''}" data-a="load">bulk-loaded 300k Lima</button><button class="sbtn pri" data-a="an">ANALYZE people</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.c) { st.city = b.dataset.c; o.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('db-sel', x === b)); }
            if (b.dataset.a === 'load') { st.loaded = !st.loaded; b.classList.toggle('db-sel', st.loaded); if (!st.loaded) st.stats = analyzeSample(false, st.statsSeed); }
            if (b.dataset.a === 'an') { st.statsSeed++; st.stats = analyzeSample(st.loaded, st.statsSeed); api.toast('ANALYZE sampled 30,000 rows'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const s = st.stats || analyzeSample(false, 7); return { title: 'pg_stats', lines: [D.sql("SELECT n_distinct, most_common_vals, most_common_freqs"), D.sql("  FROM pg_stats WHERE tablename = 'people' AND attname = 'city';"), '', ' n_distinct | most_common_vals | most_common_freqs', `      ${String(s.nd).padStart(5)} | {${s.mcv.slice(0, 4).map(x => x[0]).join(',')}} | {${s.mcv.slice(0, 4).map(x => x[1].toFixed(2)).join(',')}}`, '', C('-- after a bulk load:'), D.sql('ANALYZE people;'), C('-- sample = 300 × default_statistics_target (100)')], hl: st.loaded && s.tot === BASE ? [6] : [4] }; },
        panel: st => { const s = st.stats || analyzeSample(false, 7), rt = BASE + (st.loaded ? LIMA : 0), e = estimate(s, st.city), est = Math.round(e.sel * rt), tf = trueFreq(st.city, st.loaded); return { title: 'Estimate check', rows: [{ k: 'Estimated rows', v: Math.max(1, est).toLocaleString('en') }, { k: 'Actual rows', v: Math.round(tf.cnt).toLocaleString('en'), hl: true }, { k: 'MCV entries', v: s.mcv.length }, { k: 'n_distinct', v: s.nd }], foot: 'n_distinct uses the Haas–Stokes estimator from the sample, like PostgreSQL\'s <code>analyze.c</code>. A value not in the MCV list gets the leftover frequency split evenly.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Reading EXPLAIN ANALYZE', tag: 'Deep dive',
        body: `<p><code>EXPLAIN</code> shows the plan and its <b>estimates</b>. <code>EXPLAIN ANALYZE</code> actually runs it and adds the <b>actual</b> time, rows and <b>loops</b> for every node.</p>
               <p>Click each node. Compare estimated vs actual rows, and remember: inside a loop, numbers are <b>per loop</b>.</p>`,
        note: ['The expert habit', 'Look for the node where estimated and actual rows diverge by 10× or more: that is usually where the plan went wrong. Sites like explain.depesz.com colour this for you.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            const by = Object.fromEntries(EAN.map(n => [n.id, n]));
            const link = (a, b) => L(by[a].x, by[a].y + 30, by[b].x, by[b].y - 30, '');
            s += link('agg', 'nl') + link('nl', 'c') + link('nl', 'o');
            EAN.forEach(n => {
              const act = st.ea === n.id, tot = n.t * n.loops;
              s += `<g data-id="${n.id}">` + R(n.x - 110, n.y - 30, 220, 60, act ? 'on' : 'acc', 10) + T(n.x, n.y - 10, n.name, 'db-b', 'middle', 'style="font-size:12.5px"') + T(n.x, n.y + 8, `rows est ${n.est} · act ${n.act}${n.loops > 1 ? ' ×' + n.loops : ''}`, 'db-s') + T(n.x, n.y + 23, `time ${n.loops > 1 && st.eaRun ? fmt(tot, 1) + ' ms total' : fmt(n.t, 3) + ' ms'}`, 'db-s') + '</g>';
            });
            // time bars (inclusive)
            s += T(20, 290, 'inclusive time per node (ms)', 'db-s', 'start');
            EAN.forEach((n, i) => { const tot = n.t * (st.eaRun ? n.loops : 1), w = tot / 31.3 * 262; s += T(140, 308 + i * 16, n.name, 'db-s', 'end') + R(146, 298 + i * 16, Math.max(2, w), 12, n.id === st.ea ? 'hot' : 'full', 3) + T(152 + w, 308 + i * 16, fmt(tot, 1), 'db-s', 'start'); });
            const sel = by[st.ea];
            s += R(470, 280, 218, 90, 'alt', 10);
            const words = sel.why.split(' '); let line = '', ly = 298; words.forEach(w => { if ((line + w).length > 36) { s += T(480, ly, D.esc(line), 'db-t', 'start', 'style="font-size:11px"'); ly += 14; line = ''; } line += w + ' '; }); s += T(480, ly, D.esc(line), 'db-t', 'start', 'style="font-size:11px"');
            api.svg(SVG(708, 380, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.ea = g.dataset.id; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn ${st.eaRun ? 'db-sel' : ''}" id="qp-loop">multiply by loops: ${st.eaRun ? 'on' : 'off'}</button>`, 'top');
          o.querySelector('#qp-loop').onclick = e => { st.eaRun = st.eaRun ? 0 : 1; e.target.classList.toggle('db-sel', !!st.eaRun); e.target.textContent = 'multiply by loops: ' + (st.eaRun ? 'on' : 'off'); draw(); if (st.eaRun) api.toast('0.131 ms × 187 loops ≈ <b>24.5 ms</b>'); };
          draw();
        },
        code: st => ({ title: 'EXPLAIN (ANALYZE, BUFFERS)', lines: EA.map(D.esc), hl: EAN.find(n => n.id === st.ea).l }),
        panel: st => { const n = EAN.find(x => x.id === st.ea); return { title: n.name, rows: [{ k: 'Rows estimated', v: n.est }, { k: 'Rows actual', sub: 'per loop', v: n.act, hl: true }, { k: 'Loops', v: n.loops }, { k: 'Total rows', v: (n.act * n.loops).toLocaleString('en') }], foot: '<code>cost=a..b</code>: a = startup cost (before the first row), b = total. Units are relative to one sequential page read, not milliseconds.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>You type <b>what</b> you want; the planner decides <b>how</b>, by pricing scans and joins with statistics. Click a query to see the plan PostgreSQL would choose.</p>
               <p>Next: <b>The Query Optimizer</b>, how the planner picks the best of many plans. Later: what happens when two queries run <b>at the same time</b> and touch the same rows.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            RECAP.forEach((r, i) => { const y = 14 + i * 44; s += `<g data-id="rc${i}">` + R(20, y, 668, 36, st.rc === i ? 'on' : '', 8) + T(32, y + 23, D.esc(r.q), 'db-m', 'start', 'style="font-size:11.5px"') + '</g>'; });
            const r = RECAP[st.rc];
            s += R(20, 196, 668, 166, 'alt', 12);
            const kids = r.tree.length - 1; r.tree.forEach(([n, d], i) => { const x = i === 0 ? 180 : kids === 1 ? 180 : 92 + (i - 1) * 176, y = i === 0 ? 216 : 296; if (i) s += L(180, 256, x, y); s += `<g class="db-pop">` + R(x - 80, y, 160, 40, i ? 'acc' : 'full', 8) + T(x, y + 18, n, i ? 'db-b' : 'db-wb') + T(x, y + 33, d, i ? 'db-s' : 'db-w', 'middle', 'style="font-size:10.5px"') + '</g>'; });
            const words = r.why.split(' '); let line = '', ly = 226; words.forEach(w => { if ((line + w).length > 40) { s += T(360, ly, line, 'db-t', 'start'); ly += 18; line = ''; } line += w + ' '; }); s += T(360, ly, line, 'db-t', 'start');
            api.svg(SVG(708, 376, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.rc = +g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'EXPLAIN', lines: [D.sql('EXPLAIN ' + RECAP[st.rc].q), ''].concat(RECAP[st.rc].plan.map(D.esc)), hl: [2] }),
        quiz: [
          { q: 'A query matches 60% of a large table. Why does PostgreSQL ignore the index?', o: ['Indexes only work for equality', 'Thousands of random page reads cost more than one sequential sweep', 'The index is out of date'], a: 1, why: 'At high selectivity almost every page is touched anyway, and random_page_cost (4) > seq_page_cost (1).' },
          { q: 'EXPLAIN ANALYZE shows "rows=12 … rows=48000" for one node. What is the likely culprit?', o: ['Stale or missing statistics', 'Too little RAM', 'A syntax error'], a: 0, why: 'A 4000× misestimate usually means pg_stats doesn\'t describe the data. Run ANALYZE.' },
          { q: 'Which join algorithm suits joining 10 outer rows to an indexed 10-million-row table?', o: ['Hash Join', 'Merge Join', 'Nested Loop with an inner index scan'], a: 2, why: '10 B-tree lookups beat hashing or sorting 10 million rows.' },
        ],
      },
    ],
  });
})();
