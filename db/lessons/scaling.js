// Databases course · Replication & Sharding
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
  if (!document.getElementById('sc-css')) {
    const css = document.createElement('style'); css.id = 'sc-css';
    css.textContent = `svg .sc-dot{fill:var(--on);stroke:var(--panel);stroke-width:2} svg .sc-dot.acc{fill:var(--accent)} svg .sc-dot.bad{fill:var(--bad)}
      svg .sc-node{cursor:pointer} svg .sc-dead{opacity:.35}`;
    document.head.appendChild(css);
  }
  const { SVG, R, T, L, K, C, N, S, sql } = DBK;
  const red = 'style="fill:var(--bad)"', grn = 'style="fill:#3fa34d"';
  // a real integer hash (32-bit murmur3 finaliser) for hash sharding
  const hash32 = x => { x = x >>> 0; x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return x >>> 0; };
  const lsnStr = n => '0/' + (0x3000000 + n * 0x58).toString(16).toUpperCase();

  // node drawing
  const node = (x, y, w, h, title, sub, cls = '', id = '') => `<g ${id ? `data-id="${id}"` : ''}>` + R(x, y, w, h, cls, 12) + T(x + w / 2, y + 24, title, cls === 'dark' ? 'db-wb' : 'db-b') + T(x + w / 2, y + 44, sub, cls === 'dark' ? 'db-w' : 'db-s', 'middle', cls === 'dark' ? 'style="font-size:11px"' : '') + '</g>';

  Course.register({
    id: 'scaling',
    state: () => ({
      rp: { lsn: 0, rows: [], slow: false, msgs: [], rep: [{ lsn: 0, rows: [] }, { lsn: 0, rows: [] }] },
      sy: { mode: 0, rtt: 1, vt: 0, tx: [], next: 0, killed: null, hic: 0 },
      ry: { lag: 1, fix: false, t: -1, run: false },
      fo: { ph: 0, fence: true, back: false },
      sh: { mode: 'range', wl: 'seq', next: 700, recent: [], tot: [0, 0, 0, 0], last: null },
      xq: { q: 0, n: 4, lat: [], hist: [] },
      cr: { dead: [], leader: [0, 1, 2, 3, 4, 0], w: -1 },
      lvl: 0,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Ship the WAL to replicas', tag: 'Play',
        body: `<p>One server is one point of failure. Remember the <a href="index.html#/recovery">WAL</a>: it already describes every change. <b>Streaming replication</b> sends those WAL records, live, to <b>replicas</b> (standbys) that replay them, like a crash recovery that never ends.</p>
               <p>Insert rows on the primary and watch them flow.</p>`,
        note: ['Physical vs logical', 'PostgreSQL streaming replication copies the WAL byte-for-byte, so replicas are exact copies. <b>Logical replication</b> sends row changes instead, so it can copy just some tables or cross major versions.'],
        scene(api) {
          const st = api.st, r = st.rp; let timer = null;
          const NAMES = ['ada', 'bo', 'cy', 'di', 'ed', 'flo', 'gus', 'hal', 'ivy', 'jo', 'kai', 'liv'];
          const P = [[230, 175], [500, 95], [500, 255]]; // anchors
          const draw = () => {
            let s = '';
            [1, 2].forEach(k => { s += L(P[0][0] + 10, 200, P[k][0] - 10, P[k][1] + 25, r.slow && k === 2 ? 'bad' : 'acc', 'stroke-dasharray="2 0"'); });
            s += T(370, 120, 'WAL stream', 'db-s') + (r.slow ? T(370, 288, 'slow link (200 ms)', 'db-s', 'middle', red) : T(370, 288, 'WAL stream', 'db-s'));
            const tbl = (x, y, rows) => rows.slice(-4).map((v, i) => R(x + 14, y + 56 + i * 20, 152, 18, i % 2 ? 'alt' : '', 3) + T(x + 22, y + 69 + i * 20, `id ${v[0]}  ${v[1]}`, 'db-m', 'start', 'style="font-size:11px"')).join('');
            s += R(40, 120, 190, 150, 'on', 14) + T(135, 144, 'PRIMARY', 'db-b') + T(135, 162, `LSN ${lsnStr(r.lsn)}`, 'db-s') + tbl(45, 110, r.rows);
            r.rep.forEach((rp, k) => { const [x, y] = [P[k + 1][0], P[k + 1][1] - 50]; const behind = r.lsn - rp.lsn; s += R(x, y, 190, 150, behind ? 'alt' : 'acc', 14) + T(x + 95, y + 24, `REPLICA ${k + 1}`, 'db-b') + T(x + 95, y + 42, `replayed ${lsnStr(rp.lsn)}`, 'db-s') + tbl(x + 5, y - 10, rp.rows) + (behind ? T(x + 95, y + 140, `${behind} record${behind > 1 ? 's' : ''} behind`, 'db-s', 'middle', red) : ''); });
            r.msgs.forEach(m => { const [a, b] = [[P[0][0] + 10, 200], [P[m.to + 1][0] - 10, P[m.to + 1][1] + 25]], f = Math.min(1, m.p); s += `<circle class="sc-dot" cx="${a[0] + (b[0] - a[0]) * f}" cy="${a[1] + (b[1] - a[1]) * f}" r="8"/>`; });
            s += T(360, 360, 'Replicas are read-only copies: they accept SELECT, refuse writes.', 'db-s');
            api.svg(SVG(720, 400, s));
          };
          const ins = () => { r.lsn++; const row = [r.lsn, NAMES[(r.lsn - 1) % NAMES.length]]; r.rows.push(row); [0, 1].forEach(k => r.msgs.push({ to: k, p: 0, sp: k === 1 && r.slow ? 0.02 : 0.08, lsn: r.lsn, row })); };
          const tick = () => {
            if (!r.msgs.length) return;
            r.msgs.forEach(m => { m.p += m.sp; if (m.p >= 1) { const rp = r.rep[m.to]; rp.lsn = Math.max(rp.lsn, m.lsn); rp.rows.push(m.row); } });
            r.msgs = r.msgs.filter(m => m.p < 1); draw(); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="ins">INSERT row</button><button class="sbtn" data-a="burst">Burst ×5</button><button class="sbtn" data-a="slow">Slow link to replica 2</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'ins') ins();
            if (a === 'burst') { let n = 0; const iv = setInterval(() => { ins(); if (++n >= 5) clearInterval(iv); }, 150); api.onLeave(() => clearInterval(iv)); }
            if (a === 'slow') { r.slow = !r.slow; b.classList.toggle('db-sel', r.slow); }
            if (a === 'reset') { Object.assign(r, { lsn: 0, rows: [], msgs: [], rep: [{ lsn: 0, rows: [] }, { lsn: 0, rows: [] }] }); }
            draw(); api.refresh();
          });
          o.querySelector('[data-a=slow]').classList.toggle('db-sel', r.slow);
          timer = setInterval(tick, 40);
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: 'Set up a streaming replica', lines: [C('# on the primary (postgresql.conf)'), 'wal_level = ' + N('replica'), 'max_wal_senders = ' + N('10'), '', C('# clone it and start streaming'), '$ pg_basebackup -h primary -D /data -R', C('#   -R writes primary_conninfo + standby.signal'), '', C('-- watch the replicas from the primary'), sql('SELECT client_addr, sent_lsn, replay_lsn,'), sql('       replay_lag FROM pg_stat_replication;')], hl: st.rp.msgs.length ? [9, 10] : [5] }),
        panel: st => ({ title: 'pg_stat_replication', rows: [{ k: 'primary current LSN', v: lsnStr(st.rp.lsn), hl: true }, ...st.rp.rep.map((x, k) => ({ k: `replica ${k + 1} replay_lsn`, sub: st.rp.lsn - x.lsn ? `${st.rp.lsn - x.lsn} behind` : 'caught up', v: lsnStr(x.lsn) }))], foot: 'LSNs here advance by the size of each WAL record.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Sync or async?', tag: 'Play',
        body: `<p><b>Asynchronous</b>: COMMIT returns once the primary's own WAL is flushed; the replica catches up a moment later. <b>Synchronous</b>: COMMIT also waits for a replica to confirm, adding a network round trip.</p>
               <p>Pick a mode and distance, then <b>kill the primary</b>. Red commits were acknowledged to a client and are now gone.</p>`,
        note: ['The trade-off', 'Synchronous replication across continents adds ~70 ms to every commit. That is why many setups run sync to a replica in a nearby zone and async to a far one.'],
        scene(api) {
          const st = api.st, y = st.sy; let timer = null;
          const RTT = [0.5, 2, 70], RN = ['same zone · 0.5 ms', 'other zone · 2 ms', 'other continent · 70 ms'], MODES = ['async', 'sync (on)', 'remote_apply'];
          const WIN = 300, X0 = 60, XW = 620;
          const mk = t => { const ow = RTT[y.rtt] / 2 + y.hic; const flush = 1; const arrive = t + flush + ow; const ack = y.mode === 0 ? t + flush : arrive + 1 + (y.mode === 2 ? 0.5 : 0) + RTT[y.rtt] / 2; return { t, ack, arrive }; };
          const draw = () => {
            const now = y.killed ?? y.vt, t0 = now - WIN, X = t => X0 + (t - t0) / WIN * XW;
            let s = T(X0, 30, 'time →  (slow motion)', 'db-s', 'start');
            s += R(X0 - 50, 50, XW + 60, 60, 'on', 10) + T(X0 - 40, 85, 'primary', 'db-b', 'start') + R(X0 - 50, 190, XW + 60, 60, 'acc', 10) + T(X0 - 40, 225, 'replica', 'db-b', 'start');
            let lost = 0;
            y.tx.forEach(x => {
              if (x.ack < t0 - 20 && x.arrive < t0 - 20) return;
              const acked = x.ack <= now, arrived = x.arrive <= now, isLost = y.killed != null && acked && !arrived;
              if (isLost) lost++;
              const xs = X(x.t + 1), xa = X(Math.min(x.arrive, now));
              if (xs > X0 - 50) {
                s += L(xs, 110, xa, arrived ? 190 : 110 + 80 * Math.min(1, (now - x.t - 1) / Math.max(0.01, x.arrive - x.t - 1)), isLost ? 'bad' : 'thin', 'style="stroke-width:1.5"');
                if (arrived) s += `<circle class="sc-dot acc" cx="${xa}" cy="190" r="5"/>`;
                if (y.mode && arrived) { const xk = X(Math.min(x.ack, now)); s += L(xa, 190, xk, acked ? 110 : 190 - 80 * Math.min(1, (now - x.arrive) / (x.ack - x.arrive)), 'thin', 'style="stroke-width:1.5;stroke-dasharray:3 3"'); }
              }
              if (acked && X(x.ack) > X0 - 50) s += `<circle class="sc-dot ${isLost ? 'bad' : ''}" cx="${X(x.ack)}" cy="110" r="6"/>`;
            });
            if (y.killed != null) s += L(X(now), 40, X(now), 262, 'bad', 'stroke-width="3"') + T(X(now) - 6, 44, '💥 primary dies', 'db-b', 'end', red);
            const lat = mk(0).ack;
            s += T(X0, 290, '● = COMMIT acknowledged to the client', 'db-s', 'start') + T(X0 + 300, 290, '● on replica lane = WAL received', 'db-s', 'start');
            s += R(X0 - 50, 304, XW + 60, 58, y.killed != null ? (lost ? 'bad' : 'ok') : 'alt', 10);
            s += T(X0 - 36, 328, `commit latency ≈ ${lat.toFixed(1)} ms`, 'db-b', 'start') + T(X0 + XW - 6, 328, `mode: ${MODES[y.mode]}`, 'db-m', 'end');
            s += T(X0 - 36, 350, y.killed != null ? (lost ? `✗ ${lost} acknowledged commit${lost > 1 ? 's' : ''} LOST on failover` : '✓ replica has every acknowledged commit: zero loss') : y.hic ? 'replica is lagging 40 ms (network hiccup)' : 'commits flowing…', 'db-t', 'start', y.killed != null ? (lost ? red : grn) : '');
            api.svg(SVG(720, 450, s));
          };
          const tick = () => {
            if (y.killed != null) return;
            y.vt += 2;
            while (y.next <= y.vt) { y.tx.push(mk(y.next)); y.next += 12; }
            y.tx = y.tx.filter(x => x.ack > y.vt - WIN - 30 || x.arrive > y.vt - WIN - 30);
            draw();
          };
          const o = api.overlay(MODES.map((m, i) => `<button class="sbtn db-chip" data-m="${i}">${m}</button>`).join('') + `<button class="sbtn db-chip" data-a="hic">hiccup +40 ms</button><button class="sbtn pri" data-a="kill">💥 Kill primary</button><span class="slider">distance <input type="range" min="0" max="2" value="${y.rtt}" data-r> <b data-rl>${RN[y.rtt]}</b></span>`, 'bottom');
          const sel = () => o.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('db-sel', +b.dataset.m === y.mode));
          const restart = () => { y.killed = null; y.tx = []; y.next = y.vt; };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { y.mode = +b.dataset.m; sel(); restart(); }
            if (b.dataset.a === 'kill') { if (y.killed != null) { restart(); b.textContent = '💥 Kill primary'; } else { y.killed = y.vt; b.textContent = '↺ Restart'; } }
            if (b.dataset.a === 'hic') { y.hic = y.hic ? 0 : 40; b.classList.toggle('db-sel', !!y.hic); restart(); }
            draw(); api.refresh();
          });
          o.querySelector('[data-r]').oninput = e => { y.rtt = +e.target.value; o.querySelector('[data-rl]').textContent = RN[y.rtt]; restart(); draw(); api.refresh(); };
          y.killed = null; sel(); o.querySelector('[data-a=hic]').classList.toggle('db-sel', !!y.hic);
          timer = setInterval(tick, 40);
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: 'postgresql.conf (primary)', lines: [C('# empty = every replica is async'), "synchronous_standby_names = " + S(st.sy.mode ? "'FIRST 1 (replica1)'" : "''"), '', C('# what COMMIT waits for'), 'synchronous_commit = ' + N(['local', 'on', 'remote_apply'][st.sy.mode]), C('#  local        : my own WAL fsync'), C('#  remote_write : replica got it (in OS cache)'), C('#  on           : replica flushed it to disk'), C('#  remote_apply : replica replayed it (visible)')], hl: [1, 4, [5, 7, 8][st.sy.mode]] }),
        panel: st => { const RTT = [0.5, 2, 70]; return { title: 'Durability vs speed', rows: [{ k: 'Round trip', v: RTT[st.sy.rtt] + ' ms' }, { k: 'Commit waits for replica?', v: st.sy.mode ? 'yes' : 'no', hl: true }, { k: 'Can failover lose commits?', v: st.sy.mode ? 'no' : 'yes' }, { k: 'One client\'s max commits/s', v: Math.round(1000 / (1 + (st.sy.mode ? RTT[st.sy.rtt] + 1 + (st.sy.mode === 2 ? .5 : 0) : 0))) }], foot: 'Assumes ~1 ms local fsync. Many concurrent clients can still share fsyncs (group commit).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Read replicas and lag', tag: 'Play',
        body: `<p>Replicas can serve <b>reads</b>, so one primary plus five replicas handles far more SELECTs. The catch is <b>replication lag</b>: a replica shows the past.</p>
               <p>Save a new name, then the page reloads from a replica. With enough lag, your own change "disappears": a <b>read-your-writes</b> violation. Then turn on the fix.</p>`,
        note: ['Fixes', 'Send a user\'s reads to the primary for a few seconds after they write, or remember their commit LSN and only read from a replica whose <code>pg_last_wal_replay_lsn()</code> has passed it.'],
        scene(api) {
          const st = api.st, q = st.ry; let timer = null;
          const LAGS = [10, 300, 1500], LN = ['10 ms', '300 ms', '1.5 s'];
          const WR = 400, RD = WR + 200; // write lands at 400 ms, reload reads at 600 ms
          const draw = () => {
            const t = q.t, lag = LAGS[q.lag], repAt = WR + lag, waitRead = q.fix ? Math.max(RD, repAt) : RD;
            const prim = t >= WR ? 'Annie' : 'Ann', rep = t >= repAt ? 'Annie' : 'Ann';
            let s = '';
            s += R(30, 150, 140, 100, 'alt', 14) + T(100, 186, '🧑 browser', 'db-b') + T(100, 210, t < 0 ? 'name: Ann' : t < waitRead ? (t < WR ? 'saving…' : 'reloading…') : '', 'db-s');
            const shown = t >= waitRead ? (q.fix || waitRead >= repAt ? 'Annie' : 'Ann') : null;
            if (shown) s += T(100, 230, `shows "${shown}"`, 'db-b', 'middle', shown === 'Annie' ? grn : red);
            s += node(320, 40, 170, 80, 'PRIMARY', `name = '${prim}'`, 'on') + node(320, 280, 170, 80, 'REPLICA', `name = '${rep}'`, rep === 'Annie' ? 'acc' : 'alt');
            // arrows
            s += L(170, 180, 318, 90, t >= 0 && t < WR + 100 ? 'flow' : '', 'marker-end="url(#db-ar)"') + T(220, 118, 'UPDATE', 'db-s', 'middle');
            s += L(405, 122, 405, 278, t >= WR && t < repAt ? 'flow' : 'acc', 'marker-end="url(#db-ara)"') + T(415, 200, `WAL · lag ${LN[q.lag]}`, 'db-s', 'start');
            const readTo = q.fix && repAt > RD ? 'primary' : 'replica';
            if (t >= RD) s += L(170, 225, 318, readTo === 'primary' ? 100 : 320, t < waitRead + 200 ? 'flow' : 'acc', 'marker-end="url(#db-ara)"') + T(240, readTo === 'primary' ? 150 : 296, 'SELECT', 'db-s', 'middle');
            // time bar
            const TX = ms => 520 + Math.min(1, ms / 2000) * 170;
            s += T(520, 160, 'timeline (ms)', 'db-s', 'start') + L(520, 180, 690, 180) + L(TX(WR), 172, TX(WR), 188, 'on') + T(TX(WR), 204, 'commit', 'db-s') + L(TX(RD), 172, TX(RD), 188, 'acc') + T(TX(RD), 222, 'read', 'db-s') + L(TX(repAt), 172, TX(repAt), 188, 'bad') + T(TX(repAt), 240, 'replica', 'db-s');
            if (t >= 0) s += `<circle cx="${TX(Math.min(t, 2000))}" cy="180" r="5" style="fill:var(--ink)"/>`;
            if (t >= waitRead && !q.run) s += R(510, 268, 190, 70, shown === 'Annie' ? 'ok' : 'bad', 10) + T(605, 296, shown === 'Annie' ? '✓ sees own write' : '✗ "my edit vanished?"', 'db-b') + T(605, 318, q.fix ? (readTo === 'primary' ? 'routed to primary' : 'replica already caught up') : shown === 'Annie' ? 'replica had caught up' : 'stale replica read', 'db-s');
            api.svg(SVG(720, 390, s));
          };
          const go = () => { clearInterval(timer); q.t = 0; q.run = true; const end = Math.max(RD, WR + LAGS[q.lag]) + 400; timer = setInterval(() => { q.t += 30; if (q.t >= end) { clearInterval(timer); q.run = false; } draw(); api.refresh(); }, 30); };
          const o = api.overlay(`<button class="sbtn pri" data-a="go">Save name "Annie" &amp; reload</button><span class="slider">lag <input type="range" min="0" max="2" value="${q.lag}" data-l> <b data-ll>${LN[q.lag]}</b></span><button class="sbtn" data-a="fix">read-your-writes fix</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'go') go(); if (b.dataset.a === 'fix') { q.fix = !q.fix; b.classList.toggle('db-sel', q.fix); q.t = -1; clearInterval(timer); q.run = false; } draw(); api.refresh(); });
          o.querySelector('[data-a=fix]').classList.toggle('db-sel', q.fix);
          o.querySelector('[data-l]').oninput = e => { q.lag = +e.target.value; o.querySelector('[data-ll]').textContent = LN[q.lag]; q.t = -1; clearInterval(timer); q.run = false; draw(); api.refresh(); };
          api.onLeave(() => clearInterval(timer));
          q.t = -1; q.run = false; draw();
        },
        code: st => ({ title: 'App-side routing', lines: [sql("UPDATE users SET name = 'Annie' WHERE id = 7;"), sql('SELECT pg_current_wal_lsn();  -- e.g. 0/3A1F2C8'), '', C('-- later, on a replica:'), sql('SELECT pg_last_wal_replay_lsn() >= ' + "'0/3A1F2C8'" + ';'), C('-- true  → safe to read here'), C('-- false → wait, or read from the primary'), '', sql('SELECT name FROM users WHERE id = 7;')], hl: st.ry.fix ? [4, 5, 6] : st.ry.t >= 600 ? [8] : [0] }),
        panel: st => ({ title: 'Lag', rows: [{ k: 'Replication lag', v: ['10 ms', '300 ms', '1.5 s'][st.ry.lag], hl: true }, { k: 'Reload reads after', v: '200 ms' }, { k: 'Fix', v: st.ry.fix ? 'on' : 'off' }], foot: 'Monitor it with <code>replay_lag</code> in <code>pg_stat_replication</code>.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Failover', tag: 'Play',
        body: `<p>When the primary dies, something must notice, pick the replica with the <b>most WAL</b>, <b>promote</b> it, and repoint the other replica and the clients. Tools like Patroni automate this.</p>
               <p>Kill the primary, watch the steps, then let the old primary come back with and without <b>fencing</b>.</p>`,
        note: ['Split brain', 'If the old primary wakes up still believing it is primary, two servers accept writes and the data forks. Fencing (STONITH, revoking its lease) prevents it; <code>pg_rewind</code> then turns it into a replica.'],
        scene(api) {
          const st = api.st, f = st.fo; let timer = null;
          const PH = ['healthy: heartbeats every second', 'heartbeat missed (1/3)', 'heartbeat missed (2/3)', 'heartbeat missed (3/3): primary declared dead', 'compare replicas: A at 0/3000A28, B at 0/3000910', 'promote A: SELECT pg_promote();  timeline 2', 'B now follows A; clients repointed', 'failover complete'];
          const draw = () => {
            const p = f.ph, dead = p >= 1, aPrim = p >= 5;
            let s = '';
            s += node(40, 40, 140, 70, '👥 clients', aPrim && p >= 6 ? '→ A' : '→ old primary', 'alt');
            s += node(290, 30, 170, 80, aPrim ? 'old primary' : 'PRIMARY', dead ? (f.back ? (f.fence ? 'fenced → replica' : 'PRIMARY again?!') : '💀 down') : 'LSN 0/3000A28', dead ? (f.back && !f.fence ? 'badf' : 'ghost') : 'on');
            s += node(160, 230, 170, 80, aPrim ? 'A · PRIMARY' : 'replica A', 'LSN 0/3000A28', aPrim ? 'on' : p === 4 ? 'ok' : 'acc');
            s += node(420, 230, 170, 80, 'replica B', 'LSN 0/3000910', 'acc');
            s += node(560, 40, 130, 70, 'monitor', p >= 1 && p <= 3 ? `misses: ${p}` : p >= 4 && p < 7 ? 'electing…' : 'watching', p >= 1 && p <= 3 ? 'bad' : 'alt');
            // links
            s += L(180, 75, 288, 70, p >= 6 ? 'thin' : dead ? 'bad' : 'acc', 'marker-end="url(#db-ar)"');
            if (p >= 6) s += `<path d="M110 112 C 110 180, 200 190, 236 228" class="db-l acc" marker-end="url(#db-ara)"/>`;
            if (!aPrim) { s += L(345, 112, 260, 228, dead ? 'thin' : 'acc') + L(405, 112, 490, 228, dead ? 'thin' : 'acc'); }
            else if (p >= 6) s += L(332, 270, 418, 270, 'flow');
            s += L(558, 75, 462, 70, p === 0 ? 'acc' : 'bad', 'stroke-dasharray="4 4"');
            if (f.back && !f.fence && p >= 7) s += L(180, 66, 288, 56, 'bad', 'marker-end="url(#db-arb)"') + T(234, 50, 'some clients', 'db-s', 'middle', red);
            s += R(40, 330, 650, 40, p >= 7 ? (f.back && !f.fence ? 'bad' : 'ok') : p ? 'on' : 'alt', 10) + T(365, 355, f.back && p >= 7 ? (f.fence ? 'old primary was fenced, then rewound into a replica of A ✓' : '✗ SPLIT BRAIN: two primaries accepting different writes') : PH[p], 'db-b');
            api.svg(SVG(720, 390, s));
          };
          const run = () => { clearInterval(timer); f.ph = 1; f.back = false; timer = setInterval(() => { f.ph++; if (f.ph >= 7) { f.ph = 7; clearInterval(timer); api.toast('New primary in a few seconds'); } draw(); api.refresh(); }, 850); };
          const o = api.overlay(`<button class="sbtn pri" data-a="kill">💥 Kill primary</button><button class="sbtn" data-a="back">Old primary comes back</button><button class="sbtn" data-a="fence">fencing</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          const sel = () => o.querySelector('[data-a=fence]').classList.toggle('db-sel', f.fence);
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'kill') run();
            if (a === 'back') { if (f.ph < 7) return api.toast('Finish a failover first'); f.back = true; api.toast(f.fence ? 'Fenced: it cannot take writes' : '⚠ Two primaries!'); }
            if (a === 'fence') { f.fence = !f.fence; sel(); }
            if (a === 'reset') { clearInterval(timer); f.ph = 0; f.back = false; }
            draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(timer));
          sel(); draw();
        },
        code: st => ({ title: 'What the failover tool runs', lines: [C('# 1. detect: N missed heartbeats (or a lost lease)'), C('# 2. choose the replica with the highest LSN'), sql('SELECT pg_last_wal_receive_lsn();  -- on each'), C('# 3. promote it'), sql('SELECT pg_promote();'), C('# 4. repoint the rest + the clients (DNS/VIP/proxy)'), "primary_conninfo = " + S("'host=A ...'"), C('# 5. old primary: fence, then'), '$ pg_rewind --target-pgdata=/data --source-server=A'], hl: [[], [0], [0], [0], [1, 2], [3, 4], [5, 6], [7, 8]][st.fo.ph] }),
        panel: st => ({ title: 'Failover', rows: [{ k: 'Phase', v: `${st.fo.ph} / 7`, hl: true }, { k: 'Fencing', v: st.fo.fence ? 'on' : 'off' }, { k: 'Primary', v: st.fo.ph >= 5 ? 'A' : st.fo.ph ? 'none!' : 'original' }], foot: 'With async replication, commits that A acknowledged but never shipped to the promoted replica B are lost; pg_rewind discards them from A.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Sharding: range or hash', tag: 'Play',
        body: `<p>Replicas multiply <b>reads</b>, but every write still hits one primary. <b>Sharding</b> splits the rows across several primaries by a <b>shard key</b>.</p>
               <p><b>Range</b> sharding keeps neighbouring keys together; <b>hash</b> sharding scatters them. Stream new sign-ups with ever-increasing ids and find the <b>hotspot</b>.</p>`,
        note: ['Who uses what', 'Range: Bigtable, HBase, CockroachDB (ranges split automatically when they grow). Hash: Citus <code>create_distributed_table</code>, Cassandra and DynamoDB partition keys.'],
        scene(api) {
          const st = api.st, h = st.sh; let timer = null;
          const shardOf = id => h.mode === 'range' ? Math.min(3, Math.floor(id / 250)) : hash32(id) % 4;
          const draw = () => {
            const cnt = [0, 0, 0, 0]; h.recent.forEach(k => cnt[k]++); const tot = h.recent.length || 1;
            let s = T(360, 28, h.mode === 'range' ? 'shard = range of id:  [0,250) [250,500) [500,750) [750,1000)' : 'shard = murmur3(id) mod 4', 'db-m');
            s += R(250, 46, 220, 50, 'dark', 12) + T(360, 68, h.last ? `INSERT id ${h.last.id}` : 'router', 'db-wb') + T(360, 86, h.last ? `→ shard ${h.last.k + 1}` : '', 'db-w', 'middle', 'style="font-size:11px"');
            for (let k = 0; k < 4; k++) {
              const x = 40 + k * 165, share = cnt[k] / tot, hot = share > 0.5 && h.recent.length > 8;
              s += L(360, 96, x + 70, 168, h.last && h.last.k === k ? 'on' : 'thin');
              s += R(x, 170, 140, 160, hot ? 'bad' : 'alt', 12) + T(x + 70, 194, `shard ${k + 1}`, 'db-b') + T(x + 70, 212, h.mode === 'range' ? `ids ${k * 250}–${k * 250 + 249}` : `hash ≡ ${k} (mod 4)`, 'db-s');
              const bh = 90 * share; s += R(x + 30, 316 - bh, 80, Math.max(2, bh), hot ? 'badf' : 'full', 4) + T(x + 70, 310 - bh, Math.round(share * 100) + '%', 'db-m');
              s += T(x + 70, 350, `${h.tot[k]} row${h.tot[k] === 1 ? '' : 's'}`, 'db-s') + (hot ? T(x + 70, 232, '🔥 hotspot', 'db-b', 'middle', red) : '');
            }
            s += T(360, 372, 'bars = share of the last 40 writes', 'db-s');
            api.svg(SVG(720, 390, s));
          };
          const ins = () => {
            const id = h.wl === 'seq' ? (h.next = h.next >= 999 ? 700 : h.next + 1) : Math.floor(Math.random() * 1000);
            const k = shardOf(id); h.last = { id, k }; h.recent.push(k); if (h.recent.length > 40) h.recent.shift(); h.tot[k]++;
            draw(); api.refresh();
          };
          const reset = () => { h.recent = []; h.tot = [0, 0, 0, 0]; h.last = null; };
          const o = api.overlay(`<button class="sbtn" data-m="range">range</button><button class="sbtn" data-m="hash">hash</button><button class="sbtn" data-w="seq">new sign-ups (id++)</button><button class="sbtn" data-w="rnd">random ids</button><button class="sbtn pri" data-a="pause">⏸ Pause</button>`, 'bottom');
          const sel = () => { o.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('db-sel', b.dataset.m === h.mode)); o.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('db-sel', b.dataset.w === h.wl)); };
          const start = () => { clearInterval(timer); timer = setInterval(ins, 160); };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { h.mode = b.dataset.m; reset(); }
            if (b.dataset.w) { h.wl = b.dataset.w; reset(); }
            if (b.dataset.a) { if (timer) { clearInterval(timer); timer = null; b.textContent = '▶ Stream'; } else { start(); b.textContent = '⏸ Pause'; } }
            sel(); draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(timer));
          sel(); start(); draw();
        },
        code: st => ({ title: st.sh.mode === 'range' ? 'Range partitioning (PostgreSQL syntax)' : 'Hash distribution (Citus)', lines: st.sh.mode === 'range' ? [sql('CREATE TABLE users (id bigint, name text)'), sql('  PARTITION BY RANGE (id);'), sql('CREATE TABLE users_1 PARTITION OF users'), sql('  FOR VALUES FROM (0) TO (250);'), C('-- ...users_2, users_3, users_4'), '', C('-- range query → touches ONE shard'), sql('SELECT * FROM users WHERE id BETWEEN 300 AND 320;'), C('-- but id++ inserts all hit the LAST one')] : [C('-- Citus extension: shards live on worker nodes'), sql('CREATE TABLE users (id bigint, name text);'), sql("SELECT create_distributed_table('users', 'id');"), '', C('-- every row goes to hash(id) → shard'), C('-- writes spread evenly...'), C('-- ...but a range query asks EVERY shard'), sql('SELECT * FROM users WHERE id BETWEEN 300 AND 320;')], hl: st.sh.mode === 'range' ? [8] : [5] }),
        panel: st => { const c = [0, 0, 0, 0]; st.sh.recent.forEach(k => c[k]++); const m = Math.max(...c), n = st.sh.recent.length || 1; return { title: 'Load balance', rows: [{ k: 'Busiest shard share', v: Math.round(100 * m / n) + '%', hl: m / n > 0.5 }, { k: 'Ideal', v: '25%' }, { k: 'Range query ids 300–320 hits', v: st.sh.mode === 'range' ? '1 shard' : 'all 4' }], foot: 'PostgreSQL partitions alone live on one server; Citus spreads them over many.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Cross-shard queries', tag: 'Play',
        body: `<p>A query that names the shard key goes to <b>one</b> shard. Anything else must <b>fan out</b> to all of them and merge the results, so it is only as fast as the <b>slowest</b> shard.</p>
               <p>Run each query, add shards, and press run repeatedly: with more shards, an unlucky slow one shows up far more often.</p>`,
        note: ['Cross-shard writes', 'Updating rows on two shards atomically needs <b>two-phase commit</b>: <code>PREPARE TRANSACTION</code> on each, then <code>COMMIT PREPARED</code>. It costs extra round trips and blocks if the coordinator dies mid-way.'],
        scene(api) {
          const st = api.st, x = st.xq;
          const Q = [
            ["SELECT * FROM orders WHERE user_id = 42;", 'one', 'router: hash(42) → one shard'],
            ["SELECT count(*) FROM orders;", 'all', 'scatter-gather: sum partial counts'],
            ["SELECT * FROM orders WHERE total > 500;", 'all', 'not the shard key → ask everyone'],
            ['transfer between users 42 and 77', 'two', 'two shards + two-phase commit'],
          ];
          const pick = () => { const q = Q[x.q]; return q[1] === 'all' ? [...Array(x.n).keys()] : q[1] === 'one' ? [hash32(42) % x.n] : [...new Set([hash32(42) % x.n, hash32(77) % x.n])].concat(hash32(42) % x.n === hash32(77) % x.n ? [] : []); };
          const run = () => {
            const hit = pick();
            x.lat = [...Array(x.n)].map((_, k) => hit.includes(k) ? (Math.random() < 0.04 ? 40 + Math.random() * 40 : 3 + Math.random() * 4) : null);
            let ms = Math.max(...x.lat.filter(v => v != null)) + 1; if (Q[x.q][1] === 'two') ms = ms * 2 + 1; // prepare + commit rounds
            x.hist.push(ms); if (x.hist.length > 30) x.hist.shift(); x.ms = ms;
          };
          const draw = () => {
            const hit = pick(), W = 640, bw = Math.min(70, W / x.n - 6);
            let s = R(220, 20, 280, 52, 'dark', 12) + T(360, 42, 'coordinator', 'db-wb') + T(360, 60, Q[x.q][2], 'db-w', 'middle', 'style="font-size:10.5px"');
            const slow = x.lat.length ? x.lat.indexOf(Math.max(...x.lat.filter(v => v != null))) : -1;
            for (let k = 0; k < x.n; k++) {
              const cx = 40 + (k + 0.5) * (W / x.n), on = hit.includes(k), lat = x.lat[k];
              s += L(360, 72, cx, 140, on ? (k === slow ? 'bad' : 'acc') : 'thin');
              s += R(cx - bw / 2, 142, bw, 34, on ? 'acc' : 'alt', 6) + T(cx, 164, x.n > 10 ? k + 1 : 'shard ' + (k + 1), 'db-s');
              if (lat != null && on) { const h = Math.min(112, 12 * Math.sqrt(lat)); s += R(cx - bw / 4, 186, bw / 2, h, k === slow && lat > 20 ? 'badf' : 'full', 3) + T(cx, 198 + h, lat.toFixed(0), 'db-s'); }
            }
            s += T(40, 192, 'shard ms', 'db-s', 'start');
            // history
            s += T(40, 318, 'last runs (query latency, ms)', 'db-s', 'start');
            x.hist.forEach((v, i) => { const h = Math.min(54, 6 * Math.sqrt(v)); s += R(40 + i * 21, 372 - h, 17, h, v > 30 ? 'badf' : 'full', 2); });
            if (x.ms != null) s += T(690, 340, `${x.ms.toFixed(0)} ms`, 'db-h', 'end', x.ms > 30 ? red : '') + T(690, 360, `${hit.length} shard${hit.length > 1 ? 's' : ''} touched`, 'db-s', 'end');
            api.svg(SVG(720, 384, s));
          };
          const o = api.overlay(Q.map((q, i) => `<button class="sbtn db-chip" data-q="${i}">${['WHERE user_id = 42', 'count(*)', 'WHERE total > 500', 'transfer (2PC)'][i]}</button>`).join('') + `<span class="slider">shards <input type="range" min="2" max="16" value="${x.n}" data-n> <b data-nl>${x.n}</b></span><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="r10">Run ×10</button>`, 'bottom');
          const sel = () => o.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('db-sel', +b.dataset.q === x.q));
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.q) { x.q = +b.dataset.q; x.hist = []; sel(); run(); }
            if (b.dataset.a === 'run') run();
            if (b.dataset.a === 'r10') for (let i = 0; i < 10; i++) run();
            draw(); api.refresh();
          });
          o.querySelector('[data-n]').oninput = e => { x.n = +e.target.value; o.querySelector('[data-nl]').textContent = x.n; x.hist = []; run(); draw(); api.refresh(); };
          sel(); run(); draw();
        },
        code: st => {
          const q = st.xq.q;
          const L4 = [[sql('SELECT * FROM orders WHERE user_id = 42;'), C('-- shard key given: route to 1 shard')], [sql('SELECT count(*) FROM orders;'), C('-- each shard: SELECT count(*) → partial'), C('-- coordinator: sum(partials)')], [sql('SELECT * FROM orders WHERE total > 500;'), C('-- every shard scans, coordinator merges')], [sql('BEGIN;'), sql('UPDATE accounts SET bal = bal - 10 WHERE user_id = 42;'), sql('UPDATE accounts SET bal = bal + 10 WHERE user_id = 77;'), sql('COMMIT;'), C("-- coordinator: PREPARE TRANSACTION 'tx1' on both,"), C("--   then COMMIT PREPARED 'tx1' on both")]][q];
          return { title: 'The query', lines: L4, hl: [0] };
        },
        panel: st => { const h = st.xq.hist.slice().sort((a, b) => a - b); const p = f => h.length ? h[Math.min(h.length - 1, Math.floor(f * h.length))].toFixed(0) + ' ms' : '–'; return { title: 'Latency', rows: [{ k: 'Shards', v: st.xq.n }, { k: 'Median of runs', v: p(0.5) }, { k: 'Worst of runs', v: h.length ? h[h.length - 1].toFixed(0) + ' ms' : '–', hl: true }], foot: 'Each shard is usually ~5 ms but 4% of the time takes ~60 ms (a GC pause, a cold cache). Fan-out to 16 shards hits a slow one about half the time.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Distributed SQL', tag: 'Deep dive',
        body: `<p><b>Spanner</b>, <b>CockroachDB</b> and YugabyteDB shard automatically into <b>ranges</b> and replicate each range on 3 nodes with a consensus protocol (<b>Raft</b> in CockroachDB and YugabyteDB, <b>Paxos</b> in Spanner). A write commits once a <b>majority</b> stores it, so any one node can die with no loss and no manual failover.</p>
               <p>Kill nodes (click them) and see which ranges survive.</p>`,
        note: ['Clocks', 'Spanner waits out TrueTime\'s uncertainty (a few ms, GPS + atomic clocks) before a commit is visible. CockroachDB uses hybrid logical clocks with a max clock offset (500 ms by default). More in <a href="../dist/index.html">Distributed Systems</a> (Raft, sharding, clocks).'],
        scene(api) {
          const st = api.st, c = st.cr; let timer = null;
          const RANGES = ['a–d', 'e–h', 'i–l', 'm–p', 'q–t', 'u–z'];
          const reps = i => [i % 5, (i + 1) % 5, (i + 2) % 5];
          const fix = () => RANGES.forEach((_, i) => { const alive = reps(i).filter(n => !c.dead.includes(n)); if (c.dead.includes(c.leader[i]) && alive.length >= 2) c.leader[i] = alive[0]; });
          const draw = () => {
            let s = '';
            const NX = n => 40 + n * 132;
            for (let n = 0; n < 5; n++) {
              const dead = c.dead.includes(n), x = NX(n);
              s += `<g data-id="n${n}" class="${dead ? 'sc-dead' : ''}">` + R(x, 30, 120, 236, dead ? 'bad' : 'alt', 12) + T(x + 60, 54, dead ? `node ${n + 1} 💀` : `node ${n + 1}`, 'db-b');
              RANGES.forEach((r, i) => { const slot = reps(i).indexOf(n); if (slot < 0) return; const y = 64 + i * 32, lead = c.leader[i] === n, alive = reps(i).filter(m => !c.dead.includes(m)).length; const ok = alive >= 2; s += R(x + 10, y, 100, 26, !ok ? 'badf' : lead ? 'hot' : 'acc', 6) + T(x + 60, y + 17, `${lead ? '★ ' : ''}${r}`, !ok || lead ? 'db-w' : 'db-m'); });
              s += '</g>';
            }
            if (c.w >= 0) { const i = 2, ld = c.leader[i]; reps(i).filter(n => n !== ld && !c.dead.includes(n)).forEach(n => { s += L(NX(ld) + 60, 64 + i * 32 + 29, NX(n) + 60, 64 + i * 32 + 29, 'flow'); }); }
            const down = RANGES.filter((_, i) => reps(i).filter(m => !c.dead.includes(m)).length < 2);
            s += R(40, 284, 648, 70, down.length ? 'bad' : 'ok', 12);
            s += T(56, 310, down.length ? `✗ ranges ${down.join(', ')} lost their majority: unavailable (no data lost, just waiting)` : `✓ every range has a majority (2 of 3): all keys readable and writable`, 'db-b', 'start', 'style="font-size:12.5px"');
            s += T(56, 334, c.w >= 0 ? (reps(2).filter(m => !c.dead.includes(m)).length >= 2 ? "UPSERT key 'kim' → range i–l: leader replicates, commits at 2 of 3 acks" : "UPSERT key 'kim' → range i–l has no majority: write blocks") : '★ = Raft leader / leaseholder: serves reads and writes for that range', 'db-s', 'start');
            api.svg(SVG(720, 380, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const n = +g.dataset.id.slice(1); c.dead = c.dead.includes(n) ? c.dead.filter(m => m !== n) : [...c.dead, n]; fix(); draw(); api.refresh(); if (c.dead.includes(n)) api.toast(`node ${n + 1} down: new leaders elected`); });
          const o = api.overlay(`<button class="sbtn pri" data-a="w">UPSERT 'kim'</button><button class="sbtn" data-a="rnd">Kill a random node</button><button class="sbtn" data-a="reset">Revive all</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'w') { clearTimeout(timer); c.w = 1; timer = setTimeout(() => { c.w = -1; draw(); }, 2200); }
            if (a === 'rnd') { const alive = [0, 1, 2, 3, 4].filter(n => !c.dead.includes(n)); if (alive.length) c.dead.push(alive[Math.floor(Math.random() * alive.length)]); fix(); }
            if (a === 'reset') { c.dead = []; c.leader = [0, 1, 2, 3, 4, 0]; }
            draw(); api.refresh();
          });
          api.onLeave(() => clearTimeout(timer));
          c.w = -1; draw();
        },
        code: st => ({ title: 'CockroachDB (PostgreSQL wire protocol)', lines: [sql('CREATE TABLE users (name text PRIMARY KEY, ...);'), C('-- no shard key to choose: the table is split'), C('-- into ranges that split/merge as data grows'), sql('SHOW RANGES FROM TABLE users;'), '', sql("UPSERT INTO users VALUES ('kim', ...);"), C('-- Raft: leader appends to its log,'), C('--   followers ack, commit at majority'), '', C('-- survive a whole zone outage:'), sql('ALTER DATABASE app SURVIVE ZONE FAILURE;')], hl: st.cr.w >= 0 ? [5, 6, 7] : [3] }),
        panel: st => ({ title: 'Cluster', rows: [{ k: 'Nodes alive', v: `${5 - st.cr.dead.length} / 5`, hl: true }, { k: 'Replication factor', v: 3 }, { k: 'Failures tolerated per range', v: 1 }], foot: 'A replication factor of 5 survives 2 failures, at the cost of more copies and slower majorities.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Slide through the usual growth path of a database. Each step buys scale with new failure modes. You have now gone from one table to a planet-wide cluster.</p>`,
        scene(api) {
          const st = api.st;
          const LV = [
            ['One server', 'simple, ACID, a single point of failure', [['primary', 'on']]],
            ['+ async replica', 'backups & failover; may lose the last commits', [['primary', 'on'], ['replica', 'acc']]],
            ['+ sync replica in-zone', 'zero data loss, about +1 ms per commit', [['primary', 'on'], ['sync', 'ok'], ['async far', 'acc']]],
            ['+ read replicas', 'read scale; watch lag & read-your-writes', [['primary', 'on'], ['sync', 'ok'], ['read', 'acc'], ['read', 'acc'], ['read', 'acc']]],
            ['Sharded', 'write scale; cross-shard queries cost', [['shard 1', 'on'], ['shard 2', 'on'], ['shard 3', 'on'], ['shard 4', 'on']]],
            ['Distributed SQL', 'auto-sharded, Raft per range, survives nodes', [['n1', 'hot'], ['n2', 'hot'], ['n3', 'hot'], ['n4', 'hot'], ['n5', 'hot']]],
          ];
          const draw = () => {
            const [t, d, ns] = LV[st.lvl];
            let s = T(360, 50, `${st.lvl + 1}. ${t}`, 'db-h') + T(360, 76, d, 'db-s');
            const w = 110, gap = 16, x0 = 360 - (ns.length * (w + gap) - gap) / 2;
            ns.forEach(([n, cls], i) => { const x = x0 + i * (w + gap); s += R(x, 130, w, 90, cls, 12, 'class="db-r ' + cls + ' db-pop"') + T(x + w / 2, 180, n, cls === 'hot' ? 'db-wb' : 'db-b'); if (st.lvl >= 1 && st.lvl <= 3 && i > 0) s += L(x0 + w / 2, 222, x + w / 2, 222, 'flow'); });
            for (let i = 0; i < LV.length; i++) s += `<circle data-id="v${i}" cx="${235 + i * 50}" cy="290" r="${i === st.lvl ? 12 : 8}" style="fill:${i <= st.lvl ? 'var(--accent)' : 'var(--line)'};cursor:pointer"/>`;
            api.svg(SVG(720, 340, s));
            const sl = api.stage.parentElement.querySelector('#overlay [data-l]'); if (sl) sl.value = st.lvl;
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.lvl = +g.dataset.id.slice(1); draw(); });
          const o = api.overlay(`<span class="slider">scale <input type="range" min="0" max="5" value="${st.lvl}" data-l></span>`, 'bottom');
          o.querySelector('[data-l]').oninput = e => { st.lvl = +e.target.value; draw(); };
          draw();
        },
        quiz: [
          { q: 'With asynchronous replication, the primary crashes and a replica is promoted. What can be lost?', o: ['Nothing, ever', 'Recently acknowledged commits that had not reached the replica yet', 'Only uncommitted transactions', 'The whole database'], a: 1, why: 'Async COMMIT returns after the local WAL flush, so the newest acknowledged commits may still be in flight.' },
          { q: 'A user saves their profile, reloads, and sees the old value. Most likely cause?', o: ['A dirty read', 'The reload was served by a lagging read replica', 'A torn page', 'Hash sharding'], a: 1, why: 'Replication lag breaks read-your-writes; route that user to the primary or wait for the replica to pass their commit LSN.' },
          { q: 'Why is range-sharding on an auto-increment id a problem?', o: ['Range queries get slower', 'All new inserts land on the last shard: a hotspot', 'Ids can collide', 'It needs two-phase commit'], a: 1, why: 'Ever-increasing keys always fall in the highest range; hash sharding (or a different key) spreads them.' },
        ],
      },
    ],
  });
})();
