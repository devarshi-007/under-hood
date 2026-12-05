// Lesson · Designing a Real System (capstone)
// ── shared Distributed-Systems kit (guarded: identical copy in each dist lesson, load order doesn't matter) ──
window.DSB = window.DSB || (() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .dsb-t{fill:var(--ink);font:600 12px var(--sans)} svg .dsb-b{fill:var(--ink);font:800 14px var(--sans)} svg .dsb-h{fill:var(--ink);font:800 17px var(--sans)}
    svg .dsb-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dsb-m{fill:var(--ink);font:700 12px var(--mono)} svg .dsb-w{fill:#fff;font:700 12px var(--mono)} svg .dsb-wb{fill:#fff;font:800 13px var(--sans)}
    svg .dsb-dk{fill:#2a1d00;font:700 12px var(--mono)} svg .dsb-bad{fill:var(--bad)} svg .dsb-acc{fill:var(--accent)} svg .dsb-onf{fill:#b87700}
    :root[data-theme=dark] svg .dsb-onf{fill:var(--on)}
    svg .dsb-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dsb-x.alt{fill:var(--panel2)} svg .dsb-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsb-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .dsb-x.hot{fill:var(--on);stroke:var(--on)} svg .dsb-x.bad{fill:var(--bad);stroke:var(--bad)}
    svg .dsb-x.badsoft{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad)}
    svg .dsb-x.ink{fill:#2a2c33;stroke:#2a2c33} :root[data-theme=dark] svg .dsb-x.ink{fill:#3b3f4b;stroke:#4a4f5c} svg .dsb-x.teal{fill:var(--accent);stroke:var(--accent)} svg .dsb-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
    svg .dsb-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3} svg .dsb-x.none{fill:transparent;stroke:none}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .dsb-x,svg [data-id]:hover .dsb-n{stroke:var(--accent);stroke-width:3}
    svg .dsb-n{fill:var(--panel);stroke:var(--ink);stroke-width:2.2} svg .dsb-n.lead{fill:var(--accent);stroke:var(--accent-ink)} svg .dsb-n.cand{fill:var(--on);stroke:#9a6200}
    svg .dsb-n.down{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:5 4} svg .dsb-n.bad{fill:var(--bad);stroke:var(--bad)} svg .dsb-n.soft{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsb-n.warm{fill:var(--on-soft);stroke:var(--on)}
    svg .dsb-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dsb-l.acc{stroke:var(--accent)} svg .dsb-l.on{stroke:var(--on);stroke-width:3} svg .dsb-l.bad{stroke:var(--bad);stroke-width:2.5}
    svg .dsb-l.dash{stroke-dasharray:6 5} svg .dsb-l.thin{stroke-width:1;stroke:var(--line)} svg .dsb-l.ink{stroke:var(--ink)} svg .dsb-l.fat{stroke-width:7;stroke-linecap:round}
    svg .dsb-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
    svg .dsb-l.cut{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:3 6}
    svg .dsb-hit{stroke:transparent;stroke-width:16;fill:none;cursor:pointer} svg [data-id]:hover .dsb-l{stroke:var(--accent)}
    svg .dsb-msg{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .dsb-msg.acc{fill:var(--accent)} svg .dsb-msg.bad{fill:var(--bad)} svg .dsb-msg.ink{fill:var(--ink);stroke:var(--panel)}
    svg .dsb-msg.soft{fill:var(--panel);stroke:var(--ink)} svg .dsb-msg.blue{fill:#4f6fd8} svg .dsb-msg.pink{fill:#c43d70}
    svg .dsb-blink{animation:blink 1.1s infinite} svg .dsb-pop{animation:dsbpop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
    @keyframes dsbpop{from{transform:scale(.4);opacity:0}}
    svg .dsb-ar{fill:var(--ink3)} svg .dsb-arA{fill:var(--accent)} svg .dsb-arO{fill:var(--on)} svg .dsb-arB{fill:var(--bad)} svg .dsb-arK{fill:var(--ink)}
    .dsb-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .dsb-sl input{width:110px} .dsb-sl.sm{padding:6px 9px;gap:5px} .dsb-sl.sm input{width:58px} .dsb-sl.sm b{min-width:18px} .dsb-sl b{min-width:34px;text-align:right}
    .dsb-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;pointer-events:none} .dsb-row>*{pointer-events:auto}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('dsb-a', 'dsb-ar')}${mk('dsb-aA', 'dsb-arA')}${mk('dsb-aO', 'dsb-arO')}${mk('dsb-aB', 'dsb-arB')}${mk('dsb-aK', 'dsb-arK')}</defs>${s}</svg>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="dsb-x ${cls}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, cls = 'dsb-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="dsb-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#dsb-a${ar === 1 ? '' : ar})"` : ''}/>`;
  const C = (x, y, r, cls = 'dsb-n', ex = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
  const KW = /^(def|return|if|elif|else|while|for|in|not|and|or|import|from|class|try|except|finally|with|as|None|True|False|func|go|select|case|switch|var|const|type|struct|range|nil|break|continue|int|long|void|new|null|true|false|function|let|await|async|BEGIN|COMMIT|INSERT|INTO|VALUES|UPDATE|SET|WHERE|SELECT|FROM|ON|CONFLICT|DO|NOTHING|ROLLBACK)$/;
  function hl(line, lang = 'py') {
    const re = lang === 'sh' || lang === 'py' ? /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_][\w]*)|(\b\d+(?:\.\d+)?\b)/g
      : lang === 'sql' ? /(--.*$)|('[^']*')|([A-Za-z_]\w*)|(\b\d+\b)/g
      : /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) out += lang !== 'sh' && KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : esc(m[3]);
      else out += `<span class="n">${m[4]}</span>`;
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }
  const code = (title, src, lang, hlI = []) => ({ title, lines: src.map(l => hl(l, lang)), hl: hlI });
  const PAL = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0'];
  // pointerdown, not click: animated scenes redraw every frame, which would swallow a click
  const onClick = (api, fn) => api.stage.addEventListener('pointerdown', e => { if (e.button) return; const g = e.target.closest('[data-id]'); if (g) { e.preventDefault(); fn(g.dataset.id, g, e); } });
  const timers = api => { const ts = []; const o = { after(ms, f) { ts.push(setTimeout(f, ms)); }, every(ms, f) { const h = setInterval(f, ms); ts.push(h); return h; }, clear() { ts.forEach(h => { clearTimeout(h); clearInterval(h); }); ts.length = 0; } }; api.onLeave(o.clear); return o; };
  // overlay: buttons carry data-b, sliders carry data-s; fn(id, el, overlay)
  const bar = (api, html, fn, pos = 'bottom') => {
    const o = api.overlay(html, pos);
    if (o._dsbC) { o.removeEventListener('click', o._dsbC); o.removeEventListener('input', o._dsbI); }   // re-used overlay: drop old handlers
    o._dsbC = e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); };
    o._dsbI = e => { const s = e.target.closest('[data-s]'); if (s) { const lb = s.parentElement.querySelector('b'); fn(s.dataset.s, s, o); if (lb && s._fmt) lb.innerHTML = s._fmt(+s.value); } };
    o.addEventListener('click', o._dsbC); o.addEventListener('input', o._dsbI);
    o.querySelectorAll('[data-s]').forEach(s => { const f = FMT[s.dataset.s]; if (f) s._fmt = f; });
    return o;
  };
  const FMT = {};
  const btn = (id, label, pri, cls = '') => `<button class="sbtn ${pri ? 'pri' : ''} ${cls}" data-b="${id}">${label}</button>`;
  const sld = (id, label, min, max, val, step = 1, fmt = v => v, cls = '') => { FMT[id] = fmt; return `<label class="dsb-sl ${cls}">${label} <input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b>${fmt(+val)}</b></label>`; };
  const row = h => `<div class="dsb-row">${h}</div>`;
  const setPri = (o, sel, on) => o.querySelectorAll(sel).forEach(b => b.classList.toggle('pri', on(b)));
  // animation loop: f(dt ms), auto-stopped when the step changes
  const loop = (api, f) => {
    let raf = 0, last = 0, on = false;
    const fr = t => { const dt = last ? Math.min(50, t - last) : 16; last = t; f(dt); if (on) raf = requestAnimationFrame(fr); };
    const o = { start() { if (on) return; on = true; last = 0; raf = requestAnimationFrame(fr); }, stop() { on = false; cancelAnimationFrame(raf); }, get on() { return on; } };
    api.onLeave(o.stop); return o;
  };
  // ── tiny message network: crashed nodes, cut links, per-message delay ──
  const lk = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function Net() {
    return {
      t: 0, msgs: [], down: new Set(), cut: new Set(), seq: 0,
      ok(a, b) { return !this.down.has(a) && !this.down.has(b) && !this.cut.has(lk(a, b)); },
      send(a, b, kind, data = {}, delay = 40) { if (this.down.has(a)) return null; const m = { id: ++this.seq, a, b, kind, data, t0: this.t, t1: this.t + delay, dead: false }; this.msgs.push(m); return m; },
      // advance time; deliver(m) for arrivals. Messages over a cut link or to a crashed node die (shown briefly in red)
      step(dt, deliver) {
        this.t += dt; const now = this.t, keep = [];
        for (const m of this.msgs) {
          if (m.dead) { if (now - m.deadAt < 260) keep.push(m); continue; }
          if (this.cut.has(lk(m.a, m.b)) || m.drop) { m.dead = true; m.deadAt = now; m.dieF = Math.min(1, (now - m.t0) / (m.t1 - m.t0)); keep.push(m); continue; }
          if (now >= m.t1) { if (!this.down.has(m.b)) deliver(m); else { m.dead = true; m.deadAt = now; m.dieF = 1; keep.push(m); } continue; }
          keep.push(m);
        }
        this.msgs = keep;
      },
      clear() { this.msgs = []; },
      // draw in-flight messages between node positions P[i] = [x,y]
      draw(P, cls = () => '', r = 6) {
        return this.msgs.map(m => {
          const f = m.dead ? m.dieF : Math.min(1, Math.max(0, (this.t - m.t0) / (m.t1 - m.t0)));
          const [x1, y1] = P[m.a], [x2, y2] = P[m.b];
          const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
          if (m.dead) return `<g opacity="${Math.max(0, 1 - (this.t - m.deadAt) / 260)}"><circle class="dsb-msg bad" cx="${x}" cy="${y}" r="${r + 1}"/><text class="dsb-w" x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:10px">✕</text></g>`;
          return `<circle class="dsb-msg ${cls(m)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
        }).join('');
      },
    };
  }
  const ring = (n, cx, cy, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i * 2 * Math.PI / n), cy + r * Math.sin(a0 + i * 2 * Math.PI / n)]);
  // 32-bit hash (FNV-1a + murmur3 finaliser) for sharding demos
  const hash32 = s => { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { esc, SVG, R, T, L, C, hl, code, PAL, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring, hash32, rng };
})();
(() => {
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, Net, hash32, rng } = window.DSB;
  const W = 680;
  const B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const b62 = n => { n = BigInt(n); if (n === 0n) return '0'; let s = ''; while (n > 0n) { s = B62[Number(n % 62n)] + s; n /= 62n; } return s; };
  const fmt = (n, d = 1) => { const a = Math.abs(n); return a >= 1e12 ? (n / 1e12).toFixed(d) + 'T' : a >= 1e9 ? (n / 1e9).toFixed(d) + 'B' : a >= 1e6 ? (n / 1e6).toFixed(d) + 'M' : a >= 1e3 ? (n / 1e3).toFixed(d) + 'k' : (+n).toFixed(a < 10 && a % 1 ? 1 : 0); };
  const fmtB = n => n >= 1e15 ? (n / 1e15).toFixed(1) + ' PB' : n >= 1e12 ? (n / 1e12).toFixed(1) + ' TB' : n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : (n / 1e3).toFixed(1) + ' kB';
  const rnd = rng(20261205);
  const code7 = (k = 7) => Array.from({ length: k }, () => B62[Math.floor(rnd() * 62)]).join('');
  const utilCls = u => u >= 1 ? 'bad' : u >= 0.7 ? 'hot' : 'teal';
  const pct = u => u > 0 && u < 0.01 ? '<1%' : (u >= 10 ? '>999' : Math.round(u * 100)) + '%';

  // back-of-envelope numbers, shared by several steps (from step 1's sliders)
  const est = st => {
    const E = st.est, perDay = Math.pow(10, E.day / 10) * 1e6;
    const w = perDay / 86400, r = w * E.ratio, recs = perDay * 365 * E.years;
    return { perDay, w, r, peakW: w * 3, peakR: r * 3, recs, bytes: recs * E.bytes, egress: r * 3 * 500, cacheRAM: perDay * E.ratio * 0.2 * E.bytes };
  };
  // Zipf(s=1) hit ratio when the hottest C of M items are cached: H(C)/H(M)
  const zipfHit = (C, M) => C < 1 ? 0 : Math.min(1, (Math.log(C) + 0.5772) / (Math.log(M) + 0.5772));

  // ════════════ the architecture (steps 6 & 8) ════════════
  // capacities are illustrative round numbers for one instance
  const COMP = {
    users: { x: 10, y: 215, w: 74, h: 70, name: 'Users', cap: 0 },
    lb: { x: 98, y: 215, w: 112, h: 70, name: 'Load balancer', role: 'health checks', cap: 400000, n: 2, max: 8 },
    api: { x: 224, y: 215, w: 122, h: 70, name: 'API servers', role: 'stateless', cap: 5000, n: 6, max: 64 },
    id: { x: 224, y: 350, w: 122, h: 70, name: 'Snowflake IDs', role: 'in each API server', cap: 4096000, n: 6, max: 64, fixed: true },
    cache: { x: 392, y: 85, w: 130, h: 70, name: 'Cache cluster', role: 'hot links', cap: 100000, n: 3, max: 64 },
    db: { x: 392, y: 215, w: 130, h: 70, name: 'DB shards', role: '3 replicas each', cap: 10000, n: 4, max: 64 },
    q: { x: 392, y: 350, w: 130, h: 70, name: 'Click log (Kafka)', role: 'async events', cap: 20000, n: 4, max: 64 },
    batch: { x: 548, y: 350, w: 116, h: 70, name: 'Analytics', role: 'Spark / Flink', cap: 50000, n: 2, max: 64 },
  };
  const ORDER = [
    { add: [], cap: 'One API server and one database. Simple, and fine for a demo.' },
    { add: ['lb'], cap: 'A load balancer lets you run many stateless API servers.', link: 'failures' },
    { add: ['cache'], cap: 'A cache absorbs the hot redirects before they reach the DB.', link: 'caching' },
    { add: ['shard'], cap: 'Shard the DB by hash(code); each shard has 3 replicas.', link: 'sharding' },
    { add: ['id'], cap: 'Each API server makes its own Snowflake IDs: no shared counter.', link: 'clocks' },
    { add: ['q'], cap: 'Clicks go to a log asynchronously, so redirects stay fast.', link: 'streams' },
    { add: ['batch'], cap: 'Batch and stream jobs turn the click log into analytics.', link: 'mapreduce' },
  ];
  const has = (A, k) => ORDER.slice(0, A.stage + 1).some(o => o.add.includes(k));
  const loads = (A, rps) => {
    const reads = rps * 0.99, writes = rps * 0.01, hit = has(A, 'cache') ? 0.9 : 0;
    const n = k => A.n[k];
    const out = {
      lb: has(A, 'lb') ? rps / (n('lb') * COMP.lb.cap) : null,
      api: rps / ((has(A, 'lb') ? n('api') : 1) * COMP.api.cap),
      cache: has(A, 'cache') ? reads / (n('cache') * COMP.cache.cap) : null,
      db: (reads * (1 - hit) + writes + (has(A, 'q') ? 0 : reads * 0.5)) / ((has(A, 'shard') ? n('db') : 1) * COMP.db.cap),
      id: has(A, 'id') ? writes / (n('api') * COMP.id.cap) : null,
      q: has(A, 'q') ? reads / (n('q') * COMP.q.cap) : null,
      batch: has(A, 'batch') ? reads / (n('batch') * COMP.batch.cap) : null,
    };
    return out;
  };
  const LESSONS = {
    users: [['rpc', 'RPC & Serialization'], ['failures', 'Failures & Partitions']],
    lb: [['failures', 'Failures & Partitions'], ['gossip', 'Gossip & Membership']],
    api: [['rpc', 'RPC & Serialization'], ['chaos', 'Testing & Chaos Engineering']],
    id: [['clocks', 'Time, Clocks & Ordering'], ['leases', 'Leases & Fencing']],
    cache: [['caching', 'Distributed Caching'], ['sharding', 'Consistent Hashing']],
    db: [['sharding', 'Sharding'], ['replication', 'Replication'], ['raft', 'Raft'], ['leases', 'Leases & Fencing'], ['txns', '2PC & Sagas']],
    q: [['streams', 'Logs, Queues & Exactly-Once'], ['crdts', 'CRDT counters']],
    batch: [['mapreduce', 'Batch & Stream Processing']],
  };
  const EDGES = [['users', 'lb'], ['lb', 'api'], ['api', 'cache'], ['api', 'db'], ['api', 'id'], ['api', 'q'], ['q', 'batch']];
  const anchor = (k, side) => { const c = COMP[k]; return side === 'r' ? [c.x + c.w, c.y + c.h / 2] : side === 'l' ? [c.x, c.y + c.h / 2] : side === 't' ? [c.x + c.w / 2, c.y] : [c.x + c.w / 2, c.y + c.h]; };
  const edgePts = (a, b) => {
    if (a === 'api' && b === 'id') return [anchor('api', 'b'), anchor('id', 't')];
    if (a === 'api' && (b === 'cache' || b === 'q')) { const [x1, y1] = anchor('api', 'r'), [x2, y2] = anchor(b, 'l'); return [[x1, y1 + (b === 'cache' ? -14 : 14)], [x2, y2]]; }
    return [anchor(a, 'r'), anchor(b, 'l')];
  };
  function archScene(api, A, o = {}) {
    let dots = [], acc = 0, fr = 0;
    const visible = k => k === 'users' || k === 'api' || k === 'db' || has(A, k);
    const edgeOn = ([a, b]) => visible(a) && visible(b);
    const edgesNow = () => { const e = EDGES.filter(edgeOn); if (!has(A, 'lb')) e.push(['users', 'api']); return e; };
    const draw = () => {
      const rps = o.rps ? o.rps() : 0, U = loads(A, rps);
      const worst = Object.entries(U).filter(([, v]) => v !== null).sort((a, b) => b[1] - a[1])[0];
      let s = '';
      const E = edgesNow();
      E.forEach(([a, b]) => { const [[x1, y1], [x2, y2]] = edgePts(a, b); s += L(x1, y1, x2, y2, a === 'api' && b === 'q' ? 'dash' : '', 1); });
      dots.forEach(d => { const [[x1, y1], [x2, y2]] = edgePts(d.a, d.b); s += C(x1 + (x2 - x1) * d.f, y1 + (y2 - y1) * d.f, 3.5, 'dsb-msg ' + d.c); });
      Object.entries(COMP).forEach(([k, c]) => {
        if (!visible(k)) return;
        const u = U[k], sel = o.sel && o.sel() === k;
        const n = k === 'users' ? null : k === 'api' && !has(A, 'lb') ? 1 : k === 'db' && !has(A, 'shard') ? 1 : k === 'id' ? A.n.api : A.n[k];
        const cls = k === 'users' ? 'acc' : u >= 1 ? 'badsoft' : sel ? 'on' : 'alt';
        let g = R(c.x, c.y, c.w, c.h, cls, 10, sel ? 'style="stroke-width:3"' : '');
        if (k === 'users') g += T(c.x + c.w / 2, c.y + 32, '🌍', '', 'middle', 'style="font-size:22px"') + T(c.x + c.w / 2, c.y + 56, rps ? fmt(rps) + '/s' : 'users', 'dsb-s', 'middle');
        else {
          g += T(c.x + 8, c.y + 18, k === 'db' && !has(A, 'shard') ? 'Database' : c.name, 'dsb-t', 'start', 'style="font-size:11.5px"') + T(c.x + c.w - 6, c.y + 18, '×' + n, 'dsb-m', 'end', 'style="font-size:11px"');
          if (u !== null && u !== undefined && o.rps) { g += R(c.x + 8, c.y + 30, c.w - 16, 12, '', 4, 'style="fill:var(--panel2);stroke:var(--line)"') + R(c.x + 8, c.y + 30, Math.min(1, u) * (c.w - 16), 12, utilCls(u), 4) + T(c.x + c.w / 2, c.y + 60, pct(u) + (k === 'id' ? '' : ' busy'), u >= 1 ? 'dsb-m dsb-bad' : 'dsb-s', 'middle'); }
          else g += T(c.x + c.w / 2, c.y + 44, c.role || '', 'dsb-s', 'middle', 'style="font-size:10.5px"') + (o.sel ? T(c.x + c.w / 2, c.y + 61, sel ? 'selected' : 'lessons ›', sel ? 'dsb-s dsb-onf' : 'dsb-s dsb-acc', 'middle', 'style="font-size:10px"') : '');
          if (worst && worst[0] === k && worst[1] >= 0.7 && o.rps) g += T(c.x + c.w / 2, c.y - 7, worst[1] >= 1 ? '⚠ saturated first' : 'busiest', 'dsb-s ' + (worst[1] >= 1 ? 'dsb-bad dsb-blink' : 'dsb-onf'), 'middle');
        }
        s += `<g data-id="${k}" ${A.pop === k ? 'class="dsb-pop"' : ''}>${g}</g>`;
      });
      if (o.caption) s += T(340, 30, o.caption(), 'dsb-b', 'middle');
      if (o.foot) s += T(340, 52, o.foot(), 'dsb-s', 'middle');
      api.svg(SVG(W, 500, s));
      return U;
    };
    const lp = loop(api, dt => {
      const rps = o.rps ? o.rps() : 3000;
      acc += dt * Math.min(0.03, 0.004 + Math.log10(Math.max(10, rps)) * 0.003);
      const E = edgesNow();
      while (acc >= 1 && dots.length < 140) { acc--; const first = E.find(e => e[0] === 'users'); dots.push({ a: first[0], b: first[1], f: 0, c: 'soft' }); }
      const nd = [];
      dots.forEach(d => {
        d.f += dt / 520;
        if (d.f < 1) { nd.push(d); return; }
        if (d.b === 'lb') nd.push({ a: 'lb', b: 'api', f: 0, c: d.c });
        else if (d.b === 'api') {
          const r = Math.random();
          const opts = E.filter(e => e[0] === 'api').map(e => e[1]);
          let to = 'db';
          if (r < 0.04 && opts.includes('id')) to = 'id';
          else if (opts.includes('cache') && r < 0.85) to = 'cache';
          nd.push({ a: 'api', b: to, f: 0, c: to === 'db' ? 'acc' : to === 'cache' ? '' : 'blue' });
          if (opts.includes('q') && Math.random() < 0.5) nd.push({ a: 'api', b: 'q', f: 0, c: 'pink' });
        } else if (d.b === 'q' && E.some(e => e[0] === 'q')) nd.push({ a: 'q', b: 'batch', f: 0, c: 'pink' });
      });
      dots = nd;
      draw(); if (++fr % 15 === 0) api.refresh();
    });
    lp.start();
    return draw;
  }

  Course.register({
    id: 'design',
    state: () => ({
      est: { day: 20, ratio: 100, years: 5, bytes: 500 },
      api: { links: [], cache: {}, perm: false, idem: true, log: [], clicks: 0, busy: false, last: null },
      ids: { mode: 'snow', worker: 7, list: [], seq: 0, lastMs: -1, n: 9, ctr: 125000, block: false, held: 0, trips: 0, srv: 0 },
      sh: { n: 8, cache: 1, key: 'hash' },
      rp: { mode: 'async', ryw: false },
      ar: { stage: 0, n: { lb: 2, api: 6, cache: 3, db: 4, q: 4, batch: 2 }, t: 25, pop: null },
      big: { scale: 20, fx: { edge: false, regions: false, parts: false, tier: false, stream: false } },
      qc: { sel: 'db' },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Requirements & estimates', tag: 'Play',
        body: `<p>Time to use everything. We'll design a <b>URL shortener</b>: turn a long URL into <code>sho.rt/aB3x9Q</code> and redirect anyone who visits it. Start like a professional: write the <b>requirements</b>, then do a <b>back-of-envelope estimate</b> of load and storage.</p>
               <p>Drag the sliders. Every later step sizes itself from these numbers.</p>`,
        note: ['Requirements first', '<b>Functional</b>: shorten, redirect, optional custom alias, click counts. <b>Non-functional</b>: redirects must be fast (&lt; 50 ms) and highly available; a link must never point to the wrong place. Reads vastly outnumber writes.'],
        scene(api) {
          const st = api.st; let t0 = performance.now();
          const ref = [['writes/s', 'peak', 'peakW', 10000, '1 SQL primary ≈ 10k writes/s'], ['redirects/s', 'peak', 'peakR', 100000, '1 Redis node ≈ 100k ops/s'], ['storage', 'total', 'bytes', 2e13, '1 big disk ≈ 20 TB'], ['cache RAM', 'hot 20%', 'cacheRAM', 2.56e11, '1 server ≈ 256 GB RAM']];
          const draw = () => {
            const e = est(st); let s = '';
            const made = e.w * (performance.now() - t0) / 1000;
            s += T(340, 32, `${fmt(e.perDay)} new links/day  ·  ${st.est.ratio} reads per write  ·  ${st.est.years} years  ·  ${st.est.bytes} B/link`, 'dsb-b', 'middle');
            ref.forEach(([lab, sub, key, cap, capLab], i) => {
              const x = 30 + (i % 2) * 320, y = 56 + Math.floor(i / 2) * 150, v = e[key], need = Math.max(1, Math.ceil(v / cap));
              s += R(x, y, 300, 134, 'alt', 12);
              s += T(x + 16, y + 26, lab, 'dsb-b') + T(x + 284, y + 26, sub, 'dsb-s', 'end');
              s += T(x + 16, y + 64, key === 'bytes' || key === 'cacheRAM' ? fmtB(v) : fmt(v), 'dsb-h', 'start', 'style="font-size:28px"');
              // log bar: 1 → 1e16
              const lo = key === 'bytes' || key === 'cacheRAM' ? 9 : 1, hi = key === 'bytes' || key === 'cacheRAM' ? 16 : 7;
              const fx = Math.max(0, Math.min(1, (Math.log10(Math.max(1, v)) - lo) / (hi - lo))), cx = Math.max(0, Math.min(1, (Math.log10(cap) - lo) / (hi - lo)));
              s += R(x + 16, y + 80, 268, 12, '', 4, 'style="fill:var(--panel);stroke:var(--line)"') + R(x + 16, y + 80, fx * 268, 12, v > cap ? 'hot' : 'teal', 4);
              s += L(x + 16 + cx * 268, y + 74, x + 16 + cx * 268, y + 98, 'ink');
              s += T(x + 16, y + 114, capLab, 'dsb-s') + T(x + 284, y + 64, need > 1 ? `≈ ${fmt(need, 0)} machines` : 'one machine OK', need > 1 ? 'dsb-b dsb-onf' : 'dsb-b dsb-acc', 'end');
              s += T(x + 16, y + 128, 'log scale; marks are illustrative', 'dsb-s', 'start', 'style="font-size:9.5px;opacity:.7"');
            });
            s += T(340, 372, `links created since you opened this step: ${Math.floor(made).toLocaleString('en-US')}`, 'dsb-m', 'middle');
            s += T(340, 394, `egress ≈ ${fmtB(e.egress)}/s at peak (≈500 B per redirect response)`, 'dsb-s', 'middle');
            api.svg(SVG(W, 470, s));
          };
          const lp = loop(api, () => draw());
          bar(api, sld('day', 'new/day', 0, 30, st.est.day, 1, v => fmt(Math.pow(10, v / 10) * 1e6, 0), 'sm') + sld('ratio', 'R:W', 1, 1000, st.est.ratio, 1, v => v, 'sm') + sld('years', 'years', 1, 10, st.est.years, 1, v => v, 'sm') + sld('bytes', 'bytes', 100, 2000, st.est.bytes, 50, v => v, 'sm'), (b, el) => {
            st.est[b] = +el.value; t0 = performance.now(); api.refresh();
          });
          lp.start();
        },
        code: st => { const e = est(st); return code('Back of the envelope (Python)', [
          `per_day = ${fmt(e.perDay, 0)}`,
          `write_qps = per_day / 86_400`,
          `# = ${fmt(e.w)}/s`,
          `read_qps = write_qps * ${st.est.ratio}`,
          `# = ${fmt(e.r)}/s`,
          `peak = 3 * avg       # assumed`,
          `storage = per_day * 365 * ${st.est.years} * ${st.est.bytes}`,
          `# = ${fmtB(e.bytes)} (${fmt(e.recs)} rows)`,
          `cache = 0.2 * per_day * ${st.est.ratio} * ${st.est.bytes}`,
          `# 80/20 rule = ${fmtB(e.cacheRAM)}`], 'py', [1, 3]); },
        panel: st => { const e = est(st); return { title: 'Estimates', rows: [{ k: 'Writes', sub: 'avg / peak', v: fmt(e.w) + ' / ' + fmt(e.peakW) + '/s' }, { k: 'Redirects', sub: 'avg / peak', v: fmt(e.r) + ' / ' + fmt(e.peakR) + '/s', hl: true }, { k: 'Rows stored', v: fmt(e.recs) }, { k: 'Storage', v: fmtB(e.bytes), hl: true }, { k: 'Cache for hot links', v: fmtB(e.cacheRAM) }], foot: 'The point is the <b>order of magnitude</b>: is it one machine, ten, or a thousand? Round freely: 86,400 s/day ≈ 10⁵.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'API design', tag: 'Play',
        body: `<p>Two calls carry the whole product: <code>POST /api/v1/urls</code> creates a short code, and <code>GET /{code}</code> answers with an HTTP <b>redirect</b>. Remember <a href="#/rpc">RPC</a>: requests can be lost and <b>retried</b>, so creation takes an <b>Idempotency-Key</b>.</p>
               <p>Shorten, follow, and lose a reply. Compare <b>301</b> (browsers cache it) with <b>302</b> (every click comes back to us).</p>`,
        note: ['301 or 302?', '<b>301 Moved Permanently</b> is cached by browsers, so repeat clicks never reach you: less load, but no click counts and no way to change the target. Many shorteners use <b>302</b> (or 307) for that reason.'],
        scene(api) {
          const st = api.st, A = st.api; let hops = [], cur = null, fly = null;
          const P = { br: [90, 230], api: [340, 230], db: [580, 230], dst: [90, 70] };
          const say = l => { A.log.push(l); if (A.log.length > 12) A.log.shift(); };
          const draw = () => {
            let s = '';
            s += L(P.br[0] + 60, P.br[1], P.api[0] - 60, P.api[1], 'thin') + L(P.api[0] + 60, P.api[1], P.db[0] - 70, P.db[1], 'thin') + L(P.br[0], P.br[1] - 45, P.dst[0], P.dst[1] + 30, 'thin dash');
            s += R(P.dst[0] - 70, P.dst[1] - 28, 140, 56, 'acc', 10) + T(P.dst[0], P.dst[1] - 4, 'long-site.example', 'dsb-t', 'middle') + T(P.dst[0], P.dst[1] + 14, '/very/long/path?…', 'dsb-s', 'middle');
            s += R(P.br[0] - 60, P.br[1] - 45, 120, 90, 'alt', 12) + T(P.br[0], P.br[1] - 18, '🧑‍💻 browser', 'dsb-b', 'middle');
            const cached = Object.keys(A.cache);
            s += T(P.br[0], P.br[1] + 4, 'redirect cache:', 'dsb-s', 'middle') + T(P.br[0], P.br[1] + 22, cached.length ? cached.slice(-2).join(' ') : '(empty)', 'dsb-m', 'middle', 'style="font-size:11px"');
            s += R(P.api[0] - 60, P.api[1] - 45, 120, 90, 'ink', 12) + T(P.api[0], P.api[1] - 12, 'API server', 'dsb-wb', 'middle') + T(P.api[0], P.api[1] + 10, `clicks seen: ${A.clicks}`, 'dsb-w', 'middle', 'style="font-size:11px"') + T(P.api[0], P.api[1] + 28, A.perm ? 'mode: 301' : 'mode: 302', 'dsb-w', 'middle', 'style="font-size:11px"');
            s += R(P.db[0] - 85, P.db[1] - 80, 170, 175, 'alt', 12) + T(P.db[0], P.db[1] - 58, 'urls table', 'dsb-b', 'middle');
            A.links.slice(-6).forEach((k, i) => { const dup = A.links.filter(x => x.url === k.url).length > 1; s += R(P.db[0] - 77, P.db[1] - 46 + i * 23, 154, 19, dup ? 'badsoft' : '', 4) + T(P.db[0] - 71, P.db[1] - 32 + i * 23, k.code, 'dsb-m', 'start', 'style="font-size:11px"') + T(P.db[0] + 72, P.db[1] - 32 + i * 23, '→ ' + k.url.slice(0, 13) + '…', 'dsb-s', 'end', 'style="font-size:9.5px"'); });
            if (!A.links.length) s += T(P.db[0], P.db[1] + 10, '(empty)', 'dsb-s', 'middle');
            if (A.links.some((k, i) => A.links.findIndex(x => x.url === k.url) !== i)) s += T(P.db[0], P.db[1] + 112, 'duplicate rows!', 'dsb-b dsb-bad', 'middle');
            if (fly) { const [x1, y1] = P[fly.a], [x2, y2] = P[fly.b], f = fly.f, x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f - 58; s += `<g>${R(x - fly.w / 2, y - 12, fly.w, 22, fly.dead ? 'bad' : fly.cls || 'on', 11)}${T(x, y + 4, fly.lab, fly.dead || fly.cls === 'teal' ? 'dsb-w' : 'dsb-dk', 'middle', 'style="font-size:11px"')}</g>`; }
            s += T(340, 400, A.last || 'pick an action below', 'dsb-b', 'middle');
            api.svg(SVG(W, 480, s));
          };
          const run = list => { if (A.busy) return; A.busy = true; hops = list.slice(); next(); };
          const next = () => { const h = hops.shift(); if (!h) { A.busy = false; fly = null; draw(); api.refresh(); return; } if (h.fn) h.fn(); fly = { ...h, f: 0, w: Math.max(54, h.lab.length * 7 + 16) }; if (h.log) say(h.log); api.refresh(); };
          const lp = loop(api, dt => { if (fly) { fly.f += dt / (fly.dead ? 700 : 480); if (fly.dead && fly.f > 0.55) { fly.f = 0.55; fly.hold = (fly.hold || 0) + dt; if (fly.hold > 500) next(); } else if (fly.f >= 1) next(); } draw(); });
          lp.start();
          const url = () => ['/blog/2026/12/how-raft-works', '/shop/item?id=88123', '/docs/v3/streams#exactly-once', '/talks/chaos-engineering'][A.links.length % 4];
          const shorten = (lose) => {
            const u = url(), key = 'k-' + code7(6), c1 = code7();
            const ins = c => () => { A.links.push({ code: c, url: u, key }); };
            const reply = c => ({ a: 'api', b: 'br', lab: '201 {"short":"' + c + '"}', log: 'HTTP/1.1 201 Created  {"short_url":"sho.rt/' + c + '"}', cls: 'teal' });
            const req = { a: 'br', b: 'api', lab: 'POST /api/v1/urls', log: 'POST /api/v1/urls' + (A.idem ? '  Idempotency-Key: ' + key : '') + '  {"long_url":"' + u + '"}' };
            const list = [req, { a: 'api', b: 'db', lab: 'INSERT ' + c1, fn: ins(c1) }, { a: 'db', b: 'api', lab: 'ok' }];
            if (!lose) { list.push(reply(c1)); list.push({ a: 'br', b: 'br', lab: '', fn: () => { A.last = `created sho.rt/${c1}`; } }); }
            else {
              list.push({ ...reply(c1), dead: true, lab: 'reply lost ✕', log: '(reply lost in the network: client times out and retries)' });
              list.push({ ...req, lab: 'retry POST', log: 'POST /api/v1/urls  (retry)' + (A.idem ? '  Idempotency-Key: ' + key : '') });
              if (A.idem) list.push({ a: 'api', b: 'db', lab: 'key seen? yes' }, { a: 'db', b: 'api', lab: c1 }, { ...reply(c1), fn: () => { A.last = 'same key: same code returned, no duplicate'; } });
              else { const c2 = code7(); list.push({ a: 'api', b: 'db', lab: 'INSERT ' + c2, fn: ins(c2) }, { a: 'db', b: 'api', lab: 'ok' }, { ...reply(c2), fn: () => { A.last = 'no key: the retry created a second code!'; api.toast('Retry without an idempotency key: <b>duplicate row</b>'); } }); }
            }
            run(list.filter(h => h.lab !== '' || h.fn));
          };
          const follow = bad => {
            const lk = A.links[A.links.length - 1];
            if (!bad && !lk) { api.toast('Shorten a link first'); return; }
            const c = bad ? 'zzzzzzz' : lk.code;
            if (!bad && A.cache[c]) { run([{ a: 'br', b: 'dst', lab: 'GET ' + lk.url.slice(0, 16) + '…', log: '(browser used its cached 301: we never see this click)', fn: () => { A.last = 'served from browser cache: our click count missed it'; } }]); return; }
            const list = [{ a: 'br', b: 'api', lab: 'GET /' + c, log: 'GET /' + c, fn: () => { A.clicks++; } }, { a: 'api', b: 'db', lab: 'SELECT ' + c }];
            if (bad) list.push({ a: 'db', b: 'api', lab: 'no row' }, { a: 'api', b: 'br', lab: '404 Not Found', cls: 'teal', log: 'HTTP/1.1 404 Not Found', fn: () => { A.last = 'unknown code: 404'; } });
            else list.push({ a: 'db', b: 'api', lab: lk.url.slice(0, 14) + '…' }, { a: 'api', b: 'br', lab: (A.perm ? '301' : '302') + ' Location', cls: 'teal', log: `HTTP/1.1 ${A.perm ? '301 Moved Permanently' : '302 Found'}  Location: https://long-site.example${lk.url}` + (A.perm ? '  Cache-Control: max-age=31536000' : ''), fn: () => { if (A.perm) A.cache[c] = 1; } }, { a: 'br', b: 'dst', lab: 'GET ' + lk.url.slice(0, 16) + '…', fn: () => { A.last = A.perm ? 'redirected; browser cached the 301' : 'redirected; next click comes back to us'; } });
            run(list);
          };
          bar(api, btn('sh', '✂ Shorten', true) + btn('go', '↪ Follow link', true) + btn('bad', 'Bad code') + btn('lose', '✕ Lose reply') + btn('perm', A.perm ? '301' : '302') + btn('idem', A.idem ? 'Idem-Key: ON' : 'Idem-Key: OFF', A.idem), (b, el) => {
            if (b === 'sh') shorten(false);
            if (b === 'lose') shorten(true);
            if (b === 'go') follow(false);
            if (b === 'bad') follow(true);
            if (b === 'perm') { A.perm = !A.perm; el.textContent = A.perm ? '301' : '302'; A.cache = {}; }
            if (b === 'idem') { A.idem = !A.idem; el.textContent = 'Idem-Key: ' + (A.idem ? 'ON' : 'OFF'); el.classList.toggle('pri', A.idem); }
            api.refresh();
          });
        },
        code: st => { const l = st.api.log; return { title: 'HTTP on the wire', lines: l.length ? l.map(x => window.DSB.esc(x)) : ['<span class="c"># click Shorten</span>'], hl: l.length ? [l.length - 1] : [] }; },
        panel: st => ({ title: 'API', rows: [{ k: 'POST /api/v1/urls', sub: 'create', v: '201 + code' }, { k: 'GET /{code}', sub: 'redirect', v: st.api.perm ? '301' : '302', hl: true }, { k: 'Rows in table', v: st.api.links.length }, { k: 'Clicks the server saw', v: st.api.clicks }], foot: 'Also needed: rate limits per API key (abuse), and a 410 Gone for deleted links.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Generating IDs', tag: 'Play',
        body: `<p>Each link needs a <b>unique code</b>, made by many servers at once. <b>Random</b> codes need a collision check. A <b>central counter</b> is simple but a bottleneck. <b>Snowflake</b> IDs pack a <b>timestamp</b>, a <b>worker id</b> and a <b>sequence</b> into 64 bits, so every server makes unique IDs alone.</p>
               <p>Switch schemes. In Snowflake mode press <b>Burst</b> and watch the sequence count up inside one millisecond.</p>`,
        note: ['History', 'Twitter announced <b>Snowflake</b> in 2010: 41 bits of milliseconds since a custom epoch (~69 years), 10 bits of worker id (1,024 workers), 12 bits of sequence (4,096 IDs per ms per worker). IDs sort by time. Its weak spot: a <a href="#/clocks">clock</a> that jumps backwards.'],
        scene(api) {
          const st = api.st, I = st.ids;
          const EPOCH = 1288834974657n;
          const gen = () => {
            const ms = BigInt(Date.now()) - EPOCH;
            if (ms === BigInt(I.lastMs)) I.seq = (I.seq + 1) & 4095; else I.seq = 0;
            I.lastMs = Number(ms);
            const id = (ms << 22n) | (BigInt(I.worker) << 12n) | BigInt(I.seq);
            I.list.unshift({ id: id.toString(), ms: Number(ms), w: I.worker, seq: I.seq, c: b62(id) }); I.list.length = Math.min(I.list.length, 5);
          };
          const draw = () => {
            let s = '';
            if (I.mode === 'snow') {
              const top = I.list[0];
              const bits = top ? BigInt(top.id).toString(2).padStart(64, '0') : '0'.repeat(64);
              const seg = [[0, 1, 'sign', 'var(--ink3)'], [1, 41, 'timestamp: ms since 2010-11-04', '#16867d'], [42, 10, 'worker', '#c97d06'], [52, 12, 'sequence', '#4f6fd8']];
              s += T(340, 30, top ? `id ${top.id}  →  code "${top.c}"` : 'press Generate', 'dsb-h', 'middle', 'style="font-size:16px"');
              for (let i = 0; i < 64; i++) { const sg = seg.find(g => i >= g[0] && i < g[0] + g[1]); s += `<rect x="${20 + i * 10}" y="50" width="9" height="30" rx="2" fill="${sg[3]}" opacity="${bits[i] === '1' ? 1 : .22}"/>` + T(24.5 + i * 10, 70, bits[i], bits[i] === '1' ? 'dsb-w' : 'dsb-s', 'middle', 'style="font-size:9px"'); }
              seg.forEach(([a, n, lab, col]) => { if (n > 1) { s += L(20 + a * 10, 90, 18 + (a + n) * 10, 90, 'thin') + `<text x="${20 + (a + n / 2) * 10}" y="106" text-anchor="middle" style="fill:${col};font:700 11px var(--sans)">${lab} (${n} bits)</text>`; } });
              if (top) {
                const d = new Date(top.ms + Number(EPOCH));
                s += T(240, 130, `${top.ms} ms = ${d.toISOString().replace('T', ' ').slice(0, 23)}`, 'dsb-s', 'middle') + T(540, 130, `worker ${top.w} · seq ${top.seq}`, 'dsb-s', 'middle');
              }
              s += T(40, 166, 'recent IDs (newest first)', 'dsb-b');
              I.list.forEach((x, i) => { const same = I.list[i + 1] && I.list[i + 1].ms === x.ms; s += R(40, 176 + i * 34, 600, 28, i === 0 ? 'on' : '', 6) + T(52, 195 + i * 34, x.id, 'dsb-m') + T(300, 195 + i * 34, 'w=' + x.w, 'dsb-m') + T(370, 195 + i * 34, 'seq=' + x.seq, same || (i > 0 && I.list[i - 1].ms === x.ms) ? 'dsb-m dsb-onf' : 'dsb-m') + T(628, 195 + i * 34, x.c, 'dsb-m', 'end'); });
              s += T(340, 362, 'Same millisecond → same timestamp bits, sequence +1. New millisecond → sequence back to 0.', 'dsb-s', 'middle');
              s += T(340, 384, 'Snowflake codes are 11 base62 characters: unique without coordination, but longer than 7.', 'dsb-s', 'middle');
            } else if (I.mode === 'rand') {
              const N = Math.pow(62, 7), n = Math.pow(10, I.n), pNext = n / N, pAny = 1 - Math.exp(-n * n / (2 * N));
              s += T(340, 34, `random 7-char base62 codes: 62⁷ = ${fmt(N)} possible`, 'dsb-h', 'middle', 'style="font-size:16px"');
              s += T(340, 60, `with ${fmt(n)} links already stored:`, 'dsb-b', 'middle');
              const rows = [['a NEW code collides with an existing one', pNext], ['at least one collision ever happened (birthday)', pAny]];
              rows.forEach(([lab, p], i) => { const y = 84 + i * 66; s += T(60, y + 14, lab, 'dsb-t') + R(60, y + 24, 560, 20, '', 6, 'style="fill:var(--panel2);stroke:var(--line)"') + R(60, y + 24, Math.max(2, p * 560), 20, p > 0.5 ? 'bad' : p > 0.01 ? 'hot' : 'teal', 6) + T(620, y + 14, p < 1e-6 ? p.toExponential(1) : (p * 100).toFixed(p < 0.01 ? 4 : 1) + '%', 'dsb-m', 'end'); });
              s += T(60, 236, 'recent codes', 'dsb-b');
              I.list.forEach((x, i) => s += R(60 + i * 112, 248, 100, 30, i === 0 ? 'on' : '', 6) + T(110 + i * 112, 268, x.c, 'dsb-m', 'middle'));
              s += T(340, 316, 'Collisions are rare but certain at scale, so insert with a uniqueness check:', 'dsb-s', 'middle');
              s += T(340, 338, 'INSERT … ON CONFLICT DO NOTHING; if 0 rows, pick a new code and retry.', 'dsb-m', 'middle');
              s += T(340, 366, 'Short and unguessable, at the cost of one extra check per write.', 'dsb-s', 'middle');
            } else {
              const srv = [[90, 120], [90, 220], [90, 320]];
              s += R(420, 170, 170, 100, I.dead ? 'bad' : 'ink', 12) + T(505, 205, 'counter (one DB row)', 'dsb-w', 'middle', 'style="font-size:11px"') + T(505, 240, I.ctr.toLocaleString('en-US'), 'dsb-wb', 'middle', 'style="font-size:20px"');
              srv.forEach(([x, y], i) => { s += L(x + 70, y, 420, 220, i === I.srv && I.flash ? 'on' : 'thin', i === I.srv && I.flash ? 'O' : ''); s += R(x - 60, y - 26, 130, 52, i === I.srv ? 'on' : 'alt', 10) + T(x + 5, y - 4, 'API ' + (i + 1), 'dsb-b', 'middle') + T(x + 5, y + 14, I.block ? `block left: ${I.blk && I.blk[i] ? I.blk[i][1] - I.blk[i][0] : 0}` : 'asks every time', 'dsb-s', 'middle'); });
              s += T(340, 34, I.list[0] ? `latest code: "${I.list[0].c}"   (counter ${I.list[0].id})` : 'press Generate', 'dsb-h', 'middle', 'style="font-size:16px"');
              s += T(340, 384, `round trips to the counter: ${I.trips}  ·  codes are sequential, so easy to guess and enumerate`, 'dsb-s', 'middle');
              s += T(505, 300, I.block ? 'hands out blocks of 100' : 'every write waits on it', 'dsb-s', 'middle');
            }
            api.svg(SVG(W, 470, s));
          };
          const genCtr = () => {
            I.srv = (I.srv + 1) % 3; I.blk = I.blk || [null, null, null];
            let v;
            if (I.block) { const b = I.blk[I.srv]; if (!b || b[0] >= b[1]) { I.blk[I.srv] = [I.ctr, I.ctr + 100]; I.ctr += 100; I.trips++; I.flash = true; } else I.flash = false; v = I.blk[I.srv][0]++; I.held = 1; }
            else { v = ++I.ctr; I.trips++; I.flash = true; }
            I.list.unshift({ id: v, c: b62(v) }); I.list.length = Math.min(I.list.length, 5);
          };
          const go = k => { for (let i = 0; i < k; i++) { if (I.mode === 'snow') gen(); else if (I.mode === 'rand') { I.list.unshift({ c: code7() }); I.list.length = Math.min(I.list.length, 5); } else genCtr(); } draw(); api.refresh(); };
          const extra = () => I.mode === 'snow' ? sld('worker', 'worker', 0, 1023, I.worker, 1, v => v) : I.mode === 'rand' ? sld('n', 'links stored', 3, 12, I.n, 1, v => fmt(Math.pow(10, v), 0)) : btn('block', I.block ? 'Block allocation: ON' : 'Block allocation: OFF', I.block);
          const mk = () => bar(api, btn('rand', 'Random', I.mode === 'rand') + btn('ctr', 'Counter', I.mode === 'ctr') + btn('snow', 'Snowflake', I.mode === 'snow') + btn('gen', 'Generate', true) + btn('burst', 'Burst ×5', true) + extra(), (b, el) => {
            if (b === 'rand' || b === 'ctr' || b === 'snow') { I.mode = b; I.list = []; mk(); }
            if (b === 'gen') go(1);
            if (b === 'burst') go(5);
            if (b === 'worker') I.worker = +el.value;
            if (b === 'n') I.n = +el.value;
            if (b === 'block') { I.block = !I.block; I.blk = [null, null, null]; I.held = 0; mk(); }
            draw(); api.refresh();
          });
          if (!I.list.length && I.mode === 'snow') gen();
          mk(); draw();
        },
        code: st => { const I = st.ids; return I.mode === 'snow' ? code('Snowflake ID (Python)', ['EPOCH = 1288834974657  # ms, 2010', 'def next_id():', '  ms = now_ms() - EPOCH', '  if ms == last_ms:', '    seq = (seq + 1) & 0xFFF  # 12 bits', '    if seq == 0: ms = wait_next_ms()', '  else: seq = 0', `  W = ${I.worker}  # this worker`, '  return ms << 22 | W << 12 | seq'], 'py', I.list[0] && I.list[0].seq > 0 ? [4] : [6]) : I.mode === 'rand' ? code('Random codes', ['def shorten(url):', '  while True:', '    c = random_code(7)  # base62', '    n = db.insert_if_absent(c, url)', '    # INSERT ... ON CONFLICT DO NOTHING', '    if n == 1:', '      return c', '    # else: collision, try again'], 'py', [2]) : code('Counter + base62', I.block ? ['# each server leases 100 ids', 'def next_id():', '  if lo == hi:', '    hi = db.incr("ctr", by=100)', '    lo = hi - 100', '  lo += 1', '  return lo - 1', '# crash: rest of block unused'] : ['def next_id():', '  return db.incr("ctr")', '  # 1 round trip per link', '', 'code = base62(next_id())', '# one counter: bottleneck', '# and single point of failure'], 'py', [1]); },
        panel: st => ({ title: 'ID schemes', rows: [{ k: 'Random', sub: 'needs check', v: '7 chars' }, { k: 'Counter', sub: 'bottleneck', v: '≤ 7 chars' }, { k: 'Counter + blocks', sub: 'few trips', v: '≤ 7 chars' }, { k: 'Snowflake', sub: 'no coordination', v: '11 chars', hl: st.ids.mode === 'snow' }, { k: 'Snowflake capacity', v: '4,096 / ms / worker' }], foot: 'Worker ids must be unique: hand them out with a <a href="#/leases">lease</a> in ZooKeeper or etcd, or two servers will mint the same IDs.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Storage, sharding & caching', tag: 'Play',
        body: `<p>Billions of rows won't fit one machine, and lookups are always by code: a perfect fit for a <b>key-value store</b>, <a href="#/sharding">sharded</a> by <b>hash(code)</b>. Then put a <a href="#/caching">cache</a> in front: link popularity is extremely skewed, so a small cache catches most redirects.</p>
               <p>Change shards, cache size and shard key. Watch which shard runs hot.</p>`,
        note: ['Popularity is skewed', 'Web popularity roughly follows a <b>Zipf</b> distribution: the k-th most popular link gets traffic ∝ 1/k. The hit ratio here is computed from Zipf(s = 1) over your stored links, so treat it as illustrative.'],
        scene(api) {
          const st = api.st, S = st.sh; let dots = [], acc = 0, fr = 0;
          const calc = () => {
            const e = est(st), M = Math.max(10, e.recs), Cn = M * S.cache / 100, hit = S.cache ? zipfHit(Cn, M) : 0;
            const miss = e.peakR * (1 - hit), wr = e.peakW;
            const per = Array.from({ length: S.n }, (_, i) => S.key === 'hash' ? (miss + wr) / S.n : S.key === 'time' ? miss * (i === S.n - 1 ? 0.6 : 0.4 / Math.max(1, S.n - 1)) + (i === S.n - 1 ? wr : 0) : 0);
            if (S.n === 1 && S.key === 'time') per[0] = miss + wr;
            const stor = e.bytes / S.n;
            return { e, hit, miss, per, stor, Cn, ram: Cn * st.est.bytes };
          };
          const draw = () => {
            const k = calc(); let s = '';
            const cy = 205, cx = 112;
            s += `<text x="40" y="${cy + 10}" text-anchor="middle" style="font-size:30px">🌍</text>` + T(40, cy + 36, fmt(k.e.peakR) + '/s', 'dsb-s', 'middle') + T(40, cy + 50, 'at peak', 'dsb-s', 'middle');
            const cols = S.n <= 4 ? S.n : 4, rows = Math.ceil(S.n / cols), bw = 96, bh = Math.min(86, 318 / rows - 10);
            const top = cy - (rows * (bh + 10) - 10) / 2;
            const sx = i => 262 + (i % cols) * 104 + (4 - cols) * 52, sy = i => top + Math.floor(i / cols) * (bh + 10);
            s += S.cache ? R(cx, cy - 70, 100, 140, 'acc', 12) : R(cx, cy - 70, 100, 140, 'ghost', 12);
            dots.forEach(d => { const mx = cx + 50, x1 = sx(d.sh) + bw / 2, y1 = sy(d.sh) + bh / 2; let x, y; if (d.f < 0.4 || d.hit) { const f = Math.min(1, d.f / 0.4); x = 64 + (mx - 64) * f; y = cy; } else { const f = (d.f - 0.4) / 0.6; x = mx + (x1 - mx) * f; y = cy + (y1 - cy) * f; } if (!(d.hit && d.f > 0.4)) s += C(x, y, 3.2, 'dsb-msg ' + (d.w ? 'pink' : d.hit ? '' : 'acc')); });
            if (S.cache) s += T(cx + 50, cy - 44, 'cache', 'dsb-b', 'middle') + T(cx + 50, cy + 36, (k.hit * 100).toFixed(0) + '% hits', 'dsb-m', 'middle') + T(cx + 50, cy + 54, fmtB(k.ram) + ' RAM', 'dsb-s', 'middle');
            else s += T(cx + 50, cy - 44, 'no cache', 'dsb-s', 'middle');
            const mx = Math.max(...k.per);
            k.per.forEach((p, i) => {
              const u = p / 10000, su = k.stor / 2e13, x = sx(i), y = sy(i);
              s += R(x, y, bw, bh, u >= 1 ? 'badsoft' : 'alt', 8) + T(x + 8, y + 15, 'shard ' + (i + 1), 'dsb-t', 'start', 'style="font-size:11px"');
              const by = y + (bh > 60 ? 26 : 21), gap = bh > 60 ? 20 : 15;
              s += T(x + 8, by + 8, 'ops', 'dsb-s', 'start', 'style="font-size:9.5px"') + R(x + 37, by, 52, 9, '', 3, 'style="fill:var(--panel);stroke:var(--line)"') + R(x + 37, by, Math.min(1, u) * 52, 9, utilCls(u), 3);
              s += T(x + 8, by + gap + 8, 'disk', 'dsb-s', 'start', 'style="font-size:9.5px"') + R(x + 37, by + gap, 52, 9, '', 3, 'style="fill:var(--panel);stroke:var(--line)"') + R(x + 37, by + gap, Math.min(1, su) * 52, 9, utilCls(su), 3);
              if (bh > 66) s += T(x + bw / 2, y + bh - 8, pct(u) + ' busy', u >= 1 ? 'dsb-s dsb-bad' : 'dsb-s', 'middle', 'style="font-size:10px"');
            });
            const hot = k.per.indexOf(mx);
            s += T(340, 24, S.key === 'time' ? `range by created_at: shard ${hot + 1} takes every new write and the newest (hottest) links` : `hash(code): load spreads evenly · ${fmt(mx)} ops/s and ${fmtB(k.stor)} per shard`, S.key === 'time' ? 'dsb-b dsb-bad' : 'dsb-b', 'middle');
            s += T(340, 44, 'shard capacity (illustrative): 10k ops/s, 20 TB', 'dsb-s', 'middle');
            api.svg(SVG(W, 460, s));
          };
          const lp = loop(api, dt => {
            const k = calc(); acc += dt * 0.025;
            while (acc >= 1) { acc--; const w = Math.random() < 0.08; const hit = !w && Math.random() < k.hit; let sh; if (S.key === 'hash') sh = Math.floor(Math.random() * S.n); else sh = w || Math.random() < 0.6 ? S.n - 1 : Math.floor(Math.random() * S.n); dots.push({ w, hit, sh, f: 0 }); }
            dots.forEach(d => d.f += dt / 1100); dots = dots.filter(d => d.f < 1);
            draw(); if (++fr % 20 === 0) api.refresh();
          });
          bar(api, sld('n', 'shards', 1, 16, S.n, 1, v => v, 'sm') + sld('cache', 'cache', 0, 20, S.cache, 1, v => v + '% of links', 'sm') + btn('hash', 'hash(code)', S.key === 'hash') + btn('time', 'created_at', S.key === 'time'), (b, el, o) => {
            if (b === 'n' || b === 'cache') S[b] = +el.value;
            if (b === 'hash' || b === 'time') { S.key = b; setPri(o, '[data-b=hash],[data-b=time]', x => x.dataset.b === b); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Read path', ['def redirect(code):', '  url = cache.get(code)', '  if url is None:          # miss', `    shard = hash(code) % ${st.sh.n}`, '    url = shards[shard].get(code)', '    cache.set(code, url, ttl=3600)', '  return url'], 'py', st.sh.cache ? [1] : [3, 4]),
        panel: st => { const e = est(st), M = Math.max(10, e.recs), hit = st.sh.cache ? zipfHit(M * st.sh.cache / 100, M) : 0, per = (e.peakR * (1 - hit) + e.peakW) / st.sh.n; return { title: 'Data tier at peak', rows: [{ k: 'Cache hit ratio', sub: 'Zipf, illustrative', v: (hit * 100).toFixed(1) + '%', hl: true }, { k: 'Reads reaching DB', v: fmt(e.peakR * (1 - hit)) + '/s' }, { k: 'Ops per shard', sub: st.sh.key === 'hash' ? 'even' : 'skewed', v: fmt(per) + '/s' }, { k: 'Storage per shard', v: fmtB(e.bytes / st.sh.n) }], foot: 'Real choices: DynamoDB or Cassandra (hash-partitioned KV), or sharded MySQL/Postgres. Links never change, which makes caching easy.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Replication & failures', tag: 'Play',
        body: `<p>Each shard keeps <b>3 replicas</b>. How long should a write wait? <b>Async</b> is fast but can lose acknowledged links when the leader dies. <b>Majority</b> waits for one follower too, so an acked link survives any single crash (<a href="#/replication">replication</a>, <a href="#/raft">Raft</a>).</p>
               <p>Create links and kill the leader right away. A new leader takes over only after the old <a href="#/leases">lease</a> expires.</p>`,
        note: ['Read your own writes', 'A user shortens a link and clicks it at once. If that read hits a lagging follower, they get a <b>404</b> for a link they just made. Fix: route a creator\'s reads to the leader for a few seconds.'],
        scene(api) {
          const st = api.st, Rp = st.rp, net = Net();
          const P = [[300, 160], [300, 278], [300, 396], [70, 278]], DLY = [0, 900, 2000], LEASE = 2200;
          let nodes, leader, term, leaseUntil, lastHB, pend, acked, lost, reading, msg, oldL;
          const reset = () => { nodes = [0, 1, 2].map(() => ({ log: [], down: false, drop: [] })); leader = 0; term = 1; leaseUntil = 0; lastHB = 0; pend = []; acked = []; lost = new Set(); reading = null; msg = 'create some links'; oldL = -1; net.clear(); net.down.clear(); };
          reset();
          const dl = (a, b) => (a === 3 || b === 3) ? 160 : Math.max(DLY[a], DLY[b]) || 300;
          const deliver = m => {
            const n = nodes[m.b];
            if (m.kind === 'w') { if (m.b !== leader) { net.send(m.b, 3, 'fail', m.data, 160); return; } n.log.push(m.data.c); const p = { c: m.data.c, acks: new Set(), done: false, t0: m.data.t0 }; pend.push(p); [0, 1, 2].filter(i => i !== leader).forEach(i => net.send(leader, i, 'rep', { c: m.data.c, term }, dl(leader, i))); check(p); }
            else if (m.kind === 'rep') { if (!n.log.includes(m.data.c)) n.log.push(m.data.c); net.send(m.b, m.a, 'ack', { c: m.data.c }, dl(m.a, m.b)); }
            else if (m.kind === 'ack') { const p = pend.find(x => x.c === m.data.c); if (p && m.b === leader) { p.acks.add(m.a); check(p); } }
            else if (m.kind === 'ok') { acked.push(m.data.c); msg = `"${m.data.c}" acknowledged after ${Math.round(net.t - m.data.t0)} ms (sim)`; }
            else if (m.kind === 'fail') { msg = `"${m.data.c}" rejected: no leader right now (503, client retries later)`; }
            else if (m.kind === 'sync') { const before = n.log.slice(); n.log = m.data.log.slice(); n.drop = before.filter(c => !n.log.includes(c)); }
            else if (m.kind === 'rd') { const found = n.log.includes(m.data.c); net.send(m.b, 3, 'rdr', { c: m.data.c, found, who: m.b }, 160); }
            else if (m.kind === 'rdr') { msg = m.data.found ? `read "${m.data.c}" from N${m.data.who + 1}: 302 redirect ✓` : `read "${m.data.c}" from N${m.data.who + 1}: 404, replica hasn't got it yet!`; if (!m.data.found) api.toast('Stale follower: <b>404</b> for a link the user just created'); }
            api.refresh();
          };
          const need = () => Rp.mode === 'async' ? 0 : Rp.mode === 'maj' ? 1 : 2;
          const check = p => { if (!p.done && p.acks.size >= need()) { p.done = true; net.send(leader, 3, 'ok', { c: p.c, t0: p.t0 }, 160); } };
                  const elect = () => {
            const up = [0, 1, 2].filter(i => !nodes[i].down);
            if (!up.length) return;
            const nl = up.sort((a, b) => nodes[b].log.length - nodes[a].log.length)[0];
            oldL = leader; leader = nl; term++;
            const L0 = nodes[nl].log;
            acked.forEach(c => { if (!L0.includes(c)) lost.add(c); });
            pend = pend.filter(p => L0.includes(p.c));
            [0, 1, 2].filter(i => i !== nl && !nodes[i].down).forEach(i => net.send(nl, i, 'sync', { log: L0.slice() }, dl(nl, i)));
            msg = lost.size ? `N${nl + 1} is leader (term ${term}). ${lost.size} acknowledged link(s) LOST` : `N${nl + 1} is leader (term ${term}); no acknowledged link lost`;
            if (lost.size) api.toast(`Async replication lost <b>${lost.size}</b> acknowledged link(s)`); else api.toast('Failover complete: every acknowledged link survived');
          };
          const draw = () => {
            let s = '';
            const ld = nodes[leader];
            [0, 1, 2].forEach(i => { if (i !== leader) s += L(P[leader][0] + (i > leader ? 0 : 0), P[leader][1], P[i][0], P[i][1], 'thin'); });
            s += L(P[3][0] + 34, P[3][1], P[leader][0] - 34, P[leader][1], 'thin dash');
            s += net.draw(P, m => m.kind === 'w' ? '' : m.kind === 'rep' || m.kind === 'sync' ? 'acc' : m.kind === 'ack' ? 'soft' : m.kind === 'ok' || m.kind === 'rdr' ? 'blue' : m.kind === 'fail' ? 'bad' : 'pink', 6);
            s += `<g data-id="client">${R(P[3][0] - 52, P[3][1] - 38, 104, 76, 'acc', 12)}${T(P[3][0], P[3][1] - 8, '🧑‍💻', '', 'middle', 'style="font-size:20px"')}${T(P[3][0], P[3][1] + 22, 'client', 'dsb-b', 'middle')}</g>`;
            [0, 1, 2].forEach(i => {
              const n = nodes[i], [x, y] = P[i], isL = i === leader && !n.down;
              s += `<g data-id="n${i}">${C(x, y, 30, n.down ? 'dsb-n down' : isL ? 'dsb-n lead' : 'dsb-n')}${T(x, y + 2, 'N' + (i + 1), isL ? 'dsb-wb' : 'dsb-b', 'middle')}${T(x, y + 16, n.down ? 'down' : isL ? 'leader' : 'follower', isL ? 'dsb-w' : 'dsb-s', 'middle', 'style="font-size:9px"')}</g>`;
              s += T(x + 44, y - 16, i === 0 ? 'AZ-a' : i === 1 ? 'AZ-b · 0.9 s (sim)' : 'AZ-c · 2 s (sim)', 'dsb-s', 'start', 'style="font-size:10px"');
              const show = n.log.slice(-6).concat(n.drop.slice(-2));
              show.forEach((c, j) => { const isLost = lost.has(c), dropped = n.drop.includes(c) && !n.log.includes(c), ok = acked.includes(c); s += R(x + 44 + j * 52, y - 8, 48, 24, dropped ? 'ghost' : isLost ? 'bad' : ok ? 'teal' : '', 5) + T(x + 68 + j * 52, y + 8, c, ok || isLost ? 'dsb-w' : 'dsb-m', 'middle', `style="font-size:11px${dropped ? ';text-decoration:line-through' : ''}"`); });
            });
            s += T(30, 34, 'writes wait for:', 'dsb-b');
            [['async', 'leader only (async)'], ['maj', 'majority (2 of 3)'], ['all', 'all 3']].forEach(([k, lab], i) => { const x = 150 + i * 150, on = Rp.mode === k; s += `<g data-id="m-${k}">${R(x, 14, 140, 30, on ? 'teal' : '', 15)}${T(x + 70, 34, lab, on ? 'dsb-wb' : 'dsb-t', 'middle', 'style="font-size:12px"')}</g>`; });
            s += `<g data-id="ryw">${R(150, 52, 290, 26, Rp.ryw ? 'teal' : 'ghost', 13)}${T(295, 70, 'read-your-writes for creators: ' + (Rp.ryw ? 'ON' : 'OFF'), Rp.ryw ? 'dsb-wb' : 'dsb-t', 'middle', 'style="font-size:12px"')}</g>`;
            if (ld.down) { const left = Math.max(0, leaseUntil - net.t); s += R(460, 52, 200, 26, 'badsoft', 8) + T(560, 70, left > 0 ? `lease ends in ${(left / 1000).toFixed(1)} s: no writes` : 'electing…', 'dsb-b dsb-bad', 'middle', 'style="font-size:12px"'); }
            s += T(340, 462, msg, 'dsb-b', 'middle');
            if (lost.size) s += T(340, 442, 'red = acknowledged to the user, then lost in failover', 'dsb-s dsb-bad', 'middle');
            api.svg(SVG(W, 530, s));
          };
          const lp = loop(api, dt => {
            net.step(dt, deliver);
            const ld = nodes[leader];
            if (!ld.down && net.t - lastHB > 400) { lastHB = net.t; leaseUntil = net.t + LEASE; }
            if (ld.down && net.t >= leaseUntil) elect();
            draw();
          });
          lp.start();
          const create = () => { if (nodes[leader].down) { msg = 'no leader yet: the write times out (client retries later)'; return; } const c = code7(4); net.send(3, leader, 'w', { c, t0: net.t }, 160); msg = `creating "${c}"…`; };
          const kill = () => { const ld = nodes[leader]; if (ld.down) { api.toast('Wait for the election'); return; } ld.down = true; net.down.add(leader); net.msgs.forEach(m => { if (m.a === leader && !m.dead) m.drop = true; }); msg = `N${leader + 1} crashed. Followers wait for its lease to run out…`; };
          const heal = () => { [0, 1, 2].forEach(i => { if (nodes[i].down) { nodes[i].down = false; net.down.delete(i); net.send(leader, i, 'sync', { log: nodes[leader].log.slice() }, dl(leader, i)); } }); msg = 'old leader rejoined as a follower; it drops entries the new leader never had'; };
          const read = () => { const c = acked[acked.length - 1]; if (!c) { api.toast('Create a link first'); return; } const tgt = Rp.ryw ? leader : [1, 2, 0].filter(i => i !== leader && !nodes[i].down).sort((a, b) => DLY[b] - DLY[a])[0]; if (tgt === undefined) return; net.send(3, tgt, 'rd', { c }, 160); msg = `reading "${c}" from N${tgt + 1}${Rp.ryw ? ' (leader: read-your-writes)' : ' (nearest follower)'}…`; };
          onClick(api, id => { if (id === 'client') create(); else if (id[0] === 'm') { Rp.mode = id.slice(2); api.refresh(); } else if (id === 'ryw') { Rp.ryw = !Rp.ryw; api.refresh(); } else if (+id.slice(1) === leader) kill(); });
          const h = (b, el, o) => {
            if (b === 'async' || b === 'maj' || b === 'all') { Rp.mode = b; setPri(o, '[data-b=async],[data-b=maj],[data-b=all]', x => x.dataset.b === b); }
            if (b === 'new') create();
            if (b === 'burst') { create(); setTimeout(create, 120); setTimeout(create, 240); }
            if (b === 'kill') kill();
            if (b === 'heal') heal();
            if (b === 'read') read();
            if (b === 'ryw') { Rp.ryw = !Rp.ryw; el.textContent = 'Read-your-writes: ' + (Rp.ryw ? 'ON' : 'OFF'); el.classList.toggle('pri', Rp.ryw); }
            if (b === 'reset') reset();
            api.refresh();
          };
          bar(api, btn('new', '+ Create link', true) + btn('burst', '+3 fast', true) + btn('kill', '💥 Kill leader') + btn('heal', 'Restore') + btn('read', 'Read it back') + btn('reset', 'Reset'), h);
        },
        code: st => code('Write path on the leader', ['def put(code, url):', '  log.append((code, url))', '  for f in followers:', '    send(f, code, url)', st.rp.mode === 'async' ? '  return OK      # ack at once' : st.rp.mode === 'maj' ? '  wait_acks(1)   # 2 of 3 have it' : '  wait_acks(2)   # all 3: slowest', st.rp.mode === 'async' ? '' : '  return OK', '# new leader only after the old', '# lease expires: never two leaders'], 'py', [4]),
        panel: st => ({ title: 'Durability vs latency', rows: [{ k: 'Async', sub: 'fast', v: 'may lose acked writes', hl: st.rp.mode === 'async' }, { k: 'Majority', sub: '+1 follower RTT', v: 'survives 1 crash', hl: st.rp.mode === 'maj' }, { k: 'All 3', sub: 'slowest replica', v: 'blocks if 1 is down', hl: st.rp.mode === 'all' }, { k: 'Reads', v: st.rp.ryw ? 'leader for creators' : 'nearest replica' }], foot: 'A lost <i>link</i> is a broken promise printed on a poster. For this system: <b>majority</b> writes, follower reads, and read-your-writes for creators.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The whole architecture', tag: 'Play',
        body: `<p>Now assemble it. Press <b>Add next piece</b> to grow from one server and one database into the full design, then push the <b>traffic</b> slider up and see which component <b>saturates first</b>. Click any component to add an instance.</p>
               <p>Notice how the cache changes everything for the database.</p>`,
        note: ['Bottleneck thinking', 'A system is only as fast as its <b>most saturated</b> component. Scaling is a loop: find it, fix it (more instances, a cache, sharding, async work), and look for the next one. Capacities here are illustrative.'],
        scene(api) {
          const st = api.st, A = st.ar;
          const rps = () => Math.round(Math.pow(10, 2 + A.t / 10));
          const draw = archScene(api, A, { rps, caption: () => `${A.stage + 1}/${ORDER.length} · ` + ORDER[A.stage].cap, foot: () => 'click a component to double its instances · capacities are illustrative' });
          onClick(api, id => {
            if (id === 'users' || COMP[id].fixed) return;
            if (id === 'api' && !has(A, 'lb')) { api.toast('Add a <b>load balancer</b> first: clients only know one address'); return; }
            if (id === 'db' && !has(A, 'shard')) { api.toast('One database can\'t be split until we <b>shard</b> it'); return; }
            A.n[id] = Math.min(COMP[id].max, A.n[id] * 2); A.pop = null; api.refresh();
          });
          bar(api, btn('next', 'Add next piece ▶', true) + btn('back', '◀ Undo') + sld('t', 'traffic', 0, 50, A.t, 1, v => fmt(Math.pow(10, 2 + v / 10), 0) + '/s', 'sm') + btn('reset', 'Reset'), (b, el) => {
            if (b === 'next' && A.stage < ORDER.length - 1) { A.stage++; const o = ORDER[A.stage]; A.pop = o.add[0] === 'shard' ? 'db' : o.add[0]; if (o.link) api.toast(`Added ${A.pop === 'db' ? 'sharding' : COMP[A.pop].name}: see <a href="#/${o.link}">the lesson</a>`); }
            if (b === 'back' && A.stage > 0) { A.stage--; A.pop = null; }
            if (b === 't') A.t = +el.value;
            if (b === 'reset') A.n = { lb: 2, api: 6, cache: 3, db: 4, q: 4, batch: 2 };
            api.refresh();
          });
        },
        code: st => code('GET /{code}, final version', ['def redirect(code):', '  url = cache.get(code)     # ~1 ms', '  if url is None:', '    db = shards.for_key(code)', '    url = db.replica().get(code)', '    if url is None: return 404', '    cache.set(code, url)', '  clicks.send_async(code)   # Kafka', '  return 302, url'], 'py', [st.ar.stage >= 2 ? 1 : 4, st.ar.stage >= 5 ? 7 : 8]),
        panel: st => { const A = st.ar, r = Math.round(Math.pow(10, 2 + A.t / 10)), U = loads(A, r); const rows = Object.entries(U).filter(([, v]) => v !== null).map(([k, v]) => ({ k: COMP[k].name, v: pct(v), hl: v >= 1 })); return { title: `Utilisation at ${fmt(r, 0)} req/s`, rows, foot: 'Without the click log, every redirect also writes a counter row to the DB: that\'s why step 6 helps the database too.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'What changes at 100×', tag: 'Deep dive',
        body: `<p>A senior design review ends with: <b>what breaks at 100× the traffic</b>, and what would you change? Every fix is a <b>trade-off</b>. Drag the scale slider, see which meters go red, then switch fixes on and read the price each one costs (amber).</p>`,
        note: ['Real examples', 'Edge platforms run redirects at the CDN; multi-region active-active needs <b>globally unique</b> IDs (put a region in the Snowflake worker bits) and a single home for custom aliases. See <a href="../net/index.html#/cdn">CDNs</a>.'],
        scene(api) {
          const st = api.st, G = st.big; let t = 0;
          const REG = [['US', 120, 0.4, 30, 0], ['EU', 340, 0.3, 110, 1], ['APAC', 560, 0.3, 180, 2]];
          const FIX = [['edge', 'Redirects at the CDN edge', 'clicks counted from edge logs; target changes take a TTL to spread'], ['regions', 'Multi-region replicas', 'custom aliases need one home region (or consensus) to stay unique'], ['parts', '1,024 pre-split partitions', 'more machines, more ops work; a rebalancer to run'], ['tier', 'Expire + cold tier', 'old links are slower (object storage) or gone after 2 idle years'], ['stream', 'Streaming analytics', 'a Flink job to operate; late events need watermarks']];
          const M = () => {
            const k = Math.pow(10, G.scale / 50), f = G.fx; // scale 1..100×
            const lat = REG.reduce((a, r) => a + r[2] * (f.edge ? 0.9 * 12 + 0.1 * (f.regions ? 30 : r[3]) : f.regions ? 30 : r[3]), 0);
            const hot = 0.01 * 115000 * k * (f.edge ? 0.05 : 1) / 100000;
            const db = (1200 + 115000 * 0.1 * (f.edge ? 0.3 : 1)) * k / ((f.parts ? 1024 : 16) * 10000);
            const disk = 91e12 * k * (f.tier ? 0.15 : 1);
            const fresh = f.stream ? 1 : 1440;
            return { k, lat, hot, db, disk, fresh };
          };
          const draw = () => {
            const m = M(), f = G.fx; let s = '';
            s += R(20, 14, 640, 150, 'alt', 14);
            REG.forEach(([n, x, sh, , i]) => {
              s += `<ellipse cx="${x}" cy="88" rx="90" ry="50" style="fill:var(--accent-soft);stroke:var(--line)"/>` + T(x, 30, `${n} · ${Math.round(sh * 100)}% of users`, 'dsb-s', 'middle');
              const dc = f.regions || i === 0;
              if (dc) s += R(x - 16, 74, 32, 28, 'ink', 4) + T(x, 93, 'DC', 'dsb-w', 'middle', 'style="font-size:10px"');
              if (f.edge) s += C(x + 52, 70, 8, 'dsb-n warm') + T(x + 52, 56, 'edge', 'dsb-s', 'middle', 'style="font-size:9px"');
              for (let u = 0; u < 5; u++) { const ux = x - 60 + u * 28, uy = 128 - (u % 2) * 12; const tx = f.edge && (u + Math.floor(t / 900)) % 10 ? x + 52 : dc ? x : REG[0][1], ty = f.edge && (u + Math.floor(t / 900)) % 10 ? 70 : 88; const ph = ((t / (tx === REG[0][1] && !dc ? 1800 : 700)) + u * 0.2) % 1; s += C(ux, uy, 4, 'dsb-n soft') + C(ux + (tx - ux) * ph, uy + (ty - uy) * ph, 2.6, 'dsb-msg'); }
            });
            const rows = [['p50 redirect latency', m.lat / 200, Math.round(m.lat) + ' ms', 'edge, regions'], ['hottest link on 1 cache node', m.hot, pct(m.hot), 'edge'], ['DB shard utilisation', m.db, pct(m.db), 'partitions, edge'], ['hot storage', m.disk / 2e15, fmtB(m.disk), 'tier'], ['analytics freshness', m.fresh / 1440, m.fresh >= 60 ? '24 h' : '~1 min', 'stream']];
            s += T(340, 182, `scale ×${m.k < 10 ? m.k.toFixed(1) : Math.round(m.k)}  ·  ${fmt(115000 * m.k)} redirects/s  ·  ${fmt(1200 * m.k)} writes/s`, 'dsb-b', 'middle');
            rows.forEach(([lab, u, v, fx], i) => { const y = 192 + i * 40; s += T(30, y + 18, lab, 'dsb-t') + R(250, y + 6, 300, 16, '', 5, 'style="fill:var(--panel2);stroke:var(--line)"') + R(250, y + 6, Math.min(1, u) * 300, 16, utilCls(u), 5) + T(560, y + 19, v, u >= 1 ? 'dsb-m dsb-bad' : 'dsb-m') + T(30, y + 33, 'fixed by: ' + fx, 'dsb-s', 'start', 'style="font-size:9.5px"'); });
            const costs = FIX.filter(x => f[x[0]]).map(x => x[2]);
            costs.slice(-2).forEach((c, i) => s += T(340, 404 + i * 17, '⚖ ' + c, 'dsb-s dsb-onf', 'middle'));
            if (!costs.length) s += T(340, 404, 'all illustrative; turn fixes on to see what each one costs', 'dsb-s', 'middle');
            api.svg(SVG(W, 545, s));
          };
          const lp = loop(api, dt => { t += dt; draw(); });
          lp.start();
          bar(api, sld('scale', 'scale', 0, 100, G.scale, 1, v => '×' + (Math.pow(10, v / 50) < 10 ? Math.pow(10, v / 50).toFixed(1) : Math.round(Math.pow(10, v / 50))), 'sm') + FIX.map(([k, lab]) => btn(k, lab, G.fx[k], 'sm')).join(''), (b, el) => {
            if (b === 'scale') G.scale = +el.value;
            else if (G.fx[b] !== undefined) { G.fx[b] = !G.fx[b]; el.classList.toggle('pri', G.fx[b]); }
            api.refresh();
          });
        },
        code: st => { const f = st.big.fx; return code('Design review notes', ['# 100x: 11.5M redirects/s', f.edge ? 'edge: 302s cached at CDN PoPs' : 'edge: off (clicks cross oceans)', f.regions ? 'regions: replicas in US/EU/APAC' : 'regions: off (one region)', f.parts ? 'shards: 1024 fixed partitions' : 'shards: off (16, overloaded)', f.tier ? 'storage: TTL + cold object store' : 'storage: off (9 PB of SSD)', f.stream ? 'clicks: Flink 1-min windows' : 'clicks: off (nightly batch)', 'ids: region in Snowflake worker'], 'py', [1, 2, 3, 4, 5].filter((_, i) => Object.values(f)[i])); },
        panel: st => { const n = Object.values(st.big.fx).filter(Boolean).length; return { title: 'Trade-off review', rows: [{ k: 'Fixes on', v: n + ' / 5', hl: true }, { k: 'Gain', v: 'latency, headroom' }, { k: 'Price', v: 'complexity, staleness' }], foot: 'There is no best design, only one that fits <b>these</b> requirements. Say the trade-off out loud: that is what interviewers and reviewers listen for.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>One small product used the whole course: <b>RPC</b> and retries, <b>IDs</b> and clocks, <b>sharding</b>, <b>caching</b>, <b>replication</b> with leases, <b>logs</b> and <b>batch/stream</b> jobs, all tested with <b>chaos</b>. Click any component to see which lessons it relies on, and jump back to them.</p>
               <p>Congratulations: you can now design and reason about real distributed systems.</p>`,
        scene(api) {
          const st = api.st, A = { stage: ORDER.length - 1, n: { lb: 2, api: 6, cache: 3, db: 4, q: 4, batch: 2 }, pop: null };
          const links = () => (LESSONS[st.qc.sel] || []).map(([id, t]) => `<a class="sbtn" style="color:var(--accent);text-decoration:none" href="#/${id}">${t} →</a>`).join('');
          const mk = () => bar(api, `<span class="dsb-sl">${COMP[st.qc.sel].name}:</span>` + links(), () => {});
          archScene(api, A, { sel: () => st.qc.sel, caption: () => 'click a component · its lessons appear below' });
          onClick(api, id => { st.qc.sel = id; mk(); api.refresh(); });
          mk();
        },
        panel: st => ({ title: COMP[st.qc.sel].name, rows: (LESSONS[st.qc.sel] || []).map(([id, t]) => ({ k: `<a href="#/${id}">${t}</a>`, v: '→' })), foot: 'Going further: Kleppmann\'s <i>Designing Data-Intensive Applications</i>, the Dynamo (2007), Bigtable (2006) and Spanner (2012) papers, and the <a href="../db/index.html#/scaling">Databases</a> and <a href="../net/index.html#/cdn">Networks</a> courses.' }),
        quiz: [
          { q: 'Peak redirects are 300k/s and one cache node handles about 100k ops/s. What should you conclude first?', o: ['One cache node is fine', 'You need several cache nodes, spread with consistent hashing', 'Skip the cache and read from the DB', 'Use 301s so nothing reaches you'], a: 1, why: 'Back-of-envelope: 300k / 100k means at least 3 nodes plus headroom, partitioned with consistent hashing.' },
          { q: 'Why might a Snowflake ID generator issue duplicate IDs?', o: ['Two servers share a worker id, or a clock jumps backwards', 'The sequence has too many bits', 'Base62 encoding collides', 'Timestamps are in milliseconds'], a: 0, why: 'Uniqueness relies on unique worker ids and a clock that never goes backwards.' },
          { q: 'With async replication, the leader acks a new link and crashes before any follower has it. What happens?', o: ['The link is safe', 'The link is lost even though the user was told it exists', 'The followers block forever', 'The client gets a 404 immediately'], a: 1, why: 'Async acks before replication; the new leader never had the write. Majority writes prevent this.' },
        ],
      },
    ],
  });
})();
