// Databases course · The Buffer Pool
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

  // ---------------- step 1: latency ladder ----------------
  const LAD = [['CPU L1 cache', 1e-9, 'computer'], ['RAM (DRAM)', 100e-9, 'computer'], ['NVMe SSD read', 100e-6, 'disk'], ['Hard disk seek', 10e-3, 'disk']];
  const tfmt = s => s < 1e-6 ? (s * 1e9).toFixed(s < 1e-8 ? 1 : 0) + ' ns' : s < 1e-3 ? (s * 1e6).toFixed(0) + ' µs' : s < 1 ? (s * 1e3).toFixed(1) + ' ms' : s.toFixed(1) + ' s';
  const human = s => { const h = s / 100e-9; return h < 60 ? h.toFixed(h < 10 ? 2 : 0) + ' seconds' : h < 3600 ? (h / 60).toFixed(0) + ' minutes' : h < 86400 * 2 ? (h / 3600).toFixed(1) + ' hours' : (h / 86400).toFixed(1) + ' days'; };

  // ---------------- step 2: a real buffer manager (LRU among unpinned frames) ----------------
  const NF = 4, NP = 12;
  const BP0 = () => ({ fr: Array.from({ length: NF }, () => ({ pg: null, pin: 0, dirty: false, used: 0 })), clock: 0, mode: 'read', log: 'click a page on disk to request it', err: false, hits: 0, miss: 0, wb: 0, last: null, ev: null });
  function request(B, pg) {
    B.clock++; B.ev = null;
    const hold = B.mode === 'hold', write = B.mode === 'write';
    let fi = B.fr.findIndex(f => f.pg === pg);
    if (fi >= 0) { B.hits++; B.log = `HIT: page ${pg} already in frame ${fi}`; B.err = false; }
    else {
      fi = B.fr.findIndex(f => f.pg === null);
      if (fi < 0) {
        const cand = B.fr.map((f, i) => [f, i]).filter(([f]) => f.pin === 0).sort((a, b) => a[0].used - b[0].used);
        if (!cand.length) { B.err = true; B.log = 'ERROR:  no unpinned buffers available'; B.last = null; return; }
        fi = cand[0][1]; const v = B.fr[fi];
        B.ev = { fi, pg: v.pg, dirty: v.dirty };
        if (v.dirty) B.wb++;
        B.log = `MISS: evict page ${v.pg} (least recently used, unpinned)${v.dirty ? ', dirty → write it back first' : ''}, read page ${pg} from disk`;
      } else B.log = `MISS: read page ${pg} from disk into free frame ${fi}`;
      B.miss++; B.err = false;
      B.fr[fi] = { pg, pin: 0, dirty: false, used: B.clock };
    }
    const f = B.fr[fi]; f.used = B.clock;
    if (write) { f.dirty = true; B.log += ' · modified → dirty'; }
    if (hold) { f.pin++; B.log += ` · pinned (pin count ${f.pin})`; }
    B.last = fi;
  }

  // ---------------- replacement policies ----------------
  function simPolicy(kind, trace, size, opts = {}) {
    const res = new Map(); // page -> frame index
    const fr = Array.from({ length: size }, () => ({ pg: null, use: 0, last: 0, hist: [] }));
    const hist = new Map(); // LRU-K history: page -> [t_last, t_prev]
    let hand = 0, hits = 0; const hitAt = [];
    const ring = opts.ring ? [] : null;
    const nextUse = kind === 'OPT' ? (() => { const nu = new Array(trace.length), seen = new Map(); for (let i = trace.length - 1; i >= 0; i--) { const p = trace[i].p; nu[i] = seen.has(p) ? seen.get(p) : Infinity; seen.set(p, i); } return nu; })() : null;
    trace.forEach((a, t) => {
      const p = a.p;
      if (kind === 'LRU-2') { const h = hist.get(p) || [-Infinity, -Infinity]; hist.set(p, [t, h[0]]); }
      if (res.has(p)) { hits++; hitAt.push(1); const f = fr[res.get(p)]; f.last = t; f.use = Math.min(5, f.use + 1); if (nextUse) f.next = nextUse[t]; return; }
      hitAt.push(0);
      const victim = () => {
        const all = fr.map((f, i) => i);
        if (kind === 'Clock') { for (;;) { const f = fr[hand], i = hand; hand = (hand + 1) % size; if (f.use > 0) f.use--; else return i; } }
        if (kind === 'LRU-2') return all.reduce((b, i) => { const hb = hist.get(fr[b].pg), hi = hist.get(fr[i].pg); return hi[1] < hb[1] || (hi[1] === hb[1] && hi[0] < hb[0]) ? i : b; }, 0);
        if (kind === 'OPT') return all.reduce((b, i) => fr[i].next > fr[b].next ? i : b, 0);
        return all.reduce((b, i) => fr[i].last < fr[b].last ? i : b, 0);
      };
      let fi;
      if (ring && a.scan && ring.length >= opts.ring) { fi = ring.shift(); ring.push(fi); }   // bulk-read strategy: recycle a small private ring
      else { fi = fr.findIndex(f => f.pg === null); if (fi < 0) fi = victim(); if (ring && a.scan) ring.push(fi); }
      if (fr[fi].pg !== null) res.delete(fr[fi].pg);
      fr[fi] = { pg: p, use: 1, last: t, next: nextUse ? nextUse[t] : 0, scan: !!a.scan };
      res.set(p, fi);
    });
    return { hits, ratio: trace.length ? hits / trace.length : 0, fr, hitAt };
  }
  const WL = {
    oltp: { lab: 'OLTP: hot rows', gen: r => Array.from({ length: 480 }, () => ({ p: r() < 0.8 ? (r() * 6 | 0) : 6 + (r() * 34 | 0) })) },
    loop: { lab: 'loop over 10 pages', gen: () => Array.from({ length: 480 }, (_, i) => ({ p: i % 10 })) },
    mixed: { lab: 'OLTP + table scans', gen: r => { const t = []; for (let i = 0; i < 480; i++) { if (i % 160 === 80) for (let j = 0; j < 30; j++) t.push({ p: 10 + j, scan: true }); t.push({ p: r() < 0.85 ? (r() * 6 | 0) : 40 + (r() * 30 | 0) }); } return t; } },
  };
  const POL = ['LRU', 'Clock', 'LRU-2', 'OPT'];
  const POLN = { LRU: 'LRU', Clock: 'Clock sweep (PostgreSQL)', 'LRU-2': 'LRU-K (K = 2)', OPT: 'OPT (clairvoyant)' };

  // flood trace for step 4
  const FLOOD = (() => { const r = DBA.rng(11), t = []; for (let i = 0; i < 50; i++) t.push({ p: r() * 6 | 0 }); for (let j = 0; j < 40; j++) t.push({ p: 20 + j, scan: true }); for (let i = 0; i < 50; i++) t.push({ p: r() * 6 | 0 }); return t; })();

  // zipf trace for steps 5 and 7
  function zipf(n, len, s, seed) {
    const w = Array.from({ length: n }, (_, i) => 1 / Math.pow(i + 1, s)), tot = w.reduce((a, b) => a + b, 0), cdf = []; let c = 0; w.forEach(x => { c += x / tot; cdf.push(c); });
    const r = DBA.rng(seed), perm = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [perm[i], perm[j]] = [perm[j], perm[i]]; }
    return Array.from({ length: len }, () => { const u = r(); let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m + 1; else hi = m; } return perm[lo]; });
  }
  function lruHits(trace, size, warm = 0) { const m = new Map(); let h = 0; trace.forEach((p, i) => { if (m.has(p)) { m.delete(p); m.set(p, 1); if (i >= warm) h++; } else { if (size > 0) { if (m.size >= size) m.delete(m.keys().next().value); m.set(p, 1); } } }); return h / (trace.length - warm); }
  const ZT = zipf(300, 4000, 0.9, 5);
  const CURVE = (() => { const c = []; for (let s = 0; s <= 150; s += 5) c.push([s, lruHits(ZT, s, 1000)]); return c; })();

  // two-level cache: buffer pool over the OS page cache
  function twoLevel(B, P, trace) {
    const bp = new Map(), pc = new Map(); let hb = 0, hp = 0, disk = 0;
    const touch = (m, p, cap) => { if (cap <= 0) return; if (m.has(p)) m.delete(p); else if (m.size >= cap) m.delete(m.keys().next().value); m.set(p, 1); };
    trace.forEach((p, i) => {
      const count = i >= 1000;
      if (bp.has(p)) { touch(bp, p, B); if (count) hb++; return; }
      if (pc.has(p)) { touch(pc, p, P); if (count) hp++; } else { if (count) disk++; touch(pc, p, P); }
      touch(bp, p, B);
    });
    let dup = 0; bp.forEach((_, p) => { if (pc.has(p)) dup++; });
    const n = trace.length - 1000;
    return { hb: hb / n, hp: hp / n, disk: disk / n, dup, uniq: bp.size + pc.size - dup };
  }

  // ---------------- step 6: background writer & checkpoints ----------------
  const WB0 = () => ({ t: 0, fr: Array.from({ length: 24 }, (_, i) => ({ pg: i, dirty: false, used: i })), io: [], ck: null, cnt: { backend: 0, clean: 0, ckpt: 0 }, r: DBA.rng(4) });
  function wbTick(W, rate, bg, spread) {
    W.t++; const io = { backend: 0, clean: 0, ckpt: 0 };
    const lru = () => W.fr.map((f, i) => i).sort((a, b) => W.fr[a].used - W.fr[b].used);
    // 2 misses per tick: backends need victims
    for (let k = 0; k < 2; k++) { const v = lru()[0], f = W.fr[v]; if (f.dirty) { io.backend++; } W.fr[v] = { pg: 100 + W.t * 2 + k, dirty: false, used: W.t + k / 10 }; }
    // dirty some pages (updates hit hot pages)
    for (let k = 0; k < rate; k++) { const i = W.r() * 24 | 0; W.fr[i].dirty = true; W.fr[i].used = W.t + W.r() * 0.5; }
    // background writer cleans the pages that will be evicted next
    if (bg) { let n = 0; for (const i of lru().slice(0, 8)) { if (n >= 2) break; if (W.fr[i].dirty) { W.fr[i].dirty = false; io.clean++; n++; } } }
    // checkpoint every 40 ticks
    if (W.t % 40 === 0) W.ck = { start: W.t, todo: W.fr.map((f, i) => f.dirty ? f.pg : null).filter(x => x !== null) };
    if (W.ck) {
      const todo = W.ck.todo.filter(pg => W.fr.some(f => f.pg === pg && f.dirty));
      const n = spread ? Math.max(1, Math.ceil(W.ck.todo.length / 30)) : todo.length;
      todo.slice(0, n).forEach(pg => { const f = W.fr.find(x => x.pg === pg); f.dirty = false; io.ckpt++; });
      W.ck.todo = todo.slice(n); if (!W.ck.todo.length) W.ck = null;
    }
    W.cnt.backend += io.backend; W.cnt.clean += io.clean; W.cnt.ckpt += io.ckpt;
    W.io.push(io); if (W.io.length > 80) W.io.shift();
  }

  // shared scene for steps 2 and 8
  function poolScene(api) {
    const st = api.st, B = st.bp;
    const draw = () => {
      let s = '';
      // disk
      s += R(20, 60, 200, 300, 'dark', 14) + T(120, 84, 'DISK (data file)', 'dba-wb') + T(120, 102, 'slow: ~100 µs per page', 'dba-w', 'middle', 'style="font-size:10px;opacity:.75"');
      for (let p = 0; p < NP; p++) { const x = 36 + (p % 3) * 58, y = 116 + Math.floor(p / 3) * 58, inPool = B.fr.some(f => f.pg === p);
        s += `<g data-id="p${p}">` + R(x, y, 50, 48, inPool ? 'acc' : '', 6) + T(x + 25, y + 22, 'page', 'dba-s') + T(x + 25, y + 38, p, 'dba-b') + '</g>'; }
      // frames
      s += R(250, 60, 260, 300, 'alt', 14) + T(380, 84, 'BUFFER POOL (RAM)', 'dba-b') + T(380, 102, `${NF} frames of 8 KB`, 'dba-s');
      B.fr.forEach((f, i) => { const y = 116 + i * 58, cur = B.last === i, ev = B.ev && B.ev.fi === i;
        s += `<g class="${cur ? 'dba-pop' : ''}">` + R(266, y, 228, 48, f.pg === null ? 'ghost' : cur ? 'on' : f.dirty ? 'bad' : 'acc', 8) + T(278, y + 18, `frame ${i}`, 'dba-s', 'start')
          + (f.pg === null ? T(380, y + 30, 'free', 'dba-s') : T(278, y + 38, `page ${f.pg}`, 'dba-b', 'start') + T(482, y + 18, `pin ${f.pin}`, 'dba-m', 'end', f.pin ? 'style="fill:var(--on)"' : '') + T(482, y + 38, f.dirty ? 'dirty' : 'clean', 'dba-m', 'end', f.dirty ? 'style="fill:var(--bad)"' : ''))
          + (f.pin ? `<g data-id="u${i}">` + R(400, y + 26, 48, 18, 'hot', 9) + T(424, y + 39, 'unpin', 'dba-s', 'middle', 'style="fill:#fff;font-weight:800"') + '</g>' : '') + '</g>';
        if (ev) s += `<path class="dba-l ${B.ev.dirty ? 'bad' : ''}" d="M 266 ${y + 24} C 240 ${y + 24}, 240 ${y + 10}, 220 ${y + 10}" marker-end="url(#dba-ar${B.ev.dirty ? 'b' : ''})"/>`; });
      if (B.last != null) s += `<path class="dba-l flow" d="M 220 ${116 + B.last * 58 + 34} C 240 ${116 + B.last * 58 + 34}, 245 ${116 + B.last * 58 + 34}, 262 ${116 + B.last * 58 + 34}"/>`;
      // page table
      s += R(540, 60, 140, 300, 'alt', 14) + T(610, 84, 'PAGE TABLE', 'dba-b') + T(610, 102, 'hash: page → frame', 'dba-s');
      B.fr.map((f, i) => [f.pg, i]).filter(([p]) => p !== null).sort((a, b) => a[0] - b[0]).forEach(([p, i], j) => { s += R(556, 116 + j * 36, 108, 28, B.last === i ? 'on' : '', 6) + T(568, 135 + j * 36, `p${p} → f${i}`, 'dba-m', 'start'); });
      // log
      s += R(20, 380, 660, 40, B.err ? 'bad' : 'alt', 10) + T(34, 405, esc(B.log), B.err ? 'dba-err' : 'dba-m', 'start', 'style="font-size:11px"');
      api.svg(SVG(700, 440, s));
    };
    api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id;
      if (id[0] === 'p') request(B, +id.slice(1));
      else { const f = B.fr[+id.slice(1)]; f.pin = Math.max(0, f.pin - 1); B.log = `unpinned page ${f.pg} (pin count ${f.pin})${f.pin ? '' : ': now it may be evicted'}`; B.err = false; B.last = +id.slice(1); }
      draw(); api.refresh(); });
    const o = api.overlay(['read', 'write', 'hold'].map(m => `<button class="sbtn ${B.mode === m ? 'dba-sel' : ''}" data-m="${m}">${m === 'read' ? 'Read' : m === 'write' ? 'Write (UPDATE)' : 'Read & keep pinned'}</button>`).join('') + `<button class="sbtn dba-chip" data-a="flush">Flush dirty pages</button><button class="sbtn dba-chip" data-a="reset">Reset</button>`, 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { B.mode = b.dataset.m; DBA.pick(o, B.mode, 'data-m'); }
      if (b.dataset.a === 'flush') { const n = B.fr.filter(f => f.dirty).length; B.fr.forEach(f => f.dirty = false); B.wb += n; B.log = `wrote ${n} dirty page${n === 1 ? '' : 's'} to disk; they stay cached, now clean`; B.err = false; }
      if (b.dataset.a === 'reset') { Object.assign(B, BP0(), { mode: B.mode }); }
      draw(); api.refresh(); });
    draw();
  }
  const poolCode = st => ({ title: 'Buffer manager (pseudocode)', lines: [K('def') + ' fetch_page(pid):', '    ' + K('if') + ' pid ' + K('in') + ' page_table:         ' + C('# hash lookup'), '        f = page_table[pid]', '    ' + K('else') + ':', '        f = free_frame() ' + K('or') + ' pick_victim()  ' + C('# pin == 0 only'), '        ' + K('if') + ' f.dirty: write(f.page)  ' + C('# WAL first!'), '        read(pid, into=f); page_table[pid] = f', '    f.pin += 1                      ' + C('# "in use, don\'t evict"'), '    ' + K('return') + ' f', '', K('def') + ' unpin(f, dirtied):', '    f.pin -= 1; f.dirty |= dirtied'],
    hl: st.bp.err ? [4] : st.bp.ev ? (st.bp.ev.dirty ? [5] : [4, 6]) : st.bp.last != null ? [1, 2] : [] });
  const poolPanel = st => { const B = st.bp, n = B.hits + B.miss; return { title: 'Buffer pool', rows: [{ k: 'Requests', v: n }, { k: 'Hits', v: B.hits }, { k: 'Misses (disk reads)', v: B.miss }, { k: 'Hit ratio', v: n ? (B.hits / n * 100).toFixed(0) + '%' : '–', hl: true }, { k: 'Dirty write-backs', v: B.wb }],
    foot: 'A page is <b>pinned</b> while a query is using it, so it can\'t be evicted under its feet. <b>Dirty</b> pages must be written before their frame is reused, and only after their WAL records are on disk (see <a href="#/recovery">Crash Recovery</a>).' }; };

  Course.register({
    id: 'buffer',
    state: () => ({
      lt: 0, bp: BP0(),
      wl: 'oltp', rk: 0, flPol: 'LRU', fk: 0,
      ps: 30, wb: WB0(), rate: 3, bg: true, spread: true, run: true,
      sb: 16, odirect: false,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Disk is slow', tag: 'Concept',
        body: `<p>Tables live on disk in 8 KB <b>pages</b> (see <a href="#/indexes">Pages, Indexes &amp; B-Trees</a>). Reading one from an SSD takes around a hundred <b>micro</b>seconds; from RAM, about a hundred <b>nano</b>seconds: a thousand times faster.</p>
               <p>Race the ladder. The right column rescales time so a RAM read takes one second.</p>`,
        note: ['Background', 'This is the memory hierarchy from <a href="../computer/index.html#/cache">Caches</a> one level further down. Numbers are typical orders of magnitude; real devices vary by 2–5×.'],
        scene(api) {
          const st = api.st; let raf = null, t0 = 0;
          const D = 3200, lo = Math.log10(5e-10), hi = Math.log10(2e-2);
          const draw = () => {
            const now = st.lt <= 0 ? 0 : Math.pow(10, lo + (hi - lo) * Math.min(1, st.lt));
            let s = T(20, 56, `elapsed: ${st.lt > 0 ? tfmt(now) : '0'}`, 'dba-big', 'start', 'style="font-size:22px"') + T(680, 56, 'one 8 KB page from…', 'dba-s', 'end');
            LAD.forEach(([n, lat, kind], i) => {
              const y = 92 + i * 86, done = now >= lat, frac = st.lt <= 0 ? 0 : Math.min(1, (Math.log10(Math.max(now, 5e-10)) - lo) / (Math.log10(lat) - lo));
              s += R(20, y, 170, 60, kind === 'disk' ? 'dark' : 'acc', 10) + T(105, y + 26, n, kind === 'disk' ? 'dba-wb' : 'dba-b') + T(105, y + 46, tfmt(lat), kind === 'disk' ? 'dba-w' : 'dba-m');
              s += R(206, y + 18, 280, 24, 'alt', 12) + R(206, y + 18, 280 * frac, 24, done ? 'full' : 'hot', 12);
              s += (done ? `<g class="dba-pop">` + R(452, y + 14, 32, 32, 'okf', 16) + T(468, y + 35, '✓', 'dba-wb') + '</g>' : '');
              s += T(500, y + 26, 'if RAM = 1 second:', 'dba-s', 'start') + T(500, y + 46, human(lat), 'dba-b', 'start', `style="fill:${lat > 1e-6 ? 'var(--bad)' : 'var(--accent)'}"`);
            });
            s += T(350, 456, 'progress bars on a log scale (each tick = 10× more time)', 'dba-s');
            api.svg(SVG(700, 480, s));
          };
          const stop = () => { cancelAnimationFrame(raf); raf = null; };
          const race = () => { stop(); t0 = performance.now(); const f = () => { st.lt = (performance.now() - t0) / D; draw(); if (st.lt < 1) raf = requestAnimationFrame(f); else { st.lt = 1; draw(); api.refresh(); api.toast('Avoiding disk is the whole game'); } }; f(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="race">▶ Race</button>`, 'bottom');
          o.addEventListener('click', race);
          api.onLeave(stop);
          if (!st.lt) race(); else draw();
        },
        code: () => ({ title: 'Latency numbers (typical)', lines: [C('# reading 8 KB'), 'L1 cache hit            ~1 ns', 'DRAM                    ~100 ns', 'NVMe SSD random read    ~20–100 µs', 'SATA SSD                ~100–200 µs', 'HDD seek + rotation     ~5–10 ms', '', C('# so a database keeps hot pages in RAM:'), C('# PostgreSQL: shared_buffers (default 128MB)'), C('# MySQL InnoDB: innodb_buffer_pool_size')], hl: [2, 3] }),
        panel: () => ({ title: 'Ratios', rows: [{ k: 'SSD / RAM', v: '≈ 1,000×', hl: true }, { k: 'HDD / RAM', v: '≈ 100,000×' }, { k: 'Pages in 16 GB', v: '2,097,152' }], foot: 'Every query is ultimately a list of page requests. Whether they hit RAM or disk decides whether it takes milliseconds or seconds.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The buffer pool', tag: 'Play',
        body: `<p>The <b>buffer pool</b> is a fixed array of page-sized <b>frames</b> in RAM. A <b>page table</b> (a hash map) says which page sits in which frame. A <b>hit</b> is free; a <b>miss</b> evicts a victim and reads from disk.</p>
               <p>Request pages, write some (they turn <b>dirty</b>), and pin a few. What happens when all frames are pinned?</p>`,
        note: ['Real names', 'PostgreSQL: <code>shared_buffers</code>, a buffer table hash, <code>refcount</code> (pins) and a <code>BM_DIRTY</code> flag per buffer header. InnoDB calls it the buffer pool and uses 16 KB pages.'],
        scene: poolScene, code: poolCode, panel: poolPanel,
      },
      // 3 ─────────────────────────────
      {
        title: 'Who gets evicted? Race the policies', tag: 'Play',
        body: `<p>When the pool is full, the <b>replacement policy</b> picks a victim. <b>LRU</b> evicts the least recently used page. PostgreSQL uses <b>clock sweep</b>: a hand circles the frames, decrementing a small usage count and evicting the first page at zero. <b>LRU-K</b> looks at the K-th most recent access, so one-off pages go first.</p>
               <p>Pick a workload and race them on 8 frames.</p>`,
        note: ['Look', 'On the <b>loop</b> workload (10 pages cycling through 8 frames) LRU always evicts exactly the page needed next: 0% hits. <b>OPT</b> (Bélády, 1966) evicts the page used farthest in the future: unbeatable, but it needs to see the future, so it is only a yardstick.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const tr = WL[st.wl].gen(DBA.rng(9)), n = Math.min(st.rk, tr.length), part = tr.slice(0, n);
            let s = T(20, 56, `${WL[st.wl].lab} · ${n} / ${tr.length} page requests · 8 frames`, 'dba-b', 'start');
            // request stream
            const sw = 660 / 60; part.slice(-60).forEach((a, i) => { s += R(20 + i * sw, 66, sw - 1, 14, a.scan ? 'bluef' : a.p < 6 ? 'hot' : 'dark', 2); });
            s += T(20, 96, 'recent requests: amber = hot page, blue = scan, dark = other', 'dba-s', 'start');
            POL.forEach((pk, k) => {
              const r = simPolicy(pk, part, 8), y = 120 + k * 88;
              s += T(20, y + 16, POLN[pk], 'dba-b', 'start');
              r.fr.forEach((f, i) => { s += R(20 + i * 40, y + 26, 36, 36, f.pg === null ? 'ghost' : f.scan ? 'bluef' : f.pg < 6 ? 'hot' : 'dark', 6) + (f.pg !== null ? T(38 + i * 40, y + 49, f.pg, f.pg < 6 && !f.scan ? 'dba-m' : 'dba-w') : '') + (pk === 'Clock' && f.pg !== null ? T(38 + i * 40, y + 74, '•'.repeat(f.use), 'dba-s', 'middle', 'style="fill:var(--on)"') : ''); });
              s += R(360, y + 30, 230, 26, 'alt', 13) + R(360, y + 30, Math.max(4, 230 * r.ratio), 26, pk === 'OPT' ? 'ghost' : 'full', 13);
              s += T(600, y + 49, (r.ratio * 100).toFixed(0) + '%', 'dba-big', 'start', 'style="font-size:20px"');
            });
            s += T(20, 480, 'dots under clock frames = usage count (0–5)', 'dba-s', 'start');
            api.svg(SVG(700, 490, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.rk = 0; tm = setInterval(() => { st.rk += 4; draw(); api.refresh(); if (st.rk >= WL[st.wl].gen(DBA.rng(9)).length) stop(); }, 50); };
          const o = api.overlay(Object.keys(WL).map(w => `<button class="sbtn dba-chip ${st.wl === w ? 'dba-sel' : ''}" data-w="${w}">${WL[w].lab}</button>`).join('') + `<button class="sbtn pri" data-a="play">▶ Race</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { st.wl = b.dataset.w; DBA.pick(o, st.wl, 'data-w'); } play(); });
          api.onLeave(stop);
          if (!st.rk) play(); else draw();
        },
        code: () => ({ title: 'Clock sweep (PostgreSQL freelist.c, simplified)', lines: [K('def') + ' get_victim():', '    ' + K('while') + ' True:', '        buf = buffers[hand]', '        hand = (hand + 1) % NBUFFERS', '        ' + K('if') + ' buf.pinned: ' + K('continue'), '        ' + K('if') + ' buf.usage_count > 0:', '            buf.usage_count -= 1     ' + C('# second chance'), '        ' + K('else') + ':', '            ' + K('return') + ' buf                ' + C('# victim'), '', K('def') + ' on_access(buf):', '    buf.usage_count = min(buf.usage_count + 1, 5)'], hl: [5, 6, 8] }),
        panel: st => { const tr = WL[st.wl].gen(DBA.rng(9)).slice(0, st.rk); return { title: 'Hit ratio', rows: POL.map(p => ({ k: POLN[p], v: (simPolicy(p, tr, 8).ratio * 100).toFixed(1) + '%', hl: p === 'Clock' })), foot: 'Clock sweep approximates LRU without moving list entries on every hit, which would need a lock on a shared list. That is why PostgreSQL, and many OS kernels, prefer it.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'One big scan floods the pool', tag: 'Play',
        body: `<p>A single <b>sequential scan</b> of a large table touches thousands of pages exactly once. Under plain LRU each looks "recently used", so the scan pushes every hot page out: <b>cache flooding</b>. A policy is <b>scan-resistant</b> if it survives this.</p>
               <p>Play the scan with each strategy and watch the amber hot pages.</p>`,
        note: ['PostgreSQL\'s fix', 'Sequential scans of tables bigger than a quarter of <code>shared_buffers</code> use a private <b>ring buffer</b> of 256 kB (32 pages), recycling the same few frames. VACUUM and bulk loads get rings too. Here the ring is 2 frames.'],
        scene(api) {
          const st = api.st; let tm = null;
          const kinds = { LRU: ['LRU', {}], 'LRU+ring': ['LRU', { ring: 2 }], 'LRU-2': ['LRU-2', {}] };
          const draw = () => {
            const n = Math.min(st.fk, FLOOD.length), part = FLOOD.slice(0, n), [kind, opt] = kinds[st.flPol], r = simPolicy(kind, part, 8, opt);
            let s = T(20, 56, `${n < 50 ? 'warm-up: hot pages 0–5' : n < 90 ? 'SEQUENTIAL SCAN: pages 20–59' : 'back to the hot pages'} · request ${n} / ${FLOOD.length}`, 'dba-b', 'start');
            // timeline of hits/misses
            const w = 660 / FLOOD.length;
            FLOOD.forEach((a, i) => { s += R(20 + i * w, 72, Math.max(1, w - 0.6), 30, i < n ? (r.hitAt[i] ? 'okf' : 'badf') : a.scan ? 'blue' : 'alt', 1, i < n ? '' : 'opacity=".5"'); });
            s += R(20 + 50 * w, 66, 40 * w, 42, 'ghost', 4) + T(20 + 70 * w, 124, 'scan', 'dba-s') + T(20, 124, 'green = hit, red = miss', 'dba-s', 'start');
            // pool frames
            s += T(20, 168, `buffer pool (8 frames) · ${st.flPol}`, 'dba-b', 'start');
            r.fr.forEach((f, i) => { const x = 20 + i * 82; s += R(x, 180, 74, 74, f.pg === null ? 'ghost' : f.scan ? 'bluef' : 'hot', 10) + (f.pg !== null ? T(x + 37, 214, f.pg, f.scan ? 'dba-wb' : 'dba-b') + T(x + 37, 234, f.scan ? 'scan' : 'hot', f.scan ? 'dba-w' : 'dba-s') : ''); });
            const hotIn = r.fr.filter(f => f.pg !== null && !f.scan).length;
            s += T(20, 290, `hot pages still cached: ${hotIn} / 6`, 'dba-h', 'start', `style="fill:${hotIn >= 5 ? 'var(--accent)' : 'var(--bad)'}"`);
            // after-scan stats for all three
            s += T(20, 336, 'misses in the 50 requests after the scan', 'dba-s', 'start');
            Object.keys(kinds).forEach((k, i) => { const [kk, oo] = kinds[k], rr = simPolicy(kk, FLOOD, 8, oo), after = rr.hitAt.slice(90).filter(h => !h).length, y = 350 + i * 36;
              s += T(20, y + 18, k, 'dba-m', 'start') + R(130, y + 4, 420, 20, 'alt', 10) + R(130, y + 4, Math.max(4, 420 * after / 10), 20, after > 3 ? 'hot' : 'full', 10) + T(560, y + 19, `${after} miss${after === 1 ? '' : 'es'}`, 'dba-m', 'start'); });
            api.svg(SVG(700, 470, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const play = () => { stop(); st.fk = 0; tm = setInterval(() => { st.fk++; draw(); api.refresh(); if (st.fk >= FLOOD.length) stop(); }, 60); };
          const o = api.overlay(Object.keys(kinds).map(k => `<button class="sbtn ${st.flPol === k ? 'dba-sel' : ''}" data-k="${k}">${k === 'LRU+ring' ? 'LRU + ring buffer' : k}</button>`).join('') + `<button class="sbtn pri" data-a="play">▶ Play</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { st.flPol = b.dataset.k; DBA.pick(o, st.flPol, 'data-k'); } play(); });
          api.onLeave(stop);
          if (!st.fk) play(); else draw();
        },
        code: st => ({ title: 'Buffer access strategies', lines: [C('-- PostgreSQL picks a strategy per operation:'), 'BAS_NORMAL      ' + C('-- the shared pool, clock sweep'), 'BAS_BULKREAD    ' + C('-- big seq scans: 256 kB ring'), 'BAS_BULKWRITE   ' + C('-- COPY, CREATE TABLE AS: 16 MB ring'), 'BAS_VACUUM      ' + C('-- VACUUM: a small ring'), '', C('-- see it: the scan reads, but mostly misses'), DBA.sql('EXPLAIN (ANALYZE, BUFFERS) SELECT count(*) FROM big;'), '  Buffers: shared hit=32 read=163808'], hl: st.flPol === 'LRU+ring' ? [2] : [1] }),
        panel: st => { const [kind, opt] = { LRU: ['LRU', {}], 'LRU+ring': ['LRU', { ring: 2 }], 'LRU-2': ['LRU-2', {}] }[st.flPol]; const r = simPolicy(kind, FLOOD, 8, opt); return { title: 'Whole run', rows: [{ k: 'Strategy', v: st.flPol }, { k: 'Hit ratio', v: (r.ratio * 100).toFixed(0) + '%', hl: true }, { k: 'Misses after scan', v: r.hitAt.slice(90).filter(h => !h).length, hl: true }], foot: 'LRU-2 resists too: scan pages are seen only once, so their 2nd-last access is "never" and they are evicted first. MySQL InnoDB gets the same effect by inserting new pages at the 3/8 midpoint of its LRU list.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Hit ratio vs pool size', tag: 'Play',
        body: `<p>Real access patterns are <b>skewed</b>: a few pages get most requests. So a modest pool catches most of them, and each extra frame helps less. But misses are so expensive that going from 90% to 99% hits makes the average access about <b>9× faster</b>.</p>
               <p>Drag the pool size on a Zipf workload (300 pages).</p>`,
        note: ['Rule of thumb', 'A common starting point for PostgreSQL is <code>shared_buffers</code> ≈ 25% of RAM, leaving the rest to the OS page cache (the Deep dive shows the trade-off). Healthy OLTP systems usually see 99%+ buffer hits.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const hr = lruHits(ZT, st.ps, 1000), avg = hr * 0.1 + (1 - hr) * 100;
            let s = DBA.gauge(160, 200, 110, hr, (hr * 100).toFixed(1) + '%', 'buffer hit ratio', hr > 0.9 ? 'var(--accent)' : hr > 0.7 ? 'var(--on)' : 'var(--bad)');
            s += T(160, 250, `avg access ≈ ${avg < 1 ? (avg * 1000).toFixed(0) + ' ns' : avg.toFixed(1) + ' µs'}`, 'dba-b') + T(160, 270, '(hit 0.1 µs, miss 100 µs)', 'dba-s');
            // curve
            const gx = 330, gy = 70, gw = 340, gh = 220, X = v => gx + gw * v / 150, Y = v => gy + gh * (1 - v);
            s += R(gx, gy, gw, gh, 'alt', 6);
            [0.25, 0.5, 0.75, 1].forEach(v => s += L(gx, Y(v), gx + gw, Y(v), 'thin') + T(gx - 6, Y(v) + 4, (v * 100) + '%', 'dba-s', 'end'));
            s += `<path class="dba-l acc" d="${CURVE.map(([x, y], i) => (i ? 'L' : 'M') + X(x) + ',' + Y(y)).join(' ')}"/>`;
            s += L(X(st.ps), gy, X(st.ps), gy + gh, 'on') + `<circle cx="${X(st.ps)}" cy="${Y(hr)}" r="7" style="fill:var(--on)"/>`;
            [0, 50, 100, 150].forEach(v => s += T(X(v), gy + gh + 16, v, 'dba-s'));
            s += T(gx + gw / 2, gy + gh + 34, 'pool size (frames) · 300 distinct pages', 'dba-s') + T(gx, gy - 10, 'LRU hit ratio, simulated for every size', 'dba-s', 'start');
            // pool picture
            const cells = 150, cw = 660 / 50;
            s += T(20, 352, `pool: ${st.ps} frames = ${(st.ps / 300 * 100).toFixed(0)}% of the data`, 'dba-b', 'start');
            for (let i = 0; i < cells; i++) s += R(20 + (i % 50) * cw, 364 + Math.floor(i / 50) * 18, cw - 2, 14, i < st.ps ? 'full' : 'ghost', 2);
            api.svg(SVG(700, 430, s));
          };
          const o = api.overlay(`<label class="slider">pool size <input type="range" min="0" max="150" step="1" value="${st.ps}" id="bf-ps" style="width:220px"><b id="bf-psv">${st.ps}</b></label>`, 'bottom');
          o.querySelector('#bf-ps').oninput = e => { st.ps = +e.target.value; o.querySelector('#bf-psv').textContent = st.ps; draw(); api.refresh(); };
          draw();
        },
        code: st => { const hr = lruHits(ZT, st.ps, 1000); const hit = Math.round(hr * 3000), rd = 3000 - hit; return { title: 'Measuring it in PostgreSQL', lines: [DBA.sql('SELECT blks_hit, blks_read,'), DBA.sql('       round(100.0 * blks_hit / (blks_hit + blks_read), 2) AS hit_pct'), DBA.sql("FROM pg_stat_database WHERE datname = 'shop';"), '', ' blks_hit | blks_read | hit_pct', '----------+-----------+---------', ` ${String(hit).padStart(8)} | ${String(rd).padStart(9)} | ${(hr * 100).toFixed(2).padStart(7)}`, '', C('-- blks_read counts reads that missed shared_buffers;'), C('-- some of those still hit the OS page cache.')], hl: [6] }; },
        panel: st => { const hr = lruHits(ZT, st.ps, 1000); return { title: 'This pool', rows: [{ k: 'Frames', v: st.ps }, { k: 'Hit ratio', v: (hr * 100).toFixed(1) + '%', hl: true }, { k: 'Disk reads per 1000', v: Math.round((1 - hr) * 1000) }, { k: 'Avg access', v: (hr * 0.1 + (1 - hr) * 100).toFixed(1) + ' µs' }], foot: 'Hit ratio alone can mislead: a 99% ratio with a million requests a second is still 10,000 disk reads a second.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Dirty pages: bgwriter & checkpoints', tag: 'Play',
        body: `<p>An <code>UPDATE</code> only changes the page in RAM, making it <b>dirty</b>. Someone must write it out: a <b>checkpoint</b> periodically flushes all dirty pages, and the <b>background writer</b> cleans pages just before they are evicted, so queries don't have to write them themselves.</p>
               <p>Toggle the helpers and watch the I/O graph.</p>`,
        note: ['Spiky I/O', 'Flushing every dirty page at once floods the disk and stalls queries. PostgreSQL spreads checkpoint writes over <code>checkpoint_completion_target</code> (default 0.9) of the interval between checkpoints.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const W = st.wb; let s = '';
            s += T(20, 56, `tick ${W.t}${W.ck ? ' · CHECKPOINT in progress' : ` · next checkpoint in ${40 - W.t % 40}`}`, 'dba-b', 'start', W.ck ? 'style="fill:var(--accent)"' : '');
            W.fr.forEach((f, i) => { const x = 20 + (i % 12) * 55, y = 70 + Math.floor(i / 12) * 54; s += R(x, y, 50, 46, f.dirty ? 'badf' : 'acc', 6) + T(x + 25, y + 20, 'p' + f.pg, f.dirty ? 'dba-w' : 'dba-s') + T(x + 25, y + 36, f.dirty ? 'dirty' : 'clean', f.dirty ? 'dba-w' : 'dba-s', 'middle', 'style="font-size:9px"'); });
            // I/O graph
            const gy = 200, gh = 150, bw = 660 / 80, mx = Math.max(6, ...W.io.map(o => o.backend + o.clean + o.ckpt));
            s += R(20, gy, 660, gh, 'alt', 6) + T(26, gy - 8, 'page writes per tick', 'dba-s', 'start');
            W.io.forEach((o, i) => { let y = gy + gh; [['ckpt', 'full'], ['clean', 'bluef'], ['backend', 'badf']].forEach(([k, c]) => { const h = gh * o[k] / mx; if (h > 0) { y -= h; s += R(20 + i * bw, y, bw - 1, h, c, 0); } }); });
            [['checkpointer', 'full'], ['background writer', 'bluef'], ['query backends (bad: they wait)', 'badf']].forEach(([l, c], i) => s += R(20 + i * 190, gy + gh + 14, 14, 14, c, 3) + T(40 + i * 190, gy + gh + 26, l, 'dba-s', 'start'));
            const peak = Math.max(0, ...W.io.map(o => o.backend + o.clean + o.ckpt));
            s += T(680, gy - 8, `peak ${peak} writes/tick`, 'dba-m', 'end');
            api.svg(SVG(700, 400, s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const start = () => { stop(); tm = setInterval(() => { wbTick(st.wb, st.rate, st.bg, st.spread); draw(); api.refresh(); }, 160); };
          const o = api.overlay(`<button class="sbtn dba-chip ${st.bg ? 'dba-sel' : ''}" data-a="bg">background writer</button><button class="sbtn dba-chip ${st.spread ? 'dba-sel' : ''}" data-a="spread">spread checkpoints</button>
            <label class="slider">updates/tick <input type="range" min="0" max="8" value="${st.rate}" id="bf-r"><b id="bf-rv">${st.rate}</b></label><button class="sbtn" data-a="ck">Checkpoint now</button>`, 'bottom');
          o.querySelector('#bf-r').oninput = e => { st.rate = +e.target.value; o.querySelector('#bf-rv').textContent = st.rate; };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'bg') { st.bg = !st.bg; b.classList.toggle('dba-sel', st.bg); }
            if (b.dataset.a === 'spread') { st.spread = !st.spread; b.classList.toggle('dba-sel', st.spread); }
            if (b.dataset.a === 'ck') st.wb.ck = { start: st.wb.t, todo: st.wb.fr.filter(f => f.dirty).map(f => f.pg) };
            api.refresh(); });
          api.onLeave(stop); start(); draw();
        },
        code: st => ({ title: 'postgresql.conf', lines: [C('# checkpoints'), 'checkpoint_timeout = ' + N('5min'), 'max_wal_size = ' + N('1GB') + '          ' + C('# or when this much WAL'), 'checkpoint_completion_target = ' + N(st.spread ? '0.9' : '0.0') + (st.spread ? '' : '  ' + C('# burst!')), '', C('# background writer'), 'bgwriter_delay = ' + N('200ms'), 'bgwriter_lru_maxpages = ' + N(st.bg ? '100' : '0') + (st.bg ? '' : '   ' + C('# disabled')), 'bgwriter_lru_multiplier = ' + N('2.0'), '', C('-- who wrote the pages? (PostgreSQL 16+)'), DBA.sql("SELECT backend_type, writes FROM pg_stat_io WHERE object = 'relation';")], hl: [st.spread ? 3 : 3, 7] }),
        panel: st => { const c = st.wb.cnt, tot = c.backend + c.clean + c.ckpt || 1; return { title: 'Who wrote dirty pages', rows: [{ k: 'checkpointer', v: c.ckpt }, { k: 'background writer', v: c.clean }, { k: 'query backends', v: `${c.backend} (${(c.backend / tot * 100).toFixed(0)}%)`, hl: c.backend / tot > 0.2 }],
          foot: 'Writes from query backends are the ones users feel. PostgreSQL 15 and earlier show them as <code>buffers_backend</code> in <code>pg_stat_bgwriter</code>.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Double buffering & O_DIRECT', tag: 'Deep dive',
        body: `<p>PostgreSQL reads through the kernel, so a page often sits <b>twice</b> in RAM: once in <code>shared_buffers</code>, once in the OS <b>page cache</b>. InnoDB and Oracle usually open files with <b>O_DIRECT</b>, bypassing the page cache and giving most RAM to their own pool.</p>
               <p>This runs a real two-level cache simulation. Drag the pool size, then switch to O_DIRECT.</p>`,
        note: ['Why PostgreSQL still buffers', 'Using the page cache gets kernel read-ahead, write-back and portability for free. O_DIRECT means the database must do its own async I/O and prefetching. PostgreSQL 16 added a developer-only <code>debug_io_direct</code> setting, and PostgreSQL 18 added asynchronous I/O (<code>io_method</code>) as steps in that direction.'],
        scene(api) {
          const st = api.st;
          const TR = zipf(240, 6000, 1.0, 21);
          const draw = () => {
            const RAM = 60, B = st.odirect ? st.sb : Math.min(st.sb, RAM), P = st.odirect ? 0 : RAM - B, r = twoLevel(B, P, TR);
            const lat = r.hb * 0.1 + r.hp * 3 + r.disk * 100;
            let s = T(20, 54, `RAM for caching: 60 GB · data: 240 GB · ${st.odirect ? 'O_DIRECT (no page cache)' : 'buffered I/O (PostgreSQL default)'}`, 'dba-b', 'start');
            // RAM bar
            const W = 660, u = W / RAM;
            s += R(20, 70, B * u, 50, 'full', 6) + (B > 6 ? T(20 + B * u / 2, 100, `shared_buffers ${B} GB`, 'dba-wb') : '');
            if (P > 0) { s += R(20 + B * u, 70, P * u, 50, 'blue', 6) + (P > 8 ? T(20 + B * u + P * u / 2, 92, `OS page cache ${P} GB`, 'dba-b') : '');
              const dw = r.dup * u; s += R(20 + B * u + 4, 104, Math.max(0, dw - 8), 12, 'badf', 3) + (dw > 70 ? T(20 + B * u + dw / 2, 114, `${r.dup} GB duplicated`, 'dba-w', 'middle', 'style="font-size:9px"') : ''); }
            else if (!st.odirect) s += '';
            if (st.odirect && B < RAM) s += R(20 + B * u, 70, (RAM - B) * u, 50, 'ghost', 6) + T(20 + B * u + (RAM - B) * u / 2, 100, 'unused', 'dba-s');
            s += T(20, 140, `distinct pages cached: ${r.uniq} GB of ${RAM} GB${r.dup ? ` (${r.dup} GB wasted on copies)` : ''}`, 'dba-m', 'start', r.dup > 5 ? 'style="fill:var(--bad)"' : '');
            // read path
            const py = 170;
            [['query', 'acc'], ['buffer pool', 'full'], ['page cache', st.odirect ? 'ghost' : 'blue'], ['SSD', 'dark']].forEach(([n, c], i) => { const x = 20 + i * 170; s += R(x, py, 130, 44, c, 10) + T(x + 65, py + 27, n, c === 'full' || c === 'dark' ? 'dba-wb' : 'dba-b'); if (i < 3) s += `<path class="dba-l ${i === 2 && st.odirect ? 'dash' : ''}" d="M ${x + 132} ${py + 22} H ${x + 168}" marker-end="url(#dba-ar)"/>`; });
            if (st.odirect) s += `<path class="dba-l acc" d="M 320 ${py + 46} C 360 ${py + 80}, 500 ${py + 80}, 540 ${py + 46}" marker-end="url(#dba-ara)"/>` + T(430, py + 82, 'O_DIRECT skips the kernel cache', 'dba-s');
            // results
            const ry = 290;
            s += DBA.meter(20, ry, 660, 'served from shared_buffers (~0.1 µs)', r.hb, (r.hb * 100).toFixed(1) + '%', 'full');
            s += DBA.meter(20, ry + 40, 660, 'served from the OS page cache (syscall + 8 KB copy, a few µs)', r.hp, (r.hp * 100).toFixed(1) + '%', 'bluef');
            s += DBA.meter(20, ry + 80, 660, 'read from the SSD (~100 µs)', r.disk, (r.disk * 100).toFixed(1) + '%', 'badf');
            s += T(20, ry + 122, `average read ≈ ${lat.toFixed(1)} µs`, 'dba-h', 'start') + T(680, ry + 122, 'latencies illustrative; hit rates simulated', 'dba-s', 'end');
            api.svg(SVG(700, 440, s));
          };
          const o = api.overlay(`<label class="slider">pool <input type="range" min="2" max="60" value="${st.sb}" id="bf-sb" style="width:200px"><b id="bf-sbv">${st.sb} GB</b></label><button class="sbtn ${st.odirect ? '' : 'dba-sel'}" data-o="0">buffered I/O</button><button class="sbtn ${st.odirect ? 'dba-sel' : ''}" data-o="1">O_DIRECT</button>`, 'bottom');
          o.querySelector('#bf-sb').oninput = e => { st.sb = +e.target.value; o.querySelector('#bf-sbv').textContent = st.sb + ' GB'; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.odirect = b.dataset.o === '1'; DBA.pick(o, b.dataset.o, 'data-o'); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: st.odirect ? 'Bypassing the page cache' : 'Buffered I/O', lines: st.odirect ? [C('/* InnoDB: innodb_flush_method = O_DIRECT */'), 'int fd = open("ibdata1", O_RDWR | ' + K('O_DIRECT') + ');', C('/* buffer, offset and size must be aligned (often 4096) */'), 'posix_memalign(&buf, 4096, 16384);', 'pread(fd, buf, 16384, page_no * 16384);', '', C('# MySQL: give the pool most of RAM'), 'innodb_buffer_pool_size = ' + N('48G')]
          : ['int fd = open("base/16384/16397", O_RDWR);', 'pread(fd, buf, 8192, blkno * 8192);', C('/* kernel copies from its page cache, or reads the SSD */'), C('/* and keeps a copy for next time */'), '', C('# PostgreSQL: leave room for the page cache'), 'shared_buffers = ' + N('16GB') + '          ' + C('# ~25% of RAM'), 'effective_cache_size = ' + N('48GB') + '    ' + C('# planner hint: total cache')], hl: st.odirect ? [1] : [1] }),
        panel: st => { const RAM = 60, B = st.sb, P = st.odirect ? 0 : RAM - B, r = twoLevel(B, P, zipf(240, 6000, 1.0, 21)); return { title: 'Simulation', rows: [{ k: 'Pool', v: B + ' GB' }, { k: 'Page cache', v: P + ' GB' }, { k: 'Duplicated', v: r.dup + ' GB', hl: r.dup > 5 }, { k: 'SSD reads', v: (r.disk * 100).toFixed(1) + '%', hl: true }],
          foot: 'With buffered I/O the middle is worst: pool and page cache both hold the same hot pages. A small pool (lean on the page cache, pay a syscall per read) or a big pool both do better. With O_DIRECT, bigger is simply better.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The buffer pool turns slow page reads into fast memory hits: a page table to find frames, pins to protect them, dirty bits to track writes, and a replacement policy to choose victims. Play with the pool once more.</p>
               <p>Next: a storage engine built around avoiding random writes, the LSM-tree.</p>`,
        scene: poolScene, code: poolCode, panel: poolPanel,
        quiz: [
          { q: 'Why can\'t the buffer manager evict a page with pin count 2?', o: ['It is dirty', 'Two queries are using it right now; evicting it would pull memory out from under them', 'Pinned pages are always hot'], a: 1, why: 'Pins mean "in use". Only unpinned frames are eviction candidates; if every frame is pinned you get "no unpinned buffers available".' },
          { q: 'A nightly report scans a huge table once, and daytime queries slow down afterwards. Why?', o: ['The scan corrupted the indexes', 'Under LRU the scan flooded the pool and evicted the hot pages', 'Checkpoints stop during scans'], a: 1, why: 'Sequential flooding: each scanned page looks recently used. Ring buffers (PostgreSQL) or midpoint insertion (InnoDB) prevent it.' },
          { q: 'What does the background writer do?', o: ['Writes WAL records', 'Cleans dirty pages that are about to be evicted so queries need not write them', 'Runs VACUUM'], a: 1, why: 'It writes dirty buffers ahead of the clock hand, so a backend that needs a free frame usually finds a clean one.' },
        ],
      },
    ],
  });
})();
