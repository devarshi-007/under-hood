// Lesson · CRDTs: Conflict-Free Data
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, rng } = window.DSA;
  const W = 680;
  const RN = ['A', 'B', 'C'], RC = ['#16867d', '#c97d06', '#4f6fd8'];
  const canon = x => JSON.stringify(x, (k, v) => v instanceof Object && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, kk) => (o[kk] = v[kk], o), {}) : v);
  const clone = x => JSON.parse(JSON.stringify(x));

  // ═════════ state-based CRDTs (real merge functions) ═════════
  const ITEMS = ['milk', 'eggs', 'bread', 'tea'];
  const COLORS = [['red', '#d9534f'], ['green', '#3a8f47'], ['blue', '#4f6fd8']];
  const TYPES = {
    g: { name: 'G-Counter', init: () => ({ A: 0, B: 0, C: 0 }), merge: (a, b) => ({ A: Math.max(a.A, b.A), B: Math.max(a.B, b.B), C: Math.max(a.C, b.C) }), value: s => s.A + s.B + s.C,
      ops: ['+1'], apply: (s, r, op) => { s[RN[r]]++; }, lines: s => [`[A:${s.A}  B:${s.B}  C:${s.C}]`], show: s => 'value ' + (s.A + s.B + s.C) },
    pn: { name: 'PN-Counter', init: () => ({ P: { A: 0, B: 0, C: 0 }, N: { A: 0, B: 0, C: 0 } }), merge: (a, b) => ({ P: TYPES.g.merge(a.P, b.P), N: TYPES.g.merge(a.N, b.N) }), value: s => TYPES.g.value(s.P) - TYPES.g.value(s.N),
      ops: ['+1', '−1'], apply: (s, r, op) => { (op === '+1' ? s.P : s.N)[RN[r]]++; }, lines: s => [`P [${s.P.A} ${s.P.B} ${s.P.C}]`, `N [${s.N.A} ${s.N.B} ${s.N.C}]`], show: s => 'value ' + (TYPES.g.value(s.P) - TYPES.g.value(s.N)) },
    gs: { name: 'G-Set', init: () => [], merge: (a, b) => [...new Set([...a, ...b])].sort(), value: s => s,
      ops: ITEMS, apply: (s, r, op) => { if (!s.includes(op)) { s.push(op); s.sort(); } }, lines: s => [s.length ? '{' + s.join(', ') + '}' : '{ }'], show: s => s.length + ' items', has: (s, e) => s.includes(e) },
    or: { name: 'OR-Set', init: () => ({ add: [], rm: [], ctr: { A: 0, B: 0, C: 0 } }),
      merge: (a, b) => ({ add: uniqTags([...a.add, ...b.add]), rm: [...new Set([...a.rm, ...b.rm])].sort(), ctr: TYPES.g.merge(a.ctr, b.ctr) }),
      value: s => [...new Set(s.add.filter(x => !s.rm.includes(x.tag)).map(x => x.e))].sort(),
      ops: ITEMS, apply: (s, r, op) => { const live = s.add.filter(x => x.e === op && !s.rm.includes(x.tag)); if (live.length) live.forEach(x => s.rm.push(x.tag)); else { s.ctr[RN[r]]++; s.add.push({ e: op, tag: RN[r] + s.ctr[RN[r]] }); } s.rm.sort(); s.add = uniqTags(s.add); },
      lines: s => { const v = TYPES.or.value(s); return [v.length ? '{' + v.join(', ') + '}' : '{ }', 'adds: ' + (s.add.map(x => x.e + '·' + x.tag).join(' ') || '–'), 'removed tags: ' + (s.rm.join(' ') || '–')]; }, show: s => TYPES.or.value(s).length + ' items', has: (s, e) => TYPES.or.value(s).includes(e) },
    lww: { name: 'LWW-Register', init: () => ({ v: 'none', ts: 0, r: '' }), merge: (a, b) => (a.ts > b.ts || (a.ts === b.ts && a.r >= b.r)) ? a : b, value: s => s.v,
      ops: COLORS.map(c => c[0]), apply: () => {}, lines: s => [`value = ${s.v}`, `timestamp = ${s.ts ? s.ts.toFixed(1) : 0} (${s.r || '–'})`], show: s => s.v },
  };
  function uniqTags(arr) { const m = {}; arr.forEach(x => m[x.tag] = x); return Object.values(m).sort((a, b) => a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0); }
  const CX = [115, 340, 565], CW = 170;
  function newPlay(type) { return { type, reps: [0, 1, 2].map(() => TYPES[type].init()), msgs: [], t: 0, skew: [0, 0, 0], merges: 0, flash: [0, 0, 0], ops: 0 }; }
  function playScene(api, key, opt) {
    const st = api.st; if (!st[key]) st[key] = newPlay(opt.types[0]); const P = st[key];
    const draw = () => {
      const Ty = TYPES[P.type]; let s = '';
      const conv = P.reps.every(r => canon(r) === canon(P.reps[0]));
      P.reps.forEach((rep, i) => {
        const x = CX[i] - CW / 2, top = 40, h = P.type === 'or' ? 250 : 220;
        s += R(x, top, CW, h, P.flash[i] > 0 ? 'on' : 'alt', 14) + `<rect x="${x}" y="${top}" width="${CW}" height="6" rx="3" style="fill:${RC[i]}"/>`;
        s += T(CX[i], top + 26, 'replica ' + RN[i] + (opt.lww && P.skew[i] ? `  (clock +${P.skew[i]}s)` : ''), 'dsa-b', 'middle', 'style="font-size:13px"');
        Ty.lines(rep).forEach((l, k) => s += T(CX[i], top + 52 + k * 17, l, k ? 'dsa-s' : 'dsa-m', 'middle', `style="font-size:${k ? 9.5 : 11.5}px"`));
        // ops
        const by = top + (P.type === 'or' ? 110 : 98);
        if (P.type === 'g' || P.type === 'pn') Ty.ops.forEach((op, k) => { const bx = CX[i] - (Ty.ops.length * 56) / 2 + k * 56; s += `<g data-id="op-${i}-${op}">${R(bx + 3, by, 50, 34, 'teal', 8)}${T(bx + 28, by + 22, op, 'dsa-wb', 'middle')}</g>`; });
        else if (P.type === 'lww') COLORS.forEach(([cn, col], k) => { const bx = CX[i] - 75 + k * 52; s += `<g data-id="op-${i}-${cn}"><rect x="${bx}" y="${by}" width="46" height="34" rx="8" style="fill:${col};stroke:var(--ink);stroke-width:1"/>${T(bx + 23, by + 21, 'set', 'dsa-w', 'middle', 'style="font-size:10.5px"')}</g>`; });
        else ITEMS.forEach((it, k) => { const bx = CX[i] - 78 + (k % 2) * 80, yy = by + Math.floor(k / 2) * 38, on = Ty.has(rep, it); s += `<g data-id="op-${i}-${it}">${R(bx, yy, 76, 32, on ? 'teal' : '', 8)}${T(bx + 38, yy + 20, (on ? (P.type === 'gs' ? '✓ ' : '✕ ') : '+ ') + it, on ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:11px"')}</g>`; });
        const vy = top + h - 22;
        if (P.type === 'lww') s += `<circle cx="${CX[i]}" cy="${vy - 20}" r="16" style="fill:${(COLORS.find(c => c[0] === rep.v) || ['', 'var(--panel2)'])[1]};stroke:var(--ink)"/>`;
        s += T(CX[i], vy + 8, Ty.show(rep), 'dsa-b', 'middle', 'style="font-size:13px"');
      });
      // merge pills
      const pill = (id, x, y, lab) => `<g data-id="${id}">${R(x - 23, y - 13, 46, 26, 'acc', 13)}${T(x, y + 5, lab, 'dsa-m', 'middle', 'style="font-size:12px"')}</g>`;
      s += pill('m-0-1', 227, 120, 'A→B') + pill('m-1-0', 227, 160, 'B→A') + pill('m-1-2', 452, 120, 'B→C') + pill('m-2-1', 452, 160, 'C→B');
      const by2 = P.type === 'or' ? 318 : 290;
      s += pill('m-0-2', 300, by2, 'A→C') + pill('m-2-0', 380, by2, 'C→A');
      P.msgs.forEach(m => { const f = Math.min(1, m.f), x = CX[m.a] + (CX[m.b] - CX[m.a]) * f, y = 150 - Math.sin(f * Math.PI) * (Math.abs(m.b - m.a) > 1 ? 120 : 40); s += C(x, y, 9, 'dsa-msg') + T(x, y + 4, '⛁', 'dsa-m', 'middle', 'style="font-size:9px"'); });
      s += T(340, by2 + 50, conv ? `✓ converged: all replicas hold the same state (${P.merges} merges)` : `replicas differ: send state between them, in any order`, conv ? 'dsa-b dsa-acc' : 'dsa-t', 'middle');
      api.svg(SVG(W, by2 + 70, s));
    };
    const send = (a, b) => { P.msgs.push({ a, b, f: 0, state: clone(P.reps[a]) }); };
    const lp = loop(api, dt => {
      P.t += dt / 1000; P.flash = P.flash.map(f => Math.max(0, f - dt));
      P.msgs.forEach(m => { m.f += dt / 700; if (m.f >= 1 && !m.done) { m.done = true; const before = canon(P.reps[m.b]); P.reps[m.b] = TYPES[P.type].merge(P.reps[m.b], m.state); P.merges++; P.flash[m.b] = 300; if (canon(P.reps[m.b]) === before) m.noop = true; api.refresh(); if (P.reps.every(r => canon(r) === canon(P.reps[0])) && P.ops > 1) api.toast('Converged, <b>no coordination</b> needed'); } });
      P.msgs = P.msgs.filter(m => !m.done);
      draw();
    });
    onClick(api, id => {
      const p = id.split('-');
      if (p[0] === 'm') return send(+p[1], +p[2]);
      const i = +p[1], op = p.slice(2).join('-');
      if (P.type === 'lww') { const ts = Math.round((P.t + P.skew[i]) * 10) / 10; P.reps[i] = { v: op, ts, r: RN[i] }; }
      else TYPES[P.type].apply(P.reps[i], i, op);
      P.ops++; api.refresh();
    });
    const tb = opt.types.length > 1 ? opt.types.map(t => btn('t' + t, TYPES[t].name, P.type === t)).join('') : '';
    bar(api, tb + btn('all', '⇄ Gossip all', true) + (opt.lww ? btn('skew', P.skew[1] ? 'B clock +10 s: ON' : 'B clock +10 s', !!P.skew[1]) : '') + btn('reset', 'Reset'), (b, el, o) => {
      if (b[0] === 't' && TYPES[b.slice(1)]) { Object.assign(P, newPlay(b.slice(1))); setPri(o, '[data-b^=t]', x => x.dataset.b === b); }
      if (b === 'all') { [[0, 1], [1, 2], [2, 0], [1, 0], [2, 1], [0, 2]].forEach(([a, c]) => send(a, c)); }
      if (b === 'skew') { P.skew[1] = P.skew[1] ? 0 : 10; el.textContent = P.skew[1] ? 'B clock +10 s: ON' : 'B clock +10 s'; el.classList.toggle('pri', !!P.skew[1]); }
      if (b === 'reset') { const sk = P.skew; Object.assign(P, newPlay(P.type)); P.skew = sk; }
      api.refresh();
    });
    lp.start();
  }
  const playPanel = key => st => { const P = st[key]; if (!P) return { title: '', rows: [] }; const Ty = TYPES[P.type]; const v = r => { const x = Ty.value(r); return Array.isArray(x) ? '{' + x.join(',') + '}' : x; }; return { title: Ty.name, rows: P.reps.map((r, i) => ({ k: 'Replica ' + RN[i], v: v(r) })).concat([{ k: 'Converged?', v: P.reps.every(r => canon(r) === canon(P.reps[0])) ? 'yes' : 'not yet', hl: true }, { k: 'Merges done', v: P.merges }]), foot: 'Send the same state twice, or in a different order: the result is the same. That\'s the whole trick.' }; };

  // ═════════ RGA sequence CRDT for text ═════════
  const idLt = (a, b) => a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1];
  const idEq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const idS = id => id ? id[0] + id[1] : 'head';
  function rgaOrder(els) {
    const kids = {}; els.forEach(e => { const k = idS(e.after); (kids[k] = kids[k] || []).push(e); });
    Object.values(kids).forEach(a => a.sort((x, y) => idLt(x.id, y.id) ? 1 : -1));  // newer id first
    const out = []; const walk = k => (kids[k] || []).forEach(e => { out.push(e); walk(idS(e.id)); }); walk('head'); return out;
  }
  const rgaVisible = els => rgaOrder(els).filter(e => !e.del);
  function rgaMerge(a, b) { const m = {}; [...a, ...b].forEach(e => { const k = idS(e.id); m[k] = m[k] ? { ...m[k], del: m[k].del || e.del } : { ...e }; }); return Object.values(m); }
  function newText() {
    const base = [{ id: [1, 's'], ch: 'c', after: null, del: false }, { id: [2, 's'], ch: 'a', after: [1, 's'], del: false }, { id: [3, 's'], ch: 't', after: [2, 's'], del: false }];
    return { mode: 'idx', r: [0, 1].map(i => ({ str: 'cat', ops: [], els: clone(base), ctr: 3, next: 0 })), synced: true, last: '' };
  }
  const TYPE_CH = [['h', 'a', 'r', 'm'], ['s', '!', 'p', 'o']];

  // ═════════ OT transform (insert/delete on strings) ═════════
  const OPS = [{ k: 'ins', p: 1, ch: 'h', lab: 'insert "h" at 1', sh: 'ins h@1' }, { k: 'ins', p: 3, ch: 's', lab: 'insert "s" at 3', sh: 'ins s@3' }, { k: 'del', p: 2, lab: 'delete at 2 ("t")', sh: 'del @2' }, { k: 'del', p: 0, lab: 'delete at 0 ("c")', sh: 'del @0' }, { k: 'ins', p: 1, ch: 'o', lab: 'insert "o" at 1', sh: 'ins o@1' }];
  const applyOp = (s, o) => !o ? s : o.k === 'ins' ? s.slice(0, o.p) + o.ch + s.slice(o.p) : o.k === 'del' ? s.slice(0, o.p) + s.slice(o.p + 1) : s;
  function xform(o, by, oFirst) {   // transform o against concurrent op `by`
    if (!o || !by) return o;
    const r = { ...o };
    if (by.k === 'ins') { if (by.p < o.p || (by.p === o.p && (o.k === 'del' || !oFirst))) r.p++; }
    else if (by.k === 'del') { if (by.p < o.p) r.p--; else if (by.p === o.p && o.k === 'del') return { k: 'noop' }; }
    return r;
  }
  const opLab = o => !o ? '' : o.k === 'noop' ? 'no-op (already deleted)' : o.k === 'ins' ? `insert "${o.ch}" at ${o.p}` : `delete at ${o.p}`;

  Course.register({
    id: 'crdts',
    state: () => ({ off: { a: 5, b: 5, va: { A: 0, B: 0 }, vb: { A: 0, B: 0 }, ta: 0, tb: 0, mode: 'lww', synced: true, clicks: 0 }, pA: null, pB: null, pC: null, pD: null, lat: { sel: [], runs: null }, tx: null, ot: { a: 0, b: 2, naive: false } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Offline edits must merge', tag: 'Concept',
        body: `<p>Two phones edit the same data <b>offline</b> (a plane, a tunnel, a flaky network). Later they reconnect and must <b>merge</b>, with no server to ask and no locks. The naive rule "keep the newest value" silently <b>throws away</b> one side's work.</p>
               <p>Like the post on both phones, then sync. Switch to a per-replica counter.</p>`,
        note: ['CRDT', 'A <b>Conflict-free Replicated Data Type</b> (Shapiro et al., <b>2011</b>) is a data structure whose replicas can be updated independently and always merge to the same result. Think of it as "eventual consistency, but provably correct".'],
        scene(api) {
          const st = api.st, O = st.off; const tm = timers(api);
          const draw = () => {
            let s = '';
            [[150, 'A', O.a], [530, 'B', O.b]].forEach(([x, n, v], i) => {
              s += R(x - 85, 50, 170, 250, 'ink', 26) + R(x - 72, 80, 144, 190, 'alt', 10) + T(x, 102, '📱 phone ' + n, 'dsa-b', 'middle');
              s += T(x, 160, '❤️ ' + v, 'dsa-h', 'middle', 'style="font-size:30px"');
              if (O.mode === 'crdt') { const vv = i ? O.vb : O.va; s += T(x, 190, `5 + [A:${vv.A}, B:${vv.B}]`, 'dsa-s', 'middle'); }
              else s += T(x, 190, `written at t=${i ? O.tb : O.ta}`, 'dsa-s', 'middle');
              s += `<g data-id="like${i}">${R(x - 50, 215, 100, 36, 'teal', 10)}${T(x, 238, '♥ Like', 'dsa-wb', 'middle')}</g>`;
            });
            s += O.synced ? L(235, 170, 445, 170, 'acc') + T(340, 160, 'in sync', 'dsa-s dsa-acc', 'middle') : L(235, 170, 445, 170, 'cut') + T(340, 160, 'offline', 'dsa-s dsa-bad', 'middle');
            const truth = 5 + O.clicks;
            s += R(170, 320, 340, 50, O.synced && O.a !== truth ? 'badsoft' : 'alt', 12) + T(340, 341, `likes actually clicked: 5 + ${O.clicks} = ${truth}`, 'dsa-m', 'middle') + T(340, 360, O.synced ? (O.a === truth ? '✓ merge kept every like' : `✗ merge lost ${truth - O.a} like(s)`) : 'phones disagree until they sync', O.synced && O.a !== truth ? 'dsa-b dsa-bad' : 'dsa-b', 'middle', 'style="font-size:12px"');
            api.svg(SVG(W, 385, s));
          };
          let t = 1;
          onClick(api, id => { const i = +id.slice(4); t++; O.clicks++; if (O.synced) { O.synced = false; } if (i === 0) { O.a++; O.va.A++; O.ta = t; } else { O.b++; O.vb.B++; O.tb = t; } draw(); api.refresh(); });
          bar(api, btn('lww', 'Keep newest value', O.mode === 'lww') + btn('crdt', 'Per-replica counts (CRDT)', O.mode === 'crdt') + btn('sync', '⇄ Sync', true) + btn('reset', 'Reset'), (b, el, o) => {
            if (b === 'lww' || b === 'crdt') { O.mode = b; Object.assign(O, { a: 5, b: 5, va: { A: 0, B: 0 }, vb: { A: 0, B: 0 }, ta: 0, tb: 0, synced: true, clicks: 0 }); setPri(o, '[data-b=lww],[data-b=crdt]', x => x.dataset.b === b); }
            if (b === 'sync') {
              if (O.mode === 'lww') { const v = O.ta >= O.tb ? O.a : O.b; O.a = O.b = v; O.tb = O.ta = Math.max(O.ta, O.tb); }
              else { const m = { A: Math.max(O.va.A, O.vb.A), B: Math.max(O.va.B, O.vb.B) }; O.va = { ...m }; O.vb = { ...m }; O.a = O.b = 5 + m.A + m.B; }
              const lost = 5 + O.clicks - O.a; O.synced = true; if (lost > 0) api.toast(`${lost} like(s) <b>vanished</b>`);
            }
            if (b === 'reset') Object.assign(O, { a: 5, b: 5, va: { A: 0, B: 0 }, vb: { A: 0, B: 0 }, ta: 0, tb: 0, synced: true, clicks: 0 });
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.off.mode === 'lww' ? code('Naive sync: newest value wins', ['def sync(a, b):', '    winner = a if a.time >= b.time else b', '    a.likes = b.likes = winner.likes', '', '# A: 5 -> 6 (t=2)   B: 5 -> 6 (t=3)', '# merged: 6. But two people liked it: 7!'], 'py', [1, 2]) : code('Per-replica counts', ['# each phone only increments ITS OWN slot', 'likes = {"A": 0, "B": 0}', 'def like(me): likes[me] += 1', '', 'def merge(x, y):', '    return {k: max(x[k], y[k]) for k in x}', '', 'def value(c): return 5 + sum(c.values())'], 'py', [4, 5, 7]),
        panel: st => ({ title: 'Two phones', rows: [{ k: 'Phone A shows', v: st.off.a }, { k: 'Phone B shows', v: st.off.b }, { k: 'Real number of likes', v: 5 + st.off.clicks, hl: true }], foot: 'The trick: never overwrite a shared number. Keep each replica\'s contribution separately, and merging becomes easy.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'G-Counter & PN-Counter', tag: 'Play',
        body: `<p>A <b>G-Counter</b> (grow-only) is a vector with one slot per replica. A replica only increments its own slot; <b>merge</b> takes the <b>element-wise max</b>; the value is the sum. A <b>PN-Counter</b> is two G-Counters, one for increments and one for decrements.</p>
               <p>Click +1 on different replicas, then send states along the arrows in any order.</p>`,
        note: ['Why max, not sum?', 'States may arrive twice or out of order. Max is <b>idempotent</b> (merging twice changes nothing), <b>commutative</b> and <b>associative</b>, so duplicates and reordering are harmless. Summing would double-count.'],
        scene(api) { playScene(api, 'pA', { types: ['g', 'pn'] }); },
        code: st => (st.pA && st.pA.type === 'pn') ? code('PN-Counter', ['class PNCounter:', '    def __init__(self, me):', '        self.me, self.P, self.N = me, GCounter(me), GCounter(me)', '    def inc(self): self.P.inc()', '    def dec(self): self.N.inc()', '    def value(self): return self.P.value() - self.N.value()', '    def merge(self, other):', '        self.P.merge(other.P); self.N.merge(other.N)'], 'py', [6, 7]) : code('G-Counter (state-based CRDT)', ['class GCounter:', '    def __init__(self, me):', '        self.me, self.slots = me, {"A": 0, "B": 0, "C": 0}', '    def inc(self):', '        self.slots[self.me] += 1      # only my slot', '    def value(self):', '        return sum(self.slots.values())', '    def merge(self, other):           # the join', '        for k in self.slots:', '            self.slots[k] = max(self.slots[k], other.slots[k])'], 'py', [7, 8, 9]),
        panel: playPanel('pA'),
      },
      // 3 ─────────────────────────────
      {
        title: 'G-Set & OR-Set', tag: 'Play',
        body: `<p>A <b>G-Set</b> can only grow: merge is <b>set union</b>. Removing is harder: if A removes milk while B adds it, who wins? An <b>OR-Set</b> (observed-remove) tags every add with a unique id. A remove deletes only the tags it has <b>seen</b>, so a concurrent add survives: <b>add wins</b>.</p>
               <p>In OR-Set: add milk on A, sync to B, remove it on B while A re-adds it. Merge.</p>`,
        note: ['Tombstones', 'The OR-Set keeps the removed tags forever (tombstones) so that an old add arriving late can\'t resurrect an item. Real implementations garbage-collect them with causal metadata.'],
        scene(api) { playScene(api, 'pB', { types: ['or', 'gs'] }); },
        code: st => (st.pB && st.pB.type === 'gs') ? code('G-Set', ['class GSet:', '    def __init__(self): self.items = set()', '    def add(self, e): self.items.add(e)', '    # no remove!', '    def merge(self, other):', '        self.items |= other.items      # union'], 'py', [4, 5]) : code('OR-Set (observed-remove)', ['class ORSet:', '    def add(self, e):', '        self.adds.add((e, unique_tag()))     # e.g. ("milk", "A1")', '    def remove(self, e):', '        seen = {t for (x, t) in self.adds if x == e}', '        self.removed |= seen                # only tags I have SEEN', '    def value(self):', '        return {x for (x, t) in self.adds if t not in self.removed}', '    def merge(self, other):', '        self.adds |= other.adds', '        self.removed |= other.removed'], 'py', [3, 4, 5, 8, 9, 10]),
        panel: playPanel('pB'),
      },
      // 4 ─────────────────────────────
      {
        title: 'LWW-Register', tag: 'Play',
        body: `<p>For a single value (a title, a colour) the simplest CRDT is a <b>last-writer-wins register</b>: every write carries a <b>timestamp</b>; merge keeps the larger one (replica id breaks ties). It always converges, but concurrent writes are <b>silently dropped</b>.</p>
               <p>Set colours on two replicas, merge. Then skew B's clock and write on A <i>after</i> B.</p>`,
        note: ['Clocks again', 'LWW trusts timestamps, and <a href="#/clocks">physical clocks drift</a>. A replica whose clock runs ahead wins even when its write was older. Cassandra resolves conflicting cells with LWW, which is why it insists on NTP.'],
        scene(api) { playScene(api, 'pC', { types: ['lww'], lww: true }); },
        code: st => code('LWW-Register', ['class LWWRegister:', '    def set(self, v):', '        self.v, self.ts = v, (clock.now(), my_id)', '    def merge(self, other):', '        if other.ts > self.ts:            # (time, id) compare', '            self.v, self.ts = other.v, other.ts', '', '# converges, but one of two concurrent', '# writes is lost forever'], 'py', [2, 4, 5]),
        panel: st => { const P = st.pC; if (!P) return { title: '', rows: [] }; return { title: 'LWW-Register', rows: P.reps.map((r, i) => ({ k: 'Replica ' + RN[i], sub: r.ts ? 'ts ' + r.ts.toFixed(1) + (P.skew[i] ? ' (skewed clock)' : '') : '', v: r.v })).concat([{ k: 'Converged?', v: P.reps.every(r => canon(r) === canon(P.reps[0])) ? 'yes' : 'not yet', hl: true }]), foot: 'Multi-value registers (as in Riak and Dynamo) keep <b>both</b> concurrent values instead and let the app choose.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Why merge always converges', tag: 'Big idea',
        body: `<p>Every CRDT state lives in a <b>lattice</b>: states are partially ordered, and any two have a <b>least upper bound</b> (their <b>join</b>). Merge = join. Because join is commutative, associative and idempotent, replicas that have seen the same updates reach the same state, whatever order the messages took.</p>
               <p>Click two subsets to see their join. Then fuzz 200 random delivery orders.</p>`,
        note: ['Strong eventual consistency', 'The guarantee CRDTs give: replicas that have received the same set of updates are in the <b>same state</b>, immediately, without any further communication or conflict resolution.'],
        scene(api) {
          const st = api.st, Lt = st.lat;
          const SUB = ['', 'a', 'b', 'c', 'ab', 'ac', 'bc', 'abc'];
          const POS = { '': [340, 330], a: [190, 240], b: [340, 240], c: [490, 240], ab: [190, 150], ac: [340, 150], bc: [490, 150], abc: [340, 60] };
          const join = (x, y) => SUB.find(s => s.length === new Set((x + y).split('')).size && [...(x + y)].every(ch => s.includes(ch)));
          const draw = () => {
            let s = '';
            const j = Lt.sel.length === 2 ? join(Lt.sel[0], Lt.sel[1]) : null;
            SUB.forEach(a => SUB.forEach(b => { if (b.length === a.length + 1 && [...a].every(ch => b.includes(ch))) { const up = j && [...b].every(ch => j.includes(ch)) && Lt.sel.some(x => [...x].every(ch => a.includes(ch))); s += L(...POS[a], ...POS[b], 'thin'); } }));
            SUB.forEach(x => { const [px, py] = POS[x], sel = Lt.sel.includes(x), isJ = j === x; s += `<g data-id="s-${x || '0'}">${R(px - 40, py - 18, 80, 36, isJ ? 'hot' : sel ? 'teal' : '', 18)}${T(px, py + 5, '{' + x.split('').join(',') + '}', sel ? 'dsa-wb' : 'dsa-b', 'middle')}</g>`; });
            s += T(340, 375, j !== null ? `join({${Lt.sel[0].split('').join(',')}}, {${Lt.sel[1].split('').join(',')}}) = {${j.split('').join(',')}}: the lowest set above both` : 'click two sets (lines go upward = "grows to")', j !== null ? 'dsa-b dsa-onf' : 'dsa-t', 'middle');
            // fuzz result
            s += R(560, 300, 110, 70, 'alt', 10) + T(615, 320, 'fuzz test', 'dsa-s', 'middle');
            if (Lt.runs) s += T(615, 342, `${Lt.runs.ok}/${Lt.runs.n}`, 'dsa-b dsa-acc', 'middle', 'style="font-size:16px"') + T(615, 360, 'orders converged', 'dsa-s', 'middle', 'style="font-size:10px"');
            else s += T(615, 345, '–', 'dsa-b', 'middle');
            api.svg(SVG(W, 395, s));
          };
          onClick(api, id => { const x = id.slice(2) === '0' ? '' : id.slice(2); if (Lt.sel.includes(x)) Lt.sel = Lt.sel.filter(y => y !== x); else { Lt.sel.push(x); if (Lt.sel.length > 2) Lt.sel.shift(); } draw(); api.refresh(); });
          bar(api, btn('fuzz', '🎲 Fuzz 200 random delivery orders', true) + btn('clr', 'Clear selection'), b => {
            if (b === 'clr') Lt.sel = [];
            if (b === 'fuzz') {
              // real test: 3 G-Counter replicas, random ops, random gossip with duplicates & reordering, then full exchange
              const r = rng(Date.now() & 0xffff); let ok = 0; const n = 200, M = TYPES.g;
              for (let k = 0; k < n; k++) {
                let reps = [0, 1, 2].map(() => M.init()); const inflight = [];
                for (let s = 0; s < 40; s++) {
                  const x = r();
                  if (x < 0.4) { const i = Math.floor(r() * 3); reps[i][RN[i]]++; }
                  else if (x < 0.8) { const a = Math.floor(r() * 3), b2 = Math.floor(r() * 3); inflight.push([b2, clone(reps[a])]); if (r() < 0.3) inflight.push([b2, clone(reps[a])]); }
                  else if (inflight.length) { const m = inflight.splice(Math.floor(r() * inflight.length), 1)[0]; reps[m[0]] = M.merge(reps[m[0]], m[1]); }
                }
                inflight.sort(() => r() - 0.5).forEach(m => reps[m[0]] = M.merge(reps[m[0]], m[1]));
                for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) reps[b2] = M.merge(reps[b2], reps[a]);
                if (reps.every(x => canon(x) === canon(reps[0]))) ok++;
              }
              Lt.runs = { ok, n }; api.toast(`${ok} of ${n} random schedules converged`);
            }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('The three laws of merge (any join-semilattice)', ['merge(a, b) == merge(b, a)                     # commutative', 'merge(a, merge(b, c)) == merge(merge(a, b), c) # associative', 'merge(a, a) == a                               # idempotent', '', '# and every local update must go UP the lattice:', '# new_state >= old_state', '', '# G-Set: join = union      G-Counter: join = max', '# LWW:   join = larger timestamp'], 'py', st.lat.sel.length === 2 ? [7] : st.lat.runs ? [0, 1, 2] : [4, 5]),
        panel: st => ({ title: 'Lattice of subsets of {a,b,c}', rows: [{ k: 'Selected', v: st.lat.sel.map(x => '{' + x.split('').join(',') + '}').join('  ') || '–' }, { k: 'Fuzz runs', v: st.lat.runs ? st.lat.runs.n : '–' }, { k: 'Converged', v: st.lat.runs ? st.lat.runs.ok : '–', hl: true }], foot: 'The fuzzer runs the real G-Counter merge with random increments, duplicated and reordered messages, then lets everyone exchange once.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Collaborative text', tag: 'Play',
        body: `<p>Text is the hard case. If edits are sent as <b>"insert at index 1"</b>, a concurrent edit shifts the indexes and the replicas diverge. Sequence CRDTs give every character a <b>unique, permanent id</b> and insert "after character <i>x</i>", so positions never shift.</p>
               <p>Both start with "cat". Edit both offline (click a gap to type, a letter to delete), then sync.</p>`,
        note: ['RGA', 'This toy runs <b>RGA</b> (Replicated Growable Array, Roh et al. 2011): ids are (counter, site), concurrent inserts at the same spot are ordered by id, and deletes leave tombstones.'],
        scene(api) {
          const st = api.st; if (!st.tx) st.tx = newText(); const X = st.tx;
          const text = r => X.mode === 'idx' ? r.str.split('').map((ch, i) => ({ ch, id: null, i })) : rgaVisible(r.els).map((e, i) => ({ ch: e.ch, id: e.id, i }));
          const draw = () => {
            let s = '';
            X.r.forEach((r, ri) => {
              const y = 70 + ri * 135, chars = text(r), cw = 34, x0 = 340 - (chars.length * cw) / 2;
              s += T(40, y - 18, (ri ? '👩 Bob' : '🧑 Ana') + `  (types "${TYPE_CH[ri][r.next % 4]}" next)`, 'dsa-b', 'start', 'style="font-size:12.5px"');
              s += T(640, y - 18, r.ops.length ? r.ops.length + ' unsynced edit(s)' : '', 'dsa-s dsa-onf', 'end');
              for (let g = 0; g <= chars.length; g++) { const gx = x0 + g * cw - 6; s += `<g data-id="g-${ri}-${g}"><rect x="${gx}" y="${y - 2}" width="12" height="44" rx="4" style="fill:transparent"/><line x1="${gx + 6}" y1="${y + 2}" x2="${gx + 6}" y2="${y + 38}" class="dsa-l thin"/></g>`; }
              chars.forEach((c, k) => { const x = x0 + k * cw + 6; s += `<g data-id="c-${ri}-${k}">${R(x, y, cw - 12, 40, 'acc', 6)}${T(x + (cw - 12) / 2, y + 27, c.ch, 'dsa-b', 'middle', 'style="font-size:18px"')}</g>`; if (c.id) s += T(x + (cw - 12) / 2, y + 54, c.id[0] + c.id[1], 'dsa-s', 'middle', 'style="font-size:9px"'); });
              if (X.mode === 'idx' && r.ops.length) s += T(340, y + 70, 'ops: ' + r.ops.map(o => o.k === 'ins' ? `ins(${o.p},"${o.ch}")` : `del(${o.p})`).join(' '), 'dsa-s', 'middle');
            });
            const a = text(X.r[0]).map(c => c.ch).join(''), b = text(X.r[1]).map(c => c.ch).join('');
            if (X.synced) s += T(340, 345, a === b ? `✓ both read "${a}"` : `✗ DIVERGED: "${a}" vs "${b}"`, a === b ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'middle', 'style="font-size:15px"');
            else s += T(340, 345, 'offline: edits pile up locally', 'dsa-t', 'middle');
            api.svg(SVG(W, 370, s));
          };
          onClick(api, id => {
            const [k, ri, n] = [id[0], +id.split('-')[1], +id.split('-')[2]], r = X.r[ri]; X.synced = false;
            if (k === 'g') { const ch = TYPE_CH[ri][r.next++ % 4];
              if (X.mode === 'idx') { r.str = r.str.slice(0, n) + ch + r.str.slice(n); r.ops.push({ k: 'ins', p: n, ch }); }
              else { const vis = rgaVisible(r.els); r.ctr = Math.max(r.ctr, ...X.r.flatMap(q => q.els.map(e => e.id[0]))) + 1; r.els.push({ id: [r.ctr, ri ? 'b' : 'a'], ch, after: n ? vis[n - 1].id : null, del: false }); r.ops.push(1); } }
            else { if (X.mode === 'idx') { r.str = r.str.slice(0, n) + r.str.slice(n + 1); r.ops.push({ k: 'del', p: n }); } else { const e = rgaVisible(r.els)[n]; e.del = true; r.ops.push(1); } }
            draw(); api.refresh();
          });
          bar(api, btn('idx', 'Index-based ops', X.mode === 'idx') + btn('crdt', 'Unique position ids (RGA)', X.mode === 'crdt') + btn('sync', '⇄ Sync', true) + btn('reset', 'Reset'), (b, el, o) => {
            if (b === 'idx' || b === 'crdt') { const m = b; Object.assign(X, newText()); X.mode = m; setPri(o, '[data-b=idx],[data-b=crdt]', x => x.dataset.b === b); }
            if (b === 'sync') {
              const [A, B] = X.r;
              if (X.mode === 'idx') { const sa = B.ops.reduce((s2, op) => op.k === 'ins' ? s2.slice(0, op.p) + op.ch + s2.slice(op.p) : s2.slice(0, op.p) + s2.slice(op.p + 1), A.str); const sb = A.ops.reduce((s2, op) => op.k === 'ins' ? s2.slice(0, op.p) + op.ch + s2.slice(op.p) : s2.slice(0, op.p) + s2.slice(op.p + 1), B.str); A.str = sa; B.str = sb; }
              else { const m = rgaMerge(A.els, B.els); A.els = clone(m); B.els = clone(m); }
              A.ops = []; B.ops = []; X.synced = true;
              const a = text(A).map(c => c.ch).join(''), bb = text(B).map(c => c.ch).join(''); if (a !== bb) api.toast('Same edits, <b>different documents</b>');
            }
            if (b === 'reset') { const m = X.mode; Object.assign(X, newText()); X.mode = m; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.tx && st.tx.mode === 'crdt' ? code('RGA: insert after an id, never at an index', ['# every char: (id=(counter, site), ch, after_id, deleted)', 'def insert_after(left_id, ch):', '    counter = max_counter_seen + 1', '    elems.add(Elem((counter, me), ch, after=left_id))', '', 'def delete(elem): elem.deleted = True   # tombstone', '', 'def merge(other): elems |= other.elems  # union by id', '', 'def text():  # walk the tree from head;', '    # siblings: larger id first', '    return "".join(e.ch for e in walk() if not e.deleted)'], 'py', [1, 2, 3, 7]) : code('Index-based ops (broken without transformation)', ['# Ana: "cat" -> insert(1, "h") -> "chat"', '# Bob: "cat" -> delete(2)      -> "ca"', '', '# sync: replay the other side\'s ops as-is', '# Ana applies delete(2) to "chat" -> "cht"', '# Bob applies insert(1, "h") to "ca" -> "cha"', '', '# "cht" != "cha": indexes meant different', '# characters on each side'], 'py', [4, 5, 7, 8]),
        panel: st => { const X = st.tx || newText(); const t = r => X.mode === 'idx' ? r.str : rgaVisible(r.els).map(e => e.ch).join(''); return { title: X.mode === 'idx' ? 'Index ops' : 'RGA', rows: [{ k: 'Ana', v: '"' + t(X.r[0]) + '"' }, { k: 'Bob', v: '"' + t(X.r[1]) + '"' }, { k: 'Same?', v: t(X.r[0]) === t(X.r[1]) ? 'yes' : 'no', hl: true }, { k: 'Tombstones', v: X.mode === 'crdt' ? X.r[0].els.filter(e => e.del).length : '–' }], foot: 'Try: Ana types at position 1, Bob deletes the "t". Index ops diverge; RGA ids agree.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'CRDTs vs OT in the real world', tag: 'Deep dive',
        body: `<p><b>Operational transformation</b> (OT) is the older answer, used by <b>Google Docs</b>: keep index-based ops, but <b>transform</b> each incoming op against concurrent ones (shift an insert right if something was inserted before it). A central server orders ops. <b>CRDTs</b> need no server: <b>Automerge</b> and <b>Yjs</b> sync peer-to-peer.</p>
               <p>Pick two concurrent ops. Both paths of the diamond must meet.</p>`,
        note: ['In production', '<b>Figma</b> (2019) uses a server-authoritative scheme "inspired by CRDTs": last-writer-wins per object property. <b>Riak</b> 2.0 (2014) shipped counters, sets and maps as CRDTs. Redis Enterprise active-active uses CRDTs for multi-region writes.'],
        scene(api) {
          const st = api.st, Q = st.ot;
          const draw = () => {
            const base = 'cat', a = OPS[Q.a], b = OPS[Q.b];
            const a2 = Q.naive ? a : xform(a, b, true), b2 = Q.naive ? b : xform(b, a, false);
            const left1 = applyOp(base, a), left2 = applyOp(left1, b2), right1 = applyOp(base, b), right2 = applyOp(right1, a2);
            let s = '';
            const box = (x, y, str, cls) => R(x - 60, y - 20, 120, 40, cls, 10) + T(x, y + 7, '"' + str + '"', 'dsa-b', 'middle', 'style="font-size:17px"');
            s += box(340, 50, base, 'alt') + box(170, 175, left1, 'acc') + box(510, 175, right1, 'on') + box(170, 300, left2, left2 === right2 ? 'teal' : 'badsoft') + box(510, 300, right2, left2 === right2 ? 'teal' : 'badsoft');
            s += L(300, 70, 210, 155, 'acc', 'A') + L(380, 70, 470, 155, 'on', 'O') + L(170, 195, 170, 280, 'on', 'O') + L(510, 195, 510, 280, 'acc', 'A');
            s += T(230, 104, 'Ana: ' + a.lab, 'dsa-m', 'end', 'style="font-size:11px"') + T(450, 104, 'Bob: ' + b.lab, 'dsa-m', 'start', 'style="font-size:11px"');
            s += T(180, 232, Q.naive ? 'Bob\'s op, as-is:' : 'Bob\'s op, transformed:', 'dsa-s', 'start') + T(180, 248, opLab(b2), 'dsa-m', 'start', 'style="font-size:11px"') + T(500, 232, Q.naive ? 'Ana\'s op, as-is:' : 'Ana\'s op, transformed:', 'dsa-s', 'end') + T(500, 248, opLab(a2), 'dsa-m', 'end', 'style="font-size:11px"');
            s += T(170, 140, 'Ana\'s screen', 'dsa-s', 'middle') + T(510, 140, 'Bob\'s screen', 'dsa-s', 'middle');
            s += T(340, 360, left2 === right2 ? `✓ converged on "${left2}"` : `✗ diverged: "${left2}" vs "${right2}"`, left2 === right2 ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'middle', 'style="font-size:15px"');
            api.svg(SVG(W, 385, s));
          };
          bar(api, '<b style="font:700 12px var(--mono)">Ana</b>' + OPS.map((o, i) => btn('a' + i, o.sh, Q.a === i)).join('') + '<div style="flex-basis:100%;height:0"></div>' + '<b style="font:700 12px var(--mono)">Bob</b>' + OPS.map((o, i) => btn('b' + i, o.sh, Q.b === i)).join('') + btn('naive', Q.naive ? 'Transform: OFF' : 'Transform: ON', !Q.naive), (b, el, o) => {
            if (b === 'naive') { Q.naive = !Q.naive; el.textContent = Q.naive ? 'Transform: OFF' : 'Transform: ON'; el.classList.toggle('pri', !Q.naive); }
            else if (b[0] === 'a') { Q.a = +b.slice(1); setPri(o, '[data-b^=a]', x => x.dataset.b === b); }
            else if (b[0] === 'b') { Q.b = +b.slice(1); setPri(o, '[data-b^=b]', x => x.dataset.b === b); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.ot.naive ? code('Yjs: a CRDT document (JavaScript)', ['import * as Y from "yjs"', 'const ana = new Y.Doc(), bob = new Y.Doc()', 'ana.getText("t").insert(0, "cat")', 'Y.applyUpdate(bob, Y.encodeStateAsUpdate(ana))', '', 'ana.getText("t").insert(1, "h")     // offline', 'bob.getText("t").delete(2, 1)       // offline', '', '// exchange updates, any order, any number of times', 'Y.applyUpdate(bob, Y.encodeStateAsUpdate(ana))', 'Y.applyUpdate(ana, Y.encodeStateAsUpdate(bob))', 'ana.getText("t").toString()  // "cha" on both'], 'go', [9, 10, 11]) : code('OT transform for insert/delete', ['def transform(op, against):     # both made on the same base', '    if against.kind == "ins":', '        if against.pos < op.pos or (against.pos == op.pos and (op.kind == "del" or tie_break)):', '            op.pos += 1         # something was inserted before me', '    elif against.kind == "del":', '        if against.pos < op.pos:', '            op.pos -= 1         # something before me vanished', '        elif against.pos == op.pos and op.kind == "del":', '            return NOOP         # we deleted the same char', '    return op', '', '# must satisfy: apply(apply(s,a), T(b,a)) == apply(apply(s,b), T(a,b))'], 'py', [11]),
        panel: st => ({ title: 'CRDT vs OT', rows: [{ k: 'Ops', sub: 'OT', v: 'indexes + transform' }, { k: 'Ops', sub: 'CRDT', v: 'unique ids, merge' }, { k: 'Needs a central server?', sub: 'OT in practice', v: 'yes (orders ops)' }, { k: 'Works peer-to-peer / offline?', sub: 'CRDT', v: 'yes' }, { k: 'Cost', sub: 'CRDT', v: 'metadata per char, tombstones' }], foot: 'OT transform functions are notoriously hard to get right for rich text; many published ones were later shown to violate convergence in corner cases.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>CRDTs let replicas accept writes <b>independently</b> and merge <b>without coordination</b>. Design the state so merge is a <b>join</b> (commutative, associative, idempotent): counters use per-replica slots, sets use unique tags, registers use timestamps, text uses unique position ids.</p>
               <p>Sandbox: a shared shopping list. Next: when nodes <a href="#/byzantine">lie</a>.</p>`,
        scene(api) { playScene(api, 'pD', { types: ['or', 'pn', 'lww'] }); },
        panel: playPanel('pD'),
        quiz: [
          { q: 'Why does a G-Counter merge with max per slot instead of adding the slots?', o: ['Max is faster', 'Max is idempotent, so a state received twice is not double-counted', 'Adding would overflow', 'It doesn\'t matter'], a: 1, why: 'Gossip duplicates messages; merge(a, a) must equal a.' },
          { q: 'In an OR-Set, A removes "milk" while B concurrently adds "milk". After merging?', o: ['milk is gone', 'milk is present (add wins)', 'the merge fails', 'it depends on timestamps'], a: 1, why: 'A\'s remove only covered the tags it had seen; B\'s new tag survives.' },
          { q: 'Why do index-based text edits diverge without OT or a CRDT?', o: ['Indexes are too large', 'A concurrent edit shifts positions, so the same index names different characters on each replica', 'Unicode', 'Network latency'], a: 1, why: 'CRDTs use permanent ids; OT transforms indexes.' },
        ],
      },
    ],
  });
})();
