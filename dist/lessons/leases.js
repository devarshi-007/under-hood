// Lesson · Leader Election, Leases & Fencing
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
  const CA = '#16867d', CB = '#c97d06', CC = '#4f6fd8', CD = '#c43d70';
  const NCOL = [CA, CB, CC, CD, '#7a5af5'];
  const band = (x, y, w, h, col, op = 0.85) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="5" style="fill:${col};opacity:${op}"/>`;

  // ═════════ step 1: two writers ═════════
  function newRmw() { return { net: Net(), x: 0, done: 0, todo: [0, 0], log: [], lost: 0, single: false }; }

  // ═════════ step 2: a lease timeline (real lease logic, simulated seconds) ═════════
  const TTL = 10;
  function newLease(R0 = 3) {
    return { t: 0, R: R0, owner: 0, exp: TTL, nodes: [{ id: 0, holds: true, next: R0, stepped: 0 }, { id: 1, holds: false, next: 2, stepped: 0 }], blipTill: -1, ev: [], spans: [{ o: 0, a: 0, b: null }], changes: 0 };
  }
  function leaseTick(S, dt) {
    S.t += dt; const ok = S.t >= S.blipTill;
    if (S.owner !== null && S.t >= S.exp) { S.spans[S.spans.length - 1].b = S.exp; S.ev.push({ t: S.exp, k: 'exp', n: S.owner }); S.owner = null; }
    S.nodes.forEach(nd => {
      if (nd.holds && S.t >= S.exp) { nd.holds = false; nd.next = S.t + 2; }   // holder notices its own lease is gone
      if (S.t < nd.next) return;
      if (nd.holds) {    // renew
        if (!ok && nd.id === 0 || (!ok && S.blipAll)) { S.ev.push({ t: S.t, k: 'drop', n: nd.id }); }
        else if (S.owner === nd.id) { S.exp = S.t + TTL; S.ev.push({ t: S.t, k: 'renew', n: nd.id }); }
        else { nd.holds = false; S.ev.push({ t: S.t, k: 'deny', n: nd.id }); }
        nd.next = S.t + S.R;
      } else {           // try to acquire every 2 s
        if (!ok && nd.id === 0) { nd.next = S.t + 2; return; }
        if (S.owner === null) { S.owner = nd.id; S.exp = S.t + TTL; nd.holds = true; S.spans.push({ o: nd.id, a: S.t, b: null }); S.changes++; S.ev.push({ t: S.t, k: 'acq', n: nd.id }); nd.next = S.t + S.R; }
        else nd.next = S.t + 2;
      }
    });
    S.ev = S.ev.filter(e => e.t > S.t - 40); S.spans = S.spans.filter(s => s.b === null || s.b > S.t - 40);
  }

  // ═════════ steps 3, 4, 7: the zombie scenario (Kleppmann 2016) ═════════
  function zombie(P, fence) {
    // returns the event list for a GC pause of P seconds
    const E = [], wake = 2 + P, l1 = [0.8, 10.8];
    E.push({ t: 0, a: 'c1', b: 'lk', arr: 0.8 }, { t: 0.8, a: 'lk', b: 'c1', arr: 1.6 }, { t: 1.8, a: 'c1', b: 'c1', lab: 'lease valid? yes' });
    const out = { E, l1, l2: null, pause: [2, wake], writes: [] };
    let c2acq = 11.5;
    const c1w = wake + 0.3;
    if (c1w < l1[1]) { E.push({ t: c1w, a: 'c1', b: 'st', lab: 'write v1 (33)', arr: c1w + 0.6, who: 1, tok: 33 }); E.push({ t: c1w + 1, a: 'c1', b: 'lk', arr: c1w + 1.6 }); c2acq = Math.max(11.5, c1w + 2); out.l1 = [0.8, c1w + 1.6]; }
    E.push({ t: c2acq, a: 'c2', b: 'lk', arr: c2acq + 0.8 }, { t: c2acq + 0.8, a: 'lk', b: 'c2', arr: c2acq + 1.6 });
    out.l2 = [c2acq + 0.8, c2acq + 10.8];
    E.push({ t: c2acq + 1.6, a: 'c2', b: 'st', lab: 'write v2 (34)', arr: c2acq + 2.2, who: 2, tok: 34 });
    if (c1w >= l1[1]) E.push({ t: c1w, a: 'c1', b: 'st', lab: 'write v1 (33)', arr: c1w + 0.6, who: 1, tok: 33, zombie: true });
    // storage outcome, in arrival order
    let max = 0, file = 'v0';
    E.filter(e => e.b === 'st').sort((a, b) => a.arr - b.arr).forEach(e => {
      const rej = fence && e.tok < max; if (!rej) { max = Math.max(max, e.tok); file = e.who === 1 ? 'v1' : 'v2'; }
      out.writes.push({ ...e, rej, file });
    });
    out.final = file; out.corrupt = !fence && out.writes.some(w => w.zombie && !w.rej) && out.writes[out.writes.length - 1].zombie;
    out.end = Math.max(...E.map(e => (e.arr || e.t))) + 2;
    return out;
  }
  function zombieScene(api, key, cfg) {
    const st = api.st; if (!st[key]) st[key] = { t: 0, play: true, P: 15, fence: cfg.fence };
    const Z = st[key];
    const LY = { c1: 80, lk: 160, c2: 240, st: 320 }, X0 = 120, X1 = 650, TMAX = 28, tx = t => X0 + (X1 - X0) * Math.min(t, TMAX) / TMAX;
    const draw = () => {
      const sc = zombie(Z.P, Z.fence), t = Z.t; let s = '';
      [['c1', 'Client 1'], ['lk', 'Lock service'], ['c2', 'Client 2'], ['st', 'Storage']].forEach(([k, n]) => { s += T(X0 - 12, LY[k] + 4, n, 'dsa-b', 'end', 'style="font-size:12.5px"') + L(X0, LY[k], X1, LY[k], 'thin'); });
      for (let k = 0; k <= TMAX; k += 5) s += T(tx(k), 368, k + ' s', 'dsa-s', 'middle') + L(tx(k), 362, tx(k), 356, 'thin');
      // leases on the lock-service lane
      const lb = (l, col, lab) => { if (t < l[0]) return ''; return band(tx(l[0]), LY.lk - 22, tx(Math.min(t, l[1])) - tx(l[0]), 12, col) + T(tx(l[0]) + 4, LY.lk - 26, lab, 'dsa-s', 'start', 'style="font-size:10px"'); };
      s += lb(sc.l1, CA, 'lease → C1 (token 33)'); if (sc.l2) s += lb(sc.l2, CB, 'lease → C2 (token 34)');
      if (t > 10.8 && sc.l1[1] >= 10.7) s += T(tx(10.8) - 4, LY.lk + 20, 'C1\'s lease expired', 'dsa-s dsa-bad', 'end');
      // GC pause
      if (t > sc.pause[0]) { const w = tx(Math.min(t, sc.pause[1])) - tx(sc.pause[0]); s += `<rect x="${tx(sc.pause[0])}" y="${LY.c1 - 12}" width="${w}" height="24" rx="5" style="fill:var(--bad);opacity:.18;stroke:var(--bad);stroke-dasharray:4 3"/>` + (w > 90 ? T(tx(sc.pause[0]) + w / 2, LY.c1 + 4, t < sc.pause[1] ? '⏸ GC pause… (thinks it still holds the lease)' : '⏸ stop-the-world GC pause', 'dsa-m dsa-bad', 'middle', 'style="font-size:10.5px"') : ''); }
      // messages
      sc.E.forEach(e => {
        if (t < e.t) return;
        const x1 = tx(e.t), y1 = LY[e.a];
        if (e.a === e.b) { s += C(x1, y1, 5, 'dsa-msg acc') + T(x1 - 4, y1 - 12, e.lab, 'dsa-s', 'start', 'style="font-size:10px"'); return; }
        const ta = e.arr || e.t + 0.5, f = Math.min(1, (t - e.t) / (ta - e.t)), x2 = tx(e.t + (ta - e.t) * f), y2 = y1 + (LY[e.b] - y1) * f;
        const w = e.b === 'st' ? sc.writes.find(q => q.t === e.t && q.who === e.who) : null;
        const cls = w && f >= 1 ? (w.rej ? 'bad' : w.zombie ? 'bad' : 'acc') : '';
        s += L(x1, y1, x2, y2, cls || 'ink', f >= 1 ? (cls === 'bad' ? 'B' : cls === 'acc' ? 'A' : 'K') : '');
        if (f >= 1 && e.lab) { const mx = (x1 + x2) / 2 + 6, my = (y1 + y2) / 2; s += T(mx, my, e.lab, 'dsa-s', 'start', 'style="font-size:10px"'); }
      });
      // storage results
      let file = 'v0'; sc.writes.forEach(w => { if (t >= w.arr) { const x = tx(w.arr); if (w.rej) s += `<g>${C(x, LY.st, 11, 'dsa-msg bad')}${T(x, LY.st + 4, '✕', 'dsa-wb', 'middle')}</g>` + T(x, LY.st + 26, 'rejected: 33 < 34', 'dsa-m dsa-bad', 'middle', 'style="font-size:10.5px"'); else { file = w.file; s += `<g>${R(x - 15, LY.st - 11, 30, 22, w.zombie ? 'bad' : 'teal', 5)}${T(x, LY.st + 4, w.file, 'dsa-w', 'middle', 'style="font-size:11px"')}</g>`; } } });
      s += R(560, 20, 110, 36, file === 'v1' && t > (sc.writes.find(w => w.zombie) || { arr: 99 }).arr && !Z.fence ? 'badsoft' : 'alt', 8) + T(615, 36, 'file holds', 'dsa-s', 'middle') + T(615, 50, file, 'dsa-b', 'middle', 'style="font-size:12px"');
      s += L(tx(t), 40, tx(t), 356, 'on');
      const zw = sc.writes.find(w => w.zombie);
      const msg = t < sc.end - 1.5 ? `t = ${t.toFixed(1)} s` : !zw ? '✓ pause was short: C1 wrote while its lease was valid' : zw.rej ? '✓ fencing: the zombie\'s stale write was rejected, file keeps v2' : sc.corrupt ? '✗ zombie write: C2\'s v2 overwritten by stale v1' : '⚠ C1 wrote after its lease expired; C2\'s write just happened to land later';
      s += T(340, 395, msg, msg[0] === '✗' ? 'dsa-b dsa-bad' : msg[0] === '✓' ? 'dsa-b dsa-acc' : 'dsa-m', 'middle');
      api.svg(SVG(W, 410, s));
    };
    let toasted = false;
    const lp = loop(api, dt => {
      if (Z.play) { const end = zombie(Z.P, Z.fence).end; Z.t = Math.min(end, Z.t + dt * 0.0035); if (Z.t >= end) { Z.play = false; const o = document.querySelector('#overlay [data-b=play]'); if (o) o.textContent = '▶ Replay'; api.refresh(); if (!toasted) { toasted = true; const sc = zombie(Z.P, Z.fence); if (sc.corrupt) api.toast('A paused node woke up as a <b>zombie leader</b>'); else if (sc.writes.some(w => w.rej)) api.toast('Storage <b>fenced off</b> the zombie'); } } }
      const sl = document.querySelector('#overlay [data-s=t]'); if (sl && Z.play) { sl.value = Z.t; const lb = sl.parentElement.querySelector('b'); if (lb) lb.textContent = Z.t.toFixed(0) + 's'; }
      draw();
    });
    bar(api, btn('play', Z.play ? '⏸ Pause' : '▶ Replay', true) + sld('t', 'time', 0, 28, Z.t, 0.1, v => v.toFixed(0) + 's', 'sm') + sld('P', 'GC pause', 2, 20, Z.P, 1, v => v + 's', 'sm') + (cfg.toggle ? btn('fence', Z.fence ? 'Fencing: ON' : 'Fencing: OFF', Z.fence) : ''), (b, el) => {
      if (b === 'play') { if (!Z.play && Z.t >= zombie(Z.P, Z.fence).end - 0.01) Z.t = 0; Z.play = !Z.play; toasted = false; el.textContent = Z.play ? '⏸ Pause' : '▶ Play'; }
      if (b === 't') { Z.t = +el.value; Z.play = false; const p = el.closest('.overlay').querySelector('[data-b=play]'); if (p) p.textContent = '▶ Play'; }
      if (b === 'P') { Z.P = +el.value; Z.t = 0; Z.play = true; toasted = false; }
      if (b === 'fence') { Z.fence = !Z.fence; el.textContent = Z.fence ? 'Fencing: ON' : 'Fencing: OFF'; el.classList.toggle('pri', Z.fence); Z.t = 0; Z.play = true; toasted = false; }
      api.refresh();
    });
    lp.start();
  }
  const zPanel = key => st => { const Z = st[key]; if (!Z) return { title: '', rows: [] }; const sc = zombie(Z.P, Z.fence), zw = sc.writes.find(w => w.zombie); return { title: Z.fence ? 'With fencing tokens' : 'Without fencing', rows: [{ k: 'GC pause', v: Z.P + ' s' }, { k: 'Lease TTL', v: '10 s' }, { k: 'C1 wakes at', v: (2 + Z.P).toFixed(1) + ' s' }, { k: 'Zombie write?', v: zw ? 'yes' : 'no' }, { k: 'Storage max token', v: Z.fence ? Math.max(...sc.writes.filter(w => !w.rej).map(w => w.tok)) : 'not tracked' }, { k: 'Final file', v: sc.final + (sc.corrupt ? '  (stale!)' : ''), hl: true }], foot: 'Pauses this long are real: JVM full GCs, VM live migration, a swapped-out process or a SIGSTOP can freeze a node for seconds.' }; };

  // ═════════ step 5: ZooKeeper election recipe ═════════
  function newZk() { const Z = { t: 0, seq: 0, nodes: [], znodes: [], log: [], timeout: 4 }; for (let i = 0; i < 4; i++) zkJoin(Z, i); return Z; }
  function zkJoin(Z, i) { Z.seq++; const nd = Z.nodes[i] || (Z.nodes[i] = { id: i }); nd.down = false; nd.seq = Z.seq; nd.expAt = null; Z.znodes.push({ seq: Z.seq, owner: i }); zkLog(Z, `N${i + 1} create -e -s /election/n_ → n_${String(Z.seq).padStart(10, '0')}`); }
  const zkLog = (Z, s) => { Z.log.push(s); if (Z.log.length > 30) Z.log.shift(); };
  const zkLeader = Z => Z.znodes.length ? Z.znodes.reduce((a, b) => a.seq < b.seq ? a : b) : null;

  // ═════════ step 6: Redlock ═════════
  function newRl() { return { t: 0, nodes: [0, 1, 2, 3, 4].map(i => ({ id: i, owner: null, exp: 0, skew: 0 })), cut: true, c: [{ has: false, got: [] }, { has: false, got: [] }], log: [], msgs: [] }; }

  Course.register({
    id: 'leases',
    state: () => ({ rmw: null, ls: null, zA: null, zB: null, zC: null, zk: null, rl: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why one leader?', tag: 'Concept',
        body: `<p>Many systems need a <b>single writer</b>: one node that decides the order of updates. Two nodes doing <b>read → modify → write</b> on shared data at once overwrite each other: <b>lost updates</b>.</p>
               <p>Run 5 increments on each node with two leaders, then with one leader that serializes everything.</p>`,
        note: ['Where you meet this', 'The Raft leader, the Kafka partition leader, the primary database, the one cron runner in a fleet, the active scheduler in Kubernetes: all are "exactly one node at a time" roles. <a href="#/raft">Raft</a> elects one; this lesson is about keeping it <b>exactly</b> one.'],
        scene(api) {
          const st = api.st; if (!st.rmw) st.rmw = newRmw(); const S = st.rmw;
          const P = [[120, 120], [560, 120], [340, 300]];
          const lg = s => { S.log.push(s); if (S.log.length > 30) S.log.shift(); };
          const startOne = i => { const who = S.single ? 0 : i; S.net.send(who, 2, 'rd', { n: who }, 350 + Math.random() * 500); };
          const draw = () => {
            let s = L(...P[0], ...P[2], 'thin') + L(...P[1], ...P[2], 'thin');
            if (S.single) s += L(...P[1], ...P[0], 'dash') + T(340, 108, 'B forwards its work to the leader A', 'dsa-s', 'middle');
            s += S.net.draw(P, m => m.kind === 'rd' ? '' : m.kind === 'val' ? 'blue' : m.kind === 'wr' ? 'pink' : 'acc', 7);
            S.net.msgs.forEach(m => { if (m.dead) return; const f = Math.min(1, (S.net.t - m.t0) / (m.t1 - m.t0)); const x = P[m.a][0] + (P[m.b][0] - P[m.a][0]) * f, y = P[m.a][1] + (P[m.b][1] - P[m.a][1]) * f; const lab = m.kind === 'val' ? 'x=' + m.data.v : m.kind === 'wr' ? 'set ' + m.data.v : ''; if (lab) s += T(x + 10, y - 8, lab, 'dsa-m', 'start', 'style="font-size:11px"'); });
            [0, 1].forEach(i => { const lead = S.single ? i === 0 : true; s += `${C(P[i][0], P[i][1], 38, 'dsa-n ' + (lead ? 'lead' : 'down'))}${T(P[i][0], P[i][1] - 2, 'Node ' + 'AB'[i], lead ? 'dsa-wb' : 'dsa-b', 'middle')}${T(P[i][0], P[i][1] + 15, lead ? 'leader' : 'follower', lead ? 'dsa-w' : 'dsa-s', 'middle', 'style="font-size:10px"')}`; s += T(P[i][0], P[i][1] + 58, `${S.todo[i]} to go`, 'dsa-s', 'middle'); });
            s += R(P[2][0] - 70, P[2][1] - 40, 140, 80, 'ink', 12) + T(P[2][0], P[2][1] - 12, 'storage', 'dsa-w', 'middle') + T(P[2][0], P[2][1] + 18, 'x = ' + S.x, 'dsa-wb', 'middle', 'style="font-size:20px"');
            s += T(70, 360, `increments done: ${S.done}`, 'dsa-m') + T(610, 360, `lost updates: ${S.done - S.x}`, S.done > S.x ? 'dsa-m dsa-bad' : 'dsa-m', 'end');
            api.svg(SVG(W, 390, s));
          };
          const lp = loop(api, dt => {
            S.net.step(dt, m => {
              if (m.kind === 'rd') S.net.send(2, m.a, 'val', { v: S.x }, 350 + Math.random() * 500);
              else if (m.kind === 'val') S.net.send(m.b, 2, 'wr', { v: m.data.v + 1 }, 350 + Math.random() * 500);
              else if (m.kind === 'wr') { S.x = m.data.v; S.net.send(2, m.a, 'ack', {}, 300); }
              else if (m.kind === 'ack') {
                S.done++; const i = m.b;
                if (S.single) { const k = S.todo[0] ? 0 : 1; if (S.todo[0] + S.todo[1] > 0) { S.todo[S.todo[0] ? 0 : 1]--; startOne(0); } }
                else if (S.todo[i] > 0) { S.todo[i]--; startOne(i); }
                api.refresh();
                if (!S.net.msgs.some(q => !q.dead) && S.todo[0] + S.todo[1] === 0 && S.done > S.x) api.toast(`${S.done - S.x} increments <b>lost</b>: both read the same old x`);
              }
            });
            draw();
          });
          bar(api, btn('two', 'Two leaders', !S.single) + btn('one', 'One leader', S.single) + btn('go', '▶ 5 increments each', true), (b, el, o) => {
            if (b === 'two' || b === 'one') { const keep = b === 'one'; st.rmw = newRmw(); Object.assign(S, st.rmw); st.rmw = S; S.single = keep; setPri(o, '[data-b=two],[data-b=one]', x => x.dataset.b === b); }
            if (b === 'go' && !S.net.msgs.length) { S.x = 0; S.done = 0; if (S.single) { S.todo = [4, 5]; startOne(0); } else { S.todo = [4, 4]; startOne(0); startOne(1); } }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Read-modify-write (each node runs this)', ['def increment():', '    x = storage.get("x")      # read', '    # ...the other node may read the same x now', '    storage.put("x", x + 1)   # write', '', '# two writers: A reads 3, B reads 3,', '# both write 4 -> one increment vanishes', '', '# one leader: every increment goes through', '# a single node, one at a time'], 'py', st.rmw && st.rmw.single ? [8, 9] : [1, 2, 3]),
        panel: st => { const S = st.rmw || newRmw(); return { title: S.single ? 'Single leader' : 'Two leaders', rows: [{ k: 'Increments done', v: S.done }, { k: 'Storage says x =', v: S.x }, { k: 'Lost updates', v: S.done - S.x, hl: true }], foot: 'A single writer is simple and correct, until you have to decide who it is and the old one won\'t let go.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'A lease: a lock with a timer', tag: 'Play',
        body: `<p>A plain lock is dangerous: if its holder crashes, nobody can ever take it. A <b>lease</b> is a lock that <b>expires</b> after a TTL (here 10 s). The leader keeps it by <b>renewing</b> well before expiry; if it dies or gets cut off, the lease runs out and a standby takes over.</p>
               <p>Change the renew interval. Cause a network blip.</p>`,
        note: ['Rule of thumb', 'Renew at about <b>a third of the TTL</b>. Renew too late and one slow request or GC pause loses the lease; renew too often and you hammer the lock service.'],
        scene(api) {
          const st = api.st; if (!st.ls) { st.ls = newLease(3); for (let i = 0; i < 250; i++) leaseTick(st.ls, 0.1); } const S = st.ls;
          const X0 = 110, X1 = 650, NOW = 470, WIN = 28, tx = t => NOW - (S.t - t) * (NOW - X0) / WIN, LY = [190, 270];
          const draw = () => {
            let s = '';
            s += T(X0 - 12, 104, 'lock service', 'dsa-b', 'end', 'style="font-size:12px"') + T(X0 - 12, 120, 'lease owner', 'dsa-s', 'end') + L(X0, 110, X1, 110, 'thin');
            S.spans.forEach(sp => { const a = Math.max(X0, tx(sp.a)), b = tx(sp.b === null ? S.t : sp.b); if (b > X0) s += band(a, 100, b - a, 20, NCOL[sp.o]) + (b - a > 60 ? T(a + 6, 114, 'node ' + 'AB'[sp.o], 'dsa-w', 'start', 'style="font-size:10.5px"') : ''); });
            if (S.owner !== null) s += `<rect x="${tx(S.t)}" y="100" width="${Math.max(0, tx(S.exp) - tx(S.t))}" height="20" rx="5" style="fill:none;stroke:${NCOL[S.owner]};stroke-dasharray:4 3"/>`;
            [0, 1].forEach(i => { const nd = S.nodes[i]; s += T(X0 - 12, LY[i] + 4, 'Node ' + 'AB'[i], 'dsa-b', 'end') + T(X0 - 12, LY[i] + 20, nd.holds ? 'leader' : 'standby', nd.holds ? 'dsa-s dsa-acc' : 'dsa-s', 'end') + L(X0, LY[i], X1, LY[i], 'thin'); });
            S.ev.forEach(e => { const x = tx(e.t); if (x < X0 || x > NOW + 1) return; const y = LY[e.n];
              if (e.k === 'renew') s += C(x, y, 5, 'dsa-msg acc') + L(x, y - 6, x, 124, 'thin');
              else if (e.k === 'drop') s += T(x, y + 4, '✕', 'dsa-b dsa-bad', 'middle');
              else if (e.k === 'acq') s += C(x, y, 8, 'dsa-msg') + L(x, y - 8, x, 124, 'on') + T(x, y + 24, 'acquire', 'dsa-s', 'middle');
              else if (e.k === 'deny') s += T(x, y + 4, '⛔', '', 'middle') + T(x, y + 24, 'denied', 'dsa-s dsa-bad', 'middle');
              else if (e.k === 'exp') s += L(x, 96, x, 124, 'bad') + T(x, 90, 'expired', 'dsa-s dsa-bad', 'middle');
            });
            if (S.t < S.blipTill) s += `<rect x="${X0}" y="${LY[0] - 18}" width="${NOW - X0}" height="36" style="fill:var(--bad);opacity:.08"/>` + T(NOW - 6, LY[0] - 22, `network blip: A's renewals lost (${(S.blipTill - S.t).toFixed(1)} s)`, 'dsa-s dsa-bad', 'end');
            s += L(NOW, 80, NOW, 300, 'on') + T(NOW, 76, 'now', 'dsa-s', 'middle') + T((NOW + X1) / 2, 140, 'future: lease runs until here', 'dsa-s', 'middle', 'style="font-size:10px"');
            const left = S.owner === null ? 0 : S.exp - S.t;
            s += R(150, 320, 380, 44, S.owner === null ? 'badsoft' : 'alt', 10) + T(340, 347, S.owner === null ? 'no leader! the lease is free' : `node ${'AB'[S.owner]} holds the lease · expires in ${left.toFixed(1)} s`, 'dsa-b', 'middle');
            s += R(150, 368, 380 * Math.max(0, left) / TTL, 6, left < 3 ? 'bad' : 'teal', 3);
            s += T(X0, 60, `TTL ${TTL} s · renew every ${S.R} s · leadership changes: ${S.changes}`, 'dsa-m');
            api.svg(SVG(W, 390, s));
          };
          const lp = loop(api, dt => { leaseTick(S, dt * 0.0025); if (((S.fr = (S.fr || 0) + 1) % 20) === 0) api.refresh(); draw(); });
          bar(api, sld('R', 'renew every', 1, 14, S.R, 1, v => v + ' s') + btn('blip', '⚡ Blip 6 s', true) + btn('long', '⚡ Outage 14 s') + btn('reset', 'Reset'), (b, el) => {
            if (b === 'R') S.R = +el.value;
            if (b === 'blip') S.blipTill = S.t + 6;
            if (b === 'long') S.blipTill = S.t + 14;
            if (b === 'reset') { const R0 = S.R; Object.assign(S, newLease(R0)); for (let i = 0; i < 250; i++) leaseTick(S, 0.1); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('A lease in etcd (shell)', ['$ etcdctl lease grant 10', 'lease 694d77aa9e38260f granted with TTL(10s)', '', '$ etcdctl put --lease=694d77aa9e38260f /service/leader node-A', 'OK', '', `$ etcdctl lease keep-alive 694d77aa9e38260f   # renews ~every ${st.ls ? st.ls.R : 3}s`, 'lease 694d77aa9e38260f keepalived with TTL(10)', '', '# no keep-alive for 10 s -> lease revoked,', '# /service/leader is deleted automatically'], 'sh', st.ls && st.ls.owner === null ? [9, 10] : [6, 7]),
        panel: st => { const S = st.ls || newLease(); return { title: 'Lease state', rows: [{ k: 'Owner', v: S.owner === null ? 'none' : 'node ' + 'AB'[S.owner], hl: true }, { k: 'Expires in', v: S.owner === null ? '–' : (S.exp - S.t).toFixed(1) + ' s' }, { k: 'Renew interval', v: S.R + ' s' + (S.R >= TTL ? '  (≥ TTL: will lapse!)' : '') }, { k: 'Leadership changes', v: S.changes }], foot: 'A blip shorter than <b>TTL − renew interval</b> is survived without anyone noticing.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The zombie leader', tag: 'Play',
        body: `<p>Leases have a nasty hole. Client 1 checks "do I hold the lease? yes", then freezes in a long <b>garbage-collection pause</b>. Its lease expires; Client 2 gets it and writes. Client 1 wakes, still believing it is leader, and writes <b>stale</b> data: a <b>zombie</b>.</p>
               <p>Replay it. Drag the GC pause below 8 s and the danger disappears.</p>`,
        note: ['Checking is not enough', 'Any check like <code>if lease.valid()</code> can be stale by the time the next line runs. The process can\'t notice its own pause; only someone <b>outside</b> it can reject the late write.'],
        scene(api) { zombieScene(api, 'zA', { fence: false, toggle: false }); },
        code: st => code('Client 1 (looks correct!)', ['lease = locks.acquire("file", ttl=10)', 'while True:', '    if lease.is_valid():        # yes, at t = 1.8 s', '        # ── stop-the-world GC pause here ──', `        # (${st.zA ? st.zA.P : 15} s later, lease long expired)`, '        data = compute()', '        storage.write("file", data)   # zombie write', '        break'], 'py', st.zA && st.zA.t > 2 && st.zA.t < 2 + st.zA.P ? [3, 4] : st.zA && st.zA.t >= 2 + st.zA.P ? [6] : [0, 2]),
        panel: zPanel('zA'),
      },
      // 4 ─────────────────────────────
      {
        title: 'Fencing tokens', tag: 'Play',
        body: `<p>The fix: every time the lock service grants a lease it also hands out a <b>fencing token</b>, a number that only ever grows (33, then 34). Clients attach it to every write. The <b>storage remembers the highest token</b> it has seen and rejects anything lower.</p>
               <p>Turn fencing on and replay: the zombie's write bounces.</p>`,
        note: ['Real tokens', 'ZooKeeper\'s <code>zxid</code> or znode version, and etcd\'s key <code>revision</code>, increase monotonically and work as fencing tokens. The catch: the <b>storage</b> must check them. That\'s the part most systems forget.'],
        scene(api) { zombieScene(api, 'zB', { fence: true, toggle: true }); },
        code: st => code('Storage enforces the token', ['max_token = {}', '', 'def write(key, data, token):', '    if token < max_token.get(key, 0):', '        raise Rejected("stale token")   # zombie!', '    max_token[key] = token', '    store(key, data)', '', '# client: storage.write("file", data, lease.token)'], 'py', st.zB && st.zB.fence ? (zombie(st.zB.P, true).writes.some(w => w.rej && st.zB.t >= w.arr) ? [3, 4] : [5, 6]) : [6]),
        panel: zPanel('zB'),
      },
      // 5 ─────────────────────────────
      {
        title: 'Electing a leader with ZooKeeper / etcd', tag: 'Play',
        body: `<p>Don't build leases yourself: use a <b>coordination service</b> (ZooKeeper, etcd, Consul), which is itself replicated with consensus. The classic ZooKeeper recipe: each candidate creates an <b>ephemeral sequential</b> node; the <b>lowest number leads</b>; everyone else <b>watches</b> the node just before theirs.</p>
               <p>Click a node to crash it. Its session expires and the next in line takes over.</p>`,
        note: ['Why watch only your predecessor?', 'If everyone watched the leader, one crash would wake every candidate at once (the <b>herd effect</b>). Watching only the predecessor wakes exactly one node.'],
        scene(api) {
          const st = api.st; if (!st.zk) st.zk = newZk(); const Z = st.zk;
          const NP = i => [90, 75 + i * 85];
          const draw = () => {
            let s = '';
            const ld = zkLeader(Z);
            Z.nodes.forEach((nd, i) => {
              const [x, y] = NP(i), lead = ld && ld.owner === i && !nd.down;
              if (nd.down && nd.expAt !== null) { const f = Math.max(0, (nd.expAt - Z.t) / Z.timeout), c = 2 * Math.PI * 36; s += `<circle cx="${x}" cy="${y}" r="36" fill="none" stroke="var(--bad)" stroke-width="4" stroke-dasharray="${(f * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`; }
              if (lead) s += `<circle cx="${x}" cy="${y}" r="37" fill="none" stroke="var(--accent)" stroke-width="3" class="dsa-blink"/>`;
              s += `<g data-id="n${i}">${C(x, y, 30, 'dsa-n ' + (nd.down ? 'down' : lead ? 'lead' : ''))}${T(x, y - 1, 'N' + (i + 1), lead ? 'dsa-wb' : 'dsa-b', 'middle')}${T(x, y + 14, nd.down ? (nd.expAt !== null ? 'session…' : 'down') : lead ? 'LEADER' : 'standby', lead ? 'dsa-w' : 'dsa-s', 'middle', 'style="font-size:9.5px"')}</g>`;
            });
            s += R(220, 30, 430, 330, 'alt', 14) + T(240, 54, 'ZooKeeper ensemble (3 servers, Zab consensus)', 'dsa-b', 'start', 'style="font-size:12.5px"') + T(240, 80, '/election', 'dsa-m');
            const zs = [...Z.znodes].sort((a, b) => a.seq - b.seq);
            zs.forEach((z, k) => {
              const y = 96 + k * 46, isL = k === 0;
              s += `<g>${R(260, y, 230, 34, isL ? 'teal' : '', 7)}${T(272, y + 15, 'n_' + String(z.seq).padStart(10, '0'), isL ? 'dsa-w' : 'dsa-m', 'start', 'style="font-size:11px"')}${T(272, y + 28, `ephemeral · owner N${z.owner + 1}`, isL ? 'dsa-w' : 'dsa-s', 'start', 'style="font-size:9.5px"')}</g>`;
              const [nx, ny] = NP(z.owner); s += L(nx + 32, ny, 258, y + 17, 'thin');
              if (k > 0) s += `<path d="M 492 ${y + 17} C 540 ${y + 17}, 540 ${y - 29}, 494 ${y - 29}" class="dsa-l acc" marker-end="url(#dsa-aA)"/>` + T(545, y - 2, 'watches', 'dsa-s', 'start', 'style="font-size:10px"');
              if (isL) s += T(600, y + 22, 'lowest → leader', 'dsa-s dsa-acc', 'middle', 'style="font-size:10.5px"');
            });
            if (!zs.length) s += T(375, 130, '(no candidates)', 'dsa-s', 'middle');
            s += T(340, 395, Z.log[Z.log.length - 1] || '', 'dsa-m', 'middle', 'style="font-size:11.5px"');
            api.svg(SVG(W, 410, s));
          };
          const crash = i => { const nd = Z.nodes[i]; if (nd.down) { zkJoin(Z, i); } else { nd.down = true; nd.expAt = Z.t + Z.timeout; zkLog(Z, `N${i + 1} crashed: ZooKeeper waits for its session timeout (${Z.timeout} s)`); } api.refresh(); };
          const lp = loop(api, dt => {
            Z.t += dt * 0.0012;
            Z.nodes.forEach((nd, i) => {
              if (nd.down && nd.expAt !== null && Z.t >= nd.expAt) {
                nd.expAt = null; const before = zkLeader(Z); Z.znodes = Z.znodes.filter(z => z.owner !== i || z.seq !== nd.seq);
                const after = zkLeader(Z);
                zkLog(Z, `session of N${i + 1} expired → its ephemeral node deleted` + (before && after && before.seq !== after.seq ? `; N${after.owner + 1} is now lowest → LEADER (token ${after.seq})` : ''));
                if (before && after && before.seq !== after.seq) api.toast(`N${after.owner + 1} saw its watch fire and <b>took over</b>`);
                api.refresh();
              }
            });
            draw();
          });
          onClick(api, id => crash(+id.slice(1)));
          bar(api, btn('crashL', '💀 Crash the leader', true) + btn('restart', 'Restart crashed') + sld('to', 'session timeout', 1, 8, Z.timeout, 1, v => v + ' s', 'sm'), (b, el) => {
            if (b === 'crashL') { const l = zkLeader(Z); if (l && !Z.nodes[l.owner].down) crash(l.owner); }
            if (b === 'restart') Z.nodes.forEach((nd, i) => { if (nd.down) { if (nd.expAt !== null) { Z.znodes = Z.znodes.filter(z => !(z.owner === i && z.seq === nd.seq)); } zkJoin(Z, i); } });
            if (b === 'to') Z.timeout = +el.value;
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Election, two ways', ['# ZooKeeper recipe', 'me = zk.create("/election/n_", ephemeral=True, sequence=True)', 'while True:', '    kids = sorted(zk.get_children("/election"))', '    if me.endswith(kids[0]): become_leader(); break', '    prev = kids[kids.index(basename(me)) - 1]', '    zk.exists("/election/" + prev, watch=wake_me)', '    wait()', '', '// etcd (Go, client/v3/concurrency)', 's, _ := concurrency.NewSession(cli, concurrency.WithTTL(5))', 'e := concurrency.NewElection(s, "/election")', 'e.Campaign(ctx, "node-2")  // blocks until leader', '// leader key\'s revision works as a fencing token'], 'py', st.zk && /LEADER/.test(st.zk.log[st.zk.log.length - 1] || '') ? [3, 4] : [5, 6, 7]),
        panel: st => { const Z = st.zk || newZk(), l = zkLeader(Z); return { title: 'Election state', rows: [{ k: 'Leader', v: l ? 'N' + (l.owner + 1) : 'none', hl: true }, { k: 'Leader\'s sequence no.', sub: 'usable as a fencing token', v: l ? l.seq : '–' }, { k: 'Candidates queued', v: Z.znodes.length }, { k: 'Session timeout', v: Z.timeout + ' s' }], foot: 'Notice the gap: between a crash and its session expiry there is <b>no</b> leader. Shorter timeouts fail over faster but misfire on slow nodes.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Clocks, leases & the Redlock debate', tag: 'Deep dive',
        body: `<p>Every lease quietly assumes <b>clocks run at about the same rate</b> and pauses are bounded. <b>Redlock</b> (Redis) takes a lock on a majority of 5 independent Redis nodes, each with a TTL. In <b>2016</b> Martin Kleppmann argued it is unsafe: it has <b>no fencing tokens</b>, and a clock jump or pause lets two clients hold the lock.</p>
               <p>Step through his scenario.</p>`,
        note: ['The debate', 'Antirez (Redis\'s author) replied in "Is Redlock safe?". Kleppmann\'s conclusion: for efficiency (avoid duplicate work) a single Redis lock is fine; for correctness use a consensus system <b>plus</b> fencing.'],
        scene(api) {
          const st = api.st; if (!st.rl) st.rl = newRl(); const Rl = st.rl; const tm = timers(api);
          const NX = i => 100 + i * 120, NY = 210;
          const lg = s => { Rl.log.push(s); if (Rl.log.length > 20) Rl.log.shift(); };
          const now = i => Rl.t + Rl.nodes[i].skew;
          const held = i => { const n = Rl.nodes[i]; return n.owner !== null && now(i) < n.exp; };
          const draw = () => {
            let s = '';
            [0, 1].forEach(c => { const y = c ? 360 : 60, has = Rl.c[c].has; s += `${R(270, y - 26, 140, 46, has ? (Rl.c[0].has && Rl.c[1].has ? 'bad' : 'teal') : '', 10)}${T(340, y - 6, 'Client ' + (c + 1), has ? 'dsa-wb' : 'dsa-b', 'middle')}${T(340, y + 11, has ? 'I hold the lock' : 'no lock', has ? 'dsa-w' : 'dsa-s', 'middle')}`; });
            Rl.nodes.forEach((n, i) => {
              const x = NX(i), h = held(i), cut = Rl.cut && (i === 3 || i === 4);
              s += L(340, 82, x, NY - 34, cut ? 'cut' : 'thin') + L(340, 336, x, NY + 34, 'thin');
              s += `${R(x - 46, NY - 32, 92, 64, h ? (n.owner === 0 ? 'teal' : 'hot') : '', 10)}${T(x, NY - 12, 'Redis ' + (i + 1), h && n.owner === 0 ? 'dsa-wb' : 'dsa-b', 'middle')}${T(x, NY + 5, h ? 'lock: C' + (n.owner + 1) : 'free', h && n.owner === 0 ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:11px"')}${T(x, NY + 21, h ? 'ttl ' + Math.max(0, n.exp - now(i)).toFixed(1) + ' s' : '', h && n.owner === 0 ? 'dsa-w' : 'dsa-s', 'middle', 'style="font-size:10px"')}`;
              if (n.skew) s += T(x, NY + 50, `clock +${n.skew} s`, 'dsa-m dsa-bad', 'middle', 'style="font-size:11px"');
            });
            Rl.msgs.forEach(m => { const f = Math.min(1, (Rl.t - m.t0) / 0.5); const y0 = m.c ? 336 : 82, y1 = m.c ? NY + 34 : NY - 34; s += C(340 + (NX(m.i) - 340) * f, y0 + (y1 - y0) * f, 6, 'dsa-msg'); });
            if (Rl.cut) s += T(590, 120, 'C1 can\'t reach 4, 5', 'dsa-s dsa-bad', 'middle');
            s += T(20, 290, Rl.log.slice(-1)[0] || 'C1 locks first: majority = 3 of 5', 'dsa-m', 'start', 'style="font-size:11.5px"');
            if (Rl.c[0].has && Rl.c[1].has) s += T(340, 140, '✗ BOTH clients believe they hold the lock', 'dsa-b dsa-bad', 'middle');
            api.svg(SVG(W, 400, s));
          };
          const acquire = c => {
            if (Rl.busy) return; Rl.busy = true; Rl.c[c].got = [];
            Rl.nodes.forEach((n, i) => { if (c === 0 && Rl.cut && (i === 3 || i === 4)) return; Rl.msgs.push({ c, i, t0: Rl.t }); });
            tm.after(700, () => {
              Rl.msgs = [];
              Rl.nodes.forEach((n, i) => { if (c === 0 && Rl.cut && (i === 3 || i === 4)) return; if (!held(i)) { n.owner = c; n.exp = now(i) + 30; Rl.c[c].got.push(i + 1); } });
              const ok = Rl.c[c].got.length >= 3; Rl.c[c].has = ok; Rl.c[c].until = Rl.t + 29;
              lg(`C${c + 1}: SET lock NX PX 30000 → granted by Redis ${Rl.c[c].got.join(', ') || 'none'} → ${ok ? 'MAJORITY, lock acquired' : 'no majority, give up'}`);
              if (ok && Rl.c[0].has && Rl.c[1].has) api.toast('Two lock holders, and <b>no fencing token</b> to tell them apart');
              Rl.busy = false; api.refresh();
            });
          };
          const lp = loop(api, dt => { Rl.t += dt * 0.001; Rl.nodes.forEach((n, i) => { if (n.owner !== null && now(i) >= n.exp) n.owner = null; }); Rl.c.forEach(c => { if (c.has && Rl.t >= c.until) { c.has = false; lg('a client\'s validity time ran out: it stops'); api.refresh(); } }); draw(); });
          bar(api, btn('c1', '① C1 locks', true) + btn('jump', '② Jump R3 clock') + btn('c2', '③ C2 locks', true) + btn('cut', Rl.cut ? 'Partition: on' : 'Partition: off', Rl.cut) + btn('reset', 'Reset'), (b, el) => {
            if (b === 'c1') acquire(0);
            if (b === 'c2') acquire(1);
            if (b === 'jump') { Rl.nodes[2].skew += 35; lg('Redis 3\'s clock jumps 35 s forward (NTP step): C1\'s key there expires early'); }
            if (b === 'cut') { Rl.cut = !Rl.cut; el.textContent = Rl.cut ? 'Partition: on' : 'Partition: off'; el.classList.toggle('pri', Rl.cut); }
            if (b === 'reset') { tm.clear(); const c = Rl.cut; Object.assign(Rl, newRl()); Rl.cut = c; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Redlock, as specified', ['token = random_string()', 'start = now()', 'got = 0', 'for r in redis_nodes:            # 5 independent masters', '    if r.set("lock", token, nx=True, px=30000):', '        got += 1', 'validity = 30000 - (now() - start) - drift', 'if got >= 3 and validity > 0:', '    do_work()     # must finish within validity!', 'else:', '    unlock_all(token)', '', '# no monotonic token => storage cannot fence', '# relies on bounded clock drift and pauses'], 'py', st.rl && st.rl.c[0].has && st.rl.c[1].has ? [12, 13] : [4, 7]),
        panel: st => { const Rl = st.rl || newRl(); return { title: 'Who holds the lock?', rows: [{ k: 'Client 1', v: Rl.c[0].has ? 'yes (' + Rl.c[0].got.join(',') + ')' : 'no' }, { k: 'Client 2', v: Rl.c[1].has ? 'yes (' + Rl.c[1].got.join(',') + ')' : 'no' }, { k: 'Mutual exclusion', v: Rl.c[0].has && Rl.c[1].has ? 'VIOLATED' : 'ok so far', hl: true }, { k: 'Safe lease rule', sub: 'holder stops early', v: 'TTL·(1−ρ) − δ' }], foot: 'ρ = max clock drift rate, δ = max pause/message delay. A clock <b>jump</b> (NTP step, manual change) breaks any bound on ρ; that\'s why leases should use monotonic clocks.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>One writer needs a <b>lease</b>: a lock that expires, renewed well before its TTL. Leases alone can't stop a paused <b>zombie</b>, so the lock service issues increasing <b>fencing tokens</b> and storage rejects stale ones. Get leases from a consensus-backed service like etcd or ZooKeeper.</p>
               <p>Sandbox: any pause length, fencing on or off. Next: <a href="#/txns">distributed transactions</a>.</p>`,
        scene(api) { zombieScene(api, 'zC', { fence: false, toggle: true }); },
        panel: zPanel('zC'),
        quiz: [
          { q: 'Why does a lease have a TTL instead of being held until released?', o: ['To save memory', 'So a crashed or cut-off holder cannot block everyone forever', 'To make the lock faster', 'Because clocks are perfectly synchronized'], a: 1, why: 'If the holder dies, the lease simply runs out and another node can take over.' },
          { q: 'Client 1 pauses for 20 s, its lease expires, Client 2 gets token 34 and writes. Client 1 wakes and writes with token 33. With fencing, what happens?', o: ['Storage accepts it', 'Storage rejects it because 33 < 34', 'The lock service blocks it', 'Client 1 crashes'], a: 1, why: 'Storage remembers the highest token it has seen; older tokens are stale.' },
          { q: 'Kleppmann\'s main criticism of Redlock was that it…', o: ['is too slow', 'needs 5 Redis nodes', 'issues no fencing tokens and relies on timing assumptions', 'uses consensus'], a: 2, why: 'Clock jumps or pauses can give two clients the lock, and storage has no token to fence with.' },
        ],
      },
    ],
  });
})();
