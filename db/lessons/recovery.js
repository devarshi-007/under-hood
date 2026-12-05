// Databases course · Crash Recovery & the WAL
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
  if (!document.getElementById('rc-css')) {
    const css = document.createElement('style'); css.id = 'rc-css';
    css.textContent = `svg .rc-sec{stroke:var(--panel);stroke-width:1.5} svg .rc-old{fill:var(--ink3)} svg .rc-new{fill:var(--accent)} svg .rc-tear{fill:var(--bad)}
      svg .rc-dot{fill:var(--on)} svg .rc-dot.w{fill:var(--ink3)} svg .rc-dot.q{fill:var(--accent)}
      .rc-range{width:220px}`;
    document.head.appendChild(css);
  }
  const { SVG, R, T, L, K, C, N, S, sql } = DBK;
  const red = 'style="fill:var(--bad)"', grn = 'style="fill:#3fa34d"';

  // ---------- step 3 workload: real (simplified) ARIES over three pages ----------
  const PAGES0 = () => ({ P1: { v: { A: 100, D: 10 }, lsn: 0 }, P2: { v: { B: 200, C: 50 }, lsn: 0 }, P3: { v: { E: 5, F: 1 }, lsn: 0 } });
  const EV = [
    { k: 'log', lsn: 10, tx: 'T1', op: 'BEGIN' },
    { k: 'log', lsn: 20, tx: 'T1', op: 'UPD', pg: 'P1', key: 'A', from: 100, to: 70 },
    { k: 'log', lsn: 30, tx: 'T2', op: 'BEGIN' },
    { k: 'log', lsn: 40, tx: 'T2', op: 'UPD', pg: 'P2', key: 'C', from: 50, to: 80 },
    { k: 'flush', pg: 'P2' },
    { k: 'log', lsn: 50, tx: 'T1', op: 'UPD', pg: 'P2', key: 'B', from: 200, to: 230 },
    { k: 'log', lsn: 60, tx: 'T1', op: 'COMMIT' },
    { k: 'log', lsn: 70, tx: 'T2', op: 'UPD', pg: 'P1', key: 'D', from: 10, to: 0 },
    { k: 'flush', pg: 'P1' },
    { k: 'log', lsn: 80, tx: 'T3', op: 'BEGIN' },
    { k: 'log', lsn: 90, tx: 'T3', op: 'UPD', pg: 'P3', key: 'E', from: 5, to: 6 },
    { k: 'log', lsn: 100, tx: 'T3', op: 'COMMIT' },
    { k: 'log', lsn: 110, tx: 'T2', op: 'UPD', pg: 'P3', key: 'F', from: 1, to: 2 },
  ];
  const evText = e => e.k === 'flush' ? `bg writer flushes ${e.pg}` : e.op === 'UPD' ? `${e.tx} ${e.pg}.${e.key}: ${e.from}→${e.to}` : `${e.tx} ${e.op}`;
  const clone = o => JSON.parse(JSON.stringify(o));
  function runTo(cut) { // execute EV[0..cut)
    const mem = PAGES0(), disk = PAGES0(); let flushed = 0; const log = [];
    EV.slice(0, cut).forEach(e => {
      if (e.k === 'flush') { flushed = Math.max(flushed, mem[e.pg].lsn); disk[e.pg] = clone(mem[e.pg]); return; } // WAL rule: log first
      log.push(e);
      if (e.op === 'UPD') { mem[e.pg].v[e.key] = e.to; mem[e.pg].lsn = e.lsn; }
      if (e.op === 'COMMIT') flushed = e.lsn; // commit forces the WAL
    });
    return { mem, disk, flushed, log };
  }
  function recoverPlan(cut) {
    const r = runTo(cut), dlog = r.log.filter(e => e.lsn <= r.flushed), pages = clone(r.disk), steps = [];
    const st = {}; // tx status
    dlog.forEach(e => { if (e.op === 'BEGIN') st[e.tx] = 'active'; if (e.op === 'COMMIT') st[e.tx] = 'committed'; if (e.op === 'UPD' && !st[e.tx]) st[e.tx] = 'active';
      steps.push({ ph: 'Analysis', lsn: e.lsn, msg: e.op === 'COMMIT' ? `${e.tx} committed → winner` : e.op === 'BEGIN' ? `${e.tx} began → active` : `${e.tx} touched ${e.pg}`, pages: clone(pages), att: clone(st) }); });
    dlog.filter(e => e.op === 'UPD').forEach(e => {
      const p = pages[e.pg], go = p.lsn < e.lsn;
      if (go) { p.v[e.key] = e.to; p.lsn = e.lsn; }
      steps.push({ ph: 'Redo', lsn: e.lsn, pg: e.pg, redo: go, msg: go ? `pageLSN ${go ? '<' : '≥'} ${e.lsn}: REDO ${e.key}=${e.to}` : `${e.pg} pageLSN ≥ ${e.lsn}: skip`, pages: clone(pages), att: clone(st) });
    });
    let clr = 200; const clrs = [];
    dlog.filter(e => e.op === 'UPD' && st[e.tx] === 'active').reverse().forEach(e => {
      const p = pages[e.pg]; p.v[e.key] = e.from; p.lsn = clr; clrs.push({ lsn: clr, txt: `CLR ${e.tx} undo ${e.lsn}: ${e.key}=${e.from}` }); clr += 10;
      steps.push({ ph: 'Undo', lsn: e.lsn, pg: e.pg, msg: `undo ${e.tx}'s LSN ${e.lsn}: ${e.key} back to ${e.from}`, pages: clone(pages), att: clone(st), clrs: clrs.slice() });
    });
    const losers = Object.keys(st).filter(t => st[t] === 'active');
    steps.push({ ph: 'Done', msg: losers.length ? `aborted ${losers.join(', ')}; database open` : 'nothing to undo; database open', pages: clone(pages), att: clone(st), clrs: clrs.slice(), done: true });
    // expected: committed effects in, everything else out
    const exp = PAGES0(); EV.forEach(e => { if (e.op === 'UPD' && st[e.tx] === 'committed') exp[e.pg].v[e.key] = e.to; });
    const ok = ['P1', 'P2', 'P3'].every(p => JSON.stringify(pages[p].v) === JSON.stringify(exp[p].v));
    return { r, dlog, steps, ok };
  }

  // ---------- step 6 PITR timeline ----------
  const PITR = [
    [0, 'base', 'pg_basebackup', null],
    [20, 'ins', 'INSERT order #1 (book)', s => s.orders.push('#1 book')],
    [45, 'ins', 'INSERT order #2 (lamp)', s => s.orders.push('#2 lamp')],
    [75, 'upd', "UPDATE #1 SET status='shipped'", s => { s.orders[0] = '#1 book ✓shipped'; }],
    [90, 'ins', 'INSERT order #3 (desk)', s => s.orders.push('#3 desk')],
    [102, 'drop', 'DROP TABLE orders;  -- oops', s => { s.orders = null; }],
    [110, 'ins', 'INSERT user (sam)', s => s.users.push('sam')],
  ];
  const clock = m => `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  Course.register({
    id: 'recovery',
    state: () => ({
      tp: 0, tpRun: false,
      w: null,
      cut: 9, rec: null, rk: -1,
      ck: { n: 0, iv: 2, last: 0, marks: [], io: 0, dirty: new Set(), crash: null },
      gc: { mode: 1, lat: 1, cl: 16, t: 0 },
      pt: 101, pr: null,
      life: 0,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Overwriting pages is dangerous', tag: 'Concept',
        body: `<p>Remember from <a href="index.html#/indexes">Pages, Indexes &amp; B-Trees</a>: PostgreSQL stores tables in <b>8 KB pages</b>. A transfer of $100 changes two pages. The disk writes them one <b>512-byte sector</b> at a time.</p>
               <p>Start the write, then <b>pull the plug</b> at any instant and read the damage.</p>`,
        note: ['Torn pages', 'A crash in the middle of one page leaves a <b>torn page</b>: half new bytes, half old. PostgreSQL catches it with page checksums and repairs it with <code>full_page_writes</code> (a full copy of the page in the log).'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const p = st.tp;
            let s = T(360, 26, 'BEGIN; alice −100; bob +100; COMMIT;   → two pages must change on disk', 'db-s');
            [['page 7', 'alice', 500, 400, 0], ['page 12', 'bob', 100, 200, 16]].forEach(([nm, who, ov, nv, off], i) => {
              const x = 40 + i * 340, done = Math.max(0, Math.min(16, p - off));
              s += R(x, 44, 300, 200, 'alt', 14) + T(x + 16, 68, nm + ' · 8 KB = 16 sectors', 'db-b', 'start');
              for (let k = 0; k < 16; k++) { const sx = x + 16 + (k % 8) * 34, sy = 84 + Math.floor(k / 8) * 40; s += `<rect class="rc-sec ${k < done ? 'rc-new' : 'rc-old'}" x="${sx}" y="${sy}" width="32" height="36" rx="4"/>` + T(sx + 16, sy + 22, k, 'db-w', 'middle', 'style="font-size:10px"'); }
              const torn = done > 0 && done < 16;
              s += T(x + 16, 186, `${who}.balance`, 'db-t', 'start') + T(x + 284, 186, torn ? '??? (torn)' : done === 16 ? nv : ov, 'db-h', 'end', torn ? red : '');
              s += T(x + 16, 214, torn ? 'checksum mismatch: page is corrupt' : done === 16 ? 'new version on disk' : 'old version on disk', 'db-s', 'start', torn ? red : '');
            });
            if (p > 0 && p < 32 && st.tpRun) s += L(360, 120, 360, 150, 'flow');
            const sum = (p >= 16 ? 400 : 500) + (p >= 32 ? 200 : 100), torn = (p > 0 && p < 16) || (p > 16 && p < 32);
            const v = st.tpRun ? ['', 'writing…'] : p === 0 ? ['ok', 'Nothing written: old state, consistent (the transfer is lost)'] : p === 32 ? ['ok', 'Both pages written: $600 total, consistent'] : torn ? ['bad', 'Torn page: the page is half old, half new garbage'] : ['bad', `Page 7 written, page 12 not: total is $${sum}. $100 vanished!`];
            s += R(40, 266, 640, 56, v[0] || 'alt', 12) + T(360, 300, (v[0] === 'ok' ? '✓ ' : v[0] === 'bad' ? '✗ ' : '') + v[1], 'db-b');
            s += T(360, 346, `sectors written: ${p} / 32`, 'db-s');
            api.svg(SVG(720, 400, s));
          };
          const stop = () => { clearInterval(timer); st.tpRun = false; };
          const o = api.overlay(`<button class="sbtn pri" data-a="go">▶ Write both pages</button><button class="sbtn" data-a="plug">⚡ Pull the plug</button><button class="sbtn" data-a="rnd">Random crash</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'go') { stop(); st.tp = 0; st.tpRun = true; timer = setInterval(() => { st.tp++; if (st.tp >= 32) { stop(); api.toast('Made it… this time'); } draw(); api.refresh(); }, 130); }
            if (a === 'plug') { if (!st.tpRun) return api.toast('Start the write first'); stop(); api.toast('⚡ Power lost at sector ' + st.tp); }
            if (a === 'rnd') { stop(); st.tp = Math.floor(Math.random() * 33); }
            if (a === 'reset') { stop(); st.tp = 0; }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'The transaction', lines: [sql('BEGIN;'), sql("UPDATE accounts SET balance = balance - 100"), sql("  WHERE name = 'alice';   -- page 7"), sql("UPDATE accounts SET balance = balance + 100"), sql("  WHERE name = 'bob';     -- page 12"), sql('COMMIT;'), '', C('-- naive engine: overwrite both pages in place')], hl: st.tp === 0 ? [0] : st.tp < 16 ? [1, 2] : st.tp < 32 ? [3, 4] : [5] }),
        panel: st => ({ title: 'On disk right now', rows: [{ k: 'page 7 (alice)', v: st.tp >= 16 ? '400' : st.tp > 0 ? 'torn' : '500', hl: st.tp > 0 && st.tp < 16 }, { k: 'page 12 (bob)', v: st.tp >= 32 ? '200' : st.tp > 16 ? 'torn' : '100', hl: st.tp > 16 && st.tp < 32 }, { k: 'Atomic?', v: st.tp === 0 || st.tp === 32 ? 'yes' : 'NO' }], foot: 'The OS has the same problem for files: see <a href="../os/index.html#/journaling">Crash Consistency</a>.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Write-ahead logging', tag: 'Play',
        body: `<p>The fix: before touching a page on disk, append a small <b>log record</b> ("LSN 20: page 7, alice 500→400") to the <b>WAL</b>, a sequential file. Each page remembers the LSN of its last change: its <b>pageLSN</b>.</p>
               <p>The <b>WAL rule</b>: a dirty page may only be written once the log is flushed past its pageLSN. COMMIT waits for one WAL flush, not for the pages.</p>`,
        note: ['Why it is fast', 'Appending to one sequential log is far cheaper than scattering random page writes. Dirty pages can be written lazily, long after COMMIT returned.'],
        scene(api) {
          const st = api.st;
          const fresh = () => ({ i: 0, lsn: 0, buf: [], disk: [], flushed: 0, mem: { 7: { v: 500, lsn: 0, dirty: 0 }, 12: { v: 100, lsn: 0, dirty: 0 } }, dk: { 7: { v: 500, lsn: 0 }, 12: { v: 100, lsn: 0 } } });
          if (!st.w) st.w = fresh();
          const OPS = [['BEGIN', null], ['alice −100', 7, -100], ['bob +100', 12, 100], ['COMMIT', null]];
          const flushWal = upto => { const w = st.w; w.buf.filter(r => r.lsn <= upto).forEach(r => w.disk.push(r)); w.buf = w.buf.filter(r => r.lsn > upto); w.flushed = Math.max(w.flushed, upto); };
          const draw = () => {
            const w = st.w;
            let s = T(180, 26, 'RAM (lost on crash)', 'db-s') + T(540, 26, 'DISK (survives)', 'db-s');
            s += R(20, 36, 320, 330, 'alt', 14) + R(380, 36, 320, 330, 'dark', 14);
            s += T(36, 60, 'WAL buffer', 'db-b', 'start') + T(396, 60, 'WAL file (sequential)', 'db-wb', 'start');
            w.buf.forEach((r, k) => s += R(36, 70 + k * 28, 288, 24, 'on', 6, 'class="db-r on db-pop"') + T(46, 87 + k * 28, `LSN ${r.lsn}  ${r.t}`, 'db-m', 'start'));
            w.disk.forEach((r, k) => s += R(396, 70 + k * 28, 288, 24, 'acc', 6) + T(406, 87 + k * 28, `LSN ${r.lsn}  ${r.t}`, 'db-m', 'start'));
            s += T(684, 60, `flushed to ${w.flushed}`, 'db-w', 'end', 'style="font-size:11px;fill:var(--on)"');
            s += T(36, 212, 'buffer pool', 'db-b', 'start') + T(396, 212, 'data file pages', 'db-wb', 'start');
            [7, 12].forEach((p, k) => {
              const m = w.mem[p], d = w.dk[p], y = 226 + k * 66;
              s += `<g data-id="pg${p}">` + R(36, y, 288, 56, m.dirty ? 'on' : '', 8) + T(48, y + 22, `page ${p}  ${p === 7 ? 'alice' : 'bob'} = ${m.v}`, 'db-b', 'start') + T(48, y + 42, `pageLSN ${m.lsn}  ${m.dirty ? '· dirty (click to flush)' : '· clean'}`, 'db-s', 'start') + '</g>';
              s += R(396, y, 288, 56, '', 8) + T(408, y + 22, `page ${p}  ${p === 7 ? 'alice' : 'bob'} = ${d.v}`, 'db-b', 'start') + T(408, y + 42, `pageLSN ${d.lsn}`, 'db-s', 'start');
            });
            s += T(360, 392, w.i < 4 ? `next: ${OPS[w.i][0]}` : 'committed. Pages can be written whenever: the log already has everything.', 'db-s');
            api.svg(SVG(720, 404, s));
          };
          const act = a => {
            const w = st.w;
            if (a === 'next') {
              if (w.i >= 4) return api.toast('Transaction done: flush pages or reset');
              const [nm, p, d] = OPS[w.i++]; w.lsn += 10;
              if (p) { const m = w.mem[p]; w.buf.push({ lsn: w.lsn, t: `page ${p}: ${m.v}→${m.v + d}` }); m.v += d; m.lsn = w.lsn; m.dirty = 1; }
              else w.buf.push({ lsn: w.lsn, t: `xid 501 ${nm}` });
              if (nm === 'COMMIT') { flushWal(w.lsn); api.toast('COMMIT = <b>fsync the WAL</b> to LSN ' + w.lsn + ', then return'); }
            }
            if (a.startsWith('pg')) {
              const p = +a.slice(2), m = w.mem[p]; if (!m.dirty) return api.toast('Page is clean');
              if (m.lsn > w.flushed) { flushWal(m.lsn); api.toast(`WAL rule: log forced to LSN ${m.lsn} <b>before</b> page ${p}`); }
              w.dk[p] = { v: m.v, lsn: m.lsn }; m.dirty = 0;
            }
            if (a === 'reset') st.w = fresh();
            draw(); api.refresh();
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) act(g.dataset.id); });
          const o = api.overlay(`<button class="sbtn pri" data-a="next">Next statement ▶</button><button class="sbtn" data-a="pg7">Flush page 7</button><button class="sbtn" data-a="pg12">Flush page 12</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a) act(a); });
          draw();
        },
        code: st => {
          const w = st.w || { i: 0 };
          return { title: 'Buffer manager (pseudocode)', lines: [C('-- on every change'), 'rec.lsn = wal_append(rec);', 'page.pageLSN = rec.lsn; page.dirty = true;', '', C('-- before writing a dirty page'), K('if') + ' (page.pageLSN > wal_flushed_lsn)', '    wal_flush(page.pageLSN);   ' + C('// the WAL rule'), 'write_page(page);', '', C('-- COMMIT'), 'wal_flush(commit_rec.lsn);  ' + C('// fsync, then reply')], hl: w.i === 4 ? [10] : w.i > 0 ? [1, 2] : [] };
        },
        panel: st => { const w = st.w || { flushed: 0, lsn: 0, mem: { 7: {}, 12: {} } }; return { title: 'Log state', rows: [{ k: 'Last LSN written', v: w.lsn }, { k: 'WAL flushed to', v: w.flushed, hl: true }, { k: 'page 7 pageLSN', v: w.mem[7].lsn ?? 0 }, { k: 'page 12 pageLSN', v: w.mem[12].lsn ?? 0 }], foot: 'Real LSNs are byte positions in the WAL, printed like <code>0/16B3740</code>.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Crash, then replay', tag: 'Play',
        body: `<p>Three transactions run; a background writer flushes pages whenever it likes, even uncommitted ones. Pick a crash point, then <b>recover</b> ARIES-style:</p>
               <p><b>Analysis</b> scans the log for winners and losers. <b>Redo</b> repeats history, only where <b>pageLSN &lt; LSN</b>. <b>Undo</b> rolls losers back, logging <b>CLRs</b>.</p>`,
        note: ['ARIES', 'IBM\'s 1992 recovery algorithm (Mohan et al.) behind DB2, SQL Server and, in spirit, InnoDB. PostgreSQL only needs redo: MVCC simply marks a loser\'s row versions as aborted instead of undoing them.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const plan = st.rec, cs = plan && st.rk >= 0 ? plan.steps[st.rk] : null, run = runTo(st.cut);
            let s = T(24, 24, 'event timeline  (click a row to crash after it)', 'db-s', 'start');
            EV.forEach((e, i) => {
              const y = 34 + i * 23, lost = plan && e.k === 'log' && e.lsn > plan.r.flushed && i < st.cut, after = i >= st.cut;
              const cur = cs && cs.lsn === e.lsn && e.k === 'log';
              s += `<g data-id="ev${i}">` + R(20, y, 330, 21, cur ? (cs.ph === 'Undo' ? 'bad' : cs.ph === 'Redo' && !cs.redo ? 'alt' : 'on') : e.k === 'flush' ? 'acc' : after ? 'ghost' : '', 5);
              s += T(28, y + 15, e.k === 'log' ? `LSN ${e.lsn}` : '⤓', 'db-s', 'start') + T(92, y + 15, evText(e), e.k === 'flush' ? 'db-t' : 'db-m', 'start', after ? 'opacity=".4"' : lost ? 'style="text-decoration:line-through;fill:var(--bad)"' : '') + '</g>';
            });
            const cy = 34 + st.cut * 23 - 1; s += L(14, cy, 356, cy, 'bad', 'stroke-dasharray="6 4"') + T(356, cy - 3, '⚡ crash', 'db-s', 'end', red);
            (cs && cs.clrs || []).forEach((c, k) => s += R(20, 338 + k * 19, 330, 17, 'bad', 5) + T(28, 351 + k * 19, `LSN ${c.lsn}  ${c.txt}`, 'db-m', 'start', 'style="font-size:11px"'));
            // pages
            const pages = cs ? cs.pages : plan ? plan.r.disk : run.mem;
            s += T(380, 24, plan ? 'pages ON DISK (being repaired)' : 'pages in the buffer pool', 'db-s', 'start');
            ['P1', 'P2', 'P3'].forEach((p, k) => {
              const y = 34 + k * 62, g = pages[p], hot = cs && cs.pg === p, d = run.disk[p];
              s += R(376, y, 324, 54, hot ? (cs.ph === 'Undo' ? 'bad' : cs.redo ? 'on' : 'alt') : '', 8);
              s += T(388, y + 22, p, 'db-b', 'start') + T(420, y + 22, Object.entries(g.v).map(([k2, v]) => `${k2}=${v}`).join('   '), 'db-m', 'start') + T(690, y + 22, `pageLSN ${g.lsn}`, 'db-s', 'end');
              s += T(388, y + 43, plan ? '' : `disk copy: ${Object.entries(d.v).map(([k2, v]) => `${k2}=${v}`).join(' ')} · LSN ${d.lsn}`, 'db-s', 'start');
            });
            // phases
            const ph = cs ? cs.ph : '';
            ['Analysis', 'Redo', 'Undo'].forEach((n, k) => { const x = 376 + k * 110, on = ph === n, past = cs && (['Analysis', 'Redo', 'Undo', 'Done'].indexOf(ph) > k); s += R(x, 228, 100, 30, on ? 'hot' : past ? 'full' : 'alt', 15) + T(x + 50, 248, n, on || past ? 'db-wb' : 'db-t'); if (k < 2) s += L(x + 100, 243, x + 110, 243); });
            s += R(376, 268, 324, 98, plan ? (cs && cs.done ? (plan.ok ? 'ok' : 'bad') : 'alt') : 'alt', 10);
            if (!plan) {
              s += T(390, 292, `WAL durable up to LSN ${run.flushed}`, 'db-b', 'start');
              s += T(390, 314, 'COMMIT and page flushes force the log.', 'db-s', 'start');
              s += T(390, 334, 'Records after the flush point die with RAM.', 'db-s', 'start');
              s += T(390, 354, 'Press ⚡ Crash & recover.', 'db-s', 'start');
            } else {
              const att = cs ? cs.att : {};
              s += T(390, 292, cs ? cs.msg : 'power back on: reading the WAL…', 'db-b', 'start', 'style="font-size:13px"');
              s += T(390, 316, 'tx table: ' + (Object.keys(att).map(t => `${t} ${att[t] === 'committed' ? '✓' : '✗?'}`).join('  ') || '—'), 'db-m', 'start');
              if (cs && cs.done) s += T(390, 342, plan.ok ? '✓ committed work kept, losers erased' : '✗ mismatch', 'db-b', 'start', plan.ok ? grn : red);
              else s += T(390, 342, `durable log ends at LSN ${plan.r.flushed}`, 'db-s', 'start');
            }
            api.svg(SVG(720, 404, s));
          };
          const stop = () => clearInterval(timer);
          const crash = () => {
            stop(); st.rec = recoverPlan(st.cut); st.rk = -1; draw(); api.refresh();
            timer = setInterval(() => { st.rk++; if (st.rk >= st.rec.steps.length - 1) { st.rk = st.rec.steps.length - 1; stop(); api.toast(st.rec.ok ? 'Recovered: <b>atomic and durable</b>' : 'Mismatch!'); } draw(); api.refresh(); }, 420);
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; stop(); st.cut = +g.dataset.id.slice(2) + 1; st.rec = null; st.rk = -1; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="crash">⚡ Crash &amp; recover</button><button class="sbtn" data-a="rnd">Random crash point</button><button class="sbtn" data-a="reset">Un-crash</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'crash') return crash(); stop(); if (a === 'rnd') { st.cut = 1 + Math.floor(Math.random() * EV.length); crash(); return; } st.rec = null; st.rk = -1; draw(); api.refresh(); });
          api.onLeave(stop);
          st.rec = null; st.rk = -1; draw();
        },
        code: st => {
          const ph = st.rec && st.rk >= 0 ? st.rec.steps[st.rk].ph : '';
          return { title: 'Recovery (simplified ARIES)', lines: [C('-- 1. Analysis: who won, who lost?'), K('for') + ' rec ' + K('in') + ' wal_from(checkpoint):', '    track tx status (BEGIN / COMMIT)', C('-- 2. Redo: repeat history'), K('for') + ' rec ' + K('in') + ' updates:', '    ' + K('if') + ' page(rec).pageLSN < rec.lsn:', '        apply(rec); page.pageLSN = rec.lsn', C('-- 3. Undo: roll back losers'), K('for') + ' rec ' + K('in') + ' reversed(loser updates):', '    restore before-image; log CLR'], hl: ph === 'Analysis' ? [1, 2] : ph === 'Redo' ? [4, 5, 6] : ph === 'Undo' ? [8, 9] : [] };
        },
        panel: st => {
          const p = st.rec; if (!p) { const r = runTo(st.cut); return { title: 'Before the crash', rows: [{ k: 'Events run', v: `${st.cut} / ${EV.length}` }, { k: 'WAL flushed to', v: r.flushed, hl: true }, { k: 'Log records in RAM only', v: r.log.filter(e => e.lsn > r.flushed).length }] }; }
          const sts = p.steps, cnt = ph => sts.filter((x, i) => i <= st.rk && x.ph === ph).length;
          return { title: 'Recovery', rows: [{ k: 'Records analysed', v: cnt('Analysis') }, { k: 'Redone', v: sts.filter((x, i) => i <= st.rk && x.redo).length, hl: true }, { k: 'Skipped (pageLSN ≥ LSN)', v: sts.filter((x, i) => i <= st.rk && x.ph === 'Redo' && !x.redo).length }, { k: 'Undone (CLRs)', v: cnt('Undo') }], foot: 'Try crashing just before T1\'s COMMIT, and just after it.' };
        },
      },
      // 4 ─────────────────────────────
      {
        title: 'Checkpoints shrink replay', tag: 'Play',
        body: `<p>Without help, redo would replay the WAL from the very beginning. A <b>checkpoint</b> writes every dirty page to disk and records "redo may start here", so older WAL can be recycled.</p>
               <p>Let the log grow, change the checkpoint interval, then crash and compare replay length against checkpoint I/O.</p>`,
        note: ['PostgreSQL defaults', '<code>checkpoint_timeout = 5min</code> and <code>max_wal_size = 1GB</code>: whichever comes first triggers a checkpoint, spread out by <code>checkpoint_completion_target = 0.9</code>.'],
        scene(api) {
          const st = api.st, c = st.ck; let timer = null;
          const IV = [0, 40, 120, 300], IVN = ['never', 'every 40', 'every 120', 'every 300'];
          const W = 640, N = 160;
          const tick = () => {
            if (c.crash) return;
            c.n++; c.dirty.add(Math.floor(Math.random() * 400));
            const iv = IV[c.iv];
            if (iv && c.n - c.last >= iv) { c.last = c.n; c.marks.push(c.n); c.io += c.dirty.size; c.dirty.clear(); }
            draw(); if (c.n % 5 === 0) api.refresh();
          };
          const draw = () => {
            const start = Math.max(0, c.n - N), xw = W / N, redoFrom = c.last;
            let s = T(40, 28, `write-ahead log  (each bar = one record, newest on the right)`, 'db-s', 'start');
            s += R(36, 40, W + 8, 90, 'alt', 8);
            for (let i = start; i < c.n; i++) { const x = 40 + (i - start) * xw, red2 = c.crash && i >= redoFrom; s += `<rect x="${x}" y="${red2 ? 52 : 60}" width="${Math.max(1, xw - 1)}" height="${red2 ? 66 : 50}" style="fill:${red2 ? 'var(--on)' : i < c.last ? 'var(--ink3)' : 'var(--accent)'}"/>`; }
            c.marks.filter(m => m > start).forEach(m => { const x = 40 + (m - start) * xw; s += L(x, 36, x, 134, 'bad') + T(x, 148, 'CKPT', 'db-s', 'middle', red); });
            if (c.crash) { s += T(676, 30, '⚡ crash', 'db-b', 'end', red); }
            const replay = c.n - c.last;
            // bars
            const bar = (y, label, v, max, cls, txt) => R(200, y, 440, 26, 'alt', 6) + R(200, y, Math.max(4, Math.min(440, 440 * v / max)), 26, cls, 6) + T(190, y + 18, label, 'db-b', 'end') + T(648, y + 18, txt, 'db-m', 'start');
            s += bar(180, 'Records to replay', replay, 600, 'hot', replay);
            s += bar(220, 'Pages written by ckpts', c.io, 2000, 'full', c.io);
            s += bar(260, 'Dirty pages now', c.dirty.size, 400, 'on', c.dirty.size);
            s += T(360, 320, c.crash ? `Recovery replays ${replay} records from the last checkpoint ${c.iv === 0 ? '(from the very start!)' : ''}` : `checkpoint ${IVN[c.iv]} records · log has ${c.n} records`, 'db-b', 'middle', c.crash ? '' : '');
            s += T(360, 342, 'Frequent checkpoints: short recovery, more page writes. Rare ones: the reverse.', 'db-s');
            api.svg(SVG(720, 400, s));
          };
          const start = () => { clearInterval(timer); timer = setInterval(tick, 60); };
          const o = api.overlay(`<span class="slider">checkpoint <input type="range" min="0" max="3" step="1" value="${c.iv}" data-s> <b data-l>${IVN[c.iv]}</b></span><button class="sbtn pri" data-a="crash">⚡ Crash</button><button class="sbtn" data-a="ck">CHECKPOINT now</button><button class="sbtn" data-a="reset">Restart</button>`, 'bottom');
          o.querySelector('[data-s]').oninput = e => { c.iv = +e.target.value; o.querySelector('[data-l]').textContent = IVN[c.iv]; draw(); };
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'crash') { c.crash = !c.crash; if (c.crash) api.toast(`Replay ${c.n - c.last} records`); }
            if (a === 'ck' && !c.crash) { c.last = c.n; c.marks.push(c.n); c.io += c.dirty.size; c.dirty.clear(); }
            if (a === 'reset') { Object.assign(c, { n: 0, last: 0, marks: [], io: 0, dirty: new Set(), crash: null }); }
            draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(timer));
          start(); draw();
        },
        code: st => ({ title: 'postgresql.conf', lines: [C('# a checkpoint happens when either limit is hit'), 'checkpoint_timeout = ' + N('5min'), 'max_wal_size = ' + N('1GB'), 'checkpoint_completion_target = ' + N('0.9'), '', C('# or by hand'), sql('CHECKPOINT;'), '', C('# what it does'), '1. note REDO point = current LSN', '2. write all dirty buffers, fsync', '3. log a checkpoint record', '4. recycle WAL older than REDO point'], hl: st.ck.crash ? [9] : [1, 2] }),
        panel: st => ({ title: 'Trade-off', rows: [{ k: 'Log records', v: st.ck.n }, { k: 'Last checkpoint at', v: st.ck.last, hl: true }, { k: 'Replay on crash', v: st.ck.n - st.ck.last }, { k: 'Checkpoint page writes', v: st.ck.io }], foot: 'After each checkpoint, PostgreSQL logs a full copy of each page on its first change (<code>full_page_writes</code>), the torn-page fix.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'fsync and group commit', tag: 'Play',
        body: `<p>Durability costs one <b>fsync</b> of the WAL per commit: about 0.1 ms on a datacenter NVMe with power-loss protection, about 8 ms on a spinning disk. Strictly one commit per fsync caps you at 1/latency.</p>
               <p><b>Group commit</b> lets one fsync cover every commit waiting at that moment. Add clients and watch the batches grow.</p>`,
        note: ['synchronous_commit = off', 'COMMIT returns before the fsync. Throughput soars, the database stays consistent, but a crash can lose up to <b>3 × wal_writer_delay</b> (600 ms by default) of acknowledged commits.'],
        scene(api) {
          const st = api.st, g = st.gc; let timer = null;
          const LAT = [0.1, 0.5, 1, 2, 8], LN = ['0.1 ms NVMe (PLP)', '0.5 ms', '1 ms SSD', '2 ms cloud disk', '8 ms HDD'];
          const CAP = 50000;
          const tps = () => g.mode === 2 ? CAP : Math.min(CAP, (g.mode === 1 ? g.cl : 1) * 1000 / LAT[g.lat]);
          const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : Math.round(n);
          const draw = () => {
            const ph = g.t % 10; // animation phase
            let s = T(30, 26, `${g.cl} client${g.cl > 1 ? 's' : ''}, each: COMMIT, wait, repeat`, 'db-s', 'start');
            const cols = 8;
            for (let i = 0; i < g.cl; i++) {
              const x = 46 + (i % cols) * 28, y = 50 + Math.floor(i / cols) * 28;
              const riding = g.mode === 1 ? ph < 6 : g.mode === 0 ? i === (Math.floor(g.t / 10) % g.cl) && ph < 6 : false;
              s += `<circle class="rc-dot ${g.mode === 2 ? 'q' : riding ? '' : 'w'}" cx="${x}" cy="${y}" r="10"/>`;
            }
            s += T(150, 300, g.mode === 0 ? 'one rides each fsync, rest queue' : g.mode === 1 ? 'all waiting commits ride together' : 'nobody waits for the disk', 'db-s');
            // WAL pipe
            s += R(290, 120, 150, 70, 'on', 12) + T(365, 150, 'WAL buffer', 'db-b') + T(365, 172, g.mode === 2 ? 'written every 200 ms' : 'one write + fsync', 'db-s');
            s += L(270, 155, 288, 155, 'acc', 'marker-end="url(#db-ara)"');
            const moving = g.mode !== 2 && ph < 6, bx = 450 + ph * 18;
            s += L(442, 155, 560, 155, moving ? 'flow' : '');
            if (moving) { const n = g.mode === 1 ? g.cl : 1; s += R(bx, 140, 40, 30, 'hot', 6) + T(bx + 20, 160, '×' + n, 'db-m'); }
            s += R(568, 110, 120, 90, 'dark', 12) + T(628, 145, 'disk', 'db-wb') + T(628, 168, LAT[g.lat] + ' ms / fsync', 'db-w', 'middle', 'style="font-size:11px"');
            // gauge
            const t = tps(), w = Math.max(6, 400 * Math.log10(Math.max(1, t)) / Math.log10(CAP));
            s += T(290, 236, 'commits per second', 'db-b', 'start') + R(290, 246, 400, 30, 'alt', 8) + R(290, 246, w, 30, g.mode === 2 ? 'hot' : 'full', 8) + T(296 + w, 266, fmt(t), 'db-b', 'start', w > 360 ? 'style="fill:#fff" transform="translate(-60 0)"' : '');
            s += T(290, 296, g.mode === 2 ? '⚠ last ~600 ms of commits can vanish on a crash' : g.mode === 1 ? `≈ ${g.cl} commits per fsync (idealised; CPU caps it)` : `≤ 1 / ${LAT[g.lat]} ms = ${fmt(1000 / LAT[g.lat])} per second, however many clients`, 'db-s', 'start', g.mode === 2 ? red : '');
            s += T(290, 316, 'log scale', 'db-s', 'start', 'style="font-size:9px"');
            api.svg(SVG(720, 400, s));
          };
          const o = api.overlay(`<button class="sbtn" data-m="0">1 fsync per commit</button><button class="sbtn" data-m="1">group commit</button><button class="sbtn" data-m="2">synchronous_commit=off</button>
            <span class="slider">clients <input type="range" min="1" max="64" value="${g.cl}" data-c> <b data-cl>${g.cl}</b></span><span class="slider">fsync <input type="range" min="0" max="4" value="${g.lat}" data-l> <b data-ll>${LN[g.lat]}</b></span>`, 'bottom');
          const sel = () => o.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('db-sel', +b.dataset.m === g.mode));
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; g.mode = +b.dataset.m; sel(); draw(); api.refresh(); });
          o.querySelector('[data-c]').oninput = e => { g.cl = +e.target.value; o.querySelector('[data-cl]').textContent = g.cl; draw(); api.refresh(); };
          o.querySelector('[data-l]').oninput = e => { g.lat = +e.target.value; o.querySelector('[data-ll]').textContent = LN[g.lat]; draw(); api.refresh(); };
          timer = setInterval(() => { g.t++; draw(); }, 110);
          api.onLeave(() => clearInterval(timer));
          sel(); draw();
        },
        code: st => ({ title: 'postgresql.conf', lines: [C('# never turn this off on real data'), 'fsync = ' + N('on'), 'wal_sync_method = ' + N('fdatasync') + '   ' + C('# Linux default'), '', C('# per-transaction choice!'), 'synchronous_commit = ' + N(st.gc.mode === 2 ? 'off' : 'on'), 'wal_writer_delay = ' + N('200ms'), '', C('# optional: wait a bit to gather a bigger group'), 'commit_delay = ' + N('0') + '        ' + C('# microseconds'), 'commit_siblings = ' + N('5')], hl: st.gc.mode === 2 ? [5, 6] : st.gc.mode === 1 ? [9, 10] : [1] }),
        panel: st => { const g = st.gc, LAT = [0.1, 0.5, 1, 2, 8]; return { title: 'Durability budget', rows: [{ k: 'fsync latency', v: LAT[g.lat] + ' ms' }, { k: 'Commits per fsync', v: g.mode === 1 ? g.cl : g.mode === 0 ? 1 : '—', hl: true }, { k: 'Commit waits for disk?', v: g.mode === 2 ? 'no' : 'yes' }, { k: 'Crash can lose acked commits?', v: g.mode === 2 ? 'yes (~600 ms)' : 'no' }], foot: 'Consumer drives that lie about flushing (volatile write cache) make fsync fast and durability fake.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'The WAL is the database', tag: 'Deep dive',
        body: `<p>Since the WAL describes <b>every</b> change, base backup + WAL = any past moment. Archive each 16 MB segment (<code>archive_command</code>), take a <b>pg_basebackup</b>, and you get <b>point-in-time recovery</b>.</p>
               <p>Someone ran <code>DROP TABLE orders</code> at 10:42. Drag the recovery target and replay.</p>`,
        note: ['Same stream, other uses', 'Ship those WAL bytes live to another server and it replays them as you write: <b>streaming replication</b>, next lesson. Logical decoding of the WAL powers change-data-capture tools like Debezium.'],
        scene(api) {
          const st = api.st; let timer = null;
          const X = m => 50 + m * 5; // 0..120 min → 50..650
          const replay = upto => { const s = { orders: [], users: ['ana'] }; PITR.forEach(([m, , , f]) => { if (f && m <= upto) f(s); }); return s; };
          const draw = () => {
            const tgt = st.pt, cur = st.pr === null ? tgt : st.pr, db = replay(cur);
            let s = T(50, 26, 'time →', 'db-s', 'start');
            s += L(X(0), 60, X(120), 60, '', 'stroke-width="3"');
            for (let m = 0; m <= 120; m += 30) s += L(X(m), 54, X(m), 66) + T(X(m), 82, clock(m), 'db-s');
            PITR.forEach(([m, k, txt], i) => { const y = 100 + i * 22, x = X(m); s += L(x, 60, x, y - 12, 'thin') + `<circle cx="${x}" cy="60" r="6" style="fill:${k === 'drop' ? 'var(--bad)' : k === 'base' ? 'var(--ink)' : 'var(--accent)'}"/>` + T(x + 6, y - 2, `${clock(m)} ${txt}`, 'db-m', m > 80 ? 'end' : 'start', k === 'drop' ? red : m <= cur ? '' : 'opacity=".45"'); });
            // segments
            for (let i = 0; i < 6; i++) { const x0 = X(i * 20), on = i * 20 < cur; s += R(x0 + 1, 262, 98, 26, on ? 'acc' : 'alt', 4) + T(x0 + 50, 279, '0000000100…0' + (i + 1), 'db-s'); }
            s += T(50, 254, 'archived WAL segments (16 MB each)', 'db-s', 'start');
            // target marker
            s += L(X(tgt), 40, X(tgt), 296, 'on', 'stroke-dasharray="5 3"') + R(X(tgt) - 42, 32, 84, 18, 'hot', 9) + T(X(tgt), 45, 'target ' + clock(tgt), 'db-m');
            if (st.pr !== null) s += L(X(0), 60, X(cur), 60, 'acc', 'stroke-width="6"');
            // restored db
            s += R(50, 306, 600, 64, db.orders ? 'ok' : 'bad', 10);
            s += T(64, 328, `restored at ${clock(cur)}:`, 'db-b', 'start') + T(64, 352, db.orders ? `orders = { ${db.orders.join(', ') || 'empty'} }` : 'orders: relation "orders" does not exist', 'db-m', 'start') + T(636, 352, `users = { ${db.users.join(', ')} }`, 'db-m', 'end');
            api.svg(SVG(700, 404, s));
          };
          const o = api.overlay(`<span class="slider">recovery_target_time <input class="rc-range" type="range" min="0" max="120" value="${st.pt}" data-t> <b data-tl>${clock(st.pt)}</b></span><button class="sbtn pri" data-a="go">▶ Restore + replay</button>`, 'bottom');
          o.querySelector('[data-t]').oninput = e => { st.pt = +e.target.value; st.pr = null; clearInterval(timer); o.querySelector('[data-tl]').textContent = clock(st.pt); draw(); api.refresh(); };
          o.querySelector('[data-a]').onclick = () => { clearInterval(timer); st.pr = 0; timer = setInterval(() => { st.pr = Math.min(st.pt, st.pr + 3); if (st.pr >= st.pt) { clearInterval(timer); st.pr = null; api.toast(replay(st.pt).orders ? 'Recovered with <b>orders</b> intact' : 'Too late: the DROP was replayed too'); } draw(); api.refresh(); }, 40); };
          api.onLeave(() => clearInterval(timer));
          st.pr = null; draw();
        },
        code: st => ({ title: 'Continuous archiving + PITR', lines: [C('# postgresql.conf on the primary'), 'wal_level = ' + N('replica'), 'archive_mode = ' + N('on'), "archive_command = " + S("'cp %p /archive/%f'"), '', C('# nightly base backup'), '$ pg_basebackup -D /backup/base -X stream', '', C('# restore: copy base, then set'), "restore_command = " + S("'cp /archive/%f %p'"), "recovery_target_time = " + S(`'2026-12-05 ${clock(st.pt)}:00'`), '$ touch recovery.signal && pg_ctl start'], hl: [10] }),
        panel: st => ({ title: 'Replay', rows: [{ k: 'Target', v: clock(st.pt), hl: true }, { k: 'Segments replayed', v: Math.min(6, Math.ceil(st.pt / 20)) }, { k: 'orders table', v: st.pt >= 102 ? 'dropped' : 'exists' }], foot: 'Pick 10:41 to stop just before the accident.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Click through the life of one commit, from <code>UPDATE</code> to recycled log. Next: copying that WAL to other machines in <a href="index.html#/scaling">Replication &amp; Sharding</a>.</p>`,
        scene(api) {
          const st = api.st;
          const ST = [['UPDATE', 'change page in RAM,log record in WAL buffer'], ['COMMIT', 'fsync WAL to commit LSN,(shared by a group)'], ['ack', 'client hears COMMIT:,now it is durable'], ['checkpoint', 'dirty page written,later, lazily'], ['recycle', 'WAL before the REDO,point is reused'], ['crash?', 'redo from last checkpoint,undo losers']];
          const draw = () => {
            let s = '';
            ST.forEach(([n, d], i) => {
              const x = 30 + (i % 3) * 225, y = 50 + Math.floor(i / 3) * 150, on = i <= st.life;
              s += `<g data-id="l${i}">` + R(x, y, 200, 110, on ? (i === st.life ? 'on' : 'acc') : 'alt', 14) + T(x + 100, y + 42, `${i + 1}. ${n}`, 'db-h') + T(x + 100, y + 70, d.split(',')[0], 'db-s') + T(x + 100, y + 88, d.split(',')[1] || '', 'db-s') + '</g>';
              if (i % 3 < 2) s += L(x + 202, y + 55, x + 222, y + 55, on ? 'acc' : '', 'marker-end="url(#db-ar)"');
            });
            api.svg(SVG(720, 360, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.life = +g.dataset.id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Remember', lines: [C('-- the WAL rule'), 'log(change) ' + K('before') + ' page(change)', C('-- commit rule'), 'fsync(log up to commit) ' + K('before') + ' ack', C('-- redo test'), K('if') + ' pageLSN < rec.lsn: apply', C('-- checkpoints bound the replay')], hl: [[1], [3], [3], [1], [6], [5]][st.life] }),
        quiz: [
          { q: 'What must reach disk before a dirty page may overwrite its old version?', o: ['The whole transaction\'s pages', 'The WAL, up to that page\'s pageLSN', 'A checkpoint record', 'Nothing, pages go first'], a: 1, why: 'The WAL rule: log records describing the change are durable before the page, so redo/undo is always possible.' },
          { q: 'During redo, a record has LSN 50 but the page on disk has pageLSN 70. What happens?', o: ['Apply it again', 'Skip it: the page already contains that change', 'Undo it', 'Recovery fails'], a: 1, why: 'pageLSN ≥ LSN means the change (and later ones) were already written to that page.' },
          { q: 'Why does group commit raise throughput?', o: ['It skips fsync', 'One fsync makes many waiting commits durable at once', 'It compresses the WAL', 'It writes pages instead of the log'], a: 1, why: 'Commits that arrive during a flush share the next one, so throughput scales with concurrency instead of 1 / fsync latency.' },
        ],
      },
    ],
  });
})();
