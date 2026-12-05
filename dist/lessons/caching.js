// Lesson · Distributed Caching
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, hash32, rng } = window.DSB;
  const W = 680;
  const NC = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47'];
  const HALO = 'style="paint-order:stroke;stroke:var(--panel2);stroke-width:5px;stroke-linejoin:round"';
  if (!document.getElementById('caching-css')) {
    const c = document.createElement('style'); c.id = 'caching-css';
    c.textContent = `svg .caching-pill{fill:var(--panel);stroke:var(--ink3);stroke-width:1.2} svg .caching-pill.bad{fill:color-mix(in srgb,var(--bad) 22%,var(--panel));stroke:var(--bad)} svg .caching-pill.acc{fill:var(--accent-soft);stroke:var(--accent)}`;
    document.head.appendChild(c);
  }
  const pill = (x, y, s, cls = '') => { const w = s.length * 6.4 + 14; return `<rect class="caching-pill ${cls}" x="${x - w / 2}" y="${y - 11}" width="${w}" height="20" rx="10"/>` + T(x, y + 3.5, s, 'dsb-s', 'middle', 'style="fill:var(--ink)"'); };

  // ── flyers: dots travelling along a gentle arc, with an optional label ──
  function Fly() {
    return {
      list: [],
      add(p0, p1, dur, cls = '', label = '', done = null, arc = 0) { this.list.push({ p0, p1, dur, cls, label, done, arc, t: 0 }); },
      step(dt) { const cur = this.list.slice(); for (const f of cur) { f.t += dt; if (f.t >= f.dur && !f.fired) { f.fired = true; if (f.done) f.done(); } } this.list = this.list.filter(f => f.t < f.dur); },
      pos(f) { const u = Math.min(1, f.t / f.dur), [x0, y0] = f.p0, [x1, y1] = f.p1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - f.arc; return [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1]; },
      draw(r = 6) { return this.list.map(f => { const [x, y] = this.pos(f); return C(x, y, r, 'dsb-msg ' + f.cls) + (f.label ? pill(x, y - 18, f.label, f.cls === 'bad' ? 'bad' : f.cls === 'acc' ? 'acc' : '') : ''); }).join(''); },
      clear() { this.list = []; },
    };
  }

  // ═════════ Step 1: latency ladder + hit ratio ═════════
  const LAD = [['L1 cache hit', '~1 ns', 1e-9], ['RAM read', '~100 ns', 1e-7], ['SSD random read', '~100 µs', 1e-4], ['Memcached GET, same DC', '~0.5 ms', 5e-4], ['DB query, same DC', '~5–10 ms', 8e-3], ['Cross-continent round trip', '~150 ms', 0.15]];

  // ═════════ Step 2: read/write patterns ═════════
  const PX = { app: [100, 125], cache: [340, 125], db: [580, 125] };
  const COST = { cache: 0.5, dbr: 5, dbw: 10 };   // illustrative ms
  const freshPat = () => ({ mode: 'aside', cache: null, dirty: false, db: 1, ver: 1, log: [], last: null, lost: 0 });
  function patScene(api, key) {
    const st = api.st, P = st[key]; const fly = Fly(); const queue = []; let busy = false, hl = -1;
    const tm = timers(api);
    const lg = s => { P.log.push(s); if (P.log.length > 3) P.log.shift(); };
    const hop = (a, b, label, cls, doFn) => ({ a, b, label, cls, doFn });
    const ops = {
      read() {
        const hit = P.cache !== null; const hs = [hop('app', 'cache', 'GET user:42', '')];
        if (hit) { hs.push(hop('cache', 'app', 'v' + P.cache + ' (hit)', 'acc')); return { name: 'read', hs, ms: COST.cache, res: 'hit v' + P.cache }; }
        if (P.mode === 'aside') { hs.push(hop('cache', 'app', 'miss', 'bad'), hop('app', 'db', 'SELECT', ''), hop('db', 'app', 'v' + P.db, ''), hop('app', 'cache', 'SET v' + P.db, '', () => { P.cache = P.db; })); }
        else { hs.push(hop('cache', 'db', 'SELECT (read-through)', ''), hop('db', 'cache', 'v' + P.db, '', () => { P.cache = P.db; P.dirty = false; }), hop('cache', 'app', 'v' + P.db, '')); }
        return { name: 'read', hs, ms: COST.cache * 2 + COST.dbr, res: 'miss → v' + P.db };
      },
      write() {
        const v = ++P.ver;
        if (P.mode === 'aside') return { name: 'write', ms: COST.dbw + COST.cache, res: 'wrote v' + v, hs: [hop('app', 'db', 'UPDATE v' + v, '', () => { P.db = v; }), hop('db', 'app', 'ok', ''), hop('app', 'cache', 'DELETE', 'bad', () => { P.cache = null; })] };
        if (P.mode === 'through') return { name: 'write', ms: COST.cache + COST.dbw, res: 'wrote v' + v, hs: [hop('app', 'cache', 'SET v' + v, '', () => { P.cache = v; }), hop('cache', 'db', 'UPDATE v' + v, '', () => { P.db = v; }), hop('db', 'cache', 'ok', ''), hop('cache', 'app', 'ok', '')] };
        tm.after(4200, () => { queue.push('flush'); });
        return { name: 'write', ms: COST.cache, res: 'wrote v' + v + ' (dirty)', hs: [hop('app', 'cache', 'SET v' + v, 'acc', () => { P.cache = v; P.dirty = true; }), hop('cache', 'app', 'ok (fast!)', '')] };
      },
      flush() {
        if (!P.dirty || P.cache === null) return null; const v = P.cache;
        return { name: 'flush', ms: 0, res: 'flushed v' + v, hs: [hop('cache', 'db', 'flush v' + v, 'acc', () => { P.db = v; P.dirty = false; })] };
      },
    };
    const run = () => {
      if (busy || !queue.length) return;
      const op = ops[queue.shift()](); if (!op) return run();
      busy = true; hl = op.name === 'read' ? 0 : op.name === 'write' ? 1 : 2;
      const go = k => {
        if (k >= op.hs.length) { busy = false; P.last = op; lg(op.name === 'flush' ? `async flush: v${P.db} → DB` : `${op.name}: ${op.res} · app waited ${op.ms.toFixed(1)} ms`); api.refresh(); return; }
        const h = op.hs[k], [x0, y0] = PX[h.a], [x1, y1] = PX[h.b], dir = Math.sign(x1 - x0);
        fly.add([x0 + dir * 62, y0], [x1 - dir * 62, y1], 520 + Math.abs(x1 - x0) * 0.6, h.cls, h.label, () => { if (h.doFn) h.doFn(); api.refresh(); go(k + 1); }, dir > 0 ? 34 + Math.abs(x1 - x0) / 8 : -50 - Math.abs(x1 - x0) / 5);
      };
      go(0);
    };
    const draw = () => {
      let s = '';
      const box = (k, title, sub, cls) => { const [x, y] = PX[k]; return R(x - 60, y - 34, 120, 68, cls, 12) + T(x, y - 4, title, cls === 'ink' ? 'dsb-wb' : 'dsb-b', 'middle') + T(x, y + 15, sub, 'dsb-s', 'middle', cls === 'ink' ? 'style="fill:#cfd3dc"' : ''); };
      s += box('app', 'App server', 'your code', 'alt') + box('cache', 'Cache', 'RAM · ~0.5 ms', 'acc') + box('db', 'Database', 'disk · 5–10 ms', 'ink');
      const stale = P.cache !== null && P.cache !== P.db;
      // contents
      s += T(340, 214, 'cache holds', 'dsb-s', 'middle') + R(270, 222, 140, 40, P.cache === null ? 'ghost' : stale ? (P.dirty ? 'on' : 'badsoft') : 'acc', 8) + T(340, 247, P.cache === null ? '(empty)' : 'user:42 = v' + P.cache, 'dsb-m', 'middle');
      if (P.dirty) s += T(340, 280, 'DIRTY: newer than DB', 'dsb-s dsb-onf', 'middle');
      s += T(580, 214, 'database holds', 'dsb-s', 'middle') + R(510, 222, 140, 40, 'alt', 8) + T(580, 247, 'user:42 = v' + P.db, 'dsb-m', 'middle');
      s += T(100, 214, 'last result', 'dsb-s', 'middle') + R(30, 222, 140, 40, 'alt', 8) + T(100, 247, P.last ? P.last.res : '–', 'dsb-m', 'middle', 'style="font-size:11px"');
      if (P.last && P.last.name !== 'flush') s += T(100, 280, 'waited ' + P.last.ms.toFixed(1) + ' ms', 'dsb-s', 'middle');
      // log
      s += T(40, 306, 'log (illustrative costs: cache 0.5 ms, DB read 5 ms, DB write 10 ms)', 'dsb-s');
      P.log.forEach((l, i) => s += T(40, 326 + i * 19, (i === P.log.length - 1 ? '▸ ' : '  ') + l, i === P.log.length - 1 ? 'dsb-m' : 'dsb-s'));
      if (P.lost) s += T(640, 306, P.lost + ' write' + (P.lost > 1 ? 's' : '') + ' lost in crash', 'dsb-b dsb-bad', 'end');
      s += fly.draw();
      api.svg(SVG(W, 440, s));
    };
    const lp = loop(api, dt => { fly.step(dt); run(); draw(); });
    const MODES = [['aside', 'Aside'], ['through', 'Through'], ['back', 'Write-back']];
    bar(api, MODES.map(([m, l]) => btn(m, l, P.mode === m)).join('') + btn('read', '📖 Read', true) + btn('write', '✏️ Write', true) + btn('crash', '💥 Crash'), (b, el, o) => {
      if (MODES.some(m => m[0] === b)) { P.mode = b; setPri(o, MODES.map(m => `[data-b=${m[0]}]`).join(','), x => x.dataset.b === b); }
      if ((b === 'read' || b === 'write') && queue.length < 3) queue.push(b);
      if (b === 'crash') { if (P.dirty) { P.lost++; api.toast('Crash with a <b>dirty</b> entry: write v' + P.cache + ' is <b>gone</b>. The DB still says v' + P.db + '.'); } else api.toast('Cache restarted empty: the next reads all <b>miss</b>.'); P.cache = null; P.dirty = false; lg('cache crashed → empty'); }
      api.refresh();
    });
    P.hl = () => hl;
    lp.start();
  }
  const patCode = P => {
    if (P.mode === 'aside') return code('Cache-aside (lazy loading)', ['def get(key):', '    v = cache.get(key)', '    if v is None:          # miss', '        v = db.query(key)', '        cache.set(key, v, ttl=300)', '    return v', '', 'def update(key, v):', '    db.update(key, v)', '    cache.delete(key)      # next read refills'], 'py', [1, 2, 3, 4]);
    if (P.mode === 'through') return code('Read-through / write-through', ['# the cache library talks to the DB', 'def get(key):', '    return cache.get(key)  # loads on miss', '', 'def update(key, v):', '    cache.set(key, v)       # synchronously...', '    db.update(key, v)       # ...writes the DB too', '    # slower writes, but cache never lags the DB'], 'py', [5, 6]);
    return code('Write-back (write-behind)', ['def update(key, v):', '    cache.set(key, v, dirty=True)', '    return "ok"     # DB untouched!', '', '# background, every few seconds:', 'def flush():', '    for key, v in cache.dirty_entries():', '        db.update(key, v)   # batched', '# crash before flush = data loss'], 'py', [1, 2, 8]);
  };
  const patPanel = key => st => { const P = st[key]; return { title: { aside: 'Cache-aside', through: 'Write-through', back: 'Write-back' }[P.mode], rows: [{ k: 'Cache', v: P.cache === null ? 'empty' : 'v' + P.cache + (P.dirty ? ' (dirty)' : '') }, { k: 'Database', v: 'v' + P.db }, { k: 'Cache = DB?', v: P.cache === null ? '–' : P.cache === P.db ? 'yes' : 'no', hl: P.cache !== null && P.cache !== P.db }, { k: 'Write latency', sub: 'app waits for', v: P.mode === 'back' ? 'cache only' : 'cache + DB' }, { k: 'Writes lost', v: P.lost }], foot: P.mode === 'back' ? 'Write-back absorbs write bursts, but the cache is now the only copy of recent writes.' : P.mode === 'through' ? 'Write-through keeps the cache warm with every write, even keys nobody reads.' : 'The most common pattern: the app owns both calls. Memcached deployments almost always work this way.' }; };

  // ═════════ sequence diagrams (steps 3 and 6) ═════════
  const SX = [90, 260, 430, 600];
  function seqScene(api, S, cfg) {
    let anim = 1; const tm = timers(api);
    const draw = () => {
      const ev = cfg.events(), ln = cfg.lanes(); let s = '';
      ln.forEach((n, j) => { const mid = j === 1 || j === 2; s += R(SX[j] - 64, 12, 128, 34, mid ? 'ink' : 'acc', 8) + T(SX[j], 34, n, mid ? 'dsb-wb' : 'dsb-b', 'middle') + L(SX[j], 46, SX[j], 348, 'dash thin'); });
      let cache = cfg.init.cache, db = cfg.init.db, lease = null;
      ev.slice(0, S.i).forEach(e => { if ('cache' in e) cache = e.cache; if ('db' in e) db = e.db; if ('lease' in e) lease = e.lease; });
      ev.slice(0, S.i).forEach((e, k) => {
        const y = 72 + k * 40, f = k === S.i - 1 ? anim : 1, cl = e.cls || '';
        if (e.a === e.b) { s += R(SX[e.a] - 7, y - 14, 14, 26, 'hot', 4) + T(SX[e.a] + (e.a < 2 ? 16 : -16), y + 4, e.t, 'dsb-t dsb-onf', e.a < 2 ? 'start' : 'end', HALO); return; }
        const x1 = SX[e.a], x2 = x1 + (SX[e.b] - x1) * f;
        s += L(x1, y, x2, y, cl === 'bad' ? 'bad' : cl === 'acc' ? 'acc' : 'ink', f >= 1 ? (cl === 'bad' ? 'B' : cl === 'acc' ? 'A' : 'K') : '');
        if (f < 1) s += C(x2, y, 6, 'dsb-msg ' + cl);
        s += T((SX[e.a] + SX[e.b]) / 2, y - 7, e.t, 'dsb-t' + (cl === 'bad' ? ' dsb-bad' : cl === 'acc' ? ' dsb-acc' : ''), 'middle', HALO);
      });
      const stale = cache !== null && cache !== db;
      s += R(SX[1] - 72, 358, 144, 32, cache === null ? 'ghost' : stale ? 'badsoft' : 'acc', 8) + T(SX[1], 379, 'cache: ' + (cache === null ? '(empty)' : 'v' + cache), 'dsb-m', 'middle');
      s += R(SX[2] - 72, 358, 144, 32, 'alt', 8) + T(SX[2], 379, 'DB: v' + db, 'dsb-m', 'middle');
      if (lease) s += R(SX[0] - 66, 358, 132, 32, 'on', 8) + T(SX[0], 379, 'lease ' + lease, 'dsb-m', 'middle');
      const done = S.i >= ev.length;
      s += T(340, 414, done ? (stale ? cfg.badMsg() : cfg.okMsg()) : `event ${S.i} of ${ev.length}: press Next`, done ? 'dsb-b' + (stale ? ' dsb-bad' : ' dsb-acc') : 'dsb-s', 'middle');
      S.cache = cache; S.db = db; S.stale = stale; S.lease = lease;
      api.svg(SVG(W, 510, s));
    };
    const lp = loop(api, dt => { anim = Math.min(1, anim + dt / 520); draw(); if (anim >= 1) lp.stop(); });
    const next = () => { const n = cfg.events().length; if (S.i >= n) return false; S.i++; anim = 0; lp.start(); api.refresh(); if (S.i === n && S.stale === false) { /* recomputed on draw */ } return true; };
    const ctl = (b, el, o) => {
      if (b === 'next') next();
      if (b === 'play') { tm.clear(); S.i = 0; draw(); const n = cfg.events().length; for (let k = 0; k < n; k++) tm.after(150 + k * 700, next); }
      if (b === 'reset') { tm.clear(); S.i = 0; }
      if (cfg.ctl) cfg.ctl(b, el, o, () => { tm.clear(); S.i = 0; });
      draw(); api.refresh();
    };
    bar(api, cfg.buttons() + btn('reset', '↺') + btn('play', '▶ Play') + btn('next', 'Next ▶', true), ctl);
    draw();
    return draw;
  }
  // events for the race scenarios
  const raceEvents = R3 => {
    if (R3.sc === 'del') {
      const E = { get: { a: 0, b: 1, t: 'GET k → miss' }, sel: { a: 0, b: 2, t: 'SELECT k → v1' }, gc: { a: 0, b: 0, t: 'GC pause… (A is slow)' }, upd: { a: 3, b: 2, t: 'UPDATE k = v2', db: 2 }, del: { a: 3, b: 1, t: 'DELETE k', cache: null }, set: { a: 0, b: 1, t: R3.slow ? 'SET k = v1  (old value!)' : 'SET k = v1', cache: 1, cls: R3.slow ? 'bad' : '' }, later: { a: 0, b: 1, t: R3.slow ? 'later GET k → v1 ✗' : 'later GET → miss, loads v2 ✓', cls: R3.slow ? 'bad' : 'acc' } };
      if (!R3.slow) E.later.cache = 2;
      return R3.slow ? [E.get, E.sel, E.gc, E.upd, E.del, E.set, E.later] : [E.get, E.sel, E.set, E.upd, E.del, E.later];
    }
    const E = { u1: { a: 0, b: 2, t: 'UPDATE k = v2', db: 2 }, gc: { a: 0, b: 0, t: 'slow network…' }, u2: { a: 3, b: 2, t: 'UPDATE k = v3', db: 3 }, s2: { a: 3, b: 1, t: 'SET k = v3', cache: 3 }, s1: { a: 0, b: 1, t: R3.slow ? 'SET k = v2  (late!)' : 'SET k = v2', cache: 2, cls: R3.slow ? 'bad' : '' }, later: { a: 0, b: 1, t: R3.slow ? 'later GET k → v2 ✗' : 'later GET k → v3 ✓', cls: R3.slow ? 'bad' : 'acc' } };
    return R3.slow ? [E.u1, E.gc, E.u2, E.s2, E.s1, E.later] : [E.u1, E.s1, E.u2, E.s2, E.later];
  };
  const ttlTxt = t => t ? 'stale for up to ' + t + ' s (until the TTL expires)' : 'stale FOREVER: no TTL to save you';

  // ═════════ Step 4: stampede sim ═════════
  const K4 = 8, TTL4 = 10, CAP4 = 60;

  // ═════════ Step 5: cache cluster ring ═════════
  const KEYS5 = Array.from({ length: 160 }, (_, i) => 'post:' + (i * 37 + 11));
  const ZW = KEYS5.map((_, i) => 1 / Math.pow(i + 1, 0.8)); const ZS = ZW.reduce((a, b) => a + b, 0);
  const pick5 = r => { let x = r * ZS; for (let i = 0; i < ZW.length; i++) { x -= ZW[i]; if (x <= 0) return i; } return 0; };
  const toks5 = alive => alive.flatMap(n => Array.from({ length: 24 }, (_, k) => ({ n, h: hash32('mc' + n + '#' + k) }))).sort((a, b) => a.h - b.h);

  // ═════════ Step 7: regional invalidation ═════════
  const CL = ['A', 'B', 'C'];

  Course.register({
    id: 'caching',
    state: () => ({
      hr: { h: 90, db: 10 }, pat: freshPat(), pat2: freshPat(),
      race: { sc: 'del', slow: true, ttl: 60, i: 0 },
      herd: { rate: 240, coal: false, jit: false, stats: null },
      ring: { mode: 'ring', down: [], stats: null },
      lease: { on: true, i: 0, herd: 40 },
      reg: { db: 1, mc: [1, 1, 1], slow: false, log: [], sent: 0, packets: 0 },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why cache?', tag: 'Play',
        body: `<p>Every layer of a computer keeps a small, fast copy of hot data near the consumer: remember <a href="../computer/index.html#/cache" style="color:var(--accent);font-weight:600">CPU caches</a>. Distributed systems do the same with a RAM cache such as <b>Memcached</b> or <b>Redis</b> in front of a slow database.</p>
               <p>The number that matters is the <b>hit ratio</b>. Slide it towards 100% and watch the speed-up curve bend upwards.</p>`,
        note: ['The last few percent', 'Going from 90% to 99% hits cuts misses <b>10×</b>, so the database sees a tenth of the reads. That is why teams obsess over that final stretch.'],
        scene(api) {
          const st = api.st, H = st.hr; const fly = Fly(); let acc = 0; const samples = [];
          const CP = [400, 150], CA = [525, 92], DB = [628, 185];
          const avg = () => 0.5 + (1 - H.h / 100) * H.db;
          const draw = () => {
            let s = T(30, 30, 'latency ladder (typical orders of magnitude, log scale)', 'dsb-s');
            LAD.forEach(([n, v, t], i) => { const y = 58 + i * 30, w = (Math.log10(t) + 9.4) / 9.4 * 300; s += T(30, y, n, 'dsb-t') + T(330, y, v, 'dsb-m', 'end') + R(30, y + 5, Math.max(6, w), 8, i === 3 ? 'teal' : i === 4 ? 'hot' : 'ink', 4); });
            // flow
            s += `<text x="${CP[0]}" y="${CP[1] + 10}" text-anchor="middle" style="font-size:30px">🧑‍💻</text>` + T(CP[0], CP[1] + 34, 'requests', 'dsb-s', 'middle');
            s += R(CA[0] - 44, CA[1] - 24, 88, 48, 'acc', 10) + T(CA[0], CA[1] + 5, 'cache', 'dsb-b', 'middle');
            s += R(DB[0] - 40, DB[1] - 24, 80, 48, 'ink', 10) + T(DB[0], DB[1] + 5, 'DB', 'dsb-wb', 'middle');
            s += fly.draw(5);
            // speed-up chart
            const x0 = 80, x1 = 640, y0 = 420, y1 = 270, mx = (0.5 + H.db) / 0.5;
            const X = h => x0 + h / 100 * (x1 - x0), Y = v => y0 - (v - 1) / (mx - 1) * (y0 - y1);
            s += L(x0, y0, x1, y0, 'thin') + L(x0, y0, x0, y1 - 6, 'thin');
            let d = ''; for (let h = 0; h <= 100; h += 1) d += (h ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y((0.5 + H.db) / (0.5 + (1 - h / 100) * H.db)).toFixed(1);
            s += `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
            [0, 50, 90, 100].forEach(h => s += T(X(h), y0 + 15, h + '%', 'dsb-s', 'middle'));
            s += T(x0 - 8, y1 + 4, mx.toFixed(0) + '×', 'dsb-s', 'end') + T(x0 - 8, y0 + 4, '1×', 'dsb-s', 'end') + T(x0 + 8, y1 - 2, 'speed-up vs no cache', 'dsb-s');
            const sp = (0.5 + H.db) / avg(), mxp = X(H.h), myp = Y(sp);
            s += L(mxp, y0, mxp, myp, 'on dash') + C(mxp, myp, 7, 'dsb-n cand');
            s += T(Math.min(mxp, 540), Math.max(myp - 14, y1 + 10), `${H.h}% hits → avg ${avg().toFixed(2)} ms · ${sp.toFixed(1)}× faster`, 'dsb-b', 'end', HALO);
            const meas = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0;
            s += T(360, 240, samples.length > 20 ? `measured over last ${samples.length} requests: ${meas.toFixed(2)} ms` : 'measuring…', 'dsb-s');
            api.svg(SVG(W, 440, s));
          };
          const lp = loop(api, dt => {
            acc += dt * 0.006;
            while (acc >= 1) {
              acc--; const hit = Math.random() < H.h / 100;
              const ms = hit ? 0.5 * (0.8 + Math.random() * 0.4) : 0.5 + H.db * (0.7 + Math.random() * 0.6);
              samples.push(ms); if (samples.length > 200) samples.shift();
              if (hit) fly.add(CP, [CA[0] - 44, CA[1]], 380, 'acc', '', () => fly.add([CA[0] - 44, CA[1] + 8], CP, 380, 'acc', '', null, -10), 30);
              else fly.add(CP, [CA[0] - 44, CA[1]], 380, 'bad', '', () => fly.add([CA[0], CA[1] + 24], [DB[0] - 40, DB[1]], 500, 'bad', '', () => fly.add([DB[0] - 40, DB[1] + 10], CP, 900, 'bad', '', null, -25), 10), 30);
            }
            fly.step(dt); draw(); if ((H.fr = (H.fr || 0) + 1) % 30 === 0) api.refresh();
          });
          st.hrS = samples;
          bar(api, sld('h', 'hit ratio', 0, 100, H.h, 1, v => v + '%') + sld('db', 'DB latency', 2, 40, H.db, 1, v => v + ' ms'), (b, el) => { H[b] = +el.value; api.refresh(); });
          lp.start();
        },
        code: st => { const H = st.hr, a = 0.5 + (1 - H.h / 100) * H.db; return code('Average latency', ['hit   = ' + (H.h / 100).toFixed(2), 't_hit = 0.5      # ms, cache GET', `t_db  = ${H.db}       # ms, DB query`, '', '# every request pays the cache check;', '# misses also pay the database', 'avg = t_hit + (1 - hit) * t_db', `#   = ${a.toFixed(2)} ms`, '', `db_load = (1 - hit) * traffic   # ${(100 - H.h)}% of reads`], 'py', [6, 7]); },
        panel: st => { const H = st.hr, a = 0.5 + (1 - H.h / 100) * H.db, s = st.hrS || []; return { title: 'Hit-ratio math', rows: [{ k: 'Hit ratio', v: H.h + '%' }, { k: 'Average latency', sub: 'formula', v: a.toFixed(2) + ' ms', hl: true }, { k: 'Measured', sub: 'simulated requests', v: s.length ? (s.reduce((x, y) => x + y, 0) / s.length).toFixed(2) + ' ms' : '–' }, { k: 'Reads reaching DB', v: (100 - H.h) + '%' }, { k: 'Speed-up', v: ((0.5 + H.db) / a).toFixed(1) + '×' }], foot: 'Latencies are illustrative: real numbers depend on hardware, payload and network.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Cache-aside, write-through, write-back', tag: 'Play',
        body: `<p>Who keeps the cache filled? In <b>cache-aside</b> the app checks the cache, loads from the DB on a miss, and <b>deletes</b> the entry on write. <b>Write-through</b> writes cache and DB together. <b>Write-back</b> writes only the cache and flushes later: fast, but risky.</p>
               <p>Pick a pattern, then Read and Write. In write-back, write and then crash the cache before the flush.</p>`,
        note: ['Why delete, not update?', 'Deleting on write is idempotent and cheap; the next reader reloads the fresh value. Updating the cache on every write wastes work on keys nobody reads, and races (next step).'],
        scene(api) { patScene(api, 'pat'); },
        code: st => patCode(st.pat),
        panel: patPanel('pat'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Invalidation is hard', tag: 'Play',
        body: `<p>"There are only two hard things in computer science: cache invalidation and naming things" (Phil Karlton). Each line of code looks right, yet a <b>slow reader</b> can put an <b>old value</b> into the cache <b>after</b> the writer's delete. Now cache and DB disagree.</p>
               <p>Step through the race. Toggle the slow node off to see the safe order, and try both scenarios.</p>`,
        note: ['The safety net', 'A <b>TTL</b> (time to live) bounds how long a stale entry survives. It does not prevent the race, it only limits the damage. That is why nearly every cache entry has one.'],
        scene(api) {
          const st = api.st, S = st.race;
          seqScene(api, S, {
            lanes: () => S.sc === 'del' ? ['Reader A', 'Cache', 'DB', 'Writer B'] : ['Writer 1', 'Cache', 'DB', 'Writer 2'],
            events: () => raceEvents(S), init: { get cache() { return S.sc === 'del' ? null : 1; }, db: 1 },
            okMsg: () => 'safe order: cache and DB agree', badMsg: () => 'cache says old value, DB says new: ' + ttlTxt(S.ttl),
            buttons: () => btn('del', 'Reader vs writer', S.sc === 'del') + btn('upd', 'Two writers', S.sc === 'upd') + btn('slow', S.slow ? 'Slow node: ON' : 'Slow node: OFF', S.slow) + sld('ttl', 'TTL', 0, 300, S.ttl, 30, v => v ? v + 's' : 'none', 'sm'),
            ctl: (b, el, o, reset) => {
              if (b === 'del' || b === 'upd') { S.sc = b; reset(); setPri(o, '[data-b=del],[data-b=upd]', x => x.dataset.b === b); }
              if (b === 'slow') { S.slow = !S.slow; reset(); el.textContent = 'Slow node: ' + (S.slow ? 'ON' : 'OFF'); el.classList.toggle('pri', S.slow); }
              if (b === 'ttl') S.ttl = +el.value;
            },
          });
        },
        code: st => { const S = st.race, ev = raceEvents(S), cur = ev[st.race.i - 1]; if (S.sc === 'del') { const map = { 'GET k → miss': 1, 'SELECT k → v1': 3 }; let h = cur ? (map[cur.t] ?? (cur.t.startsWith('SET') ? 4 : cur.t.startsWith('UPDATE') ? 7 : cur.t.startsWith('DELETE') ? 8 : cur.t.startsWith('GC') ? 3 : 1)) : -1; return code('Reader and writer (both "correct")', ['def get(k):                  # Reader A', '    v = cache.get(k)', '    if v is None:', '        v = db.query(k)          # reads v1', `        cache.set(k, v, ttl=${S.ttl || 'None'})`, '', 'def update(k, v):            # Writer B', '    db.update(k, v)              # writes v2', '    cache.delete(k)'], 'py', [h]); } let h = cur ? (cur.t.startsWith('UPDATE k = v2') ? 1 : cur.t.startsWith('UPDATE') ? 1 : cur.t.startsWith('SET') ? 2 : -1) : -1; return code('Update-on-write (racy)', ['def update(k, v):        # both writers', '    db.update(k, v)', '    cache.set(k, v)      # may land out of order', '', '# W1: db=v2 ......... cache=v2 (late)', '# W2:   db=v3, cache=v3'], 'py', [h]); },
        panel: st => { const S = st.race; return { title: S.sc === 'del' ? 'Delete-on-write race' : 'Update-on-write race', rows: [{ k: 'Cache', v: S.cache == null ? 'empty' : 'v' + S.cache }, { k: 'Database', v: 'v' + (S.db || 1) }, { k: 'Stale?', v: S.stale ? 'YES' : 'no', hl: !!S.stale }, { k: 'TTL', v: S.ttl ? S.ttl + ' s' : 'none' }], foot: 'Fixes: short TTLs, versioned sets (only overwrite with a newer version), or <b>leases</b> (see the deep dive).' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Thundering herd', tag: 'Play',
        body: `<p>A hot key expires. In the next instant hundreds of requests miss <b>together</b>, and every one of them queries the database for the same row: a <b>cache stampede</b>. The DB slows down, so the refill takes longer, so even more requests miss.</p>
               <p>Watch the DB load spike every TTL. Then turn on <b>coalescing</b> and <b>jittered TTLs</b>.</p>`,
        note: ['Fixes in the wild', '<b>Request coalescing</b> (Go\'s <code>singleflight</code>, Varnish and nginx <code>proxy_cache_lock</code>) lets one request refill while others wait. <b>Jitter</b> spreads expiries. Some caches serve stale data while one request refreshes in the background.'],
        scene(api) {
          const st = api.st, H = st.herd; const fly = Fly(); const r = rng(7);
          let simT = 0, acc = 0; const keys = Array.from({ length: K4 }, () => ({ val: true, exp: TTL4, fetching: false, end: 0 }));
          const buckets = new Array(40).fill(0); let cur = 0, curT = 0, hits = 0, reqs = 0, coalesced = 0, dbNow = 0; const recent = [];
          const CPt = [70, 155], CA = [300, 155], DBp = [580, 155];
          const draw = () => {
            let s = T(40, 26, `${K4} hot keys · TTL ${TTL4} s${H.jit ? ' ± 20%' : ''} · sim time ${simT.toFixed(0)} s`, 'dsb-s');
            keys.forEach((k, i) => { const x = 40 + i * 78, left = k.val ? Math.max(0, k.exp - simT) : 0, cls = k.fetching ? 'hot' : left > 0 ? 'teal' : 'bad'; s += R(x, 36, 70, 40, 'alt', 8) + T(x + 35, 52, 'key ' + (i + 1), 'dsb-s', 'middle') + R(x + 6, 60, 58, 9, 'ghost', 4) + R(x + 6, 60, 58 * Math.min(1, left / (TTL4 * 1.2)), 9, cls, 4); if (k.fetching) s += T(x + 35, 90, 'refilling', 'dsb-s dsb-onf', 'middle'); else if (left <= 0) s += T(x + 35, 90, 'EXPIRED', 'dsb-s dsb-bad', 'middle'); });
            s += `<text x="${CPt[0]}" y="${CPt[1] + 12}" text-anchor="middle" style="font-size:34px">👥</text>` + T(CPt[0], CPt[1] + 36, H.rate + ' req/s', 'dsb-s', 'middle');
            s += R(CA[0] - 55, CA[1] - 30, 110, 60, 'acc', 10) + T(CA[0], CA[1] - 2, 'cache', 'dsb-b', 'middle') + T(CA[0], CA[1] + 15, coalesced ? 'coalesced ' + coalesced : 'hits ' + hits, 'dsb-s', 'middle');
            const load = dbNow / CAP4, over = load > 1;
            s += R(DBp[0] - 55, DBp[1] - 30, 110, 60, over ? 'bad' : load > 0.6 ? 'hot' : 'ink', 10) + T(DBp[0], DBp[1] - 2, 'DB', 'dsb-wb', 'middle') + T(DBp[0], DBp[1] + 15, Math.round(dbNow) + ' q/s', 'dsb-w', 'middle');
            if (over) s += T(DBp[0], DBp[1] + 48, 'OVERLOADED: queries slow down', 'dsb-s dsb-bad', 'middle');
            s += fly.draw(4);
            // chart
            const x0 = 60, x1 = 650, y0 = 372, y1 = 250, mx = Math.max(CAP4 * 2.2, ...buckets, cur);
            s += T(x0, y1 - 8, 'DB queries per second (last 40 s of sim time)', 'dsb-s');
            const bw = (x1 - x0) / 40;
            buckets.forEach((v, i) => { const hgt = v / mx * (y0 - y1); s += R(x0 + i * bw + 1, y0 - hgt, bw - 2, hgt, v > CAP4 ? 'bad' : 'teal', 2); });
            const cy = y0 - CAP4 / mx * (y0 - y1); s += L(x0, cy, x1, cy, 'on dash') + T(x0 + 4, cy - 5, 'DB capacity ' + CAP4 + ' q/s', 'dsb-s dsb-onf', 'start', HALO) + L(x0, y0, x1, y0, 'thin');
            api.svg(SVG(W, 455, s));
          };
          const lp = loop(api, dt => {
            const sdt = dt / 1000 * 2; simT += sdt; curT += sdt;
            const factor = Math.min(6, Math.max(1, dbNow / CAP4));
            keys.forEach(k => { if (k.fetching && simT >= k.end) { k.fetching = false; k.val = true; k.exp = simT + TTL4 * (H.jit ? 0.8 + 0.4 * r() : 1); } });
            acc += H.rate * sdt; let shown = 0;
            while (acc >= 1) {
              acc--; reqs++; const k = keys[Math.floor(r() * K4)];
              if (k.val && simT < k.exp) { hits++; if (r() < 0.06) fly.add(CPt, [CA[0] - 55, CA[1]], 350, 'acc', '', null, 20); }
              else if (k.fetching && H.coal) { coalesced++; if (r() < 0.1) fly.add(CPt, [CA[0] - 55, CA[1] + 10], 350, 'soft', '', null, -15); }
              else { cur++; recent.push(simT); if (!k.fetching) { k.fetching = true; k.end = simT + 0.5 * factor; } if (shown++ < 3) fly.add([CA[0] + 55, CA[1]], [DBp[0] - 55, DBp[1]], 380, 'bad', '', null, 18 + r() * 30); }
            }
            while (recent.length && recent[0] < simT - 1) recent.shift();
            dbNow = dbNow * 0.85 + recent.length * 0.15;
            if (curT >= 1) { curT -= 1; buckets.shift(); buckets.push(cur); cur = 0; }
            fly.step(dt); draw();
            if ((H.fr = (H.fr || 0) + 1) % 20 === 0) { H.stats = { peak: Math.max(...buckets), hr: reqs ? hits / reqs : 0, coalesced, now: dbNow }; api.refresh(); }
          });
          bar(api, sld('rate', 'traffic', 40, 480, H.rate, 20, v => v + '/s') + btn('coal', H.coal ? 'Coalesce: ON' : 'Coalesce: OFF', H.coal) + btn('jit', H.jit ? 'Jitter: ON' : 'Jitter: OFF', H.jit) + btn('sync', '⏰ Expire all'), (b, el) => {
            if (b === 'rate') H.rate = +el.value;
            if (b === 'coal' || b === 'jit') { H[b] = !H[b]; el.textContent = (b === 'coal' ? 'Coalesce: ' : 'Jitter: ') + (H[b] ? 'ON' : 'OFF'); el.classList.toggle('pri', H[b]); }
            if (b === 'sync') keys.forEach(k => { k.exp = simT; });
            api.refresh();
          });
          lp.start();
        },
        code: st => st.herd.coal ? code('Request coalescing (single-flight)', ['inflight = {}          # key -> Future', '', 'async def get(key):', '    v = cache.get(key)', '    if v is not None: return v', '    if key in inflight:   # already loading', '        return await inflight[key]', '    inflight[key] = fut = Future()', '    v = await db.query(key)   # ONE query', `    cache.set(key, v, ttl=${st.herd.jit ? 'TTL * uniform(0.8, 1.2)' : 'TTL'})`, '    fut.set_result(v); del inflight[key]', '    return v'], 'py', [5, 6, 8]) : code('Naive cache-aside under load', ['def get(key):', '    v = cache.get(key)', '    if v is None:      # 100s of callers', '        v = db.query(key)   # all query!', `        cache.set(key, v, ttl=${st.herd.jit ? 'TTL * uniform(0.8, 1.2)' : 'TTL'})`, '    return v'], 'py', [2, 3]),
        panel: st => { const s = st.herd.stats || { peak: 0, hr: 0, coalesced: 0, now: 0 }; return { title: 'Stampede monitor', rows: [{ k: 'DB load now', v: Math.round(s.now) + ' q/s', hl: s.now > CAP4 }, { k: 'Peak (last 40 s)', v: s.peak + ' q/s' }, { k: 'Capacity', v: CAP4 + ' q/s' }, { k: 'Cache hit ratio', v: (s.hr * 100).toFixed(1) + '%' }, { k: 'Coalesced waits', v: s.coalesced }], foot: 'A real feedback loop is simulated: an overloaded DB answers slower, so the miss window grows. Numbers are illustrative.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Spreading the cache', tag: 'Play',
        body: `<p>One cache server runs out of RAM, so a cluster splits keys across many. Clients pick the server with <b>consistent hashing</b> (from <a href="#/sharding" style="color:var(--accent);font-weight:600">Sharding</a>): when a server dies, only <b>its</b> keys miss. With <code>hash % N</code>, almost every key moves and the hit ratio collapses.</p>
               <p>Click a server to kill or revive it. Compare both modes.</p>`,
        note: ['History', 'In 2007 Last.fm released <b>ketama</b>, a consistent-hashing library for Memcached clients, to stop exactly this cold-cache meltdown. Twitter\'s twemproxy and Facebook\'s mcrouter route the same way.'],
        scene(api) {
          const st = api.st, G = st.ring; const r = rng(3); const caches = [0, 1, 2, 3, 4].map(() => new Set()); const hist = []; const win = []; let acc = 0, t = 0;
          const alive = () => [0, 1, 2, 3, 4].filter(n => !G.down.includes(n));
          let toks = toks5(alive());
          const owner = i => { const a = alive(), h = hash32(KEYS5[i]); if (!a.length) return -1; if (G.mode === 'mod') return a[h % a.length]; for (const tk of toks) if (tk.h >= h) return tk.n; return toks[0].n; };
          KEYS5.forEach((_, i) => { const o = owner(i); if (o >= 0) caches[o].add(i); });
          const cx = 175, cy = 225, rr = 150;
          const draw = () => {
            let s = `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" style="stroke:var(--line);stroke-width:10"/>`;
            if (G.mode === 'ring') toks.forEach(tk => { const a = tk.h / 4294967296 * 2 * Math.PI - Math.PI / 2; s += `<line x1="${cx + (rr - 6) * Math.cos(a)}" y1="${cy + (rr - 6) * Math.sin(a)}" x2="${cx + (rr + 7) * Math.cos(a)}" y2="${cy + (rr + 7) * Math.sin(a)}" stroke="${NC[tk.n]}" stroke-width="2.5"/>`; });
            KEYS5.forEach((k, i) => { const a = hash32(k) / 4294967296 * 2 * Math.PI - Math.PI / 2, o = owner(i), x = cx + (rr - 20 - (i % 3) * 9) * Math.cos(a), y = cy + (rr - 20 - (i % 3) * 9) * Math.sin(a), has = o >= 0 && caches[o].has(i); s += has ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${NC[o]}"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="none" stroke="${o >= 0 ? NC[o] : 'var(--ink3)'}" stroke-width="1.3"/>`; });
            s += T(cx, cy - 8, G.mode === 'ring' ? 'consistent-hash ring' : 'hash(key) % ' + alive().length, 'dsb-b', 'middle') + T(cx, cy + 12, 'filled dot = cached', 'dsb-s', 'middle') + T(cx, cy + 28, 'hollow = will miss', 'dsb-s', 'middle');
            // chart
            const x0 = 370, x1 = 655, y0 = 205, y1 = 50;
            s += T(x0, 34, 'hit ratio (live)', 'dsb-s') + L(x0, y0, x1, y0, 'thin') + L(x0, y1, x1, y1, 'thin dash');
            s += T(x0 - 6, y1 + 4, '100%', 'dsb-s', 'end') + T(x0 - 6, y0 + 4, '0%', 'dsb-s', 'end');
            if (hist.length > 1) s += `<path d="${hist.map((v, i) => (i ? 'L' : 'M') + (x0 + i / 119 * (x1 - x0)).toFixed(1) + ',' + (y0 - v * (y0 - y1)).toFixed(1)).join('')}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
            const now = hist.length ? hist[hist.length - 1] : 1; s += T(x1, y0 + 18, 'now ' + Math.round(now * 100) + '%', 'dsb-b' + (now < 0.6 ? ' dsb-bad' : ''), 'end');
            // servers
            [0, 1, 2, 3, 4].forEach(n => { const x = 370 + n * 58, dn = G.down.includes(n); s += `<g data-id="s${n}">${R(x, 260, 50, 92, dn ? 'ghost' : '', 8, dn ? '' : `style="fill:${NC[n]};stroke:none"`)}${T(x + 25, 284, 'mc' + (n + 1), dn ? 'dsb-b' : 'dsb-wb', 'middle')}${T(x + 25, 316, dn ? '✕' : caches[n].size, dn ? 'dsb-b dsb-bad' : 'dsb-wb', 'middle', 'style="font-size:15px"')}${T(x + 25, 338, dn ? 'down' : 'keys', dn ? 'dsb-s' : 'dsb-w', 'middle', 'style="font-size:10px"')}</g>`; });
            s += T(512, 378, 'click a server to kill / revive it', 'dsb-s', 'middle');
            if (G.msg) s += T(505, 402, G.msg, 'dsb-b', 'middle', 'style="font-size:13px"');
            api.svg(SVG(W, 430, s));
          };
          const lp = loop(api, dt => {
            acc += dt * 0.12; t += dt;
            while (acc >= 1) { acc--; const i = pick5(r()), o = owner(i); if (o < 0) { win.push(0); continue; } const hit = caches[o].has(i); win.push(hit ? 1 : 0); if (!hit) caches[o].add(i); }
            while (win.length > 120) win.shift();
            if (t > 100) { t = 0; hist.push(win.length ? win.reduce((a, b) => a + b, 0) / win.length : 1); if (hist.length > 120) hist.shift(); }
            draw(); if ((G.fr = (G.fr || 0) + 1) % 20 === 0) { G.stats = { hr: hist.length ? hist[hist.length - 1] : 1, sizes: caches.map(c => c.size) }; api.refresh(); }
          });
          const remapCount = f => { const before = KEYS5.map((_, i) => owner(i)); f(); toks = toks5(alive()); const after = KEYS5.map((_, i) => owner(i)); return before.filter((o, i) => o !== after[i]).length; };
          onClick(api, id => {
            const n = +id.slice(1);
            if (G.down.includes(n)) { const m = remapCount(() => G.down.splice(G.down.indexOf(n), 1)); caches[n].clear(); G.msg = `mc${n + 1} back (empty): ${m} of ${KEYS5.length} keys changed server`; }
            else { if (alive().length <= 1) return; const m = remapCount(() => G.down.push(n)); caches[n].clear(); G.msg = `mc${n + 1} died: ${m} of ${KEYS5.length} keys changed server (${Math.round(m / KEYS5.length * 100)}%)`; if (G.mode === 'mod') api.toast('hash % N: most keys moved, so the whole cache went <b>cold</b> at once'); }
            api.refresh();
          });
          bar(api, btn('ring', 'Consistent hashing', G.mode === 'ring') + btn('mod', 'hash % N', G.mode === 'mod') + btn('reset', 'Reset'), (b, el, o) => {
            if (b === 'ring' || b === 'mod') { const m = remapCount(() => { G.mode = b; }); G.msg = `switched mode: ${m} keys changed server`; setPri(o, '[data-b=ring],[data-b=mod]', x => x.dataset.b === b); }
            if (b === 'reset') { G.down = []; toks = toks5(alive()); caches.forEach(c => c.clear()); KEYS5.forEach((_, i) => caches[owner(i)].add(i)); G.msg = ''; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code(st.ring.mode === 'ring' ? 'Client-side routing (ketama-style)' : 'Naive modulo routing', st.ring.mode === 'ring' ? ['servers = ["mc1:11211", "mc2:11211", ...]', 'ring = build_ring(servers, points=160)', '', 'def server_for(key):', '    return ring.lookup(md5(key))', '', '# mc3 dies -> remove its points;', '# only mc3\'s keys go to new homes'] : ['servers = ["mc1:11211", "mc2:11211", ...]', '', 'def server_for(key):', '    return servers[hash(key) % len(servers)]', '', '# one server dies -> len changes ->', '# ~80% of keys now map elsewhere'], 'py', st.ring.mode === 'ring' ? [4] : [3]),
        panel: st => { const g = st.ring.stats || { hr: 1, sizes: [] }; return { title: (st.ring.mode === 'ring' ? 'Ring' : 'Modulo') + ' · ' + (5 - st.ring.down.length) + ' servers up', rows: [{ k: 'Hit ratio now', v: Math.round(g.hr * 100) + '%', hl: g.hr < 0.7 }].concat(g.sizes.map((c, i) => ({ k: 'mc' + (i + 1), v: st.ring.down.includes(i) ? 'down' : c + ' keys' }))), foot: 'Popular keys (Zipf-like traffic) refill first, so the hit ratio recovers quickly; the long tail takes longer.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Facebook memcache: leases', tag: 'Deep dive',
        body: `<p>In <b>"Scaling Memcache at Facebook"</b> (Nishtala et al., NSDI 2013), a miss returns a <b>lease</b>: a token for that key. A delete <b>voids</b> the token, so a slow reader's late <code>set</code> is <b>rejected</b>. The same race as before, now harmless.</p>
               <p>Toggle leases, replay the race, and slide the herd size.</p>`,
        note: ['Leases tame herds too', 'memcached hands out a lease for a key at most once every <b>10 seconds</b>; other missers are told to wait briefly and retry. The paper reports peak DB query rates dropping from <b>17K/s to 1.3K/s</b>.'],
        scene(api) {
          const st = api.st, S = st.lease;
          const evs = () => S.on ? [
            { a: 0, b: 1, t: 'GET k → miss + lease L7', lease: 'L7 (valid)' }, { a: 0, b: 2, t: 'SELECT k → v1' }, { a: 0, b: 0, t: 'slow… (GC pause)' },
            { a: 3, b: 2, t: 'UPDATE k = v2', db: 2 }, { a: 3, b: 1, t: 'DELETE k  (voids L7)', cache: null, lease: 'L7 (void)' },
            { a: 0, b: 1, t: 'SET k = v1 with L7 → REJECTED', cls: 'acc' }, { a: 0, b: 1, t: 'GET → miss + L8, loads v2 ✓', cls: 'acc', cache: 2, lease: 'L8 (used)' },
          ] : [
            { a: 0, b: 1, t: 'GET k → miss' }, { a: 0, b: 2, t: 'SELECT k → v1' }, { a: 0, b: 0, t: 'slow… (GC pause)' },
            { a: 3, b: 2, t: 'UPDATE k = v2', db: 2 }, { a: 3, b: 1, t: 'DELETE k', cache: null },
            { a: 0, b: 1, t: 'SET k = v1  (old value!)', cls: 'bad', cache: 1 }, { a: 0, b: 1, t: 'later GET k → v1 ✗', cls: 'bad' },
          ];
          seqScene(api, S, {
            lanes: () => ['Reader A', 'memcached', 'MySQL', 'Writer B'], events: evs, init: { cache: null, db: 1 },
            okMsg: () => 'lease rejected the stale set: cache and DB agree', badMsg: () => 'no leases: the stale value sticks',
            buttons: () => btn('on', S.on ? 'Leases: ON' : 'Leases: OFF', S.on) + sld('herd', 'herd', 1, 200, S.herd, 1, v => v),
            ctl: (b, el, o, reset) => { if (b === 'on') { S.on = !S.on; reset(); el.textContent = 'Leases: ' + (S.on ? 'ON' : 'OFF'); el.classList.toggle('pri', S.on); } if (b === 'herd') S.herd = +el.value; },
          });
        },
        code: st => code('Leases (inside memcached, sketch)', ['def get(key):', '    if key in store: return store[key]', '    if now() - last_lease[key] < 10:', '        return MISS_WAIT_AND_RETRY', '    last_lease[key] = now()', '    leases[key] = tok = new_token()', '    return MISS, tok', '', 'def delete(key):', '    store.pop(key)', '    leases.pop(key)        # voids the token', '', 'def set(key, val, tok):', '    if leases.get(key) != tok:', '        return REJECTED    # stale set', '    store[key] = val'], 'py', st.lease.i === 1 ? [5, 6] : st.lease.i === 5 ? [10] : st.lease.i === 6 && st.lease.on ? [13, 14] : []),
        panel: st => { const S = st.lease; return { title: 'Leases ' + (S.on ? 'ON' : 'OFF'), rows: [{ k: 'Cache', v: S.cache == null ? 'empty' : 'v' + S.cache }, { k: 'Database', v: 'v' + (S.db || 1) }, { k: 'Lease', v: S.lease || '–' }, { k: 'Stale?', v: S.stale ? 'YES' : 'no', hl: !!S.stale }, { k: S.herd + ' readers miss at once', sub: 'DB queries', v: S.on ? '1 (others wait ~ms, retry)' : S.herd, hl: !S.on && S.herd > 20 }], foot: 'A lease is a tiny version check inside the cache server, so it needs no extra round trips.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Facebook memcache: invalidation at scale', tag: 'Deep dive',
        body: `<p>Facebook runs many <b>frontend clusters</b> per region, each with its own memcached servers. Who deletes the stale copies in all of them? Not the web servers: a daemon called <b>mcsqueal</b> tails the MySQL <b>commit log</b> and sends deletes, <b>batched</b>, to every cluster through mcrouter.</p>
               <p>Write from a cluster, then read everywhere. Slow mcsqueal down to see the stale window.</p>`,
        note: ['Across regions', 'Writes go to the master region. A replica region marks a key with a <b>remote marker</b> before a write, so its own reads go to the master until replication catches up. Compare the consistency models in <a href="#/replication" style="color:var(--accent);font-weight:600">Replication</a>.'],
        scene(api) {
          const st = api.st, G = st.reg; const fly = Fly(); const tm = timers(api); let reads = [false, false, false];
          const cy = c => 70 + c * 125, WEB = c => [95, cy(c) + 25], MC = c => [235, cy(c) + 25], DB = [470, 130], SQ = [470, 330];
          const lg = s => { G.log.push(s); if (G.log.length > 3) G.log.shift(); };
          const draw = () => {
            let s = T(40, 28, 'one region (illustrative)', 'dsb-s');
            CL.forEach((n, c) => {
              const y = cy(c), v = G.mc[c], stale = v !== null && v < G.db;
              s += R(30, y - 18, 280, 100, 'alt', 12) + T(42, y - 2, 'frontend cluster ' + n, 'dsb-b');
              s += `<g data-id="w${c}">${R(WEB(c)[0] - 50, y + 8, 100, 44, 'ink', 8)}${T(WEB(c)[0], y + 28, 'web servers', 'dsb-wb', 'middle')}${T(WEB(c)[0], y + 44, 'click: write', 'dsb-w', 'middle', 'style="font-size:10px"')}</g>`;
              s += R(MC(c)[0] - 55, y + 8, 110, 44, v === null ? 'ghost' : stale ? 'badsoft' : 'acc', 8) + T(MC(c)[0], y + 26, 'memcached', 'dsb-s', 'middle') + T(MC(c)[0], y + 44, v === null ? '(deleted)' : 'k = v' + v + (stale ? ' STALE' : ''), 'dsb-m' + (stale ? ' dsb-bad' : ''), 'middle');
              if (reads[c]) s += T(MC(c)[0], y + 68, reads[c], 'dsb-s', 'middle');
            });
            s += R(DB[0] - 70, DB[1] - 40, 140, 80, 'ink', 10) + T(DB[0], DB[1] - 14, 'MySQL (storage)', 'dsb-wb', 'middle') + T(DB[0], DB[1] + 6, 'k = v' + G.db, 'dsb-w', 'middle');
            s += T(DB[0] + 90, 72, 'commit log', 'dsb-s');
            G.log.forEach((l, i) => s += R(DB[0] + 88, 80 + i * 26, 110, 22, 'alt', 4) + T(DB[0] + 94, 95 + i * 26, l, 'dsb-m', 'start', 'style="font-size:10px"'));
            s += R(SQ[0] - 70, SQ[1] - 28, 140, 56, G.slow ? 'on' : 'acc', 10) + T(SQ[0], SQ[1] - 4, 'mcsqueal', 'dsb-b', 'middle') + T(SQ[0], SQ[1] + 14, G.slow ? 'lagging 3 s' : 'tails the log', 'dsb-s', 'middle');
            s += L(DB[0], DB[1] + 40, SQ[0], SQ[1] - 28, 'dash', 1);
            s += T(SQ[0], 400, `deletes sent: ${G.sent} in ${G.packets} batch${G.packets === 1 ? '' : 'es'}`, 'dsb-s', 'middle');
            s += fly.draw(5);
            api.svg(SVG(W, 430, s));
          };
          const write = c => {
            const v = G.db + 1;
            fly.add([WEB(c)[0] + 50, WEB(c)[1]], [DB[0] - 70, DB[1]], 700, '', 'UPDATE v' + v, () => {
              G.db = v; lg('UPDATE k=v' + v); api.refresh();
              tm.after(G.slow ? 3000 : 350, () => { G.packets++; CL.forEach((_, d) => { fly.add([SQ[0] - 70, SQ[1]], [MC(d)[0] + 55, MC(d)[1]], 800, 'bad', d === 1 ? 'DELETE k' : '', () => { if (G.mc[d] !== null && G.mc[d] < G.db) { G.mc[d] = null; reads[d] = false; } G.sent++; api.refresh(); }, 20); }); });
            }, 30);
            fly.add([WEB(c)[0] + 50, WEB(c)[1] + 8], [MC(c)[0] - 55, MC(c)[1] + 8], 450, 'bad', '', () => { G.mc[c] = null; api.refresh(); }, -12);
            reads = [false, false, false];
          };
          const readAll = () => CL.forEach((_, c) => { if (G.mc[c] === null) { reads[c] = 'miss → refilled'; fly.add([DB[0] - 70, DB[1] + 10], [MC(c)[0] + 55, MC(c)[1]], 700, 'acc', '', () => { G.mc[c] = G.db; api.refresh(); }, -10); } else reads[c] = G.mc[c] < G.db ? 'hit, but STALE v' + G.mc[c] : 'hit v' + G.mc[c] + ' ✓'; });
          onClick(api, id => write(+id.slice(1)));
          bar(api, btn('w', '✏️ Write from cluster A', true) + btn('r', '📖 Read everywhere', true) + btn('slow', G.slow ? 'Slow mcsqueal: ON' : 'Slow mcsqueal: OFF', G.slow), (b, el) => {
            if (b === 'w') write(0);
            if (b === 'r') readAll();
            if (b === 'slow') { G.slow = !G.slow; el.textContent = 'Slow mcsqueal: ' + (G.slow ? 'ON' : 'OFF'); el.classList.toggle('pri', G.slow); }
            api.refresh();
          });
          loop(api, dt => { fly.step(dt); draw(); }).start();
        },
        code: () => code('mcsqueal (sketch)', ['# web server, on write:', 'db.execute("UPDATE ...")   # keys ride along', 'local_memcache.delete(key) # read-your-writes', '', '# mcsqueal, beside each MySQL server:', 'for txn in tail(commit_log):', '    batch.extend(keys_in(txn))', '    if batch.full() or timer():', '        # to every cluster, via mcrouter', '        mcrouter.broadcast_delete(batch)', '        batch.clear()'], 'py', [5, 9]),
        panel: st => { const G = st.reg, stale = G.mc.filter(v => v !== null && v < G.db).length; return { title: 'Region state', rows: [{ k: 'MySQL', v: 'v' + G.db }].concat(G.mc.map((v, c) => ({ k: 'Cluster ' + CL[c], v: v === null ? 'deleted' : 'v' + v, hl: v !== null && v < G.db }))).concat([{ k: 'Stale clusters', v: stale }, { k: 'Deletes / batches', v: G.sent + ' / ' + G.packets }]), foot: 'Deriving deletes from the commit log means they survive web-server crashes and can be replayed: the log from <a href="#/streams" style="color:var(--accent);font-weight:600">Logs, Queues &amp; Exactly-Once</a> again.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A cache trades <b>freshness</b> for <b>speed</b>. Hit ratio drives latency and DB load. Pick <b>cache-aside</b>, <b>write-through</b> or <b>write-back</b>; bound staleness with <b>TTLs</b>; stop <b>stampedes</b> with coalescing and jitter; spread servers with <b>consistent hashing</b>; and use <b>leases</b> against stale sets.</p>
               <p>Sandbox: the three patterns again. Next: <b>batch and stream processing</b>.</p>`,
        scene(api) { patScene(api, 'pat2'); },
        code: st => patCode(st.pat2),
        panel: patPanel('pat2'),
        quiz: [
          { q: 'Cache hit ratio rises from 90% to 99%. What happens to read traffic reaching the database?', o: ['It drops by about 9%', 'It drops about 10×', 'Nothing changes', 'It doubles'], a: 1, why: 'Misses fall from 10% to 1% of requests, so the DB sees a tenth of the reads.' },
          { q: 'With cache-aside and delete-on-write, how can the cache end up holding an old value?', o: ['The DB loses the write', 'A slow reader sets the value it read before the writer\'s delete', 'TTLs are too long', 'Consistent hashing moved the key'], a: 1, why: 'The reader read v1, the writer updated and deleted, then the reader\'s late set put v1 back. Leases or versioned sets prevent it.' },
          { q: 'A hot key expires and 2,000 requests query the DB in the same second. Which fix targets this directly?', o: ['Write-back caching', 'Request coalescing or leases, so one request refills the key', 'More virtual nodes', 'A longer database timeout'], a: 1, why: 'Only one caller should recompute the value while the others wait for it (plus jittered TTLs so keys do not expire together).' },
        ],
      },
    ],
  });
})();
