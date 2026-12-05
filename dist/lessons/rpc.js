// Lesson · RPC & Serialization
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
  const { utf8, hex, SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, PAL } = window.DSA;
  const W = 680;
  const GREY = '#8a8f99';
  const cell = (x, y, w, h, col, txt, dim, ex = '') => `<g opacity="${dim ? 0.22 : 1}" ${ex}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" style="fill:color-mix(in srgb,${col} 22%,var(--panel));stroke:${col};stroke-width:1.2"/>${T(x + w / 2, y + h - 5, txt, 'dsa-m', 'middle', 'style="font-size:10.5px"')}</g>`;

  // ═════════ real encoders ═════════
  const varint = n => { const out = []; n = Math.floor(n); do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; out.push(b); } while (n > 0); return out; };
  const pTag = (f, wt) => varint(f * 8 + wt);
  const pVar = (f, v) => [...pTag(f, 0), ...varint(v)];
  const pStr = (f, s) => { const b = [...utf8(s)]; return [...pTag(f, 2), ...varint(b.length), ...b]; };
  const pPacked = (f, a) => { const b = a.flatMap(varint); return [...pTag(f, 2), ...varint(b.length), ...b]; };
  const mpStr = s => { const b = [...utf8(s)], n = b.length; return n < 32 ? [0xa0 | n, ...b] : n < 256 ? [0xd9, n, ...b] : [0xda, n >> 8, n & 255, ...b]; };
  const mpInt = v => v < 128 ? [v] : v < 256 ? [0xcc, v] : v < 65536 ? [0xcd, v >> 8, v & 255] : [0xce, (v >>> 24) & 255, (v >> 16) & 255, (v >> 8) & 255, v & 255];
  const FIELDS = ['id', 'name', 'email', 'active', 'scores'];
  const FCOL = { id: PAL[0], name: PAL[1], email: PAL[2], active: PAL[3], scores: PAL[4], '': GREY };
  // each returns segments [{f, b:[bytes] or chars}]
  function encJSON(u) {
    const seg = [{ f: '', b: [...'{'] }];
    FIELDS.forEach((k, i) => seg.push({ f: k, b: [...((i ? ',' : '') + JSON.stringify(k) + ':' + JSON.stringify(u[k]))] }));
    seg.push({ f: '', b: [...'}'] });
    seg.forEach(s => s.b = s.b.flatMap(ch => [...utf8(ch)].length > 1 ? [...utf8(ch)].map((_, j) => j ? '·' : ch) : [ch]));
    return seg;
  }
  function encMsgpack(u) {
    return [{ f: '', b: [0x80 | 5] }, { f: 'id', b: [...mpStr('id'), ...mpInt(u.id)] }, { f: 'name', b: [...mpStr('name'), ...mpStr(u.name)] }, { f: 'email', b: [...mpStr('email'), ...mpStr(u.email)] },
      { f: 'active', b: [...mpStr('active'), u.active ? 0xc3 : 0xc2] }, { f: 'scores', b: [...mpStr('scores'), 0x90 | u.scores.length, ...u.scores.flatMap(mpInt)] }];
  }
  function encProto(u) {   // proto3: default values (0, "", false, []) are not sent at all
    return [{ f: 'id', b: u.id ? pVar(1, u.id) : [] }, { f: 'name', b: u.name ? pStr(2, u.name) : [] }, { f: 'email', b: u.email ? pStr(3, u.email) : [] },
      { f: 'active', b: u.active ? pVar(4, 1) : [] }, { f: 'scores', b: u.scores.length ? pPacked(5, u.scores) : [] }];
  }
  const nBytes = segs => segs.reduce((a, s) => a + s.b.length, 0);

  // ═════════ the RPC pipeline (steps 2 and 8) ═════════
  const SX = { app: 75, cs: 205, ss: 475, h: 605 };
  const SEGS = [
    { x0: 75, x1: 75, y: 'q', lab: 'GetUser(id=42)', cap: 'The app calls stub.GetUser(id=42): it looks like any function call.', cl: [7] },
    { x0: 75, x1: 205, y: 'q', lab: '{id: 42}', cap: 'The client stub (generated code) receives the arguments.', cl: [7] },
    { x0: 205, x1: 205, y: 'q', lab: '08 2a', cap: 'Serialize: protobuf writes field 1 as a varint: 08 2a. Two bytes.', cl: [2, 7] },
    { x0: 205, x1: 205, y: 'q', lab: '00 00 00 00 02 08 2a', cap: 'gRPC frames it: 1 flag byte + 4-byte length, then sends it over HTTP/2.', cl: [7] },
    { x0: 205, x1: 475, y: 'q', lab: '00 00 00 00 02 08 2a', cap: 'The bytes cross the network.', cl: [7], net: 1 },
    { x0: 475, x1: 475, y: 'q', lab: '{id: 42}', cap: 'The server stub reads the frame and deserializes the request.', cl: [10] },
    { x0: 475, x1: 605, y: 'q', lab: '{id: 42}', cap: 'It calls your handler, an ordinary function.', cl: [11] },
    { x0: 605, x1: 605, y: 'r', lab: 'User(42, "Ada")', cap: 'The handler runs: it looks the user up and returns a User.', cl: [12], run: 1 },
    { x0: 605, x1: 475, y: 'r', lab: 'User(42, "Ada")', cap: 'The return value goes back to the server stub.', cl: [12] },
    { x0: 475, x1: 475, y: 'r', lab: '08 2a 12 03 41 64 61', cap: 'Serialize the reply: id 42, then field 2 = 3 bytes "Ada" (41 64 61).', cl: [3, 12] },
    { x0: 475, x1: 205, y: 'r', lab: '00 00 00 00 07 08 2a …', cap: 'The reply crosses the network.', cl: [8], net: 2 },
    { x0: 205, x1: 75, y: 'r', lab: 'User(42, "Ada")', cap: 'The client stub deserializes and returns. It looked like a local call!', cl: [8] },
  ];
  const PCODE = ['# users.proto', 'service Users { rpc GetUser(GetUserRequest) returns (User); }', 'message GetUserRequest { int32 id = 1; }', 'message User { int32 id = 1; string name = 2; }', '', '# client.py  (stub generated by grpcio-tools)', 'stub = users_pb2_grpc.UsersStub(grpc.insecure_channel("users:50051"))', 'user = stub.GetUser(GetUserRequest(id=42), timeout=0.5)', 'print(user.name)   # "Ada"', '', '# server.py', 'class Users(users_pb2_grpc.UsersServicer):', '    def GetUser(self, req, ctx):', '        return User(id=req.id, name=db[req.id])'];
  function newPipe() { return { i: -1, f: 0, auto: false, done: false, dead: null, ran: 0, calls: 0, out: '', faults: { req: false, rep: false, crash: false }, wait: 0 }; }
  function pipeScene(api, key, withFaults) {
    const st = api.st; if (!st[key]) st[key] = newPipe(); const P = st[key];
    const laneY = { q: 160, r: 285 };
    const draw = () => {
      let s = '';
      s += R(285, 80, 110, 260, 'dash', 14) + T(340, 100, 'network', 'dsa-s', 'middle') + `<text x="340" y="232" text-anchor="middle" style="font-size:30px">☁️</text>`;
      [['app', 'Client app', 'your code'], ['cs', 'Client stub', 'generated'], ['ss', 'Server stub', 'generated'], ['h', 'Handler', 'your code']].forEach(([k, a, b]) => {
        const x = SX[k], down = P.faults.crash && (k === 'ss' || k === 'h');
        s += R(x - 55, 80, 110, 260, down ? 'ghost' : k === 'app' || k === 'h' ? 'acc' : '', 12) + T(x, 102, a, 'dsa-b', 'middle', 'style="font-size:13px"') + T(x, 118, down ? 'crashed 💀' : b, 'dsa-s', 'middle');
      });
      s += T(340, 140, 'request →', 'dsa-s', 'middle') + T(340, 310, '← reply', 'dsa-s', 'middle');
      s += L(75, laneY.q, 600, laneY.q, 'dash', 1) + L(605, laneY.r, 80, laneY.r, 'dash', 1);
      if (P.i >= 0 && !P.done) {
        const g = SEGS[P.i]; let f = P.f, x = g.x0 + (g.x1 - g.x0) * f; const y = laneY[g.y];
        if (P.dead !== null) x = g.x0 + (g.x1 - g.x0) * 0.5;
        const lab = g.lab, w = Math.max(60, lab.length * 7.4 + 16);
        if (P.dead !== null) s += `<g>${C(x, y, 14, 'dsa-msg bad')}${T(x, y + 5, '✕', 'dsa-wb', 'middle')}${T(x, y - 22, P.dead === 'q' ? 'request lost' : P.dead === 'crash' ? 'no server to run it' : 'reply lost', 'dsa-m dsa-bad', 'middle')}</g>`;
        else s += `<g>${R(x - w / 2, y - 14, w, 28, g.lab.includes('(') || g.lab.includes('{') ? 'on' : 'ink', 8)}${T(x, y + 5, lab, g.lab.includes('(') || g.lab.includes('{') ? 'dsa-m' : 'dsa-w', 'middle', 'style="font-size:11.5px"')}</g>`;
      }
      if (P.done) s += T(340, 225, P.out, P.out.startsWith('✓') ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'middle', 'style="font-size:13px"');
      const cap = P.done ? '' : P.dead !== null ? `Client waits for its deadline (0.5 s)… ${(P.wait / 1000).toFixed(1)} s` : P.i >= 0 ? `${P.i + 1}/12  ${SEGS[P.i].cap}` : 'Press Call to send GetUser(42) through the stack.';
      s += T(340, 372, cap, 'dsa-t', 'middle', 'style="font-size:12.5px"');
      if (withFaults) s += T(340, 50, `calls ${P.calls} · handler actually ran ${P.ran}×`, 'dsa-m', 'middle');
      api.svg(SVG(W, 390, s));
    };
    const finish = (out) => { P.done = true; P.auto = false; P.out = out; api.refresh(); };
    const next = () => {
      if (P.i + 1 >= SEGS.length) return finish('✓ user.name == "Ada"   (≈0.5 ms, not ≈2 ns)');
      P.i++; P.f = 0; const g = SEGS[P.i];
      if (g.run) { if (P.faults.crash) { P.dead = 'crash'; P.wait = 0; return; } P.ran++; }
      api.refresh();
    };
    const lp = loop(api, dt => {
      if (P.dead !== null) { P.wait += dt * 0.6; if (P.wait > 500) finish(P.dead === 'r' ? '✗ DEADLINE_EXCEEDED. But the handler DID run!' : P.dead === 'crash' ? '✗ UNAVAILABLE / DEADLINE_EXCEEDED: server down' : '✗ DEADLINE_EXCEEDED. The handler never ran.'); draw(); return; }
      if (P.i >= 0 && !P.done && (P.auto || P.f < 1)) {
        const g = SEGS[P.i]; P.f = Math.min(1, P.f + dt / (g.x0 === g.x1 ? 700 : 900));
        if (g.net && P.f >= 0.5 && ((g.net === 1 && P.faults.req) || (g.net === 2 && P.faults.rep))) { P.dead = g.net === 1 ? 'q' : 'r'; P.wait = 0; }
        else if (P.f >= 1 && P.auto) next();
      }
      draw();
    });
    const faultBtns = withFaults ? btn('req', 'Lose request', P.faults.req) + btn('rep', 'Lose reply', P.faults.rep) + btn('crash', 'Crash server', P.faults.crash) : '';
    bar(api, btn('call', '▶ Call GetUser(42)', true) + btn('step', 'Step ⏭') + faultBtns, (b, el) => {
      if (b === 'call') { Object.assign(P, { i: -1, f: 0, done: false, dead: null, auto: true }); P.calls++; next(); }
      if (b === 'step') { if (P.done || P.i < 0 || P.dead !== null) { Object.assign(P, { i: -1, f: 0, done: false, dead: null, auto: false }); P.calls++; } P.auto = false; if (P.dead === null) next(); }
      if (b === 'req' || b === 'rep' || b === 'crash') { P.faults[b] = !P.faults[b]; el.classList.toggle('pri', P.faults[b]); }
      api.refresh();
    });
    lp.start();
  }

  // ═════════ API styles data (step 7) ═════════
  const USER = { id: 42, name: 'Ada Lovelace', email: 'ada@example.com', phone: '+44 20 7946 0000', address: { street: '12 St James Sq', city: 'London', zip: 'SW1Y 4JH' }, created: '2019-03-01T10:00:00Z' };
  const ORDERS = Array.from({ length: 10 }, (_, i) => ({ id: 1000 + i, total: [2550, 999, 4200, 1875, 300, 12000, 640, 2210, 1599, 899][i] / 100, status: i < 2 ? 'processing' : 'shipped', items: i % 3 + 1, placed: `2026-11-${String(28 - i * 2).padStart(2, '0')}` }));
  const STY = (() => {
    const last3 = ORDERS.slice(0, 3);
    const rest = [{ req: 'GET /users/42', bytes: JSON.stringify(USER).length }, { req: 'GET /users/42/orders', bytes: JSON.stringify(ORDERS).length }];
    const gq = 'query { user(id: 42) { name orders(last: 3) { total } } }';
    const gResp = { data: { user: { name: USER.name, orders: last3.map(o => ({ total: o.total })) } } };
    const pb = [...pStr(1, USER.name), ...pPacked(2, last3.map(o => Math.round(o.total * 100)))];
    return {
      rest: { trips: 2, calls: rest, down: rest[0].bytes + rest[1].bytes, used: '3 of 16 fields', reqL: ['GET /users/42 HTTP/1.1', 'Accept: application/json', '', 'GET /users/42/orders HTTP/1.1'], respL: ['200 OK  ' + rest[0].bytes + ' B: id, name, email, phone,', '   address{…}, created   (we need: name)', '200 OK  ' + rest[1].bytes + ' B: 10 orders × 5 fields', '   (we need: 3 totals)'] },
      grpc: { trips: 1, down: pb.length + 5, used: 'what the .proto defines', reqL: ['POST /shop.Profiles/GetProfile  HTTP/2', 'content-type: application/grpc', 'body: 00 00 00 00 02 08 2a   (id = 42)'], respL: ['body: ' + hex(pb.slice(0, 6), ' ') + ' … (' + pb.length + ' B + 5 B frame)', 'Profile { name: "Ada Lovelace",', '          totals_cents: [2550, 999, 4200] }'] },
      gql: { trips: 1, down: JSON.stringify(gResp).length, used: 'only what was asked', reqL: ['POST /graphql  HTTP/1.1', gq], respL: [JSON.stringify(gResp).slice(0, 52), JSON.stringify(gResp).slice(52), '(' + JSON.stringify(gResp).length + ' B)'] },
    };
  })();
  const VERBS = [
    { id: 'get', lab: 'GET /orders/7', idem: true, eff: 'reads only (safe)' },
    { id: 'put', lab: 'PUT /users/42/email', idem: true, eff: 'sets email = new value' },
    { id: 'del', lab: 'DELETE /orders/7', idem: true, eff: 'order 7 gone (2nd: 404)' },
    { id: 'post', lab: 'POST /orders', idem: false, eff: 'creates a new order' },
    { id: 'key', lab: 'POST /orders + Idempotency-Key', idem: true, eff: 'creates once, replays reply' },
  ];

  Course.register({
    id: 'rpc',
    state: () => ({ m1: { remote: true, a: 2, b: 3, busy: false, f: 0, res: null }, pipe: null, pipe2: null, u: { id: 42, name: 'Ada Lovelace', email: 'ada@example.com', active: true, scores: [90, 7, 300] }, idI: 2, selF: null, vi: 300, ev: { w: 'v2', r: 'v1' }, nl: null, sty: 'rest', retry: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Messages, not memory', tag: 'Concept',
        body: `<p>Inside one computer, calling a function is easy: the caller and the function share the <b>same memory</b>. Two computers share nothing. The only thing that crosses the wire between them is a <b>message</b>: a sequence of <b>bytes</b>.</p>
               <p>Call <code>add(a, b)</code> locally, then remotely, and watch what has to happen.</p>`,
        note: ['A distributed system', 'Several computers that cooperate <b>only by sending messages</b>. Everything in this course follows from that one constraint.'],
        scene(api) {
          const st = api.st, M = st.m1;
          const draw = () => {
            let s = '';
            const msg = `add ${M.a} ${M.b}\n`, bytes = [...utf8(msg)], rb = [...utf8(String(M.a + M.b) + '\n')];
            if (!M.remote) {
              s += R(170, 70, 340, 250, 'acc', 18) + T(340, 96, '💻 one computer', 'dsa-b', 'middle');
              s += R(200, 115, 130, 60, '', 10) + T(265, 140, 'main()', 'dsa-m', 'middle') + T(265, 160, `add(${M.a}, ${M.b})`, 'dsa-s', 'middle');
              s += R(350, 115, 130, 60, '', 10) + T(415, 140, 'add(a, b)', 'dsa-m', 'middle') + T(415, 160, 'return a + b', 'dsa-s', 'middle');
              s += R(200, 200, 280, 90, 'alt', 10) + T(340, 222, 'shared memory (the stack)', 'dsa-s', 'middle');
              [['a', M.a], ['b', M.b], ['ret', M.res === null ? '?' : M.res]].forEach(([k, v], i) => s += R(225 + i * 80, 235, 70, 40, M.busy && i < 2 || (M.res !== null && i === 2) ? 'on' : '', 6) + T(260 + i * 80, 252, k, 'dsa-s', 'middle') + T(260 + i * 80, 269, v, 'dsa-m', 'middle'));
              if (M.busy) s += L(330, 145, 348, 145, 'on', 'O');
              s += T(340, 350, M.res !== null ? `returned ${M.res}: a jump and a return, a few nanoseconds` : 'arguments sit in memory both functions can see', 'dsa-t', 'middle');
            } else {
              s += R(30, 90, 170, 200, 'acc', 16) + T(115, 114, '💻 client', 'dsa-b', 'middle') + T(115, 140, `wants add(${M.a}, ${M.b})`, 'dsa-s', 'middle');
              s += R(480, 90, 170, 200, 'acc', 16) + T(565, 114, '🖥️ server', 'dsa-b', 'middle') + T(565, 140, 'knows how to add', 'dsa-s', 'middle');
              s += L(200, 190, 480, 190, 'thin') + T(340, 160, 'network: only bytes travel', 'dsa-s', 'middle');
              const out = M.f < 1, f = out ? M.f : M.f - 1, list = out ? bytes : rb;
              if (M.busy) list.forEach((b, i) => { const p = Math.max(0, Math.min(1, f * 1.6 - i * 0.07)); const x = out ? 210 + p * 250 : 470 - p * 250; s += `<g>${R(x - 11, 179, 22, 22, out ? 'on' : 'teal', 4)}${T(x, 194, hex([b]), out ? 'dsa-m' : 'dsa-w', 'middle', 'style="font-size:9.5px"')}</g>`; });
              s += T(115, 175, '1. write a message', 'dsa-s', 'middle') + T(115, 215, JSON.stringify(msg).slice(1, -1), 'dsa-m', 'middle');
              s += T(565, 175, '2. parse, compute', 'dsa-s', 'middle') + T(565, 215, M.f > 1 || M.res !== null ? `${M.a} + ${M.b} = ${M.a + M.b}` : '…', 'dsa-m', 'middle');
              s += T(115, 255, 'request bytes:', 'dsa-s', 'middle') + T(115, 272, hex(bytes, ' ').slice(0, 26), 'dsa-m', 'middle', 'style="font-size:10px"');
              s += T(565, 255, 'reply bytes:', 'dsa-s', 'middle') + T(565, 272, M.res !== null || M.f > 1 ? hex(rb, ' ') : '–', 'dsa-m', 'middle', 'style="font-size:10px"');
              s += T(340, 340, M.res !== null ? `client got "${M.res}": it had to agree with the server on a FORMAT for the bytes` : 'the client cannot touch the server\'s memory', 'dsa-t', 'middle');
            }
            api.svg(SVG(W, 380, s));
          };
          const lp = loop(api, dt => { if (M.busy) { M.f += dt / (M.remote ? 1300 : 600); if (M.f >= 2 || (!M.remote && M.f >= 1)) { M.busy = false; M.res = M.a + M.b; api.refresh(); } } draw(); });
          bar(api, btn('loc', '💻 Local', !M.remote) + btn('rem', '🌐 Remote', M.remote) + sld('a', 'a', 0, 99, M.a, 1, v => v, 'sm') + sld('b', 'b', 0, 99, M.b, 1, v => v, 'sm') + btn('go', '▶ Call add(a, b)', true), (b, el, o) => {
            if (b === 'loc' || b === 'rem') { M.remote = b === 'rem'; M.res = null; M.busy = false; setPri(o, '[data-b=loc],[data-b=rem]', x => x.dataset.b === b); }
            if (b === 'a' || b === 'b') { M[b] = +el.value; M.res = null; }
            if (b === 'go') { M.busy = true; M.f = 0; M.res = null; }
            api.refresh();
          });
          lp.start();
        },
        code: st => st.m1.remote ? code('Remote: by hand, with a socket', ['import socket', 's = socket.create_connection(("server", 9000))', `s.sendall(b"add ${st.m1.a} ${st.m1.b}\\n")   # bytes out`, 'reply = s.recv(64)                 # bytes in', 'result = int(reply.decode())', '', '# server side', 'line = conn.recv(64).decode()      # "add 2 3"', '_, a, b = line.split()', 'conn.sendall(f"{int(a)+int(b)}\\n".encode())'], 'py', st.m1.busy ? (st.m1.f < 1 ? [2, 7, 8] : [9, 3, 4]) : []) : code('Local: a plain call', ['def add(a, b):', '    return a + b', '', `result = add(${st.m1.a}, ${st.m1.b})   # arguments passed in memory`, '# compiles to: put args in registers,', '# call add, read the return register'], 'py', st.m1.busy || st.m1.res !== null ? [3] : []),
        panel: st => ({ title: st.m1.remote ? 'Remote call' : 'Local call', rows: [{ k: 'How args travel', v: st.m1.remote ? 'bytes on a wire' : 'registers / stack' }, { k: 'Needs a format?', v: st.m1.remote ? 'yes' : 'no' }, { k: 'Typical time', sub: 'classic latency numbers', v: st.m1.remote ? '≈ 500 µs round trip (same data centre)' : '≈ 1–5 ns' }, { k: 'Result', v: st.m1.res === null ? '–' : st.m1.res, hl: true }], foot: 'Writing socket code by hand for every function gets old fast. <b>RPC</b> automates it.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Anatomy of a remote call', tag: 'Play',
        body: `<p>A <b>remote procedure call</b> (RPC) hides the messaging behind a normal-looking function. A generated <b>stub</b> <b>serializes</b> the arguments into bytes, the network carries them, a server stub <b>deserializes</b> them and calls your handler. The reply makes the same trip back.</p>
               <p>Press Call, or Step through all 12 stages.</p>`,
        note: ['History', 'Birrell &amp; Nelson described RPC at Xerox PARC in <b>1984</b>. Today\'s descendants: <b>gRPC</b> (Google, open-sourced 2015), Apache Thrift, Java RMI, and every JSON-over-HTTP API.'],
        scene(api) { pipeScene(api, 'pipe', false); },
        code: st => code('A real gRPC service (Python)', PCODE, 'py', st.pipe && st.pipe.i >= 0 && !st.pipe.done ? SEGS[st.pipe.i].cl : []),
        panel: st => { const P = st.pipe; return { title: 'Where the packet is', rows: [{ k: 'Stage', v: P && P.i >= 0 ? (P.done ? 'done' : (P.i + 1) + ' / 12') : '–', hl: true }, { k: 'Form', v: P && P.i >= 0 && !P.done ? (/^[0-9a-f]{2} /.test(SEGS[P.i].lab) ? 'bytes' : 'objects in memory') : '–' }, { k: 'Request size', v: '2 B payload + 5 B frame' }, { k: 'Reply size', v: '7 B payload + 5 B frame' }], foot: 'Stubs are generated from the <code>.proto</code> file, so client and server agree on the format by construction.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'JSON vs Protobuf vs MessagePack', tag: 'Play',
        body: `<p>Serialization turns an object into bytes. <b>JSON</b> is text and repeats every field name. <b>MessagePack</b> is binary JSON: still names, but compact numbers. <b>Protocol Buffers</b> send a small <b>field number</b> instead of a name, and skip empty fields.</p>
               <p>Edit the user and watch all three encodings change, byte for byte. Click a field to find it.</p>`,
        note: ['Trade-off', 'JSON is human-readable and needs no schema. Protobuf is smaller and faster to parse but needs the <code>.proto</code> schema on both ends to make sense of the bytes.'],
        scene(api) {
          const st = api.st, u = st.u;
          const IDS = [0, 1, 42, 127, 128, 300, 16384, 2000000];
          const draw = () => {
            let s = '';
            // object card
            const parts = [['{ ', ''], ['id: ' + u.id, 'id'], [', ', ''], ['name: "' + u.name + '"', 'name'], [', ', ''], ['email: "' + u.email + '"', 'email'], [', ', ''], ['active: ' + u.active, 'active'], [', ', ''], ['scores: [' + u.scores.join(', ') + ']', 'scores'], [' }', '']];
            s += R(20, 6, 640, 52, 'alt', 10);
            const ln = ps => ps.map(([t, f]) => f ? `<tspan data-id="f-${f}" style="fill:${FCOL[f]};cursor:pointer;${st.selF === f ? 'text-decoration:underline' : ''}">${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</tspan>` : `<tspan>${t}</tspan>`).join('');
            s += `<text class="dsa-m" x="340" y="27" text-anchor="middle" style="font-size:12px">${ln(parts.slice(0, 7))}</text><text class="dsa-m" x="340" y="47" text-anchor="middle" style="font-size:12px">${ln(parts.slice(7))}</text>`;
            const encs = [['JSON', encJSON(u), true], ['MessagePack', encMsgpack(u), false], ['Protobuf', encProto(u), false]];
            const big = Math.max(...encs.map(e => nBytes(e[1])));
            let y = 68; const per = 32, cw = 19, ch = 17, x0 = 36;
            encs.forEach(([name, segs, txt]) => {
              const n = nBytes(segs);
              s += T(x0, y + 14, name, 'dsa-b', 'start', 'style="font-size:13px"') + T(x0 + 112, y + 14, n + ' bytes', 'dsa-m');
              s += R(x0 + 190, y + 4, 420 * n / big, 12, name === 'Protobuf' ? 'teal' : name === 'JSON' ? 'on' : 'acc', 4);
              y += 22; let k = 0;
              segs.forEach(sg => sg.b.forEach(b => { const x = x0 + (k % per) * cw, yy = y + Math.floor(k / per) * (ch + 2); s += cell(x, yy, cw - 2, ch, FCOL[sg.f], txt ? (b === ' ' ? '␣' : b.replace('&', '&amp;').replace('<', '&lt;')) : hex([b]), st.selF && sg.f !== st.selF, sg.f ? `data-id="f-${sg.f}"` : ''); k++; }));
              y += Math.ceil(Math.max(1, k) / per) * (ch + 2) + 10;
            });
            api.svg(SVG(W, Math.max(380, y + 50), s));
          };
          onClick(api, id => { const f = id.slice(2); st.selF = st.selF === f ? null : f; draw(); api.refresh(); });
          const o = bar(api, `<input class="sinput" data-n="name" maxlength="22" value="${u.name.replace(/"/g, '&quot;')}" style="width:150px;font-size:14px;padding:6px 10px">` + sld('id', 'id', 0, IDS.length - 1, st.idI, 1, v => IDS[v], 'sm') + btn('act', 'active: ' + u.active) + btn('add', '+ score') + btn('rm', '− score'), (b, el) => {
            if (b === 'id') { st.idI = +el.value; u.id = IDS[st.idI]; }
            if (b === 'act') { u.active = !u.active; el.textContent = 'active: ' + u.active; }
            if (b === 'add' && u.scores.length < 8) u.scores.push([5, 1000, 64, 99999, 3, 128, 70000, 12][u.scores.length]);
            if (b === 'rm') u.scores.pop();
            draw(); api.refresh();
          });
          o.querySelector('[data-n=name]').addEventListener('input', e => { u.name = e.target.value; draw(); api.refresh(); });
          draw();
        },
        code: st => { const u = st.u; return code('user.proto  +  measuring it (Python)', ['syntax = "proto3";', 'message User {', '  int32  id     = 1;   // tag 1', '  string name   = 2;', '  string email  = 3;', '  bool   active = 4;', '  repeated int32 scores = 5;  // packed', '}', '', `len(json.dumps(u, separators=(",",":")))  # ${nBytes(encJSON(u))}`, `len(msgpack.packb(u))                     # ${nBytes(encMsgpack(u))}`, `len(User(**u).SerializeToString())        # ${nBytes(encProto(u))}`], 'go', st.selF ? [FIELDS.indexOf(st.selF) + 2] : [9, 10, 11]); },
        panel: st => { const u = st.u, j = nBytes(encJSON(u)), m = nBytes(encMsgpack(u)), p = nBytes(encProto(u)); return { title: 'Same object, three encodings', rows: [{ k: 'JSON', sub: 'text, names every time', v: j + ' B' }, { k: 'MessagePack', sub: 'binary, still names', v: m + ' B' }, { k: 'Protobuf', sub: 'binary, field numbers', v: p + ' B', hl: true }, { k: 'Protobuf vs JSON', v: Math.round(100 * p / j) + '%' }], foot: 'Set id to 0 or empty a string: proto3 sends <b>nothing</b> for default values; JSON still spells it out.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Varints: small numbers, small bytes', tag: 'Play',
        body: `<p>Most integers in real messages are small. A <b>varint</b> stores a number in 7-bit groups, lowest first; the top bit of each byte says "<b>more bytes follow</b>". So 1 takes one byte, 300 takes two, and only huge values need five.</p>
               <p>Drag the slider and watch the groups split and the continuation bits light up.</p>`,
        note: ['Negative numbers', 'Plain <code>int32</code> encodes −1 as a 10-byte varint. That\'s why protobuf has <code>sint32</code>, which first applies <b>zigzag</b> encoding (0, −1, 1, −2 → 0, 1, 2, 3) so small negatives stay small.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const v = st.vi, bytes = varint(v), bin = v.toString(2);
            let s = T(340, 34, `value = ${v.toLocaleString('en-US')}`, 'dsa-h', 'middle') + T(340, 56, `binary: ${bin}  (${bin.length} bits)`, 'dsa-m', 'middle');
            // 7-bit groups
            const groups = []; for (let i = 0; i < bytes.length; i++) groups.push(bytes[i] & 127);
            s += T(40, 80, 'split into 7-bit groups, lowest group first:', 'dsa-s');
            const bw = 17, gw = 8 * bw + 22, tot = bytes.length * gw - 22, x0 = 340 - tot / 2;
            bytes.forEach((b, i) => {
              const x = x0 + i * gw;
              for (let k = 0; k < 8; k++) {
                const bit = (b >> (7 - k)) & 1, cont = k === 0;
                s += `<g class="dsa-pop">${R(x + k * bw, 110, bw - 2, 30, cont ? (bit ? 'hot' : 'ghost') : bit ? 'teal' : '', 3)}${T(x + k * bw + (bw - 2) / 2, 130, bit, cont ? 'dsa-m' : bit ? 'dsa-w' : 'dsa-m', 'middle')}</g>`;
              }
              s += T(x + 4 * bw - 1, 160, '0x' + hex([b]), 'dsa-b', 'middle') + T(x + 4 * bw - 1, 178, `byte ${i + 1}: group ${groups[i]}`, 'dsa-s', 'middle');
              s += T(x + (bw - 2) / 2, 100, b & 128 ? 'more' : 'last', 'dsa-s dsa-onf', 'middle', 'style="font-size:10px"');
            });
            s += T(340, 212, groups.map((g, i) => `${g}×128${i ? '^' + i : '⁰'}`.replace('128⁰', '1')).join(' + ') + ` = ${v}`, 'dsa-m', 'middle');
            // comparison bars
            const cmp = [['varint', bytes.length], ['fixed int32', 4], ['fixed int64', 8], ['JSON text', String(v).length]];
            cmp.forEach(([k, n], i) => { const y = 250 + i * 30; s += T(150, y + 15, k, 'dsa-t', 'end') + R(165, y, n * 50, 20, i === 0 ? 'teal' : 'alt', 5) + T(172 + n * 50, y + 15, n + (n === 1 ? ' byte' : ' bytes'), 'dsa-m'); });
            api.svg(SVG(W, 390, s));
          };
          const vals = [0, 1, 127, 128, 300, 16383, 16384, 150000, 2097152];
          bar(api, sld('v', 'value', 0, 1000, Math.round(Math.log2(st.vi + 1) / Math.log2(2097153) * 1000), 1, x => Math.round(Math.pow(2097153, x / 1000) - 1).toLocaleString('en-US')) + vals.slice(1, 7).map(v => btn('q' + v, v)).join(''), (b, el, o) => {
            if (b === 'v') st.vi = Math.round(Math.pow(2097153, +el.value / 1000) - 1);
            else if (b[0] === 'q') { st.vi = +b.slice(1); const sl = o.querySelector('[data-s=v]'); sl.value = Math.round(Math.log2(st.vi + 1) / Math.log2(2097153) * 1000); sl.parentElement.querySelector('b').textContent = st.vi.toLocaleString('en-US'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Varint encoding (what protobuf does)', ['def encode_varint(n):', '    out = bytearray()', '    while True:', '        group = n & 0x7F          # low 7 bits', '        n >>= 7', '        if n:', '            out.append(group | 0x80)  # more follow', '        else:', '            out.append(group)', '            return bytes(out)', '', `encode_varint(${st.vi}).hex(" ")   # ${hex(varint(st.vi), ' ')}`], 'py', varint(st.vi).length > 1 ? [6, 11] : [8, 11]),
        panel: st => { const b = varint(st.vi); return { title: 'Varint', rows: [{ k: 'Value', v: st.vi.toLocaleString('en-US') }, { k: 'Bytes', v: b.length, hl: true }, { k: 'Hex', v: hex(b, ' ') }, { k: 'Fits in 1 byte', v: '0 … 127' }, { k: 'Fits in 2 bytes', v: '128 … 16,383' }], foot: 'Field tags are varints too: <code>(field_number &lt;&lt; 3) | wire_type</code>. Fields 1–15 fit their tag in one byte, so give them to your most frequent fields.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Schema evolution', tag: 'Play',
        body: `<p>You can't upgrade every client and server at once, so old and new code must read each other's bytes. Protobuf readers <b>skip unknown field numbers</b> and use <b>defaults</b> for missing ones. Adding a field is safe; <b>reusing</b> an old field number is not.</p>
               <p>Pick who writes and who reads. Try v3-bad.</p>`,
        note: ['reserved', 'When you delete a field, write <code>reserved 2;</code> in the <code>.proto</code>. The compiler then refuses any future field that tries to reuse number 2.'],
        scene(api) {
          const st = api.st, E = st.ev;
          const SCH = {
            v1: { t: 'v1', f: { 1: ['id', 'int'], 2: ['name', 'str'] }, src: ['message User {', '  int32 id = 1;', '  string name = 2;', '}'] },
            v2: { t: 'v2 (adds email)', f: { 1: ['id', 'int'], 2: ['name', 'str'], 3: ['email', 'str'] }, src: ['message User {', '  int32 id = 1;', '  string name = 2;', '  string email = 3;  // new', '}'] },
            v3: { t: 'v3 (drops name)', f: { 1: ['id', 'int'], 3: ['email', 'str'] }, src: ['message User {', '  reserved 2;       // was name', '  int32 id = 1;', '  string email = 3;', '}'] },
            bad: { t: 'v3-bad (reuses 2)', f: { 1: ['id', 'int'], 2: ['email', 'str'] }, src: ['message User {', '  int32 id = 1;', '  string email = 2; // reused!', '}'] },
          };
          const DATA = { id: 42, name: 'Ada', email: 'ada@ex.io' };
          const enc = sch => Object.entries(sch.f).flatMap(([n, [k, t]]) => ({ n: +n, k, b: t === 'int' ? pVar(+n, DATA[k]) : pStr(+n, DATA[k]) }));
          const decode = (bytes, sch) => {
            const out = {}, notes = []; let i = 0;
            const rv = () => { let v = 0, m = 1, b; do { b = bytes[i++]; v += (b & 127) * m; m *= 128; } while (b & 128); return v; };
            while (i < bytes.length) {
              const tag = rv(), n = tag >> 3, wt = tag & 7; let val;
              if (wt === 0) val = rv(); else { const len = rv(); val = new TextDecoder().decode(new Uint8Array(bytes.slice(i, i + len))); i += len; }
              const kf = sch.f[n];
              if (!kf) notes.push(`field ${n}: unknown → skipped`);
              else if ((kf[1] === 'int') !== (wt === 0)) notes.push(`field ${n}: wrong wire type → dropped`);
              else out[kf[0]] = val;
            }
            Object.values(sch.f).forEach(([k, t]) => { if (!(k in out)) { out[k] = t === 'int' ? 0 : ''; notes.push(`${k}: missing → default ${t === 'int' ? '0' : '""'}`); } });
            return { out, notes };
          };
          const draw = () => {
            const ws = SCH[E.w], rs = SCH[E.r], segs = enc(ws), bytes = segs.flatMap(x => x.b), { out, notes } = decode(bytes, rs);
            const tagCol = n => [GREY, PAL[0], PAL[1], PAL[2]][n] || GREY;
            let s = '';
            s += R(20, 20, 200, 160, 'acc', 12) + T(120, 42, 'WRITER ' + ws.t, 'dsa-b', 'middle', 'style="font-size:12px"') + ws.src.map((l, i) => T(32, 66 + i * 17, l.replace(/</g, '&lt;'), 'dsa-m', 'start', 'style="font-size:11px"')).join('');
            s += R(460, 20, 200, 160, 'acc', 12) + T(560, 42, 'READER ' + rs.t, 'dsa-b', 'middle', 'style="font-size:12px"') + rs.src.map((l, i) => T(472, 66 + i * 17, l, 'dsa-m', 'start', 'style="font-size:11px"')).join('');
            s += L(225, 100, 455, 100, 'flow', 'O') + T(340, 88, 'bytes on the wire', 'dsa-s', 'middle');
            // bytes
            let k = 0; const cw = 21, x0 = 340 - Math.min(bytes.length, 20) * cw / 2;
            segs.forEach(sg => sg.b.forEach((b, j) => { const x = x0 + (k % 20) * cw, y = 200 + Math.floor(k / 20) * 22; s += cell(x, y, cw - 2, 19, tagCol(sg.n), hex([b]), false); if (j === 0) s += T(x + 2, y - 4, '#' + sg.n, 'dsa-s', 'start', 'style="font-size:9.5px"'); k++; }));
            const yb = 200 + Math.ceil(k / 20) * 22 + 14;
            s += T(340, yb, segs.map(sg => `#${sg.n} ${sg.k}`).join('   ·   '), 'dsa-s', 'middle');
            // decoded
            const bad = E.w === 'bad' && rs.f[2] && rs.f[2][0] === 'name';
            const lost = E.w === 'v3' && rs.f[2];
            s += R(120, yb + 18, 440, 34 + Object.keys(out).length * 20, bad ? 'badsoft' : 'alt', 12) + T(140, yb + 38, 'reader sees:', 'dsa-s');
            Object.entries(out).forEach(([kk, v], i) => s += T(140, yb + 60 + i * 20, `${kk} = ${JSON.stringify(v)}`, 'dsa-m') + (bad && kk === 'name' ? T(540, yb + 60 + i * 20, 'an email in the name field!', 'dsa-m dsa-bad', 'end') : ''));
            notes.forEach((n, i) => s += T(540, yb + 38 + i * 16, n, 'dsa-s', 'end', 'style="font-size:10px"'));
            const verdict = bad ? '✗ silent corruption: no error, wrong data' : lost ? '≈ works, but old readers now see an empty name' : '✓ compatible: both sides understand each other';
            s += T(340, yb + 80 + Object.keys(out).length * 20, verdict, bad ? 'dsa-b dsa-bad' : 'dsa-b dsa-acc', 'middle');
            api.svg(SVG(W, Math.max(400, yb + 100 + Object.keys(out).length * 20), s));
            st._evV = verdict;
          };
          bar(api, '<b style="font:700 12px var(--mono)">writer</b>' + ['v1', 'v2', 'v3', 'bad'].map(k => btn('w' + k, k === 'bad' ? 'v3-bad' : k, E.w === k)).join('') + '<b style="font:700 12px var(--mono);margin-left:10px">reader</b>' + ['v1', 'v2', 'v3'].map(k => btn('r' + k, k, E.r === k)).join(''), (b, el, o) => {
            if (b[0] === 'w') { E.w = b.slice(1); setPri(o, '[data-b^=w]', x => x.dataset.b === b); }
            if (b[0] === 'r') { E.r = b.slice(1); setPri(o, '[data-b^=r]', x => x.dataset.b === b); }
            draw(); api.refresh();
            if (E.w === 'bad' && E.r !== 'v3') api.toast('Old reader decoded an <b>email as a name</b>, with no error');
          });
          draw();
        },
        code: st => code('Rules for evolving a .proto', ['// SAFE', '//  add a field with a NEW number', '//  delete a field + mark it reserved', '//  rename a field (names never hit the wire)', '// UNSAFE', '//  reuse a field number', '//  change a field\'s type (int32 -> string)', '//  renumber fields', '', '// old reader + new field  -> skipped, kept as unknown', '// new reader + old bytes  -> default value'], 'go', st.ev.w === 'bad' ? [4, 5] : st.ev.w === 'v2' && st.ev.r === 'v1' ? [1, 9] : st.ev.r === 'v2' && st.ev.w === 'v1' ? [10] : st.ev.w === 'v3' ? [2] : []),
        panel: st => ({ title: 'Compatibility', rows: [{ k: 'Writer', v: st.ev.w === 'bad' ? 'v3-bad' : st.ev.w }, { k: 'Reader', v: st.ev.r }, { k: 'Backward compatible', sub: 'new code reads old data', v: 'add fields freely' }, { k: 'Forward compatible', sub: 'old code reads new data', v: 'unknown fields skipped' }, { k: 'Result', v: (st._evV || '').split(':')[0], hl: true }], foot: 'JSON APIs follow the same rules by convention: ignore unknown keys, never change what an existing key means.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Why RPC is not a local call', tag: 'Play',
        body: `<p>RPC <i>looks</i> local, but a local call never vanishes. A remote one can be <b>slow</b>, can be <b>lost</b> on the way, or the server can <b>crash</b>. The client sets a <b>timeout</b>, and when it fires it can't tell "never ran" from "ran, but the reply was lost".</p>
               <p>Add latency and loss, then compare what the client saw with what really happened.</p>`,
        note: ['Waldo et al., 1994', '"A Note on Distributed Computing" (Sun Labs) argued that hiding the network behind local-looking calls is dangerous: latency, partial failure and concurrency can\'t be papered over. More in <a href="#/failures">Failures &amp; Partitions</a>.'],
        scene(api) {
          const st = api.st;
          if (!st.nl) st.nl = { lat: 60, loss: 15, tmo: 300, crash: false, t: 0, cur: null, hist: [], n: 0, queue: 0 };
          const N = st.nl, cx = 105, sx = 575, y = 95;
          const start = () => {
            const j = () => 0.7 + Math.random() * 0.8;
            N.n++; const c = { n: N.n, t0: N.t, reqLost: Math.random() * 100 < N.loss, repLost: Math.random() * 100 < N.loss };
            c.arr = N.t + N.lat * j(); c.done = c.arr + 20 + Math.random() * 30; c.back = c.done + N.lat * j(); c.dl = N.t + N.tmo; N.cur = c;
          };
          const settle = (c, cl) => { c.client = cl; N.hist.unshift(c); if (N.hist.length > 7) N.hist.pop(); api.refresh(); };
          const draw = () => {
            let s = R(cx - 75, y - 45, 150, 90, 'acc', 14) + T(cx, y - 18, '📱 client', 'dsa-b', 'middle') + R(sx - 75, y - 45, 150, 90, N.crash ? 'ghost' : 'acc', 14) + T(sx, y - 18, N.crash ? '💀 server down' : '🖥️ payments', 'dsa-b', 'middle');
            s += L(cx + 75, y - 8, sx - 75, y - 8, 'thin') + L(cx + 75, y + 12, sx - 75, y + 12, 'thin');
            const c = N.cur;
            if (c) {
              const tt = N.t;
              if (tt < c.arr) { const f = (tt - c.t0) / (c.arr - c.t0); if (!(c.reqLost && f > 0.5)) s += C(cx + 75 + f * (sx - cx - 150), y - 8, 8, 'dsa-msg'); else s += T(340, y - 22, '✕ request lost', 'dsa-m dsa-bad', 'middle'); }
              else if (tt < c.done && !c.reqLost && !N.crash) s += T(sx, y + 22, 'charging…', 'dsa-m dsa-onf', 'middle');
              else if (tt < c.back + 400 && c.ran) { const f = Math.min(1, (tt - c.done) / (c.back - c.done)); if (!(c.repLost && f > 0.5)) { if (f < 1) s += C(sx - 75 - f * (sx - cx - 150), y + 12, 8, 'dsa-msg acc'); } else s += T(340, y + 34, '✕ reply lost', 'dsa-m dsa-bad', 'middle'); }
              if (!c.client) { const f = Math.min(1, (tt - c.t0) / N.tmo); s += R(cx - 60, y + 14, 120, 10, '', 4) + R(cx - 60, y + 14, 120 * f, 10, f > 0.8 ? 'bad' : 'hot', 4) + T(cx, y + 38, `deadline ${Math.max(0, N.tmo - (tt - c.t0)).toFixed(0)} ms`, 'dsa-s', 'middle'); }
            }
            // history table
            const hy = 175; s += T(40, hy, 'call', 'dsa-s') + T(110, hy, 'client saw', 'dsa-s') + T(300, hy, 'server truth', 'dsa-s') + T(470, hy, 'took', 'dsa-s');
            N.hist.forEach((h, i) => { const yy = hy + 10 + i * 27, unk = h.client === 'TIMEOUT' && h.ran; s += R(30, yy, 620, 23, unk ? 'badsoft' : h.client === 'OK' ? 'acc' : 'alt', 5) + T(40, yy + 16, '#' + h.n, 'dsa-m') + T(110, yy + 16, h.client === 'OK' ? '200 OK' : '⏱ timeout', 'dsa-m') + T(300, yy + 16, h.ran ? 'charged ✓' : 'never ran', 'dsa-m') + T(470, yy + 16, h.client === 'OK' ? Math.round(h.took) + ' ms' : '> ' + N.tmo + ' ms', 'dsa-m') + (unk ? T(640, yy + 16, 'ran anyway!', 'dsa-m dsa-bad', 'end') : ''); });
            if (!N.hist.length) s += T(340, hy + 60, 'press Call', 'dsa-t', 'middle');
            api.svg(SVG(W, 390, s));
          };
          const lp = loop(api, dt => {
            N.t += dt * 0.35; const c = N.cur;
            if (c) {
              if (!c.ranChk && N.t >= c.done) { c.ranChk = true; c.ran = !c.reqLost && !N.crash; }
              if (!c.client && c.ranChk && c.ran && !c.repLost && N.t >= c.back && c.back <= c.dl) { c.took = c.back - c.t0; settle(c, 'OK'); }
              if (!c.client && N.t >= c.dl) { if (!c.ranChk && N.t < c.done) { c.ran = !c.reqLost && !N.crash; c.ranChk = true; } settle(c, 'TIMEOUT'); if (c.ran) api.toast('Timeout, yet the server <b>did</b> charge the card'); }
              if (c.client && N.t > Math.max(c.back, c.dl) + 150) { N.cur = null; if (N.queue > 0) { N.queue--; start(); } }
            }
            draw();
          });
          bar(api, btn('go', '▶ Call charge()', true) + btn('ten', 'Call ×8') + btn('crash', 'Crash server', N.crash) + sld('lat', 'latency', 5, 300, N.lat, 5, v => v + 'ms', 'sm') + sld('loss', 'loss', 0, 50, N.loss, 5, v => v + '%', 'sm') + sld('tmo', 'timeout', 50, 800, N.tmo, 25, v => v + 'ms', 'sm'), (b, el) => {
            if (b === 'go' && !N.cur) start();
            if (b === 'ten') { N.queue += N.cur ? 8 : 7; if (!N.cur) start(); }
            if (b === 'crash') { N.crash = !N.crash; el.classList.toggle('pri', N.crash); }
            if (b === 'lat' || b === 'loss' || b === 'tmo') N[b] = +el.value;
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Calling with a deadline (gRPC, Python)', ['try:', `    r = stub.Charge(req, timeout=${(st.nl ? st.nl.tmo : 300) / 1000})`, '    show_receipt(r)', 'except grpc.RpcError as e:', '    if e.code() == grpc.StatusCode.DEADLINE_EXCEEDED:', '        # did it run? we CANNOT know.', '        # retry only if Charge is idempotent', '        ...', '    elif e.code() == grpc.StatusCode.UNAVAILABLE:', '        ...   # server down / unreachable'], 'py', st.nl && st.nl.hist[0] ? (st.nl.hist[0].client === 'OK' ? [1, 2] : [4, 5, 6]) : [1]),
        panel: st => { const N = st.nl || { hist: [] }, H = N.hist; return { title: 'Client view vs truth', rows: [{ k: 'Local call', sub: 'can it be lost?', v: 'never' }, { k: 'OK', v: H.filter(h => h.client === 'OK').length }, { k: 'Timeout, never ran', v: H.filter(h => h.client !== 'OK' && !h.ran).length }, { k: 'Timeout, but RAN', v: H.filter(h => h.client !== 'OK' && h.ran).length, hl: true }], foot: 'Latencies are simulated (illustrative). Shorter timeouts fail fast but give up on calls that would have succeeded.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'REST, gRPC, GraphQL & idempotent APIs', tag: 'Deep dive',
        body: `<p>Three popular API styles. <b>REST</b>: resources and HTTP verbs, JSON, cacheable, but screens often need several round trips and get fields they don't use. <b>gRPC</b>: protobuf over HTTP/2, typed and compact, great between services. <b>GraphQL</b>: the client asks for exactly the fields it needs in one query.</p>
               <p>Load the same profile screen each way, then try <b>Retries</b>.</p>`,
        note: ['Idempotency by design', 'HTTP defines GET, PUT and DELETE as <b>idempotent</b> (RFC 9110); POST is not. Make writes safe to retry with PUT-to-a-known-id or an <code>Idempotency-Key</code> header; gRPC even lets a method declare <code>idempotency_level = IDEMPOTENT</code>.'],
        scene(api) {
          const st = api.st; const tm = timers(api);
          if (!st.retry) st.retry = { email: 'ada@example.com', orders: [7, 8], next: 9, keys: {}, sending: null, k: 0, log: [] };
          const Rt = st.retry; let anim = null;
          const draw = () => {
            let s = '';
            const mode = st.sty;
            s += R(30, 50, 140, 90, 'acc', 14) + T(100, 82, '📱 app', 'dsa-b', 'middle') + T(100, 102, mode === 'retry' ? 'retries ×3' : 'profile screen', 'dsa-s', 'middle');
            s += R(510, 50, 140, 90, 'acc', 14) + T(580, 82, '🖥️ API', 'dsa-b', 'middle') + T(580, 102, mode === 'retry' ? 'order service' : mode === 'grpc' ? 'gRPC server' : mode === 'gql' ? 'GraphQL server' : 'REST server', 'dsa-s', 'middle');
            s += L(170, 85, 510, 85, 'thin') + L(510, 105, 170, 105, 'thin');
            if (anim) { const f = anim.f; if (f < 1) s += C(170 + f * 340, 85, 8, 'dsa-msg'); else if (f < 2) s += C(510 - (f - 1) * 340, 105, 8, 'dsa-msg acc'); s += T(340, 72, anim.lab, 'dsa-m', 'middle', 'style="font-size:11px"'); }
            if (mode !== 'retry') {
              const D = STY[mode];
              s += T(40, 175, 'request', 'dsa-s') + D.reqL.map((l, i) => T(40, 196 + i * 18, l.replace(/</g, '&lt;'), 'dsa-m', 'start', 'style="font-size:11px"')).join('');
              s += T(40, 285, 'response', 'dsa-s') + D.respL.map((l, i) => T(40, 306 + i * 18, l.replace(/</g, '&lt;'), 'dsa-m', 'start', 'style="font-size:11px"')).join('');
              s += R(40, 385, 600, 30, 'alt', 8) + T(55, 405, `round trips: ${D.trips}  ·  body bytes: ${D.down}  ·  fields: ${D.used}`, 'dsa-m', 'start', 'style="font-size:11.5px"');
            } else {
              s += T(40, 172, 'click an endpoint: the app sends it 3 times (as retries after timeouts would)', 'dsa-s');
              VERBS.forEach((v, i) => { const yy = 182 + i * 34, on = Rt.sending === v.id; s += `<g data-id="v-${v.id}">${R(40, yy, 290, 28, on ? 'on' : '', 7)}${T(52, yy + 18, v.lab, 'dsa-m', 'start', 'style="font-size:11.5px"')}${T(320, yy + 18, v.idem ? 'idempotent' : 'NOT idempotent', v.idem ? 'dsa-s dsa-acc' : 'dsa-s dsa-bad', 'end')}</g>`; });
              s += R(350, 182, 290, 164, 'alt', 10) + T(365, 202, 'server state', 'dsa-s') + T(365, 226, `email: ${Rt.email}`, 'dsa-m') + T(365, 250, 'orders:', 'dsa-m');
              Rt.orders.forEach((o, i) => s += `<g>${R(425 + (i % 6) * 35, 236 + Math.floor(i / 6) * 24, 31, 20, o >= 9 ? 'on' : '', 4)}${T(440 + (i % 6) * 35, 250 + Math.floor(i / 6) * 24, o, 'dsa-m', 'middle', 'style="font-size:10.5px"')}</g>`);
              Rt.log.slice(-3).forEach((l, i) => s += T(365, 302 + i * 16, l, 'dsa-s', 'start', 'style="font-size:10.5px"'));
              s += T(340, 380, Rt.verdict || '', Rt.verdict && Rt.verdict.startsWith('✗') ? 'dsa-b dsa-bad' : 'dsa-b dsa-acc', 'middle');
            }
            api.svg(SVG(W, 425, s));
          };
          const lp = loop(api, dt => { if (anim) { anim.f += dt / 450; if (anim.f >= 2) { const a = anim; anim = null; a.done && a.done(); } } draw(); });
          const send = (lab, done) => { anim = { f: 0, lab, done }; };
          const runStyle = () => { const D = STY[st.sty]; const labs = st.sty === 'rest' ? ['GET /users/42', 'GET /users/42/orders'] : st.sty === 'grpc' ? ['GetProfile(id=42)'] : ['POST /graphql'];
            let i = 0; const go = () => { if (i < labs.length) send(labs[i++], go); else api.toast(`${D.trips} round trip${D.trips > 1 ? 's' : ''}, ${D.down} bytes`); }; go(); };
          const doVerb = id => {
            const v = VERBS.find(x => x.id === id); Rt.sending = id; Rt.verdict = ''; const before = Rt.orders.length; let n = 0; const key = 'k-' + Math.random().toString(36).slice(2, 6);
            const one = () => {
              if (n === 3) { Rt.sending = null; const made = Rt.orders.length - before; Rt.verdict = id === 'post' ? `✗ 3 sends created ${made} orders` : id === 'key' ? `✓ 3 sends, 1 order (key ${key} replayed)` : '✓ 3 sends, same effect as 1'; api.refresh(); return; }
              n++;
              send(v.lab.split(' +')[0] + ` (try ${n})`, () => {
                if (id === 'put') { Rt.email = Rt.email === 'ada@example.com' ? 'ada@lovelace.dev' : Rt.email; Rt.log.push(`try ${n}: email set → 200`); }
                if (id === 'del') { const had = Rt.orders.includes(7); Rt.orders = Rt.orders.filter(o => o !== 7); Rt.log.push(`try ${n}: ${had ? '204 deleted' : '404 already gone (same state)'}`); }
                if (id === 'get') Rt.log.push(`try ${n}: 200, nothing changed`);
                if (id === 'post') { Rt.orders.push(Rt.next++); Rt.log.push(`try ${n}: 201 order ${Rt.next - 1} created`); }
                if (id === 'key') { if (Rt.keys[key]) Rt.log.push(`try ${n}: key seen → replay 201 #${Rt.keys[key]}`); else { Rt.keys[key] = Rt.next; Rt.orders.push(Rt.next++); Rt.log.push(`try ${n}: 201 order ${Rt.next - 1} created`); } }
                tm.after(150, one);
              });
            };
            one();
          };
          onClick(api, id => { if (st.sty === 'retry' && !Rt.sending && !anim) doVerb(id.slice(2)); });
          bar(api, btn('rest', 'REST', st.sty === 'rest') + btn('grpc', 'gRPC', st.sty === 'grpc') + btn('gql', 'GraphQL', st.sty === 'gql') + btn('retry', '🔁 Retries', st.sty === 'retry') + btn('go', '▶ Load profile', true) + btn('reset', 'Reset state'), (b, el, o) => {
            if (['rest', 'grpc', 'gql', 'retry'].includes(b)) { st.sty = b; anim = null; setPri(o, '[data-b=rest],[data-b=grpc],[data-b=gql],[data-b=retry]', x => x.dataset.b === b); }
            if (b === 'go') { if (st.sty === 'retry') { st.sty = 'rest'; setPri(o, '[data-b=rest],[data-b=grpc],[data-b=gql],[data-b=retry]', x => x.dataset.b === 'rest'); } runStyle(); }
            if (b === 'reset') { tm.clear(); anim = null; Object.assign(Rt, { email: 'ada@example.com', orders: [7, 8], next: 9, keys: {}, sending: null, log: [], verdict: '' }); }
            api.refresh();
          });
          lp.start();
        },
        code: st => st.sty === 'grpc' ? code('profile.proto (gRPC)', ['service Profiles {', '  rpc GetProfile(ProfileRequest) returns (Profile) {', '    option idempotency_level = NO_SIDE_EFFECTS;', '  }', '}', 'message ProfileRequest { int32 id = 1; }', 'message Profile {', '  string name = 1;', '  repeated int32 totals_cents = 2;', '}', '// HTTP/2: one connection, many streams;', '// also server/client/bidi streaming'], 'go', [1, 7, 8])
          : st.sty === 'gql' ? code('GraphQL schema + query', ['type User {', '  id: ID!  name: String!  email: String', '  orders(last: Int): [Order!]!', '}', 'type Order { id: ID!  total: Float!  status: String }', 'type Query { user(id: ID!): User }', '', '# the client picks the fields:', 'query {', '  user(id: 42) { name orders(last: 3) { total } }', '}'], 'go', [8, 9, 10])
            : st.sty === 'retry' ? code('Idempotent write, server side (Python)', ['@app.post("/orders")', 'def create_order(body, idempotency_key: str = Header()):', '    if (prev := store.get(idempotency_key)):', '        return prev               # replay, no new order', '    order = db.insert_order(body)', '    store.put(idempotency_key, order, ttl="24h")', '    return order', '', '# better still: client picks the id, server does', '# PUT /orders/{uuid}  -> naturally idempotent'], 'py', st.retry && st.retry.sending === 'key' ? [2, 3] : [])
              : code('REST: resources + verbs', ['GET    /users/42          # read one', 'GET    /users/42/orders   # read a collection', 'POST   /orders            # create (server picks id)', 'PUT    /users/42/email    # replace', 'DELETE /orders/7          # remove', '', '# cacheable: GET + Cache-Control / ETag', '# the screen needs 2 calls and gets', '# every field of every order'], 'sh', [0, 1]),
        panel: st => st.sty === 'retry' ? { title: 'Retry safety', rows: VERBS.map(v => ({ k: v.lab, v: v.idem ? 'safe to retry' : 'duplicates!', hl: st.retry && st.retry.sending === v.id })), foot: 'Idempotent ≠ same response: DELETE twice gives 204 then 404, but the <b>state</b> is the same.' }
          : { title: 'Same screen, three styles', rows: [['rest', 'REST'], ['grpc', 'gRPC'], ['gql', 'GraphQL']].map(([k, n]) => ({ k: n, sub: STY[k].trips + ' round trip' + (STY[k].trips > 1 ? 's' : ''), v: STY[k].down + ' B', hl: st.sty === k })), foot: 'Byte counts are the real encoded bodies of this toy data (HTTP headers not included). gRPC is popular service-to-service; REST and GraphQL dominate for browsers.' },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>RPC = <b>stub</b> + <b>serialization</b> + network + a handler. Pick a format (JSON for reach, <b>protobuf</b> for size and speed), evolve schemas by <b>adding</b> field numbers, and remember a remote call can be lost, so use <b>deadlines</b> and <b>idempotent</b> operations.</p>
               <p>Sandbox: break the network on purpose. Next: <a href="#/failures">Failures &amp; Partitions</a>.</p>`,
        scene(api) { pipeScene(api, 'pipe2', true); },
        code: st => code('A real gRPC service (Python)', PCODE, 'py', st.pipe2 && st.pipe2.i >= 0 && !st.pipe2.done ? SEGS[st.pipe2.i].cl : []),
        panel: st => { const P = st.pipe2 || newPipe(); return { title: 'Fault injection', rows: [{ k: 'Lose request', v: P.faults.req ? 'on' : 'off' }, { k: 'Lose reply', v: P.faults.rep ? 'on' : 'off' }, { k: 'Server crashed', v: P.faults.crash ? 'yes' : 'no' }, { k: 'Last result', v: P.done ? P.out.split('.')[0] : '–', hl: true }], foot: 'Lose the reply: the handler ran, yet the client sees the same error as when the request was lost.' }; },
        quiz: [
          { q: 'Why is a protobuf message usually smaller than the same data in JSON?', o: ['It is compressed with gzip', 'It sends small field numbers and varints instead of field names and digits as text', 'It drops random fields', 'It uses UDP'], a: 1, why: 'Each field is a one-byte tag like 0x12 instead of "name", and numbers are varints.' },
          { q: 'You delete field 2 (name) from a .proto and later add "string email = 2". What happens to old clients?', o: ['They crash at compile time', 'They read emails into the name field without any error', 'They ignore field 2', 'Nothing: numbers do not matter'], a: 1, why: 'Old readers still believe field 2 is name. Mark deleted numbers reserved.' },
          { q: 'An RPC times out. What does the client know?', o: ['The server never got the request', 'The server crashed', 'Nothing certain: it may or may not have run', 'The request ran exactly once'], a: 2, why: 'A lost request and a lost reply look identical from the client. Hence idempotent operations.' },
        ],
      },
    ],
  });
})();
