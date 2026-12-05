// Databases course · Transactions & Isolation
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
  if (!document.getElementById('tx-css')) {
    const css = document.createElement('style'); css.id = 'tx-css';
    css.textContent = `svg .tx-coin{fill:var(--on);stroke:var(--stroke);stroke-width:1.2} .tx-br{flex-basis:100%;height:0}
      svg .tx-letter{font:900 34px var(--sans)} svg g[data-id]:hover .tx-nb{stroke:var(--accent);stroke-width:2.5}`;
    document.head.appendChild(css);
  }
  const wrap = (s, n) => { const out = []; let ln = ''; String(s).split(' ').forEach(w => { if ((ln + w).length > n && ln) { out.push(ln.trim()); ln = ''; } ln += w + ' '; }); if (ln.trim()) out.push(ln.trim()); return out; };

  // ═════════ A small MVCC transaction engine with PostgreSQL-like semantics ═════════
  // levels: RU (SQL standard only; PostgreSQL treats it as RC), RC, RR (snapshot isolation), SER (SSI)
  const LV = { RU: 'Read Uncommitted*', RC: 'Read Committed', RR: 'Repeatable Read', SER: 'Serializable' };
  const LVSQL = { RU: 'READ UNCOMMITTED', RC: 'READ COMMITTED', RR: 'REPEATABLE READ', SER: 'SERIALIZABLE' };
  const fmtv = v => v === true ? 'on' : v === false ? 'off' : v;
  const SCEN = {
    dirty: {
      name: 'Dirty read', table: 'acct', init: { alice: 1000 },
      T1: [{ k: 'u', key: 'alice', f: c => c - 100, sql: () => "UPDATE acct SET bal=bal-100 WHERE id='alice'" }, { k: 'a', sql: () => 'ROLLBACK' }],
      T2: [{ k: 'r', key: 'alice', into: 'b', sql: () => "SELECT bal FROM acct WHERE id='alice'" }, { k: 'c', sql: () => 'COMMIT' }],
      order: ['T1', 'T2', 'T1', 'T2'],
      check: E => E.dirtySeen ? [true, 'T2 saw 900, a balance that never officially existed: T1 rolled it back.'] : [false, 'T2 only ever saw committed data.'],
    },
    nonrep: {
      name: 'Non-repeatable read', table: 'acct', init: { alice: 1000 },
      T1: [{ k: 'r', key: 'alice', into: 'b1', sql: () => "SELECT bal FROM acct WHERE id='alice'" }, { k: 'r', key: 'alice', into: 'b2', sql: () => "SELECT bal FROM acct WHERE id='alice'" }, { k: 'c', sql: () => 'COMMIT' }],
      T2: [{ k: 'u', key: 'alice', f: c => c - 100, sql: () => "UPDATE acct SET bal=bal-100 WHERE id='alice'" }, { k: 'c', sql: () => 'COMMIT' }],
      order: ['T1', 'T2', 'T2', 'T1', 'T1'],
      check: E => { const l = E.tx.T1.loc; return l.b1 !== undefined && l.b2 !== undefined && l.b1 !== l.b2 ? [true, `T1 read the same row twice and got ${l.b1}, then ${l.b2}.`] : [false, 'T1\'s two reads agree.']; },
    },
    lost: {
      name: 'Lost update', table: 'acct', init: { alice: 1000 },
      T1: [{ k: 'r', key: 'alice', into: 'b', sql: () => "SELECT bal FROM acct WHERE id='alice'" }, { k: 'u', key: 'alice', f: (c, l) => l.b + 100, sql: l => `UPDATE acct SET bal=${l.b !== undefined ? l.b + 100 : 'b+100'} WHERE id='alice'` }, { k: 'c', sql: () => 'COMMIT' }],
      T2: [{ k: 'r', key: 'alice', into: 'b', sql: () => "SELECT bal FROM acct WHERE id='alice'" }, { k: 'u', key: 'alice', f: (c, l) => l.b + 50, sql: l => `UPDATE acct SET bal=${l.b !== undefined ? l.b + 50 : 'b+50'} WHERE id='alice'` }, { k: 'c', sql: () => 'COMMIT' }],
      order: ['T1', 'T2', 'T1', 'T2', 'T1', 'T2'],
      check: E => { const v = latest(E, 'alice'); return E.tx.T1.status === 'committed' && E.tx.T2.status === 'committed' && v !== 1150 ? [true, `Two deposits (+100, +50) both committed, yet the balance is ${v}, not 1150.`] : [false, 'No deposit was silently overwritten.']; },
    },
    skew: {
      name: 'Write skew', table: 'doctors', init: { alice: true, bob: true },
      T1: [{ k: 'r', keys: ['alice', 'bob'], into: 'n', sql: () => 'SELECT count(*) FROM doctors WHERE on_call' }, { k: 'u', key: 'alice', f: (c, l) => l.n >= 2 ? false : c, sql: l => l.n !== undefined && l.n < 2 ? '-- only 1 on call: alice stays' : "UPDATE doctors SET on_call=false WHERE id='alice'" }, { k: 'c', sql: () => 'COMMIT' }],
      T2: [{ k: 'r', keys: ['alice', 'bob'], into: 'n', sql: () => 'SELECT count(*) FROM doctors WHERE on_call' }, { k: 'u', key: 'bob', f: (c, l) => l.n >= 2 ? false : c, sql: l => l.n !== undefined && l.n < 2 ? '-- only 1 on call: bob stays' : "UPDATE doctors SET on_call=false WHERE id='bob'" }, { k: 'c', sql: () => 'COMMIT' }],
      order: ['T1', 'T2', 'T1', 'T2', 'T1', 'T2'],
      check: E => { const n = ['alice', 'bob'].filter(k => latest(E, k)).length; return n === 0 ? [true, 'Each saw 2 doctors on call and left. Now nobody is on call: rule broken.'] : [false, `${n} doctor${n > 1 ? 's' : ''} still on call: the rule held.`]; },
    },
  };
  function latest(E, k) { const vs = E.rows[k]; return vs[vs.length - 1].v; }
  function newEngine(sc, level) {
    const s = SCEN[sc], E = { sc, level, rows: {}, clock: 0, log: [], edges: new Set(), dirtySeen: false, tx: {} };
    Object.entries(s.init).forEach(([k, v]) => { E.rows[k] = [{ v, cts: 0, by: 'init' }]; });
    ['T1', 'T2'].forEach(t => { E.tx[t] = { id: t, pc: 0, status: 'active', snap: null, writes: {}, reads: new Set(), loc: {}, cts: null, wait: null, err: null }; });
    return E;
  }
  const other = t => t === 'T1' ? 'T2' : 'T1';
  function concurrent(E, a, b) { const A = E.tx[a], B = E.tx[b]; if (A.snap === null || B.snap === null) return A.snap === null && B.snap === null ? false : true; return !(B.status === 'committed' && B.cts <= A.snap) && !(A.status === 'committed' && A.cts <= B.snap); }
  function readKey(E, t, k) {
    const X = E.tx[t], O = E.tx[other(t)];
    if (k in X.writes) return X.writes[k];
    if (E.level === 'RU' && O.status === 'active' && k in O.writes) { E.dirtySeen = true; return O.writes[k]; }
    const vs = E.rows[k];
    if (E.level === 'RU' || E.level === 'RC') return vs[vs.length - 1].v;
    return vs.filter(v => v.cts <= X.snap).pop().v;
  }
  function ssiRead(E, t, k) {
    const X = E.tx[t], o = other(t), O = E.tx[o]; X.reads.add(k);
    if (E.level !== 'SER') return;
    const wroteIt = (O.status === 'active' && k in O.writes) || (O.status === 'committed' && O.wrote && O.wrote.has(k) && O.cts > X.snap);
    if (wroteIt && concurrent(E, t, o)) E.edges.add(t + '>' + o);
  }
  // returns {ok, res, wait, err}
  function exec(E, t) {
    const X = E.tx[t], O = E.tx[other(t)], op = SCEN[E.sc][t][X.pc];
    if (!op || X.status !== 'active') return { ok: false };
    const lsql = op.sql(X.loc);
    if (X.snap === null && (op.k === 'r' || op.k === 'u')) X.snap = E.clock;   // snapshot at the first statement
    if (E.level === 'RC' || E.level === 'RU') X.snap = E.clock;                 // RC: a new snapshot per statement
    let res = '';
    if (op.k === 'r') {
      if (op.keys) { const n = op.keys.filter(k => { ssiRead(E, t, k); return readKey(E, t, k); }).length; X.loc[op.into] = n; res = '→ ' + n; }
      else { const v = readKey(E, t, op.key); ssiRead(E, t, op.key); X.loc[op.into] = v; res = '→ ' + fmtv(v) + (E.dirtySeen && E.level === 'RU' && O.status === 'active' && op.key in O.writes ? ' (dirty!)' : ''); }
    } else if (op.k === 'u') {
      if (O.status === 'active' && op.key in O.writes) { X.wait = other(t); E.log.push({ t, sql: lsql, res: `⏳ waits for ${other(t)}'s row lock`, wait: true }); return { ok: true, wait: true }; }
      const vs = E.rows[op.key], top = vs[vs.length - 1];
      if ((E.level === 'RR' || E.level === 'SER') && top.cts > X.snap && !(op.key in X.writes)) return fail(E, t, lsql, 'could not serialize access due to concurrent update');
      const cur = op.key in X.writes ? X.writes[op.key] : top.v;
      // SSI: the other txn read this key → rw-dependency other → me
      if (E.level === 'SER' && O.reads.has(op.key) && concurrent(E, t, other(t))) E.edges.add(other(t) + '>' + t);
      X.writes[op.key] = op.f(cur, X.loc); X.wrote = X.wrote || new Set(); X.wrote.add(op.key);
      res = `${op.key}: ${fmtv(cur)} → ${fmtv(X.writes[op.key])}`;
    } else if (op.k === 'c') {
      if (E.level === 'SER' && E.edges.has('T1>T2') && E.edges.has('T2>T1') && O.status !== 'aborted') return fail(E, t, lsql, 'could not serialize access due to read/write dependencies among transactions');
      X.cts = ++E.clock; Object.entries(X.writes).forEach(([k, v]) => E.rows[k].push({ v, cts: X.cts, by: t })); X.status = 'committed'; res = 'committed';
    } else if (op.k === 'a') { X.writes = {}; X.status = 'aborted'; res = 'rolled back'; }
    X.pc++;
    E.log.push({ t, sql: lsql, res });
    if (X.status !== 'active') release(E, other(t));
    return { ok: true };
  }
  function fail(E, t, sql, msg) { const X = E.tx[t]; X.status = 'aborted'; X.writes = {}; X.err = msg; E.log.push({ t, sql, res: 'ERROR: ' + msg, err: true }); release(E, other(t)); return { ok: true, err: msg }; }
  function release(E, w) { const W = E.tx[w]; if (W.wait && W.status === 'active') { W.wait = null; exec(E, w); } }
  function runOrder(sc, level, order) { const E = newEngine(sc, level); (order || SCEN[sc].order).forEach(t => { const X = E.tx[t]; if (X.status === 'active' && !X.wait) exec(E, t); }); return E; }
  function verdict(E) {
    const [bad, msg] = SCEN[E.sc].check(E), errs = ['T1', 'T2'].filter(t => E.tx[t].err);
    const done = ['T1', 'T2'].every(t => E.tx[t].status !== 'active');
    if (bad) return { cls: 'bad', head: '✗ ANOMALY: ' + SCEN[E.sc].name, msg };
    if (errs.length) return { cls: 'ok', head: `✓ prevented: ${errs[0]} aborted (SQLSTATE 40001), the app retries`, msg: E.tx[errs[0]].err };
    return done ? { cls: 'ok', head: '✓ no anomaly', msg } : null;
  }

  // ───────── the shared interleaving scene (steps 2, 3, 6) ─────────
  function interleaveScene(api, opt) {
    const st = api.st; let tm = [];
    const eng = () => { if (!st.E || st.E.sc !== st.sc || st.E.level !== st.level) st.E = newEngine(st.sc, st.level); return st.E; };
    const scs = opt.scens || Object.keys(SCEN);
    const draw = () => {
      const E = eng(), sc = SCEN[E.sc];
      let s = '', y0 = 4;
      // chips drawn inside the scene: scenario row, then level row
      const chips = (items, cur, pre) => { let x = 14; const w = (680 - (items.length - 1) * 8) / items.length; items.forEach(([k, lab]) => { const on = k === cur; s += `<g data-id="${pre}${k}">` + R(x, y0, w, 26, on ? 'full' : '', 13) + T(x + w / 2, y0 + 17, lab, on ? 'db-wb' : 'db-t', 'middle', 'style="font-size:12px"') + '</g>'; x += w + 8; }); y0 += 32; };
      if (scs.length > 1) chips(scs.map(k => [k, SCEN[k].name]), E.sc, 's:');
      if (opt.levels) chips(opt.levels.map(l => [l, LV[l]]), E.level, 'l:');
      const top = y0 + 2, LX = { T1: 14, T2: 368 }, W = 326, RH = 34;
      ['T1', 'T2'].forEach(t => { const X = E.tx[t]; s += R(LX[t], top, W, 26, X.status === 'aborted' ? 'badf' : X.status === 'committed' ? 'okf' : 'dark', 8) + T(LX[t] + 12, top + 18, `${t}  ·  BEGIN ISOLATION LEVEL ${LVSQL[E.level]}`, 'db-w', 'start', 'style="font-size:11px"'); });
      s += L(354, top + 34, 354, top + 28 + 7 * RH, 'thin', 'marker-end="url(#db-ar)"');
      const rows = E.log.slice(-7), off = Math.max(0, E.log.length - 7);
      rows.forEach((g, i) => {
        const x = LX[g.t], y = top + 32 + i * RH, last = i === rows.length - 1;
        const rs = g.res.length > 48 ? g.res.slice(0, 47) + '…' : g.res;
        s += `<g ${last ? 'class="db-pop"' : ''}>` + R(x, y, W, RH - 4, g.err ? 'bad' : g.wait ? 'on' : 'acc', 6) + T(x + 8, y + 13, `${off + i + 1}`, 'db-s', 'start') + T(x + 24, y + 13, D.esc(g.sql), 'db-m', 'start', 'style="font-size:10px"')
          + T(x + 24, y + 26, D.esc(rs), 'db-s', 'start', `style="font-size:10px;fill:${g.err ? 'var(--bad)' : 'var(--accent-ink)'}"`) + '</g>';
      });
      const ny = top + 32 + 7 * RH + 2;
      ['T1', 'T2'].forEach(t => {
        const X = E.tx[t], op = sc[t][X.pc], x = LX[t];
        if (X.status !== 'active') s += R(x, ny, W, 30, 'ghost', 8) + T(x + W / 2, ny + 20, X.status === 'committed' ? 'committed ✓' : 'aborted', 'db-s');
        else if (X.wait) s += R(x, ny, W, 30, 'on', 8) + T(x + W / 2, ny + 20, `⏳ blocked: waiting for ${X.wait} to finish`, 'db-m', 'middle', 'class="db-m db-blink"');
        else s += `<g data-id="${t}">` + R(x, ny, W, 30, 'tx-nb', 8, 'style="stroke-width:2;stroke:var(--accent)"') + T(x + 8, ny + 20, '▶ ' + D.esc(op.sql(X.loc)), 'db-m', 'start', 'style="font-size:10px"') + '</g>';
      });
      // database state + verdict (narrower when a graph sits on the right)
      const dy = ny + 40, BW = opt.graph ? 400 : 680;
      s += R(14, dy, BW, 44, 'alt', 8) + T(26, dy + 18, `table ${sc.table}`, 'db-s', 'start') + T(26, dy + 35, 'committed', 'db-s', 'start');
      Object.keys(E.rows).forEach((k, i) => {
        const x = 126 + i * (opt.graph ? 140 : 290), vs = E.rows[k];
        s += T(x, dy + 28, `${k}: ${fmtv(vs[vs.length - 1].v)}`, 'db-b', 'start');
        let ux = x + (opt.graph ? 66 : 110); ['T1', 'T2'].forEach(t => { const X = E.tx[t]; if (X.status === 'active' && k in X.writes) { s += R(ux, dy + 12, 70, 22, 'on', 11) + T(ux + 35, dy + 27, `${t}: ${fmtv(X.writes[k])}`, 'db-m', 'middle', 'style="font-size:10.5px"'); ux += 76; } });
      });
      const v = verdict(E), vy = dy + 52;
      if (v) { const ml = wrap(v.msg, opt.graph ? 64 : 110); s += `<g class="db-pop">` + R(14, vy, BW, 58, v.cls, 10) + T(28, vy + 19, D.esc(opt.graph && v.head.length > 52 ? v.head.replace(', the app retries', '') : v.head), 'db-b', 'start', 'style="font-size:12.5px"') + ml.slice(0, 2).map((l, i) => T(28, vy + 35 + i * 13, D.esc(l), 'db-t', 'start', 'style="font-size:11px"')).join('') + '</g>'; }
      else s += T(14 + BW / 2, vy + 30, 'click the ▶ next statement of either transaction', 'db-s');
      if (opt.graph) s += opt.graph(E, dy);
      api.svg(SVG(708, vy + 64, s));
    };
    const step = t => { const E = eng(); const X = E.tx[t]; if (X.status !== 'active' || X.wait) return; const r = exec(E, t); draw(); api.refresh(); const v = verdict(E); if (r.err) api.toast('ERROR: ' + (r.err.length > 46 ? r.err.slice(0, 45) + '…' : r.err)); else if (v && v.cls === 'bad') api.toast('Anomaly!'); };
    const auto = order => { tm.forEach(clearTimeout); tm = []; st.E = newEngine(st.sc, st.level); draw(); api.refresh(); (order || SCEN[st.sc].order).forEach((t, i) => tm.push(setTimeout(() => step(t), 650 * (i + 1)))); };
    api.stage.addEventListener('click', e => {
      const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id;
      if (id === 'T1' || id === 'T2') { tm.forEach(clearTimeout); step(id); return; }
      tm.forEach(clearTimeout);
      if (id.startsWith('s:')) st.sc = id.slice(2); if (id.startsWith('l:')) st.level = id.slice(2);
      st.E = null; draw(); api.refresh();
    });
    const o = api.overlay(`<button class="sbtn pri" data-a="auto">⏵ ${opt.autoLabel || 'Play the classic order'}</button>` + (opt.extra || '') + `<button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
    o.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'auto') return auto();
      if (b.dataset.a === 'serial') return auto(['T1', 'T1', 'T1', 'T2', 'T2', 'T2']);
      if (b.dataset.a === 'reset') { tm.forEach(clearTimeout); st.E = null; }
      draw(); api.refresh();
    });
    api.onLeave(() => tm.forEach(clearTimeout));
    draw();
  }
  const ilCode = st => { const E = st.E || newEngine(st.sc, st.level), sc = SCEN[E.sc]; const lines = [C(`-- ${sc.name}: both sessions run BEGIN ISOLATION LEVEL ${LVSQL[E.level]};`)]; const hl = []; E.log.forEach((g, i) => { lines.push(`${g.t === 'T1' ? K('T1') : N('T2')}  ${D.sql(g.sql)};`); lines.push('      ' + (g.err ? '<span class="k">' + D.esc(g.res) + '</span>' : C(D.esc(g.res)))); }); if (E.log.length) hl.push(lines.length - 2, lines.length - 1); if (!E.log.length) lines.push(C('-- (no statements run yet)')); return { title: 'Two psql sessions', lines, hl }; };
  const ilPanel = st => { const E = st.E || newEngine(st.sc, st.level); return { title: 'Transactions', rows: ['T1', 'T2'].map(t => ({ k: t, sub: E.tx[t].snap !== null && (E.level === 'RR' || E.level === 'SER') ? 'snapshot @' + E.tx[t].snap : '', v: E.tx[t].wait ? 'waiting' : E.tx[t].status, hl: !!E.tx[t].wait || E.tx[t].status === 'aborted' })).concat(Object.keys(E.rows).map(k => ({ k: k, sub: 'committed', v: fmtv(latest(E, k)) }))), foot: 'Writers always take a row lock, at every level: a second writer to the same row waits until the first commits or aborts.' }; };

  // ───────── step 4: two-phase locking ─────────
  const LKS = {
    opp: { name: 'Opposite order', T1: [['X', 'A'], ['X', 'B'], ['c']], T2: [['X', 'B'], ['X', 'A'], ['c']], order: ['T1', 'T2', 'T1', 'T2'] },
    same: { name: 'Same order', T1: [['X', 'A'], ['X', 'B'], ['c']], T2: [['X', 'A'], ['X', 'B'], ['c']], order: ['T1', 'T2', 'T1', 'T1', 'T2', 'T2'] },
    share: { name: 'Two readers', T1: [['S', 'A'], ['S', 'B'], ['c']], T2: [['S', 'A'], ['S', 'B'], ['c']], order: ['T1', 'T2', 'T1', 'T2', 'T1', 'T2'] },
  };
  const lkSql = (m, r) => m === 'X' ? `UPDATE acct SET bal=bal+1 WHERE id='${r}'` : `SELECT * FROM acct WHERE id='${r}' FOR SHARE`;
  function lkNew(sc) { return { sc, locks: { A: { h: {}, q: [] }, B: { h: {}, q: [] } }, tx: { T1: { pc: 0, st: 'growing', wait: null }, T2: { pc: 0, st: 'growing', wait: null } }, log: [], dead: null }; }
  const compat = (a, b) => a === 'S' && b === 'S';
  function lkTry(K, t) {
    const X = K.tx[t], op = LKS[K.sc][t][X.pc]; if (!op || X.st === 'done' || X.st === 'aborted') return;
    if (op[0] === 'c') { lkRelease(K, t); X.st = 'done'; X.pc++; K.log.push(`${t}: COMMIT, releases all locks (shrinking phase)`); return; }
    const [m, r] = op, Lk = K.locks[r], o = other(t), held = Lk.h[o];
    if (held && !compat(held, m)) { if (!X.wait) { Lk.q.push({ t, m }); X.wait = r; K.log.push(`${t}: wants ${m} lock on ${r}, held by ${o} → waits`); } lkDetect(K); return; }
    Lk.h[t] = m; X.pc++; X.wait = null; Lk.q = Lk.q.filter(q => q.t !== t); K.log.push(`${t}: granted ${m} lock on ${r}`);
  }
  function lkRelease(K, t) { Object.values(K.locks).forEach(Lk => { delete Lk.h[t]; Lk.q = Lk.q.filter(q => q.t !== t); }); const o = other(t); if (K.tx[o].wait) { K.tx[o].wait = null; lkTry(K, o); } }
  const waitsFor = K => ['T1', 'T2'].filter(t => K.tx[t].wait).map(t => [t, other(t)]);
  function lkDetect(K) { const e = waitsFor(K); if (e.length === 2) K.dead = { victim: e[e.length - 1][0], t0: Date.now() }; }

  // ───────── step 5: PostgreSQL tuple visibility ─────────
  function mvNew() { return { next: 101, clog: { 100: 'committed' }, tup: [{ id: 1, xmin: 100, xmax: 0, v: 1000 }], nid: 2, w: null, snap: null, lastVac: 0 }; }
  function mkSnap(M) { const act = M.w ? [M.w] : []; return { xmin: act.length ? Math.min(...act) : M.next, xmax: M.next, xip: act }; }
  function visible(M, t, snap, self) {
    if (self && t.xmin === self) return t.xmax !== self;
    const seen = x => M.clog[x] === 'committed' && x < snap.xmax && !snap.xip.includes(x);
    if (!seen(t.xmin)) return false;
    if (!t.xmax) return true;
    if (self && t.xmax === self) return false;
    return !seen(t.xmax);
  }

  Course.register({
    id: 'transactions',
    state: () => ({ acid: { a: 500, b: 500, phase: 0, txn: true, msg: '', lit: '', amt: 100, coin: null }, sc: 'dirty', level: 'RU', E: null,
      lk: lkNew('opp'), mv: mvNew(), mvSel: null, ssi: null, ac: 'A' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'All or nothing', tag: 'Concept',
        body: `<p>A bank transfer is two writes: take 100 from Alice, give 100 to Bob. Crash between them and money vanishes. A <b>transaction</b> wraps them so they happen <b>all or nothing</b>.</p>
               <p>Run a transfer, pull the plug midway, with and without <code>BEGIN … COMMIT</code>.</p>`,
        note: ['ACID', '<b>A</b>tomicity (all or nothing), <b>C</b>onsistency (constraints always hold), <b>I</b>solation (concurrent transactions don\'t see each other\'s mess), <b>D</b>urability (committed means it survives a crash).'],
        scene(api) {
          const st = api.st, A = st.acid; let tm = [];
          const draw = () => {
            let s = '';
            const acct = (x, name, v) => { const h = v / 1000 * 170; return R(x, 40, 170, 240, 'alt', 14) + T(x + 85, 64, name, 'db-b') + R(x + 50, 260 - h, 70, h, 'full', 6) + T(x + 85, 252 - h, v, 'db-h'); };
            s += acct(40, 'Alice', A.a) + acct(498, 'Bob', A.b);
            s += R(228, 70, 252, 150, A.phase === 9 ? 'bad' : A.phase === 8 ? 'ok' : '', 12) + T(354, 94, A.txn ? 'BEGIN;' : '(autocommit)', 'db-m');
            [`UPDATE … bal=bal-${A.amt} 'alice'`, `UPDATE … bal=bal+${A.amt} 'bob'`, A.txn ? 'COMMIT;' : ''].forEach((l, i) => { if (l) s += T(354, 120 + i * 24, l, A.phase > i + 1 && A.phase < 8 || (A.phase === 8 && i < 3) ? 'db-m' : 'db-s', 'middle', A.phase === i + 1 ? 'style="fill:var(--on)"' : ''); });
            s += T(354, 200, A.msg, 'db-b', 'middle', 'style="font-size:11px"');
            if (A.coin) s += `<circle class="tx-coin" r="12" cy="150"><animate attributeName="cx" from="${A.coin[0]}" to="${A.coin[1]}" dur=".6s" fill="freeze"/></circle>`;
            const tot = A.a + A.b;
            s += R(40, 296, 628, 40, tot === 1000 ? 'ok' : 'bad', 10) + T(354, 321, `total money in the bank: ${tot}  ${tot === 1000 ? '✓ invariant holds' : '✗ ' + (1000 - tot) + ' vanished!'}`, 'db-b');
            // ACID letters
            ['A', 'C', 'I', 'D'].forEach((c, i) => { const on = A.lit.includes(c); s += T(270 + i * 56, 262, c, 'tx-letter', 'middle', `style="fill:${on ? 'var(--on)' : 'var(--line)'}"`); });
            api.svg(SVG(708, 350, s));
          };
          const reset = () => { tm.forEach(clearTimeout); tm = []; Object.assign(A, { a: 500, b: 500, phase: 0, msg: '', lit: '', coin: null }); };
          const run = (crash, amt) => {
            reset(); A.amt = amt; draw();
            const at = (ms, f) => tm.push(setTimeout(() => { f(); draw(); api.refresh(); }, ms));
            at(400, () => { A.phase = 1; if (A.a - amt < 0) { A.phase = 9; A.msg = 'CHECK (bal >= 0) violated → ROLLBACK'; A.lit = 'AC'; api.toast('Constraint failed: <b>nothing</b> changed'); return; } A.a -= amt; A.coin = [125, 354]; A.msg = 'Alice debited'; });
            if (A.a - amt < 0 && amt > 500) return;
            if (crash) {
              at(1300, () => { A.phase = 9; A.coin = null; A.msg = '⚡ CRASH! restarting…'; });
              at(2500, () => { if (A.txn) { A.a += amt; A.msg = 'recovery: uncommitted debit undone'; A.lit = 'A'; api.toast('Atomicity: the half-done transaction never happened'); } else { A.msg = 'statement 1 was already committed…'; api.toast('Autocommit: 100 lost forever'); } });
              return;
            }
            at(1300, () => { A.phase = 2; A.b += amt; A.coin = [354, 583]; A.msg = 'Bob credited'; });
            at(2200, () => { A.phase = 8; A.coin = null; A.msg = A.txn ? 'COMMIT: durable now' : 'done (each statement committed alone)'; A.lit = A.txn ? 'AD' : ''; });
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Transfer 100</button><button class="sbtn" data-a="crash">⚡ Transfer, crash midway</button><button class="sbtn" data-a="big">Transfer 600</button><button class="sbtn ${A.txn ? 'db-sel' : ''}" data-a="txn">BEGIN…COMMIT: ${A.txn ? 'on' : 'off'}</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'txn') { A.txn = !A.txn; b.classList.toggle('db-sel', A.txn); b.textContent = 'BEGIN…COMMIT: ' + (A.txn ? 'on' : 'off'); reset(); }
            if (a === 'run') run(false, 100); if (a === 'crash') run(true, 100); if (a === 'big') run(false, 600);
            draw(); api.refresh();
          });
          api.onLeave(() => tm.forEach(clearTimeout));
          draw();
        },
        code: st => { const A = st.acid; return { title: 'psql', lines: [D.sql('CREATE TABLE acct (id TEXT PRIMARY KEY,'), D.sql('  bal NUMERIC CHECK (bal >= 0));'), '', A.txn ? D.sql('BEGIN;') : C('-- autocommit: every statement is its own transaction'), D.sql(`UPDATE acct SET bal = bal - ${A.amt} WHERE id = 'alice';`), D.sql(`UPDATE acct SET bal = bal + ${A.amt} WHERE id = 'bob';`), A.txn ? D.sql('COMMIT;') : ''], hl: A.phase === 1 ? [4] : A.phase === 2 ? [5] : A.phase === 8 ? [6] : A.phase === 9 && A.amt > 500 ? [1] : [] }; },
        panel: st => ({ title: 'Accounts', rows: [{ k: 'Alice', v: st.acid.a }, { k: 'Bob', v: st.acid.b }, { k: 'Total', v: st.acid.a + st.acid.b, hl: st.acid.a + st.acid.b !== 1000 }], foot: 'How the database undoes half-finished work after a crash is the next lesson: the write-ahead log.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Four ways to go wrong', tag: 'Play',
        body: `<p>Two transactions running at once can interleave their statements. With <b>no isolation</b>, four classic <b>anomalies</b> appear: dirty read, non-repeatable read, lost update and write skew.</p>
               <p>Pick one and click either transaction's next statement, in any order. Or play the classic bad order.</p>`,
        note: ['*Read Uncommitted', 'The SQL standard defines it; PostgreSQL accepts the name but quietly runs Read Committed, so it never shows dirty reads. We show it here to see the raw anomaly.'],
        scene(api) { api.st.level = 'RU'; api.st.E = null; interleaveScene(api, {}); },
        code: ilCode, panel: ilPanel,
      },
      // 3 ─────────────────────────────
      {
        title: 'Pick an isolation level', tag: 'Play',
        body: `<p>The <b>isolation level</b> decides which anomalies the engine prevents. <b>Read Committed</b> (PostgreSQL's default) takes a fresh snapshot per statement. <b>Repeatable Read</b> keeps one snapshot for the whole transaction. <b>Serializable</b> also catches write skew.</p>
               <p>Change the level and replay each anomaly. The panel tallies what really happened.</p>`,
        note: ['Prevention = an error', 'Stronger levels often prevent anomalies by <b>aborting</b> a transaction with SQLSTATE 40001. Your application must be ready to retry it.'],
        scene(api) { if (api.st.level === 'RU') api.st.level = 'RC'; api.st.E = null; interleaveScene(api, { levels: ['RU', 'RC', 'RR', 'SER'] }); },
        code: ilCode,
        panel: st => { const ks = Object.keys(SCEN); return { title: 'Classic order at ' + LV[st.level], rows: ks.map(k => { const E = runOrder(k, st.level), v = verdict(E); return { k: SCEN[k].name, v: v && v.cls === 'bad' ? 'happens' : 'prevented', hl: v && v.cls === 'bad' }; }), foot: 'Computed live by running each anomaly\'s classic interleaving through the engine. RU allows all four; RC stops dirty reads; RR (snapshot isolation) also stops non-repeatable reads and lost updates; only Serializable stops write skew.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Locks and deadlocks', tag: 'Play',
        body: `<p>The classic way to isolate is <b>two-phase locking</b>: take a <b>shared</b> (S) lock to read, an <b>exclusive</b> (X) lock to write, and release nothing until commit. Conflicting requests <b>wait</b>.</p>
               <p>Lock rows in opposite orders and the <b>wait-for graph</b> grows a cycle: a <b>deadlock</b>. PostgreSQL checks after <code>deadlock_timeout</code> (1 s) and kills one victim.</p>`,
        note: ['Where 2PL lives today', 'InnoDB (MySQL) uses locking for writes and for <code>SERIALIZABLE</code>. PostgreSQL uses row locks for writers but MVCC for readers (next step). Both detect deadlocks with a wait-for graph.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const K = st.lk, P = LKS[K.sc];
            let s = '';
            [['T1', 14], ['T2', 474]].forEach(([t, x]) => {
              const X = K.tx[t];
              s += R(x, 10, 220, 26, X.st === 'aborted' ? 'badf' : X.st === 'done' ? 'okf' : 'dark', 8) + T(x + 110, 28, `${t} · ${X.st === 'aborted' ? 'ABORTED (victim)' : X.st === 'done' ? 'committed' : X.wait ? 'WAITING' : 'growing phase'}`, 'db-w');
              P[t].forEach((op, i) => {
                const y = 46 + i * 40, done = i < X.pc, cur = i === X.pc && X.st !== 'done' && X.st !== 'aborted';
                const lab = op[0] === 'c' ? 'COMMIT' : `${op[0]} lock row ${op[1]}`;
                s += `<g ${cur && !X.wait ? `data-id="${t}"` : ''}>` + R(x, y, 220, 32, done ? 'acc' : cur ? (X.wait ? 'on' : '') : 'ghost', 8, cur && !X.wait ? 'style="stroke:var(--accent);stroke-width:2"' : '') + T(x + 12, y + 21, (cur && !X.wait ? '▶ ' : done ? '✓ ' : '') + lab, 'db-m', 'start') + (cur && X.wait ? T(x + 208, y + 21, '⏳', 'db-m', 'end') : '') + '</g>';
              });
            });
            // lock table
            s += T(354, 24, 'lock table', 'db-s');
            ['A', 'B'].forEach((r, i) => {
              const Lk = K.locks[r], y = 40 + i * 64;
              s += R(250, y, 208, 54, 'alt', 8) + T(264, y + 32, 'row ' + r, 'db-b', 'start');
              Object.entries(Lk.h).forEach(([t, m], j) => { s += R(320 + j * 64, y + 8, 58, 18, 'full', 9) + T(349 + j * 64, y + 21, `${t}:${m}`, 'db-w', 'middle', 'style="font-size:11px"'); });
              Lk.q.forEach((q, j) => { s += R(320 + j * 64, y + 30, 58, 18, 'on', 9) + T(349 + j * 64, y + 43, `${q.t}:${q.m}?`, 'db-m', 'middle', 'style="font-size:11px"'); });
            });
            s += T(264, 184, 'held', 'db-s', 'start') + R(300, 175, 12, 12, 'full', 6) + T(330, 184, 'queued', 'db-s', 'start') + R(380, 175, 12, 12, 'on', 6);
            // wait-for graph
            const e = waitsFor(K), dead = e.length === 2;
            s += R(14, 196, 680, 140, dead ? 'bad' : 'alt', 12) + T(30, 218, 'wait-for graph', 'db-s', 'start');
            const P1 = [250, 270], P2 = [458, 270];
            if (e.find(x => x[0] === 'T1')) s += `<path d="M ${P1[0] + 34} ${P1[1] - 12} Q 354 222 ${P2[0] - 36} ${P2[1] - 12}" class="db-l ${dead ? 'bad' : 'on'}" marker-end="url(#db-ar${dead ? 'b' : 'o'})"/>`;
            if (e.find(x => x[0] === 'T2')) s += `<path d="M ${P2[0] - 34} ${P2[1] + 12} Q 354 318 ${P1[0] + 36} ${P1[1] + 12}" class="db-l ${dead ? 'bad' : 'on'}" marker-end="url(#db-ar${dead ? 'b' : 'o'})"/>`;
            [['T1', P1], ['T2', P2]].forEach(([t, p]) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="30" class="db-r ${K.tx[t].st === 'aborted' ? 'badf' : K.tx[t].wait ? 'on' : 'acc'}"/>` + T(p[0], p[1] + 5, t, 'db-b'); });
            if (e.length) s += T(354, 236, e.map(([a, b]) => `${a} waits for ${b}`).join(' · '), 'db-s');
            if (dead) s += T(354, 324, '⟳ cycle! ' + (K.dead && Date.now() - K.dead.t0 < 1000 ? 'deadlock_timeout ticking…' : ''), 'db-b', 'middle', 'style="fill:var(--bad)"');
            if (K.log.length) s += T(30, 326, D.esc(K.log[K.log.length - 1]), 'db-s', 'start', dead ? 'style="opacity:0"' : '');
            api.svg(SVG(708, 346, s));
          };
          const after = () => {
            const K = st.lk; draw(); api.refresh();
            if (K.dead && !tm) tm = setTimeout(() => { tm = null; const v = K.dead.victim; K.dead = null; K.tx[v].st = 'aborted'; K.tx[v].wait = null; K.log.push(`ERROR: deadlock detected: ${v} aborted`); lkRelease(K, v); draw(); api.refresh(); api.toast(`ERROR: deadlock detected → <b>${v}</b> rolled back`); }, 1000);
          };
          const step = t => { const K = st.lk; if (K.dead) return; lkTry(K, t); after(); };
          let auto = [];
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) step(g.dataset.id); });
          const o = api.overlay(Object.entries(LKS).map(([k, v]) => `<button class="sbtn db-chip ${st.lk.sc === k ? 'db-sel' : ''}" data-s="${k}">${v.name}</button>`).join('') + `<button class="sbtn pri" data-a="auto">⏵ Play</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            auto.forEach(clearTimeout); auto = []; clearTimeout(tm); tm = null;
            if (b.dataset.s) { st.lk = lkNew(b.dataset.s); o.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('db-sel', x === b)); }
            if (b.dataset.a === 'reset') st.lk = lkNew(st.lk.sc);
            if (b.dataset.a === 'auto') { st.lk = lkNew(st.lk.sc); LKS[st.lk.sc].order.concat(['T1', 'T2', 'T1', 'T2']).forEach((t, i) => auto.push(setTimeout(() => { const K = st.lk; if (K.dead || K.tx[t].wait || K.tx[t].st === 'done' || K.tx[t].st === 'aborted') return; step(t); }, 700 * (i + 1) + (i >= LKS[st.lk.sc].order.length ? 1200 : 0)))); }
            draw(); api.refresh();
          });
          api.onLeave(() => { clearTimeout(tm); auto.forEach(clearTimeout); });
          draw();
        },
        code: st => { const K = st.lk, P = LKS[K.sc]; const lines = [C('-- session T1'), D.sql('BEGIN;')].concat(P.T1.map(o => o[0] === 'c' ? D.sql('COMMIT;') : D.sql(lkSql(o[0], o[1]) + ';')), [C('-- session T2'), D.sql('BEGIN;')], P.T2.map(o => o[0] === 'c' ? D.sql('COMMIT;') : D.sql(lkSql(o[0], o[1]) + ';')), ['', C('-- what the victim sees:'), '<span class="k">ERROR:</span>  deadlock detected', 'DETAIL:  Process 4242 waits for ShareLock on transaction 771; blocked by process 4243.']);
          const hl = []; if (K.tx.T1.pc < 3) hl.push(2 + K.tx.T1.pc); if (K.tx.T2.pc < 3) hl.push(7 + K.tx.T2.pc); if (K.log.some(l => l.startsWith('ERROR'))) hl.push(12, 13); return { title: 'Two sessions', lines, hl }; },
        panel: st => { const K = st.lk; return { title: 'Lock manager', rows: ['A', 'B'].map(r => ({ k: 'row ' + r, sub: K.locks[r].q.length ? 'queue: ' + K.locks[r].q.map(q => q.t).join(',') : '', v: Object.entries(K.locks[r].h).map(([t, m]) => t + ':' + m).join(' ') || 'free' })).concat([{ k: 'Deadlocks', v: K.log.filter(l => l.startsWith('ERROR')).length, hl: true }]), foot: 'S + S are compatible; X conflicts with everything. Strict 2PL holds every lock until COMMIT or ROLLBACK.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'MVCC: versions, not waiting', tag: 'Play',
        body: `<p>PostgreSQL never overwrites a row. An <b>UPDATE</b> stamps the old version's <b>xmax</b> with its transaction id and writes a new version with <b>xmin</b> = that id. Each reader holds a <b>snapshot</b> and sees only versions committed before it.</p>
               <p>Take a snapshot, update and commit, and watch each reader see a different version.</p>`,
        note: ['Readers never block writers', 'Because old versions stick around, a long report can read a consistent picture while writers carry on. The price: dead versions pile up until <b>VACUUM</b> removes them.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const M = st.mv, now = mkSnap(M);
            let s = T(20, 22, 'heap page: every row version (tuple) stays until VACUUM', 'db-s', 'start');
            const cols = [['ctid', 60], ['xmin', 90], ['xmax', 90], ['bal', 80], ['old snapshot', 130], ['new query', 120]];
            let x = 20; s += R(20, 30, 668, 26, 'dark', 6); cols.forEach(([c, w]) => { s += T(x + 10, 48, c, 'db-w', 'start'); x += w + 6; });
            const xs = (x => cols.map(([, w]) => { const r = x; x += w + 6; return r; }))(20);
            const stat = id => id ? (M.clog[id] === 'committed' ? '✓' : M.clog[id] === 'aborted' ? '✗' : '…') : '';
            M.tup.forEach((t, i) => {
              const y = 60 + i * 30, vOld = M.snap ? visible(M, t, M.snap) : null, vNew = visible(M, t, now), vW = M.w ? visible(M, t, mkSnap(M), M.w) : null;
              const dead = (t.xmax && M.clog[t.xmax] === 'committed') || M.clog[t.xmin] === 'aborted';
              s += `<g class="db-pop">` + R(20, y, 668, 26, dead ? 'bad' : vNew ? 'acc' : i % 2 ? 'alt' : '', 4);
              s += T(xs[0] + 10, y + 18, `(0,${t.id})`, 'db-m', 'start') + T(xs[1] + 10, y + 18, `${t.xmin} ${stat(t.xmin)}`, 'db-m', 'start') + T(xs[2] + 10, y + 18, t.xmax ? `${t.xmax} ${stat(t.xmax)}` : '0', 'db-m', 'start') + T(xs[3] + 10, y + 18, t.v, 'db-b', 'start');
              s += T(xs[4] + 10, y + 18, M.snap ? (vOld ? '👁 visible' : '—') : 'no snapshot', vOld ? 'db-m' : 'db-s', 'start') + T(xs[5] + 10, y + 18, vNew ? '👁 visible' : '—', vNew ? 'db-m' : 'db-s', 'start');
              if (vW && M.w) s += R(612, y + 4, 70, 18, 'on', 9) + T(647, y + 17, `xid ${M.w} sees`, 'db-m', 'middle', 'style="font-size:9.5px"');
              s += '</g>';
            });
            const y0 = 60 + M.tup.length * 30 + 10;
            // snapshots and clog
            s += R(20, Math.max(y0, 250), 330, 92, 'alt', 10) + T(32, Math.max(y0, 250) + 20, 'snapshots', 'db-s', 'start');
            s += T(32, Math.max(y0, 250) + 44, M.snap ? `old: xmin=${M.snap.xmin} xmax=${M.snap.xmax} xip=[${M.snap.xip.join(',')}]` : 'old: (press 📸 to take one)', 'db-m', 'start');
            s += T(32, Math.max(y0, 250) + 68, `new: xmin=${now.xmin} xmax=${now.xmax} xip=[${now.xip.join(',')}]`, 'db-m', 'start');
            s += R(360, Math.max(y0, 250), 328, 92, 'alt', 10) + T(372, Math.max(y0, 250) + 20, 'commit log (pg_xact)', 'db-s', 'start');
            Object.entries(M.clog).slice(-6).forEach(([id, c], i) => { s += R(370 + i * 52, Math.max(y0, 250) + 34, 50, 44, c === 'committed' ? 'ok' : c === 'aborted' ? 'bad' : 'on', 6) + T(395 + i * 52, Math.max(y0, 250) + 52, id, 'db-m') + T(395 + i * 52, Math.max(y0, 250) + 70, c === 'committed' ? '✓' : c === 'aborted' ? '✗' : 'active', 'db-s'); });
            api.svg(SVG(708, Math.max(y0, 250) + 104, s));
          };
          const act = a => {
            const M = st.mv;
            if (a === 'snap') { M.snap = mkSnap(M); api.toast(`📸 snapshot: sees xids < ${M.snap.xmax}${M.snap.xip.length ? ', except active ' + M.snap.xip : ''}`); }
            if (a === 'upd' || a === 'del') {
              if (M.tup.length >= 6 && a === 'upd') { api.toast('Page is full of versions: run <b>VACUUM</b>'); return; }
              if (!M.w) { M.w = M.next++; M.clog[M.w] = 'active'; }
              const cur = M.tup.find(t => visible(M, t, mkSnap(M), M.w)); if (!cur) { api.toast('No live row to change'); return; }
              cur.xmax = M.w; if (a === 'upd') M.tup.push({ id: M.nid++, xmin: M.w, xmax: 0, v: cur.v - 100 });
            }
            if (a === 'ins') { if (!M.w) { M.w = M.next++; M.clog[M.w] = 'active'; } if (M.tup.find(t => visible(M, t, mkSnap(M), M.w))) { api.toast('Row exists; delete it first'); return; } M.tup.push({ id: M.nid++, xmin: M.w, xmax: 0, v: 1000 }); }
            if (a === 'commit' || a === 'abort') { if (!M.w) { api.toast('No transaction open'); return; } M.clog[M.w] = a === 'commit' ? 'committed' : 'aborted'; M.w = null; }
            if (a === 'vac') {
              const horizon = Math.min(M.snap ? M.snap.xmin : Infinity, M.w || Infinity, M.next);
              const before = M.tup.length;
              M.tup = M.tup.filter(t => !(M.clog[t.xmin] === 'aborted' || (t.xmax && M.clog[t.xmax] === 'committed' && t.xmax < horizon)));
              M.tup.forEach(t => { if (t.xmax && M.clog[t.xmax] === 'aborted') t.xmax = 0; });
              api.toast(before - M.tup.length ? `VACUUM removed ${before - M.tup.length} dead tuple(s)` : 'Nothing removable: an old snapshot still needs them');
            }
            if (a === 'drop') { st.mv.snap = null; }
            draw(); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn" data-a="snap">📸 Take snapshot</button><button class="sbtn pri" data-a="upd">UPDATE −100</button><button class="sbtn" data-a="del">DELETE</button><button class="sbtn" data-a="ins">INSERT</button><button class="sbtn" data-a="commit">COMMIT</button><button class="sbtn" data-a="abort">ROLLBACK</button><button class="sbtn" data-a="drop">End old snapshot</button><button class="sbtn" data-a="vac">VACUUM</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a) act(a); });
          draw();
        },
        code: st => { const M = st.mv; return { title: 'Peek at hidden columns', lines: [D.sql('SELECT ctid, xmin, xmax, bal FROM acct;'), '', ' ctid  | xmin | xmax | bal', '-------+------+------+------'].concat(M.tup.filter(t => visible(M, t, mkSnap(M))).map(t => ` (0,${t.id}) | ${t.xmin}  | ${t.xmax || 0}    | ${t.v}`), ['', C('-- visible if: xmin committed AND in my snapshot'), C('--   AND (xmax = 0 OR xmax not committed in my snapshot)'), D.sql('SELECT pg_current_snapshot();  -- xmin:xmax:xip')]), hl: [4] }; },
        panel: st => { const M = st.mv; const dead = M.tup.filter(t => (t.xmax && M.clog[t.xmax] === 'committed') || M.clog[t.xmin] === 'aborted').length; return { title: 'MVCC state', rows: [{ k: 'Next xid', v: M.next }, { k: 'Open writer', v: M.w ? 'xid ' + M.w : 'none', hl: !!M.w }, { k: 'Tuples on page', v: M.tup.length }, { k: 'Dead tuples', v: dead }], foot: 'Real PostgreSQL also caches commit status in “hint bits” on each tuple, and HOT updates keep new versions on the same page.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Snapshot isolation vs SSI', tag: 'Deep dive',
        body: `<p>Repeatable Read in PostgreSQL is <b>snapshot isolation</b>: no blocking reads, but <b>write skew</b> slips through because the two transactions write <i>different</i> rows.</p>
               <p><b>Serializable Snapshot Isolation</b> (SSI) tracks <b>rw-dependencies</b>: “I read something you then changed”. Two read-write dependencies in a row through one "pivot" transaction form a dangerous structure (in this example, a cycle), so one transaction is aborted. A serial order aborts nothing.</p>`,
        note: ['History', 'SSI was published by Cahill, Röhm and Fekete in 2008 and shipped in PostgreSQL 9.1 (2011), making SERIALIZABLE truly serializable without read locks.'],
        scene(api) {
          const st = api.st; st.sc = 'skew'; if (st.level !== 'RR' && st.level !== 'SER') st.level = 'SER'; st.E = null;
          interleaveScene(api, {
            scens: ['skew'], levels: ['RR', 'SER'], autoLabel: 'Interleaved', extra: '<button class="sbtn" data-a="serial">⏵ One after the other</button>',
            graph: (E, dy) => {
              const gy = dy, hot = E.edges.size === 2 && E.level === 'SER';
              let s = R(424, gy, 270, 104, hot ? 'bad' : 'alt', 10) + T(436, gy + 18, 'rw-dependency graph (SSI)', 'db-s', 'start');
              const P = { T1: [490, gy + 56], T2: [628, gy + 56] };
              if (E.edges.has('T1>T2')) s += `<path d="M 510 ${gy + 46} Q 559 ${gy + 22} 606 ${gy + 46}" class="db-l on" marker-end="url(#db-aro)"/>` + T(559, gy + 30, 'T1 read bob · T2 wrote it', 'db-s', 'middle', 'style="font-size:9.5px"');
              if (E.edges.has('T2>T1')) s += `<path d="M 606 ${gy + 66} Q 559 ${gy + 90} 512 ${gy + 66}" class="db-l on" marker-end="url(#db-aro)"/>` + T(559, gy + 98, 'T2 read alice · T1 wrote it', 'db-s', 'middle', 'style="font-size:9.5px"');
              ['T1', 'T2'].forEach(t => { s += `<circle cx="${P[t][0]}" cy="${P[t][1]}" r="18" class="db-r ${E.tx[t].status === 'aborted' ? 'badf' : 'acc'}"/>` + T(P[t][0], P[t][1] + 5, t, 'db-b'); });
              s += T(559, gy + 60, E.level === 'RR' ? 'not tracked in RR' : hot ? 'cycle!' : '', 'db-t', 'middle', 'style="font-size:11px"');
              return s;
            },
          });
        },
        code: st => { const r = ilCode(st); r.lines.unshift(C('-- rule: at least one doctor must be on call')); r.hl = r.hl.map(i => i + 1); return r; },
        panel: st => { const E = st.E || newEngine('skew', st.level); return { title: 'SSI bookkeeping', rows: [{ k: 'Level', v: LV[E.level] }, { k: 'rw-edges', v: [...E.edges].map(e => e.replace('>', '→')).join(', ') || 'none' }, { k: 'On call now', v: ['alice', 'bob'].filter(k => latest(E, k)).join(', ') || 'NOBODY', hl: true }], foot: 'PostgreSQL tracks reads with SIREAD “predicate locks” that never block anyone; they only feed this dependency check.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Click each ACID letter to see which machinery delivers it. Isolation you have now seen in full: locks, MVCC snapshots and SSI.</p>
               <p>Next: <b>Atomicity</b> and <b>Durability</b> after a power cut, using the write-ahead log.</p>`,
        scene(api) {
          const st = api.st;
          const INFO = {
            A: ['Atomicity', 'all or nothing', ['Undo uncommitted changes after a crash', 'MVCC: aborted xids are simply invisible', 'Write-ahead log records every change']],
            C: ['Consistency', 'rules always hold', ['PRIMARY KEY, FOREIGN KEY, CHECK, UNIQUE', 'violations roll the transaction back', 'the app defines the rest (like on-call ≥ 1)']],
            I: ['Isolation', 'concurrency without chaos', ['MVCC snapshots (Read Committed / Repeatable Read)', 'row locks for writers, deadlock detector', 'SSI for true SERIALIZABLE']],
            D: ['Durability', 'committed = survives a crash', ['COMMIT waits for the WAL to hit disk (fsync)', 'replay the log after a crash', 'next lesson: Crash Recovery & the WAL']],
          };
          const draw = () => {
            let s = '';
            ['A', 'C', 'I', 'D'].forEach((c, i) => { const x = 40 + i * 162, on = st.ac === c; s += `<g data-id="${c}">` + R(x, 20, 140, 120, on ? 'hot' : '', 16) + T(x + 70, 92, c, 'tx-letter', 'middle', `style="font-size:60px;fill:${on ? '#2a1d00' : 'var(--ink)'}"`) + T(x + 70, 126, INFO[c][0], 'db-t', 'middle', on ? 'style="fill:#2a1d00"' : '') + '</g>'; });
            const I = INFO[st.ac];
            s += `<g class="db-pop">` + R(40, 160, 628, 170, 'alt', 14) + T(60, 192, `${I[0]}: ${I[1]}`, 'db-h', 'start');
            I[2].forEach((l, i) => { s += `<circle cx="70" cy="${222 + i * 34}" r="6" style="fill:var(--accent)"/>` + T(86, 227 + i * 34, l, 'db-t', 'start', 'style="font-size:13px"'); });
            s += '</g>';
            api.svg(SVG(708, 344, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.ac = g.dataset.id; draw(); } });
          draw();
        },
        code: () => ({ title: 'Choosing a level', lines: [D.sql('BEGIN ISOLATION LEVEL SERIALIZABLE;'), D.sql('-- ... reads and writes ...'), D.sql('COMMIT;'), C('-- on SQLSTATE 40001 (serialization_failure): retry the whole transaction'), '', D.sql('SHOW default_transaction_isolation;'), C('--  read committed')], hl: [3] }),
        quiz: [
          { q: 'Two transactions each read a counter (10) and write back 11. Both commit. Which anomaly is this?', o: ['Dirty read', 'Lost update', 'Write skew'], a: 1, why: 'One increment silently overwrote the other. Repeatable Read in PostgreSQL would abort the second writer.' },
          { q: 'Under PostgreSQL MVCC, what happens to the old row version after an UPDATE commits?', o: ['It is overwritten in place', 'It stays, with xmax set, until VACUUM removes it', 'It moves to the WAL'], a: 1, why: 'Old versions remain for snapshots that still need them; VACUUM reclaims them later.' },
          { q: 'Which isolation level in PostgreSQL prevents write skew?', o: ['Read Committed', 'Repeatable Read', 'Serializable'], a: 2, why: 'Only SSI tracks read/write dependencies across different rows.' },
        ],
      },
    ],
  });
})();
