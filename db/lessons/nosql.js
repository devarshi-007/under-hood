// Databases course · NoSQL: Documents, Key-Value & Wide-Column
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
  const D = window.DBB, { SVG, R, T, L, K, C, N, S } = D;
  if (!document.getElementById('ns-css')) {
    const css = document.createElement('style'); css.id = 'ns-css';
    css.textContent = `svg .ns-dot{fill:var(--on)} svg .ns-msg{fill:var(--accent)} svg .ns-edge{stroke:var(--line);stroke-width:2} svg .ns-edge.e1{stroke:var(--accent);stroke-width:3.5} svg .ns-edge.e2{stroke:var(--on);stroke-width:3}`;
    document.head.appendChild(css);
  }
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ───────── Step 1: history + scale ─────────
  const HIST = [
    ['2006', 'Bigtable', 'Google\'s Bigtable paper (OSDI 2006): a sorted, sharded map of rows → column families. The model behind HBase and Cassandra\'s tables.'],
    ['2007', 'Dynamo', 'Amazon\'s Dynamo paper (SOSP 2007): a key-value store that stays writable during failures, using consistent hashing and quorums.'],
    ['2008', 'Cassandra', 'Facebook open-sources Cassandra: Dynamo\'s ring and replication + Bigtable\'s data model.'],
    ['2009', 'MongoDB · "NoSQL"', 'MongoDB and Redis first ship; a June 2009 San Francisco meetup on distributed non-relational databases popularises the name "NoSQL".'],
    ['2012', 'DynamoDB', 'AWS launches DynamoDB, a fully managed key-value/document service descended from Dynamo\'s ideas.'],
    ['2012+', 'NewSQL', 'Google\'s Spanner paper (OSDI 2012) shows SQL and transactions can scale out too. The line between camps blurs.'],
  ];

  // ───────── Step 2: one dataset, five layouts ─────────
  const USERS = { u1: ['Ada', 'London'], u2: ['Bo', 'Paris'], u3: ['Cy', 'Oslo'] };
  const ORD = [['o101', 'u1', '03-02', [['Lamp', 1], ['Mug', 2]]], ['o102', 'u1', '04-11', [['Desk', 1]]], ['o103', 'u2', '04-12', [['Lamp', 1]]], ['o104', 'u1', '05-01', [['Mug', 1]]], ['o105', 'u3', '05-03', [['Desk', 1], ['Lamp', 1]]]];
  const itemsTxt = it => it.map(([p, q]) => p + '×' + q).join(' ');
  const byUser = u => ORD.filter(o => o[1] === u).sort((a, b) => b[2].localeCompare(a[2]));
  const MODELS = [['rel', 'Relational'], ['emb', 'Doc: embed'], ['ref', 'Doc: reference'], ['kv', 'Key-value'], ['wide', 'Wide-column']];
  const QUERIES = [['q1', 'Ada + her orders'], ['q2', 'order o103 by id'], ['q3', 'who bought a Lamp?']];
  function layout(m) {
    // containers: {title, x, w, items:[{id, lines}]}
    if (m === 'rel') {
      const items = []; ORD.forEach(o => o[3].forEach(([p, q], i) => items.push({ id: `i:${o[0]}:${i}`, lines: [`${o[0]}  ${p}  ×${q}`] })));
      return [{ title: 'users', x: 16, w: 128, items: Object.entries(USERS).map(([k, v]) => ({ id: 'u:' + k, lines: [`${k}  ${v[0]}  ${v[1]}`] })) },
        { title: 'orders', x: 154, w: 128, items: ORD.map(o => ({ id: 'o:' + o[0], lines: [`${o[0]}  ${o[1]}  ${o[2]}`] })) },
        { title: 'order_items', x: 292, w: 140, items }];
    }
    if (m === 'emb') return [{ title: 'users (one document per user)', x: 16, w: 416, items: Object.entries(USERS).map(([k, v]) => ({ id: 'd:' + k, lines: [`{ _id: "${k}", name: "${v[0]}", city: "${v[1]}",`, '  orders: ['].concat(byUser(k).map(o => `    { id: "${o[0]}", date: "${o[2]}", items: "${itemsTxt(o[3])}" },`), ['] }']) })) }];
    if (m === 'ref') return [{ title: 'users', x: 16, w: 150, items: Object.entries(USERS).map(([k, v]) => ({ id: 'd:' + k, lines: [`{ _id: "${k}",`, `  name: "${v[0]}" }`] })) },
      { title: 'orders (index on user)', x: 176, w: 256, items: ORD.map(o => ({ id: 'o:' + o[0], lines: [`{ _id: "${o[0]}", user: "${o[1]}", date: "${o[2]}",`, `  items: "${itemsTxt(o[3])}" }`] })) }];
    if (m === 'kv') {
      const it = Object.entries(USERS).map(([k, v]) => ({ id: 'k:user:' + k, lines: [`user:${k}  →  {"name":"${v[0]}","city":"${v[1]}"}`] }));
      Object.keys(USERS).forEach(k => it.push({ id: `k:user:${k}:orders`, lines: [`user:${k}:orders  →  [${byUser(k).map(o => o[0]).join(',')}]`] }));
      ORD.forEach(o => it.push({ id: 'k:order:' + o[0], lines: [`order:${o[0]}  →  {"user":"${o[1]}","items":"${itemsTxt(o[3])}"}`] }));
      return [{ title: 'one big hash map: key → opaque value', x: 16, w: 416, items: it }];
    }
    return [{ title: 'orders_by_user   PRIMARY KEY ((user_id), order_date DESC)', x: 16, w: 416, items: Object.entries(USERS).map(([k, v]) => ({ id: 'p:' + k, hdr: true, lines: [`partition ${k}   (static: ${v[0]}, ${v[1]})`].concat(byUser(k).map(o => `   ${o[2]}  │ ${o[0]} │ ${itemsTxt(o[3])}`)) })) }];
  }
  function runQuery(m, q) {
    const hits = [], trace = []; let records = 0, rt = 0, scan = false;
    const hit = (id, n = 1) => { hits.push(id); records += n; };
    const lamp = o => o[3].some(([p]) => p === 'Lamp');
    if (m === 'rel') {
      rt = 1;
      if (q === 'q1') { hit('u:u1'); byUser('u1').forEach(o => { hit('o:' + o[0]); o[3].forEach((x, i) => hit(`i:${o[0]}:${i}`)); }); trace.push('SELECT … FROM users u', '  JOIN orders o ON o.user_id = u.id', '  JOIN order_items i ON i.order_id = o.id', "  WHERE u.id = 'u1' ORDER BY o.date DESC;"); }
      if (q === 'q2') { const o = ORD.find(x => x[0] === 'o103'); hit('o:o103'); o[3].forEach((x, i) => hit(`i:o103:${i}`)); trace.push("SELECT … FROM orders o JOIN order_items i", "  ON i.order_id = o.id WHERE o.id = 'o103';"); }
      if (q === 'q3') { ORD.forEach(o => o[3].forEach(([p], i) => { if (p === 'Lamp') hit(`i:${o[0]}:${i}`); })); ORD.filter(lamp).forEach(o => hit('o:' + o[0])); [...new Set(ORD.filter(lamp).map(o => o[1]))].forEach(u => hit('u:' + u)); trace.push('SELECT DISTINCT u.name FROM order_items i', '  JOIN orders o ON o.id = i.order_id', '  JOIN users u ON u.id = o.user_id', "  WHERE i.product = 'Lamp';"); }
    }
    if (m === 'emb') {
      rt = 1;
      if (q === 'q1') { hit('d:u1'); trace.push('db.users.findOne({ _id: "u1" })'); }
      if (q === 'q2') { hit('d:u2'); trace.push('db.users.findOne({ "orders.id": "o103" },', '  { "orders.$": 1 })   // multikey index', '// fetches all of Bo\'s document to return one order'); }
      if (q === 'q3') { Object.keys(USERS).filter(u => byUser(u).some(lamp)).forEach(u => hit('d:' + u)); trace.push('db.users.find({ "orders.items": /Lamp/ })', '// needs a multikey index on orders.items'); }
    }
    if (m === 'ref') {
      if (q === 'q1') { rt = 2; hit('d:u1'); byUser('u1').forEach(o => hit('o:' + o[0])); trace.push('db.users.findOne({ _id: "u1" })', 'db.orders.find({ user: "u1" }).sort({ date: -1 })'); }
      if (q === 'q2') { rt = 1; hit('o:o103'); trace.push('db.orders.findOne({ _id: "o103" })'); }
      if (q === 'q3') { rt = 2; const os = ORD.filter(lamp); os.forEach(o => hit('o:' + o[0])); [...new Set(os.map(o => o[1]))].forEach(u => hit('d:' + u)); trace.push('db.orders.find({ items: /Lamp/ })', 'db.users.find({ _id: { $in: [...] } })   // or $lookup'); }
    }
    if (m === 'kv') {
      if (q === 'q1') { rt = 3; hit('k:user:u1'); hit('k:user:u1:orders'); byUser('u1').forEach(o => hit('k:order:' + o[0])); trace.push('GET user:u1', 'GET user:u1:orders', 'MGET ' + byUser('u1').map(o => 'order:' + o[0]).join(' ')); }
      if (q === 'q2') { rt = 1; hit('k:order:o103'); trace.push('GET order:o103'); }
      if (q === 'q3') { scan = true; layout('kv')[0].items.forEach(it => hit(it.id)); rt = 1 + Math.ceil(hits.length / 10); trace.push('SCAN 0 MATCH order:* COUNT 10   … repeat', '# values are opaque blobs: the store cannot', '# look inside them, so the app reads them all'); }
    }
    if (m === 'wide') {
      rt = 1;
      if (q === 'q1') { hit('p:u1', byUser('u1').length); trace.push("SELECT * FROM orders_by_user WHERE user_id = 'u1';", '-- one partition, already sorted by date DESC'); }
      if (q === 'q2') { scan = true; Object.keys(USERS).forEach(u => hit('p:' + u, byUser(u).length)); trace.push("SELECT * FROM orders_by_user WHERE order_id = 'o103'", '  ALLOW FILTERING;   -- scans every partition'); }
      if (q === 'q3') { scan = true; Object.keys(USERS).forEach(u => hit('p:' + u, byUser(u).length)); trace.push("SELECT * FROM orders_by_user WHERE items CONTAINS 'Lamp'", '  ALLOW FILTERING;   -- full cluster scan'); }
    }
    return { hits, records, rt, scan, trace };
  }

  // ───────── Step 3: query-first tables (Cassandra style) ─────────
  const QT = [['byUser', 'orders_by_user', 'user_id'], ['byProd', 'orders_by_product', 'product'], ['byId', 'orders_by_id', 'order_id']];
  const PRODS = ['Lamp', 'Mug', 'Desk', 'Pen'];
  function qtRows(orders, t) {
    const parts = {};
    orders.forEach(o => {
      const keys = t === 'byUser' ? [o[1]] : t === 'byId' ? [o[0]] : [...new Set(o[3].map(x => x[0]))];
      keys.forEach(k => { (parts[k] = parts[k] || []).push(o); });
    });
    return parts;
  }

  // ───────── Step 4: secondary indexes over 4 partitions ─────────
  const CITY4 = ['Oslo', 'Rome', 'Lima', 'Pune'];
  const NAMES = ['Ada', 'Bo', 'Cy', 'Di', 'Ed', 'Flo', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kai', 'Lu', 'Mo', 'Ned', 'Oz', 'Pia'];
  const PEOPLE0 = () => NAMES.map((n, i) => ({ n, city: CITY4[(i * 7 + 3) % 4], live: true }));
  const homeOf = n => fnv('user#' + n) % 4, idxHome = c => fnv('city#' + c) % 4;

  // ───────── Step 5: a friendship graph ─────────
  const GN = [['Ada', 90, 120], ['Bo', 200, 70], ['Cy', 180, 190], ['Di', 300, 130], ['Ed', 70, 250], ['Flo', 300, 250], ['Gus', 410, 70], ['Hal', 420, 190],
    ['Ivy', 190, 310], ['Jo', 520, 120], ['Kai', 540, 250], ['Lu', 400, 320], ['Mo', 80, 360], ['Ned', 560, 360]];
  const GE = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 6], [2, 3], [2, 8], [4, 12], [3, 5], [3, 7], [6, 9], [7, 9], [7, 10], [5, 11], [8, 12], [10, 13], [11, 13], [5, 8]];
  const ADJ = GN.map((_, i) => GE.filter(e => e.includes(i)).map(e => e[0] === i ? e[1] : e[0]));
  function bfs(src, depth) {
    const dist = GN.map(() => -1), hops = []; dist[src] = 0; let fr = [src], edges = 0, probes = 0;
    for (let d = 1; d <= depth; d++) { const nx = []; probes += fr.length; fr.forEach(u => ADJ[u].forEach(v => { edges++; hops.push([u, v, d]); if (dist[v] < 0) { dist[v] = d; nx.push(v); } })); fr = nx; }
    return { dist, edges, probes, hops };
  }

  // ───────── Step 6: DynamoDB ─────────
  const ST = [['USER#ada', 'PROFILE', 'name=Ada, city=London', ''], ['USER#ada', 'ORDER#2025-03-02#o101', 'total=42', 'ORDER#o101'], ['USER#ada', 'ORDER#2025-04-11#o102', 'total=310', 'ORDER#o102'],
    ['USER#ada', 'ORDER#2025-05-01#o104', 'total=9', 'ORDER#o104'], ['USER#bo', 'PROFILE', 'name=Bo, city=Paris', ''], ['USER#bo', 'ORDER#2025-04-12#o103', 'total=35', 'ORDER#o103'],
    ['USER#cy', 'PROFILE', 'name=Cy, city=Oslo', ''], ['USER#cy', 'ORDER#2025-05-03#o105', 'total=330', 'ORDER#o105']];
  const SQ = [
    ['all', "Ada + all her orders", r => r[0] === 'USER#ada', ['--key-condition-expression "PK = :pk"', '--expression-attribute-values \'{":pk":{"S":"USER#ada"}}\''], 'Table'],
    ['since', 'Ada\'s orders since April', r => r[0] === 'USER#ada' && r[1] >= 'ORDER#2025-04' && r[1] < 'ORDER#2026', ['--key-condition-expression "PK = :pk AND SK BETWEEN :a AND :b"', '--expression-attribute-values \'{":pk":{"S":"USER#ada"},":a":{"S":"ORDER#2025-04"},":b":{"S":"ORDER#2026"}}\''], 'Table'],
    ['byid', 'Order o103 by id', r => r[3] === 'ORDER#o103', ['--index-name GSI1', '--key-condition-expression "GSI1PK = :o"', '--expression-attribute-values \'{":o":{"S":"ORDER#o103"}}\''], 'GSI1'],
  ];
  const PKS = [['date', 'order_date', 'all of today\'s writes share one key'], ['status', 'status', '3 values, 80% are PENDING'], ['user', 'user_id', 'millions of users, spread evenly'], ['shard', 'order_date#0-9', 'write sharding: 10 suffixes']];
  function pkKey(mode, r) {
    if (mode === 'date') return '2026-12-05';
    if (mode === 'status') { const x = r(); return x < 0.8 ? 'PENDING' : x < 0.95 ? 'SHIPPED' : 'DONE'; }
    if (mode === 'user') return 'user#' + Math.floor(r() * 1e6);
    return '2026-12-05#' + Math.floor(r() * 10);
  }

  // ───────── Step 7: pick a model ─────────
  const PICK = [
    ['Shopping cart / session store', 'Key-value', 'Always fetched by one key (session id), needs very low latency, the value is opaque. Redis, DynamoDB.'],
    ['Product catalog, every item has different attributes', 'Document', 'Each product is read as a whole and fields vary per category. MongoDB, Couchbase, PostgreSQL jsonb.'],
    ['Sensor readings per device, newest first', 'Wide-column', 'Partition by device, cluster by time: one partition read returns a sorted time slice. Cassandra, ScyllaDB, Bigtable.'],
    ['Bank ledger with transfers and reports', 'Relational', 'Multi-row transactions, constraints and ad-hoc joins for reporting. PostgreSQL, MySQL.'],
    ['Fraud rings, "people you may know"', 'Graph', 'The questions are about paths several hops long. Neo4j, Amazon Neptune.'],
  ];

  Course.register({
    id: 'nosql',
    state: () => ({ qps: 30000, hist: 1, model: 'rel', q: 'q1', anim: 99, qt: { byUser: true, byProd: false, byId: false }, orders: ORD.map(o => o.slice()), qtLog: null, qtSeq: 106,
      ix: 'none', people: PEOPLE0(), pend: null, ixLog: null, gsrc: 0, gdep: 2, dmode: 'single', sq: 'all', pk: 'date', wps: 3000, part: null, thr: 0, acc: 0, pick: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why NoSQL appeared', tag: 'Story',
        body: `<p>By the mid-2000s web giants had more traffic than the biggest single database server could handle. Buying a bigger machine (<b>scaling up</b>) hits a ceiling, so they spread data over many cheap machines (<b>scaling out</b>), giving up joins and some guarantees to do it.</p>
               <p>Drag the traffic up. Click the timeline.</p>`,
        note: ['Not "no SQL"', 'Many people now read it as "not only SQL". Cassandra has CQL, DynamoDB has PartiQL, and relational databases gained JSON columns. The real choice is the data model and how it scales.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const q = st.qps, CAP = 150000, load = q / CAP, nodes = Math.max(1, Math.ceil(q / 20000));
            let s = T(16, 24, `${D.big(q)} requests per second`, 'bb-h', 'start');
            // scale up
            const sz = 40 + Math.min(1, Math.log10(Math.max(q, 1000) / 1000) / Math.log10(CAP / 1000)) * 90;
            s += R(16, 40, 296, 250, 'alt', 12) + T(30, 62, 'Scale up: one big server', 'bb-b', 'start');
            s += `<g>` + R(164 - sz / 2, 190 - sz / 2, sz, sz, load > 1 ? 'bad' : 'acc', 10) + T(164, 194, load > 1 ? 'overloaded' : 'SQL', load > 1 ? 'bb-x' : 'bb-b') + '</g>';
            s += T(30, 266, 'CPU', 'bb-s', 'start') + R(62, 256, 230, 12, '', 4) + R(62, 256, 230 * Math.min(1, load), 12, load > 1 ? 'badf' : load > 0.7 ? 'hot' : 'full', 4) + T(292, 282, load > 1 ? `needs ${load.toFixed(1)}× the biggest machine` : `${Math.round(load * 100)}% of the biggest machine`, load > 1 ? 'bb-x' : 'bb-s', 'end');
            // scale out
            s += R(328, 40, 296, 250, 'alt', 12) + T(342, 62, `Scale out: ${nodes} commodity node${nodes > 1 ? 's' : ''}`, 'bb-b', 'start');
            const show = Math.min(nodes, 60), per = q / nodes;
            for (let i = 0; i < show; i++) { const x = 346 + (i % 10) * 27, y = 78 + Math.floor(i / 10) * 27; s += R(x, y, 22, 22, 'full', 4) + `<rect x="${x + 3}" y="${y + 17}" width="${16 * Math.min(1, per / 20000)}" height="2.5" style="fill:#fff"/>`; }
            if (nodes > 60) s += T(610, 266, `+${nodes - 60} more`, 'bb-s', 'end');
            s += T(342, 282, `≈ ${D.big(per)} req/s per node · hash(key) → node`, 'bb-s', 'start');
            // timeline
            s += T(16, 320, 'Timeline', 'bb-b', 'start') + L(30, 352, 610, 352, 'thin');
            HIST.forEach(([y, n], i) => { const x = 60 + i * 104, on = st.hist === i; s += `<g data-id="h${i}">` + `<circle cx="${x}" cy="352" r="${on ? 9 : 6}" style="fill:${on ? 'var(--on)' : 'var(--accent)'}"/>` + T(x, 340, y, 'bb-s') + T(x, 376, n, on ? 'bb-b' : 'bb-t', 'middle', 'style="font-size:11px"') + R(x - 50, 330, 100, 52, 'ghost', 6, 'style="opacity:0"') + '</g>'; });
            s += R(16, 394, 608, 62, 'on', 10) + D.para(30, 416, HIST[st.hist][2], 92, 'bb-t', 16);
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">traffic <input type="range" min="3" max="7" step="0.02" value="${Math.log10(st.qps)}" id="ns-q" style="width:260px"><b id="ns-qv">${D.big(st.qps)}/s</b></label>`, 'bottom');
          let warned = false;
          o.querySelector('#ns-q').addEventListener('input', e => { st.qps = Math.round(Math.pow(10, +e.target.value)); o.querySelector('#ns-qv').textContent = D.big(st.qps) + '/s'; if (st.qps > 150000 && !warned) { warned = true; api.toast('No single machine is big enough any more'); } draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.hist = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Four families, four APIs', lines: [C('-- key-value (Redis)'), 'SET session:9f2c "{...}" EX 3600', '', C('-- document (MongoDB)'), 'db.products.insertOne({ name: "Lamp", watts: 40 })', '', C('-- wide-column (Cassandra CQL)'), D.sql("INSERT INTO readings (device, ts, temp) VALUES ('d7', toTimestamp(now()), 21.5);"), '', C('-- graph (Neo4j Cypher)'), "MATCH (a:Person)-[:FRIEND]->(b) RETURN b.name"], hl: [] }),
        panel: st => { const n = Math.max(1, Math.ceil(st.qps / 20000)); return { title: 'Capacity (illustrative)', rows: [{ k: 'Traffic', v: D.big(st.qps) + '/s' }, { k: 'Biggest single server', sub: 'assumed', v: '150k/s' }, { k: 'Commodity node', sub: 'assumed', v: '20k/s' }, { k: 'Nodes needed', v: n, hl: true }], foot: 'Capacities are made-up round numbers to show the shape: one machine has a hard ceiling, a cluster grows by adding nodes.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Same data, five models', tag: 'Play',
        body: `<p>Users, orders and items, stored five ways. A <b>relational</b> schema splits them into tables and joins. A <b>document</b> store can <b>embed</b> orders inside the user or <b>reference</b> them. <b>Key-value</b> stores opaque blobs. <b>Wide-column</b> groups rows in a <b>partition</b>, sorted by a <b>clustering key</b>.</p>
               <p>Pick a model and a query. Count what gets read.</p>`,
        note: ['The NoSQL rule', 'Relational design starts from the data and normalises. NoSQL design starts from the <b>access patterns</b>: list your queries first, then shape the data so each one is a single lookup.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const cs = layout(st.model), r = runQuery(st.model, st.q), shown = new Set(r.hits.slice(0, st.anim));
            let s = '';
            cs.forEach(c => {
              s += T(c.x, 20, c.title, 'bb-b', 'start', 'style="font-size:11.5px"');
              let y = 30;
              c.items.forEach(it => {
                const h = it.lines.length * 13 + 9, on = shown.has(it.id), order = r.hits.indexOf(it.id);
                s += R(c.x, y, c.w, h, on ? (r.scan ? 'bad' : 'on') : 'alt', 5) + it.lines.map((l, i) => T(c.x + 6, y + 16 + i * 13, D.esc(l), it.hdr && i === 0 ? 'bb-b' : 'bb-m', 'start', `style="font-size:${it.hdr && i === 0 ? 10.5 : 9.5}px"`)).join('');
                if (on) s += `<circle cx="${c.x + c.w - 9}" cy="${y + 9}" r="7" style="fill:${r.scan ? 'var(--bad)' : 'var(--on)'}"/>` + T(c.x + c.w - 9, y + 12.5, order + 1, 'bb-w', 'middle', 'style="font-size:9px"');
                y += h + 4;
              });
            });
            // result card
            s += R(446, 12, 178, 196, r.scan ? 'bad' : 'acc', 10) + T(458, 34, 'this query costs', 'bb-s', 'start');
            s += T(458, 66, r.rt, 'bb-h', 'start', 'style="font-size:26px"') + T(492, 66, r.rt === 1 ? 'round trip' : 'round trips', 'bb-t', 'start');
            s += T(458, 100, r.records, 'bb-h', 'start', 'style="font-size:26px"') + T(492, 100, 'records read', 'bb-t', 'start');
            s += T(458, 130, r.scan ? '⚠ full scan: no key for this' : r.rt === 1 && r.records <= 3 ? '✓ one cheap lookup' : r.rt === 1 ? '✓ one request (a join)' : 'several requests', r.scan ? 'bb-x' : 'bb-g', 'start', 'style="font-size:11px"');
            s += D.para(458, 156, { rel: 'Joins rebuild the object on every read.', emb: 'Reads the whole aggregate in one go.', ref: 'Smaller documents, more lookups.', kv: 'Blazing for known keys, blind otherwise.', wide: 'Sorted partition = fast slices.' }[st.model], 26, 'bb-s', 14);
            s += R(446, 220, 178, 180, 'dark', 10) + T(458, 240, 'what the app sends', 'bb-w', 'start', 'style="opacity:.7;font-size:10px"');
            let ty = 258; r.trace.forEach(l => D.wrap(l, 27).forEach(w => { if (ty < 394) s += T(458, ty, D.esc(w), 'bb-w', 'start', 'style="font-size:9.5px"'); ty += 13; }));
            api.svg(SVG(640, 520, s));
          };
          const play = () => { clearInterval(tmr); st.anim = 0; tmr = setInterval(() => { st.anim++; draw(); if (st.anim >= runQuery(st.model, st.q).hits.length) { clearInterval(tmr); api.refresh(); } }, 220); };
          const o = api.overlay(D.btns(MODELS, st.model, 'm') + '<span style="flex-basis:100%;height:0"></span>' + D.btns(QUERIES, st.q, 'q'), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { st.model = b.dataset.m; D.selBtn(o, 'm', st.model); } if (b.dataset.q) { st.q = b.dataset.q; D.selBtn(o, 'q', st.q); } play(); draw(); api.refresh(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => { const r = runQuery(st.model, st.q); return { title: MODELS.find(m => m[0] === st.model)[1], lines: r.trace.map(l => /^(SELECT|  )/.test(l) ? D.sql(l) : /^(#|\/\/|--)/.test(l.trim()) ? C(D.esc(l)) : D.esc(l)), hl: [0] }; },
        panel: st => ({ title: 'All three queries', rows: QUERIES.map(([q, n]) => { const r = runQuery(st.model, q); return { k: n, v: r.scan ? 'scan' : `${r.rt} rt · ${r.records} rec`, hl: q === st.q }; }), foot: 'rt = round trips from the app. A model wins the queries it was designed for and loses the rest.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Denormalise for your queries', tag: 'Play',
        body: `<p>Cassandra and DynamoDB cannot join, so you keep <b>one table per query</b>, each partitioned by what that query looks up. The same order is written several times: reads become single lookups, while writes and updates get <b>multiplied</b>.</p>
               <p>Add query tables, place orders, then try renaming a product.</p>`,
        note: ['Keeping copies in sync', 'Cassandra offers logged <code>BATCH</code> so all copies are eventually written. Many teams instead stream changes (change data capture) to update the derived tables.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const on = QT.filter(([k]) => st.qt[k]), L0 = st.qtLog || {};
            let s = '';
            QT.forEach(([k, name, pk], i) => {
              const x = 16 + i * 206, w = 196, act = st.qt[k];
              s += `<g data-id="t${k}">` + R(x, 10, w, 30, act ? 'full' : 'ghost', 8) + T(x + w / 2, 30, name, act ? 'bb-wb' : 'bb-s', 'middle', 'style="font-size:12px"') + '</g>';
              if (!act) { s += T(x + w / 2, 70, 'click to create', 'bb-s'); return; }
              s += T(x + 6, 56, `PRIMARY KEY ((${pk}), …)`, 'bb-s', 'start', 'style="font-size:9.5px"');
              const parts = qtRows(st.orders, k); let y = 64;
              Object.keys(parts).sort().forEach(pkv => {
                const rows = parts[pkv], h = 16 + rows.length * 13, hitP = L0.q && L0.q[0] === k && L0.q[1] === pkv;
                if (y + h > 322) { if (y < 330) s += T(x + 6, 332, '… more partitions', 'bb-s', 'start'); y = 999; return; }
                s += R(x, y, w, h, hitP ? 'on' : 'alt', 5) + T(x + 6, y + 12, pk + ' = ' + pkv, 'bb-b', 'start', 'style="font-size:10px"');
                rows.forEach((o, j) => { const fresh = L0.added === o[0], ren = L0.ren && o[3].some(x => x[0] === L0.ren); s += T(x + 12, y + 25 + j * 13, D.esc(`${o[0]} ${o[1]} ${itemsTxt(o[3])}`), fresh ? 'bb-o' : ren ? 'bb-x' : 'bb-m', 'start', 'style="font-size:9.5px"'); });
                y += h + 3;
              });
            });
            // log
            s += R(16, 344, 608, 54, L0.bad ? 'bad' : 'acc', 10);
            s += D.para(30, 366, L0.msg || 'Each enabled table holds a full copy of every order, keyed for one query.', 92, 'bb-t', 16);
            api.svg(SVG(640, 520, s));
          };
          const query = (t, v, label) => {
            if (st.qt[t]) st.qtLog = { q: [t, v], msg: `${label}: one partition read from ${QT.find(x => x[0] === t)[1]}. ✓` };
            else { const any = QT.find(([k]) => st.qt[k]); st.qtLog = { bad: true, msg: `${label}: no table is keyed by that, so it needs ALLOW FILTERING, a scan of all ${st.orders.length} orders on every node.` }; }
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="add">+ place order</button><button class="sbtn" data-a="ren">rename Mug → Cup</button><button class="sbtn bb-chip" data-a="qu">orders of u1</button><button class="sbtn bb-chip" data-a="qp">orders with Lamp</button><button class="sbtn bb-chip" data-a="qi">order o103</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'add') { const r = D.rng(st.qtSeq), id = 'o' + st.qtSeq++, u = ['u1', 'u2', 'u3'][Math.floor(r() * 3)], items = [[PRODS[Math.floor(r() * 4)], 1 + Math.floor(r() * 3)]]; if (r() < 0.5) { const p = PRODS[Math.floor(r() * 4)]; if (p !== items[0][0]) items.push([p, 1]); } const ord = [id, u, '06-0' + (1 + Math.floor(r() * 9)), items]; st.orders.push(ord); const writes = QT.filter(([k]) => st.qt[k]).reduce((acc, [k]) => acc + (k === 'byProd' ? new Set(items.map(x => x[0])).size : 1), 0); st.qtLog = { added: id, msg: `Order ${id} written ${writes} time${writes > 1 ? 's' : ''} (one row per table${st.qt.byProd ? ', one per product in orders_by_product' : ''}).` }; }
            if (a === 'ren') { const from = st.orders.some(o => o[3].some(x => x[0] === 'Mug')) ? 'Mug' : 'Cup', to = from === 'Mug' ? 'Cup' : 'Mug'; let n = 0; QT.forEach(([k]) => { if (!st.qt[k]) return; Object.values(qtRows(st.orders, k)).forEach(rows => rows.forEach(o => { if (o[3].some(x => x[0] === from)) n++; })); }); st.orders = st.orders.map(o => [o[0], o[1], o[2], o[3].map(([p, q]) => [p === from ? to : p, q])]); st.qtLog = { ren: to, bad: n > 3, msg: `Renaming ${from} → ${to} rewrote ${n} rows across ${QT.filter(([k]) => st.qt[k]).length} table(s). In SQL it is one UPDATE to the products table.` }; }
            if (a === 'qu') query('byUser', 'u1', 'orders of u1');
            if (a === 'qp') query('byProd', 'Lamp', 'orders with Lamp');
            if (a === 'qi') query('byId', 'o103', 'order o103');
            draw(); api.refresh();
          });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const k = g.dataset.id.slice(1); st.qt[k] = !st.qt[k]; if (!QT.some(([x]) => st.qt[x])) st.qt[k] = true; st.qtLog = null; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Cassandra CQL', lines: [D.sql('CREATE TABLE orders_by_user ('), '  user_id text, order_date date, order_id text, items map&lt;text,int&gt;,', '  ' + D.sql('PRIMARY KEY ((user_id), order_date, order_id)'), ') ' + D.sql('WITH CLUSTERING ORDER BY (order_date DESC, order_id ASC);'), '', D.sql('CREATE TABLE orders_by_product ('), '  product text, order_id text, user_id text,', '  ' + D.sql('PRIMARY KEY ((product), order_id));'), '', D.sql('BEGIN BATCH'), D.sql("  INSERT INTO orders_by_user (...) VALUES (...);"), D.sql("  INSERT INTO orders_by_product (...) VALUES (...);"), D.sql('APPLY BATCH;')], hl: st.qtLog && st.qtLog.added ? [9, 10, 11, 12] : [2] }),
        panel: st => { const on = QT.filter(([k]) => st.qt[k]); const rows = on.reduce((a, [k]) => a + Object.values(qtRows(st.orders, k)).reduce((x, r) => x + r.length, 0), 0); return { title: 'Copies', rows: [{ k: 'Orders', v: st.orders.length }, { k: 'Query tables', v: on.length }, { k: 'Rows stored', v: rows, hl: true }, { k: 'Copies per order', v: (rows / st.orders.length).toFixed(1) }], foot: 'Storage is cheap; cross-node joins at scale are not. That trade is the heart of query-first design.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Secondary indexes', tag: 'Play',
        body: `<p>Data is split across partitions by its <b>key</b> (here, the user). A query by <b>city</b> doesn't know where to go. A <b>local index</b> lives on each partition, so a query still asks every partition. A <b>global index</b> is partitioned by city: one hop, but every write updates two places, <b>asynchronously</b>.</p>
               <p>Pick an index, query, then add a user and query quickly.</p>`,
        note: ['Real systems', 'Cassandra secondary indexes and MongoDB indexes on a sharded collection are local. DynamoDB global secondary indexes (GSIs) are global and eventually consistent; its local secondary indexes are local.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const Lg = st.ixLog || {};
            let s = R(232, 14, 176, 40, 'dark', 10) + T(320, 39, 'client / router', 'bb-wb');
            for (let p = 0; p < 4; p++) {
              const x = 16 + p * 154, y = 76, contacted = Lg.nodes && Lg.nodes.includes(p);
              s += L(320, 54, x + 70, y, contacted ? 'flow' : 'thin');
              s += R(x, y, 144, 222, contacted ? 'on' : 'alt', 10) + T(x + 10, y + 20, `partition ${p}`, 'bb-b', 'start');
              const rows = st.people.filter(u => homeOf(u.n) === p);
              rows.slice(0, 6).forEach((u, i) => { const m = Lg.city && u.city === Lg.city && u.live, yy = y + 30 + i * 18; s += R(x + 8, yy, 128, 15, m ? 'hot' : u.n === Lg.added ? 'ok' : '', 3) + T(x + 14, yy + 11, `${u.n}  ·  ${u.city}`, 'bb-m', 'start', 'style="font-size:10px"'); });
              if (rows.length > 6) s += T(x + 136, y + 20, `+${rows.length - 6} more`, 'bb-s', 'end', 'style="font-size:9.5px"');
              // index area
              if (st.ix === 'local') { const cs = {}; rows.forEach(u => (cs[u.city] = cs[u.city] || []).push(u.n)); s += L(x + 8, y + 146, x + 136, y + 146, 'thin') + T(x + 10, y + 162, 'local index', 'bb-s', 'start', 'style="font-size:9.5px"'); Object.keys(cs).sort().forEach((c, i) => { s += T(x + 10, y + 178 + i * 12, D.esc(`${c} → ${cs[c].join(',')}`).slice(0, 26), 'bb-s', 'start', 'style="font-size:9px"'); }); }
              if (st.ix === 'global') { const mine = CITY4.filter(c => idxHome(c) === p); s += L(x + 8, y + 146, x + 136, y + 146, 'thin') + T(x + 10, y + 162, 'global index slice', 'bb-s', 'start', 'style="font-size:9.5px"'); mine.forEach((c, i) => { const ns = st.people.filter(u => u.city === c && u.live && !(st.pend && st.pend.n === u.n)).map(u => u.n); s += T(x + 10, y + 178 + i * 12, D.esc(`${c} → ${ns.join(',')}`).slice(0, 26), 'bb-a', 'start', 'style="font-size:9px"'); if (st.pend && st.pend.city === c) s += T(x + 10, y + 178 + mine.length * 12, `+ ${st.pend.n} (pending…)`, 'bb-o', 'start', 'style="font-size:9px"'); }); }
            }
            s += R(16, 310, 608, 84, Lg.stale ? 'bad' : 'acc', 10);
            s += T(30, 332, Lg.title || 'Ready', 'bb-b', 'start') + D.para(30, 352, Lg.msg || 'Query users in a city. Watch which partitions get a request.', 92, 'bb-t', 16);
            api.svg(SVG(640, 520, s));
          };
          const query = city => {
            const matches = st.people.filter(u => u.city === city), homes = [...new Set(matches.map(u => homeOf(u.n)))];
            let found = matches.filter(u => !(st.pend && st.pend.n === u.n && st.ix === 'global')).map(u => u.n);
            const lg = { city };
            if (st.ix === 'none') Object.assign(lg, { nodes: [0, 1, 2, 3], title: `Scatter + full scan: 4 requests, ${st.people.length} rows read`, msg: `No index: every partition scans all its rows. Found ${found.join(', ')}.` });
            if (st.ix === 'local') Object.assign(lg, { nodes: [0, 1, 2, 3], title: `Scatter-gather: 4 requests, ${matches.length} rows read`, msg: `Each partition checks its own small index, but all 4 must answer (even those with no match). Latency = the slowest partition.` });
            if (st.ix === 'global') { const pend = st.pend && st.pend.city === city; Object.assign(lg, { nodes: [idxHome(city)], stale: pend, title: `Global index: 1 request to partition ${idxHome(city)}`, msg: pend ? `Stale read! ${st.pend.n} was written to their home partition but the index update hasn't arrived yet. Found only ${found.join(', ')}.` : `The index slice for ${city} lives on one partition and stores the names (projected), so one request answers it: ${found.join(', ')}.` }); }
            st.ixLog = lg; draw(); api.refresh();
          };
          const o = api.overlay(D.btns([['none', 'no index'], ['local', 'local index'], ['global', 'global index']], st.ix, 'ix') + CITY4.map(c => `<button class="sbtn bb-chip" data-c="${c}">find ${c}</button>`).join('') + '<button class="sbtn pri" data-a="w">+ add user</button>', 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.ix) { st.ix = b.dataset.ix; D.selBtn(o, 'ix', st.ix); st.ixLog = null; draw(); api.refresh(); }
            if (b.dataset.c) query(b.dataset.c);
            if (b.dataset.a === 'w') {
              const extra = ['Quinn', 'Rae', 'Sol', 'Tess', 'Uma', 'Vic'], n = extra[(st.people.length - 16) % 6] + (st.people.length >= 22 ? st.people.length : ''), city = 'Oslo';
              st.people.push({ n, city, live: true }); const home = homeOf(n), ih = idxHome(city);
              st.ixLog = { added: n, nodes: st.ix === 'global' ? [home, ih] : [home], title: st.ix === 'global' ? `Write: 2 partitions (${home} for the row, ${ih} for the index)` : `Write: 1 partition (${home})`, msg: st.ix === 'global' ? `${n} (Oslo) is stored now; the global index is updated asynchronously. Query Oslo right away to catch it stale.` : st.ix === 'local' ? `${n} and its local index entry are written together on partition ${home}.` : `${n} (Oslo) is stored on partition ${home}.` };
              if (st.ix === 'global') { clearTimeout(tmr); st.pend = { n, city }; tmr = setTimeout(() => { st.pend = null; draw(); api.refresh(); api.toast('Index caught up: eventual consistency'); }, 2500); }
              draw(); api.refresh();
            }
          });
          api.onLeave(() => { clearTimeout(tmr); st.pend = null; });
          draw();
        },
        code: st => ({ title: { none: 'No index', local: 'Local index (Cassandra)', global: 'Global index (DynamoDB GSI)' }[st.ix], lines: st.ix === 'global' ? ['aws dynamodb update-table --table-name users \\', '  --attribute-definitions AttributeName=city,AttributeType=S \\', '  --global-secondary-index-updates \'[{"Create":{', '    "IndexName":"city-index",', '    "KeySchema":[{"AttributeName":"city","KeyType":"HASH"}],', '    "Projection":{"ProjectionType":"INCLUDE","NonKeyAttributes":["name"]}}}]\'', '', C('# GSI reads are eventually consistent only'), "aws dynamodb query --table-name users --index-name city-index \\", "  --key-condition-expression 'city = :c'"] : st.ix === 'local' ? [D.sql('CREATE INDEX users_city ON users (city);'), D.sql("SELECT name FROM users WHERE city = 'Oslo';"), C('-- coordinator sends this to every token range'), '', C('-- MongoDB, sharded on user_id:'), 'db.users.createIndex({ city: 1 })', 'db.users.find({ city: "Oslo" })   // scatter-gather'] : [D.sql("SELECT name FROM users WHERE city = 'Oslo'"), D.sql('  ALLOW FILTERING;'), C('-- Cassandra refuses without ALLOW FILTERING,'), C('-- because it must read every partition')], hl: [0] }),
        panel: st => ({ title: 'Cost per operation', rows: [{ k: 'Read: partitions asked', v: st.ix === 'global' ? 1 : 4, hl: true }, { k: 'Write: partitions touched', v: st.ix === 'global' ? 2 : 1 }, { k: 'Index consistency', v: st.ix === 'global' ? 'eventual' : st.ix === 'local' ? 'with the row' : '–' }, { k: 'Users', v: st.people.length }], foot: 'Rows are placed by a real FNV-1a hash of the user name, the index slices by a hash of the city.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Graph databases', tag: 'Play',
        body: `<p>Some questions are about <b>paths</b>: friends of friends, who is linked to a fraud ring. A <b>graph database</b> such as Neo4j stores each relationship as a record pointing straight at both nodes, so following one is a direct jump instead of an index lookup.</p>
               <p>Click a person and change the depth.</p>`,
        note: ['In SQL', 'Each extra hop is one more self-join on a friendships table (or one more round of a <code>WITH RECURSIVE</code> query). Fine for 2 hops; painful at 5 on a big graph.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const b = bfs(st.gsrc, st.gdep), col = ['var(--on)', 'var(--accent)', 'color-mix(in srgb,var(--accent) 55%,var(--panel))', 'color-mix(in srgb,var(--accent) 30%,var(--panel))'];
            let s = '';
            GE.forEach(([a, c]) => { const lv = Math.max(b.dist[a], b.dist[c]), tr = b.dist[a] >= 0 && b.dist[c] >= 0 && Math.abs(b.dist[a] - b.dist[c]) === 1; s += `<line class="ns-edge ${tr ? (lv === 1 ? 'e1' : 'e2') : ''}" x1="${GN[a][1]}" y1="${GN[a][2]}" x2="${GN[c][1]}" y2="${GN[c][2]}"/>`; });
            GN.forEach(([n, x, y], i) => { const d = b.dist[i]; s += `<g data-id="g${i}"><circle cx="${x}" cy="${y}" r="22" style="fill:${d >= 0 ? col[d] : 'var(--panel)'};stroke:${d === 0 ? 'var(--on)' : 'var(--line)'};stroke-width:2"/>` + T(x, y + 4, n, d >= 0 && d < 2 ? 'bb-wb' : 'bb-b', 'middle', 'style="font-size:12px"') + (d > 0 ? T(x + 20, y - 16, d, 'bb-s', 'start') : '') + '</g>'; });
            const cnt = [1, 2, 3].map(d => b.dist.filter(x => x === d).length);
            s += R(16, 400, 608, 54, 'alt', 10) + T(30, 422, `${GN[st.gsrc][0]}: ${cnt[0]} friends` + (st.gdep > 1 ? `, ${cnt[1]} friends-of-friends` : '') + (st.gdep > 2 ? `, ${cnt[2]} at 3 hops` : ''), 'bb-b', 'start');
            s += T(30, 442, `graph: ${b.edges} pointer hops   ·   SQL: ${st.gdep} self-join${st.gdep > 1 ? 's' : ''}, ${b.probes} index probes (~log₂ E pages each)`, 'bb-s', 'start');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(D.btns([[1, 'depth 1'], [2, 'depth 2'], [3, 'depth 3']], st.gdep, 'd'), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.gdep = +b.dataset.d; D.selBtn(o, 'd', st.gdep); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.gsrc = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => { const n = GN[st.gsrc][0]; return { title: 'Cypher vs SQL', lines: [C('// Neo4j Cypher'), `MATCH (me:Person {name: '${n}'})-[:FRIEND*1..${st.gdep}]-(p)`, 'WHERE p &lt;&gt; me', 'RETURN DISTINCT p.name;', '', C('-- PostgreSQL'), D.sql('WITH RECURSIVE reach(id, depth) AS ('), D.sql(`  SELECT b, 1 FROM friendships WHERE a = '${n}'`), D.sql('  UNION'), D.sql('  SELECT f.b, r.depth + 1 FROM reach r'), D.sql('  JOIN friendships f ON f.a = r.id'), D.sql(`  WHERE r.depth < ${st.gdep})`), D.sql('SELECT DISTINCT id FROM reach;')], hl: [1] }; },
        panel: st => { const b = bfs(st.gsrc, st.gdep); return { title: 'Traversal', rows: [{ k: 'Start', v: GN[st.gsrc][0] }, { k: 'Reached', v: b.dist.filter(d => d > 0).length + ' people', hl: true }, { k: 'Edges followed', v: b.edges }, { k: 'Frontier expansions', v: b.probes }], foot: 'A real breadth-first search. On a social graph each hop multiplies the frontier, which is why 3+ hops get expensive anywhere.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'DynamoDB: one table, good keys', tag: 'Deep dive',
        body: `<p><b>Single-table design</b> stores users and orders in one table. Items sharing a <b>partition key</b> (PK) form an item collection, sorted by <b>sort key</b> (SK), so one <code>Query</code> fetches a user with their orders. A <b>GSI</b> adds a second access path.</p>
               <p>Keys must also <b>spread load</b>: each partition serves at most 1,000 writes/s. Switch to the hot-partition demo.</p>`,
        note: ['Hot keys', 'DynamoDB\'s adaptive capacity shifts throughput to busy partitions and can split them, but one single key still can\'t exceed the per-partition limit. Write sharding adds a random suffix to spread it.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const drawSingle = () => {
            const q = SQ.find(x => x[0] === st.sq);
            let s = T(16, 22, `Table "shop"  ·  query: ${q[1]}  ·  using ${q[4]}`, 'bb-b', 'start');
            const cx = [16, 110, 300, 440], hd = ['PK', 'SK', 'attributes', 'GSI1PK'];
            s += R(16, 34, 608, 24, 'dark', 6) + hd.map((h, i) => T(cx[i] + 8, 50, h, 'bb-w', 'start')).join('');
            ST.forEach((r, i) => { const y = 58 + i * 30, m = q[2](r), first = i === 0 || ST[i - 1][0] !== r[0]; s += R(16, y, 608, 30, m ? 'on' : i % 2 ? 'alt' : '', 0) + (first ? L(16, y, 624, y, 'acc') : '') + r.map((v, j) => T(cx[j] + 8, y + 19, D.esc(v), j === 0 && !first ? 'bb-s' : 'bb-m', 'start', `style="font-size:10.5px;${j === 0 && !first ? 'opacity:.45' : ''}"`)).join(''); });
            const n = ST.filter(q[2]).length;
            s += R(16, 306, 608, 62, 'acc', 10) + T(30, 328, `1 request · ${n} item${n > 1 ? 's' : ''} returned`, 'bb-b', 'start') + D.para(30, 348, st.sq === 'byid' ? 'Orders carry GSI1PK = ORDER#id, so the GSI is a second table keyed by order id, maintained automatically (eventually consistent).' : 'Items in one partition are stored sorted by SK, so a range of SKs (begins_with, BETWEEN) is one contiguous read.', 90, 'bb-s', 14);
            return s;
          };
          const drawHot = () => {
            const P = st.part || new Array(8).fill(0);
            let s = T(16, 22, `${D.num(st.wps)} writes/s · partition key = ${PKS.find(p => p[0] === st.pk)[1]}`, 'bb-b', 'start') + T(16, 40, PKS.find(p => p[0] === st.pk)[2], 'bb-s', 'start');
            const X0 = 60, Y0 = 62, Y1 = 262, ym = v => Y1 - Math.min(1.25, v / 1000) / 1.25 * (Y1 - Y0);
            s += L(X0, ym(1000), 620, ym(1000), 'bad', 'stroke-dasharray="6 4"') + T(620, ym(1000) - 6, '1,000 WCU per partition', 'bb-x', 'end', 'style="font-size:10.5px"');
            [0, 500, 1000].forEach(v => { s += T(X0 - 6, ym(v) + 4, v, 'bb-s', 'end'); });
            P.forEach((v, i) => { const x = X0 + 10 + i * 69, ok = Math.min(v, 1000), over = Math.max(0, v - 1000); s += R(x, ym(ok), 52, Y1 - ym(ok), 'full', 3) + (over ? R(x, ym(Math.min(v, 1250)), 52, ym(1000) - ym(Math.min(v, 1250)), 'badf', 3) : '') + T(x + 26, Y1 + 16, 'P' + i, 'bb-s') + T(x + 26, ym(Math.min(v, 1250)) - 6, D.num(v), over ? 'bb-x' : 'bb-s', 'middle', 'style="font-size:10px"'); });
            const tot = st.acc + st.thr;
            s += R(16, 296, 608, 60, st.thr > 0 ? 'bad' : 'ok', 10) + T(30, 320, `accepted ${D.num(st.acc)}/s   ·   throttled ${D.num(st.thr)}/s`, 'bb-b', 'start') + T(30, 342, st.thr ? `${Math.round(st.thr / Math.max(1, tot) * 100)}% of writes get ProvisionedThroughputExceededException and must retry` : 'Load is spread: every partition is under its limit.', 'bb-s', 'start');
            return s;
          };
          const tick = () => { const r = D.rng(Math.floor(Math.random() * 1e9)), P = new Array(8).fill(0), n = 400; for (let i = 0; i < n; i++) P[fnv(pkKey(st.pk, r)) % 8] += st.wps / n; st.part = P.map(Math.round); st.acc = st.part.reduce((a, v) => a + Math.min(v, 1000), 0); st.thr = st.part.reduce((a, v) => a + Math.max(0, v - 1000), 0); };
          const draw = () => { api.svg(SVG(640, 520, st.dmode === 'single' ? drawSingle() : drawHot())); };
          const ctrls = () => st.dmode === 'single' ? SQ.map(q => `<button class="sbtn bb-chip ${st.sq === q[0] ? 'bb-sel' : ''}" data-q="${q[0]}">${q[1]}</button>`).join('') : D.btns(PKS.map(p => [p[0], p[1]]), st.pk, 'pk') + `<label class="slider bb-sl">writes/s <input type="range" min="500" max="6000" step="100" value="${st.wps}" id="ns-w"><b id="ns-wv">${st.wps}</b></label>`;
          const o = api.overlay('', 'bottom');
          const mount = () => {
            o.innerHTML = D.btns([['single', 'single-table design'], ['hot', 'hot partition demo']], st.dmode, 'dm') + '<span style="flex-basis:100%;height:0"></span>' + ctrls();
            const w = o.querySelector('#ns-w'); if (w) w.addEventListener('input', e => { st.wps = +e.target.value; o.querySelector('#ns-wv').textContent = st.wps; tick(); draw(); api.refresh(); });
            clearInterval(tmr); if (st.dmode === 'hot') { tick(); tmr = setInterval(() => { tick(); draw(); api.refresh(); }, 700); }
          };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.dm) { st.dmode = b.dataset.dm; mount(); }
            if (b.dataset.q) { st.sq = b.dataset.q; D.selBtn(o, 'q', st.sq); }
            if (b.dataset.pk) { st.pk = b.dataset.pk; D.selBtn(o, 'pk', st.pk); tick(); if (st.pk === 'shard') api.toast('Reads now need 10 queries (one per suffix), merged in the app'); }
            draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(tmr));
          mount(); draw();
        },
        code: st => st.dmode === 'single' ? { title: 'AWS CLI', lines: ['aws dynamodb query --table-name shop \\'].concat(SQ.find(q => q[0] === st.sq)[3].map((l, i, a) => '  ' + D.esc(l) + (i < a.length - 1 ? ' \\' : '')), ['', C('# item collection for one user:'), C('#   PK=USER#ada  SK=PROFILE'), C('#   PK=USER#ada  SK=ORDER#2025-03-02#o101 …'), C('# Query is always on ONE partition key;'), C('# Scan reads the whole table (avoid).')]), hl: [1] } : { title: 'Write sharding', lines: [C('# writes: pick a random suffix'), "pk = f\"{order_date}#{random.randint(0, 9)}\"", 'table.put_item(Item={"PK": pk, "SK": order_id, ...})', '', C('# reads: fan out over all suffixes and merge'), 'for s in range(10):', '    table.query(KeyConditionExpression=Key("PK").eq(f"{day}#{s}"))', '', C('# limits per partition (on-demand or provisioned):'), C('#   3,000 read units/s, 1,000 write units/s')], hl: st.pk === 'shard' ? [1] : [9] },
        panel: st => st.dmode === 'single' ? { title: 'Access patterns', rows: SQ.map(q => ({ k: q[1], v: q[4] + ' · 1 req', hl: q[0] === st.sq })), foot: 'Design steps: list access patterns → choose PK/SK so each is one Query → add a GSI for the rest.' } : { title: 'Partitions', rows: [{ k: 'Partition key', v: PKS.find(p => p[0] === st.pk)[1] }, { k: 'Hottest partition', v: D.num(Math.max(...(st.part || [0]))) + '/s', hl: true }, { k: 'Throttled', v: D.num(st.thr) + '/s' }, { k: 'Keys → partitions', sub: 'FNV hash', v: '8 partitions' }], foot: 'Each tick samples 400 real keys, hashes them to 8 partitions and caps each at 1,000 writes/s.' },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>NoSQL trades joins and flexible queries for <b>scale-out</b> and <b>predictable single-key access</b>. Design starts from the access patterns, keys must spread load, and secondary indexes cost extra writes. Click a workload to see a good fit.</p>
               <p>Next: searching text by words, not keys.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            PICK.forEach((p, i) => { const y = 14 + i * 50; s += `<g data-id="pk${i}">` + R(16, y, 608, 42, st.pick === i ? 'on' : 'alt', 9) + T(30, y + 26, D.esc(p[0]), 'bb-t', 'start', 'style="font-size:13px"') + '</g>'; });
            const p = PICK[st.pick];
            s += `<g class="bb-pop">` + R(16, 276, 608, 150, 'acc', 12) + T(34, 306, 'good fit', 'bb-s', 'start') + T(34, 334, p[1], 'bb-h', 'start', 'style="font-size:22px"') + D.para(34, 366, p[2], 76, 'bb-t', 18) + '</g>';
            api.svg(SVG(640, 450, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.pick = +g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'Questions before choosing', lines: [C('# 1. What are the exact queries, and how often?'), C('# 2. Do I need multi-row transactions?'), C('# 3. Will one key get most of the traffic?'), C('# 4. Will I need ad-hoc reporting later?'), C('#    (then keep a relational copy or a warehouse)')], hl: [] }),
        quiz: [
          { q: 'In a wide-column table with PRIMARY KEY ((user_id), order_date), which query is one partition read?', o: ['All orders of user u1, newest first', 'All orders on 2025-05-01 for every user', 'Order o103 by its id'], a: 0, why: 'The partition key is user_id and rows inside it are sorted by order_date.' },
          { q: 'Why does a DynamoDB table keyed by today\'s date throttle under heavy writes?', o: ['Dates are not allowed as keys', 'Every write lands on one partition, capped at about 1,000 writes/s', 'Dates use more storage'], a: 1, why: 'One hot key means one partition. Write sharding with suffixes spreads it.' },
          { q: 'What is the cost of a global secondary index?', o: ['Reads must contact every partition', 'Each write also updates the index on another partition, and index reads can be stale', 'It cannot be queried'], a: 1, why: 'Global indexes are partitioned by the indexed value and updated asynchronously.' },
        ],
      },
    ],
  });
})();
