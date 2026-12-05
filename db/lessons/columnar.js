// Databases course · Column Stores & Analytics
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
  const bytesFmt = b => b >= 1e12 ? (b / 1e12).toFixed(1) + ' TB' : b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b >= 1e3 ? (b / 1e3).toFixed(1) + ' KB' : b + ' B';

  // ---------------- step 1: OLTP vs OLAP ----------------
  const OC = ['id', 'customer', 'date', 'region', 'product', 'qty', 'price', 'status'];
  const OR = (() => { const r = DBA.rng(3), reg = ['EU', 'US', 'APAC'], prod = ['lamp', 'desk', 'chair', 'mug', 'pen'], cus = ['Ann', 'Bob', 'Chen', 'Dana', 'Eve', 'Femi'];
    return Array.from({ length: 12 }, (_, i) => [1040 + i, cus[r() * 6 | 0], `2024-0${1 + (i >> 1) % 9}-1${i % 10}`, reg[r() * 3 | 0], prod[r() * 5 | 0], 1 + (r() * 4 | 0), [40, 250, 85, 12, 3][r() * 5 | 0], r() < 0.7 ? 'shipped' : 'open']); })();
  const Q1 = {
    look: { kind: 'OLTP', lab: 'Look up order 1042', rows: [2], cols: 'all', sql: 'SELECT * FROM orders WHERE id = 1042;' },
    upd: { kind: 'OLTP', lab: 'Ship order 1047', rows: [7], cols: [7], sql: "UPDATE orders SET status = 'shipped' WHERE id = 1047;" },
    rev: { kind: 'OLAP', lab: 'Revenue by region', rows: 'all', cols: [3, 5, 6], sql: 'SELECT region, SUM(qty * price) FROM orders GROUP BY region;' },
    avg: { kind: 'OLAP', lab: 'Average qty per product', rows: 'all', cols: [4, 5], sql: 'SELECT product, AVG(qty) FROM orders GROUP BY product;' },
  };

  // ---------------- step 2: row vs column layout ----------------
  const WIDE = [['id', 8], ['ts', 8], ['user_id', 8], ['country', 2], ['device', 1], ['os', 1], ['browser', 1], ['url', 40], ['referrer', 60], ['duration_ms', 4], ['bytes', 4], ['status', 2], ['price', 8], ['qty', 4], ['campaign', 12], ['ab_bucket', 1], ['lat', 8], ['lon', 8], ['session', 16], ['flags', 4]];
  const ROWB = sum(WIDE.map(w => w[1]));
  const NROWS = [1e6, 1e8, 1e9];

  // ---------------- step 3: compression on real sample data ----------------
  const SAMPLE = (() => {
    const r = DBA.rng(12), cs = ['Germany', 'France', 'India', 'Brazil', 'Japan', 'Kenya', 'Canada', 'Peru'], w = [0.3, 0.2, 0.15, 0.1, 0.1, 0.06, 0.05, 0.04];
    const pickC = () => { let u = r(), i = 0; while (u > w[i] && i < 7) { u -= w[i]; i++; } return cs[i]; };
    const rows = []; let t = 1717200000;
    for (let i = 0; i < 64; i++) { t += 1 + (r() * 40 | 0); rows.push({ country: pickC(), status: r() < 0.8 ? 'ok' : r() < 0.7 ? 'retry' : 'error', price: 1 + (r() * 499 | 0), ts: t }); }
    return rows;
  })();
  const CCOL = { country: { t: 'text' }, status: { t: 'text' }, price: { t: 'int' }, ts: { t: 'int' } };
  function encode(col, enc, sorted) {
    let rows = SAMPLE.slice(); if (sorted) rows.sort((a, b) => a.country < b.country ? -1 : a.country > b.country ? 1 : a.ts - b.ts);
    const v = rows.map(x => x[col]), n = v.length, isText = CCOL[col].t === 'text';
    const vb = x => isText ? String(x).length + 1 : (col === 'ts' ? 8 : 4);      // plain: text = length byte + chars, int = 4 or 8 bytes
    const plain = sum(v.map(vb));
    const runs = []; v.forEach(x => { if (runs.length && runs[runs.length - 1][0] === x) runs[runs.length - 1][1]++; else runs.push([x, 1]); });
    const distinct = [...new Set(v)], bits = Math.max(1, Math.ceil(Math.log2(distinct.length)));
    const out = { v, plain, runs, distinct, bits };
    if (enc === 'plain') out.size = plain;
    if (enc === 'rle') out.size = sum(runs.map(([x]) => vb(x) + 2));
    if (enc === 'dict') out.size = sum(distinct.map(vb)) + Math.ceil(n * bits / 8);
    if (enc === 'bitpack') { if (isText) { out.na = true; out.size = plain; } else { const base = col === 'ts' ? Math.min(...v) : 0, mx = Math.max(...v.map(x => x - base)); out.base = base; out.pbits = Math.max(1, Math.ceil(Math.log2(mx + 1))); out.size = Math.ceil(n * out.pbits / 8) + (col === 'ts' ? 8 : 0); } }
    out.ratio = plain / out.size;
    return out;
  }
  const ENC = { plain: 'Plain', rle: 'Run-length', dict: 'Dictionary', bitpack: 'Bit-packing' };
  const COLORS = { Germany: '#16867d', France: '#4a7fd4', India: '#f4a51c', Brazil: '#3fa34d', Japan: '#d9534f', Kenya: '#8e6bc4', Canada: '#c47a3a', Peru: '#6c6b70', ok: '#3fa34d', retry: '#f4a51c', error: '#d9534f' };

  // ---------------- step 4: vectorized execution ----------------
  const VEC = (() => { const r = DBA.rng(41); return Array.from({ length: 256 }, () => ({ qty: 1 + (r() * 5 | 0), price: 1 + (r() * 99 | 0) })); })();
  const CALL = 20, WORK = 1, SIMD = 8;   // illustrative ns
  function vecCost(b) {
    const ops = 3, batches = Math.ceil(256 / b), calls = batches * ops;
    const work = b === 1 ? 256 * 2 * WORK : Math.ceil(256 / SIMD) * 2 * WORK;
    return { calls, time: calls * CALL + work, batches };
  }

  // ---------------- step 5: star schema ----------------
  const DIM = {
    date: { cols: ['month', 'quarter'], rows: Array.from({ length: 6 }, (_, i) => ({ id: i, month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i], quarter: i < 3 ? 'Q1' : 'Q2' })) },
    product: { cols: ['category', 'brand'], rows: [{ id: 0, category: 'lighting', brand: 'Lumo' }, { id: 1, category: 'furniture', brand: 'Oakly' }, { id: 2, category: 'furniture', brand: 'Lumo' }, { id: 3, category: 'kitchen', brand: 'Brewr' }] },
    store: { cols: ['city', 'country'], rows: [{ id: 0, city: 'Berlin', country: 'DE' }, { id: 1, city: 'Munich', country: 'DE' }, { id: 2, city: 'Paris', country: 'FR' }, { id: 3, city: 'Lyon', country: 'FR' }] },
    customer: { cols: ['segment'], rows: [{ id: 0, segment: 'retail' }, { id: 1, segment: 'business' }] },
  };
  const FACT = (() => { const r = DBA.rng(55); return Array.from({ length: 60 }, () => ({ date: r() * 6 | 0, product: r() * 4 | 0, store: r() * 4 | 0, customer: r() < 0.7 ? 0 : 1, qty: 1 + (r() * 4 | 0), amount: 10 + (r() * 90 | 0) })); })();
  const ATTRS = [['date', 'month'], ['date', 'quarter'], ['product', 'category'], ['product', 'brand'], ['store', 'city'], ['store', 'country'], ['customer', 'segment']];
  function starQuery(g, f) {
    const [gd, ga] = ATTRS[g], hashes = {}; Object.keys(DIM).forEach(d => { hashes[d] = new Map(DIM[d].rows.map(r => [r.id, r])); });
    const out = new Map(); let probes = 0, kept = 0;
    FACT.forEach(fr => { probes++; if (f && hashes.store.get(fr.store).country !== f) return; kept++; const key = hashes[gd].get(fr[gd])[ga]; out.set(key, (out.get(key) || 0) + fr.amount); });
    return { groups: [...out.entries()].sort((a, b) => b[1] - a[1]), probes, kept, dims: [...new Set([gd, ...(f ? ['store'] : [])])] };
  }

  // ---------------- step 6: Parquet row groups ----------------
  function parquet(sorted) {
    const r = DBA.rng(66), rows = [];
    for (let i = 0; i < 600; i++) rows.push({ day: sorted ? Math.floor(i / 600 * 180) : (r() * 180 | 0), price: 1 + (r() * 999 | 0), qty: 1 + (r() * 9 | 0), store: r() * 40 | 0 });
    const groups = [];
    for (let g = 0; g < 6; g++) { const part = rows.slice(g * 100, g * 100 + 100), st = {}; ['day', 'price', 'qty', 'store'].forEach(c => { const v = part.map(x => x[c]); st[c] = [Math.min(...v), Math.max(...v)]; }); groups.push({ rows: part, st }); }
    return groups;
  }
  const PCOLS = [['day', 2], ['store', 4], ['price', 8], ['qty', 4]];
  const dayStr = d => { const dt = new Date(Date.UTC(2024, 0, 1 + d)); return dt.toISOString().slice(5, 10); };

  // shared row-vs-column scene (steps 2 and 7)
  function layoutScene(api) {
    const st = api.st; let raf = null, t0 = 0;
    const draw = () => {
      const sel = st.lc, nrows = NROWS[st.ln], selB = sum(sel.map(i => WIDE[i][1])), rowTotal = nrows * ROWB, colTotal = nrows * selB, p = Math.min(1, st.lp);
      let s = T(20, 50, `SELECT ${sel.map(i => WIDE[i][0]).join(', ') || '…'} FROM events  · ${nrows.toExponential(0).replace('e+', '×10^')} rows, ${WIDE.length} columns`, 'dba-b', 'start', 'style="font-size:12px"');
      // column header chips
      WIDE.forEach(([n, b], i) => { const x = 20 + (i % 10) * 66, y = 62 + Math.floor(i / 10) * 30, on = sel.includes(i);
        s += `<g data-id="c${i}">` + R(x, y, 62, 24, on ? 'full' : '', 6) + T(x + 31, y + 16, n.length > 9 ? n.slice(0, 8) + '…' : n, on ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:10px"') + '</g>'; });
      s += T(20, 140, 'click columns to add or remove them from the query', 'dba-s', 'start');
      // row store pages: each page holds whole rows (colour stripes for columns)
      const py = 170, pages = 24, pw = 640 / 12;
      s += T(20, py - 8, 'ROW STORE: each 8 KB page holds whole rows, every column interleaved', 'dba-s', 'start');
      for (let i = 0; i < pages; i++) { const x = 20 + (i % 12) * pw, y = py + Math.floor(i / 12) * 54, readNow = i / pages < p;
        s += R(x, y, pw - 4, 48, readNow ? 'on' : 'alt', 4);
        for (let rr = 0; rr < 4; rr++) for (let c = 0; c < WIDE.length; c++) { const used = sel.includes(c); s += `<rect x="${x + 3 + c * ((pw - 10) / WIDE.length)}" y="${y + 4 + rr * 11}" width="${(pw - 10) / WIDE.length - 0.6}" height="9" style="fill:${used ? 'var(--accent)' : 'var(--ink3)'};opacity:${used ? 0.95 : 0.35}"/>`; } }
      // column store
      const cy = 300;
      s += T(20, cy - 8, 'COLUMN STORE: each column has its own pages; read only the ones you need', 'dba-s', 'start');
      WIDE.forEach(([n, b], c) => { const x = 20 + c * 32.5, used = sel.includes(c), hpx = Math.max(6, b / 60 * 96), readNow = used && p > 0;
        s += R(x, cy + 100 - hpx, 28, hpx, used ? (readNow ? (p >= 1 ? 'full' : 'on') : 'acc') : 'alt', 3); });
      s += T(20, cy + 116, 'bar height = bytes per value for that column', 'dba-s', 'start');
      // bytes read
      const my = 448, mx = rowTotal;
      s += DBA.meter(20, my, 660, 'row store reads every page', p, bytesFmt(rowTotal * p) + ' / ' + bytesFmt(rowTotal), 'hot');
      s += DBA.meter(20, my + 40, 660, `column store reads ${sel.length} of ${WIDE.length} columns`, colTotal / mx * Math.min(1, p * rowTotal / Math.max(1, colTotal)), bytesFmt(Math.min(colTotal, rowTotal * p)) + ' / ' + bytesFmt(colTotal), 'full');
      s += T(680, 140, sel.length ? `${(rowTotal / Math.max(1, colTotal)).toFixed(1)}× fewer bytes` : '', 'dba-b', 'end', 'style="fill:var(--accent)"');
      api.svg(SVG(700, 540, s));
    };
    const stop = () => { cancelAnimationFrame(raf); raf = null; };
    const scan = () => { stop(); t0 = performance.now(); const f = () => { st.lp = (performance.now() - t0) / 1800; draw(); if (st.lp < 1) raf = requestAnimationFrame(f); else { st.lp = 1; draw(); api.refresh(); } }; f(); };
    api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const i = +g.dataset.id.slice(1); st.lc = st.lc.includes(i) ? st.lc.filter(x => x !== i) : [...st.lc, i].sort((a, b) => a - b); st.lp = 1; draw(); api.refresh(); });
    const o = api.overlay(`<button class="sbtn pri" data-a="scan">▶ Scan</button>${NROWS.map((n, i) => `<button class="sbtn dba-chip ${st.ln === i ? 'dba-sel' : ''}" data-n="${i}">${n === 1e6 ? '1 million' : n === 1e8 ? '100 million' : '1 billion'} rows</button>`).join('')}`, 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { st.ln = +b.dataset.n; DBA.pick(o, st.ln, 'data-n'); } scan(); api.refresh(); });
    api.onLeave(stop);
    if (!st.lp) scan(); else draw();
  }
  const layoutCode = st => ({ title: 'Same query, two layouts', lines: [DBA.sql(`SELECT ${st.lc.map(i => WIDE[i][0]).join(', ') || '…'}`), DBA.sql('FROM events;'), '', C('-- row store (PostgreSQL heap): a page is'), C('--   [row1: id ts user_id country … flags][row2: …]'), C('-- column store (ClickHouse, DuckDB, Parquet):'), C('--   id.bin: [id1 id2 id3 …]  country.bin: [DE FR DE …]'), '', C('-- ClickHouse shows the effect directly:'), DBA.sql('SELECT read_bytes FROM system.query_log'), DBA.sql('ORDER BY event_time DESC LIMIT 1;')], hl: [0] });
  const layoutPanel = st => { const nrows = NROWS[st.ln], selB = sum(st.lc.map(i => WIDE[i][1])); return { title: 'Bytes to read', rows: [{ k: 'Row width', v: ROWB + ' B' }, { k: 'Columns used', v: `${st.lc.length} / ${WIDE.length} (${selB} B)` }, { k: 'Row store', v: bytesFmt(nrows * ROWB) }, { k: 'Column store', v: bytesFmt(nrows * selB), hl: true }],
    foot: 'Before any compression. Real column stores then compress each column, often another 5–10×, because similar values sit next to each other.' }; };

  Course.register({
    id: 'columnar',
    state: () => ({
      q1: null, q1k: 0, q1n: { cells: 0, q: 0 },
      lc: [3, 12], ln: 1, lp: 0,
      ccol: 'country', cenc: 'dict', csort: false,
      vb: 64, vt: 0,
      sg: 2, sf: null,
      pd: [30, 60], pp: 500, psort: true,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Two kinds of workload', tag: 'Play',
        body: `<p><b>OLTP</b> (online transaction processing) runs many tiny queries: fetch one order, update one row. <b>OLAP</b> (online analytical processing) runs few huge ones: total revenue by region over every row, but only a few columns.</p>
               <p>Fire each query and see which cells it touches.</p>`,
        note: ['Look', 'OLTP lights up <b>rows</b>; OLAP lights up <b>columns</b>. A storage layout can be fast for one shape or the other, which is why companies copy data from OLTP databases into separate analytical warehouses.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const q = st.q1 ? Q1[st.q1] : null, cw = [56, 76, 96, 66, 66, 44, 56, 76], x0 = 20, y0 = 64, rh = 28;
            let s = '';
            s += R(x0, y0, sum(cw), rh, 'dark', 6); let cx = x0; OC.forEach((c, i) => { s += T(cx + 7, y0 + 18, c, 'dba-w', 'start'); cx += cw[i]; });
            OR.forEach((r, ri) => { const y = y0 + rh * (ri + 1); cx = x0;
              r.forEach((v, ci) => { const inRows = q && (q.rows === 'all' ? ri < st.q1k : q.rows.includes(ri)), inCols = q && (q.cols === 'all' || q.cols.includes(ci)), hit = inRows && inCols;
                s += R(cx, y, cw[ci], rh, hit ? (q.kind === 'OLTP' ? 'on' : 'acc') : ri % 2 ? 'alt' : '', 0) + T(cx + 7, y + 18, esc(String(v)), 'dba-m', 'start', 'style="font-size:11px"'); cx += cw[ci]; }); });
            if (q) s += R(20, 18, 660, 34, q.kind === 'OLTP' ? 'on' : 'acc', 8) + T(32, 40, esc(q.sql), 'dba-m', 'start');
            else s += T(350, 40, 'fire a query below', 'dba-s');
            api.svg(SVG(700, 520, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const fire = k => { stop(); st.q1 = k; const q = Q1[k]; st.q1n.q++;
            if (q.rows === 'all') { st.q1k = 0; tm = setInterval(() => { st.q1k++; draw(); if (st.q1k >= OR.length) { stop(); st.q1n.cells = OR.length * q.cols.length; api.refresh(); } }, 70); }
            else st.q1n.cells = q.rows.length * (q.cols === 'all' ? OC.length : q.cols.length);
            draw(); api.refresh(); };
          const o = api.overlay(Object.entries(Q1).map(([k, q]) => `<button class="sbtn ${q.kind === 'OLTP' ? '' : 'dba-chip'}" data-q="${k}">${q.kind}: ${q.lab}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fire(b.dataset.q); });
          api.onLeave(stop);
          draw();
        },
        code: st => { const q = st.q1 ? Q1[st.q1] : null; return { title: 'Typical queries', lines: [C('-- OLTP: thousands per second, each touches a row'), DBA.sql(Q1.look.sql), DBA.sql(Q1.upd.sql), '', C('-- OLAP: a few per minute, each scans millions of rows'), DBA.sql(Q1.rev.sql), DBA.sql(Q1.avg.sql)], hl: q ? [{ look: 1, upd: 2, rev: 5, avg: 6 }[st.q1]] : [] }; },
        panel: st => { const q = st.q1 ? Q1[st.q1] : null; return { title: 'Last query', rows: [{ k: 'Kind', v: q ? q.kind : '–', hl: true }, { k: 'Rows touched', v: q ? (q.rows === 'all' ? OR.length : q.rows.length) : '–' }, { k: 'Columns touched', v: q ? (q.cols === 'all' ? OC.length : q.cols.length) + ' / 8' : '–' }, { k: 'Cells read', v: st.q1n.cells }],
          foot: 'Scale it up: a real OLAP query might read 2 columns of a 50-column, 1-billion-row table. Reading the other 48 columns would be pure waste.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Rows or columns on disk?', tag: 'Play',
        body: `<p>A <b>row store</b> keeps each row's values together, which is perfect for "fetch order 1042". A <b>column store</b> keeps each column's values together, so a query that needs 2 of 20 columns reads only those 2 columns' pages.</p>
               <p>Pick columns, pick a table size, and scan.</p>`,
        note: ['History', 'Sybase IQ sold column storage in the 1990s; the C-Store paper (Stonebraker et al., 2005) became Vertica, and MonetDB pioneered much of the research. Today ClickHouse, DuckDB, Snowflake, BigQuery and Redshift are all columnar.'],
        scene: layoutScene, code: layoutCode, panel: layoutPanel,
      },
      // 3 ─────────────────────────────
      {
        title: 'Compression, one column at a time', tag: 'Play',
        body: `<p>A column holds values of one type, often repetitive, so it compresses far better than mixed rows. <b>Run-length</b> stores (value, count) pairs; <b>dictionary</b> encoding replaces values with small integer codes; <b>bit-packing</b> stores each number in only as many bits as it needs.</p>
               <p>Pick a column and an encoding; the sizes are computed on these 64 rows.</p>`,
        note: ['Try', 'Run-length on <b>country</b> is poor until you <b>sort by country</b>: then each country is one run. That is why column stores let you choose a sort key (ClickHouse <code>ORDER BY</code>, Snowflake clustering keys).'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const E = encode(st.ccol, st.cenc, st.csort), isText = CCOL[st.ccol].t === 'text';
            let s = T(20, 50, `column "${st.ccol}" · 64 values${st.csort ? ' · table sorted by country' : ''}`, 'dba-b', 'start');
            // raw values strip
            const cw = 660 / 16;
            E.v.forEach((x, i) => { const cx = 20 + (i % 16) * cw, cy = 62 + Math.floor(i / 16) * 26, col = COLORS[x];
              s += `<rect x="${cx}" y="${cy}" width="${cw - 2}" height="22" rx="3" style="fill:${col || 'var(--panel)'};stroke:var(--line)"/>` + T(cx + cw / 2 - 1, cy + 15, esc(isText ? String(x).slice(0, 5) : st.ccol === 'ts' ? String(x).slice(-4) : x), col ? 'dba-w' : 'dba-m', 'middle', 'style="font-size:10px"'); });
            if (st.ccol === 'ts') s += T(680, 50, 'showing last 4 digits of each timestamp', 'dba-s', 'end');
            // encoded
            const ey = 186;
            s += T(20, ey, `encoded with ${ENC[st.cenc]}`, 'dba-h', 'start');
            if (st.cenc === 'plain') s += T(20, ey + 26, isText ? 'each value stored in full: length byte + characters' : `each value as a ${st.ccol === 'ts' ? 8 : 4}-byte integer`, 'dba-t', 'start');
            if (st.cenc === 'rle') { let x = 20, y = ey + 14; E.runs.forEach(([v, c]) => { const w = Math.max(30, Math.min(150, 18 + c * 4 + (isText ? 40 : 24))); if (x + w > 680) { x = 20; y += 28; } if (y < ey + 110) s += `<rect x="${x}" y="${y}" width="${w - 4}" height="24" rx="4" style="fill:${COLORS[v] || 'var(--panel2)'};stroke:var(--line)"/>` + T(x + (w - 4) / 2, y + 16, esc(`${isText ? String(v).slice(0, 6) : v}×${c}`), COLORS[v] ? 'dba-w' : 'dba-m', 'middle', 'style="font-size:10px"'); x += w; }); if (y >= ey + 110) s += T(680, ey + 132, `… ${E.runs.length} runs in total`, 'dba-s', 'end'); }
            if (st.cenc === 'dict') { s += T(20, ey + 26, 'dictionary:', 'dba-s', 'start'); E.distinct.slice(0, 6).forEach((v, i) => s += `<rect x="${100 + i * 72}" y="${ey + 12}" width="68" height="22" rx="4" style="fill:${COLORS[v] || 'var(--panel2)'};stroke:var(--line)"/>` + T(134 + i * 72, ey + 27, esc(`${i}=${isText ? String(v).slice(0, 5) : v}`), COLORS[v] ? 'dba-w' : 'dba-m', 'middle', 'style="font-size:10px"'));
              if (E.distinct.length > 6) s += T(536, ey + 27, `… ${E.distinct.length} entries: big!`, 'dba-s', 'start', 'style="font-size:10px"');
              s += T(20, ey + 64, `codes (${E.bits} bit${E.bits > 1 ? 's' : ''} each):`, 'dba-s', 'start'); s += T(170, ey + 64, E.v.slice(0, 24).map(x => E.distinct.indexOf(x)).join(' ') + ' …', 'dba-m', 'start', 'style="font-size:10px"'); }
            if (st.cenc === 'bitpack') { if (E.na) s += T(20, ey + 26, 'bit-packing works on integers: dictionary-encode text first, then bit-pack the codes', 'dba-t', 'start');
              else { s += T(20, ey + 26, `${st.ccol === 'ts' ? `subtract the minimum (${E.base}), then ` : ''}max value needs ${E.pbits} bits instead of ${st.ccol === 'ts' ? 64 : 32}`, 'dba-t', 'start');
                for (let b = 0; b < (st.ccol === 'ts' ? 64 : 32); b++) s += R(20 + b * (st.ccol === 'ts' ? 10 : 20), ey + 40, (st.ccol === 'ts' ? 10 : 20) - 2, 20, b >= (st.ccol === 'ts' ? 64 : 32) - E.pbits ? 'full' : 'ghost', 2);
                s += T(20, ey + 80, 'only the teal bits are stored, packed back to back', 'dba-s', 'start'); } }
            // sizes
            const sy = 336;
            s += DBA.meter(20, sy, 660, 'plain', 1, E.plain + ' B', 'hot') + DBA.meter(20, sy + 40, 660, ENC[st.cenc], E.size / E.plain, E.size + ' B', 'full');
            s += T(20, sy + 80, `compression ratio ${E.ratio.toFixed(1)}×`, 'dba-big', 'start', 'style="font-size:22px"') + T(680, sy + 80, `${E.runs.length} runs · ${E.distinct.length} distinct`, 'dba-s', 'end');
            api.svg(SVG(700, 490, s));
          };
          const o = api.overlay(`<div class="dba-bar"><div class="dba-row">${Object.keys(CCOL).map(c => `<button class="sbtn dba-chip ${st.ccol === c ? 'dba-sel' : ''}" data-c="${c}">${c}</button>`).join('')}<span class="dba-lab">│</span><button class="sbtn dba-chip ${st.csort ? 'dba-sel' : ''}" data-a="sort">sort by country</button></div>
            <div class="dba-row">${Object.keys(ENC).map(k => `<button class="sbtn ${st.cenc === k ? 'dba-sel' : ''}" data-e="${k}">${ENC[k]}</button>`).join('')}</div></div>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.c) { st.ccol = b.dataset.c; DBA.pick(o, st.ccol, 'data-c'); }
            if (b.dataset.e) { st.cenc = b.dataset.e; DBA.pick(o, st.cenc, 'data-e'); }
            if (b.dataset.a) { st.csort = !st.csort; b.classList.toggle('dba-sel', st.csort); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Choosing codecs (ClickHouse)', lines: [DBA.sql('CREATE TABLE events ('), DBA.sql("  country LowCardinality(String),   -- dictionary"), DBA.sql('  status  LowCardinality(String),'), DBA.sql('  ts      DateTime CODEC(Delta, ZSTD),'), DBA.sql('  price   UInt32   CODEC(T64, LZ4)  -- bit-packing-like'), DBA.sql(') ENGINE = MergeTree'), DBA.sql('ORDER BY (country, ts);   -- sort key → long runs'), '', C('-- Parquet uses PLAIN, RLE_DICTIONARY, DELTA_BINARY_PACKED'), C('-- encodings, then optional Snappy/ZSTD on top')], hl: st.cenc === 'dict' ? [1] : st.cenc === 'bitpack' ? [4] : st.cenc === 'rle' ? [6] : [] }),
        panel: st => { const r = Object.keys(ENC).map(k => [k, encode(st.ccol, k, st.csort)]); return { title: `"${st.ccol}" encodings`, rows: r.map(([k, E]) => ({ k: ENC[k], v: E.na ? 'n/a' : E.size + ' B · ' + E.ratio.toFixed(1) + '×', hl: k === st.cenc })), foot: 'Engines pick an encoding per column chunk automatically, and many can run filters directly on the encoded data (compare dictionary codes instead of strings).' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Vectorized execution', tag: 'Play',
        body: `<p>The classic <b>Volcano</b> iterator model calls <code>next()</code> once per row per operator, so the CPU spends more time on function calls than on adding numbers. <b>Vectorized</b> engines pass <b>batches</b> of values (DuckDB uses 2,048) and run tight loops, often with <b>SIMD</b> instructions handling several values at once.</p>
               <p>Drag the batch size and race it against row-at-a-time.</p>`,
        note: ['History', 'MonetDB/X100 (Boncz, Zukowski and Nes, 2005) showed vectorized processing was many times faster than tuple-at-a-time on analytic queries; it became VectorWise. The iterator model it replaced comes from Graefe\'s Volcano (1994).'],
        scene(api) {
          const st = api.st; let raf = null, t0 = 0;
          const draw = () => {
            const row = vecCost(1), vec = vecCost(st.vb), tMax = row.time, now = st.vt * tMax;
            let s = T(20, 48, 'SELECT SUM(price) FROM t WHERE qty > 2   · 256 rows · 3 operators: scan → filter → sum', 'dba-b', 'start', 'style="font-size:12px"');
            const lane = (y, title, cost, b) => {
              const done = Math.min(256, Math.floor(256 * Math.min(1, now / cost.time)));
              let o = T(20, y, title, 'dba-b', 'start') + T(680, y, `${cost.calls} next() calls`, 'dba-m', 'end');
              const cw = 660 / 32;
              VEC.forEach((v, i) => { const pass = v.qty > 2, cur = b > 1 ? Math.floor(i / b) === Math.floor(Math.max(0, done - 1) / b) && done < 256 : i === done;
                o += R(20 + (i % 32) * cw, y + 10 + Math.floor(i / 32) * 13, cw - 1.5, 11, i < done ? (pass ? 'full' : 'ghost') : cur ? 'hot' : 'alt', 2); });
              const sumP = VEC.slice(0, done).filter(v => v.qty > 2).reduce((a, v) => a + v.price, 0);
              o += T(20, y + 126, `SUM so far: ${sumP}`, 'dba-m', 'start') + T(680, y + 126, done >= 256 ? `✓ finished at ${cost.time} time units` : `${done} / 256 rows`, 'dba-m', 'end', done >= 256 ? 'style="fill:var(--accent)"' : '');
              return o;
            };
            s += lane(80, 'Row at a time (Volcano)', row, 1) + lane(250, `Vectorized, batches of ${st.vb}${st.vb >= SIMD ? ` + SIMD (${SIMD} lanes)` : ''}`, vec, st.vb);
            // cost bars
            const y = 422;
            s += DBA.meter(20, y, 660, 'row at a time: calls × 20 + values × 1', 1, row.time + ' units', 'hot') + DBA.meter(20, y + 40, 660, `vectorized: ${vec.calls} calls × 20 + work`, vec.time / row.time, vec.time + ' units', 'full');
            s += T(680, y + 74, `${(row.time / vec.time).toFixed(1)}× faster · cost model illustrative`, 'dba-s', 'end');
            api.svg(SVG(700, 510, s));
          };
          const stop = () => { cancelAnimationFrame(raf); raf = null; };
          const race = () => { stop(); t0 = performance.now(); const f = () => { st.vt = (performance.now() - t0) / 3500; draw(); if (st.vt < 1) raf = requestAnimationFrame(f); else { st.vt = 1; draw(); api.refresh(); } }; f(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="race">▶ Race</button><label class="slider">batch size <input type="range" min="0" max="8" value="${Math.log2(st.vb)}" id="cs-b"><b id="cs-bv">${st.vb}</b></label>`, 'bottom');
          o.querySelector('#cs-b').oninput = e => { st.vb = 2 ** +e.target.value; o.querySelector('#cs-bv').textContent = st.vb; draw(); api.refresh(); };
          o.querySelector('[data-a=race]').onclick = race;
          api.onLeave(stop);
          if (!st.vt) race(); else draw();
        },
        code: st => ({ title: st.vb === 1 ? 'Volcano: one row per call' : 'Vectorized: one batch per call', lines: st.vb === 1 ? [K('while') + ' (row = filter.next()) {      ' + C('// virtual call per row'), '    sum += row->price;', '}', '', C('// filter.next():'), K('while') + ' (row = scan.next())        ' + C('// another call per row'), '    ' + K('if') + ' (row->qty > 2) ' + K('return') + ' row;']
          : [K('while') + ' ((n = scan.next(qty, price)) > 0) {   ' + C('// one call per batch'), '    k = 0;', '    ' + K('for') + ' (i = 0; i < n; i++)               ' + C('// tight loop, SIMD-friendly'), '        sel[k] = i, k += (qty[i] > 2);       ' + C('// branch-free selection vector'), '    ' + K('for') + ' (j = 0; j < k; j++)', '        sum += price[sel[j]];', '}'], hl: st.vb === 1 ? [0] : [3] }),
        panel: st => { const row = vecCost(1), v = vecCost(st.vb); return { title: 'Cost (illustrative)', rows: [{ k: 'Batch size', v: st.vb }, { k: 'next() calls', v: `${v.calls} vs ${row.calls}` }, { k: 'Time units', v: `${v.time} vs ${row.time}` }, { k: 'Speed-up', v: (row.time / v.time).toFixed(1) + '×', hl: true }],
          foot: 'Batches should fit in the CPU cache (see <a href="../computer/index.html#/cache">Caches</a>): a few thousand values. Too big and the batch spills out of L1/L2 between operators.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Star schema warehouses', tag: 'Play',
        body: `<p>Data warehouses usually use a <b>star schema</b>: one huge <b>fact</b> table of events (sales) with foreign keys to small <b>dimension</b> tables (date, product, store, customer) that describe them. Queries join the fact to a few dimensions and aggregate.</p>
               <p>Pick what to group by and an optional filter.</p>`,
        note: ['Shape', 'Facts are tall and narrow (billions of rows); dimensions are short and wide. Engines build hash tables on the small dimensions and stream the fact table past them: perfect for columnar, vectorized scans. Ralph Kimball popularised this "dimensional modelling" in the 1990s.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const Q = starQuery(st.sg, st.sf);
            let s = '';
            const cx = 230, cy = 250;
            const pos = { date: [cx, 90], product: [cx + 150, cy], store: [cx, 410], customer: [cx - 150, cy] };
            Object.entries(pos).forEach(([d, [x, y]]) => { const on = Q.dims.includes(d); s += `<path class="dba-l ${on ? 'flow' : ''}" d="M ${cx} ${cy} L ${x} ${y}"/>`; });
            s += R(cx - 70, cy - 46, 140, 92, 'dark', 12) + T(cx, cy - 22, 'fact_sales', 'dba-wb') + T(cx, cy - 4, `${FACT.length} rows here`, 'dba-w', 'middle', 'style="font-size:10px;opacity:.8"') + T(cx, cy + 14, '(billions in real life)', 'dba-w', 'middle', 'style="font-size:10px;opacity:.8"') + T(cx, cy + 32, '4 FKs + qty, amount', 'dba-w', 'middle', 'style="font-size:9px;opacity:.7"');
            Object.entries(pos).forEach(([d, [x, y]]) => { const on = Q.dims.includes(d), D = DIM[d];
              s += R(x - 70, y - 34, 140, 68, on ? 'on' : '', 10) + T(x, y - 14, 'dim_' + d, 'dba-b');
              D.cols.forEach((c, i) => { const ai = ATTRS.findIndex(a => a[0] === d && a[1] === c), g = ai === st.sg;
                s += `<g data-id="g${ai}">` + R(x - 62 + i * 64, y - 4, 60, 26, g ? 'full' : 'alt', 13) + T(x - 32 + i * 64, y + 13, c, g ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:10px;font-weight:800"') + '</g>'; }); });
            // result bars
            const rx = 470, mx = Math.max(...Q.groups.map(g => g[1]));
            s += T(rx, 56, `revenue by ${ATTRS[st.sg][1]}`, 'dba-b', 'start') + (st.sf ? T(rx, 74, `where country = ${st.sf}`, 'dba-s', 'start') : '');
            Q.groups.slice(0, 8).forEach(([k, v], i) => { const y = 86 + i * 38; s += `<g class="dba-pop">` + T(rx, y + 17, esc(k), 'dba-m', 'start') + R(rx + 80, y + 2, Math.max(4, 110 * v / mx), 24, 'full', 5) + T(rx + 86 + Math.max(4, 110 * v / mx), y + 19, v, 'dba-m', 'start') + '</g>'; });
            s += T(rx, 400, `${Q.probes} fact rows streamed`, 'dba-s', 'start') + T(rx, 418, `${Q.kept} kept · ${Q.dims.length} hash lookup${Q.dims.length > 1 ? 's' : ''}/row`, 'dba-s', 'start');
            api.svg(SVG(700, 460, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.sg = +g.dataset.id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<span class="dba-lab">filter:</span>${[null, 'DE', 'FR'].map(f => `<button class="sbtn dba-chip ${st.sf === f ? 'dba-sel' : ''}" data-f="${f || ''}">${f ? 'country = ' + f : 'none'}</button>`).join('')}<span class="dba-lab">· click an attribute to GROUP BY it</span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.sf = b.dataset.f || null; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('dba-sel', (x.dataset.f || null) === st.sf)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const [d, a] = ATTRS[st.sg]; const joins = [...new Set([d, ...(st.sf ? ['store'] : [])])]; return { title: 'Star join', lines: [DBA.sql(`SELECT ${d[0]}.${a}, SUM(f.amount) AS revenue`), DBA.sql('FROM fact_sales f'), ...joins.map(j => DBA.sql(`JOIN dim_${j} ${j[0]} ON ${j[0]}.id = f.${j}_id`)), ...(st.sf ? [DBA.sql(`WHERE s.country = '${st.sf}'`)] : []), DBA.sql(`GROUP BY ${d[0]}.${a}`), DBA.sql('ORDER BY revenue DESC;')], hl: [2] }; },
        panel: st => { const Q = starQuery(st.sg, st.sf); return { title: 'Query', rows: [{ k: 'Group by', v: ATTRS[st.sg].join('.') }, { k: 'Dimensions joined', v: Q.dims.length }, { k: 'Fact rows kept', v: `${Q.kept} / ${FACT.length}` }, { k: 'Groups', v: Q.groups.length, hl: true }], foot: 'A <b>snowflake</b> schema normalises the dimensions further (store → city → country). It saves a little space and costs extra joins, so warehouses usually prefer the flat star.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Inside a Parquet file', tag: 'Deep dive',
        body: `<p><b>Parquet</b> splits a file into <b>row groups</b>; each holds one <b>column chunk</b> per column, and the footer stores each chunk's <b>min/max</b>. A reader reads the footer first and skips row groups whose ranges can't match, then reads only the needed columns of the rest.</p>
               <p>Drag the date range and price filter; then unsort the file.</p>`,
        note: ['Engines', '<b>DuckDB</b> queries Parquet in place. <b>ClickHouse</b> MergeTree sorts by <code>ORDER BY</code> and keeps a sparse index mark per 8,192-row granule. <b>Snowflake</b> splits tables into micro-partitions (50–500 MB uncompressed) with min/max metadata used the same way, a technique called <b>pruning</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const G = parquet(st.psort), [d1, d2] = st.pd;
            let s = T(20, 24, `SELECT SUM(qty) FROM 'sales.parquet' WHERE day BETWEEN ${dayStr(d1)} AND ${dayStr(d2)} AND price > ${st.pp}`, 'dba-b', 'start', 'style="font-size:11.5px"');
            let read = 0, total = 0, rowsMatched = 0;
            const need = ['day', 'price', 'qty'];
            G.forEach((g, gi) => {
              const y = 38 + gi * 50, dayOk = !(g.st.day[1] < d1 || g.st.day[0] > d2), priceOk = g.st.price[1] > st.pp, keep = dayOk && priceOk;
              s += R(20, y, 470, 44, keep ? 'acc' : 'alt', 8, keep ? '' : 'opacity=".55"') + T(30, y + 18, `row group ${gi}`, 'dba-b', 'start') + T(30, y + 34, keep ? 'read' : !dayOk ? 'skipped: day range' : 'skipped: price max', 'dba-s', 'start', `style="fill:${keep ? 'var(--accent)' : 'var(--bad)'}"`);
              PCOLS.forEach(([c, b], ci) => { const x = 140 + ci * 88, used = need.includes(c) && keep, bytes = 100 * b; total += bytes; if (used) read += bytes;
                s += R(x, y + 6, 82, 34, used ? 'full' : 'ghost', 5) + T(x + 41, y + 20, c, used ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:10px;font-weight:800"') + T(x + 41, y + 34, c === 'day' ? `${dayStr(g.st.day[0])}…${dayStr(g.st.day[1])}` : `${g.st[c][0]}…${g.st[c][1]}`, used ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:9px"'); });
              if (keep) rowsMatched += g.rows.filter(r => r.day >= d1 && r.day <= d2 && r.price > st.pp).length;
            });
            // footer
            s += R(510, 38, 170, 294, 'dark', 10) + T(595, 62, 'footer', 'dba-wb') + T(595, 80, 'FileMetaData', 'dba-w', 'middle', 'style="font-size:10px;opacity:.8"');
            ['schema', '6 row groups', 'per column chunk:', ' offset, size,', ' encoding,', ' min / max,', ' null count'].forEach((l, i) => s += T(524, 108 + i * 18, l, 'dba-w', 'start', 'style="font-size:11px;white-space:pre"'));
            s += T(595, 262, 'read this first', 'dba-w', 'middle', 'style="fill:var(--on)"') + T(595, 280, '(a few KB)', 'dba-w', 'middle', 'style="font-size:10px;opacity:.8"');
            s += T(20, 360, `bytes read: ${read} of ${total} (${(read / total * 100).toFixed(0)}%) · ${rowsMatched} matching rows`, 'dba-h', 'start', `style="fill:${read / total < 0.3 ? 'var(--accent)' : 'var(--bad)'}"`);
            s += T(20, 382, 'store is never read: the query does not use it. Sizes = 100 rows × bytes per value.', 'dba-s', 'start');
            api.svg(SVG(700, 450, s));
          };
          const o = api.overlay(`<label class="slider">from <input type="range" min="0" max="179" value="${st.pd[0]}" id="cs-d1" style="width:90px"><b id="cs-d1v">${dayStr(st.pd[0])}</b></label><label class="slider">to <input type="range" min="0" max="179" value="${st.pd[1]}" id="cs-d2" style="width:90px"><b id="cs-d2v">${dayStr(st.pd[1])}</b></label>
            <label class="slider">price &gt; <input type="range" min="0" max="999" step="10" value="${st.pp}" id="cs-p" style="width:90px"><b id="cs-pv">${st.pp}</b></label><button class="sbtn dba-chip ${st.psort ? 'dba-sel' : ''}" data-a="sort">file sorted by day</button>`, 'bottom');
          const up = () => { o.querySelector('#cs-d1v').textContent = dayStr(st.pd[0]); o.querySelector('#cs-d2v').textContent = dayStr(st.pd[1]); o.querySelector('#cs-pv').textContent = st.pp; draw(); api.refresh(); };
          o.querySelector('#cs-d1').oninput = e => { st.pd[0] = Math.min(+e.target.value, st.pd[1]); e.target.value = st.pd[0]; up(); };
          o.querySelector('#cs-d2').oninput = e => { st.pd[1] = Math.max(+e.target.value, st.pd[0]); e.target.value = st.pd[1]; up(); };
          o.querySelector('#cs-p').oninput = e => { st.pp = +e.target.value; up(); };
          o.querySelector('[data-a=sort]').onclick = e => { st.psort = !st.psort; e.target.classList.toggle('dba-sel', st.psort); up(); };
          draw();
        },
        code: st => ({ title: 'DuckDB', lines: [DBA.sql("SELECT SUM(qty) FROM 'sales.parquet'"), DBA.sql(`WHERE day BETWEEN '2024-${dayStr(st.pd[0])}' AND '2024-${dayStr(st.pd[1])}'`), DBA.sql(`  AND price > ${st.pp};`), '', C('-- look at the footer statistics yourself'), DBA.sql('SELECT row_group_id, path_in_schema,'), DBA.sql('       stats_min_value, stats_max_value'), DBA.sql("FROM parquet_metadata('sales.parquet');"), '', C('-- write sorted files so ranges do not overlap'), DBA.sql("COPY (SELECT * FROM sales ORDER BY day)"), DBA.sql("  TO 'sales.parquet' (ROW_GROUP_SIZE 100000);")], hl: st.psort ? [10] : [5, 6] }),
        panel: st => { const G = parquet(st.psort), kept = G.filter(g => !(g.st.day[1] < st.pd[0] || g.st.day[0] > st.pd[1]) && g.st.price[1] > st.pp).length; return { title: 'Pruning', rows: [{ k: 'Row groups', v: G.length }, { k: 'Skipped by min/max', v: G.length - kept, hl: true }, { k: 'Columns read', v: '3 of 4' }, { k: 'File layout', v: st.psort ? 'sorted by day' : 'random order' }],
          foot: 'Unsorted, every row group spans nearly all days and prices, so min/max can prune nothing. Sorting (or clustering) the data is what makes the statistics useful.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Column stores read only the columns a query needs, compress each column with encodings that suit its data, process values in vectorized batches, and skip whole chunks using min/max statistics. Scan once more.</p>
               <p>Next: how the query planner turns SQL into a plan of operators.</p>`,
        scene: layoutScene, code: layoutCode, panel: layoutPanel,
        quiz: [
          { q: 'A query reads 2 of 20 equally sized columns over a billion rows. Roughly how much less does a column store read than a row store (before compression)?', o: ['About the same', 'About 10× less', 'About 1000× less'], a: 1, why: 'It reads only those 2 columns: about 2/20 of the bytes.' },
          { q: 'Why does run-length encoding work much better after sorting by country?', o: ['Sorting shrinks the strings', 'Equal values become neighbours, so each country is one long run', 'RLE only works on sorted integers'], a: 1, why: 'RLE stores (value, count) per run. Sorted data has few, long runs.' },
          { q: 'How does a Parquet reader skip row groups?', o: ['It reads every page and checks each row', 'It checks the min/max statistics in the file footer against the filter', 'It uses a B-tree index stored in each file'], a: 1, why: 'Footer statistics let the reader prove a row group can\'t match without reading it.' },
        ],
      },
    ],
  });
})();
