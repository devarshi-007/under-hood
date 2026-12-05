// Databases course · LSM-Trees & Write-Optimized Storage
(() => {
  // ---- shared helpers for these db lessons (guarded copy in each file; DBK belongs to the other lessons) ----
  window.DBA = window.DBA || (() => {
    const css = document.createElement('style'); css.id = 'dba-css';
    css.textContent = `svg .dba-t{fill:var(--ink);font:600 12px var(--sans)} svg .dba-b{fill:var(--ink);font:800 14px var(--sans)} svg .dba-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .dba-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dba-m{fill:var(--ink);font:700 12px var(--mono)} svg .dba-w{fill:#fff;font:700 12px var(--mono)} svg .dba-wb{fill:#fff;font:800 13px var(--sans)}
      svg .dba-big{fill:var(--ink);font:800 26px var(--mono)} svg .dba-acc{fill:var(--accent)} svg .dba-onc{fill:var(--on)} svg .dba-badc{fill:var(--bad)} svg .dba-err{fill:var(--bad);font:700 12px var(--mono)}
      svg .dba-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dba-r.alt{fill:var(--panel2)} svg .dba-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .dba-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .dba-r.full{fill:var(--accent);stroke:var(--accent)} svg .dba-r.hot{fill:var(--on);stroke:var(--on)}
      svg .dba-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .dba-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .dba-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .dba-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .dba-r.blue{fill:color-mix(in srgb,#4a7fd4 22%,var(--panel));stroke:#4a7fd4;stroke-width:2} svg .dba-r.bluef{fill:#4a7fd4;stroke:#4a7fd4}
      svg .dba-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .dba-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4} svg .dba-r.none{fill:none;stroke:none}
      svg .dba-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dba-l.acc{stroke:var(--accent);stroke-width:2.5} svg .dba-l.on{stroke:var(--on);stroke-width:3} svg .dba-l.bad{stroke:var(--bad);stroke-width:2.5} svg .dba-l.thin{stroke-width:1;stroke:var(--line)} svg .dba-l.dash{stroke-dasharray:5 4}
      svg .dba-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:dba-flow .5s linear infinite} @keyframes dba-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover>.dba-r{stroke:var(--accent);stroke-width:2.5}
      svg .dba-pop{animation:dba-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes dba-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .dba-blink{animation:dba-blink 1.1s infinite} @keyframes dba-blink{50%{opacity:.35}}
      .dba-sql{font:600 13px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;flex:1;max-width:620px;outline:none}
      .dba-sql:focus{border-color:var(--accent)} .dba-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.dba-sel{background:var(--accent);border-color:var(--accent);color:#fff}
      .dba-bar{display:flex;flex-direction:column;gap:6px;align-items:center;width:100%} .dba-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;width:100%}
      .dba-lab{font:700 12px var(--mono);color:var(--ink2)}`;
    if (!document.getElementById('dba-css')) document.head.appendChild(css);
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="dba-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="dba-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="dba-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="dba-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="dba-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'dba-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="dba-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|EXISTS|IS|ORDER BY|GROUP BY|PARTITION BY|HAVING|JOIN|LEFT JOIN|ON|AS|WITH|RECURSIVE|UNION ALL|UNION|OVER|ROWS|RANGE|BETWEEN|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT ROW|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|ADD|COLUMN|TABLE|INDEX|CONCURRENTLY|PRIMARY KEY|FOREIGN KEY|REFERENCES|CASCADE|RESTRICT|CHECK|UNIQUE|DEFAULT|CONSTRAINT|BEGIN|COMMIT|LIMIT|DESC|ASC|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|EXPLAIN|ANALYZE|integer|bigint|text|numeric|jsonb|boolean|date|timestamptz|uuid|serial|GENERATED ALWAYS AS IDENTITY)\b/g, '<span class="k">$1</span>');
    D.fmt = v => v === null || v === undefined ? 'NULL' : typeof v === 'boolean' ? (v ? 'true' : 'false') : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 100) / 100) : String(v);
    // small table grid. o: {cw, rh, title, key, cls(ri)->class, dim:Set, rid(ri)->id, hdr(ci)->class}
    D.table = (x, y, cols, rows, o = {}) => {
      const cw = o.cw || cols.map(() => 80), rh = o.rh || 24, W = cw.reduce((a, b) => a + b, 0);
      let s = '';
      if (o.title) s += D.T(x, y - 8, o.title, 'dba-b', 'start');
      s += D.R(x, y, W, rh, 'dark', 6);
      let cx = x; cols.forEach((c, i) => { s += D.T(cx + 7, y + rh / 2 + 4, (o.key === i ? '🔑' : '') + c, 'dba-w', 'start'); cx += cw[i]; });
      rows.forEach((r, ri) => {
        const yy = y + rh * (ri + 1), cls = o.cls ? o.cls(ri) : (ri % 2 ? 'alt' : '');
        s += `<g ${o.rid ? `data-id="${o.rid(ri)}"` : ''} ${o.dim && o.dim.has(ri) ? 'opacity=".32"' : ''}>` + D.R(x, yy, W, rh, cls, 0);
        cx = x; r.forEach((v, i) => { s += D.T(cx + 7, yy + rh / 2 + 4, D.esc(D.fmt(v)), 'dba-m', 'start', v === null ? 'style="fill:var(--ink3);font-style:italic"' : ''); cx += cw[i]; });
        s += '</g>';
      });
      return s;
    };
    // horizontal meter
    D.meter = (x, y, w, label, frac, txt, cls = 'full') => D.T(x, y - 5, label, 'dba-s', 'start') + D.R(x, y, w, 14, 'alt', 4) + D.R(x, y, Math.max(3, w * Math.min(1, Math.max(0, frac))), 14, cls, 4) + D.T(x + w, y - 5, txt, 'dba-m', 'end');
    // arc gauge 0..1
    D.gauge = (cx, cy, r, frac, big, small, cls = 'var(--accent)') => {
      const a = f => Math.PI * (1 - f), px = f => cx + r * Math.cos(a(f)), py = f => cy - r * Math.sin(a(f)), f = Math.min(0.999, Math.max(0.001, frac));
      return `<path d="M${px(0)},${py(0)} A${r},${r} 0 0 1 ${px(1)},${py(1)}" style="fill:none;stroke:var(--line);stroke-width:16;stroke-linecap:round"/>
        <path d="M${px(0)},${py(0)} A${r},${r} 0 0 1 ${px(f)},${py(f)}" style="fill:none;stroke:${cls};stroke-width:16;stroke-linecap:round;transition:all .3s"/>` + D.T(cx, cy - 8, big, 'dba-big') + D.T(cx, cy + 14, small, 'dba-s');
    };
    D.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    D.pick = (o, sel, attr) => o.querySelectorAll(`[${attr}]`).forEach(b => b.classList.toggle('dba-sel', b.getAttribute(attr) === String(sel)));
    return D;
  })();
  const { SVG, R, T, L, K, C, N, esc, fmt } = DBA;
  const sum = a => a.reduce((x, y) => x + y, 0);

  // ---------------- step 1: in-place vs append ----------------
  const RW = n => { const r = DBA.rng(5); return Array.from({ length: n }, () => r() * 1000 | 0); };
  const STREAM = RW(32);

  // ---------------- step 2: memtable as a real skip list ----------------
  const MCAP = 6;
  function slInsert(M, key, val) {
    // M.nodes sorted by key; each node {k, v, h}; returns search path [[level, nodeIndex|-1]]
    const path = []; let lvl = 3, idx = -1;
    while (lvl >= 0) { while (true) { const nxt = M.nodes.findIndex((n, i) => i > idx && n.h > lvl); if (nxt >= 0 && M.nodes[nxt].k < key) { idx = nxt; path.push([lvl, idx]); } else break; } path.push([lvl, idx]); lvl--; }
    const ex = M.nodes.findIndex(n => n.k === key);
    if (ex >= 0) { M.nodes[ex].v = val; return { path, upd: true }; }
    let h = 1; while (h < 4 && M.r() < 0.5) h++;
    M.nodes.splice(idx + 1, 0, { k: key, v: val, h });
    return { path, at: idx + 1 };
  }
  const WP0 = () => ({ r: DBA.rng(8), nodes: [], wal: [], imm: null, ssts: [], seq: 0, last: null, path: [], msg: 'PUT some keys' });

  // ---------------- Bloom filter ----------------
  const fnv = (s, seed) => { let h = 2166136261 ^ seed; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0; };
  const bpos = (key, m, k) => { const s = String(key), h1 = fnv(s, 0), h2 = fnv(s, 0x9747b28c) | 1; return Array.from({ length: k }, (_, i) => (h1 + i * h2) % m); };
  function bloom(keys, m, k) { const bits = new Uint8Array(m); keys.forEach(x => bpos(x, m, k).forEach(p => bits[p] = 1)); return { bits, m, k, has: x => bpos(x, m, k).every(p => bits[p]) }; }
  const WORDS = ['apple', 'pear', 'fig', 'kiwi', 'lime', 'plum', 'date', 'peach', 'mango', 'grape', 'melon', 'lemon', 'cherry', 'guava', 'olive', 'quince', 'papaya', 'banana', 'apricot', 'lychee', 'yuzu', 'durian', 'feijoa', 'loquat', 'medlar', 'salak', 'sloe', 'ugli', 'jujube', 'nectarine'];
  const PROBES = ['apple', 'mango', 'cherry', 'tomato', 'onion', 'carrot', 'garlic', 'potato'];

  // ---------------- step 3: read path over a fixed tree ----------------
  const RP = (() => {
    const r = DBA.rng(31), take = (lo, hi, n) => { const s = new Set(); while (s.size < n) s.add(lo + (r() * (hi - lo + 1) | 0)); return [...s].sort((a, b) => a - b); };
    const mem = [12, 57, 83];
    const l0 = [take(5, 95, 4), take(10, 90, 4)];                 // overlapping ranges, newest first
    const l1 = [take(1, 24, 4), take(25, 49, 4), take(50, 74, 4), take(75, 99, 4)];
    const l2 = Array.from({ length: 8 }, (_, i) => take(i * 12.5 + 1 | 0, (i + 1) * 12.5 | 0, 6));
    return { mem, levels: [{ name: 'L0', files: l0, overlap: true }, { name: 'L1', files: l1 }, { name: 'L2', files: l2 }] };
  })();
  function readPath(key, useBloom) {
    const steps = []; let reads = 0, found = null, skipped = 0;
    if (RP.mem.includes(key)) return { steps: [{ where: 'mem', hit: true }], reads, found: 'memtable', skipped };
    steps.push({ where: 'mem', hit: false });
    for (const [li, lv] of RP.levels.entries()) {
      const cands = lv.overlap ? lv.files.map((f, fi) => fi) : lv.files.map((f, fi) => fi).filter(fi => key >= lv.files[fi][0] && key <= lv.files[fi][lv.files[fi].length - 1]);
      if (!lv.overlap && !cands.length) { steps.push({ where: lv.name, fence: true, none: true }); continue; }
      for (const fi of cands) {
        const f = lv.files[fi], range = key >= f[0] && key <= f[f.length - 1];
        if (!range) { steps.push({ where: lv.name, fi, out: true }); continue; }
        const bf = bloom(f, f.length * 10, 3);
        if (useBloom && !bf.has(key)) { steps.push({ where: lv.name, fi, bloomNo: true }); skipped++; continue; }
        reads++;
        const hit = f.includes(key);
        steps.push({ where: lv.name, fi, read: true, hit, fp: useBloom && !hit });
        if (hit) { found = `${lv.name} file ${fi + 1}`; return { steps, reads, found, skipped }; }
      }
    }
    return { steps, reads, found, skipped };
  }

  // ---------------- step 5: leveled vs tiered compaction ----------------
  const merge = runs => { const m = new Map(); runs.forEach(run => run.forEach(([k, v]) => { if (!m.has(k)) m.set(k, v); })); return [...m.entries()].sort((a, b) => a[0] - b[0]); };  // runs newest first
  function compSim(nw) {
    const r = DBA.rng(77), keys = Array.from({ length: nw }, () => r() * 60 | 0);
    const mk = () => ({ mem: [], written: 0, user: 0, levels: [[], [], [], []], flashes: [] });
    const Lv = mk(), Ti = mk();
    const FILE = 4, TARGET = [Infinity, 8, 24, 72];
    const flush = S => { const run = merge([S.mem.slice().reverse()]); S.written += run.length; S.mem = []; return run; };
    const lvCompact = () => {
      // L0 → L1 when 2 files
      if (Lv.levels[0].length >= 2) {
        const l0 = Lv.levels[0], lo = Math.min(...l0.map(f => f[0][0])), hi = Math.max(...l0.map(f => f[f.length - 1][0]));
        const over = Lv.levels[1].filter(f => !(f[f.length - 1][0] < lo || f[0][0] > hi)), keep = Lv.levels[1].filter(f => !over.includes(f));
        const out = merge([...l0, ...over]); Lv.written += out.length;
        const files = []; for (let i = 0; i < out.length; i += FILE) files.push(out.slice(i, i + FILE));
        Lv.levels[0] = []; Lv.levels[1] = [...keep, ...files].sort((a, b) => a[0][0] - b[0][0]); Lv.flashes.push(1);
      }
      for (let li = 1; li < 3; li++) {
        let guard = 0;
        while (sum(Lv.levels[li].map(f => f.length)) > TARGET[li] && guard++ < 20) {
          const pick = Lv.levels[li][(Lv.written + li) % Lv.levels[li].length], lo = pick[0][0], hi = pick[pick.length - 1][0];
          const over = Lv.levels[li + 1].filter(f => !(f[f.length - 1][0] < lo || f[0][0] > hi)), keep = Lv.levels[li + 1].filter(f => !over.includes(f));
          const out = merge([pick, ...over]); Lv.written += out.length;
          const files = []; for (let i = 0; i < out.length; i += FILE) files.push(out.slice(i, i + FILE));
          Lv.levels[li] = Lv.levels[li].filter(f => f !== pick); Lv.levels[li + 1] = [...keep, ...files].sort((a, b) => a[0][0] - b[0][0]); Lv.flashes.push(li + 1);
        }
      }
    };
    const tiCompact = () => { for (let li = 0; li < 3; li++) if (Ti.levels[li].length >= 3) { const out = merge(Ti.levels[li]); Ti.written += out.length; Ti.levels[li] = []; Ti.levels[li + 1].unshift(out); Ti.flashes.push(li + 1); } };
    keys.forEach((k, i) => {
      [Lv, Ti].forEach(S => { S.user++; S.mem.push([k, 'v' + i]); });
      if (Lv.mem.length >= 4) { Lv.flashes = []; Lv.levels[0].unshift(flush(Lv)); lvCompact(); }
      if (Ti.mem.length >= 4) { Ti.flashes = []; Ti.levels[0].unshift(flush(Ti)); tiCompact(); }
    });
    const live = new Set(keys).size;
    const stats = S => { const ent = sum(S.levels.map(l => sum(l.map(f => f.length)))), dk = new Set(S.levels.flatMap(l => l.flatMap(f => f.map(e => e[0])))).size; return { wa: S.user ? S.written / S.user : 0, space: dk ? ent / dk : 1, ent }; };
    const lvRuns = Lv.levels[0].length + Lv.levels.slice(1).filter(l => l.length).length, tiRuns = sum(Ti.levels.map(l => l.length));
    return { Lv: { ...Lv, ...stats(Lv), runs: lvRuns }, Ti: { ...Ti, ...stats(Ti), runs: tiRuns }, live, n: nw };
  }

  // ---------------- step 6: tombstones ----------------
  const TB0 = () => ({ mem: [], l0: [], l1: [['user:42', 'v2 · Bo'], ['user:50', 'Cy']], l2: [['user:17', 'Al'], ['user:42', 'v1 · Bob'], ['user:63', 'Di']], msg: 'user:42 has two old versions on disk', early: false, get: null, deleted: false });

  // ---------------- step 7: RUM ----------------
  function rum(T, sizeIdx) {
    const ratio = [16, 160, 1600, 16000, 160000][sizeIdx];                 // data size / memtable size
    const Lv = Math.max(1, Math.ceil(Math.log(ratio) / Math.log(T)));
    return {
      L: Lv,
      leveled: { wa: Lv * (T + 1) / 2, runs: Lv, space: 1 + 1 / (T - 1) },
      tiered: { wa: Lv, runs: Lv * (T - 1), space: Math.min(T, 1 + (T - 1)) },
    };
  }
  const SIZES = ['1 GB', '10 GB', '100 GB', '1 TB', '10 TB'];

  // bloom scene shared by steps 4 and 8
  function bloomScene(api) {
    const st = api.st, B = st.bf;
    const draw = () => {
      const keys = WORDS.slice(0, B.n), f = bloom(keys, B.m, B.k);
      let fp = 0; const TESTS = 2000; for (let i = 0; i < TESTS; i++) if (f.has('x' + i + 'q')) fp++;
      const theory = Math.pow(1 - Math.exp(-B.k * B.n / B.m), B.k), kopt = B.m / B.n * Math.LN2;
      const q = B.q, qp = q ? bpos(q, B.m, B.k) : [], ins = keys.includes(q), lastKeyPos = bpos(keys[keys.length - 1], B.m, B.k);
      let s = T(20, 52, `bit array: m = ${B.m} bits, k = ${B.k} hash functions, n = ${B.n} keys`, 'dba-b', 'start');
      const per = 32, cw = 660 / per;
      for (let i = 0; i < B.m; i++) { const x = 20 + (i % per) * cw, y = 64 + Math.floor(i / per) * 30, qh = qp.includes(i), lk = !q && lastKeyPos.includes(i);
        s += R(x, y, cw - 2, 24, qh ? (f.bits[i] ? 'hot' : 'badf') : lk ? 'on' : f.bits[i] ? 'full' : '', 3) + T(x + cw / 2 - 1, y + 16, f.bits[i], f.bits[i] && !qh ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:10px"'); }
      const by = 64 + 6 * 30 + 16;
      s += T(20, by + 4, 'inserted keys:', 'dba-s', 'start');
      keys.slice(0, 16).forEach((w, i) => s += T(130 + (i % 8) * 70, by + 4 + Math.floor(i / 8) * 16, w, 'dba-s', 'start', w === keys[keys.length - 1] && !q ? 'style="fill:var(--on)"' : ''));
      if (keys.length > 16) s += T(680, by + 20, `+${keys.length - 16}`, 'dba-s', 'end');
      s += T(20, by + 50, 'test a word:', 'dba-s', 'start');
      PROBES.forEach((w, i) => s += `<g data-id="q${w}">` + R(110 + i * 71, by + 34, 64, 24, B.q === w ? 'full' : '', 12) + T(142 + i * 71, by + 50, w, B.q === w ? 'dba-w' : 'dba-m', 'middle', 'style="font-size:11px"') + '</g>');
      const qy = by + 72;
      if (q) { const maybe = f.has(q);
        s += R(20, qy, 660, 40, maybe ? (ins ? 'ok' : 'on') : 'bad', 10) + T(36, qy + 25, `contains("${q}")? bits ${qp.join(', ')} → ${maybe ? (ins ? 'MAYBE (and it really is there)' : 'MAYBE, but it is NOT there: a false positive!') : 'DEFINITELY NOT (a 0 bit) → skip the disk read'}`, 'dba-m', 'start', 'style="font-size:11px"'); }
      else s += T(350, qy + 25, 'amber = bits set by the last inserted key · test a word above', 'dba-s');
      const fy = qy + 66;
      s += DBA.meter(20, fy, 660, `measured false-positive rate (${TESTS} absent keys tested)`, Math.min(1, fp / TESTS * 2), (fp / TESTS * 100).toFixed(1) + '%', fp / TESTS > 0.1 ? 'hot' : 'full');
      s += DBA.meter(20, fy + 38, 660, 'theory: (1 − e^(−kn/m))^k', Math.min(1, theory * 2), (theory * 100).toFixed(1) + '%', 'bluef');
      s += T(20, fy + 72, `bits per key: ${(B.m / B.n).toFixed(1)} · best k for this ratio ≈ ${kopt.toFixed(1)}`, 'dba-b', 'start');
      api.svg(SVG(700, 540, s));
    };
    api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const w = g.dataset.id.slice(1); B.q = B.q === w ? null : w; draw(); api.refresh(); });
    const o = api.overlay(`<label class="slider">m bits <input type="range" min="32" max="192" step="32" value="${B.m}" id="ls-m" style="width:90px"><b id="ls-mv">${B.m}</b></label><label class="slider">k <input type="range" min="1" max="8" value="${B.k}" id="ls-k" style="width:80px"><b id="ls-kv">${B.k}</b></label><label class="slider">n keys <input type="range" min="1" max="30" value="${B.n}" id="ls-n" style="width:90px"><b id="ls-nv">${B.n}</b></label>`, 'bottom');
    [['m', 'ls-m'], ['k', 'ls-k'], ['n', 'ls-n']].forEach(([k, id]) => o.querySelector('#' + id).oninput = e => { B[k] = +e.target.value; o.querySelector('#' + id + 'v').textContent = B[k]; draw(); api.refresh(); });
    draw();
  }
  const bloomCode = st => ({ title: 'Bloom filter', lines: [K('def') + ' add(key):', '    ' + K('for') + ' i ' + K('in') + ' range(k):', '        bits[(h1(key) + i*h2(key)) % m] = 1', '', K('def') + ' might_contain(key):', '    ' + K('return') + ' all(bits[(h1(key) + i*h2(key)) % m]', '               ' + K('for') + ' i ' + K('in') + ' range(k))', '', C('# RocksDB: ~10 bits/key → about 1% false positives'), 'table_options.filter_policy.reset(', '    NewBloomFilterPolicy(' + N('10') + '));'], hl: st.bf.q ? [5, 6] : [2] });
  const bloomPanel = st => { const B = st.bf, th = Math.pow(1 - Math.exp(-B.k * B.n / B.m), B.k); return { title: 'Filter', rows: [{ k: 'Bits per key', v: (B.m / B.n).toFixed(1) }, { k: 'Hash functions', v: B.k }, { k: 'False positives (theory)', v: (th * 100).toFixed(2) + '%', hl: true }, { k: 'False negatives', v: '0, never' }],
    foot: 'Burton Bloom described the idea in 1970. A "no" is always right; a "maybe" costs one wasted read at worst. That trade is why every LSM engine keeps a filter per SSTable in RAM.' }; };

  Course.register({
    id: 'lsm',
    state: () => ({
      rw: 0, wp: WP0(), rk: 47, rb: true, rpk: 0,
      bf: { m: 128, k: 3, n: 12, q: 'tomato' },
      cn: 0, tb: TB0(), tq: 500,
      rT: 10, rS: 3,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why random writes hurt', tag: 'Play',
        body: `<p>A B-tree updates rows <b>in place</b>: each insert rewrites the whole 8 KB page that holds its key, wherever that page is. With random keys, writes land all over the disk. An append-only <b>log</b> writes rows one after another, packing many rows into each page write.</p>
               <p>Play 32 random inserts into both and compare.</p>`,
        note: ['Recap', 'The <a href="#/indexes">B-tree lesson</a> ended with a first look at LSM-trees. This lesson takes them apart: the write path, the read path, Bloom filters, compaction and deletes.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const n = st.rw, keys = STREAM.slice(0, n);
            let s = '';
            const lane = (y, title) => R(20, y, 660, 150, 'alt', 12) + T(36, y + 22, title, 'dba-b', 'start');
            s += lane(50, 'B-tree: update the page where the key belongs') + lane(220, 'Log: append to the end');
            // disk strips: 32 pages
            const pw = 620 / 32;
            const bt = new Array(32).fill(0), lastB = n ? Math.floor(keys[n - 1] / 1000 * 32) : -1;
            keys.forEach(k => bt[Math.floor(k / 1000 * 32)]++);
            for (let i = 0; i < 32; i++) s += R(40 + i * pw, 80, pw - 2, 50, i === lastB ? 'hot' : bt[i] ? 'full' : '', 3) + (bt[i] ? T(40 + i * pw + pw / 2 - 1, 110, bt[i], i === lastB ? 'dba-m' : 'dba-w', 'middle', 'style="font-size:10px"') : '');
            if (n) { const hx = 40 + lastB * pw + pw / 2; s += `<path d="M ${hx - 8} 148 L ${hx} 136 L ${hx + 8} 148 Z" style="fill:var(--on)"/>`; }
            const seek = keys.reduce((a, k, i) => a + (i ? Math.abs(Math.floor(k / 1000 * 32) - Math.floor(keys[i - 1] / 1000 * 32)) : 0), 0);
            s += T(40, 162, `${n} page writes (8 KB each for a ~100 B row) · head travelled ${seek} pages`, 'dba-m', 'start');
            const perPage = 8, lp = Math.ceil(n / perPage);
            for (let i = 0; i < 32; i++) { const filled = Math.max(0, Math.min(perPage, n - i * perPage)); s += R(40 + i * pw, 250, pw - 2, 50, filled ? (i === lp - 1 ? 'hot' : 'full') : '', 3) + (filled ? T(40 + i * pw + pw / 2 - 1, 280, filled, i === lp - 1 ? 'dba-m' : 'dba-w', 'middle', 'style="font-size:10px"') : ''); }
            if (n) { const hx = 40 + (lp - 1) * pw + pw / 2; s += `<path d="M ${hx - 8} 318 L ${hx} 306 L ${hx + 8} 318 Z" style="fill:var(--on)"/>`; }
            s += T(40, 332, `${lp} page writes (rows batched ${perPage} per page here) · head moved ${Math.max(0, lp - 1)} pages`, 'dba-m', 'start');
            // time estimate
            const hdd = n * 10 + 0, log = lp * 0.1;
            s += T(20, 392, 'on a hard disk (≈10 ms per random write, ≈0.1 ms per sequential page; illustrative):', 'dba-s', 'start');
            s += DBA.meter(20, 412, 660, 'B-tree', n ? 1 : 0, hdd.toFixed(0) + ' ms', 'hot') + DBA.meter(20, 452, 660, 'log', n ? log / Math.max(hdd, 0.001) : 0, log.toFixed(1) + ' ms', 'full');
            api.svg(SVG(700, 480, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.rw = 0; tm = setInterval(() => { st.rw++; draw(); api.refresh(); if (st.rw >= 32) stop(); }, 140); };
          const o = api.overlay(`<button class="sbtn pri" data-a="p">▶ 32 random inserts</button>`, 'bottom');
          o.addEventListener('click', play);
          api.onLeave(stop);
          if (!st.rw) play(); else draw();
        },
        code: st => ({ title: 'Two ways to store a write', lines: [C('# B-tree (in place)'), K('def') + ' insert(k, v):', '    page = find_leaf(k)          ' + C('# random location'), '    page.add(k, v)', '    write(page)                  ' + C('# 8 KB for 100 B'), '', C('# log-structured (append)'), K('def') + ' insert(k, v):', '    buffer.append(k, v)          ' + C('# in RAM'), '    ' + K('if') + ' buffer.full():', '        append_to_file(buffer)  ' + C('# one big sequential write')], hl: st.rw % 2 ? [4] : [10] }),
        panel: st => { const n = st.rw; return { title: 'After ' + n + ' inserts', rows: [{ k: 'B-tree page writes', v: n }, { k: 'Log page writes', v: Math.ceil(n / 8) }, { k: 'Bytes written per byte of data', sub: 'B-tree', v: n ? '≈ 80×' : '–', hl: true }], foot: 'SSDs have no head to move, but they still prefer big sequential writes: random small writes trigger internal garbage collection on flash erase blocks.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The write path: WAL, memtable, SSTable', tag: 'Play',
        body: `<p>An LSM write does two cheap things: append to the <b>WAL</b> (for durability) and insert into the <b>memtable</b>, a sorted structure in RAM (usually a <b>skip list</b>). When the memtable fills, it is frozen and <b>flushed</b> as an immutable, sorted <b>SSTable</b> file. Nothing on disk is ever modified.</p>
               <p>PUT keys and watch the skip list search path.</p>`,
        note: ['Skip lists', 'A skip list (William Pugh, 1990) is a sorted linked list with random "express lanes". Search starts at the top lane and drops down: O(log n) on average, and easy to make concurrent. LevelDB and RocksDB use one for the memtable.'],
        scene(api) {
          const st = api.st, W = st.wp; let tm = null;
          const draw = () => {
            let s = '';
            // WAL tape
            s += R(20, 46, 660, 46, 'dark', 10) + T(32, 64, 'WAL (append-only file on disk)', 'dba-w', 'start', 'style="font-size:10px;opacity:.8"');
            W.wal.slice(-14).forEach((w, i) => s += R(32 + i * 46, 70, 42, 16, w.gone ? 'ghost' : i === Math.min(13, W.wal.length - 1) ? 'hot' : 'acc', 3) + T(53 + i * 46, 82, w.k, w.gone ? 'dba-s' : 'dba-m', 'middle', 'style="font-size:10px"'));
            // skip list
            const sy = 120, lh = 26, nodes = W.nodes, nx = i => 110 + i * 88;
            s += R(20, sy - 8, 660, 4 * lh + 46, 'alt', 12) + T(30, sy + 8, `memtable (skip list) ${nodes.length}/${MCAP}`, 'dba-s', 'start');
            for (let lv = 0; lv < 4; lv++) { const y = sy + 22 + (3 - lv) * lh;
              s += R(30, y, 60, lh - 6, 'dark', 4) + T(60, y + 14, 'L' + lv, 'dba-w');
              let prevX = 90; nodes.forEach((n, i) => { if (n.h > lv) { const onP = W.path.some(([pl, pi]) => pl === lv && pi === i); s += L(prevX, y + 10, nx(i), y + 10, onP ? 'on' : 'thin'); prevX = nx(i) + 70; } });
              s += L(prevX, y + 10, 670, y + 10, 'thin');
              nodes.forEach((n, i) => { if (n.h > lv) { const onP = W.path.some(([pl, pi]) => pl === lv && pi === i), isNew = W.last === n.k; s += R(nx(i), y, 70, lh - 6, isNew ? 'hot' : onP ? 'on' : 'acc', 4) + T(nx(i) + 35, y + 14, `${n.k}`, 'dba-m', 'middle', 'style="font-size:11px"'); } });
            }
            // immutable memtable
            const iy = 290;
            s += R(20, iy, 200, 74, W.imm ? 'blue' : 'ghost', 10) + T(120, iy + 18, 'immutable memtable', 'dba-s');
            if (W.imm) W.imm.forEach((n, i) => s += T(32 + (i % 3) * 62, iy + 40 + Math.floor(i / 3) * 18, `${n.k}=${n.v}`, 'dba-m', 'start', 'style="font-size:10px"'));
            if (W.imm) s += `<path class="dba-l flow" d="M 222 ${iy + 37} H 260"/>`;
            // SSTables
            s += T(270, iy + 10, 'L0 SSTables (newest first)', 'dba-s', 'start');
            W.ssts.slice(0, 2).forEach((t, j) => { const x = 270 + j * 206, y = iy + 18;
              s += `<g class="${j === 0 && t.fresh ? 'dba-pop' : ''}">` + R(x, y, 196, 100, '', 8) + T(x + 98, y + 14, `SST #${t.id}  (${t.e[0][0]}…${t.e[t.e.length - 1][0]})`, 'dba-s');
              const blocks = [['data', t.e.slice(0, 3).map(e => e[0]).join(' ')], ['data', t.e.slice(3).map(e => e[0]).join(' ')], ['index', 'first keys'], ['bloom', '10 bits/key'], ['footer', 'offsets']];
              blocks.forEach(([n, d], b) => { s += R(x + 6, y + 20 + b * 15.5, 184, 14, b < 2 ? 'acc' : b === 3 ? 'on' : 'alt', 2) + T(x + 12, y + 31 + b * 15.5, n, 'dba-s', 'start', 'style="font-size:9px"') + T(x + 184, y + 31 + b * 15.5, d, 'dba-s', 'end', 'style="font-size:9px"'); });
              s += '</g>'; });
            if (W.ssts.length > 2) s += T(680, iy + 10, `+${W.ssts.length - 2} older`, 'dba-s', 'end');
            s += T(20, 438, esc(W.msg), 'dba-b', 'start', 'style="fill:var(--accent)"');
            api.svg(SVG(700, 460, s));
          };
          const later = []; const clear = () => { later.forEach(clearTimeout); later.length = 0; };
          const put = key => {
            W.seq++; const v = 'v' + W.seq;
            W.wal.push({ k: key });
            const r = slInsert(W, key, v); W.path = r.path; W.last = key;
            W.msg = r.upd ? `PUT ${key}: already in memtable, value replaced in place (RAM only)` : `PUT ${key}: WAL append + skip-list insert (followed the amber path)`;
            if (W.nodes.length >= MCAP && !W.imm) {
              W.imm = W.nodes; W.nodes = []; W.path = []; W.msg = 'memtable full → frozen as immutable; a new empty memtable takes writes';
              later.push(setTimeout(() => { const id = W.ssts.length + 1; W.ssts.forEach(t => t.fresh = false); W.ssts.unshift({ id, e: W.imm.map(n => [n.k, n.v]), fresh: true }); W.wal.forEach(w => { if (W.imm.some(n => n.k === w.k)) w.gone = true; }); W.imm = null; W.msg = `flushed to SST #${id}: one sequential write; its WAL records can now be deleted`; draw(); api.refresh(); api.toast('Flush!'); }, 1100));
            }
            draw(); api.refresh();
          };
          const o = api.overlay(`<input class="dba-sql" id="ls-k" style="max-width:90px" placeholder="key" value="42"><button class="sbtn pri" data-a="put">PUT</button><button class="sbtn" data-a="rnd">PUT random</button><button class="sbtn" data-a="r5">PUT ×5</button><button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
          const inp = o.querySelector('#ls-k');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'put') { const k = parseInt(inp.value, 10); if (!isNaN(k)) put(Math.max(0, Math.min(999, k))); }
            if (a === 'rnd') put(1 + (W.r() * 98 | 0));
            if (a === 'r5') { for (let i = 0; i < 5; i++) put(1 + (W.r() * 98 | 0)); }
            if (a === 'reset') { clear(); Object.assign(W, WP0()); draw(); api.refresh(); } });
          inp.onkeydown = e => { if (e.key === 'Enter') o.querySelector('[data-a=put]').click(); };
          api.onLeave(clear);
          if (!W.seq) { [30, 70, 12].forEach(k => put(k)); W.msg = 'three keys already in the memtable · PUT more'; }
          draw();
        },
        code: () => ({ title: 'RocksDB-style write path', lines: [K('def') + ' put(k, v):', '    wal.append(k, v); wal.fsync()  ' + C('# or group commit'), '    memtable.insert(k, v)          ' + C('# skip list, O(log n)'), '    ' + K('if') + ' memtable.size >= write_buffer_size:', '        immutable.append(memtable)', '        memtable = SkipList()', '        schedule(flush)             ' + C('# background thread'), '', K('def') + ' flush():', '    sst = SSTableWriter()       ' + C('# data blocks, index, bloom, footer'), '    ' + K('for') + ' k, v ' + K('in') + ' immutable[0]: sst.add(k, v)  ' + C('# already sorted!'), '    sst.finish(); wal.drop_old_segments()'], hl: [1, 2] }),
        panel: st => ({ title: 'Write path', rows: [{ k: 'WAL records', v: st.wp.wal.length }, { k: 'Memtable entries', v: `${st.wp.nodes.length} / ${MCAP}` }, { k: 'SSTables flushed', v: st.wp.ssts.length, hl: true }], foot: 'RocksDB\'s default <code>write_buffer_size</code> is 64 MB. A write touches the disk only through the sequential WAL append, so LSM engines sustain very high write rates.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The read path', tag: 'Play',
        body: `<p>A read must find the <b>newest</b> version, so it checks the memtable, then each level from newest to oldest. L0 files may overlap, so every one is a candidate; deeper levels are sorted and non-overlapping, so <b>fence pointers</b> (each file's key range, kept in RAM) pick at most one file per level.</p>
               <p>GET a key and count the disk reads, with and without Bloom filters.</p>`,
        note: ['Read amplification', 'Without filters, a miss costs one read per candidate file. With a filter per SSTable, almost every file that lacks the key is skipped in RAM, so most GETs cost one disk read.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const P = readPath(st.rk, st.rb), shown = P.steps.slice(0, st.rpk);
            const mark = (where, fi) => shown.find(x => x.where === where && x.fi === fi);
            let s = T(20, 50, `GET ${st.rk}`, 'dba-big', 'start', 'style="font-size:22px"') + T(680, 50, st.rb ? 'Bloom filters ON' : 'Bloom filters OFF', 'dba-b', 'end', `style="fill:${st.rb ? 'var(--accent)' : 'var(--bad)'}"`);
            // memtable
            const m0 = shown.find(x => x.where === 'mem');
            s += R(20, 66, 660, 40, m0 ? (m0.hit ? 'okf' : 'acc') : 'alt', 8) + T(32, 91, `memtable (RAM): ${RP.mem.join(', ')}`, m0 && m0.hit ? 'dba-wb' : 'dba-m', 'start');
            RP.levels.forEach((lv, li) => {
              const y = 124 + li * 96, n = lv.files.length, fw = (600 - (n - 1) * 6) / n;
              s += T(20, y + 40, lv.name, 'dba-h', 'start');
              lv.files.forEach((f, fi) => { const x = 70 + fi * (fw + 6), mk = mark(lv.name, fi);
                const cls = !mk ? 'alt' : mk.out ? 'ghost' : mk.bloomNo ? 'blue' : mk.hit ? 'okf' : mk.fp ? 'on' : 'bad';
                s += R(x, y, fw, 72, cls, 6) + T(x + fw / 2, y + 16, `${f[0]}…${f[f.length - 1]}`, mk && mk.hit ? 'dba-wb' : 'dba-m', 'middle', 'style="font-size:11px"');
                if (fw > 110) s += T(x + fw / 2, y + 34, f.join(' '), 'dba-s', 'middle', 'style="font-size:9px"'); else { s += T(x + fw / 2, y + 32, f.slice(0, 3).join(' '), 'dba-s', 'middle', 'style="font-size:9px"') + T(x + fw / 2, y + 44, f.slice(3).join(' '), 'dba-s', 'middle', 'style="font-size:9px"'); }
                if (mk) s += T(x + fw / 2, y + 58, mk.out ? 'out of range' : mk.bloomNo ? 'bloom: no' : mk.hit ? 'found!' : mk.fp ? 'bloom lied' : 'read: miss', mk.hit ? 'dba-wb' : 'dba-s', 'middle', 'style="font-size:10px;font-weight:800"');
              });
              const fence = shown.find(x => x.where === lv.name && x.none);
              if (fence) s += T(680, y + 86, 'fence pointers: no file covers this key', 'dba-s', 'end');
            });
            const done = st.rpk >= P.steps.length;
            s += T(20, 440, done ? (P.found ? `found in ${P.found} · ${P.reads} disk read${P.reads === 1 ? '' : 's'} · ${P.skipped} file${P.skipped === 1 ? '' : 's'} skipped by Bloom filters` : `not found · ${P.reads} disk read${P.reads === 1 ? '' : 's'} wasted · ${P.skipped} skipped by Bloom filters`) : 'searching…', 'dba-b', 'start', `style="fill:${done ? (P.reads <= 1 ? 'var(--accent)' : 'var(--bad)') : 'var(--ink)'}"`);
            api.svg(SVG(700, 460, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const go = () => { stop(); st.rpk = 0; draw(); tm = setInterval(() => { st.rpk++; draw(); api.refresh(); if (st.rpk >= readPath(st.rk, st.rb).steps.length) stop(); }, 420); };
          const all = [...RP.mem, ...RP.levels.flatMap(l => l.files.flat())];
          const o = api.overlay(`<input class="dba-sql" id="ls-g" style="max-width:80px" value="${st.rk}"><button class="sbtn pri" data-a="get">GET</button><button class="sbtn" data-a="hit">GET a deep key</button><button class="sbtn" data-a="miss">GET a missing key</button><button class="sbtn dba-chip ${st.rb ? 'dba-sel' : ''}" data-a="bloom">Bloom filters</button>`, 'bottom');
          const inp = o.querySelector('#ls-g');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'get') { const k = parseInt(inp.value, 10); if (!isNaN(k)) st.rk = k; }
            if (a === 'hit') { const deep = RP.levels[2].files.flat().filter(k => !all.slice(0, all.length - 48).includes(k)); st.rk = deep[(Date.now() / 100 | 0) % deep.length]; }
            if (a === 'miss') { let k; do k = 1 + (Math.random() * 99 | 0); while (all.includes(k)); st.rk = k; }
            if (a === 'bloom') { st.rb = !st.rb; b.classList.toggle('dba-sel', st.rb); }
            inp.value = st.rk; go(); });
          inp.onkeydown = e => { if (e.key === 'Enter') o.querySelector('[data-a=get]').click(); };
          api.onLeave(stop);
          go();
        },
        code: st => ({ title: 'get(k)', lines: [K('def') + ' get(k):', '    ' + K('if') + ' k ' + K('in') + ' memtable: ' + K('return') + ' memtable[k]', '    ' + K('for') + ' sst ' + K('in') + ' L0_newest_first:           ' + C('# may overlap'), '        ' + K('if') + ' sst.bloom.might_contain(k):', '            v = sst.read_block(k)          ' + C('# disk read'), '            ' + K('if') + ' v: ' + K('return') + ' v', '    ' + K('for') + ' level ' + K('in') + ' L1, L2, …:', '        sst = level.fence_lookup(k)       ' + C('# RAM: binary search'), '        ' + K('if') + ' sst ' + K('and') + ' sst.bloom.might_contain(k):', '            v = sst.read_block(k)', '            ' + K('if') + ' v: ' + K('return') + ' v', '    ' + K('return') + ' NOT_FOUND'], hl: st.rb ? [3, 8] : [4, 9] }),
        panel: st => { const P = readPath(st.rk, st.rb), Q = readPath(st.rk, !st.rb); return { title: 'GET ' + st.rk, rows: [{ k: 'Disk reads (this setting)', v: P.reads, hl: true }, { k: 'Disk reads (' + (st.rb ? 'no filters' : 'with filters') + ')', v: Q.reads }, { k: 'Skipped by filters', v: P.skipped }, { k: 'Result', v: P.found || 'not found' }], foot: 'Each SSTable\'s index and filter blocks are cached in RAM (RocksDB\'s block cache), so the probes in RAM are cheap; only data-block reads hit the disk.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Bloom filters', tag: 'Play',
        body: `<p>A <b>Bloom filter</b> is a bit array plus <b>k</b> hash functions. Adding a key sets k bits. To test a key, check its k bits: any 0 means <b>definitely absent</b>; all 1s means <b>maybe</b>. More bits per key means fewer false "maybes".</p>
               <p>Drag m, k and n. The measured false-positive rate is computed live against 2,000 absent keys.</p>`,
        note: ['Sizing', 'About 10 bits per key with k ≈ 7 gives roughly 1% false positives. Each extra ~5 bits per key cuts the rate about 10×. The best k is (m/n)·ln 2.'],
        scene: bloomScene, code: bloomCode, panel: bloomPanel,
      },
      // 5 ─────────────────────────────
      {
        title: 'Compaction: leveled vs tiered', tag: 'Play',
        body: `<p>Flushes pile up files, and reads slow down, so background <b>compaction</b> merge-sorts files together and drops overwritten versions. <b>Leveled</b> compaction keeps each level one sorted run (cheap reads, more rewriting). <b>Tiered</b> lets a few runs pile up before merging them (cheap writes, more runs to search, more space).</p>
               <p>Feed both the same random writes and watch the meters.</p>`,
        note: ['Amplification', '<b>Write amp</b>: bytes written to disk ÷ bytes the user wrote. <b>Read amp</b>: sorted runs a lookup may have to check. <b>Space amp</b>: bytes on disk ÷ live data. You can lower any two only by raising the third.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const S = compSim(st.cn);
            let s = T(20, 46, `${st.cn} writes over 60 distinct keys · memtable holds 4`, 'dba-b', 'start');
            const side = (x, title, X, tiered) => {
              let o = R(x, 58, 320, 300, 'alt', 12) + T(x + 160, 80, title, 'dba-b');
              o += R(x + 16, 92, 288, 18, 'acc', 4) + T(x + 24, 105, `memtable: ${X.mem.map(e => e[0]).join(' ')}`, 'dba-s', 'start', 'style="font-size:10px"');
              X.levels.forEach((lv, li) => { const y = 124 + li * 56, u = 288 / 80;
                o += T(x + 16, y + 12, `L${li}${li === 0 ? '' : tiered ? ' (≤3 runs)' : ` (target ${[0, 8, 24, 72][li]})`}`, 'dba-s', 'start');
                const flash = X.flashes.includes(li);
                if (tiered || li === 0) lv.slice(0, 3).forEach((run, ri) => { o += R(x + 16, y + 18 + ri * 11, Math.max(4, run.length * u), 9, flash ? 'hot' : li === 0 ? 'bluef' : 'full', 2); });
                else { let cx = x + 16; lv.forEach(f => { const w = Math.max(3, f.length * u); o += R(cx, y + 18, w - 1, 22, flash ? 'hot' : 'full', 2); cx += w; }); }
                if ((tiered || li === 0) && lv.length > 3) o += T(x + 304, y + 12, `+${lv.length - 3}`, 'dba-s', 'end');
              });
              return o;
            };
            s += side(20, 'Leveled (RocksDB default)', S.Lv, false) + side(360, 'Tiered (Cassandra STCS)', S.Ti, true);
            // meters
            const my = 386, rows = [['write amp', S.Lv.wa, S.Ti.wa, 8, '×'], ['read amp (runs to check)', S.Lv.runs, S.Ti.runs, 12, ' runs'], ['space amp', S.Lv.space, S.Ti.space, 3, '×']];
            rows.forEach(([lab, a, b, mx, u], i) => { const y = my + i * 30;
              s += T(20, y + 12, lab, 'dba-s', 'start');
              s += R(190, y, 220, 14, 'alt', 4) + R(190, y, Math.max(3, 220 * Math.min(1, a / mx)), 14, a <= b ? 'full' : 'hot', 4) + T(418, y + 12, (u === ' runs' ? a : a.toFixed(2)) + u, 'dba-m', 'start');
              s += R(490, y, 130, 14, 'alt', 4) + R(490, y, Math.max(3, 130 * Math.min(1, b / mx)), 14, b <= a ? 'full' : 'hot', 4) + T(628, y + 12, (u === ' runs' ? b : b.toFixed(2)) + u, 'dba-m', 'start'); });
            s += T(190, my - 8, 'leveled', 'dba-s', 'start') + T(490, my - 8, 'tiered', 'dba-s', 'start');
            api.svg(SVG(700, 480, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); tm = setInterval(() => { st.cn += 2; draw(); api.refresh(); if (st.cn >= 400) stop(); }, 90); };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ Write</button><button class="sbtn" data-a="pause">Pause</button><button class="sbtn" data-a="s">+20 writes</button><button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'play') play(); if (a === 'pause') stop(); if (a === 's') { stop(); st.cn = Math.min(600, st.cn + 20); } if (a === 'reset') { stop(); st.cn = 0; }
            draw(); api.refresh(); });
          api.onLeave(stop);
          if (!st.cn) play(); else draw();
        },
        code: () => ({ title: 'Choosing a strategy', lines: [C('// RocksDB (C++)'), 'options.compaction_style = kCompactionStyleLevel;  ' + C('// or kCompactionStyleUniversal'), 'options.level0_file_num_compaction_trigger = ' + N('4') + ';', 'options.max_bytes_for_level_base = ' + N('256') + ' << 20;  ' + C('// L1 = 256 MB'), 'options.max_bytes_for_level_multiplier = ' + N('10') + ';', '', C('-- Cassandra (CQL)'), DBA.sql("ALTER TABLE shop.events WITH compaction ="), DBA.sql("  {'class': 'LeveledCompactionStrategy'};"), C("-- also SizeTieredCompactionStrategy (the default)"), C('-- and TimeWindowCompactionStrategy for time series')], hl: [1, 8] }),
        panel: st => { const S = compSim(st.cn); return { title: 'After ' + st.cn + ' writes', rows: [{ k: 'Leveled write amp', v: S.Lv.wa.toFixed(2) + '×' }, { k: 'Tiered write amp', v: S.Ti.wa.toFixed(2) + '×', hl: S.Ti.wa < S.Lv.wa }, { k: 'Leveled runs', v: S.Lv.runs }, { k: 'Tiered runs', v: S.Ti.runs, hl: S.Ti.runs > S.Lv.runs }, { k: 'Live keys', v: S.live }],
          foot: 'Small toy sizes (level targets 8, 24, 72 entries; size ratio 3). Real RocksDB uses a ratio of 10 across many levels, where leveled write amp of 10–30× is common.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Deletes are writes: tombstones', tag: 'Play',
        body: `<p>SSTables are immutable, so a <code>DELETE</code> can't erase anything. It writes a <b>tombstone</b>: a marker that says "this key is dead as of now". Reads that meet the tombstone first stop and report "not found". Old versions vanish only when compaction merges them with the tombstone.</p>
               <p>Delete user:42, read it, then compact level by level.</p>`,
        note: ['When can a tombstone go?', 'Only when no older version could still exist below it, i.e. at the bottom level. Drop it earlier and the old value <b>resurrects</b>. Cassandra also waits <code>gc_grace_seconds</code> (default 10 days) so replicas that missed the delete can\'t bring the data back.'],
        scene(api) {
          const st = api.st, B = st.tb;
          const draw = () => {
            let s = '';
            const row = (y, name, ents, sub) => { let o = T(20, y + 24, name, 'dba-h', 'start') + T(20, y + 42, sub, 'dba-s', 'start') + R(130, y, 550, 52, 'alt', 10);
              ents.forEach(([k, v], i) => { const tomb = v === '⊗', is42 = k === 'user:42'; o += `<g class="${is42 ? 'dba-pop' : ''}">` + R(142 + i * 160, y + 10, 150, 32, tomb ? 'badf' : is42 ? 'on' : '', 6) + T(150 + i * 160, y + 31, `${k} ${tomb ? '⊗ tombstone' : v}`, tomb ? 'dba-w' : 'dba-m', 'start', 'style="font-size:11px"') + '</g>'; });
              if (!ents.length) o += T(150, y + 31, '(empty)', 'dba-s', 'start'); return o; };
            s += row(36, 'memtable', B.mem, 'RAM') + row(104, 'L0', B.l0, 'newest file') + row(172, 'L1', B.l1, 'older') + row(240, 'L2', B.l2, 'bottom level');
            if (B.get) s += R(20, 306, 660, 34, B.get.zombie ? 'bad' : B.get.v ? 'ok' : 'acc', 8) + T(32, 328, B.get.text, B.get.zombie ? 'dba-err' : 'dba-m', 'start');
            s += T(20, 366, esc(B.msg), 'dba-b', 'start', 'style="fill:var(--accent)"');
            api.svg(SVG(700, 440, s));
          };
          const newest = k => { for (const lv of [B.mem, B.l0, B.l1, B.l2]) { const e = lv.find(x => x[0] === k); if (e) return e; } return null; };
          const mergeDown = (upper, lower, bottom) => { const m = new Map(); [...lower].forEach(e => m.set(e[0], e)); upper.forEach(e => m.set(e[0], e)); let out = [...m.values()].sort((a, b) => a[0] < b[0] ? -1 : 1); if (bottom || B.early) out = out.filter(e => e[1] !== '⊗'); return out; };
          const ops = {
            del: () => { B.mem = B.mem.filter(e => e[0] !== 'user:42').concat([['user:42', '⊗']]); B.msg = 'DELETE user:42 → a tombstone in the memtable (nothing on disk changed)'; B.get = null; },
            get: () => { const e = newest('user:42'); const hasTomb = [B.mem, B.l0, B.l1, B.l2].some(l => l.some(x => x[1] === '⊗'));
              B.get = !e ? { text: 'GET user:42 → not found (all versions are gone)' } : e[1] === '⊗' ? { text: 'GET user:42 → hit the tombstone first → not found ✓' } : { v: e[1], text: `GET user:42 → ${e[1]}`, zombie: !hasTomb && B.deleted };
              if (B.get.zombie) B.get.text = `GET user:42 → "${e[1]}" ✗ the deleted row came back (zombie)!`; B.msg = 'reads stop at the newest version they meet'; },
            flush: () => { if (!B.mem.length) { B.msg = 'memtable is empty'; return; } B.l0 = mergeDown(B.mem, B.l0, false); B.mem = []; B.msg = 'flush: memtable → L0 (the tombstone is written to disk like any value)'; },
            c01: () => { B.l1 = mergeDown(B.l0, B.l1, false); B.l0 = []; B.msg = B.early ? 'compact L0 → L1: tombstone DROPPED too early (L2 still has v1!)' : 'compact L0 → L1: v2 is gone, but the tombstone must stay: L2 still holds v1'; },
            c12: () => { B.l2 = mergeDown(B.l1, B.l2, true); B.l1 = []; B.msg = 'compact L1 → L2 (bottom): tombstone and v1 meet, both dropped, space reclaimed'; },
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="del">DELETE user:42</button><button class="sbtn" data-a="get">GET user:42</button><button class="sbtn" data-a="flush">Flush</button><button class="sbtn" data-a="c01">Compact L0→L1</button><button class="sbtn" data-a="c12">Compact L1→L2</button><button class="sbtn dba-chip ${B.early ? 'dba-sel' : ''}" data-a="early">buggy: drop tombstones early</button><button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'early') { B.early = !B.early; b.classList.toggle('dba-sel', B.early); }
            else if (a === 'reset') { const early = B.early; Object.assign(B, TB0(), { early }); }
            else { if (a === 'del') B.deleted = true; ops[a](); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Tombstones in practice', lines: [C('-- Cassandra: a DELETE is an insert of a tombstone'), DBA.sql('DELETE FROM users WHERE id = 42;'), DBA.sql('ALTER TABLE users WITH gc_grace_seconds = 864000;'), C('-- cassandra.yaml'), 'tombstone_warn_threshold: ' + N('1000'), 'tombstone_failure_threshold: ' + N('100000'), '', C('// RocksDB'), 'db->Delete(WriteOptions(), "user:42");', 'db->DeleteRange(WriteOptions(), cf, "q:0000", "q:5000");  ' + C('// one range tombstone')], hl: st.tb.mem.some(e => e[1] === '⊗') ? [1] : [4] }),
        panel: st => { const B = st.tb, all = [...B.mem, ...B.l0, ...B.l1, ...B.l2]; return { title: 'user:42 on disk', rows: [{ k: 'Versions stored', v: all.filter(e => e[0] === 'user:42' && e[1] !== '⊗').length }, { k: 'Tombstones', v: all.filter(e => e[1] === '⊗').length, hl: true }, { k: 'Entries total', v: all.length }],
          foot: 'Queues and "delete everything older than X" patterns are where LSM tombstones hurt most: scans wade through dead entries until compaction catches up.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'B-tree vs LSM: the RUM conjecture', tag: 'Deep dive',
        body: `<p>The <b>RUM conjecture</b> (Athanassoulis et al., 2016) says an access method can optimise at most two of <b>R</b>ead cost, <b>U</b>pdate cost and <b>M</b>emory/space overhead. B-trees favour reads; LSM-trees favour writes; the size ratio <b>T</b> slides an LSM between leveled and tiered behaviour.</p>
               <p>Drag T and the data size.</p>`,
        note: ['History', 'O\'Neil et al. published the LSM-tree in 1996. Google\'s Bigtable (2006) and LevelDB (2011) popularised it; Facebook forked LevelDB into RocksDB (open-sourced 2013), which now powers MyRocks, CockroachDB\'s earlier engine and many others. Cassandra (Facebook, open-sourced 2008) uses LSM storage too.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const M = rum(st.rT, st.rS);
            const pts = [
              ['B-tree', { wa: 12, runs: 1, space: 1.4 }, 'dark'],
              ['LSM leveled', M.leveled, 'full'],
              ['LSM tiered', M.tiered, 'hot'],
            ];
            const A = [180, 80], Bv = [40, 320], Cv = [320, 320];
            let s = `<path d="M ${A} L ${Bv} L ${Cv} Z" style="fill:var(--panel2);stroke:var(--line);stroke-width:2"/>`;
            s += T(A[0], A[1] - 12, 'R: fast reads', 'dba-b') + T(Bv[0] - 10, Bv[1] + 24, 'U: fast writes', 'dba-b', 'start') + T(Cv[0] + 10, Cv[1] + 24, 'M: small space', 'dba-b', 'end');
            pts.forEach(([n, v, c]) => {
              const wR = 1 / v.runs, wU = 1 / v.wa, wM = 1 / v.space, t = wR + wU + wM;
              const x = (A[0] * wR + Bv[0] * wU + Cv[0] * wM) / t, y = (A[1] * wR + Bv[1] * wU + Cv[1] * wM) / t;
              s += `<circle cx="${x}" cy="${y}" r="10" class="dba-r ${c}" style="transition:all .3s"/>` + T(x + 14, y + 4, n, 'dba-b', 'start');
            });
            s += T(20, 372, 'dot position: which costs it keeps low (illustrative)', 'dba-s', 'start');
            const tx = 400; s += T(tx, 70, `T = ${st.rT} · ${SIZES[st.rS]} of data · ${M.L} level${M.L > 1 ? 's' : ''}`, 'dba-b', 'start');
            [['write amp', 150], ['runs', 215], ['space', 290]].forEach(([h, dx]) => s += T(tx + dx, 100, h, 'dba-s', 'end'));
            pts.forEach(([n, v], j) => { const y = 128 + j * 34; s += R(tx - 6, y - 19, 302, 28, j % 2 ? '' : 'alt', 6) + T(tx, y, n.replace('LSM ', ''), 'dba-m', 'start') + T(tx + 150, y, v.wa.toFixed(1) + '×', 'dba-m', 'end') + T(tx + 215, y, String(Math.round(v.runs)), 'dba-m', 'end') + T(tx + 290, y, v.space.toFixed(2) + '×', 'dba-m', 'end'); });
            ['leveled ≈ L(T+1)/2 writes, L runs,', '          1 + 1/(T−1) space', 'tiered ≈ L writes, L(T−1) runs, ≤ T× space', 'B-tree row: illustrative (100 B updates', 'rewrite 8 KB pages; pages ~70% full)'].forEach((l, i) => s += T(tx, 246 + i * 15, l, 'dba-s', 'start', 'style="font-size:10px;white-space:pre"'));
            s += R(tx - 6, 330, 302, 48, 'acc', 8) + T(tx + 6, 350, 'Bloom filters cut point GETs to ≈ 1 disk', 'dba-t', 'start', 'style="font-size:11px"') + T(tx + 6, 368, 'read per lookup, but not range scans', 'dba-t', 'start', 'style="font-size:11px"');
            api.svg(SVG(700, 400, s));
          };
          const o = api.overlay(`<label class="slider">size ratio T <input type="range" min="2" max="20" value="${st.rT}" id="ls-t"><b id="ls-tv">${st.rT}</b></label><label class="slider">data size <input type="range" min="0" max="4" value="${st.rS}" id="ls-s"><b id="ls-sv">${SIZES[st.rS]}</b></label>`, 'bottom');
          o.querySelector('#ls-t').oninput = e => { st.rT = +e.target.value; o.querySelector('#ls-tv').textContent = st.rT; draw(); api.refresh(); };
          o.querySelector('#ls-s').oninput = e => { st.rS = +e.target.value; o.querySelector('#ls-sv').textContent = SIZES[st.rS]; draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'Who uses what', lines: [C('# B-tree engines (read-optimised)'), 'PostgreSQL heap + nbtree, MySQL InnoDB,', 'SQLite, SQL Server, Oracle', '', C('# LSM engines (write-optimised)'), 'RocksDB, LevelDB, Cassandra, ScyllaDB,', 'HBase, Pebble (CockroachDB), MyRocks', '', C('# memtable 64 MB, ratio 10, 1 TB of data:'), C('#   levels ≈ log10(1 TB / 64 MB) ≈ 4–5')], hl: [5] }),
        panel: st => { const M = rum(st.rT, st.rS); return { title: 'LSM at T = ' + st.rT, rows: [{ k: 'Levels', v: M.L }, { k: 'Leveled write amp', v: M.leveled.wa.toFixed(1) + '×', hl: true }, { k: 'Tiered runs to check', v: Math.round(M.tiered.runs) }, { k: 'Tiered space amp', v: '≤ ' + M.tiered.space.toFixed(0) + '×' }],
          foot: 'Raising T makes leveled compaction rewrite more but keeps fewer levels; tiered gets more runs per level. Research systems (Dostoevsky, Monkey) tune these per level.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>LSM-trees turn random writes into sequential ones: WAL + memtable, immutable SSTables, Bloom filters to keep reads cheap, compaction to tidy up, and tombstones for deletes. Play with the Bloom filter once more.</p>
               <p>Next: storing data by column instead of by row, for analytics.</p>`,
        scene: bloomScene, code: bloomCode, panel: bloomPanel,
        quiz: [
          { q: 'Why are LSM writes fast?', o: ['They skip the WAL', 'They append to a log and a RAM memtable; disk writes happen later as big sequential flushes', 'They write directly into B-tree pages'], a: 1, why: 'The only synchronous disk work is a sequential WAL append. Sorted files are written in bulk by background flushes.' },
          { q: 'A Bloom filter says a key "might be present". What do you know?', o: ['The key is definitely there', 'It might be there, or it might be a false positive; you must read the file to be sure', 'The key is definitely absent'], a: 1, why: 'Bloom filters never give false negatives, but a "maybe" can be a false positive.' },
          { q: 'Why can\'t compaction drop a tombstone in L1 if L2 holds an older value of that key?', o: ['Tombstones are needed for backups', 'The older value in L2 would become visible again', 'L1 is read-only'], a: 1, why: 'The tombstone is what hides the older version below it. It can only go once nothing older can exist beneath it.' },
        ],
      },
    ],
  });
})();
