// Lesson · Byzantine Faults & Blockchains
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
  const { sha256, SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, ring, rng } = window.DSA;
  const W = 680;
  const PREV = '0000000000000000000215a8c4c1e48d76c5a37902165a27f3e9b0d14c8e6a2f';   // an illustrative previous-block hash

  // ═════════ OM(1): Lamport, Shostak & Pease 1982 ═════════
  function om1(n, traitor, order) {
    // generals 0 = commander, 1..n-1 lieutenants. Returns round-1, round-2 messages and decisions
    const flip = v => v === 'A' ? 'R' : 'A';
    const r1 = [], r2 = [];
    for (let i = 1; i < n; i++) r1.push({ a: 0, b: i, v: traitor === 0 ? (i % 2 ? 'A' : 'R') : order });
    const got = {}; r1.forEach(m => got[m.b] = m.v);
    for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) if (i !== j) r2.push({ a: i, b: j, v: traitor === i ? flip(got[i]) : got[i] });
    const dec = {}, vec = {};
    for (let j = 1; j < n; j++) { const vals = [got[j], ...r2.filter(m => m.b === j).map(m => m.v)]; vec[j] = vals; const a = vals.filter(v => v === 'A').length, r = vals.length - a; dec[j] = a > r ? 'A' : r > a ? 'R' : 'R'; }
    const loyal = [...Array(n).keys()].filter(i => i > 0 && i !== traitor);
    const agree = loyal.every(i => dec[i] === dec[loyal[0]]);
    const follow = traitor === 0 || loyal.every(i => dec[i] === order);
    return { r1, r2, dec, vec, agree, follow, ok: agree && follow, loyal };
  }

  // ═════════ PBFT normal case (n = 4, f = 1) with real quorum counting ═════════
  function pbft(view, faulty) {
    const n = 4, f = 1, P = view % n, D = 'd', X = 'x';
    const ph = { req: [], pp: [], pr: [], cm: [], rp: [] }, st = [0, 1, 2, 3].map(() => ({ pp: null, prepared: false, committed: false }));
    ph.req.push({ a: 'c', b: P, v: D });
    // pre-prepare: a faulty primary sends conflicting digests
    [0, 1, 2, 3].forEach(i => { if (i === P) return; const v = faulty === P ? (i === (P + 1) % n ? D : X) : D; ph.pp.push({ a: P, b: i, v }); st[i].pp = v; });
    st[P].pp = D;
    // prepare: every backup broadcasts what it got (a faulty backup lies)
    [0, 1, 2, 3].forEach(i => { if (i === P) return; const v = faulty === i ? X : st[i].pp; [0, 1, 2, 3].forEach(j => { if (j !== i) ph.pr.push({ a: i, b: j, v }); }); });
    [0, 1, 2, 3].forEach(i => { if (faulty === i) return; const m = ph.pr.filter(x => x.b === i && x.v === st[i].pp).length; st[i].prepared = m >= 2 * f; st[i].prepCount = m; });
    // commit: prepared replicas broadcast
    [0, 1, 2, 3].forEach(i => { if (faulty === i) { [0, 1, 2, 3].forEach(j => { if (j !== i) ph.cm.push({ a: i, b: j, v: X }); }); return; } if (!st[i].prepared) return; [0, 1, 2, 3].forEach(j => { if (j !== i) ph.cm.push({ a: i, b: j, v: st[i].pp }); }); });
    [0, 1, 2, 3].forEach(i => { if (faulty === i) return; const m = ph.cm.filter(x => x.b === i && x.v === st[i].pp).length + (st[i].prepared ? 1 : 0); st[i].cmCount = m; st[i].committed = st[i].prepared && m >= 2 * f + 1; });
    [0, 1, 2, 3].forEach(i => { if (faulty === i) { ph.rp.push({ a: i, b: 'c', v: X }); return; } if (st[i].committed) ph.rp.push({ a: i, b: 'c', v: D }); });
    const okReplies = ph.rp.filter(m => m.v === D).length;
    return { P, ph, st, done: okReplies >= f + 1, okReplies };
  }

  // ═════════ blockchain fork simulator ═════════
  function newChain() { return { blocks: [{ id: 0, p: null, h: 0, m: 'g' }], tip: { A: 0, B: 0 }, split: false, share: 0.6, pending: [], auto: false, t: 0, n: 0, orphans: 0, last: '' }; }
  const height = (Ch, id) => Ch.blocks[id].h;
  function mine(Ch, g) {
    const p = Ch.tip[g], b = { id: Ch.blocks.length, p, h: height(Ch, p) + 1, m: g }; Ch.blocks.push(b); Ch.tip[g] = b.id; Ch.n++;
    Ch.last = `group ${g} mined block ${b.id} at height ${b.h}`;
    const o = g === 'A' ? 'B' : 'A';
    if (!Ch.split) Ch.pending.push({ to: o, id: b.id, at: Ch.t + 0.6 });   // propagation delay
  }
  function receive(Ch, g, id) { if (height(Ch, id) > height(Ch, Ch.tip[g])) { const old = Ch.tip[g]; Ch.tip[g] = id; if (!isAnc(Ch, old, id)) Ch.last = `group ${g} switches to the longer chain (reorg)`; } }
  function isAnc(Ch, a, b) { while (b !== null) { if (b === a) return true; b = Ch.blocks[b].p; } return false; }
  function chainTick(Ch, dt) {
    Ch.t += dt;
    Ch.pending = Ch.pending.filter(q => { if (Ch.t >= q.at) { if (!Ch.split) receive(Ch, q.to, q.id); return false; } return true; });
    if (Ch.auto && Math.random() < dt * 0.9) mine(Ch, Math.random() < Ch.share ? 'A' : 'B');
  }
  function heal(Ch) { Ch.split = false; const best = height(Ch, Ch.tip.A) >= height(Ch, Ch.tip.B) ? Ch.tip.A : Ch.tip.B; const before = [Ch.tip.A, Ch.tip.B]; Ch.tip.A = Ch.tip.B = best; Ch.last = before[0] !== before[1] ? 'healed: everyone adopts the longest chain; the other branch is orphaned' : 'healed'; }
  function drawChain(Ch) {
    // main chain = path to the best tip; lanes for side branches
    const best = height(Ch, Ch.tip.A) >= height(Ch, Ch.tip.B) ? Ch.tip.A : Ch.tip.B, main = new Set(); for (let b = best; b !== null; b = Ch.blocks[b].p) main.add(b);
    const lane = {}; let nl = 1; Ch.blocks.forEach(b => { if (main.has(b.id)) lane[b.id] = 0; else { const pl = lane[b.p]; const sib = Ch.blocks.find(x => x.p === b.p && x.id !== b.id && x.id < b.id && lane[x.id] !== undefined && (lane[x.id] !== 0 || main.has(x.id))); lane[b.id] = (pl === 0 || main.has(b.p)) ? nl++ : pl; } });
    const maxH = Math.max(...Ch.blocks.map(b => b.h)), off = Math.max(0, maxH - 10), bx = h => 40 + (h - off) * 56, by = l => 130 + l * 70;
    let s = '';
    Ch.blocks.forEach(b => { if (b.p === null || b.h < off) return; s += L(bx(b.h - 1) + 40, by(lane[b.p] || 0) + 18, bx(b.h), by(lane[b.id]) + 18, main.has(b.id) ? 'ink' : 'dash'); });
    Ch.blocks.forEach(b => {
      if (b.h < off) return; const x = bx(b.h), y = by(lane[b.id]), col = b.m === 'A' ? '#16867d' : b.m === 'B' ? '#c97d06' : '#8a8f99';
      s += `<rect x="${x}" y="${y}" width="40" height="36" rx="6" style="fill:${main.has(b.id) ? col : 'var(--panel2)'};stroke:${col};stroke-width:2;${main.has(b.id) ? '' : 'stroke-dasharray:4 3'}"/>` + T(x + 20, y + 23, b.id ? '#' + b.id : 'gen', main.has(b.id) ? 'dsa-w' : 'dsa-m', 'middle', 'style="font-size:11px"');
      if (Ch.tip.A === b.id) s += T(x + 20, y - 8, 'A ▼', 'dsa-s', 'middle', 'style="fill:#16867d"');
      if (Ch.tip.B === b.id) s += T(x + 20, y + 52, 'B ▲', 'dsa-s', 'middle', 'style="fill:#c97d06"');
    });
    if (Ch.split) s += `<rect x="20" y="90" width="640" height="${Math.max(2, nl) * 70 + 10}" rx="12" style="fill:none;stroke:var(--bad);stroke-dasharray:6 5"/>` + T(650, 84, '✂ network split: A and B can\'t see each other\'s blocks', 'dsa-s dsa-bad', 'end');
    const orph = Ch.blocks.filter(b => !main.has(b.id)).length;
    return { s, orph, best, mainLen: height(Ch, best) };
  }

  Course.register({
    id: 'byzantine',
    state: () => ({ cz: { modes: ['ok', 'ok', 'ok', 'ok'], rule: 'first', ans: null, f: 0 }, bg: { n: 4, traitor: 2, order: 'A', t: 9 }, q: { n: 4, f: 1 }, pb: { view: 0, faulty: 3, t: 0 }, pw: { data: 'Alice pays Bob 5', nonce: 0, d: 3, mining: false, tries: 0, found: null, rate: 0 }, ch: null, ch2: null, ps: { stake: [32, 64, 16, 8], hist: null, slashed: [] } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Crash faults vs Byzantine faults', tag: 'Concept',
        body: `<p>So far nodes failed by <b>crashing</b>: they stop, but never lie. A <b>Byzantine</b> node can do anything: send wrong data, tell different nodes different stories, or act normal until it matters. Bugs, corrupted memory, hacked machines and untrusted peers all behave like this.</p>
               <p>Click replicas to make them crash or lie, then read x.</p>`,
        note: ['Why "Byzantine"?', 'Lamport chose the name for a story about Byzantine army generals, some of them traitors, who must agree on a battle plan by messenger. It stuck for "arbitrary, possibly malicious" faults.'],
        scene(api) {
          const st = api.st, Z = st.cz; const tm = timers(api);
          const P = [[110, 260], [250, 300], [430, 300], [570, 260]], CP = [340, 90];
          const draw = () => {
            let s = '';
            P.forEach(([x, y], i) => { const m = Z.modes[i]; s += L(CP[0], CP[1] + 30, x, y - 34, m === 'down' ? 'cut' : 'thin'); s += `<g data-id="r${i}">${C(x, y, 32, 'dsa-n ' + (m === 'down' ? 'down' : m === 'liar' ? 'bad' : 'lead'))}${T(x, y - 3, 'R' + (i + 1), m === 'down' ? 'dsa-b' : 'dsa-wb', 'middle')}${T(x, y + 13, m === 'down' ? 'crashed' : m === 'liar' ? 'LIAR' : 'x = 7', m === 'down' ? 'dsa-s' : 'dsa-w', 'middle', 'style="font-size:10px"')}</g>`; });
            s += R(CP[0] - 70, CP[1] - 30, 140, 60, 'ink', 12) + T(CP[0], CP[1] - 6, '💻 client', 'dsa-wb', 'middle') + T(CP[0], CP[1] + 14, Z.rule === 'first' ? 'trusts first reply' : 'waits for f+1 matching', 'dsa-w', 'middle', 'style="font-size:10.5px"');
            if (Z.ans) {
              Z.ans.forEach(a => { if (a.f >= 1 && !a.arrived) return; const [x, y] = P[a.i], f = Math.min(1, a.f); const px = x + (CP[0] - x) * f, py = y - 34 + (CP[1] + 30 - y + 34) * f; s += `<g>${C(px, py, 13, 'dsa-msg ' + (a.v === 7 ? 'acc' : 'bad'))}${T(px, py + 4, a.v, 'dsa-wb', 'middle', 'style="font-size:11px"')}</g>`; });
              const got = Z.ans.filter(a => a.arrived).map(a => a.v); const tally = {}; got.forEach(v => tally[v] = (tally[v] || 0) + 1);
              s += T(CP[0] + 90, CP[1] - 10, 'replies: ' + (got.join(', ') || '…'), 'dsa-m', 'start');
              let dec = null; if (Z.rule === 'first') dec = got.length ? got[0] : null; else { const e = Object.entries(tally).find(([v, c]) => c >= 2); dec = e ? +e[0] : null; }
              if (dec !== null) s += T(CP[0] + 90, CP[1] + 12, 'decides x = ' + dec + (dec === 7 ? '  ✓' : '  ✗ WRONG'), dec === 7 ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'start');
              Z.dec = dec;
            }
            s += T(340, 385, 'click a replica: honest → crashed → liar', 'dsa-s', 'middle');
            api.svg(SVG(W, 400, s));
          };
          const lp = loop(api, dt => { if (Z.ans) Z.ans.forEach(a => { if (!a.arrived) { a.f += dt / a.d; if (a.f >= 1) { a.arrived = true; api.refresh(); } } }); draw(); });
          onClick(api, id => { const i = +id.slice(1); Z.modes[i] = { ok: 'down', down: 'liar', liar: 'ok' }[Z.modes[i]]; Z.ans = null; api.refresh(); });
          bar(api, btn('read', '▶ Read x', true) + btn('first', 'Trust first reply', Z.rule === 'first') + btn('match', 'Wait for 2 matching', Z.rule === 'match'), (b, el, o) => {
            if (b === 'read') { const lie = [9, 3, 12, 0]; Z.ans = Z.modes.map((m, i) => m === 'down' ? null : { i, v: m === 'liar' ? lie[i] : 7, f: 0, d: m === 'liar' ? 500 + i * 60 : 800 + Math.random() * 700 }).filter(Boolean); }
            if (b === 'first' || b === 'match') { Z.rule = b; Z.ans = null; setPri(o, '[data-b=first],[data-b=match]', x => x.dataset.b === b); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Reading with Byzantine replicas (f = 1)', ['replies = ask_all("x")', '', '# crash model: any reply is the truth', 'x = replies[0]', '', '# Byzantine model: up to f replies may be lies.', '# f + 1 identical replies include >= 1 honest one', 'x = first_value_with_count(replies, f + 1)'], 'py', st.cz.rule === 'first' ? [2, 3] : [5, 6, 7]),
        panel: st => { const Z = st.cz; return { title: 'Replicas', rows: Z.modes.map((m, i) => ({ k: 'R' + (i + 1), v: m === 'ok' ? 'honest' : m === 'down' ? 'crashed (silent)' : 'Byzantine (lies)' })).concat([{ k: 'Client decided', v: Z.dec === undefined || Z.dec === null ? '–' : Z.dec, hl: true }]), foot: 'Liars here answer fast, so "trust the first reply" falls for them. Matching replies need more nodes, but tolerate lies.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The Byzantine Generals', tag: 'Play',
        body: `<p>Lamport, Shostak and Pease (<b>1982</b>): a commander sends "attack" or "retreat"; lieutenants must <b>all agree</b>, and follow the commander if it is loyal. In their <b>OM(1)</b> algorithm each lieutenant relays what it heard to the others, then takes the <b>majority</b>.</p>
               <p>Pick the traitor (click a general). With 3 generals one traitor wins; with 4 it can't.</p>`,
        note: ['The impossibility', 'With 3 generals, a lieutenant who hears "attack" from the commander and "he said retreat" from the other lieutenant can\'t tell which one is lying. No algorithm can solve it with 3 generals and 1 traitor; the paper proves you need <b>more than 3f</b>.'],
        scene(api) {
          const st = api.st, G = st.bg;
          const pos = (n, i) => i === 0 ? [340, 70] : n === 3 ? [[0, 0], [190, 290], [490, 290]][i] : [[0, 0], [130, 290], [340, 290], [550, 290]][i];
          const draw = () => {
            const r = om1(G.n, G.traitor, G.order); let s = '';
            const t = G.t;
            for (let i = 0; i < G.n; i++) for (let j = i + 1; j < G.n; j++) s += L(...pos(G.n, i), ...pos(G.n, j), 'thin');
            const dot = (m, f, bend) => { const [x1, y1] = pos(G.n, m.a), [x2, y2] = pos(G.n, m.b); const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f + (bend ? Math.sin(f * Math.PI) * bend : 0); return `<g>${C(x, y, 11, 'dsa-msg ' + (m.v === 'A' ? 'acc' : 'pink'))}${T(x, y + 4, m.v, 'dsa-wb', 'middle', 'style="font-size:10px"')}</g>`; };
            if (t < 1) r.r1.forEach(m => s += dot(m, t, 0));
            else if (t < 2) r.r2.forEach(m => s += dot(m, t - 1, m.a < m.b ? -26 : 26));
            for (let i = 0; i < G.n; i++) {
              const [x, y] = pos(G.n, i), tr = G.traitor === i, dec = i > 0 && t >= 2 ? r.dec[i] : null;
              s += `<g data-id="g${i}">${C(x, y, 34, 'dsa-n ' + (tr ? 'bad' : 'lead'))}${T(x, y - 3, i ? 'L' + i : 'CMD', 'dsa-wb', 'middle')}${T(x, y + 13, tr ? 'traitor' : 'loyal', 'dsa-w', 'middle', 'style="font-size:10px"')}</g>`;
              if (i > 0 && t >= 1) s += T(x, y + 54, 'heard: ' + (r.vec[i] || []).slice(0, t >= 2 ? 9 : 1).join(' '), 'dsa-m', 'middle', 'style="font-size:11px"');
              if (dec) s += R(x - 48, y + 64, 96, 24, tr ? 'alt' : dec === 'A' ? 'teal' : 'on', 6) + T(x, y + 81, tr ? '(ignored)' : dec === 'A' ? 'ATTACK' : 'RETREAT', tr ? 'dsa-s' : dec === 'A' ? 'dsa-wb' : 'dsa-b', 'middle', 'style="font-size:11px"');
            }
            s += T(340, 25, G.traitor === 0 ? 'commander is a traitor: sends A to some, R to others' : `commander orders ${G.order === 'A' ? 'ATTACK' : 'RETREAT'}`, 'dsa-s', 'middle');
            if (t >= 2) s += T(340, 400, r.ok ? '✓ loyal lieutenants agree' + (G.traitor ? ' and obey the commander' : '') : !r.agree ? '✗ loyal lieutenants DISAGREE' : '✗ loyal lieutenants disobeyed a loyal commander', r.ok ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'middle');
            else s += T(340, 400, t < 1 ? 'round 1: commander → lieutenants' : 'round 2: each lieutenant relays what it heard', 'dsa-t', 'middle');
            api.svg(SVG(W, 415, s));
          };
          const lp = loop(api, dt => { if (G.t < 2) { const before = G.t; G.t = Math.min(2, G.t + dt / 1500); if (before < 2 && G.t >= 2) { api.refresh(); const r = om1(G.n, G.traitor, G.order); if (!r.ok) api.toast('One traitor defeated OM(1) with only <b>3</b> generals'); } } draw(); });
          onClick(api, id => { const i = +id.slice(1); G.traitor = G.traitor === i ? -1 : i; G.t = 0; api.refresh(); });
          bar(api, btn('n3', '3 generals', G.n === 3) + btn('n4', '4 generals', G.n === 4) + btn('ord', 'Order: ' + (G.order === 'A' ? 'ATTACK' : 'RETREAT')) + btn('run', '▶ Run OM(1)', true), (b, el, o) => {
            if (b === 'n3' || b === 'n4') { G.n = b === 'n3' ? 3 : 4; if (G.traitor >= G.n) G.traitor = G.n - 1; setPri(o, '[data-b=n3],[data-b=n4]', x => x.dataset.b === b); }
            if (b === 'ord') { G.order = G.order === 'A' ? 'R' : 'A'; el.textContent = 'Order: ' + (G.order === 'A' ? 'ATTACK' : 'RETREAT'); }
            G.t = 0; api.refresh();
          });
          lp.start();
        },
        code: st => code('OM(1), from the 1982 paper', ['# round 1', 'commander sends its order v to every lieutenant', '# round 2', 'for each lieutenant i:', '    send the value it received to every other lieutenant', '# decide', 'for each lieutenant i:', '    vals = [from commander] + [relayed by each other lieutenant]', '    decide majority(vals)        # tie -> RETREAT', '', '# works iff n >= 3f + 1  (here f = 1: n >= 4)'], 'py', st.bg.t < 1 ? [1] : st.bg.t < 2 ? [3, 4] : [7, 8, 10]),
        panel: st => { const G = st.bg, r = om1(G.n, G.traitor, G.order); return { title: `OM(1) with ${G.n} generals`, rows: r.loyal.map(i => ({ k: 'L' + i, sub: 'heard ' + r.vec[i].join(' '), v: G.t >= 2 ? (r.dec[i] === 'A' ? 'attack' : 'retreat') : '…' })).concat([{ k: 'Agreement', v: G.t >= 2 ? (r.ok ? 'yes' : 'NO') : '…', hl: true }]), foot: 'Try 3 generals with L2 as traitor, ordering ATTACK: L1 hears A and R, a tie, and retreats against a loyal commander.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Why n ≥ 3f + 1', tag: 'Play',
        body: `<p>With <b>f</b> possible traitors, you can only wait for <b>n − f</b> replies (the traitors may stay silent). Two such quorums overlap in <b>n − 2f</b> nodes, and up to f of those may be traitors. For an honest node in every overlap you need n − 2f ≥ f + 1, so <b>n ≥ 3f + 1</b>.</p>
               <p>Slide n and f. Traitors sit in the worst place: the overlap.</p>`,
        note: ['Compare crash faults', 'For crashes a majority quorum suffices: <b>n ≥ 2f + 1</b> (any two majorities share a node, and nobody lies). Byzantine tolerance costs roughly 50% more nodes: 4 to survive 1 traitor, 7 for 2, 10 for 3.'],
        scene(api) {
          const st = api.st, Q = st.q;
          const draw = () => {
            const n = Q.n, f = Math.min(Q.f, n), q = n - f, ov = Math.max(0, 2 * q - n), cx = 215, cy = 205, rr = 118;
            const pts = ring(n, cx, cy, rr, -Math.PI / 2 - Math.PI / n * (q - 1));
            const inQ1 = i => i < q, inQ2 = i => i >= n - q, inOv = i => inQ1(i) && inQ2(i);
            const ovIdx = [...Array(n).keys()].filter(inOv), traitors = new Set(ovIdx.slice(0, f)); let extra = f - traitors.size; for (let i = 0; extra > 0 && i < n; i++) if (!traitors.has(i)) { traitors.add(i); extra--; }
            let s = '';
            const arc = (from, to, r2, col, lab) => { if (to < from) return ''; const a0 = -Math.PI / 2 - Math.PI / n * (q - 1) + (from - 0.4) * 2 * Math.PI / n, a1 = -Math.PI / 2 - Math.PI / n * (q - 1) + (to + 0.4) * 2 * Math.PI / n; const large = a1 - a0 > Math.PI ? 1 : 0; return `<path d="M ${cx + r2 * Math.cos(a0)} ${cy + r2 * Math.sin(a0)} A ${r2} ${r2} 0 ${large} 1 ${cx + r2 * Math.cos(a1)} ${cy + r2 * Math.sin(a1)}" style="fill:none;stroke:${col};stroke-width:10;stroke-linecap:round;opacity:.75"/>` + T(cx + (r2 + 22) * Math.cos((a0 + a1) / 2), cy + (r2 + 22) * Math.sin((a0 + a1) / 2) + 4, lab, 'dsa-s', 'middle'); };
            if (q > 0) { s += arc(0, q - 1, rr + 34, '#4f6fd8', 'quorum 1') + arc(n - q, n - 1, rr + 52, '#c43d70', 'quorum 2'); }
            pts.forEach(([x, y], i) => { const tr = traitors.has(i), o = inOv(i); s += C(x, y, n > 10 ? 14 : 18, 'dsa-n ' + (tr ? 'bad' : o ? 'warm' : 'lead')) + T(x, y + 4, tr ? '😈' : i + 1, tr ? '' : o ? 'dsa-b' : 'dsa-wb', 'middle', 'style="font-size:11px"'); });
            const honestOv = ov - Math.min(f, ov), ok = n >= 3 * f + 1;
            s += T(455, 90, `n = ${n}, f = ${f}`, 'dsa-h', 'start');
            s += T(455, 125, `wait for q = n − f = ${q}`, 'dsa-m') + T(455, 150, `overlap = 2q − n = ${ov}`, 'dsa-m') + T(455, 175, `honest in overlap ≥ ${Math.max(0, honestOv)}`, 'dsa-m');
            s += T(455, 200, `need ≥ 1 ⇔ n ≥ 3f+1 = ${3 * f + 1}`, 'dsa-m');
            s += R(455, 230, 215, 60, ok ? 'teal' : 'bad', 12) + T(562, 256, ok ? 'agreement possible' : 'impossible', 'dsa-wb', 'middle') + T(562, 276, ok ? 'every overlap has an honest node' : 'traitors can fill the overlap', 'dsa-w', 'middle', 'style="font-size:10px"');
            api.svg(SVG(W, 400, s));
          };
          bar(api, sld('n', 'n nodes', 1, 13, Q.n, 1) + sld('f', 'f traitors', 0, 4, Q.f, 1), (b, el) => { Q[b] = +el.value; draw(); api.refresh(); if (Q.n === 3 * Q.f + 1 && Q.f > 0) api.toast(`n = ${Q.n} is the <b>minimum</b> for f = ${Q.f}`); });
          draw();
        },
        code: st => code('Quorum arithmetic', [`n, f = ${st.q.n}, ${st.q.f}`, 'q = n - f                   # replies you can count on', 'overlap = 2*q - n           # = n - 2f', 'honest_in_overlap = overlap - f', '', 'safe = honest_in_overlap >= 1', `# ${st.q.n} - ${2 * st.q.f} - ${st.q.f} = ${st.q.n - 3 * st.q.f}  ->  ${st.q.n >= 3 * st.q.f + 1 ? 'safe' : 'NOT safe'}`, '', '# PBFT, Tendermint, HotStuff: quorum = 2f + 1 of 3f + 1'], 'py', [5, 6]),
        panel: st => ({ title: 'Nodes needed', rows: [1, 2, 3, 4].map(f => ({ k: 'f = ' + f, sub: 'crash: 2f+1 = ' + (2 * f + 1), v: 'Byzantine: ' + (3 * f + 1), hl: f === st.q.f })), foot: 'Even 3f nodes are not enough: the f traitors can make two honest groups see different "majorities".' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'PBFT on four nodes', tag: 'Play',
        body: `<p><b>Practical Byzantine Fault Tolerance</b> (Castro &amp; Liskov, <b>1999</b>) runs on 3f + 1 replicas. The primary sends <b>PRE-PREPARE</b>; replicas broadcast <b>PREPARE</b> and are "prepared" with 2f matching ones; then broadcast <b>COMMIT</b> and execute with 2f + 1. The client waits for f + 1 matching replies.</p>
               <p>Click a replica to make it the traitor. Try the primary.</p>`,
        note: ['View change', 'If the primary lies or stalls, backups time out and vote to move to the next <b>view</b>, whose primary is the next replica. PBFT\'s all-to-all messages cost O(n²) per request; HotStuff (2019) cut that to linear and underlies several blockchains.'],
        scene(api) {
          const st = api.st, B = st.pb;
          const X0 = 110, X1 = 630, ph = ['req', 'pp', 'pr', 'cm', 'rp'], PL = ['request', 'pre-prepare', 'prepare', 'commit', 'reply'], cw = (X1 - X0) / 5, LY = { c: 60, 0: 125, 1: 185, 2: 245, 3: 305 };
          const draw = () => {
            const r = pbft(B.view, B.faulty); let s = '';
            [['c', 'client'], [0, 'R0'], [1, 'R1'], [2, 'R2'], [3, 'R3']].forEach(([k, n]) => { s += `<g ${k === 'c' ? '' : `data-id="r${k}"`}>${R(16, LY[k] - 15, 80, 30, k !== 'c' && B.faulty === k ? 'bad' : k === r.P ? 'teal' : 'alt', 8)}${T(56, LY[k] + 5, n + (k === r.P ? ' (primary)' : ''), (k !== 'c' && B.faulty === k) || k === r.P ? 'dsa-wb' : 'dsa-b', 'middle', 'style="font-size:11px"')}</g>` + L(X0, LY[k], X1, LY[k], 'thin'); });
            PL.forEach((p, i) => s += T(X0 + cw * (i + 0.5), 30, p, 'dsa-s', 'middle') + (i ? L(X0 + cw * i, 38, X0 + cw * i, 320, 'dash') : ''));
            ph.forEach((k, i) => { const f = Math.max(0, Math.min(1, B.t - i)); if (f <= 0) return; r.ph[k].forEach(m => { const x1 = X0 + cw * i + 6, x2 = X0 + cw * i + 6 + (cw - 12) * f, y1 = LY[m.a], y2 = LY[m.a] + (LY[m.b] - LY[m.a]) * f; s += L(x1, y1, x2, y2, m.v === 'd' ? (k === 'rp' ? 'acc' : 'ink') : 'bad', f >= 1 ? (m.v === 'd' ? 'K' : 'B') : ''); }); });
            // status chips
            [0, 1, 2, 3].forEach(i => { const z = r.st[i], y = LY[i]; if (B.faulty === i) { s += T(X1 + 8, y + 4, '😈', '', 'start'); return; } if (B.t >= 3) s += T(X1 + 6, y - 2, z.prepared ? 'P✓' : 'P✗', z.prepared ? 'dsa-m dsa-acc' : 'dsa-m dsa-bad', 'start', 'style="font-size:10px"'); if (B.t >= 4) s += T(X1 + 6, y + 11, z.committed ? 'C✓' : 'C✗', z.committed ? 'dsa-m dsa-acc' : 'dsa-m dsa-bad', 'start', 'style="font-size:10px"'); });
            if (B.t >= 5) s += T(340, 355, r.done ? `✓ client got ${r.okReplies} matching replies (needs f + 1 = 2): request executed` : `✗ no replica prepared: timeout → VIEW CHANGE to view ${B.view + 1} (primary R${(B.view + 1) % 4})`, r.done ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'middle');
            s += T(340, 380, 'black = correct digest d · red = forged digest x · P = prepared (2f matching) · C = committed (2f+1)', 'dsa-s', 'middle', 'style="font-size:10px"');
            api.svg(SVG(W, 395, s));
          };
          let told = false;
          const lp = loop(api, dt => { if (B.t < 5) { B.t = Math.min(5, B.t + dt / 1100); if (B.t >= 5) { api.refresh(); if (!told) { told = true; const r = pbft(B.view, B.faulty); if (r.done && B.faulty >= 0) api.toast('One traitor out of four: <b>still correct</b>'); } } } draw(); });
          onClick(api, id => { const i = +id.slice(1); B.faulty = B.faulty === i ? -1 : i; B.t = 0; told = false; api.refresh(); });
          bar(api, btn('run', '▶ Send request', true) + btn('vc', '↻ Next view') + btn('v0', 'Back to view 0'), b => {
            if (b === 'vc') B.view++;
            if (b === 'v0') B.view = 0;
            B.t = 0; told = false; api.refresh();
          });
          lp.start();
        },
        code: st => code('PBFT replica (normal case)', ['on PRE_PREPARE(v, n, d) from primary(v):', '    if valid and no other d for (v, n): broadcast PREPARE(v, n, d)', 'on 2f PREPARE(v, n, d) matching my pre-prepare:', '    prepared = True; broadcast COMMIT(v, n, d)', 'on 2f+1 COMMIT(v, n, d):', '    execute(request); reply(client, result)', '', '# client: accept after f+1 identical replies', '# backups: timer expires -> VIEW_CHANGE(v+1)'], 'py', st.pb.t < 2 ? [0, 1] : st.pb.t < 3 ? [2, 3] : st.pb.t < 4 ? [4, 5] : pbft(st.pb.view, st.pb.faulty).done ? [7] : [8]),
        panel: st => { const r = pbft(st.pb.view, st.pb.faulty); return { title: `View ${st.pb.view} · primary R${r.P}`, rows: [0, 1, 2, 3].map(i => ({ k: 'R' + i, sub: st.pb.faulty === i ? 'Byzantine' : `prepares ${r.st[i].prepCount || 0}/2 · commits ${r.st[i].cmCount || 0}/3`, v: st.pb.faulty === i ? 'traitor' : r.st[i].committed ? 'executed' : r.st[i].prepared ? 'prepared' : 'stuck' })).concat([{ k: 'Client', v: r.done ? 'accepted' : 'waiting', hl: true }]), foot: 'With a lying primary, no digest reaches 2f matching prepares, so nothing commits: unsafe values never execute. Then press Next view.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Proof of work: a hash lottery', tag: 'Play',
        body: `<p>PBFT needs a known list of members. Bitcoin (Nakamoto, <b>2008</b>) works with <b>anonymous</b> peers: to propose a block you must find a <b>nonce</b> that makes the block's SHA-256 hash start with enough zeros. The only way is trying, so winning is a lottery weighted by <b>computing power</b>, and fake identities buy nothing.</p>
               <p>Mine for real. Raise the difficulty. Edit the data.</p>`,
        note: ['Real numbers', 'Each extra hex zero means 16× more tries on average. Bitcoin retunes its target every <b>2016 blocks</b> to keep a block about every <b>10 minutes</b>; today that takes on the order of 10²³ hashes per block across the whole network.'],
        scene(api) {
          const st = api.st, M = st.pw;
          const prev = PREV;
          const msg = () => `${prev}|${M.data}|${M.nonce}`;
          const draw = () => {
            const h = sha256(msg()), z = h.match(/^0*/)[0].length, ok = z >= M.d;
            let s = R(30, 20, 620, 190, ok ? 'acc' : 'alt', 14) + T(50, 46, 'block header', 'dsa-s');
            s += T(50, 72, 'prev hash', 'dsa-s') + T(150, 72, prev.slice(0, 40) + '…', 'dsa-m', 'start', 'style="font-size:11px"');
            s += T(50, 100, 'data', 'dsa-s') + T(150, 100, M.data.replace(/&/g, '&amp;').replace(/</g, '&lt;'), 'dsa-m');
            s += T(50, 128, 'nonce', 'dsa-s') + T(150, 128, M.nonce.toLocaleString('en-US'), 'dsa-b', 'start', 'style="font-size:15px"');
            s += T(50, 162, 'SHA-256', 'dsa-s');
            const zs = h.slice(0, z), rest = h.slice(z);
            s += `<text class="dsa-m" x="150" y="162" style="font-size:12px"><tspan style="fill:${ok ? 'var(--accent)' : 'var(--on)'};font-weight:800">${zs}</tspan>${rest.slice(0, 64 - z)}</text>`;
            s += T(150, 190, `target: hash starts with ${M.d} zero${M.d > 1 ? 's' : ''} (${'0'.repeat(M.d)}…)`, 'dsa-s') + T(630, 190, ok ? '✓ VALID BLOCK' : '✗ keep trying', ok ? 'dsa-b dsa-acc' : 'dsa-b dsa-bad', 'end');
            const exp = Math.pow(16, M.d);
            s += R(30, 230, 300, 120, 'alt', 12) + T(50, 256, 'this attempt', 'dsa-s') + T(50, 282, `tries: ${M.tries.toLocaleString('en-US')}`, 'dsa-m') + T(50, 306, `speed: ${M.rate ? Math.round(M.rate).toLocaleString('en-US') + ' hashes/s' : '–'}`, 'dsa-m') + T(50, 330, M.found ? `found after ${M.found.toLocaleString('en-US')} tries` : M.mining ? 'mining…' : '', 'dsa-m dsa-acc');
            s += R(350, 230, 300, 120, 'alt', 12) + T(370, 256, 'the odds', 'dsa-s') + T(370, 282, `P(one hash wins) = 1 / ${exp.toLocaleString('en-US')}`, 'dsa-m') + T(370, 306, `expected tries ≈ ${exp.toLocaleString('en-US')}`, 'dsa-m') + T(370, 330, M.rate ? `≈ ${(exp / M.rate).toFixed(exp / M.rate < 10 ? 2 : 0)} s on this browser` : '', 'dsa-m');
            api.svg(SVG(W, 370, s));
          };
          let raf = 0;
          const stop = () => { M.mining = false; cancelAnimationFrame(raf); const b = document.querySelector('#overlay [data-b=mine]'); if (b) b.textContent = '⛏ Mine'; };
          api.onLeave(stop);
          const step = () => {
            if (!M.mining) return; const t0 = performance.now(); let k = 0;
            while (performance.now() - t0 < 14) { for (let j = 0; j < 50; j++) { M.nonce++; M.tries++; k++; const h = sha256(msg()); let z = 0; while (h[z] === '0') z++; if (z >= M.d) { M.found = M.tries; stop(); M.rate = M.rate || k / ((performance.now() - t0) / 1000); draw(); api.refresh(); api.toast(`Block found after <b>${M.tries.toLocaleString('en-US')}</b> tries`); return; } } }
            const r = k / ((performance.now() - t0) / 1000); M.rate = M.rate ? M.rate * 0.8 + r * 0.2 : r;
            draw(); raf = requestAnimationFrame(step);
          };
          const o = bar(api, `<input class="sinput" data-n="data" value="${M.data}" maxlength="30" style="width:190px;font-size:13px;padding:6px 10px">` + sld('d', 'zeros', 1, 6, M.d, 1) + btn('nonce', 'nonce +1') + btn('mine', '⛏ Mine', true), (b, el) => {
            if (b === 'd') { M.d = +el.value; M.found = null; }
            if (b === 'nonce') { M.nonce++; }
            if (b === 'mine') { if (M.mining) stop(); else { M.mining = true; M.tries = 0; M.found = null; el.textContent = '⏸ Stop'; raf = requestAnimationFrame(step); } }
            draw(); api.refresh();
          });
          o.querySelector('[data-n=data]').addEventListener('input', e => { M.data = e.target.value; M.found = null; draw(); api.refresh(); });
          draw();
        },
        code: st => code('Mining (Python, same idea as Bitcoin)', ['import hashlib', '', 'def mine(prev, data, zeros):', '    nonce = 0', '    while True:', '        h = hashlib.sha256(f"{prev}|{data}|{nonce}".encode()).hexdigest()', `        if h.startswith("0" * zeros):   # zeros = ${st.pw.d}`, '            return nonce, h', '        nonce += 1', '', '# checking a block takes ONE hash: cheap to verify,', '# expensive to produce. (Bitcoin: double SHA-256', '# of an 80-byte header vs a 256-bit target.)'], 'py', st.pw.mining ? [4, 5, 6, 8] : st.pw.found ? [7, 10] : [5]),
        panel: st => { const M = st.pw; return { title: 'Mining', rows: [{ k: 'Difficulty', v: M.d + ' hex zeros' }, { k: 'Expected tries', v: Math.pow(16, M.d).toLocaleString('en-US') }, { k: 'Tries so far', v: M.tries.toLocaleString('en-US') }, { k: 'Valid?', v: sha256(`${PREV}|${M.data}|${M.nonce}`).startsWith('0'.repeat(M.d)) ? 'yes' : 'no', hl: true }], foot: 'Real SHA-256 in your browser. Change one character of the data and the hash changes completely, so the old nonce stops working.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Longest chain & forks', tag: 'Play',
        body: `<p>Each block points to the previous one. If two miners find blocks at almost the same time, the chain <b>forks</b>. Rule: always build on the <b>longest</b> chain (strictly, the one with the most work). The tie breaks when the next block lands, and the losing block is <b>orphaned</b>.</p>
               <p>Mine with two groups. Split the network, let both sides grow, then heal.</p>`,
        note: ['Probabilistic finality', 'A block can always be undone by a longer chain, but the chance drops exponentially with every block on top. Merchants traditionally wait <b>6 confirmations</b> (about an hour). A group with over 50% of the hash power could out-mine everyone: the "51% attack".'],
        scene(api) { chainScene(api, 'ch'); },
        code: st => code('Fork choice (longest / heaviest chain)', ['def on_block(b):', '    store(b)', '    best = max(tips(), key=total_work)   # most cumulative work', '    if best != head:', '        reorg(head, best)   # undo txs on the old branch,', '        head = best         # replay the new branch', '', 'def mine():', '    while True:', '        try_nonce(next_block(parent=head))'], 'py', st.ch && /switch|orphan/.test(st.ch.last) ? [2, 3, 4, 5] : [7, 8, 9]),
        panel: chainPanel('ch'),
      },
      // 7 ─────────────────────────────
      {
        title: 'Proof of stake & the trade-offs', tag: 'Deep dive',
        body: `<p><b>Proof of stake</b> replaces burned electricity with locked money. Validators deposit <b>stake</b>; the protocol picks block proposers at random, weighted by stake, and <b>slashes</b> (destroys) the deposit of anyone caught signing two conflicting blocks. Ethereum switched from PoW to PoS in <b>September 2022</b> ("the Merge").</p>
               <p>Change the stakes and draw 400 proposer slots. Then catch a validator equivocating.</p>`,
        note: ['Trade-offs, plainly', 'PoW: permissionless, simple, very energy-hungry, probabilistic finality. PoS: about 99.95% less energy (Ethereum Foundation estimate), explicit finality (~13 min on Ethereum), but more complex and favours whoever already holds stake. Classic BFT (PBFT, Tendermint): finality in seconds, but a limited validator set.'],
        scene(api) {
          const st = api.st, S = st.ps; const NM = ['V1', 'V2', 'V3', 'V4'], COL = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70'];
          const draw = () => {
            const tot = S.stake.reduce((a, b) => a + b, 0); let s = '';
            // stake bar
            let x = 40; s += T(40, 40, 'stake (ETH-like units)', 'dsa-s');
            S.stake.forEach((v, i) => { const w = 600 * v / tot; s += `<rect x="${x}" y="50" width="${Math.max(0, w - 2)}" height="34" rx="6" style="fill:${COL[i]};opacity:${S.slashed.includes(i) ? 0.35 : 1}"/>` + (w > 50 ? T(x + w / 2, 72, `${NM[i]} ${v}`, 'dsa-wb', 'middle', 'style="font-size:11px"') : ''); x += w; });
            // histogram
            s += T(40, 120, S.hist ? `proposer slots won out of ${S.hist.n}` : 'press Draw', 'dsa-s');
            NM.forEach((n, i) => { const bx = 70 + i * 140, h = S.hist ? 160 * S.hist.c[i] / Math.max(...S.hist.c, 1) : 0; s += `<g data-id="v${i}"><rect x="${bx}" y="${300 - h}" width="80" height="${h}" rx="6" style="fill:${COL[i]};opacity:${S.slashed.includes(i) ? 0.35 : 1}"/>${R(bx, 310, 80, 30, S.slashed.includes(i) ? 'badsoft' : 'alt', 6)}${T(bx + 40, 330, n + (S.slashed.includes(i) ? ' slashed' : ''), 'dsa-b', 'middle', 'style="font-size:11.5px"')}</g>`; if (S.hist) s += T(bx + 40, 292 - h, `${S.hist.c[i]} (${Math.round(100 * S.hist.c[i] / S.hist.n)}%)`, 'dsa-m', 'middle', 'style="font-size:11px"') + T(bx + 40, 356, `stake ${Math.round(100 * S.stake[i] / tot)}%`, 'dsa-s', 'middle'); });
            s += T(340, 385, 'click a validator to make it sign two conflicting blocks', 'dsa-s', 'middle');
            api.svg(SVG(W, 400, s));
          };
          if (!S.hist) setTimeout(() => { if (!S.hist) { drawSlots(); draw(); api.refresh(); } }, 0);
          const drawSlots = () => { const tot = S.stake.reduce((a, b) => a + b, 0), r = rng(Date.now() & 0xffff), c = [0, 0, 0, 0]; for (let k = 0; k < 400; k++) { let x = r() * tot; for (let i = 0; i < 4; i++) { x -= S.stake[i]; if (x < 0) { c[i]++; break; } } } S.hist = { n: 400, c }; };
          onClick(api, id => { const i = +id.slice(1); if (S.slashed.includes(i) || S.stake[i] <= 1) return; const cut = Math.max(1, Math.round(S.stake[i] / 32)); S.stake[i] = Math.max(1, Math.round(S.stake[i] / 4)); S.slashed.push(i); drawSlots(); draw(); api.refresh(); api.toast(`${NM[i]} equivocated: proof submitted, stake <b>slashed</b> and ejected`); });
          bar(api, S.stake.map((v, i) => sld('s' + i, NM[i], 1, 100, v, 1, x => x, 'sm')).join('') + btn('draw', '🎲 Draw 400 slots', true) + btn('reset', 'Reset'), (b, el) => {
            if (b[0] === 's' && b.length === 2) { S.stake[+b[1]] = +el.value; }
            if (b === 'draw') drawSlots();
            if (b === 'reset') { S.stake = [32, 64, 16, 8]; S.hist = null; S.slashed = []; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Stake-weighted proposer choice (simplified)', ['def pick_proposer(validators, seed):', '    total = sum(v.stake for v in validators)', '    x = random(seed) * total      # seed from RANDAO / VRF', '    for v in validators:', '        x -= v.stake', '        if x < 0: return v', '', 'def on_evidence(sig1, sig2):     # two blocks, same slot', '    v = signer(sig1)', '    slash(v)                     # burn part of the stake', '    eject(v)'], 'py', st.ps.slashed.length ? [7, 8, 9, 10] : [0, 1, 2, 3, 4, 5]),
        panel: st => ({ title: 'Consensus families', rows: [{ k: 'Bitcoin (PoW)', sub: 'block ≈ 10 min', v: 'finality: probabilistic' }, { k: 'Ethereum (PoS)', sub: '12 s slots', v: 'finality ≈ 2 epochs (~13 min)' }, { k: 'BFT (PBFT, Tendermint)', sub: 'known validators', v: 'finality: seconds' }, { k: 'Sybil resistance', sub: 'what a vote costs', v: 'work / stake / permission' }], foot: 'The real Ethereum penalty is subtler (an initial cut, plus more if many validators are slashed together); this toy just quarters the stake.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Byzantine nodes can lie, so agreement needs <b>n ≥ 3f + 1</b> and quorums of 2f + 1. <b>PBFT</b> does it for a known group in three phases. Open networks use <b>proof of work</b> (a hash lottery plus the longest-chain rule) or <b>proof of stake</b> (stake-weighted choice plus slashing).</p>
               <p>Sandbox: race two mining groups. Next: <a href="#/sharding">sharding</a>.</p>`,
        scene(api) { chainScene(api, 'ch2'); },
        panel: chainPanel('ch2'),
        quiz: [
          { q: 'How many replicas does a Byzantine-fault-tolerant system need to survive 2 traitors?', o: ['3', '5', '7', '9'], a: 2, why: 'n ≥ 3f + 1 = 7. Crash tolerance would need only 2f + 1 = 5.' },
          { q: 'In proof of work, why can\'t an attacker win votes by creating thousands of fake identities?', o: ['Identities are checked by a server', 'Block proposals require hash work, so identities cost nothing but also give nothing', 'Fake identities are illegal', 'SHA-256 detects them'], a: 1, why: 'Influence is proportional to computing power, not to the number of nodes.' },
          { q: 'Two miners find blocks at height 101 at the same time. What resolves the fork?', o: ['A vote', 'The block with the smaller hash', 'Whichever branch gets the next block first becomes longest', 'Both stay valid forever'], a: 2, why: 'Everyone switches to the longest (most-work) chain; the other block is orphaned.' },
        ],
      },
    ],
  });

  function chainScene(api, key) {
    const st = api.st; if (!st[key]) { st[key] = newChain(); const Ch = st[key]; for (let i = 0; i < 3; i++) { mine(Ch, i % 2 ? 'B' : 'A'); Ch.pending = []; Ch.tip.A = Ch.tip.B = Ch.blocks.length - 1; } Ch.last = 'press Auto-mine, or mine by hand'; }
    const Ch = st[key];
    const draw = () => {
      const r = drawChain(Ch); let s = r.s;
      s += T(30, 30, `main chain height ${r.mainLen} · orphaned blocks ${r.orph} · group A hash power ${Math.round(Ch.share * 100)}%`, 'dsa-m', 'start', 'style="font-size:11.5px"');
      s += T(30, 54, Ch.last, /switch|orphan/.test(Ch.last) ? 'dsa-b dsa-onf' : 'dsa-t', 'start');
      api.svg(SVG(W, 405, s));
    };
    let fr = 0, lastOrph = 0;
    const lp = loop(api, dt => { chainTick(Ch, dt / 1000); const o = drawChain(Ch).orph; if (o > lastOrph && lastOrph >= 0) { if (fr > 5) api.toast('Fork resolved: a block was <b>orphaned</b>'); } lastOrph = o; if (++fr % 20 === 0) api.refresh(); draw(); });
    bar(api, btn('auto', Ch.auto ? '⏸ Pause mining' : '▶ Auto-mine', true) + btn('a', '⛏ A finds a block') + btn('b', '⛏ B finds a block') + btn('split', Ch.split ? '🔗 Heal network' : '✂ Split network', Ch.split) + sld('sh', 'A power', 10, 90, Math.round(Ch.share * 100), 5, v => v + '%', 'sm'), (b, el) => {
      if (b === 'auto') { Ch.auto = !Ch.auto; el.textContent = Ch.auto ? '⏸ Pause mining' : '▶ Auto-mine'; }
      if (b === 'a') mine(Ch, 'A');
      if (b === 'b') mine(Ch, 'B');
      if (b === 'split') { if (Ch.split) heal(Ch); else { Ch.split = true; Ch.pending = []; Ch.last = 'network split: each side extends its own chain'; } el.textContent = Ch.split ? '🔗 Heal network' : '✂ Split network'; el.classList.toggle('pri', Ch.split); }
      if (b === 'sh') Ch.share = +el.value / 100;
      api.refresh();
    });
    lp.start();
  }
  function chainPanel(key) { return st => { const Ch = st[key]; if (!Ch) return { title: '', rows: [] }; const r = drawChain(Ch); return { title: 'Chain', rows: [{ k: 'Main chain height', v: r.mainLen }, { k: 'Blocks mined', v: Ch.n }, { k: 'Orphaned', v: r.orph, hl: r.orph > 0 }, { k: 'Group A tip', v: '#' + Ch.tip.A }, { k: 'Group B tip', v: '#' + Ch.tip.B }, { k: 'Network', v: Ch.split ? 'SPLIT' : 'connected' }], foot: 'Blocks take 0.6 s to reach the other group, so near-simultaneous finds fork even without a split. Timings are illustrative.' }; }; }
})();
