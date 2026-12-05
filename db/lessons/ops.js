// Databases course · Running Databases in Production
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
  const hrs = h => h < 1 / 60 ? Math.round(h * 3600) + ' s' : h < 1 ? Math.round(h * 60) + ' min' : h < 48 ? h.toFixed(h < 10 ? 1 : 0) + ' h' : (h / 24).toFixed(1) + ' days';
  const gbs = g => g >= 1000 ? (g / 1000).toFixed(g >= 10000 ? 0 : 1) + ' TB' : g >= 1 ? Math.round(g) + ' GB' : Math.round(g * 1000) + ' MB';

  // ───────── Step 1: backup speeds (illustrative throughputs, MB/s) ─────────
  function backupTimes(gb, par) {
    const j = par ? 3 : 1, mb = gb * 1000, idxShare = 0.35;   // -j 4 rarely scales linearly
    return {
      dump: mb / (90 * j) / 3600, dumpSize: gb * 0.25,                                  // compressed SQL/custom format, data only
      restoreL: (mb * (1 - idxShare)) / (60 * j) / 3600 + (mb * idxShare) / (25 * j) / 3600, // load rows, then rebuild every index
      base: mb / 400 / 3600, restoreP: mb / 500 / 3600,                                  // copy files at disk/network speed
    };
  }

  // ───────── Step 2: RPO / RTO ─────────
  function drill(o) {
    // o: { every (h), wal (bool), archTimeout (min), gb, walRate (GB/h), at (h since last base backup) }
    const lost = o.wal ? Math.max(o.archTimeout / 60, 16 / 1000 / o.walRate) : o.at;   // 16 MB WAL segments
    const restore = o.gb * 1000 / 500 / 3600, replay = o.wal ? o.at * o.walRate * 1000 / 150 / 3600 : 0;
    return { lost, restore, replay, rto: restore + replay + 0.25 };                    // + 15 min to notice & start
  }

  // ───────── Step 3: connection pool simulation ─────────
  const CORES = 8, MAXC = 100, POOL = 20, WORK = 2, THINK = 100;
  function newSim(n, pooled) {
    const r = D.rng(n * 7 + (pooled ? 1 : 0));
    return { n, pooled, t: 0, r, cl: Array.from({ length: n }, (_, i) => ({ st: 'think', until: r() * THINK, conn: pooled ? true : i < MAXC, start: 0, rem: 0 })), done: [], errs: [], queue: [] };
  }
  function stepSim(S, ms) {
    for (let k = 0; k < ms; k++) {
      S.t++;
      const conns = S.pooled ? POOL : Math.min(S.n, MAXC);
      // arrivals
      S.cl.forEach((c, i) => {
        if (c.st === 'think' && S.t >= c.until) {
          if (!c.conn) { S.errs.push(S.t); c.until = S.t + THINK; return; }
          c.st = 'wait'; c.start = S.t; c.rem = WORK; S.queue.push(i);
        }
      });
      // admit from queue: unpooled = every connected client has its own backend; pooled = POOL server connections
      const running = S.cl.filter(c => c.st === 'run').length;
      let free = S.pooled ? POOL - running : Infinity;
      while (S.queue.length && free > 0) { S.cl[S.queue.shift()].st = 'run'; free--; }
      // processor sharing on CORES, slowed by per-connection overhead (illustrative)
      const act = S.cl.filter(c => c.st === 'run'), over = 1 + conns / 300, rate = Math.min(1, CORES / Math.max(1, act.length)) / over;
      act.forEach(c => { c.rem -= rate; if (c.rem <= 0) { c.st = 'think'; S.done.push([S.t, S.t - c.start]); c.until = S.t + THINK * (0.5 + S.r()); } });
    }
    const cut = S.t - 1000; S.done = S.done.filter(d => d[0] > cut); S.errs = S.errs.filter(e => e > cut);
  }
  const simStats = S => { const l = S.done.map(d => d[1]).sort((a, b) => a - b), p = q => l.length ? l[Math.min(l.length - 1, Math.floor(q * l.length))] : 0; const win = Math.min(1000, S.t) / 1000 || 1; return { qps: Math.round(S.done.length / win), p50: p(0.5), p99: p(0.99), errs: Math.round(S.errs.length / win) }; };

  // ───────── Step 4: slow queries (illustrative cost model) ─────────
  const SQ = [
    { id: 'q1', sql: 'SELECT * FROM orders WHERE customer_id = $1', calls: 1800, rows: 5e6, width: 120, match: 40, col: 'customer_id', tab: 'orders' },
    { id: 'q2', sql: 'SELECT * FROM sessions WHERE token = $1', calls: 9000, rows: 8e5, width: 200, match: 1, col: 'token', tab: 'sessions' },
    { id: 'q3', sql: "SELECT count(*) FROM events WHERE created_at > now() - interval '1 hour'", calls: 60, rows: 2e7, width: 60, match: 50000, col: 'created_at', tab: 'events' },
    { id: 'q4', sql: 'UPDATE users SET last_seen = now() WHERE id = $1', calls: 40000, rows: 1e6, width: 100, match: 1, col: 'id', tab: 'users', pk: true },
  ];
  const sqCost = (q, idx) => { const pages = Math.ceil(q.rows * q.width / 8192); if (idx || q.pk) { const lv = Math.ceil(Math.log(q.rows) / Math.log(300)); const pg = lv + Math.min(q.match, Math.ceil(q.match * q.width / 8192) + 2); return { ms: 0.02 + pg * 0.004 + q.match * 0.0004, pages: pg, scan: 'Index Scan' }; } return { ms: pages * 0.008 + q.rows * 0.00008, pages, scan: 'Seq Scan' }; };

  // ───────── Step 5: MVCC heap with dead tuples ─────────
  const SLOTS = 8, PMAX = 24;
  function newHeap() { const pages = []; let id = 0; for (let p = 0; p < 5; p++) { const s = []; for (let k = 0; k < SLOTS; k++) s.push(k < 6 ? { st: 'live', row: id++ } : { st: 'free' }); pages.push(s); } return { pages, xid: 100, hold: null, upd: 0, vacs: 0, msg: 'Press play to start a stream of UPDATEs.' }; }
  function heapUpdate(H, r) {
    const live = []; H.pages.forEach((p, pi) => p.forEach((s, si) => { if (s.st === 'live') live.push([pi, si]); }));
    const [pi, si] = live[Math.floor(r() * live.length)], old = H.pages[pi][si]; H.xid++;
    let tgt = H.pages[pi].findIndex(s => s.st === 'free'), tp = pi;
    if (tgt < 0) { tp = H.pages.findIndex(p => p.some(s => s.st === 'free')); if (tp >= 0) tgt = H.pages[tp].findIndex(s => s.st === 'free'); }
    if (tgt < 0) { if (H.pages.length >= PMAX) return false; H.pages.push(Array.from({ length: SLOTS }, () => ({ st: 'free' }))); tp = H.pages.length - 1; tgt = 0; }
    H.pages[tp][tgt] = { st: 'live', row: old.row, hot: tp === pi };
    H.pages[pi][si] = { st: 'dead', row: old.row, xmax: H.xid }; H.upd++;
    return true;
  }
  function heapVacuum(H) {
    let freed = 0, kept = 0;
    H.pages.forEach(p => p.forEach((s, i) => { if (s.st === 'dead') { if (H.hold !== null && s.xmax >= H.hold) kept++; else { p[i] = { st: 'free' }; freed++; } } }));
    while (H.pages.length > 1 && H.pages[H.pages.length - 1].every(s => s.st === 'free')) H.pages.pop();   // truncate empty tail pages
    H.vacs++; return { freed, kept };
  }
  const heapStats = H => { let live = 0, dead = 0, free = 0; H.pages.forEach(p => p.forEach(s => { if (s.st === 'live') live++; else if (s.st === 'dead') dead++; else free++; })); return { live, dead, free, pages: H.pages.length }; };

  // ───────── Step 6: a tiny lock manager (ACCESS SHARE vs ACCESS EXCLUSIVE) ─────────
  function lockSim(o) {
    // o: { long: bool, rewrite: bool, timeout: bool }
    const reqs = [];
    if (o.long) reqs.push({ id: 'long', who: 'analytics SELECT', mode: 'AS', arrive: 0, dur: 18 });
    reqs.push({ id: 'alter', who: 'ALTER TABLE', mode: 'AX', arrive: 3, dur: o.rewrite ? 6 : 0.1, retry: o.timeout });
    for (let t = 1; t < 30; t += 1) reqs.push({ id: 'app' + t, who: 'app query', mode: 'AS', arrive: t + 0.25, dur: 0.3 });
    const DT = 0.05, held = [], queue = [], log = {};
    reqs.forEach(r => { log[r.id] = { segs: [], r }; });
    let pending = reqs.slice().sort((a, b) => a.arrive - b.arrive);
    const conflict = (a, b) => a === 'AX' || b === 'AX';
    for (let t = 0; t <= 32; t = Math.round((t + DT) * 100) / 100) {
      // finish
      for (let i = held.length - 1; i >= 0; i--) if (t >= held[i].end) { log[held[i].id].segs.push(['run', held[i].start, held[i].end]); held.splice(i, 1); }
      // arrivals
      while (pending.length && pending[0].arrive <= t) { const r = pending.shift(); queue.push({ ...r, since: t }); }
      // timeouts (lock_timeout = 2s), then retry 4 s later
      for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if (q.retry && t - q.since >= 2) { log[q.id].segs.push(['wait', q.since, t], ['fail', t, t + 0.2]); queue.splice(i, 1); pending.push({ ...q, arrive: t + 4 }); pending.sort((a, b) => a.arrive - b.arrive); } }
      // grant in FIFO order: compatible with all held locks AND with every earlier waiter (PostgreSQL's rule)
      for (let i = 0; i < queue.length; i++) {
        const q = queue[i], ok = held.every(h => !conflict(h.mode, q.mode)) && queue.slice(0, i).every(w => !conflict(w.mode, q.mode));
        if (ok) { if (t > q.since + 1e-9) log[q.id].segs.push(['wait', q.since, t]); held.push({ id: q.id, mode: q.mode, start: t, end: t + q.dur }); queue.splice(i, 1); i--; }
      }
    }
    queue.forEach(q => log[q.id].segs.push(['wait', q.since, 32]));
    held.forEach(h => log[h.id].segs.push(['run', h.start, Math.min(32, h.end)]));
    return log;
  }

  // ───────── Step 7: monitoring ─────────
  const MET = [
    { id: 'hit', name: 'Cache hit ratio', unit: '%', warn: v => v < 99, bad: v => v < 95, fmt: v => v.toFixed(1) + '%', min: 85, max: 100,
      sql: ['SELECT round(100.0 * sum(blks_hit) /', '       nullif(sum(blks_hit) + sum(blks_read), 0), 2)', '  FROM pg_stat_database;'] },
    { id: 'lag', name: 'Replication lag', unit: 's', warn: v => v > 5, bad: v => v > 60, fmt: v => v < 1 ? (v * 1000).toFixed(0) + ' ms' : v.toFixed(0) + ' s', min: 0, max: 300,
      sql: ['SELECT application_name, state, replay_lag', '  FROM pg_stat_replication;          -- on the primary', 'SELECT now() - pg_last_xact_replay_timestamp();  -- on a replica'] },
    { id: 'lock', name: 'Sessions waiting on locks', unit: '', warn: v => v > 5, bad: v => v > 20, fmt: v => String(Math.round(v)), min: 0, max: 60,
      sql: ['SELECT pid, pg_blocking_pids(pid), wait_event, query', '  FROM pg_stat_activity', "  WHERE wait_event_type = 'Lock';"] },
    { id: 'xid', name: 'Oldest XID age', unit: 'M', warn: v => v > 500, bad: v => v > 1500, fmt: v => Math.round(v) + 'M', min: 0, max: 2147,
      sql: ['SELECT datname, age(datfrozenxid) FROM pg_database', '  ORDER BY 2 DESC;', '-- autovacuum_freeze_max_age = 200M (default)', '-- hard limit ≈ 2^31 ≈ 2,147M transactions'] },
  ];
  const INC = [['ram', 'data outgrows RAM', 'hit'], ['net', 'slow replica', 'lag'], ['ddl', 'stuck ALTER', 'lock'], ['idle', 'idle in transaction', 'xid']];

  // ───────── Step 8: triage ─────────
  const TRI = [
    ['Every query is slow; CPU is fine, disk reads are high', 'Cache hit ratio dropped: the working set no longer fits in shared_buffers + OS cache.', 'Check pg_stat_database / pg_statio_*; add RAM, add an index, or archive old data.'],
    ['"FATAL: sorry, too many clients already"', 'max_connections is used up, often by idle connections from many app instances.', 'Put PgBouncer in front (transaction pooling) instead of raising max_connections.'],
    ['Simple queries hang right after a deploy', 'A migration\'s ALTER TABLE is waiting for a lock and everything queued behind it.', 'Find it with pg_blocking_pids(); run migrations with SET lock_timeout and retries.'],
    ['Table keeps growing although the row count is flat', 'Dead tuples are not being vacuumed: autovacuum too slow or blocked by an old transaction.', 'Look at n_dead_tup and the oldest xact_start in pg_stat_activity; end the old session.'],
    ['Logs warn "database must be vacuumed within N transactions"', 'Transaction ID wraparound is approaching.', 'Find what blocks freezing (old transactions, replication slots), then VACUUM (FREEZE) the oldest tables.'],
  ];

  Course.register({
    id: 'ops',
    state: () => ({ gb: 200, par: false, race: -1, every: 24, wal: true, archT: 1, walRate: 2, disaster: null, dseed: 1, nCl: 300, pooled: false, sim: null, sqSel: 'q1', idx: {}, heap: null, av: true, hold: false, lk: { long: true, rewrite: false, timeout: false }, lkT: 32, mon: null, inc: {}, metSel: 'hit', tri: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Two kinds of backup', tag: 'Concept',
        body: `<p>A <b>logical</b> backup (<code>pg_dump</code>) writes SQL: portable across versions, but restoring means re-inserting every row and <b>rebuilding every index</b>. A <b>physical</b> backup (<code>pg_basebackup</code>) copies the data files: restore is a file copy, and with archived <b>WAL</b> it can roll forward to any moment.</p>
               <p>Grow the database and race the restores.</p>`,
        note: ['A backup you never restored is a hope', 'GitLab\'s 2017 outage: an accidental delete on the primary, and the backup methods they relied on turned out not to be working. Six hours of data were lost.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const b = backupTimes(st.gb, st.par), mx = Math.max(b.restoreL, b.dump, b.base, b.restoreP), W = 380, x0 = 220;
            let s = T(16, 24, `database size: ${gbs(st.gb)}${st.par ? ' · pg_dump/pg_restore -j 4' : ''}`, 'bb-h', 'start');
            const lanes = [['pg_dump', 'logical backup', b.dump, 'full'], ['pg_restore', 'logical restore + indexes', b.restoreL, 'badf'], ['pg_basebackup', 'physical backup', b.base, 'full'], ['copy files back', 'physical restore', b.restoreP, 'okf']];
            lanes.forEach(([n, d, h, c], i) => {
              const y = 48 + i * 62 + (i >= 2 ? 18 : 0), w = Math.max(4, h / mx * W), prog = st.race < 0 ? 1 : Math.min(1, st.race / h);
              s += T(16, y + 18, n, 'bb-b', 'start') + T(16, y + 34, d, 'bb-s', 'start');
              s += R(x0, y + 6, W, 30, 'alt', 6) + R(x0, y + 6, w * (i % 2 || st.race < 0 ? prog : 1), 30, c, 6) + (w > W - 70 ? T(x0 + W - 8, y + 26, hrs(h), prog >= 1 || !(i % 2) || st.race < 0 ? 'bb-w' : 'bb-m', 'end') : T(x0 + w + 8, y + 26, hrs(h), 'bb-m', 'start'));
              if (i % 2 && st.race >= 0 && prog >= 1) s += T(x0 + W + 8, y + 26, '✓', 'bb-g', 'start');
            });
            s += L(16, 168, 624, 168, 'thin');
            s += R(16, 316, 608, 110, 'alt', 12);
            const rows = [['', 'logical (pg_dump)', 'physical (basebackup + WAL)'], ['restore to any minute', '✗ only to the dump', '✓ point-in-time recovery'], ['across major versions', '✓ yes', '✗ same major version'], ['single table back', '✓ pg_restore -t', '✗ whole cluster'], ['file size', gbs(b.dumpSize) + ' (compressed)', gbs(st.gb) + ' + WAL']];
            rows.forEach((r, i) => { const y = 336 + i * 19; r.forEach((c, j) => { s += T([30, 210, 410][j], y, D.esc(c), i === 0 ? 'bb-b' : j === 0 ? 'bb-s' : 'bb-t', 'start', 'style="font-size:11px"'); }); });
            s += T(624, 452, 'throughputs are illustrative', 'bb-s', 'end', 'style="font-style:italic"');
            api.svg(SVG(640, 520, s));
          };
          const race = () => { clearInterval(tmr); const b = backupTimes(st.gb, st.par), mx = Math.max(b.restoreL, b.restoreP); st.race = 0; tmr = setInterval(() => { st.race += mx / 60; draw(); if (st.race >= mx) { clearInterval(tmr); st.race = -1; draw(); api.toast(`Physical restore ${(b.restoreL / b.restoreP).toFixed(1)}× faster`); } }, 50); };
          const o = api.overlay(`<label class="slider bb-sl">size <input type="range" min="0" max="4" step="0.05" value="${Math.log10(st.gb)}" id="op-gb"><b id="op-gbv">${gbs(st.gb)}</b></label><button class="sbtn ${st.par ? 'bb-sel' : ''}" data-a="par">-j 4 parallel</button><button class="sbtn pri" data-a="race">▶ race the restores</button>`, 'bottom');
          o.querySelector('#op-gb').addEventListener('input', e => { st.gb = Math.round(Math.pow(10, +e.target.value)); o.querySelector('#op-gbv').textContent = gbs(st.gb); draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'par') { st.par = !st.par; b.classList.toggle('bb-sel', st.par); draw(); api.refresh(); } if (b.dataset.a === 'race') race(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'Backup commands', lines: [C('# logical: custom format, compressed, restorable per table'), `pg_dump -Fc ${st.par ? '' : ''}-d shop -f shop.dump`, `pg_restore ${st.par ? '-j 4 ' : ''}-d shop_new shop.dump`, st.par ? C('# (parallel dump needs the directory format: pg_dump -Fd -j 4)') : '', '', C('# physical: a consistent copy of the data directory'), 'pg_basebackup -D /backups/base -Ft -z -X stream -P', '', C('# real teams use a tool that also manages WAL:'), C('# pgBackRest, Barman, WAL-G')], hl: [1, 6] }),
        panel: st => { const b = backupTimes(st.gb, st.par); return { title: 'Restore time (illustrative)', rows: [{ k: 'Logical restore', v: hrs(b.restoreL), hl: true }, { k: 'Physical restore', v: hrs(b.restoreP) }, { k: 'Ratio', v: (b.restoreL / b.restoreP).toFixed(1) + '×' }], foot: 'Index builds dominate logical restores of big databases. Physical restores move bytes at disk/network speed.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'RPO, RTO and restore drills', tag: 'Play',
        body: `<p>Two numbers define a backup plan. <b>RPO</b> (recovery point objective): how much recent data you can afford to lose. <b>RTO</b> (recovery time objective): how long you can be down. Base backups alone lose everything since the last one; continuous <b>WAL archiving</b> cuts RPO to about a minute (see <a href="#/recovery">Crash Recovery & the WAL</a>).</p>
               <p>Set the plan, then trigger a disaster.</p>`,
        note: ['Test restores on a schedule', 'A restore drill proves the backups are complete, the WAL chain has no gaps and the RTO is real. Many teams automate it: restore last night\'s backup to a scratch server every day.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const H = 72, X0 = 30, X1 = 610, xs = h => X0 + h / H * (X1 - X0), y0 = 60;
            let s = T(16, 24, `last 3 days · base backup every ${hrs(st.every)} · WAL archiving ${st.wal ? `on (archive_timeout ${st.archT} min)` : 'off'}`, 'bb-b', 'start');
            s += R(X0, y0, X1 - X0, 50, 'alt', 6);
            if (st.wal) s += `<rect x="${X0}" y="${y0 + 32}" width="${X1 - X0}" height="10" rx="3" style="fill:var(--accent);opacity:.45"/>` + T(X0 + 4, y0 + 56 + 12, 'archived WAL: continuous', 'bb-a', 'start', 'style="font-size:10px"');
            for (let h = 0; h <= H; h += st.every) s += `<rect x="${xs(h) - 3}" y="${y0 + 4}" width="6" height="26" rx="2" style="fill:var(--ink)"/>`;
            s += T(X0, y0 - 6, '−72 h', 'bb-s', 'start') + T(X1, y0 - 6, 'now', 'bb-s', 'end');
            if (st.disaster !== null) {
              const tD = st.disaster, lastBase = Math.floor(tD / st.every) * st.every, at = tD - lastBase;
              const d = drill({ every: st.every, wal: st.wal, archTimeout: st.archT, gb: st.gb, walRate: st.walRate, at });
              s += L(xs(tD), y0 - 14, xs(tD), y0 + 54, 'bad') + T(xs(tD), y0 - 18, '💥', 'bb-t');
              s += `<rect x="${xs(tD - d.lost)}" y="${y0 + 2}" width="${Math.max(2, xs(tD) - xs(tD - d.lost))}" height="46" style="fill:var(--bad);opacity:.35"/>`;
              const okR = d.lost <= 5 / 60, okT = d.rto <= 2;
              s += R(16, 150, 296, 130, okR ? 'ok' : 'bad', 12) + T(30, 174, 'data lost (actual RPO)', 'bb-s', 'start') + T(30, 210, hrs(d.lost), okR ? 'bb-g' : 'bb-x', 'start', 'style="font-size:26px"') + T(30, 236, 'target ≤ 5 min ' + (okR ? '✓' : '✗'), 'bb-s', 'start') + T(30, 256, st.wal ? 'only the unarchived WAL tail is gone' : `everything since the ${hrs(at)}-old backup`, 'bb-s', 'start', 'style="font-size:10px"');
              s += R(328, 150, 296, 130, okT ? 'ok' : 'bad', 12) + T(342, 174, 'time to recover (RTO)', 'bb-s', 'start') + T(342, 210, hrs(d.rto), okT ? 'bb-g' : 'bb-x', 'start', 'style="font-size:26px"') + T(342, 236, 'target ≤ 2 h ' + (okT ? '✓' : '✗'), 'bb-s', 'start');
              const tot = d.rto, bw = 268, seg = [[0.25, 'notice', 'mute'], [d.restore, 'copy base', 'full'], [d.replay, 'replay WAL', 'hot']]; let bx = 342; seg.forEach(([v, n, c]) => { const w = v / tot * bw; if (w > 0.5) s += R(bx, 250, w, 14, c, 2) + (w > 46 ? T(bx + w / 2, 261, n, c === 'mute' ? 'bb-s' : 'bb-w', 'middle', 'style="font-size:9px"') : ''); bx += w; });
            } else s += T(320, 220, 'press 💥 disaster to drop a table at a random moment', 'bb-s');
            s += R(16, 296, 608, 70, 'alt', 12) + D.para(30, 318, `WAL is generated at ${st.walRate} GB/h. Replaying it after restoring the base backup is the slow part when base backups are rare; frequent base backups shorten RTO, archiving shortens RPO.`, 92, 'bb-s', 15);
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">base every <input type="range" min="0" max="4" step="1" value="${[1, 6, 12, 24, 72].indexOf(st.every)}" id="op-ev"><b id="op-evv">${hrs(st.every)}</b></label><button class="sbtn ${st.wal ? 'bb-sel' : ''}" data-a="wal">WAL archiving</button><label class="slider bb-sl">size <input type="range" min="1" max="4" step="0.05" value="${Math.log10(st.gb)}" id="op-sz"><b id="op-szv">${gbs(st.gb)}</b></label><button class="sbtn pri" data-a="boom">💥 disaster</button>`, 'bottom');
          o.querySelector('#op-ev').addEventListener('input', e => { st.every = [1, 6, 12, 24, 72][+e.target.value]; o.querySelector('#op-evv').textContent = hrs(st.every); draw(); api.refresh(); });
          o.querySelector('#op-sz').addEventListener('input', e => { st.gb = Math.round(Math.pow(10, +e.target.value)); o.querySelector('#op-szv').textContent = gbs(st.gb); draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'wal') { st.wal = !st.wal; b.classList.toggle('bb-sel', st.wal); } if (b.dataset.a === 'boom') { st.dseed++; st.disaster = 2 + D.rng(st.dseed * 13)() * 69; } draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'postgresql.conf', lines: [C('# continuous archiving'), 'wal_level = ' + N('replica'), 'archive_mode = ' + N(st.wal ? 'on' : 'off'), "archive_command = 'pgbackrest --stanza=main archive-push %p'", 'archive_timeout = ' + N(st.archT * 60) + '   ' + C('# force a segment switch at least this often (s)'), '', C('# restore to just before the mistake'), "restore_command = 'pgbackrest --stanza=main archive-get %f \"%p\"'", "recovery_target_time = '2026-12-05 14:31:00'", C('# then: touch recovery.signal and start the server')], hl: st.wal ? [2, 4] : [2] }),
        panel: st => { if (st.disaster === null) return { title: 'Plan', rows: [{ k: 'Base backup every', v: hrs(st.every) }, { k: 'WAL archiving', v: st.wal ? 'on' : 'off', hl: true }, { k: 'Size', v: gbs(st.gb) }] }; const at = st.disaster - Math.floor(st.disaster / st.every) * st.every, d = drill({ every: st.every, wal: st.wal, archTimeout: st.archT, gb: st.gb, walRate: st.walRate, at }); return { title: 'Drill result', rows: [{ k: 'Data lost', v: hrs(d.lost), hl: true }, { k: 'Copy base backup', v: hrs(d.restore) }, { k: 'Replay WAL', sub: `${hrs(at)} of it`, v: hrs(d.replay) }, { k: 'Total RTO', v: hrs(d.rto) }], foot: 'Assumes 500 MB/s restore, 150 MB/s WAL replay and 15 minutes to notice and start: illustrative.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Connection pooling', tag: 'Play',
        body: `<p>Each PostgreSQL connection is a whole <b>process</b> with its own memory, and <code>max_connections</code> defaults to 100. A thousand app workers each holding a connection either hit the limit or drown the server in context switches. A pooler such as <b>PgBouncer</b> lets thousands of clients share a few server connections.</p>
               <p>Add clients; switch the pooler on.</p>`,
        note: ['Transaction pooling', 'In PgBouncer\'s transaction mode a server connection is lent to a client only for one transaction. Session state (SET, advisory locks, some prepared-statement setups) does not survive between transactions.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const reset = () => { st.sim = newSim(st.nCl, st.pooled); stepSim(st.sim, 600); };
          if (!st.sim || st.sim.n !== st.nCl || st.sim.pooled !== st.pooled) reset();
          const draw = () => {
            const S = st.sim, m = simStats(S);
            let s = T(16, 20, `${S.n} app clients`, 'bb-b', 'start');
            const cols = 25, cs = Math.min(10, 230 / cols);
            S.cl.forEach((c, i) => { if (i >= 1000) return; const x = 16 + (i % cols) * (cs + 0.8), y = 30 + Math.floor(i / cols) * (cs + 0.8); s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="1.5" style="fill:${!c.conn ? 'var(--bad)' : c.st === 'run' ? 'var(--accent)' : c.st === 'wait' ? 'var(--on)' : 'var(--line)'}"/>`; });
            // pooler
            const px = 290; s += R(px, 120, 110, 140, st.pooled ? 'acc' : 'ghost', 10) + T(px + 55, 142, 'PgBouncer', st.pooled ? 'bb-b' : 'bb-s');
            if (st.pooled) { const q = S.queue.length; s += T(px + 55, 162, `queue: ${q}`, 'bb-m'); s += R(px + 12, 172, 86, 10, '', 3) + R(px + 12, 172, Math.min(86, q / Math.max(1, S.n) * 86), 10, 'hot', 3) + T(px + 55, 204, `${POOL} server conns`, 'bb-s') + T(px + 55, 222, 'transaction mode', 'bb-s'); }
            else s += T(px + 55, 190, 'off', 'bb-s');
            s += L(250, 190, px - 4, 190, st.pooled ? 'flow' : 'thin') + L(px + 114, 190, 436, 190, 'flow');
            // server
            const conns = st.pooled ? POOL : Math.min(S.n, MAXC), act = S.cl.filter(c => c.st === 'run').length;
            s += R(436, 30, 188, 320, 'alt', 12) + T(530, 52, 'PostgreSQL', 'bb-b') + T(530, 68, `max_connections = ${MAXC} · ${CORES} cores`, 'bb-s', 'middle', 'style="font-size:9.5px"');
            for (let i = 0; i < MAXC; i++) { const x = 452 + (i % 10) * 16, y = 80 + Math.floor(i / 10) * 16; s += `<rect x="${x}" y="${y}" width="13" height="13" rx="2" style="fill:${i < Math.min(act, conns) ? 'var(--accent)' : i < conns ? 'color-mix(in srgb,var(--accent) 25%,var(--panel))' : 'var(--panel)'};stroke:var(--line)"/>`; }
            s += T(452, 256, `${conns} backend processes`, 'bb-m', 'start') + T(452, 274, `${Math.min(act, conns)} running a query`, 'bb-s', 'start') + T(452, 290, `≈ ${conns * 10} MB backend memory`, 'bb-s', 'start') + T(452, 306, '(~10 MB each, illustrative)', 'bb-s', 'start', 'style="font-size:9.5px"');
            if (!st.pooled && S.n > MAXC) s += T(452, 334, 'FATAL: too many clients', 'bb-x', 'start', 'style="font-size:11px"');
            // stats
            const tiles = [['throughput', m.qps + ' q/s', ''], ['p50 latency', m.p50.toFixed(0) + ' ms', ''], ['p99 latency', m.p99.toFixed(0) + ' ms', m.p99 > 100 ? 'bad' : ''], ['errors', m.errs + '/s', m.errs ? 'bad' : 'ok']];
            tiles.forEach(([k, v, c], i) => { const x = 16 + i * 152; s += R(x, 366, 144, 64, c || 'alt', 10) + T(x + 12, 386, k, 'bb-s', 'start') + T(x + 12, 416, v, 'bb-h', 'start', 'style="font-size:20px"'); });
            s += T(16, 452, 'grey thinking · amber waiting · teal running · red refused', 'bb-s', 'start');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<label class="slider bb-sl">clients <input type="range" min="10" max="1000" step="10" value="${st.nCl}" id="op-cl" style="width:200px"><b id="op-clv">${st.nCl}</b></label><button class="sbtn ${st.pooled ? 'bb-sel' : ''}" data-a="pool">PgBouncer</button>`, 'bottom');
          o.querySelector('#op-cl').addEventListener('input', e => { st.nCl = +e.target.value; o.querySelector('#op-clv').textContent = st.nCl; reset(); draw(); api.refresh(); });
          o.querySelector('[data-a=pool]').onclick = e => { st.pooled = !st.pooled; e.target.classList.toggle('bb-sel', st.pooled); reset(); draw(); api.refresh(); };
          tmr = setInterval(() => { stepSim(st.sim, 40); draw(); api.refresh(); }, 120);
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'pgbouncer.ini', lines: ['[databases]', 'shop = host=10.0.0.5 port=5432 dbname=shop', '', '[pgbouncer]', 'listen_port = ' + N(6432), 'pool_mode = ' + N('transaction'), 'max_client_conn = ' + N(5000), 'default_pool_size = ' + N(POOL), '', C('# apps now connect to :6432 instead of :5432'), C('# PostgreSQL side: SHOW max_connections;  -- 100 by default')], hl: st.pooled ? [5, 7] : [10] }),
        panel: st => { const m = st.sim ? simStats(st.sim) : { qps: 0, p50: 0, p99: 0, errs: 0 }; return { title: st.pooled ? 'Pooled' : 'Direct connections', rows: [{ k: 'Clients', v: st.nCl }, { k: 'Server connections', v: st.pooled ? POOL : Math.min(st.nCl, MAXC) }, { k: 'Throughput', v: m.qps + ' q/s', hl: true }, { k: 'p99 latency', v: m.p99.toFixed(0) + ' ms' }, { k: 'Refused', v: m.errs + '/s' }], foot: 'A live discrete-time simulation: 2 ms of CPU per query on 8 cores, 100 ms think time, plus an illustrative overhead for every open connection.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Find the slow queries', tag: 'Play',
        body: `<p>Don't guess what is slow: measure. <code>pg_stat_statements</code> sums time per normalised query, so a modest query called 9,000 times can outrank a slow report run 60 times. Sort by <b>total time</b>, then <code>EXPLAIN ANALYZE</code> the top one: a <b>Seq Scan</b> that throws away almost every row is a missing index.</p>
               <p>Click a query, then add its index.</p>`,
        note: ['CONCURRENTLY', 'A plain <code>CREATE INDEX</code> blocks writes to the table for the whole build. <code>CREATE INDEX CONCURRENTLY</code> takes longer but lets traffic continue: the one to use in production.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const rows = SQ.map(q => { const c = sqCost(q, st.idx[q.id]); return { q, c, tot: c.ms * q.calls }; }).sort((a, b) => b.tot - a.tot), mx = Math.max(...rows.map(r => r.tot)), sum = rows.reduce((a, r) => a + r.tot, 0);
            let s = T(16, 22, 'pg_stat_statements · sorted by total_exec_time (last hour)', 'bb-b', 'start');
            rows.forEach((r, i) => {
              const y = 34 + i * 58, sel = st.sqSel === r.q.id;
              s += `<g data-id="sq${r.q.id}">` + R(16, y, 608, 52, sel ? 'on' : 'alt', 8) + T(28, y + 18, D.esc(r.q.sql.length > 70 ? r.q.sql.slice(0, 69) + '…' : r.q.sql), 'bb-m', 'start', 'style="font-size:10.5px"');
              s += R(28, y + 28, 300 * r.tot / mx, 12, r.tot / sum > 0.4 ? 'badf' : 'full', 3) + T(334, y + 38, `${(r.tot / 1000).toFixed(1)} s total · ${D.num(r.q.calls)} calls × ${r.c.ms < 1 ? r.c.ms.toFixed(2) : r.c.ms.toFixed(0)} ms`, 'bb-s', 'start', 'style="font-size:10px"') + '</g>';
            });
            const q = SQ.find(x => x.id === st.sqSel), c = sqCost(q, st.idx[q.id]), c0 = sqCost(q, false);
            s += R(16, 274, 608, 150, 'dark', 12);
            const ex = c.scan === 'Seq Scan' ? [`Seq Scan on ${q.tab}  (actual time=0.02..${c.ms.toFixed(1)} rows=${q.match} loops=1)`, `  Filter: (${q.col} ...)`, `  Rows Removed by Filter: ${D.num(q.rows - q.match)}`, `  Buffers: shared hit=${D.num(c.pages * 0.6)} read=${D.num(c.pages * 0.4)}`, `Execution Time: ${c.ms.toFixed(1)} ms`] : [`Index Scan using ${q.tab}_${q.col}_idx on ${q.tab}  (actual time=0.01..${c.ms.toFixed(2)} rows=${q.match} loops=1)`, `  Index Cond: (${q.col} ...)`, `  Buffers: shared hit=${D.num(c.pages)}`, `Execution Time: ${c.ms.toFixed(2)} ms`, q.pk ? '-- already uses the primary key: nothing to fix' : `-- ${(c0.ms / c.ms).toFixed(0)}× faster than the Seq Scan`];
            ex.forEach((l, i) => { s += T(30, 298 + i * 22, D.esc(l.length > 88 ? l.slice(0, 87) + '…' : l), 'bb-w', 'start', `style="font-size:10.5px;${i === 0 ? 'font-weight:800' : ''}"`); });
            s += T(612, 456, 'timings from a simple cost model: illustrative', 'bb-s', 'end', 'style="font-style:italic"');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay('<button class="sbtn pri" data-a="ix">CREATE INDEX CONCURRENTLY</button><button class="sbtn" data-a="drop">DROP INDEX</button>', 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; const q = SQ.find(x => x.id === st.sqSel); if (q.pk) { api.toast('Already indexed by its primary key'); return; } if (a === 'ix' && !st.idx[q.id]) { st.idx[q.id] = true; api.toast(`Index on ${q.tab}(${q.col}) built`); } if (a === 'drop') st.idx[q.id] = false; draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.sqSel = g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: st => { const q = SQ.find(x => x.id === st.sqSel); return { title: 'Finding and fixing', lines: [C('-- postgresql.conf: log anything slower than 250 ms'), 'log_min_duration_statement = ' + N("'250ms'"), "shared_preload_libraries = 'pg_stat_statements'", '', D.sql('SELECT calls, round(total_exec_time) AS total_ms,'), D.sql('       round(mean_exec_time, 2) AS mean_ms, query'), D.sql('  FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;'), '', D.sql(`EXPLAIN (ANALYZE, BUFFERS) ${q.sql.replace('$1', "'...'")};`), D.sql(`CREATE INDEX CONCURRENTLY ${q.tab}_${q.col}_idx ON ${q.tab} (${q.col});`)], hl: st.idx[q.id] ? [9] : [8] }; },
        panel: st => { const tot = SQ.reduce((a, q) => a + sqCost(q, st.idx[q.id]).ms * q.calls, 0), base = SQ.reduce((a, q) => a + sqCost(q, false).ms * q.calls, 0); return { title: 'Database time', rows: [{ k: 'Total per hour', v: (tot / 1000).toFixed(0) + ' s', hl: true }, { k: 'Before any fix', v: (base / 1000).toFixed(0) + ' s' }, { k: 'Indexes added', v: Object.values(st.idx).filter(Boolean).length }], foot: 'Every index also slows writes a little and uses disk, so add the ones the workload needs, not every possible one.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'VACUUM and bloat', tag: 'Play',
        body: `<p>Thanks to <a href="#/transactions">MVCC</a>, an <code>UPDATE</code> writes a new row version and leaves the old one as a <b>dead tuple</b>. <b>VACUUM</b> marks dead space reusable; <b>autovacuum</b> runs it when dead tuples pass a threshold. One forgotten <b>long transaction</b> stops it: its snapshot might still need those old versions, so the table <b>bloats</b>.</p>
               <p>Run updates, then hold a long transaction open.</p>`,
        note: ['VACUUM FULL', 'Plain VACUUM reuses space inside the file but rarely shrinks it. <code>VACUUM FULL</code> rewrites the table compactly, holding an ACCESS EXCLUSIVE lock the whole time; tools like pg_repack do it online.'],
        scene(api) {
          const st = api.st; let tmr = null; const r = D.rng(5);
          if (!st.heap) st.heap = newHeap();
          const draw = () => {
            const H = st.heap, S = heapStats(H), thr = 4 + 0.2 * S.live;
            let s = T(16, 22, `table "accounts": ${S.pages} pages × ${SLOTS} slots · xid ${H.xid}${H.hold !== null ? ` · open snapshot since xid ${H.hold}` : ''}`, 'bb-b', 'start');
            H.pages.forEach((p, pi) => { const x = 16 + (pi % 6) * 102, y = 34 + Math.floor(pi / 6) * 54; s += R(x, y, 96, 48, 'alt', 6) + T(x + 4, y + 10, 'p' + pi, 'bb-s', 'start', 'style="font-size:8.5px"'); p.forEach((sl, si) => { const xx = x + 6 + (si % 4) * 22, yy = y + 14 + Math.floor(si / 4) * 16, held = sl.st === 'dead' && H.hold !== null && sl.xmax >= H.hold; s += `<rect x="${xx}" y="${yy}" width="19" height="13" rx="2" style="fill:${sl.st === 'live' ? 'var(--accent)' : sl.st === 'dead' ? (held ? 'var(--on)' : 'var(--bad)') : 'var(--panel)'};stroke:var(--line)"/>`; }); });
            const by = 260;
            const tiles = [['live rows', S.live, ''], ['dead tuples', S.dead, S.dead > thr ? 'bad' : ''], ['pages', S.pages, S.pages > 10 ? 'bad' : ''], ['bloat', Math.round((1 - S.live / (S.pages * SLOTS)) * 100) + '%', '']];
            tiles.forEach(([k, v, c], i) => { const x = 16 + i * 152; s += R(x, by, 144, 58, c || 'alt', 10) + T(x + 12, by + 20, k, 'bb-s', 'start') + T(x + 12, by + 46, v, 'bb-h', 'start', 'style="font-size:20px"'); });
            s += T(16, by + 80, `autovacuum ${st.av ? 'on' : 'OFF'}: triggers at dead > ${Math.round(thr)} (50 + 0.2 × rows in real PostgreSQL; scaled down here)`, 'bb-s', 'start');
            s += R(16, by + 92, 608, 40, 'acc', 8) + T(30, by + 117, D.esc(H.msg), 'bb-t', 'start', 'style="font-size:11.5px"');
            s += T(16, by + 150, 'teal live · red dead · amber dead but still visible to the open snapshot · white free', 'bb-s', 'start');
            api.svg(SVG(640, 520, s));
          };
          const tick = () => {
            const H = st.heap; if (!heapUpdate(H, r)) { H.msg = 'The table hit the demo size limit: that is bloat. Release the long transaction and VACUUM.'; stop(); }
            const S = heapStats(H), thr = 4 + 0.2 * S.live;
            if (st.av && S.dead > thr) { const v = heapVacuum(H); H.msg = `autovacuum: freed ${v.freed} dead tuples` + (v.kept ? `, kept ${v.kept} (still visible to the open snapshot)` : '') + '.'; }
            draw(); api.refresh();
          };
          const stop = () => { clearInterval(tmr); tmr = null; };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">⏵ UPDATEs</button><button class="sbtn ${st.av ? 'bb-sel' : ''}" data-a="av">autovacuum</button><button class="sbtn ${st.hold ? 'bb-sel' : ''}" data-a="hold">long transaction</button><button class="sbtn" data-a="vac">VACUUM</button><button class="sbtn" data-a="full">VACUUM FULL</button><button class="sbtn" data-a="reset">reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return; const H = st.heap;
            if (a === 'play') { if (tmr) { stop(); b.textContent = '⏵ UPDATEs'; } else { tmr = setInterval(tick, 260); b.textContent = '⏸ pause'; } }
            if (a === 'av') { st.av = !st.av; b.classList.toggle('bb-sel', st.av); }
            if (a === 'hold') { st.hold = !st.hold; b.classList.toggle('bb-sel', st.hold); H.hold = st.hold ? H.xid + 1 : null; H.msg = st.hold ? 'BEGIN; SELECT … in another session, never committed. Its snapshot pins every newer dead tuple.' : 'Long transaction ended. The next vacuum can clean everything.'; }
            if (a === 'vac') { const v = heapVacuum(H); H.msg = `VACUUM: freed ${v.freed}` + (v.kept ? `, could not remove ${v.kept}` : '') + '. Space is reusable; empty pages at the end are truncated.'; }
            if (a === 'full') { const live = []; H.pages.forEach(p => p.forEach(s => { if (s.st === 'live') live.push(s.row); })); const pages = []; for (let i = 0; i < live.length; i += SLOTS - 2) pages.push(Array.from({ length: SLOTS }, (_, k) => k < SLOTS - 2 && live[i + k] !== undefined ? { st: 'live', row: live[i + k] } : { st: 'free' })); H.pages = pages; H.msg = 'VACUUM FULL rewrote the table compactly, under an ACCESS EXCLUSIVE lock: nobody could read it meanwhile.'; api.toast('Table locked during the rewrite'); }
            if (a === 'reset') { stop(); st.heap = newHeap(); o.querySelector('[data-a=play]').textContent = '⏵ UPDATEs'; if (st.hold) st.heap.hold = st.heap.xid + 1; }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Watching vacuum', lines: [D.sql('SELECT relname, n_live_tup, n_dead_tup, last_autovacuum'), D.sql('  FROM pg_stat_user_tables ORDER BY n_dead_tup DESC;'), '', C('-- who is holding back cleanup?'), D.sql('SELECT pid, state, xact_start, query FROM pg_stat_activity'), D.sql('  WHERE xact_start < now() - interval \'10 min\';'), '', C('-- defaults'), 'autovacuum_vacuum_threshold = ' + N(50), 'autovacuum_vacuum_scale_factor = ' + N(0.2), 'idle_in_transaction_session_timeout = ' + N("'10min'") + '  ' + C('# off by default; set it')], hl: st.hold ? [4, 5] : [0] }),
        panel: st => { const S = heapStats(st.heap || newHeap()); return { title: 'Heap', rows: [{ k: 'Live', v: S.live }, { k: 'Dead', v: S.dead, hl: true }, { k: 'Pages', v: S.pages }, { k: 'Seq scan reads', v: S.pages + ' pages' }], foot: 'A real MVCC heap in miniature: each UPDATE writes a new version (on the same page if there is room, like a HOT update) and leaves a dead one.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Schema changes and lock queues', tag: 'Play',
        body: `<p><code>ALTER TABLE</code> needs an <b>ACCESS EXCLUSIVE</b> lock. If a long query holds even a read lock, the ALTER waits, and every new query <b>queues behind the ALTER</b> because PostgreSQL grants locks in order. A one-millisecond change becomes an outage.</p>
               <p>Run the timeline. Then try <code>lock_timeout</code>.</p>`,
        note: ['Safe migration habits', '<code>SET lock_timeout = \'2s\'</code> and retry; build indexes CONCURRENTLY; add columns first, backfill in batches, then add constraints with <code>NOT VALID</code> + <code>VALIDATE</code>. Since PostgreSQL 11, ADD COLUMN with a constant default is instant.'],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const Lg = lockSim(st.lk), X0 = 120, X1 = 620, xs = t => X0 + t / 30 * (X1 - X0), now = st.lkT;
            let s = T(16, 22, `${st.lk.rewrite ? 'ALTER COLUMN … TYPE (table rewrite, 6 s)' : 'ADD COLUMN (metadata only, instant)'}${st.lk.timeout ? ' · lock_timeout = 2s' : ''}`, 'bb-b', 'start');
            [0, 5, 10, 15, 20, 25, 30].forEach(t => { s += L(xs(t), 32, xs(t), 372, 'thin') + T(xs(t), 386, t + 's', 'bb-s'); });
            const lanes = Object.values(Lg); let y = 40, waitingNow = 0, appY = 0;
            lanes.forEach(({ r, segs }) => {
              const app = r.id.startsWith('app'), h = app ? 7 : 22; if (app && !appY) appY = y;
              if (!app) s += T(16, y + 15, r.who, 'bb-b', 'start', 'style="font-size:11px"');
              segs.forEach(([k, a, b]) => { if (a > now) return; const bb = Math.min(b, now); const c = k === 'run' ? (r.mode === 'AX' ? 'var(--accent-ink)' : 'var(--accent)') : k === 'fail' ? 'var(--ink)' : 'var(--bad)'; s += `<rect x="${xs(a)}" y="${y}" width="${Math.max(1.5, xs(bb) - xs(a))}" height="${h}" rx="2" style="fill:${c};opacity:${k === 'wait' ? .75 : 1}"/>`; if (k === 'wait' && a <= now && b > now) waitingNow++; if (k === 'fail' && !app) s += T(xs(a) + 4, y - 2, 'timeout', 'bb-s', 'start', 'style="font-size:9px"'); });
              y += app ? 9 : 30;
            });
            s += T(16, appY + 12, 'app queries', 'bb-b', 'start', 'style="font-size:11px"') + T(16, appY + 28, '(one per second)', 'bb-s', 'start') + T(16, appY + 50, 'red = waiting', 'bb-x', 'start', 'style="font-size:10px"') + T(16, appY + 64, 'teal = running', 'bb-a', 'start', 'style="font-size:10px"');
            s += L(xs(Math.min(now, 30)), 32, xs(Math.min(now, 30)), 372, 'on');
            const appWaits = lanes.filter(l => l.r.id.startsWith('app')).map(l => l.segs.filter(sg => sg[0] === 'wait').reduce((a, sg) => a + sg[2] - sg[1], 0)), worst = Math.max(...appWaits);
            s += R(16, 396, 608, 30, worst > 3 ? 'bad' : 'ok', 8) + T(28, 416, `worst app query waited ${worst.toFixed(1)} s · ${waitingNow} waiting at t=${Math.min(now, 30).toFixed(1)}s`, worst > 3 ? 'bb-x' : 'bb-g', 'start');
            api.svg(SVG(640, 486, s));
          };
          const play = () => { clearInterval(tmr); st.lkT = 0; tmr = setInterval(() => { st.lkT += 0.4; draw(); if (st.lkT >= 31) { clearInterval(tmr); api.refresh(); } }, 50); };
          const o = api.overlay(`<button class="sbtn pri" data-a="play">▶ run timeline</button><button class="sbtn ${st.lk.long ? 'bb-sel' : ''}" data-k="long">long SELECT</button><button class="sbtn ${st.lk.rewrite ? 'bb-sel' : ''}" data-k="rewrite">table rewrite</button><button class="sbtn ${st.lk.timeout ? 'bb-sel' : ''}" data-k="timeout">lock_timeout + retry</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { st.lk[b.dataset.k] = !st.lk[b.dataset.k]; b.classList.toggle('bb-sel', st.lk[b.dataset.k]); } play(); api.refresh(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'A safer migration', lines: [D.sql("SET lock_timeout = '2s';"), D.sql('ALTER TABLE orders ADD COLUMN note text;   -- instant'), C('-- on "canceling statement due to lock timeout": wait, retry'), '', C('-- who is blocking whom?'), D.sql('SELECT pid, pg_blocking_pids(pid) AS blocked_by, query'), D.sql("  FROM pg_stat_activity WHERE wait_event_type = 'Lock';"), '', C('-- big changes without long locks'), D.sql('CREATE INDEX CONCURRENTLY orders_note_idx ON orders (note);'), D.sql('ALTER TABLE orders ADD CONSTRAINT c CHECK (amount > 0) NOT VALID;'), D.sql('ALTER TABLE orders VALIDATE CONSTRAINT c;')], hl: st.lk.timeout ? [0, 2] : [1] }),
        panel: st => { const Lg = lockSim(st.lk), w = Object.values(Lg).filter(l => l.r.id.startsWith('app')).map(l => l.segs.filter(s => s[0] === 'wait').reduce((a, s) => a + s[2] - s[1], 0)); return { title: 'Lock queue', rows: [{ k: 'App queries blocked', v: w.filter(x => x > 0.05).length + ' / ' + w.length, hl: true }, { k: 'Worst wait', v: Math.max(...w).toFixed(1) + ' s' }, { k: 'ALTER finished at', v: (() => { const r = Lg.alter.segs.filter(s => s[0] === 'run').pop(); return r ? r[2].toFixed(1) + ' s' : 'never'; })() }], foot: 'A real FIFO lock manager: a request is granted only if it conflicts with no held lock and no earlier waiter. ACCESS EXCLUSIVE conflicts with everything.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Monitoring what matters', tag: 'Deep dive',
        body: `<p>Four numbers catch most PostgreSQL emergencies early: <b>cache hit ratio</b>, <b>replication lag</b>, sessions <b>waiting on locks</b>, and the age of the oldest unfrozen <b>transaction ID</b>. XIDs are 32-bit; if <code>VACUUM</code> can't freeze old rows before about 2 billion transactions, PostgreSQL stops accepting writes to protect data: <b>wraparound</b>.</p>
               <p>Inject incidents and watch the dashboard.</p>`,
        note: ['It really happens', 'Sentry (2015) and Mailchimp\'s Mandrill (2019) both had long outages caused by transaction ID wraparound protection. Alert on <code>age(datfrozenxid)</code> long before it nears 2 billion.'],
        scene(api) {
          const st = api.st; let tmr = null;
          if (!st.mon) st.mon = { hit: [], lag: [], lock: [], xid: [], v: { hit: 99.6, lag: 0.05, lock: 0, xid: 120 }, r: D.rng(3) };
          const step = () => {
            const M = st.mon, v = M.v, r = M.r, I = st.inc;
            v.hit = I.ram ? Math.max(88, v.hit - 0.8) + (r() - 0.5) * 0.4 : Math.min(99.7, v.hit + 0.6) + (r() - 0.5) * 0.1;
            v.lag = I.net ? v.lag + 4 + r() * 3 : Math.max(0.02, v.lag * 0.5 + r() * 0.05);
            v.lock = I.ddl ? Math.min(55, v.lock + 3 + r() * 3) : Math.max(0, v.lock * 0.4 + (r() < 0.2 ? 1 : 0));
            v.xid = I.idle ? Math.min(2147, v.xid + 40) : v.xid + 6 > 200 ? 30 + r() * 10 : v.xid + 6;   // autovacuum freezes at 200M
            MET.forEach(m => { M[m.id].push(v[m.id]); if (M[m.id].length > 60) M[m.id].shift(); });
          };
          const draw = () => {
            const M = st.mon; let s = '';
            MET.forEach((m, i) => {
              const x = 16 + (i % 2) * 308, y = 12 + Math.floor(i / 2) * 182, w = 300, h = 172, v = M.v[m.id], cls = m.bad(v) ? 'bad' : m.warn(v) ? 'on' : 'ok', sel = st.metSel === m.id;
              s += `<g data-id="m${m.id}">` + R(x, y, w, h, cls, 12, sel ? 'style="stroke-width:3.5"' : '') + T(x + 14, y + 24, m.name, 'bb-b', 'start') + T(x + 14, y + 60, m.fmt(v), cls === 'bad' ? 'bb-x' : cls === 'on' ? 'bb-o' : 'bb-g', 'start', 'style="font-size:28px"');
              const ys = val => y + h - 14 - (val - m.min) / (m.max - m.min) * (h - 88), pts = M[m.id].map((val, j) => `${x + 14 + j * (w - 28) / 59},${ys(Math.min(m.max, Math.max(m.min, val)))}`);
              if (m.id === 'xid') s += L(x + 14, ys(2147 - 40), x + w - 14, ys(2147 - 40), 'bad', 'stroke-dasharray="4 3"') + T(x + w - 14, ys(2147 - 40) + 12, 'wraparound protection', 'bb-x', 'end', 'style="font-size:9px"') + L(x + 14, ys(200), x + w - 14, ys(200), 'thin', 'stroke-dasharray="3 3"') + T(x + w - 14, ys(200) - 3, 'freeze_max_age 200M', 'bb-s', 'end', 'style="font-size:9px"');
              if (pts.length > 1) s += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:var(--ink2);stroke-width:2"/>`;
              s += '</g>';
            });
            api.svg(SVG(640, 424, s));
          };
          const o = api.overlay(INC.map(([k, n]) => `<button class="sbtn bb-chip ${st.inc[k] ? 'bb-sel' : ''}" data-i="${k}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.i; st.inc[k] = !st.inc[k]; b.classList.toggle('bb-sel', st.inc[k]); st.metSel = INC.find(x => x[0] === k)[2]; api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.metSel = g.dataset.id.slice(1); draw(); api.refresh(); });
          for (let i = 0; i < 40; i++) step();
          tmr = setInterval(() => { step(); draw(); }, 350);
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => { const m = MET.find(x => x.id === st.metSel); return { title: m.name, lines: m.sql.map(l => /^--/.test(l.trim()) ? C(D.esc(l)) : D.sql(l)).concat(['', C('-- export all of these with postgres_exporter'), C('-- (Prometheus) or your cloud\'s monitoring')]), hl: [0] }; },
        panel: st => { const v = st.mon ? st.mon.v : { hit: 99.6, lag: 0.05, lock: 0, xid: 120 }; return { title: 'Now', rows: MET.map(m => ({ k: m.name, v: m.fmt(v[m.id]), hl: m.warn(v[m.id]) })), foot: 'Click a tile for the query behind it. Alert on trends, not just thresholds: a steadily climbing XID age is a warning weeks ahead.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Production is about the boring things: <b>tested restores</b>, <b>pooled connections</b>, finding slow queries by <b>total time</b>, keeping <b>vacuum</b> unblocked, migrating with <b>lock_timeout</b>, and watching four metrics. Click a symptom for its likely cause.</p>
               <p>That completes the course, from a single table to running databases at scale.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = '';
            TRI.forEach((p, i) => { const y = 14 + i * 50; s += `<g data-id="tr${i}">` + R(16, y, 608, 42, st.tri === i ? 'on' : 'alt', 9) + T(30, y + 26, D.esc(p[0]), 'bb-t', 'start', 'style="font-size:12.5px"') + '</g>'; });
            const p = TRI[st.tri];
            s += `<g class="bb-pop">` + R(16, 276, 608, 150, 'acc', 12) + T(34, 302, 'likely cause', 'bb-s', 'start') + D.para(34, 324, p[1], 80, 'bb-b', 18) + T(34, 370, 'first move', 'bb-s', 'start') + D.para(34, 392, p[2], 82, 'bb-t', 17) + '</g>';
            api.svg(SVG(640, 436, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.tri = +g.dataset.id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'A production checklist', lines: [C('# backups: base + WAL archiving, restore drill weekly'), C('# PgBouncer in front; max_connections stays small'), C('# pg_stat_statements on; review top total_exec_time'), C('# autovacuum on; idle_in_transaction_session_timeout set'), C('# migrations: lock_timeout + retry, CONCURRENTLY'), C('# alerts: hit ratio, replication lag, lock waits, XID age')], hl: [] }),
        quiz: [
          { q: 'Your RPO target is 1 minute. Which setup can meet it?', o: ['Nightly pg_dump', 'Base backups plus continuous WAL archiving', 'Weekly base backups only'], a: 1, why: 'Archived WAL lets you replay up to moments before the failure; dumps and base backups alone lose everything since they ran.' },
          { q: 'An ALTER TABLE is waiting for a lock behind a long SELECT. What happens to new simple queries on that table?', o: ['They run normally', 'They queue behind the ALTER, so the app stalls', 'They are automatically retried on a replica'], a: 1, why: 'Locks are granted in order; new ACCESS SHARE requests conflict with the waiting ACCESS EXCLUSIVE. Use lock_timeout.' },
          { q: 'Dead tuples keep growing even though autovacuum runs. What is the usual culprit?', o: ['Too many indexes', 'A long-running or idle-in-transaction session holding an old snapshot', 'The cache hit ratio is too high'], a: 1, why: 'VACUUM cannot remove versions that an open snapshot might still need.' },
        ],
      },
    ],
  });
})();
