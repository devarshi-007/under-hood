// Lesson · Distributed Transactions: 2PC & Sagas
// ── shared Distributed-Systems kit (guarded: identical copy in each dist lesson, load order doesn't matter) ──
window.DSA = window.DSA || (() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .dsa-t{fill:var(--ink);font:600 12px var(--sans)} svg .dsa-b{fill:var(--ink);font:800 14px var(--sans)} svg .dsa-h{fill:var(--ink);font:800 17px var(--sans)}
    svg .dsa-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dsa-m{fill:var(--ink);font:700 12px var(--mono)} svg .dsa-w{fill:#fff;font:700 12px var(--mono)} svg .dsa-wb{fill:#fff;font:800 13px var(--sans)}
    svg .dsa-dk{fill:#2a1d00;font:700 12px var(--mono)} svg .dsa-bad{fill:var(--bad)} svg .dsa-acc{fill:var(--accent)} svg .dsa-onf{fill:#b87700}
    :root[data-theme=dark] svg .dsa-onf{fill:var(--on)}
    svg .dsa-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dsa-x.alt{fill:var(--panel2)} svg .dsa-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsa-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .dsa-x.hot{fill:var(--on);stroke:var(--on)} svg .dsa-x.bad{fill:var(--bad);stroke:var(--bad)}
    svg .dsa-x.badsoft{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad)}
    svg .dsa-x.ink{fill:#2a2c33;stroke:#2a2c33} :root[data-theme=dark] svg .dsa-x.ink{fill:#3b3f4b;stroke:#4a4f5c} svg .dsa-x.teal{fill:var(--accent);stroke:var(--accent)} svg .dsa-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
    svg .dsa-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3} svg .dsa-x.none{fill:transparent;stroke:none}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .dsa-x,svg [data-id]:hover .dsa-n{stroke:var(--accent);stroke-width:3}
    svg .dsa-n{fill:var(--panel);stroke:var(--ink);stroke-width:2.2} svg .dsa-n.lead{fill:var(--accent);stroke:var(--accent-ink)} svg .dsa-n.cand{fill:var(--on);stroke:#9a6200}
    svg .dsa-n.down{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:5 4} svg .dsa-n.bad{fill:var(--bad);stroke:var(--bad)} svg .dsa-n.soft{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsa-n.warm{fill:var(--on-soft);stroke:var(--on)}
    svg .dsa-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dsa-l.acc{stroke:var(--accent)} svg .dsa-l.on{stroke:var(--on);stroke-width:3} svg .dsa-l.bad{stroke:var(--bad);stroke-width:2.5}
    svg .dsa-l.dash{stroke-dasharray:6 5} svg .dsa-l.thin{stroke-width:1;stroke:var(--line)} svg .dsa-l.ink{stroke:var(--ink)} svg .dsa-l.fat{stroke-width:7;stroke-linecap:round}
    svg .dsa-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
    svg .dsa-l.cut{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:3 6}
    svg .dsa-hit{stroke:transparent;stroke-width:16;fill:none;cursor:pointer} svg [data-id]:hover .dsa-l{stroke:var(--accent)}
    svg .dsa-msg{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .dsa-msg.acc{fill:var(--accent)} svg .dsa-msg.bad{fill:var(--bad)} svg .dsa-msg.ink{fill:var(--ink);stroke:var(--panel)}
    svg .dsa-msg.soft{fill:var(--panel);stroke:var(--ink)} svg .dsa-msg.blue{fill:#4f6fd8} svg .dsa-msg.pink{fill:#c43d70}
    svg .dsa-blink{animation:blink 1.1s infinite} svg .dsa-pop{animation:dsapop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
    @keyframes dsapop{from{transform:scale(.4);opacity:0}}
    svg .dsa-ar{fill:var(--ink3)} svg .dsa-arA{fill:var(--accent)} svg .dsa-arO{fill:var(--on)} svg .dsa-arB{fill:var(--bad)} svg .dsa-arK{fill:var(--ink)}
    .dsa-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .dsa-sl input{width:110px} .dsa-sl.sm{padding:6px 9px;gap:5px} .dsa-sl.sm input{width:58px} .dsa-sl.sm b{min-width:18px} .dsa-sl b{min-width:34px;text-align:right}
    .dsa-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;pointer-events:none} .dsa-row>*{pointer-events:auto}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('dsa-a', 'dsa-ar')}${mk('dsa-aA', 'dsa-arA')}${mk('dsa-aO', 'dsa-arO')}${mk('dsa-aB', 'dsa-arB')}${mk('dsa-aK', 'dsa-arK')}</defs>${s}</svg>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="dsa-x ${cls}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, cls = 'dsa-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="dsa-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#dsa-a${ar === 1 ? '' : ar})"` : ''}/>`;
  const C = (x, y, r, cls = 'dsa-n', ex = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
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
    if (o._dsaC) { o.removeEventListener('click', o._dsaC); o.removeEventListener('input', o._dsaI); }   // re-used overlay: drop old handlers
    o._dsaC = e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); };
    o._dsaI = e => { const s = e.target.closest('[data-s]'); if (s) { const lb = s.parentElement.querySelector('b'); fn(s.dataset.s, s, o); if (lb && s._fmt) lb.innerHTML = s._fmt(+s.value); } };
    o.addEventListener('click', o._dsaC); o.addEventListener('input', o._dsaI);
    o.querySelectorAll('[data-s]').forEach(s => { const f = FMT[s.dataset.s]; if (f) s._fmt = f; });
    return o;
  };
  const FMT = {};
  const btn = (id, label, pri, cls = '') => `<button class="sbtn ${pri ? 'pri' : ''} ${cls}" data-b="${id}">${label}</button>`;
  const sld = (id, label, min, max, val, step = 1, fmt = v => v, cls = '') => { FMT[id] = fmt; return `<label class="dsa-sl ${cls}">${label} <input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b>${fmt(+val)}</b></label>`; };
  const row = h => `<div class="dsa-row">${h}</div>`;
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
          if (m.dead) return `<g opacity="${Math.max(0, 1 - (this.t - m.deadAt) / 260)}"><circle class="dsa-msg bad" cx="${x}" cy="${y}" r="${r + 1}"/><text class="dsa-w" x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:10px">✕</text></g>`;
          return `<circle class="dsa-msg ${cls(m)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
        }).join('');
      },
    };
  }
  const ring = (n, cx, cy, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + i * 2 * Math.PI / n), cy + r * Math.sin(a0 + i * 2 * Math.PI / n)]);
  // 32-bit hash (FNV-1a + murmur3 finaliser) for sharding demos
  const hash32 = s => { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // UTF-8 bytes, hex, and a real SHA-256 (FIPS 180-4), synchronous so mining loops can run in small batches
  const utf8 = s => new TextEncoder().encode(String(s));
  const hex = (b, sep = '') => Array.from(b, x => x.toString(16).padStart(2, '0')).join(sep);
  const SHAK = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  function sha256(str) {
    const m = utf8(str), l = m.length, n = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(n); b.set(m); b[l] = 0x80;
    const dv = new DataView(b.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64);
    const r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) { const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + SHAK[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0; h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  return { utf8, hex, sha256, esc, SVG, R, T, L, C, hl, code, PAL, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring, hash32, rng };
})();
(() => {
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, Net } = window.DSA;
  const W = 680;

  // ═════════ a real two-phase commit (coordinator 0, participants 1..3) ═════════
  const PN = ['accounts-A', 'accounts-B', 'audit-log'];
  const PP = [[340, 70], [120, 265], [340, 265], [560, 265]];
  function new2pc() {
    return { net: Net(), t: 0, c: { phase: 'idle', votes: {}, log: [], down: false }, p: [1, 2, 3].map(i => ({ i, st: 'idle', vote: true, locks: false, wal: [], doubt: 0, lockT: 0 })), last: 'Press Start: move $100 from A to B, with an audit record.', lastKind: '', txn: 0 };
  }
  const D = () => 1000 + Math.random() * 400;
  function tpcSay(X, k, s) { X.lastKind = k; X.last = s; }
  function tpcStart(X) {
    if (X.c.down || (X.c.phase !== 'idle' && X.c.phase !== 'done')) return;
    X.txn++; X.net.clear(); X.c.phase = 'preparing'; X.c.votes = {}; X.c.log.push(`BEGIN xfer-${X.txn}`);
    X.p.forEach(p => { p.st = 'idle'; p.locks = false; p.doubt = 0; p.lockT = 0; });
    tpcSay(X, 'prep', 'Phase 1: coordinator asks everyone to PREPARE');
    X.p.forEach(p => X.net.send(0, p.i, 'PREPARE', {}, D()));
  }
  function tpcDecide(X, commit) {
    X.c.phase = commit ? 'committing' : 'aborting'; X.c.log.push(commit ? `COMMIT xfer-${X.txn}  ← decision durable` : `ABORT xfer-${X.txn}`);
    tpcSay(X, commit ? 'commit' : 'abort', commit ? 'All voted YES → decision COMMIT written to the coordinator\'s log, then sent' : 'Someone voted NO → ABORT');
    const to = X.p.filter(p => p.st !== 'aborted' || commit); X.c.need = to.length; X.c.acks = 0; to.forEach(p => X.net.send(0, p.i, commit ? 'COMMIT' : 'ABORT', {}, D()));
  }
  function tpcDeliver(X, m) {
    if (m.b === 0) {
      if (X.c.down) return;
      if (m.kind === 'YES' || m.kind === 'NO') {
        if (X.c.phase !== 'preparing') return;
        X.c.votes[m.a] = m.kind === 'YES';
        if (m.kind === 'NO') return tpcDecide(X, false);
        if (Object.keys(X.c.votes).length === 3) tpcDecide(X, true);
      } else if (m.kind === 'ACK') { X.c.acks = (X.c.acks || 0) + 1; if (X.c.acks >= (X.c.need || 3)) { X.c.phase = 'done'; X.c.log.push('END'); X.c.acks = 0; tpcSay(X, 'done', X.c.log.some(l => l.startsWith('COMMIT xfer-' + X.txn)) ? '✓ Committed everywhere, locks released' : '✓ Aborted everywhere, nothing changed'); } }
      return;
    }
    const p = X.p[m.b - 1];
    if (m.kind === 'PREPARE') {
      if (p.st !== 'idle') return;
      if (p.vote) { p.st = 'prepared'; p.locks = true; p.wal.push(`PREPARE xfer-${X.txn}`); X.net.send(p.i, 0, 'YES', {}, D()); }
      else { p.st = 'aborted'; p.wal.push(`ABORT xfer-${X.txn}`); X.net.send(p.i, 0, 'NO', {}, D()); }
    } else if (m.kind === 'COMMIT') { p.st = 'committed'; p.locks = false; p.wal.push(`COMMIT xfer-${X.txn}`); X.net.send(p.i, 0, 'ACK', {}, D()); }
    else if (m.kind === 'ABORT') { if (p.st !== 'aborted') p.wal.push(`ABORT xfer-${X.txn}`); p.st = 'aborted'; p.locks = false; X.net.send(p.i, 0, 'ACK', {}, D()); }
  }
  function tpcTick(X, dt) {
    X.t += dt; X.net.step(dt, m => tpcDeliver(X, m));
    X.p.forEach(p => { if (p.locks) p.lockT += dt; if (p.st === 'prepared' && X.c.down) p.doubt += dt; });
  }
  function tpcCrash(X) {
    const c = X.c;
    if (!c.down) { c.down = true; X.net.down.add(0); tpcSay(X, 'crash', '💀 Coordinator crashed. Prepared participants must WAIT: they promised to obey its decision'); return; }
    c.down = false; X.net.down.delete(0);
    const decided = c.log.find(l => l.startsWith('COMMIT xfer-' + X.txn) || l.startsWith('ABORT xfer-' + X.txn));
    if (c.phase === 'idle' || c.phase === 'done') { tpcSay(X, 'recover', 'Coordinator back. Nothing in flight.'); return; }
    if (decided && decided.startsWith('COMMIT')) { c.phase = 'committing'; tpcSay(X, 'recover', 'Recovered: log says COMMIT → re-send COMMIT to everyone'); X.p.forEach(p => X.net.send(0, p.i, 'COMMIT', {}, D())); }
    else { c.log.push(`ABORT xfer-${X.txn}  (no decision found: presumed abort)`); c.phase = 'aborting'; tpcSay(X, 'recover', 'Recovered: no COMMIT in its log → presumed ABORT, tell everyone'); X.p.forEach(p => X.net.send(0, p.i, 'ABORT', {}, D())); }
    c.acks = 0; c.need = 3;
  }
  function tpcScene(api, key, opt) {
    const st = api.st; if (!st[key]) st[key] = new2pc(); const X = st[key];
    const draw = () => {
      let s = '';
      X.p.forEach(p => s += L(...PP[0], ...PP[p.i], 'thin'));
      s += X.net.draw(PP, m => ({ PREPARE: '', YES: 'acc', NO: 'bad', COMMIT: 'blue', ABORT: 'pink', ACK: 'soft' }[m.kind]), 7);
      X.net.msgs.forEach(m => { if (m.dead) return; const f = Math.min(1, Math.max(0, (X.net.t - m.t0) / (m.t1 - m.t0))); const x = PP[m.a][0] + (PP[m.b][0] - PP[m.a][0]) * f, y = PP[m.a][1] + (PP[m.b][1] - PP[m.a][1]) * f; s += T(x + 10, y + 4, m.kind, 'dsa-m', 'start', 'style="font-size:10.5px"'); });
      // coordinator
      const c = X.c;
      s += R(PP[0][0] - 80, PP[0][1] - 32, 160, 64, c.down ? 'ghost' : 'ink', 12) + T(PP[0][0], PP[0][1] - 8, 'Coordinator', c.down ? 'dsa-b' : 'dsa-wb', 'middle') + T(PP[0][0], PP[0][1] + 12, c.down ? '💀 crashed' : c.phase, c.down ? 'dsa-s dsa-bad' : 'dsa-w', 'middle', 'style="font-size:11px"');
      s += T(440, 30, 'coordinator log', 'dsa-s') + c.log.slice(-4).map((l, i) => T(440, 48 + i * 15, l, 'dsa-m', 'start', 'style="font-size:10px"')).join('');
      // participants
      X.p.forEach(p => {
        const [x, y] = PP[p.i], cls = p.st === 'prepared' ? (c.down ? 'badsoft' : 'on') : p.st === 'committed' ? 'teal' : p.st === 'aborted' ? 'alt' : '';
        s += `<g data-id="p${p.i}">${R(x - 82, y - 36, 164, 72, cls, 12)}${T(x, y - 14, PN[p.i - 1], p.st === 'committed' ? 'dsa-wb' : 'dsa-b', 'middle', 'style="font-size:12.5px"')}${T(x, y + 4, p.st === 'prepared' && c.down ? 'IN DOUBT, blocked' : p.st, p.st === 'committed' ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:11px"')}${T(x, y + 22, 'will vote ' + (p.vote ? 'YES' : 'NO') + ' (click)', p.st === 'committed' ? 'dsa-w' : p.vote ? 'dsa-s' : 'dsa-s dsa-bad', 'middle', 'style="font-size:10px"')}</g>`;
        if (p.locks) s += `<text x="${x + 70}" y="${y - 22}" style="font-size:18px">🔒</text>` + T(x, y + 54, `row locks held ${(p.lockT / 1000).toFixed(1)} s`, p.lockT > 6000 ? 'dsa-m dsa-bad' : 'dsa-m', 'middle', 'style="font-size:10.5px"');
        s += p.wal.slice(-2).map((l, i) => T(x - 78, y + 72 + i * 14, l, 'dsa-s', 'start', 'style="font-size:9.5px"')).join('');
      });
      const blocked = X.p.filter(p => p.st === 'prepared' && c.down).length;
      if (blocked && opt.queue) s += R(150, 370, 380, 24, 'badsoft', 6) + T(340, 386, `${blocked} participant(s) blocked · other transactions queue behind their locks`, 'dsa-m dsa-bad', 'middle', 'style="font-size:11px"');
      s += T(340, 160, X.last, X.last[0] === '✓' ? 'dsa-b dsa-acc' : X.lastKind === 'crash' ? 'dsa-b dsa-bad' : 'dsa-t', 'middle', 'style="font-size:12px"');
      api.svg(SVG(W, 405, s));
    };
    let fr = 0;
    const lp = loop(api, dt => { tpcTick(X, dt); if (++fr % 15 === 0) api.refresh(); draw(); });
    onClick(api, id => { const p = X.p[+id.slice(1) - 1]; p.vote = !p.vote; api.refresh(); });
    bar(api, btn('go', '▶ Start transfer', true) + (opt.crash ? btn('crash', X.c.down ? '♻ Recover coordinator' : '💀 Crash coordinator', X.c.down) : '') + btn('reset', 'Reset'), (b, el) => {
      if (b === 'go') tpcStart(X);
      if (b === 'crash') { tpcCrash(X); el.textContent = X.c.down ? '♻ Recover coordinator' : '💀 Crash coordinator'; el.classList.toggle('pri', X.c.down); if (X.c.down && X.p.some(p => p.st === 'prepared')) api.toast('Prepared participants are now <b>stuck</b> holding locks'); }
      if (b === 'reset') { Object.assign(X, new2pc()); const c = document.querySelector('#overlay [data-b=crash]'); if (c) { c.textContent = '💀 Crash coordinator'; c.classList.remove('pri'); } }
      api.refresh();
    });
    lp.start();
  }
  const tpcCode = key => st => { const X = st[key], k = X ? X.lastKind : ''; return code('Real 2PC in PostgreSQL', ['-- on each participant database:', 'BEGIN;', "UPDATE accounts SET bal = bal - 100 WHERE id = 'alice';", "PREPARE TRANSACTION 'xfer-42';   -- needs max_prepared_transactions > 0  -- vote YES: durable, locks kept", '', '-- coordinator, once ALL prepared:', "COMMIT PREPARED 'xfer-42';      -- on every participant", "-- or: ROLLBACK PREPARED 'xfer-42';", '', '-- after a coordinator crash, in-doubt txns sit here:', 'SELECT gid, prepared, database FROM pg_prepared_xacts;', "--   xfer-42 | 2026-12-05 21:40:03 | accounts_a"], 'sql', { prep: [1, 2, 3], commit: [5, 6], abort: [7], crash: [9, 10, 11], recover: [6, 7], done: [6] }[k] || []); };
  const tpcPanel = key => st => { const X = st[key]; if (!X) return { title: '', rows: [] }; return { title: '2PC state', rows: [{ k: 'Coordinator', v: X.c.down ? 'CRASHED' : X.c.phase, hl: X.c.down }].concat(X.p.map(p => ({ k: PN[p.i - 1], sub: p.locks ? 'holding locks' : '', v: p.st === 'prepared' && X.c.down ? 'in doubt' : p.st }))), foot: 'Once a participant votes YES it gives up the right to decide alone. Only the coordinator\'s log knows the answer.' }; };

  // ═════════ three-phase commit scenarios (lane timeline) ═════════
  function scen3(proto, sc) {
    // returns lanes: for C and P1..P3, list of [t0, t1, state]; plus marks
    const L = { C: [], P: [[], [], []] }, mk = [];
    const seg = (arr, a, b, s) => arr.push([a, b, s]);
    const P = (i, a, b, s) => seg(L.P[i], a, b, s);
    seg(L.C, 0, 1, 'prepare'); [0, 1, 2].forEach(i => P(i, 0, 1, 'working'));
    [0, 1, 2].forEach(i => P(i, 1, 2, 'voted YES'));
    if (proto === '2pc') {
      if (sc === 'ok') { seg(L.C, 1, 2, 'collect'); seg(L.C, 2, 3, 'COMMIT'); [0, 1, 2].forEach(i => { P(i, 2, 3, 'prepared'); P(i, 3, 6, 'committed'); }); }
      else if (sc === 'crash1') { seg(L.C, 1, 2.5, 'collect'); mk.push([2.5, 'C', '💀']); [0, 1, 2].forEach(i => P(i, 2, 6, 'BLOCKED')); }
      else { seg(L.C, 1, 2, 'collect'); seg(L.C, 2, 2.6, 'COMMIT→P1'); mk.push([2.6, 'C', '💀']); P(0, 2, 3, 'prepared'); P(0, 3, 6, 'committed'); [1, 2].forEach(i => P(i, 2, 6, 'BLOCKED')); if (sc === 'part') mk.push([3.2, 'X', 'partition: P1 | P2 P3']); }
    } else {
      if (sc === 'ok') { seg(L.C, 1, 2, 'collect'); seg(L.C, 2, 3, 'PRE-COMMIT'); seg(L.C, 3, 4, 'DO-COMMIT'); [0, 1, 2].forEach(i => { P(i, 2, 3, 'wait'); P(i, 3, 4, 'pre-commit'); P(i, 4, 6, 'committed'); }); }
      else if (sc === 'crash1') { seg(L.C, 1, 2.5, 'collect'); mk.push([2.5, 'C', '💀']); [0, 1, 2].forEach(i => { P(i, 2, 4, 'wait'); P(i, 4, 6, 'aborted'); }); mk.push([4, 'T', 'timeout: nobody pre-committed → abort']); }
      else if (sc === 'crash2') { seg(L.C, 1, 2, 'collect'); seg(L.C, 2, 2.6, 'PRE→P1'); mk.push([2.6, 'C', '💀']); P(0, 2, 3, 'wait'); P(0, 3, 4, 'pre-commit'); P(0, 4, 6, 'committed'); [1, 2].forEach(i => { P(i, 2, 4, 'wait'); P(i, 4, 6, 'committed'); }); mk.push([4, 'T', 'timeout: P1 pre-committed → all commit']); }
      else { seg(L.C, 1, 2, 'collect'); seg(L.C, 2, 2.6, 'PRE→P1'); mk.push([2.6, 'C', '💀']); mk.push([3.2, 'X', 'partition: P1 | P2 P3']); P(0, 2, 3, 'wait'); P(0, 3, 4, 'pre-commit'); P(0, 4, 6, 'committed'); [1, 2].forEach(i => { P(i, 2, 4, 'wait'); P(i, 4, 6, 'aborted'); }); mk.push([4, 'T', 'each side times out and decides alone']); }
    }
    const fin = L.P.map(a => a[a.length - 1][2]);
    const verdict = fin.includes('BLOCKED') ? 'blocked' : new Set(fin).size > 1 ? 'split' : fin[0];
    return { L, mk, verdict };
  }
  const SCOL = { working: 'var(--panel2)', 'voted YES': 'var(--accent-soft)', prepared: 'var(--on-soft)', wait: 'var(--on-soft)', 'pre-commit': '#4f6fd8', committed: 'var(--accent)', aborted: '#8a8f99', BLOCKED: 'var(--bad)', prepare: 'var(--panel2)', collect: 'var(--panel2)', COMMIT: 'var(--accent)', 'PRE-COMMIT': '#4f6fd8', 'DO-COMMIT': 'var(--accent)', 'COMMIT→P1': 'var(--accent)', 'PRE→P1': '#4f6fd8' };
  const DARKTXT = ['pre-commit', 'committed', 'aborted', 'BLOCKED', 'COMMIT', 'PRE-COMMIT', 'DO-COMMIT', 'COMMIT→P1', 'PRE→P1'];

  // ═════════ sagas ═════════
  const SV = [['✈️', 'Flight', 'seat 14C'], ['🏨', 'Hotel', 'room 312'], ['🚗', 'Car', 'car #88']];
  const SXY = [[130, 300], [340, 300], [550, 300]];
  function sagaPlan(mode, fail) {
    const M = [], nm = SV.map(v => v[1]);
    if (mode !== 'chor') {
      for (let i = 0; i < 3; i++) {
        M.push({ a: 'O', b: i, lab: 'Book' + nm[i] });
        if (i === fail) { M.push({ a: i, b: 'O', lab: nm[i] + 'Failed', fx: [i, 'failed'] }); for (let j = i - 1; j >= 0; j--) { M.push({ a: 'O', b: j, lab: 'Cancel' + nm[j], comp: 1 }); M.push({ a: j, b: 'O', lab: nm[j] + 'Cancelled', fx: [j, 'cancelled'], comp: 1 }); } M.push({ end: 'cancelled' }); return M; }
        M.push({ a: i, b: 'O', lab: nm[i] + 'Booked', fx: [i, 'booked'] });
      }
      M.push({ end: 'confirmed' }); return M;
    }
    M.push({ a: 'U', b: 'B', lab: 'TripRequested' });
    let ev = 'TripRequested';
    for (let i = 0; i < 3; i++) {
      M.push({ a: 'B', b: i, lab: ev });
      if (i === fail) {
        M.push({ a: i, b: 'B', lab: nm[i] + 'Failed', fx: [i, 'failed'] }); let e2 = nm[i] + 'Failed';
        for (let j = i - 1; j >= 0; j--) { M.push({ a: 'B', b: j, lab: e2, comp: 1 }); M.push({ a: j, b: 'B', lab: nm[j] + 'Cancelled', fx: [j, 'cancelled'], comp: 1 }); e2 = nm[j] + 'Cancelled'; }
        M.push({ end: 'cancelled' }); return M;
      }
      ev = nm[i] + 'Booked'; M.push({ a: i, b: 'B', lab: ev, fx: [i, 'booked'] });
    }
    M.push({ end: 'confirmed' }); return M;
  }
  function newSaga(mode) { return { mode, fail: 1, plan: [], k: -1, f: 0, svc: ['–', '–', '–'], end: null, log: [], n: 0 }; }
  function sagaScene(api, key, opt) {
    const st = api.st; if (!st[key]) st[key] = newSaga(opt.mode); const S = st[key];
    const pos = id => id === 'O' ? [340, 100] : id === 'B' ? [340, 165] : id === 'U' ? [80, 70] : [SXY[id][0], SXY[id][1] - 44];
    const draw = () => {
      let s = '';
      const chor = S.mode === 'chor';
      if (chor) { s += R(60, 145, 560, 40, 'alt', 10) + T(340, 170, 'event bus (e.g. Kafka topic)', 'dsa-s', 'middle') + T(80, 50, '🧑 user', 'dsa-b', 'middle'); SXY.forEach(([x, y]) => s += L(x, y - 42, x, 186, 'thin')); }
      else { s += R(240, 70, 200, 60, 'ink', 12) + T(340, 96, opt.mode === 'plain' ? 'Saga (trip booking)' : 'Orchestrator', 'dsa-wb', 'middle') + T(340, 115, S.end ? 'trip ' + S.end : S.k >= 0 ? 'running step ' + (S.n) : 'idle', 'dsa-w', 'middle', 'style="font-size:11px"'); SXY.forEach(([x, y]) => s += L(340, 130, x, y - 42, 'thin')); }
      SV.forEach(([ic, nm, res], i) => {
        const [x, y] = SXY[i], v = S.svc[i], f = S.fail === i;
        const cls = v === 'booked' ? 'teal' : v === 'failed' ? 'bad' : v === 'cancelled' ? 'alt' : '';
        s += `<g data-id="s${i}">${R(x - 90, y - 42, 180, 84, cls, 12)}${T(x, y - 18, ic + ' ' + nm + ' service', v === 'booked' || v === 'failed' ? 'dsa-wb' : 'dsa-b', 'middle', 'style="font-size:12.5px"')}${T(x, y + 2, res + ': ' + (v === '–' ? 'free' : v === 'booked' ? 'BOOKED' : v === 'failed' ? 'none left' : 'released'), v === 'booked' || v === 'failed' ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:11px"')}${T(x, y + 24, f ? '⚠ will fail (click)' : 'will succeed (click)', v === 'booked' || v === 'failed' ? 'dsa-w' : f ? 'dsa-s dsa-bad' : 'dsa-s', 'middle', 'style="font-size:10px"')}</g>`;
      });
      if (S.k >= 0 && S.k < S.plan.length && !S.plan[S.k].end) {
        const m = S.plan[S.k], [x1, y1] = pos(m.a), [x2, y2] = pos(m.b), f = Math.min(1, S.f);
        const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
        s += C(x, y, 8, 'dsa-msg ' + (m.comp ? 'pink' : /Failed/.test(m.lab) ? 'bad' : /Booked/.test(m.lab) ? 'acc' : ''));
        s += R(x + 12, y - 30, m.lab.length * 7.2 + 12, 20, m.comp ? 'badsoft' : 'alt', 5) + T(x + 18, y - 16, m.lab, 'dsa-m', 'start', 'style="font-size:11px"');
      }
      s += T(30, 375, 'saga log: ' + (S.log.slice(-5).join(' → ') || '–'), 'dsa-s', 'start', 'style="font-size:10.5px"');
      if (S.end) s += T(340, 400, S.end === 'confirmed' ? '✓ trip confirmed: all three local transactions committed' : '↩ trip cancelled: compensations undid the earlier steps', S.end === 'confirmed' ? 'dsa-b dsa-acc' : 'dsa-b dsa-onf', 'middle');
      api.svg(SVG(W, 415, s));
    };
    const lp = loop(api, dt => {
      if (S.k >= 0 && S.k < S.plan.length) {
        const m = S.plan[S.k];
        if (m.end) { S.end = m.end; S.k = S.plan.length; api.refresh(); if (m.end === 'cancelled') api.toast('Compensations ran <b>in reverse order</b>'); }
        else { S.f += dt / 750; if (S.f >= 1) { if (m.fx) { S.svc[m.fx[0]] = m.fx[1]; S.log.push(m.lab); } S.k++; S.f = 0; S.n = Math.min(3, S.svc.filter(v => v !== '–').length + 1); api.refresh(); } }
      }
      draw();
    });
    onClick(api, id => { const i = +id.slice(1); S.fail = S.fail === i ? 3 : i; api.refresh(); });
    const modeB = opt.toggle ? btn('orch', 'Orchestration', S.mode === 'orch') + btn('chor', 'Choreography', S.mode === 'chor') : '';
    bar(api, btn('go', '▶ Book trip', true) + modeB + btn('none', 'Nothing fails'), (b, el, o) => {
      if (b === 'go') { S.plan = sagaPlan(S.mode, S.fail); S.k = 0; S.f = 0; S.svc = ['–', '–', '–']; S.end = null; S.log = []; S.n = 1; }
      if (b === 'orch' || b === 'chor') { S.mode = b; S.k = -1; S.svc = ['–', '–', '–']; S.end = null; S.log = []; setPri(o, '[data-b=orch],[data-b=chor]', x => x.dataset.b === b); }
      if (b === 'none') S.fail = 3;
      api.refresh();
    });
    lp.start();
  }

  // ═════════ Spanner-style: 2PC over Paxos groups ═════════
  const GP = [[340, 95], [150, 290], [530, 290]], GN = ['coordinator group', 'participant: users', 'participant: orders'];
  function newSp() {
    return { g: [0, 1, 2].map(i => ({ i, alive: [true, true, true], leader: 0, elect: 0, log: [] })), q: [], k: -1, f: 0, wait: '', done: false, ts: 0 };
  }
  const spPlan = () => [
    { g: [0], msg: [0, 1], lab: 'PREPARE' }, { g: [1], paxos: 1, lab: 'log PREPARE (Paxos)' }, { g: [1], msg: [1, 0], lab: 'YES' },
    { g: [0], msg: [0, 2], lab: 'PREPARE' }, { g: [2], paxos: 2, lab: 'log PREPARE (Paxos)' }, { g: [2], msg: [2, 0], lab: 'YES' },
    { g: [0], paxos: 0, lab: 'log COMMIT ts (Paxos)' }, { g: [0], wait: 1, lab: 'commit wait (TrueTime ε)' },
    { g: [0], msg: [0, 1], lab: 'COMMIT' }, { g: [0], msg: [0, 2], lab: 'COMMIT' }, { g: [1], paxos: 1, lab: 'apply (Paxos)' }, { g: [2], paxos: 2, lab: 'apply (Paxos)' },
  ];
  const healthy = G => G.alive.filter(Boolean).length >= 2 && G.alive[G.leader];
  const rp = (g, k) => { const [cx, cy] = GP[g]; return [cx + [-52, 0, 52][k], cy + [16, -6, 16][k]]; };

  Course.register({
    id: 'txns',
    state: () => ({ xf: { a: 500, b: 200, crash: true, ph: 0, f: 0 }, tA: null, tB: null, tC: null, p3: { proto: '2pc', sc: 'crash1', t: 0 }, sg: null, sg2: null, sp: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One transfer, two databases', tag: 'Concept',
        body: `<p>Inside one database, a <b>transaction</b> is all-or-nothing (atomic). But Alice's account is in database A and Bob's is in database B. Debit A, then credit B: two separate transactions. A crash in between and <b>$100 vanishes</b>.</p>
               <p>Transfer with and without a crash. Watch the total.</p>`,
        note: ['Atomic commit', 'The problem: get several independent nodes to <b>all commit or all abort</b>. It looks like consensus, but stricter: here <b>every</b> participant must agree, and any one can veto.'],
        scene(api) {
          const st = api.st, X = st.xf;
          const draw = () => {
            let s = '';
            [[140, 'Database A', 'alice', X.a], [540, 'Database B', 'bob', X.b]].forEach(([x, n, who, v], i) => {
              s += R(x - 95, 100, 190, 150, 'acc', 14) + T(x, 126, '🗄️ ' + n, 'dsa-b', 'middle') + T(x, 170, who, 'dsa-s', 'middle') + T(x, 205, '$' + v, 'dsa-h', 'middle', 'style="font-size:28px"');
              if ((i === 0 && X.ph === 1) || (i === 1 && X.ph === 3)) s += T(x, 236, i ? 'credit +100 ✓' : 'debit −100 ✓', 'dsa-m dsa-acc', 'middle');
            });
            if (X.ph === 2) { const x = 235 + X.f * 210; s += `<text x="${x}" y="186" text-anchor="middle" style="font-size:30px">💵</text>`; }
            if (X.ph === 9) s += `<text x="340" y="190" text-anchor="middle" style="font-size:40px">💥</text>` + T(340, 222, 'app server crashed', 'dsa-m dsa-bad', 'middle');
            s += L(235, 175, 445, 175, 'dash');
            const tot = X.a + X.b;
            s += R(220, 290, 240, 54, tot === 700 ? 'alt' : 'badsoft', 12) + T(340, 312, 'total money', 'dsa-s', 'middle') + T(340, 334, '$' + tot + (tot === 700 ? '  ✓' : '  ✗ $' + (700 - tot) + ' vanished'), tot === 700 ? 'dsa-b' : 'dsa-b dsa-bad', 'middle');
            api.svg(SVG(W, 370, s));
          };
          const lp = loop(api, dt => {
            if (X.ph === 1) { X.f += dt / 600; if (X.f >= 1) { X.f = 0; X.ph = X.crash ? 9 : 2; if (X.crash) { api.toast('Debited A, never credited B'); } api.refresh(); } }
            else if (X.ph === 2) { X.f += dt / 900; if (X.f >= 1) { X.f = 0; X.ph = 3; X.b += 100; api.refresh(); } }
            draw();
          });
          bar(api, btn('go', '▶ Transfer $100', true) + btn('crash', X.crash ? '💥 Crash in between: ON' : 'Crash in between: OFF', X.crash) + btn('reset', 'Reset balances'), (b, el) => {
            if (b === 'go' && (X.ph === 0 || X.ph === 3 || X.ph === 9)) { X.a -= 100; X.ph = 1; X.f = 0; }
            if (b === 'crash') { X.crash = !X.crash; el.textContent = X.crash ? '💥 Crash in between: ON' : 'Crash in between: OFF'; el.classList.toggle('pri', X.crash); }
            if (b === 'reset') { X.a = 500; X.b = 200; X.ph = 0; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Two local transactions (broken)', ['def transfer(amount):', '    with db_a.transaction():', '        db_a.execute("UPDATE acct SET bal = bal - %s WHERE id = %s", (amount, "alice"))', '    # 💥 crash here = money gone', '    with db_b.transaction():', '        db_b.execute("UPDATE acct SET bal = bal + %s WHERE id = %s", (amount, "bob"))'], 'py', st.xf.ph === 9 ? [3] : st.xf.ph === 1 ? [1, 2] : st.xf.ph >= 2 ? [4, 5] : []),
        panel: st => ({ title: 'Invariant', rows: [{ k: 'Alice (DB A)', v: '$' + st.xf.a }, { k: 'Bob (DB B)', v: '$' + st.xf.b }, { k: 'Total', sub: 'should always be $700', v: '$' + (st.xf.a + st.xf.b), hl: st.xf.a + st.xf.b !== 700 }], foot: 'Swapping the order (credit first) doesn\'t help: then a crash <b>creates</b> money.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Two-phase commit', tag: 'Play',
        body: `<p><b>2PC</b> adds a <b>coordinator</b>. Phase 1: it asks each participant to <b>PREPARE</b>; a participant that can commit makes its changes durable, keeps its locks and votes <b>YES</b>. Phase 2: if <b>all</b> voted YES the coordinator logs <b>COMMIT</b> and tells everyone; any NO means <b>ABORT</b>.</p>
               <p>Start a transfer. Click a participant to make it vote NO.</p>`,
        note: ['The commit point', 'The transaction is committed the instant the coordinator writes COMMIT to <b>its own</b> log, before any participant hears about it. Jim Gray described 2PC in his <b>1978</b> "Notes on Data Base Operating Systems".'],
        scene(api) { tpcScene(api, 'tA', { crash: false }); },
        code: tpcCode('tA'), panel: tpcPanel('tA'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Crash the coordinator', tag: 'Play',
        body: `<p>2PC's weakness: after voting YES, a participant <b>can't decide alone</b>. Committing might be wrong (someone else may have voted NO); aborting might be wrong (the coordinator may already have logged COMMIT). So it <b>blocks</b>, holding its locks, until the coordinator returns.</p>
               <p>Start, then crash the coordinator mid-way. Recover it.</p>`,
        note: ['In production', 'In-doubt transactions are a real ops headache: in PostgreSQL they show up in <code>pg_prepared_xacts</code> and hold locks (and block vacuum) until someone runs <code>COMMIT PREPARED</code> or <code>ROLLBACK PREPARED</code>.'],
        scene(api) { tpcScene(api, 'tB', { crash: true, queue: true }); },
        code: tpcCode('tB'), panel: tpcPanel('tB'),
      },
      // 4 ─────────────────────────────
      {
        title: 'Three-phase commit', tag: 'Play',
        body: `<p><b>3PC</b> (Skeen, 1981) inserts a <b>PRE-COMMIT</b> phase so nobody commits until everyone knows the vote was unanimous. Then participants can recover without the coordinator: if anyone reached pre-commit, commit; otherwise abort. No blocking on crashes.</p>
               <p>Compare 2PC and 3PC per scenario. Then try a <b>partition</b>.</p>`,
        note: ['Why nobody uses it', '3PC assumes you can tell a crashed node from a slow one: bounded delays. Under a <b>network partition</b> each side times out and decides differently. Real systems instead make the coordinator fault-tolerant with consensus (next: Spanner).'],
        scene(api) {
          const st = api.st, Q = st.p3;
          const X0 = 110, X1 = 650, tx = t => X0 + (X1 - X0) * t / 6, LY = { C: 70, 0: 150, 1: 220, 2: 290 };
          const draw = () => {
            const r = scen3(Q.proto, Q.sc); let s = '';
            [['C', 'Coordinator'], [0, 'P1'], [1, 'P2'], [2, 'P3']].forEach(([k, n]) => s += T(X0 - 12, LY[k] + 5, n, 'dsa-b', 'end'));
            const lane = (segs, y) => segs.forEach(([a, b, nm]) => { if (Q.t < a) return; const bb = Math.min(b, Q.t), w = tx(bb) - tx(a); s += `<rect x="${tx(a)}" y="${y - 16}" width="${Math.max(0, w - 2)}" height="32" rx="6" style="fill:${SCOL[nm] || 'var(--panel2)'};stroke:var(--line)"/>`; if (w > 48) s += T(tx(a) + w / 2, y + 4, nm, DARKTXT.includes(nm) ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:10.5px"'); });
            lane(r.L.C, LY.C); r.L.P.forEach((sg, i) => lane(sg, LY[i]));
            r.mk.forEach(([t, k, lab]) => { if (Q.t < t) return; if (k === 'C') s += T(tx(t) + 4, LY.C + 7, lab, '', 'start', 'style="font-size:20px"'); else if (k === 'X') s += L(tx(t), 120, tx(t), 320, 'cut') + T(tx(t) + 4, 335, lab, 'dsa-s dsa-bad'); else s += L(tx(t), 120, tx(t), 320, 'dash') + T(tx(t) + 4, 112, lab, 'dsa-s', 'middle'); });
            for (let k = 0; k <= 6; k++) s += T(tx(k), 355, 't' + k, 'dsa-s', 'middle');
            if (Q.t >= 6) { const v = r.verdict; s += T(340, 390, v === 'blocked' ? '⛔ BLOCKED: in-doubt participants wait (locks held) for the coordinator' : v === 'split' ? '✗ INCONSISTENT: P1 committed, P2 and P3 aborted' : v === 'committed' ? '✓ everyone committed' : '✓ everyone aborted (safe)', v === 'blocked' || v === 'split' ? 'dsa-b dsa-bad' : 'dsa-b dsa-acc', 'middle'); }
            api.svg(SVG(W, 410, s));
          };
          let told = false;
          const lp = loop(api, dt => { if (Q.t < 6) { Q.t = Math.min(6, Q.t + dt / 900); if (Q.t >= 6) { api.refresh(); const v = scen3(Q.proto, Q.sc).verdict; if (!told && v === 'split') { told = true; api.toast('A partition makes 3PC <b>disagree</b>'); } } } draw(); });
          const scs = [['ok', 'No fault'], ['crash1', 'Crash after votes'], ['crash2', 'Crash mid-commit'], ['part', 'Partition']];
          bar(api, btn('proto', 'Protocol: ' + Q.proto.toUpperCase(), true) + scs.map(([k, n]) => btn('s' + k, n, Q.sc === k)).join(''), (b, el, o) => {
            if (b === 'proto') { Q.proto = Q.proto === '2pc' ? '3pc' : '2pc'; el.textContent = 'Protocol: ' + Q.proto.toUpperCase(); }
            else { Q.sc = b.slice(1); setPri(o, '[data-b^=s]', x => x.dataset.b === b); }
            Q.t = 0; told = false; api.refresh();
          });
          lp.start();
        },
        code: st => code('3PC participant: recovery rule', ['# after voting YES:', 'state = WAIT', 'on PRE_COMMIT: state = PRECOMMIT; ack()', 'on DO_COMMIT: commit()', '', 'on timeout(coordinator):', '    peers = reachable_participants()', '    if any(p.state == PRECOMMIT for p in peers + [me]):', '        commit()     # vote was unanimous', '    else:', '        abort()      # nobody can have committed', '', '# assumes timeouts = crashes. Partitions break it.'], 'py', st.p3.proto === '2pc' ? [] : st.p3.sc === 'crash1' ? [5, 9, 10] : st.p3.sc === 'crash2' ? [5, 7, 8] : st.p3.sc === 'part' ? [12] : [2, 3]),
        panel: st => { const r = scen3(st.p3.proto, st.p3.sc); return { title: st.p3.proto.toUpperCase() + ' · ' + st.p3.sc, rows: [{ k: 'Phases', v: st.p3.proto === '2pc' ? 'prepare, commit' : 'prepare, pre-commit, commit' }, { k: 'Message rounds', v: st.p3.proto === '2pc' ? '2' : '3' }, { k: 'Blocks on coordinator crash?', v: st.p3.proto === '2pc' ? 'yes' : 'no' }, { k: 'Safe under partitions?', v: st.p3.proto === '2pc' ? 'yes (blocks instead)' : 'no' }, { k: 'Outcome', v: r.verdict, hl: true }], foot: '2PC chooses safety and blocks; 3PC chooses progress and can split. Consensus gives both, with a majority.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Sagas: undo instead of lock', tag: 'Play',
        body: `<p>For long business flows across services, holding locks is unacceptable. A <b>saga</b> (Garcia-Molina &amp; Salem, <b>1987</b>) is a sequence of <b>local transactions</b>, each committed immediately. If step <i>k</i> fails, the saga runs <b>compensating</b> transactions for steps <i>k−1 … 1</i>, in reverse.</p>
               <p>Click a service to make it fail, then book the trip.</p>`,
        note: ['The catch: no isolation', 'Between steps, others can see partial results: someone may see room 312 taken by a trip that is about to be cancelled. Compensations must be <b>semantic</b> (refund, release), not a rollback, and must be <b>idempotent</b> since they may be retried.'],
        scene(api) { sagaScene(api, 'sg', { mode: 'plain', toggle: false }); },
        code: st => { const S = st.sg; const k = S && S.k >= 0 && S.k < S.plan.length ? S.plan[S.k] : null; return code('A saga, written out (Python)', ['steps = [(book_flight, cancel_flight),', '         (book_hotel,  cancel_hotel),', '         (book_car,    cancel_car)]', 'done = []', 'for action, compensate in steps:', '    try:', '        action(trip)          # local txn, commits now', '        done.append(compensate)', '    except BookingFailed:', '        for undo in reversed(done):', '            undo(trip)        # must be idempotent', '        return "cancelled"', 'return "confirmed"'], 'py', !k ? [] : k.comp ? [9, 10] : /Failed/.test(k.lab) ? [8] : [6, 7]); },
        panel: st => { const S = st.sg || newSaga('plain'); return { title: 'Saga state', rows: SV.map((v, i) => ({ k: v[0] + ' ' + v[1], v: S.svc[i] === '–' ? 'not started' : S.svc[i], hl: S.svc[i] === 'failed' })).concat([{ k: 'Will fail at', v: S.fail === 3 ? 'nothing' : SV[S.fail][1] }]), foot: 'No coordinator holds locks across services, so nothing blocks. The price: the system is briefly inconsistent, and you must write every undo.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Orchestration vs choreography', tag: 'Play',
        body: `<p>Who drives the saga? In <b>orchestration</b> a central orchestrator sends commands and tracks progress: easy to follow, one place to change. In <b>choreography</b> there is no boss: each service reacts to <b>events</b> on a bus and emits its own. Looser coupling, but the flow is spread across services.</p>
               <p>Run both, with and without a failure.</p>`,
        note: ['Tools', 'Orchestration engines: <b>Temporal</b> (from Uber\'s Cadence), AWS Step Functions, Camunda. Choreography usually rides on Kafka or another broker, with each service publishing via an <a href="#/streams">outbox</a> so the local write and its event are atomic.'],
        scene(api) { sagaScene(api, 'sg2', { mode: 'orch', toggle: true }); },
        code: st => (st.sg2 && st.sg2.mode === 'chor') ? code('Choreography: each service reacts', ['# hotel service', '@on("FlightBooked")', 'def handle(evt):', '    with db.transaction():', '        reserve_room(evt.trip)', '        outbox.add("HotelBooked", evt.trip)   # same txn', '', '@on("CarFailed")', 'def compensate(evt):', '    with db.transaction():', '        release_room(evt.trip)', '        outbox.add("HotelCancelled", evt.trip)'], 'py', st.sg2.plan[st.sg2.k] && st.sg2.plan[st.sg2.k].comp ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5])
          : code('Orchestration: one workflow (Temporal-style)', ['@workflow.defn', 'class BookTrip:', '    @workflow.run', '    async def run(self, trip):', '        undo = []', '        try:', '            await execute_activity(book_flight, trip); undo.append(cancel_flight)', '            await execute_activity(book_hotel, trip);  undo.append(cancel_hotel)', '            await execute_activity(book_car, trip)', '        except ActivityError:', '            for u in reversed(undo):', '                await execute_activity(u, trip)', '            raise'], 'py', st.sg2 && st.sg2.plan[st.sg2.k] && st.sg2.plan[st.sg2.k].comp ? [9, 10, 11] : [6, 7, 8]),
        panel: st => { const S = st.sg2 || newSaga('orch'); const n = S.k > 0 ? S.plan.slice(0, Math.min(S.k, S.plan.length)).filter(m => !m.end).length : 0; return { title: S.mode === 'chor' ? 'Choreography' : 'Orchestration', rows: [{ k: 'Messages so far', v: n, hl: true }, { k: 'Who knows the whole flow?', v: S.mode === 'chor' ? 'nobody (spread out)' : 'the orchestrator' }, { k: 'Adding a step', v: S.mode === 'chor' ? 'new subscriber' : 'edit the workflow' }, { k: 'Single point to monitor', v: S.mode === 'chor' ? 'no' : 'yes' }], foot: 'Rule of thumb: choreography for 2–3 simple steps; orchestration once the flow has branches, timeouts and many compensations.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Spanner: 2PC over Paxos', tag: 'Deep dive',
        body: `<p>Google <b>Spanner</b> (2012) keeps real 2PC but removes its weak spot: every participant <i>and</i> the coordinator is a <b>Paxos group</b> of replicas, not a single machine. A prepared state or commit decision is replicated before it counts, so a dead leader is simply replaced and the protocol <b>carries on</b>.</p>
               <p>Commit, and kill replicas (even leaders) mid-way.</p>`,
        note: ['Why microservices still use sagas', 'Spanner (and CockroachDB, YugabyteDB, TiDB) can do this because one database owns all the replicas. Independent services with their own databases can\'t share a coordinator, so they use <b>sagas</b> plus a <a href="#/streams">transactional outbox</a>.'],
        scene(api) {
          const st = api.st; if (!st.sp) st.sp = newSp(); const S = st.sp;
          const plan = spPlan();
          const draw = () => {
            let s = '';
            [[0, 1], [0, 2]].forEach(([a, b]) => s += L(...GP[a], ...GP[b], 'thin'));
            S.g.forEach((G, gi) => {
              const [cx, cy] = GP[gi], ok = healthy(G);
              s += R(cx - 95, cy - 58, 190, 120, ok ? 'alt' : 'badsoft', 16) + T(cx, cy - 40, GN[gi], 'dsa-b', 'middle', 'style="font-size:12px"');
              G.alive.forEach((a, k) => { const [x, y] = rp(gi, k), lead = a && G.leader === k && !G.elect; s += `<g data-id="r${gi}-${k}">${C(x, y, 19, 'dsa-n ' + (!a ? 'down' : lead ? 'lead' : ''))}${T(x, y + 4, a ? (lead ? 'L' : 'f') : '✕', lead ? 'dsa-wb' : 'dsa-b', 'middle', 'style="font-size:12px"')}</g>`; });
              s += T(cx, cy + 53, G.elect ? 'electing a new leader…' : !ok ? 'no majority: stuck' : (G.log.slice(-1)[0] || 'log empty'), G.elect || !ok ? 'dsa-s dsa-bad' : 'dsa-s', 'middle', 'style="font-size:10px"');
            });
            if (S.k >= 0 && S.k < plan.length) {
              const a = plan[S.k];
              if (a.msg) { const [x1, y1] = GP[a.msg[0]], [x2, y2] = GP[a.msg[1]], f = Math.min(1, S.f); s += C(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 8, 'dsa-msg ' + (a.lab === 'YES' ? 'acc' : a.lab === 'COMMIT' ? 'blue' : '')) + T(x1 + (x2 - x1) * f + 12, y1 + (y2 - y1) * f + 4, a.lab, 'dsa-m', 'start', 'style="font-size:11px"'); }
              if (a.paxos !== undefined) { const gi = a.paxos; if (healthy(S.g[gi]) && !S.g[gi].elect) { const G = S.g[gi], [lx, ly] = rp(gi, G.leader); G.alive.forEach((al, k) => { if (al && k !== G.leader) { const [x, y] = rp(gi, k); s += C(lx + (x - lx) * (S.f % 1), ly + (y - ly) * (S.f % 1), 4, 'dsa-msg acc'); } }); } }
            }
            s += T(340, 385, S.done ? '✓ committed: every decision was replicated before it counted' : S.wait || (S.k >= 0 ? 'step ' + (S.k + 1) + '/' + plan.length + ': ' + plan[S.k].lab : 'press Commit'), S.done ? 'dsa-b dsa-acc' : S.wait ? 'dsa-b dsa-bad' : 'dsa-t', 'middle');
            api.svg(SVG(W, 400, s));
          };
          const lp = loop(api, dt => {
            S.g.forEach(G => { if (G.elect) { G.elect -= dt; if (G.elect <= 0) { G.elect = 0; const nl = G.alive.findIndex(Boolean); if (G.alive.filter(Boolean).length >= 2) { G.leader = nl; G.log.push('new leader elected (Paxos)'); api.refresh(); } } } });
            if (S.k >= 0 && S.k < plan.length) {
              const a = plan[S.k], need = a.msg ? a.msg : [a.paxos !== undefined ? a.paxos : 0];
              const bad = need.find(gi => !healthy(S.g[gi]) || S.g[gi].elect);
              if (bad !== undefined) S.wait = `waiting for ${GN[bad]} (${S.g[bad].elect ? 'leader election' : 'needs a majority'})`;
              else {
                S.wait = ''; S.f += dt / (a.wait ? 900 : 800);
                if (S.f >= 1) {
                  if (a.paxos !== undefined) S.g[a.paxos].log.push(a.lab.replace(' (Paxos)', '').replace('ts', 'ts=' + (S.ts = S.ts || 1733435403)) + ' ✓ majority');
                  S.k++; S.f = 0; if (S.k >= plan.length) { S.done = true; api.toast('Leaders died, the transaction <b>still committed</b>'); } api.refresh();
                }
              }
            }
            draw();
          });
          onClick(api, id => { const [gi, k] = id.slice(1).split('-').map(Number), G = S.g[gi]; G.alive[k] = !G.alive[k]; if (!G.alive[k] && G.leader === k) { G.elect = 1300; G.log.push('leader died'); } if (G.alive[k] && !G.alive[G.leader]) { G.elect = 900; } api.refresh(); });
          bar(api, btn('go', '▶ Commit transaction', true) + btn('kill', '💀 Kill coordinator leader') + btn('reset', 'Reset'), b => {
            if (b === 'go') { S.g.forEach(G => G.log = []); S.k = 0; S.f = 0; S.done = false; S.ts = 0; }
            if (b === 'kill') { const G = S.g[0]; if (G.alive[G.leader]) { G.alive[G.leader] = false; G.elect = 1300; G.log.push('leader died'); } }
            if (b === 'reset') Object.assign(S, newSp());
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Spanner commit (from the 2012 paper, simplified)', ['# client picks a coordinator group; others are participants', '# participant leader:', '    acquire write locks', '    t_prep = max(prior timestamps, TT.now().latest)', '    paxos_log(PREPARE, t_prep)     # replicated!', '    send YES(t_prep) to coordinator', '# coordinator leader, after all YES:', '    s = max(all t_prep, TT.now().latest)', '    paxos_log(COMMIT, s)           # replicated!', '    wait until TT.after(s)         # "commit wait"', '    send COMMIT(s) to participants, release locks'], 'py', (() => { const S = st.sp; if (!S || S.k < 0) return []; const k = S.k; return k <= 5 ? [2, 3, 4, 5] : k === 6 ? [7, 8] : k === 7 ? [9] : [10]; })()),
        panel: st => { const S = st.sp || newSp(); return { title: 'Groups', rows: S.g.map((G, i) => ({ k: GN[i], sub: G.alive.filter(Boolean).length + ' of 3 replicas alive', v: G.elect ? 'electing' : healthy(G) ? 'healthy' : 'STUCK', hl: !healthy(G) })), foot: 'Kill one replica per group: nothing stops. Kill two in one group: that group has no majority, so the transaction waits, safely. Replica timings here are illustrative.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p><b>2PC</b> gives all-or-nothing across nodes but <b>blocks</b> if the coordinator dies after the votes. <b>3PC</b> avoids blocking but breaks under partitions. <b>Spanner</b> replicates the coordinator with Paxos. Across independent services, <b>sagas</b> with compensations (orchestrated or choreographed) trade isolation for availability.</p>
               <p>Sandbox: votes, crashes, recovery. Next: <a href="#/crdts">CRDTs</a>.</p>`,
        scene(api) { tpcScene(api, 'tC', { crash: true, queue: true }); },
        code: tpcCode('tC'), panel: tpcPanel('tC'),
        quiz: [
          { q: 'In 2PC, a participant has voted YES and the coordinator crashes. What may the participant do?', o: ['Commit on its own', 'Abort on its own', 'Neither: wait (holding locks) for the decision', 'Ask a client'], a: 2, why: 'It promised to obey the coordinator. Committing or aborting alone could disagree with the logged decision.' },
          { q: 'A saga fails at step 3 (car). What happens?', o: ['Everything is rolled back by the database', 'Compensations run for steps 2 then 1', 'Step 3 retries forever', 'Steps 1 and 2 stay booked'], a: 1, why: 'Earlier steps already committed; semantic compensations undo them in reverse order.' },
          { q: 'How does Spanner avoid 2PC blocking when a coordinator machine dies?', o: ['It uses 3PC', 'The coordinator is a Paxos group, so another replica takes over with the logged state', 'It skips the prepare phase', 'It uses sagas'], a: 1, why: 'Prepare and commit records are replicated by Paxos before they count, so a new leader can finish the protocol.' },
        ],
      },
    ],
  });
})();
