// Databases course · Pages, Indexes & B-Trees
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
  const { SVG, R, T, L, K, C, N, S, esc } = DBK;
  if (!document.getElementById('ix-css')) {
    const css = document.createElement('style'); css.id = 'ix-css';
    css.textContent = `svg .ix-k{fill:var(--ink);font:700 13px var(--mono)} svg .ix-kw{fill:#fff;font:800 13px var(--mono)} svg .ix-k.big{font-size:13px}
      .ix-num{font:700 15px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:7px 8px;width:70px;text-align:center;outline:none}
      .ix-num:focus{border-color:var(--accent)} .slider b{min-width:34px;display:inline-block;text-align:right} .note a{color:var(--accent)}`;
    document.head.appendChild(css);
  }

  // ---------------- PostgreSQL heap page arithmetic ----------------
  const PAGE = 8192, HDR = 24, LP = 4, align8 = n => Math.ceil(n / 8) * 8;
  const tupSize = data => align8(23 + data);             // HeapTupleHeader is 23 bytes, MAXALIGN to 8
  const perPage = data => Math.floor((PAGE - HDR) / (tupSize(data) + LP));
  const fmtN = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + ' B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + ' k' : String(n);
  const fmtB = b => b >= 2 ** 30 ? (b / 2 ** 30).toFixed(1) + ' GB' : b >= 2 ** 20 ? (b / 2 ** 20).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';

  // ---------------- a real B+-tree ----------------
  let NID = 0;
  const mkLeaf = keys => ({ id: ++NID, leaf: true, keys, next: null });
  const mkInner = (keys, kids) => ({ id: ++NID, leaf: false, keys, kids });
  function bpInsert(Tr, k, max) {
    const ev = { k, split: [], up: [], rootSplit: false };
    const path = []; let n = Tr.root;
    while (!n.leaf) { let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; path.push([n, i]); n = n.kids[i]; }
    if (n.keys.includes(k)) return { k, dup: true, split: [], up: [] };
    n.keys.push(k); n.keys.sort((a, b) => a - b); ev.leaf = n.id;
    let carry = null;
    if (n.keys.length > max) {
      const m = Math.ceil(n.keys.length / 2), r = mkLeaf(n.keys.slice(m));
      n.keys = n.keys.slice(0, m); r.next = n.next; n.next = r; carry = [r.keys[0], r]; ev.split.push(n.id, r.id); ev.up.push(r.keys[0]);
    }
    while (carry) {
      const [key, right] = carry; carry = null;
      if (!path.length) { Tr.root = mkInner([key], [Tr.root, right]); ev.rootSplit = true; ev.split.push(Tr.root.id); break; }
      const [p, i] = path.pop(); p.keys.splice(i, 0, key); p.kids.splice(i + 1, 0, right);
      if (p.keys.length > max) {
        const mid = Math.floor(p.keys.length / 2), up = p.keys[mid], r = mkInner(p.keys.slice(mid + 1), p.kids.slice(mid + 1));
        p.keys = p.keys.slice(0, mid); p.kids = p.kids.slice(0, mid + 1); carry = [up, r]; ev.split.push(p.id, r.id); ev.up.push(up);
      }
    }
    return ev;
  }
  function build(keys, max) { const Tr = { root: mkLeaf([]) }; let ev = null; keys.forEach(k => { ev = bpInsert(Tr, k, max); }); Tr.ev = ev; return Tr; }
  const height = Tr => { let h = 1, n = Tr.root; while (!n.leaf) { n = n.kids[0]; h++; } return h; };
  const countNodes = n => n.leaf ? 1 : 1 + n.kids.reduce((a, c) => a + countNodes(c), 0);
  function searchPath(Tr, k) { const p = []; let n = Tr.root; while (true) { p.push(n); if (n.leaf) break; let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; n = n.kids[i]; } return p; }
  function rangeScan(Tr, lo, hi) {
    const path = searchPath(Tr, lo), leaves = []; let n = path[path.length - 1];
    while (n) { leaves.push(n); if (n.keys.length && n.keys[n.keys.length - 1] > hi) break; n = n.next; }
    const hits = []; leaves.forEach(l => l.keys.forEach(k => { if (k >= lo && k <= hi) hits.push(k); }));
    return { path, leaves, hits };
  }
  // layout + draw. o: {hl:Set(ids) path, cur:id, ok:id, hitKeys:Set, newIds:Set, upKeys:Set, leafHl:Set, top}
  function drawTree(Tr, max, o = {}) {
    const KW = 26, gap = 12, LH = 96, top = o.top || 40;
    const wOf = n => Math.max(1, n.keys.length) * KW + 8 + (n.keys.length < max ? 12 : 0);
    const leaves = []; const walk = (n, d) => { n._d = d; n._w = wOf(n); if (n.leaf) leaves.push(n); else n.kids.forEach(c => walk(c, d + 1)); }; walk(Tr.root, 0);
    let cx0 = 76; leaves.forEach(l => { l._x = cx0; l._c = cx0 + l._w / 2; cx0 += l._w + gap; });
    const place = n => { if (n.leaf) return n._c; const cs = n.kids.map(place); n._c = (cs[0] + cs[cs.length - 1]) / 2; n._x = n._c - n._w / 2; return n._c; }; place(Tr.root);
    const W = Math.max(700, cx0 + 20), H = height(Tr);
    let s = '';
    const nodeY = n => top + n._d * LH;
    const edges = n => { if (n.leaf) return; n.kids.forEach((c, i) => { const x1 = n._x + 4 + i * KW, on = o.hl && o.hl.has(n.id) && o.hl.has(c.id); s += L(x1, nodeY(n) + 30, c._c, nodeY(c), on ? 'on' : '', on ? '' : 'style="stroke-width:1.5"'); edges(c); }); };
    edges(Tr.root);
    leaves.forEach(l => { if (l.next) { const y = nodeY(l) + 15, on = o.leafHl && o.leafHl.has(l.id) && o.leafHl.has(l.next.id); s += L(l._x + l._w, y, l.next._x - 2, y, on ? 'on' : 'acc', `marker-end="url(#${on ? 'db-aro' : 'db-ara'})" style="stroke-width:${on ? 3 : 1.5}"`); } });
    const node = n => {
      const y = nodeY(n), isHl = o.hl && o.hl.has(n.id), cur = o.cur === n.id, isNew = o.newIds && o.newIds.has(n.id), lh = o.leafHl && o.leafHl.has(n.id);
      s += `<g class="${isNew ? 'db-pop' : ''}">` + R(n._x, y, n._w, 30, cur ? 'hot' : isHl || lh ? 'on' : isNew ? 'acc' : n.leaf ? 'alt' : '', 6);
      for (let j = 1; j <= n.keys.length; j++) if (j < max) s += L(n._x + 4 + j * KW, y + 4, n._x + 4 + j * KW, y + 26, 'thin');
      n.keys.forEach((k, j) => {
        const cx = n._x + 4 + j * KW, hit = n.leaf && o.hitKeys && o.hitKeys.has(k), up = !n.leaf && o.upKeys && o.upKeys.has(k);
        if (hit || up) s += R(cx + 1, y + 4, KW - 2, 22, hit ? 'okf' : 'hot', 4);
        s += T(cx + KW / 2, y + 19, k, hit ? 'ix-kw' : 'ix-k');
      });
      s += '</g>';
      if (!n.leaf) n.kids.forEach(node);
    };
    node(Tr.root);
    s += T(14, top - 14, '', 'db-s', 'start');
    for (let d = 0; d < H; d++) s += T(10, top + d * LH + 19, d === 0 ? 'root' : d === H - 1 ? 'leaves' : 'inner', 'db-s', 'start');
    return { s, W, bottom: top + (H - 1) * LH + 30 };
  }

  // ---------------- hash index ----------------
  const NB = 8, hsh = k => (Math.imul(k, 0x9E3779B1) >>> 0) >>> 29;   // Fibonacci hashing → bucket 0..7

  // ---------------- LSM tree ----------------
  const LSM0 = () => ({ mem: [], l0: [], l1: [], uw: 0, dw: 0, ver: 0, sid: 0, last: null, read: null, fresh: null, msg: '' });
  const MEMCAP = 4, L0MAX = 3;

  const SEED = [42, 17, 88, 5, 63, 29, 71, 94, 12, 50, 36, 80, 58, 24];

  Course.register({
    id: 'indexes',
    state: () => ({
      data: 100, pr: 40, rows: 1e6, open: 3,
      scan: -1, limit1: false, srun: false,
      keys: SEED.slice(), max: 4, ev: null,
      fk: 58, fpath: null, fstep: 0, nrows: 1e9,
      lo: 20, hi: 50, rstep: 0,
      hk: 58, hmode: 'eq',
      lsm: LSM0(),
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Data lives in pages', tag: 'Concept',
        body: `<p>On disk a table is just a file, chopped into fixed-size <b>pages</b> (PostgreSQL: <b>8 KB</b>; InnoDB: 16 KB; SQLite: 4 KB). The disk never reads a single row: it reads whole pages.</p>
               <p>Each page is a <b>slotted page</b>: a small header, an array of <b>line pointers</b> growing down, and the rows (tuples) packed in from the bottom up. Insert rows until it's full.</p>`,
        note: ['Why pages?', 'Disks and SSDs transfer data in blocks, and one 8 KB read costs about the same as one 100-byte read. So databases count work in <b>page reads</b>. See <a href="../os/index.html#/filesystems">File systems</a>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ts = tupSize(st.data), cap = perPage(st.data), n = Math.min(st.pr, cap);
            const px = 350, py = 40, pw = 230, ph = 400, sc = ph / PAGE;
            let s = T(30, 30, 'users table file: one tile = one 8 KB page', 'db-s', 'start');
            const npages = Math.ceil(st.rows / cap);
            for (let i = 0; i < 24; i++) { const x = 30 + (i % 4) * 72, y = 44 + Math.floor(i / 4) * 64, me = i === st.open; s += `<g data-id="p${i}">` + R(x, y, 64, 56, me ? 'on' : i === 23 ? 'ghost' : 'acc', 6) + T(x + 32, y + 26, i === 23 ? '…' : 'page', 'db-s') + T(x + 32, y + 42, i === 23 ? fmtN(npages) : i, 'db-m') + '</g>'; }
            s += L(318, 40 + 64 * Math.floor(st.open / 4) + 28, px - 6, py + 20, 'acc', 'marker-end="url(#db-ara)" stroke-dasharray="5 4"');
            // page anatomy, drawn to scale (header min 8px)
            s += R(px, py, pw, ph, '', 6);
            const hh = 8; s += R(px, py, pw, hh, 'dark', 2);
            const lpH = Math.max(n ? 3 : 0, n * LP * sc); s += R(px, py + hh, pw, lpH, 'full', 0);
            for (let i = 0; i < n; i++) { const y = py + ph - (i + 1) * ts * sc; s += R(px, y, pw, ts * sc, i === n - 1 && st.justIns ? 'hot' : 'on', 0, `style="stroke-width:${ts * sc > 3 ? 1 : 0.3}"`); }
            const freeTop = py + hh + lpH, freeBot = py + ph - n * ts * sc, free = PAGE - HDR - n * (ts + LP);
            if (freeBot - freeTop > 20) s += T(px + pw / 2, (freeTop + freeBot) / 2 + 4, `free space ${free} B`, 'db-m');
            s += T(px + pw + 6, py + 7, 'header 24 B', 'db-s', 'start', 'style="font-size:10px"');
            s += T(px + pw + 6, py + hh + lpH / 2 + 12, `${n} line pointers × 4 B`, 'db-s', 'start', 'style="font-size:10px"');
            s += T(px + pw + 6, py + ph - 6, `${n} tuples × ${ts} B`, 'db-s', 'start', 'style="font-size:10px"');
            s += T(px + pw / 2, py + ph + 22, `page ${st.open}: ${n} / ${cap} rows${n >= cap ? ' · FULL' : ''}`, 'db-b');
            s += T(30, 450, `${fmtN(st.rows)} rows ÷ ${cap} rows/page`, 'db-b', 'start') + T(30, 470, `= ${npages.toLocaleString('en-US')} pages = ${fmtB(npages * PAGE)}`, 'db-b', 'start');
            api.svg(SVG(760, 560, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.open = Math.min(22, +g.dataset.id.slice(1)); st.pr = perPage(st.data); st.justIns = false; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="ins">INSERT a row</button><button class="sbtn" data-a="empty">Empty page</button>
            <label class="slider">row data <input type="range" min="8" max="1000" step="4" value="${st.data}" id="ix-d"><b id="ix-dv">${st.data}</b>B</label>
            <label class="slider">rows <input type="range" min="3" max="9" step="1" value="${Math.log10(st.rows)}" id="ix-r"><b id="ix-rv">${fmtN(st.rows)}</b></label>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'ins') { if (st.pr >= perPage(st.data)) { api.toast('Page full: the next INSERT goes to another page'); st.pr = 0; st.open = Math.min(22, st.open + 1); } else { st.pr++; st.justIns = true; } }
            if (a === 'empty') { st.pr = 0; st.justIns = false; }
            draw(); api.refresh(); });
          o.querySelector('#ix-d').oninput = e => { st.data = +e.target.value; o.querySelector('#ix-dv').textContent = st.data; st.pr = Math.min(st.pr, perPage(st.data)); draw(); api.refresh(); };
          o.querySelector('#ix-r').oninput = e => { st.rows = 10 ** +e.target.value; o.querySelector('#ix-rv').textContent = fmtN(st.rows); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Ask PostgreSQL', lines: [DBK.sql('SHOW block_size;'), C('--  8192'), '', DBK.sql("SELECT relpages, reltuples"), DBK.sql("FROM pg_class WHERE relname = 'users';"), C(`--  ${Math.ceil(st.rows / perPage(st.data))} | ${st.rows}`), '', C('-- each row: 23 B header + data, padded to 8'), C(`-- ${st.data} B data → ${tupSize(st.data)} B tuple + 4 B pointer`)], hl: [8] }),
        panel: st => ({ title: 'Page math', rows: [{ k: 'Page size', v: '8192 B' }, { k: 'Tuple size', sub: '23 B header + data', v: tupSize(st.data) + ' B' }, { k: 'Rows per page', v: perPage(st.data), hl: true }, { k: 'Pages in table', v: Math.ceil(st.rows / perPage(st.data)).toLocaleString('en-US') }],
          foot: 'Fatter rows → fewer per page → more pages to read. This is why <code>SELECT *</code> on wide tables hurts.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Full table scan', tag: 'Play',
        body: `<p>Looking for one user by email, with no index, the database has no idea which page holds her. It must do a <b>sequential scan</b>: read <b>every</b> page and check every row.</p>
               <p>Run the scan. Even after it finds Zoe, it keeps going: another row might match too.</p>`,
        note: ['Scale it up', 'At 1 million users that is ~16,400 pages (128 MB) for one lookup. At 1,000 lookups a second, no disk keeps up.'],
        scene(api) {
          const st = api.st; let tm = null; const NP = 40, HIT = 27;
          const draw = () => {
            Iso.reset(30); const items = [];
            for (let i = 0; i < NP; i++) { const x = (i % 8) * 1.35, y = Math.floor(i / 8) * 1.35; items.push({ i, x, y }); }
            items.sort((a, b) => a.x + a.y - (b.x + b.y));
            let s = Iso.box(-0.5, -0.5, -0.3, 8 * 1.35 + 0.65, 5 * 1.35 + 0.65, 0.3, { cls: 'board' });
            items.forEach(({ i, x, y }) => {
              const read = i <= st.scan, cur = i === st.scan, hit = read && i === HIT;
              s += Iso.box(x, y, 0, 1, 1, cur ? 0.9 : hit ? 0.7 : 0.35, { cls: hit ? 'on' : read ? 'tint' : 'plain', extra: '' }).replace('class="box tint', 'style="--tint:var(--accent-soft)" class="box tint');
            });
            if (st.scan >= HIT) { const x = (HIT % 8) * 1.35 + 0.5, y = Math.floor(HIT / 8) * 1.35 + 0.5; s += Iso.pill(x, y, 0.8, "zoe@x.io found", 'on', 46); }
            if (st.scan >= 0 && st.scan < NP) { const x = (st.scan % 8) * 1.35 + 0.5, y = Math.floor(st.scan / 8) * 1.35 + 0.5; s += Iso.pill(x, y, 1, `page ${st.scan}`, 'acc', st.scan === HIT ? 90 : 46); }
            s += Iso.pill(4, 9.2, 0, `pages read: ${Math.max(0, st.scan + 1)} / ${NP}`, st.scan >= NP - 1 || (st.limit1 && st.scan >= HIT) ? 'on' : '');
            api.svg(Iso.svg(s, 40, 640, 420));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const run = () => { stop(); st.scan = -1; tm = setInterval(() => { st.scan++; draw(); api.refresh(); if (st.scan >= NP - 1 || (st.limit1 && st.scan >= HIT)) { stop(); api.toast(st.limit1 && st.scan === HIT ? 'LIMIT 1: stopped early' : `Read all ${NP} pages to find 1 row`); } }, 110); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Seq Scan</button><button class="sbtn ${st.limit1 ? 'db-sel' : ''}" data-a="lim">LIMIT 1</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a === 'run') run(); if (a === 'lim') { st.limit1 = !st.limit1; e.target.closest('button').classList.toggle('db-sel', st.limit1); api.refresh(); } });
          api.onLeave(stop); run();
        },
        code: st => ({ title: 'EXPLAIN', lines: [DBK.sql("EXPLAIN SELECT * FROM users"), DBK.sql(`WHERE email = 'zoe@x.io'${st.limit1 ? ' LIMIT 1' : ''};`), '', ...(st.limit1 ? [' Limit  (cost=0.00..70.50 rows=1)', '   ->  Seq Scan on users  (cost=0.00..70.50 rows=1 width=100)', "         Filter: (email = 'zoe@x.io')"] : [' Seq Scan on users  (cost=0.00..70.50 rows=1 width=100)', "   Filter: (email = 'zoe@x.io')"]), '', C('-- cost = 40 pages × 1.0 (seq_page_cost)'), C('--      + 2440 rows × 0.0125 (cpu per row)')], hl: [st.limit1 ? 4 : 3] }),
        panel: st => ({ title: 'Seq Scan', rows: [{ k: 'Pages read', v: Math.max(0, st.scan + 1) + ' / 40', hl: true }, { k: 'Rows checked', v: Math.max(0, st.scan + 1) * 61 }, { k: 'Matches', v: st.scan >= 27 ? 1 : 0 }], foot: 'Work grows linearly with the table: <b>O(n)</b> pages. We need a way to jump straight to the right page.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Grow a B+-tree', tag: 'Play',
        body: `<p>An <b>index</b> is a separate, sorted structure pointing at rows. Almost every database uses a <b>B+-tree</b>: each node is one page holding sorted keys; <b>leaves</b> hold every key (plus row pointers) and are linked left-to-right.</p>
               <p>Insert keys. When a node overflows it <b>splits</b> and pushes a key up; when the root splits, the tree grows one level taller.</p>`,
        note: ['Always balanced', 'B-trees grow at the <b>root</b>, never at the leaves, so every leaf is at the same depth. Invented by Bayer and McCreight in 1970 at Boeing.'],
        scene: treeScene,
        code: st => { const e = st.ev || {}; return { title: 'B+-tree insert', lines: [K('def') + ' insert(key):', '    leaf = descend(root, key)', '    leaf.add_sorted(key)', '    ' + K('if') + ' len(leaf) > MAX:      ' + C(`# MAX = ${st.max}`), '        left, right = split(leaf)', '        push_up(right.first_key)    ' + C('# copy up'), K('def') + ' push_up(key):', '    parent.add(key, right)', '    ' + K('if') + ' len(parent) > MAX: split + push middle up', '    ' + K('if') + ' parent ' + K('is') + ' None: new root  ' + C('# taller!')], hl: e.rootSplit ? [9] : e.up && e.up.length > 1 ? [8] : e.split && e.split.length ? [4, 5] : [2] }; },
        panel: st => { const Tr = build(st.keys, st.max); const e = st.ev; return { title: 'Tree', rows: [{ k: 'Keys', v: st.keys.length }, { k: 'Height (levels)', v: height(Tr), hl: !!(e && e.rootSplit) }, { k: 'Nodes (pages)', v: countNodes(Tr.root) }, { k: 'Last insert', v: !e ? '–' : e.dup ? 'duplicate' : e.rootSplit ? 'root split!' : e.split.length ? `split ×${e.up.length}` : 'fits' }],
          foot: 'Real index pages hold hundreds of keys (fan-out ~300 for an integer key in 8 KB), so even huge tables stay 3–4 levels deep.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Lookup: a few page reads', tag: 'Play',
        body: `<p>To find a key, start at the root, pick the child whose range contains it, and repeat down to a leaf. One node = one <b>page read</b>, so a lookup costs the tree's <b>height</b>: about <b>log<sub>F</sub>(n)</b> for fan-out F.</p>
               <p>Search for a key, then drag the table size to a billion rows.</p>`,
        note: ['In practice', 'The root and upper levels are hot and stay cached in RAM (PostgreSQL\'s <code>shared_buffers</code>), so a lookup often costs just <b>one</b> real disk read: the leaf.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const Tr = build(st.keys, st.max), path = st.fpath ? searchPath(Tr, st.fk) : [], shown = path.slice(0, st.fstep), leaf = path[path.length - 1];
            const done = st.fpath && st.fstep >= path.length, found = done && leaf.keys.includes(st.fk);
            const d = drawTree(Tr, st.max, { top: 150, hl: new Set(shown.map(n => n.id)), cur: !done && shown.length ? shown[shown.length - 1].id : null, hitKeys: found ? new Set([st.fk]) : null });
            // calculator band
            const F = 300, levels = Math.max(1, Math.ceil(Math.log(st.nrows) / Math.log(F))), pages = Math.ceil(st.nrows / 61);
            let s = R(20, 16, d.W - 40, 96, 'alt', 12);
            s += T(40, 42, `With ${fmtN(st.nrows)} rows (≈ 61 rows/page, index fan-out ≈ 300):`, 'db-b', 'start');
            const bar = (y, lbl, v, max, cls) => { const w = Math.max(6, (d.W - 330) * Math.log10(v + 1) / Math.log10(max + 1)); return T(40, y + 14, lbl, 'db-t', 'start') + R(200, y, w, 18, cls, 4) + T(206 + w, y + 14, v.toLocaleString('en-US') + ' pages', 'db-m', 'start'); };
            s += bar(54, 'Seq Scan reads', pages, 2e8, 'hot') + bar(80, 'B-tree lookup reads', levels, 2e8, 'full');
            s += T(40, 140, st.fpath ? (done ? (found ? `✓ found ${st.fk} in ${path.length} page reads` : `✗ ${st.fk} is not in the tree (${path.length} reads to be sure)`) : `reading level ${st.fstep}…`) : 'type a key and press Find', 'db-b', 'start', done ? `style="fill:${found ? 'var(--accent)' : 'var(--bad)'}"` : '');
            api.svg(SVG(d.W, Math.max(560, d.bottom + 90), d.s.replace('', '') + s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const find = () => { stop(); const Tr = build(st.keys, st.max), n = searchPath(Tr, st.fk).length; st.fpath = true; st.fstep = 0; draw(); tm = setInterval(() => { st.fstep++; draw(); api.refresh(); if (st.fstep >= n) stop(); }, 550); };
          const o = api.overlay(`<input class="ix-num" id="ix-fk" type="number" min="1" max="999" value="${st.fk}"><button class="sbtn pri" data-a="find">Find</button><button class="sbtn" data-a="rnd">Random existing key</button>
            <label class="slider">rows <input type="range" min="3" max="10" step="1" value="${Math.log10(st.nrows)}" id="ix-n"><b id="ix-nv">${fmtN(st.nrows)}</b></label>`, 'bottom');
          const inp = o.querySelector('#ix-fk');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'rnd') { st.fk = st.keys[Math.random() * st.keys.length | 0]; inp.value = st.fk; } st.fk = +inp.value || st.fk; find(); });
          inp.onkeydown = e => { if (e.key === 'Enter') { st.fk = +inp.value || st.fk; find(); } };
          o.querySelector('#ix-n').oninput = e => { st.nrows = 10 ** +e.target.value; o.querySelector('#ix-nv').textContent = fmtN(st.nrows); draw(); api.refresh(); };
          api.onLeave(stop); find();
        },
        code: st => ({ title: 'Index lookup', lines: [DBK.sql('CREATE INDEX users_id_idx ON users (id);'), DBK.sql(`SELECT * FROM users WHERE id = ${st.fk};`), '', ' Index Scan using users_id_idx on users', `   Index Cond: (id = ${st.fk})`, '', K('def') + ' lookup(key):', '    node = root', '    ' + K('while not') + ' node.leaf:', '        node = node.child_for(key)   ' + C('# 1 page read'), '    ' + K('return') + ' node.find(key)        ' + C('# → row pointer (ctid)')], hl: [9] }),
        panel: st => { const F = 300, lv = Math.max(1, Math.ceil(Math.log(st.nrows) / Math.log(F))); const Tr = build(st.keys, st.max); return { title: 'Cost of one lookup', rows: [{ k: 'Our tree: page reads', v: height(Tr), hl: true }, { k: `${fmtN(st.nrows)} rows: B-tree`, v: lv + ' reads' }, { k: `${fmtN(st.nrows)} rows: Seq Scan`, v: Math.ceil(st.nrows / 61).toLocaleString('en-US') }], foot: 'The leaf entry holds a <b>ctid</b> (page, slot): one more read fetches the row from the table\'s heap page.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Range scans along the leaves', tag: 'Play',
        body: `<p>Because leaves are <b>sorted and linked</b>, a range query descends once to the first key, then simply walks right along the leaf chain until it passes the upper bound.</p>
               <p>Drag the range. The same trick serves <code>ORDER BY id</code> for free: the index already returns rows in order.</p>`,
        note: ['B+ vs B', 'In a plain B-tree, keys live in internal nodes too and leaves aren\'t chained, so range scans bounce up and down. Keeping all keys in linked leaves is what the "+" buys.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const Tr = build(st.keys, st.max), r = rangeScan(Tr, st.lo, st.hi), total = r.path.length - 1 + r.leaves.length, k = st.rstep;
            const path = r.path.slice(0, Math.min(k, r.path.length - 1)), lv = r.leaves.slice(0, Math.max(0, k - (r.path.length - 1)));
            const done = k >= total;
            const hitKeys = new Set(lv.flatMap(l => l.keys.filter(x => x >= st.lo && x <= st.hi)));
            const d = drawTree(Tr, st.max, { top: 80, hl: new Set(path.map(n => n.id)), leafHl: new Set(lv.map(n => n.id)), hitKeys });
            let s = T(20, 34, `WHERE id BETWEEN ${st.lo} AND ${st.hi}`, 'db-h', 'start');
            s += T(d.W - 20, 34, `page reads: ${path.length + lv.length}  (${path.length} down + ${lv.length} lea${lv.length === 1 ? 'f' : 'ves'})`, 'db-b', 'end');
            s += T(20, d.bottom + 40, done ? `${r.hits.length} rows: ${r.hits.join(', ') || '(none)'}` : '', 'db-m', 'start', 'style="fill:var(--accent)"');
            api.svg(SVG(d.W, Math.max(520, d.bottom + 110), d.s + s));
          };
          const stop = () => { clearInterval(tm); tm = null; };
          const go = () => { stop(); st.rstep = 0; draw(); const Tr = build(st.keys, st.max), r = rangeScan(Tr, st.lo, st.hi), total = r.path.length - 1 + r.leaves.length; tm = setInterval(() => { st.rstep++; draw(); api.refresh(); if (st.rstep >= total) stop(); }, 450); };
          const o = api.overlay(`<label class="slider">from <input type="range" min="1" max="99" value="${st.lo}" id="ix-lo"><b id="ix-lov">${st.lo}</b></label>
            <label class="slider">to <input type="range" min="1" max="99" value="${st.hi}" id="ix-hi"><b id="ix-hiv">${st.hi}</b></label><button class="sbtn pri" data-a="go">▶ Scan range</button>`, 'bottom');
          const sync = () => { o.querySelector('#ix-lov').textContent = st.lo; o.querySelector('#ix-hiv').textContent = st.hi; };
          o.querySelector('#ix-lo').oninput = e => { st.lo = +e.target.value; if (st.lo > st.hi) { st.hi = st.lo; o.querySelector('#ix-hi').value = st.hi; } sync(); st.rstep = 99; draw(); api.refresh(); };
          o.querySelector('#ix-hi').oninput = e => { st.hi = +e.target.value; if (st.hi < st.lo) { st.lo = st.hi; o.querySelector('#ix-lo').value = st.lo; } sync(); st.rstep = 99; draw(); api.refresh(); };
          o.querySelector('[data-a=go]').onclick = go;
          api.onLeave(stop); go();
        },
        code: st => ({ title: 'Range scan', lines: [DBK.sql('SELECT * FROM users'), DBK.sql(`WHERE id BETWEEN ${st.lo} AND ${st.hi}`), DBK.sql('ORDER BY id;'), '', ' Index Scan using users_id_idx on users', `   Index Cond: ((id >= ${st.lo}) AND (id <= ${st.hi}))`, C('   -- no Sort node: leaves are already ordered'), '', 'leaf = descend(root, lo)', K('while') + ' leaf ' + K('and') + ' leaf.first <= hi:', '    emit(keys ' + K('in') + ' [lo, hi])', '    leaf = leaf.next          ' + C('# sibling pointer')], hl: [11] }),
        panel: st => { const r = rangeScan(build(st.keys, st.max), st.lo, st.hi); return { title: 'Range cost', rows: [{ k: 'Descend', v: r.path.length - 1 + ' reads' }, { k: 'Leaves walked', v: r.leaves.length, hl: true }, { k: 'Rows matched', v: r.hits.length }], foot: 'Cost = height + (matching rows ÷ keys per leaf). Wide ranges eventually lose to a Seq Scan: the query planner decides when.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Hash index: one jump, no order', tag: 'Concept',
        body: `<p>A <b>hash index</b> runs the key through a hash function to pick a bucket page directly: equality lookups cost about <b>one</b> read, whatever the table size.</p>
               <p>But hashing scatters neighbouring keys, so <b>ranges and sorting are impossible</b>. Try both queries on each index.</p>`,
        note: ['In real engines', 'PostgreSQL offers <code>USING hash</code> (crash-safe since v10) but defaults to B-tree. InnoDB builds an in-memory <b>adaptive hash index</b> on top of its B-trees for hot lookups.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const Tr = build(st.keys, st.max), buckets = Array.from({ length: NB }, () => []);
            st.keys.forEach(k => buckets[hsh(k)].push(k));
            const eq = st.hmode === 'eq', b = hsh(st.hk);
            let s = T(30, 34, eq ? `WHERE id = ${st.hk}` : `WHERE id BETWEEN ${st.lo} AND ${st.hi}`, 'db-h', 'start');
            // hash function box
            s += R(30, 60, 160, 54, 'dark', 10) + T(110, 82, 'hash(id) mod 8', 'db-w') + T(110, 102, eq ? `hash(${st.hk}) → ${b}` : 'every bucket!', 'db-w', 'middle', 'style="fill:var(--on)"');
            buckets.forEach((ks, i) => {
              const x = 220 + (i % 4) * 118, y = 50 + Math.floor(i / 4) * 106, lit = eq ? i === b : true, hit = ks.filter(k => eq ? k === st.hk : k >= st.lo && k <= st.hi);
              s += R(x, y, 108, 94, lit ? 'on' : 'alt', 8) + T(x + 54, y + 16, `bucket ${i}`, 'db-s');
              ks.forEach((k, j) => { const cx = x + 8 + (j % 3) * 32, cy = y + 26 + Math.floor(j / 3) * 22; s += R(cx, cy, 28, 18, hit.includes(k) ? 'okf' : '', 4) + T(cx + 14, cy + 13, k, hit.includes(k) ? 'ix-kw' : 'ix-k'); });
              if (eq && i === b) s += L(190, 87, x - 4, y + 47, 'on', 'marker-end="url(#db-aro)"');
            });
            const hr = eq ? 1 : NB, r = rangeScan(Tr, eq ? st.hk : st.lo, eq ? st.hk : st.hi), br = eq ? r.path.length : r.path.length - 1 + r.leaves.length;
            s += R(30, 290, 640, 120, '', 12) + T(50, 316, 'page reads for this query', 'db-b', 'start');
            const bar = (y, lbl, v, cls) => T(50, y + 14, lbl, 'db-t', 'start') + R(180, y, 40 * v, 20, cls, 4) + T(186 + 40 * v, y + 15, v, 'db-m', 'start');
            s += bar(332, 'hash index', hr, eq ? 'full' : 'hot') + bar(364, 'B+-tree', br, eq ? 'hot' : 'full');
            s += T(50, 400, eq ? 'Equality: hash wins (and stays ~1 read at any size)' : 'Range: hash must read every bucket (≈ the whole index)', 'db-s', 'start');
            api.svg(SVG(700, 520, s));
          };
          const o = api.overlay(`<button class="sbtn ${st.hmode === 'eq' ? 'db-sel' : ''}" data-m="eq">id = ?</button><input class="ix-num" id="ix-hk" type="number" value="${st.hk}"><button class="sbtn ${st.hmode === 'rg' ? 'db-sel' : ''}" data-m="rg">BETWEEN ${st.lo} AND ${st.hi}</button><button class="sbtn" data-a="rnd">Random key</button>`, 'bottom');
          const inp = o.querySelector('#ix-hk');
          o.addEventListener('click', e => { const bt = e.target.closest('button'); if (!bt) return; if (bt.dataset.m) { st.hmode = bt.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('db-sel', x === bt)); } if (bt.dataset.a) { st.hk = st.keys[Math.random() * st.keys.length | 0]; inp.value = st.hk; st.hmode = 'eq'; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('db-sel', x.dataset.m === 'eq')); } draw(); api.refresh(); });
          inp.oninput = () => { st.hk = +inp.value || 0; st.hmode = 'eq'; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('db-sel', x.dataset.m === 'eq')); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Choosing an index type', lines: [DBK.sql('CREATE INDEX ON users USING hash (id);'), DBK.sql('CREATE INDEX ON users USING btree (id);  -- default'), '', C('-- hash: only the = operator'), DBK.sql(`SELECT * FROM users WHERE id = ${st.hk};`), C('-- btree: =, <, >, BETWEEN, ORDER BY, LIKE \'abc%\' (with text_pattern_ops)'), DBK.sql(`SELECT * FROM users WHERE id BETWEEN ${st.lo} AND ${st.hi};`)], hl: [st.hmode === 'eq' ? 4 : 6] }),
        panel: st => ({ title: 'Hash vs B+-tree', rows: [{ k: 'Equality', v: 'hash ≈ 1, tree ≈ log n', hl: st.hmode === 'eq' }, { k: 'Range / ORDER BY', v: 'tree only', hl: st.hmode === 'rg' }, { k: 'Bucket for ' + st.hk, v: hsh(st.hk) }], foot: 'Hash function: Fibonacci hashing, <code>(k × 0x9E3779B1) &gt;&gt; 29</code>, keeping the top 3 bits for 8 buckets.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'LSM-trees: write first, sort later', tag: 'Deep dive',
        body: `<p>B-trees update pages <b>in place</b>, so heavy write loads mean random I/O. <b>LSM-trees</b> (RocksDB, Cassandra, LevelDB) buffer writes in a sorted in-memory <b>memtable</b>, flush it as an immutable sorted <b>SSTable</b>, and later <b>compact</b> SSTables by merge-sorting them.</p>
               <p>Write keys, overwrite and delete some, read one back.</p>`,
        note: ['The trade-off', 'Writes become fast sequential appends, but a read may check several SSTables (Bloom filters skip most), and compaction rewrites data repeatedly: <b>write amplification</b>.'],
        scene(api) {
          const st = api.st, M = st.lsm;
          const flush = () => {
            if (!M.mem.length) return;
            M.l0.unshift({ id: ++M.sid, e: M.mem.slice() }); M.dw += M.mem.length; M.fresh = M.sid; M.mem = []; M.msg = `Flush: memtable → SSTable #${M.sid} (L0)`;
            if (M.l0.length >= L0MAX) compact();
          };
          const compact = () => {
            const runs = [...M.l0, { e: M.l1 }], seen = new Map();          // newest first
            runs.forEach(r => r.e.forEach(([k, v]) => { if (!seen.has(k)) seen.set(k, v); }));
            M.l1 = [...seen.entries()].filter(([, v]) => v !== '⊗').sort((a, b) => a[0] - b[0]);
            M.dw += M.l1.length; M.l0 = []; M.fresh = 'L1'; M.msg = `Compaction: merge-sorted into L1, dropped old versions + tombstones`;
          };
          const put = (k, v) => { M.uw++; const i = M.mem.findIndex(e => e[0] === k); if (i >= 0) M.mem[i] = [k, v]; else { M.mem.push([k, v]); M.mem.sort((a, b) => a[0] - b[0]); } M.last = k; M.read = null; M.msg = v === '⊗' ? `DELETE ${k}: writes a tombstone ⊗` : `PUT ${k} = ${v} into the memtable`; if (M.mem.length >= MEMCAP) flush(); };
          const allKeys = () => [...new Set([...M.mem, ...M.l0.flatMap(t => t.e), ...M.l1].filter(e => e[1] !== '⊗').map(e => e[0]))];
          const get = k => {
            const probes = []; let found = null;
            const tryRun = (id, e) => { if (found) return; probes.push(id); const h = e.find(x => x[0] === k); if (h) found = { id, v: h[1] }; };
            tryRun('mem', M.mem); M.l0.forEach(t => tryRun(t.id, t.e)); tryRun('L1', M.l1);
            M.read = { k, probes, found }; M.msg = found ? (found.v === '⊗' ? `GET ${k}: tombstone in ${found.id === 'mem' ? 'memtable' : 'SSTable'} → not found` : `GET ${k} = ${found.v}  after ${probes.length} probe${probes.length > 1 ? 's' : ''}`) : `GET ${k}: checked ${probes.length} places, not found`;
          };
          const entry = (x, y, w, [k, v], cls) => R(x, y, w, 20, v === '⊗' ? 'bad' : cls, 4) + T(x + 6, y + 14, k, 'ix-k', 'start') + T(x + w - 6, y + 14, v, 'db-s', 'end');
          const draw = () => {
            const rd = M.read; let s = '';
            const probed = id => rd && rd.probes.includes(id), hitIn = id => rd && rd.found && rd.found.id === id;
            // RAM
            s += R(20, 20, 300, 150, 'alt', 12) + T(36, 42, 'RAM', 'db-s', 'start');
            s += R(40, 52, 160, 100, probed('mem') ? 'on' : '', 8) + T(120, 70, `memtable (${M.mem.length}/${MEMCAP})`, 'db-b');
            M.mem.forEach((e, i) => s += entry(52, 80 + i * 21, 136, e, hitIn('mem') && rd.k === e[0] ? 'okf' : e[0] === M.last ? 'acc' : ''));
            s += T(212, 74, 'sorted', 'db-s', 'start') + T(212, 90, '(skip list)', 'db-s', 'start');
            s += R(340, 20, 340, 150, 'dark', 12) + T(356, 42, 'WAL (append-only, on disk)', 'db-w', 'start') + T(356, 66, 'every write is logged here first,', 'db-w', 'start', 'style="font-size:11px;opacity:.8"') + T(356, 84, 'so a crash never loses the memtable', 'db-w', 'start', 'style="font-size:11px;opacity:.8"') + T(356, 110, `${M.uw} records`, 'db-w', 'start') + T(356, 140, '→ lesson 5: Crash Recovery & the WAL', 'db-w', 'start', 'style="font-size:11px;fill:var(--on)"');
            // L0
            s += T(20, 196, 'DISK · L0 (newest first, may overlap)', 'db-s', 'start');
            for (let i = 0; i < L0MAX; i++) {
              const t = M.l0[i], x = 20 + i * 130;
              if (!t) { s += R(x, 206, 120, 104, 'ghost', 8); continue; }
              s += `<g class="${M.fresh === t.id ? 'db-pop' : ''}">` + R(x, 206, 120, 104, probed(t.id) ? 'on' : '', 8) + T(x + 60, 221, `SST #${t.id}`, 'db-s');
              t.e.forEach((e, j) => s += entry(x + 8, 228 + j * 21, 104, e, hitIn(t.id) && rd.k === e[0] ? 'okf' : 'acc'));
              s += '</g>';
            }
            s += T(420, 226, `${M.l0.length} / ${L0MAX} tables:`, 'db-t', 'start') + T(420, 244, 'compaction triggers at 3', 'db-s', 'start');
            // L1
            s += T(20, 336, `DISK · L1 (one sorted run, no overlaps · ${M.l1.length} keys)`, 'db-s', 'start');
            const per = 8, chunks = Math.max(1, Math.ceil(M.l1.length / per));
            s += `<g class="${M.fresh === 'L1' ? 'db-pop' : ''}">`;
            for (let c = 0; c < Math.min(chunks, 4); c++) {
              const x = 20 + c * 166, part = M.l1.slice(c * per, c * per + per);
              s += R(x, 346, 158, 26 + Math.ceil(part.length / 2) * 21, probed('L1') ? 'on' : 'alt', 8) + T(x + 79, 362, part.length ? `SST ${part[0][0]}…${part[part.length - 1][0]}` : 'empty', 'db-s');
              part.forEach((e, j) => s += entry(x + 6 + (j % 2) * 74, 368 + Math.floor(j / 2) * 21, 70, e, hitIn('L1') && rd.k === e[0] ? 'okf' : ''));
            }
            s += '</g>';
            s += T(350, 486, M.msg || 'press a button below', 'db-b', 'middle', rd ? `style="fill:${rd.found && rd.found.v !== '⊗' ? 'var(--accent)' : 'var(--bad)'}"` : '');
            api.svg(SVG(700, 590, s));
          };
          const rk = () => 1 + Math.random() * 40 | 0;
          const o = api.overlay(`<button class="sbtn pri db-chip" data-a="w">PUT</button><button class="sbtn db-chip" data-a="w5">PUT ×5</button><button class="sbtn db-chip" data-a="ow">Overwrite</button><button class="sbtn db-chip" data-a="del">DELETE</button><button class="sbtn db-chip" data-a="get">GET</button><button class="sbtn db-chip" data-a="cmp">Compact</button><button class="sbtn db-chip" data-a="rst">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; M.fresh = null;
            const ks = allKeys(), pick = () => ks.length ? ks[Math.random() * ks.length | 0] : rk();
            if (a === 'w') put(rk(), 'v' + (++M.ver));
            if (a === 'w5') for (let i = 0; i < 5; i++) put(rk(), 'v' + (++M.ver));
            if (a === 'ow') put(pick(), 'v' + (++M.ver));
            if (a === 'del') put(pick(), '⊗');
            if (a === 'get') get(Math.random() < 0.8 ? pick() : rk());
            if (a === 'cmp') { flush(); if (M.l0.length) compact(); }
            if (a === 'rst') { st.lsm = LSM0(); Object.assign(M, st.lsm); st.lsm = M; }
            if (M.msg.startsWith('Flush') || M.msg.startsWith('Compaction')) api.toast(M.msg.split(':')[0] + '!');
            draw(); api.refresh();
          });
          if (!M.uw) { [12, 30, 7, 21, 3, 18, 25, 9, 14].forEach(k => put(k, 'v' + (++M.ver))); M.fresh = null; M.msg = ''; }
          draw();
        },
        code: st => { const M = st.lsm; return { title: 'LSM write & read path', lines: [K('def') + ' put(k, v):', '    wal.append(k, v)            ' + C('# durable first'), '    memtable.insert(k, v)       ' + C('# sorted, RAM'), '    ' + K('if') + ' memtable.full(): flush()  ' + C('# → new L0 SSTable'), '', K('def') + ' get(k):', '    ' + K('for') + ' run ' + K('in') + ' [memtable, *L0_newest_first, L1]:', '        ' + K('if') + ' run.bloom.maybe(k) ' + K('and') + ' k ' + K('in') + ' run:', '            ' + K('return') + ' run[k]      ' + C('# ⊗ means deleted'), '', K('def') + ' compact():  ' + C('# k-way merge, newest wins'), '    L1 = merge(L0 + [L1]); drop ⊗'], hl: M.read ? [7] : M.msg.startsWith('Compaction') ? [11] : M.msg.startsWith('Flush') ? [3] : [2] }; },
        panel: st => { const M = st.lsm; return { title: 'LSM stats', rows: [{ k: 'User writes', v: M.uw }, { k: 'Entries written to disk', v: M.dw }, { k: 'Write amplification', v: M.uw ? (M.dw / M.uw).toFixed(2) + '×' : '–', hl: true }, { k: 'Last read probes', v: M.read ? M.read.probes.length : '–' }], foot: 'Disk writes here count flushes + compaction rewrites (WAL not included). Real RocksDB setups often see 10×+ write amplification across many levels.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Pages are the unit of I/O; a Seq Scan reads them all; a B+-tree finds a key in height-many reads and walks leaves for ranges. Keep growing the tree.</p>
               <p>Next: <b>The Buffer Pool</b>, how the database keeps hot pages in RAM so most of these page reads never touch the disk.</p>`,
        scene: treeScene,
        code: st => ({ title: 'Index cheat sheet', lines: [DBK.sql('CREATE INDEX ON orders (customer_id);'), DBK.sql('CREATE INDEX ON orders (customer_id, created_at);'), C('-- composite: sorted by customer, then date'), DBK.sql('CREATE UNIQUE INDEX ON users (email);'), '', C('-- every index speeds reads but slows writes:'), C('-- each INSERT must update every index too')], hl: [] }),
        panel: st => { const Tr = build(st.keys, st.max); return { title: 'Your tree', rows: [{ k: 'Keys', v: st.keys.length }, { k: 'Height', v: height(Tr), hl: true }, { k: 'Max keys per node', v: st.max }] }; },
        quiz: [
          { q: 'Why do databases measure work in pages rather than rows?', o: ['Rows are always 8 KB', 'The disk reads whole pages, so one row costs a full page read', 'SQL forbids reading single rows'], a: 1, why: 'I/O happens in blocks; fetching 100 bytes costs about the same as fetching the whole 8 KB page.' },
          { q: 'A B+-tree with fan-out 300 holds 1 billion keys. Roughly how many levels?', o: ['About 4', 'About 30', 'About 1,000'], a: 0, why: '300⁴ ≈ 8 × 10⁹, so 4 levels suffice: log₃₀₀(10⁹) ≈ 3.6.' },
          { q: 'Which query can a hash index NOT help with?', o: ['WHERE id = 42', 'WHERE id BETWEEN 10 AND 20', 'Neither: hash indexes support everything'], a: 1, why: 'Hashing scatters neighbouring keys into unrelated buckets, so ranges and ORDER BY need a B-tree.' },
        ],
      },
    ],
  });

  // shared B+-tree builder scene (step 3 and the recap)
  function treeScene(api) {
    const st = api.st;
    const draw = () => {
      const Tr = build(st.keys, st.max), e = st.ev;
      const d = drawTree(Tr, st.max, { top: 70, newIds: e && !e.dup ? new Set(e.split) : null, upKeys: e && !e.dup ? new Set(e.up) : null, hitKeys: e && !e.dup ? new Set([e.k]) : null });
      let s = T(20, 32, e ? (e.dup ? `${e.k} already exists (primary keys are unique)` : e.rootSplit ? `insert ${e.k}: split cascaded to the root → tree is now ${height(Tr)} levels` : e.split.length ? `insert ${e.k}: node overflowed (> ${st.max} keys) → split, ${e.up.join(', ')} pushed up` : `insert ${e.k}: fits in its leaf`) : `${st.keys.length} keys, max ${st.max} keys per node`, 'db-b', 'start', e && e.rootSplit ? 'style="fill:var(--accent)"' : '');
      api.svg(SVG(d.W, Math.max(500, d.bottom + 110), d.s + s));
    };
    const ins = k => { if (st.keys.length >= 30) { api.toast('Tree is full for this demo: Reset'); return; } const Tr = build(st.keys, st.max); const ev = bpInsert(Tr, k, st.max); if (!ev.dup) st.keys.push(k); st.ev = ev; if (ev.rootSplit) api.toast('Root split: the tree grew taller'); };
    const o = api.overlay(`<input class="ix-num" id="ix-k" type="number" min="1" max="99" placeholder="key"><button class="sbtn pri" data-a="ins">Insert</button><button class="sbtn" data-a="rnd">Random</button><button class="sbtn" data-a="seq">+5 ascending</button>
      <label class="slider">max keys/node <input type="range" min="2" max="6" value="${st.max}" id="ix-m"><b id="ix-mv">${st.max}</b></label><button class="sbtn" data-a="rst">Reset</button>`, 'bottom');
    const inp = o.querySelector('#ix-k');
    const free = () => { for (let t = 0; t < 200; t++) { const k = 1 + Math.random() * 99 | 0; if (!st.keys.includes(k)) return k; } return 1; };
    o.addEventListener('click', e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'ins') { const k = Math.max(1, Math.min(99, +inp.value | 0)); if (!inp.value) return api.toast('Type a key first'); ins(k); inp.value = ''; }
      if (a === 'rnd') ins(free());
      if (a === 'seq') { let m = Math.max(0, ...st.keys); if (m >= 99) api.toast('Keys go up to 99 here: try Reset'); for (let i = 0; i < 5 && m < 99; i++) ins(++m); }
      if (a === 'rst') { st.keys = []; st.ev = null; }
      draw(); api.refresh();
    });
    inp.onkeydown = e => { if (e.key === 'Enter') o.querySelector('[data-a=ins]').click(); };
    o.querySelector('#ix-m').oninput = e => { st.max = +e.target.value; o.querySelector('#ix-mv').textContent = st.max; st.ev = null; draw(); api.refresh(); };
    draw();
  }
})();
