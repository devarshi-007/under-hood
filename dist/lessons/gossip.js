// Lesson · Gossip & Membership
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, Net, lk, ring, rng } = window.DSB;
  const W = 680;
  const pick = (r, n, k, not) => { const a = []; while (a.length < Math.min(k, n - 1)) { const p = Math.floor(r() * n); if (p !== not && !a.includes(p)) a.push(p); } return a; };

  // ── gossip spread on 30 nodes (push, fanout k): shared by step 2 and the recap ──
  const freshSpread = () => ({ k: 2, origin: 0, inf: null, round: 0, hist: [1], msgs: 0, dup: 0, fresh: [] });
  function spreadScene(api, key) {
    const st = api.st, S = st[key], N = 30; const net = Net(); const tm = timers(api); const r = Math.random;
    const P = ring(N, 200, 222, 172);
    let busy = false, auto = false;
    const count = () => S.inf.filter(Boolean).length;
    const reset = () => { tm.clear(); net.clear(); busy = false; auto = false; S.inf = new Array(N).fill(false); S.inf[S.origin] = true; S.round = 0; S.hist = [1]; S.msgs = 0; S.dup = 0; S.fresh = []; };
    if (!S.inf) reset();
    const draw = () => {
      let s = '';
      s += net.draw(P, () => 'acc', 4);
      P.forEach(([x, y], i) => { const on = S.inf[i], nw = S.fresh.includes(i); s += `<g data-id="n${i}" ${nw ? 'class="dsb-pop"' : ''}>${C(x, y, 11, on ? 'dsb-n lead' : 'dsb-n')}${T(x, y + 4, i + 1, on ? 'dsb-w' : 'dsb-m', 'middle', 'style="font-size:9px"')}</g>`; });
      const c = count();
      s += T(200, 205, 'round ' + S.round, 'dsb-h', 'middle') + T(200, 228, c + ' / 30 informed', 'dsb-b', 'middle') + T(200, 248, 'click a node to start there', 'dsb-s', 'middle');
      // chart: informed vs round
      const x0 = 430, x1 = 660, y0 = 300, y1 = 70, R_ = 12, X = rr => x0 + rr / R_ * (x1 - x0), Y = v => y0 - v / N * (y0 - y1);
      s += T(x0, 48, 'informed nodes per round', 'dsb-s');
      s += L(x0, y0, x1, y0, 'ink') + L(x0, y0, x0, y1, 'ink');
      [0, 15, 30].forEach(v => s += T(x0 - 6, Y(v) + 4, v, 'dsb-s', 'end'));
      [0, 4, 8, 12].forEach(v => s += T(X(v), y0 + 16, v, 'dsb-s', 'middle'));
      const lg = Math.log2(N); s += L(X(lg), y0, X(lg), y1, 'on dash') + T(X(lg) + 4, y1 + 10, 'log₂30 ≈ 4.9', 'dsb-s');
      const pts = S.hist.map((v, i) => [X(Math.min(i, R_)), Y(v)]);
      s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" style="stroke:var(--accent);stroke-width:3"/>` + pts.map(p => C(p[0], p[1], 3.5, 'dsb-n lead')).join('');
      s += T(x0, 345, 'messages sent', 'dsb-s') + T(x1, 345, S.msgs, 'dsb-m', 'end');
      s += T(x0, 367, 'wasted (already knew)', 'dsb-s') + T(x1, 367, S.dup, 'dsb-m', 'end');
      s += T(x0, 389, 'fanout k', 'dsb-s') + T(x1, 389, S.k, 'dsb-m', 'end');
      if (c === N) s += T(545, 425, `everyone knows after ${S.round} rounds`, 'dsb-b dsb-acc', 'middle');
      api.svg(SVG(W, 440, s));
    };
    const lp = loop(api, dt => { net.step(dt, m => { if (!S.inf[m.b]) { S.inf[m.b] = true; S.fresh.push(m.b); } else S.dup++; }); draw(); });
    const round = () => {
      if (busy || count() === N) return; busy = true; S.fresh = [];
      const senders = S.inf.map((v, i) => v ? i : -1).filter(i => i >= 0);
      senders.forEach(i => pick(r, N, S.k, i).forEach(p => { net.send(i, p, 'g', {}, 520); S.msgs++; }));
      lp.start();
      tm.after(580, () => {
        busy = false; S.round++; S.hist.push(count()); api.refresh(); draw();
        if (count() === N) { auto = false; lp.stop(); draw(); api.toast(`All 30 informed in <b>${S.round}</b> rounds (fanout ${S.k})`); }
        else if (auto) tm.after(260, round);
      });
    };
    onClick(api, id => { S.origin = +id.slice(1); reset(); draw(); api.refresh(); });
    bar(api, btn('go', '▶ Spread', true) + btn('step', 'Step round') + sld('k', 'fanout', 1, 5, S.k) + btn('reset', 'Reset'), (b, el) => {
      if (b === 'go') { if (count() === N) reset(); auto = true; round(); }
      if (b === 'step') { auto = false; if (count() === N) reset(); round(); }
      if (b === 'k') { S.k = +el.value; reset(); }
      if (b === 'reset') reset();
      draw(); api.refresh();
    });
    draw();
  }
  const spreadPanel = key => st => { const S = st[key], c = S.inf ? S.inf.filter(Boolean).length : 1, th = Math.log(30) / Math.log(S.k + 1) + Math.log(30) / S.k; return { title: `Push gossip · fanout ${S.k}`, rows: [{ k: 'Round', v: S.round }, { k: 'Informed', v: c + ' / 30', hl: true }, { k: 'Messages sent', v: S.msgs }, { k: 'Wasted (duplicates)', v: S.dup }, { k: 'Rough theory', sub: 'log₍ₖ₊₁₎N + ln N / k', v: '≈ ' + th.toFixed(1) + ' rounds' }], foot: 'Doubling the cluster adds only about <b>one</b> round. The waste is the price of not coordinating.' }; };

  // ── phi accrual maths (the logistic approximation of the normal CDF used by Akka) ──
  const phiOf = (t, mean, sd) => { const y = (t - mean) / sd, e = Math.exp(-y * (1.5976 + 0.070566 * y * y)); const v = t > mean ? -Math.log10(e / (1 + e)) : -Math.log10(1 - 1 / (1 + e)); return isFinite(v) ? v : 40; };
  const stats = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return { m, sd: Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) }; };
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // ── push / pull / push-pull spread (real synchronous rounds) ──
  function epidemic(N, mode, r) {
    let inf = new Uint8Array(N); inf[0] = 1; let c = 1; const curve = [1 / N];
    while (c < N && curve.length < 60) {
      const nx = inf.slice();
      for (let i = 0; i < N; i++) {
        const p = Math.floor(r() * (N - 1)); const q = p >= i ? p + 1 : p;
        if (mode !== 'pull' && inf[i]) nx[q] = 1;
        if (mode !== 'push' && !inf[i] && inf[q]) nx[i] = 1;
      }
      inf = nx; c = 0; for (let i = 0; i < N; i++) c += inf[i]; curve.push(c / N);
    }
    return curve;
  }
  const NS = [30, 100, 300, 1000, 3000, 10000];
  const MODES = [['push', 'push', 'var(--on)'], ['pull', 'pull', '#4f6fd8'], ['pushpull', 'push-pull', 'var(--accent)']];

  // ── SWIM layout ──
  const SP = [[100, 205], [580, 205], [215, 370], [340, 395], [465, 370]];
  const SN = ['A', 'B', 'C', 'D', 'E'];

  Course.register({
    id: 'gossip',
    state: () => ({
      mesh: { N: 12, mode: 'all' },
      sp: freshSpread(), sp2: Object.assign(freshSpread(), { k: 3 }),
      hb: { tfail: 5, viewer: 0, down: [], tab: null, last: null, now: 0 },
      sw: { scen: 'cut', ind: true, status: 'alive', fails: 0, log: [], periods: 0, phase: '' },
      phi: { thr: 8, jit: false, stop: false, phi: 0, m: 1000, sd: 60, since: 0 },
      pp: { ni: 3, res: null, seed: 1 },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Who is in the cluster?', tag: 'Play',
        body: `<p>Every node needs a <b>membership list</b>: who is up, who has died, who just joined. The naive way is for everyone to <b>heartbeat everyone</b>. That costs <b>N(N−1)</b> messages per second, which grows with the square of the cluster size.</p>
               <p>Slide the cluster size up under both schemes and watch the traffic.</p>`,
        note: ['Why not a central list?', 'A single registry is simple, and systems like ZooKeeper or etcd do this for small clusters. But it is a bottleneck and a single point of failure. <b>Gossip</b> has no centre at all.'],
        scene(api) {
          const st = api.st, M = st.mesh; const net = Net(); let acc = 900, shown = 0;
          const draw = () => {
            const P = ring(M.N, 205, 220, 165), big = M.N > 24;
            let s = '';
            if (M.mode === 'all' && M.N <= 20) for (let i = 0; i < M.N; i++) for (let j = i + 1; j < M.N; j++) s += L(P[i][0], P[i][1], P[j][0], P[j][1], 'thin');
            s += net.draw(P, m => m.kind === 'g' ? 'acc' : 'soft', big ? 3 : 4);
            P.forEach(([x, y]) => s += C(x, y, big ? 7 : 11, 'dsb-n'));
            const all = M.N * (M.N - 1), g = M.N * 3, mx = Math.max(all, g);
            s += T(420, 70, 'messages per second', 'dsb-b');
            s += T(420, 104, 'everyone → everyone: N(N−1)', 'dsb-s') + R(420, 112, Math.max(3, all / mx * 200), 26, M.mode === 'all' ? 'bad' : 'badsoft', 5) + T(630, 130, all.toLocaleString(), 'dsb-m');
            s += T(420, 168, 'gossip, fanout 3: 3N', 'dsb-s') + R(420, 176, Math.max(3, g / mx * 200), 26, M.mode === 'gossip' ? 'teal' : 'acc', 5) + T(630, 194, g.toLocaleString(), 'dsb-m');
            s += T(420, 250, 'at 1,000 nodes:', 'dsb-b') + T(420, 272, 'all-to-all  999,000 msgs/s', 'dsb-m dsb-bad') + T(420, 292, 'gossip        3,000 msgs/s', 'dsb-m dsb-acc');
            s += T(420, 330, 'each gossip message carries', 'dsb-s') + T(420, 346, 'the sender\'s whole view, so', 'dsb-s') + T(420, 362, 'news still reaches everyone.', 'dsb-s');
            if (shown) s += T(205, 430, `drawing ${shown} of ${(M.mode === 'all' ? all : g).toLocaleString()} messages this second`, 'dsb-s', 'middle');
            api.svg(SVG(W, 445, s));
          };
          const emit = () => {
            const N = M.N; let list = [];
            if (M.mode === 'all') { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) list.push([i, j]); }
            else for (let i = 0; i < N; i++) pick(Math.random, N, 3, i).forEach(p => list.push([i, p]));
            const total = list.length; if (list.length > 320) list = list.sort(() => Math.random() - 0.5).slice(0, 320);
            shown = total > 320 ? 320 : 0;
            list.forEach(([a, b]) => net.send(a, b, M.mode === 'all' ? 'a' : 'g', {}, 650 + Math.random() * 150));
          };
          const lp = loop(api, dt => { acc += dt; if (acc >= 1000) { acc = 0; emit(); } net.step(dt, () => {}); draw(); });
          bar(api, btn('all', 'Everyone pings everyone', M.mode === 'all') + btn('gossip', 'Gossip (fanout 3)', M.mode === 'gossip') + sld('N', 'nodes', 4, 40, M.N), (b, el, o) => {
            if (b === 'all' || b === 'gossip') { M.mode = b; net.clear(); acc = 1000; setPri(o, '[data-b=all],[data-b=gossip]', x => x.dataset.b === b); }
            if (b === 'N') { M.N = +el.value; net.clear(); acc = 1000; }
            api.refresh();
          });
          lp.start();
        },
        code: st => code(st.mesh.mode === 'all' ? 'All-to-all heartbeats' : 'Gossip heartbeats', st.mesh.mode === 'all'
          ? ['every 1s:', '    for peer in members:          # N - 1 sends', '        send(peer, Heartbeat(me))', '', `# cluster total: N(N-1) = ${st.mesh.N * (st.mesh.N - 1)} msgs/s`, '# each node also tracks N - 1 timers']
          : ['every 1s:', '    my_heartbeat += 1', '    for peer in random.sample(members, 3):', '        send(peer, MyView(table))   # all of it', '', `# cluster total: 3N = ${st.mesh.N * 3} msgs/s`, '# news hops node to node like a rumour'], 'py', st.mesh.mode === 'all' ? [1] : [2]),
        panel: st => { const N = st.mesh.N; return { title: `${N} nodes`, rows: [{ k: 'All-to-all', v: (N * (N - 1)).toLocaleString() + ' msg/s', hl: st.mesh.mode === 'all' }, { k: 'Gossip, fanout 3', v: (3 * N).toLocaleString() + ' msg/s', hl: st.mesh.mode === 'gossip' }, { k: 'Ratio', v: ((N - 1) / 3).toFixed(1) + '×' }, { k: 'Per node (all-to-all)', v: (N - 1) + ' msg/s' }, { k: 'Per node (gossip)', v: '3 msg/s' }], foot: 'Gossip keeps per-node load <b>constant</b> as the cluster grows.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Spreading a rumour', tag: 'Play',
        body: `<p>A <b>gossip</b> (or <b>epidemic</b>) protocol works like a rumour: each round, every node that knows the news tells <b>k random peers</b>. The informed set roughly multiplies each round, so the whole cluster hears it in about <b>log N</b> rounds.</p>
               <p>Press Spread. Try fanout 1 and 5. Click any node to start the rumour there.</p>`,
        note: ['History', 'Alan Demers and colleagues at <b>Xerox PARC</b> introduced epidemic algorithms in 1987 to keep the replicas of their Clearinghouse name service in sync. The maths comes from epidemiology.'],
        scene(api) { spreadScene(api, 'sp'); },
        code: st => code('One gossip round (push)', ['def gossip_round(nodes, k):', '    senders = [n for n in nodes if n.knows]', '    for n in senders:', `        for peer in random.sample(nodes, k):  # k = ${st.sp.k}`, '            peer.knows = True     # duplicates are harmless', '', '# informed roughly x(k+1) per round', '# then a slower tail finds the last few'], 'py', [3]),
        panel: spreadPanel('sp'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Heartbeat counters', tag: 'Play',
        body: `<p>Gossip can carry the membership list itself. Each node bumps its own <b>heartbeat counter</b> every round and gossips its whole table to two random peers; receivers keep the <b>maximum</b> they have seen. If a node's counter stops rising for <b>T<sub>fail</sub></b> rounds, it is marked <b>suspect</b>, then <b>dead</b>.</p>
               <p>Click a node to crash or revive it, and watch the viewer's table notice.</p>`,
        note: ['No simultaneous view', 'Different nodes learn of a death at different times: there is no single moment when "the cluster" knows. Timeouts trade speed for false alarms, as in <a href="#/failures">Failures</a>.'],
        scene(api) {
          const st = api.st, S = st.hb, N = 8; const net = Net(); const r = Math.random;
          const P = ring(N, 165, 225, 135);
          if (!S.tab) { S.tab = Array.from({ length: N }, () => new Array(N).fill(0)); S.last = Array.from({ length: N }, () => new Array(N).fill(0)); S.now = 0; }
          const status = (v, j) => { if (j === v) return 'alive'; const age = S.now - S.last[v][j]; return age > 2 * S.tfail ? 'dead' : age > S.tfail ? 'suspect' : 'alive'; };
          S.status = status;
          let acc = 0;
          const draw = () => {
            const v = S.viewer; let s = '';
            s += net.draw(P, () => 'acc', 4);
            P.forEach(([x, y], i) => {
              const dn = S.down.includes(i), b = status(v, i);
              const cls = i === v ? 'dsb-n lead' : dn ? 'dsb-n down' : b === 'alive' ? 'dsb-n' : b === 'suspect' ? 'dsb-n warm' : 'dsb-n bad';
              s += `<g data-id="n${i}">${C(x, y, 22, cls)}${T(x, y + 5, 'N' + (i + 1), i === v || (b === 'dead' && !dn) ? 'dsb-wb' : 'dsb-b', 'middle')}</g>`;
              if (dn) s += T(x + 17, y - 14, '✕', 'dsb-b dsb-bad', 'middle');
              if (i !== v && b !== 'alive') s += T(x, y + 38, b, 'dsb-s ' + (b === 'dead' ? 'dsb-bad' : 'dsb-onf'), 'middle');
            });
            s += T(165, 225, 'round ' + S.now, 'dsb-s', 'middle');
            // viewer's table
            const x0 = 350; s += R(x0, 40, 310, 34 + N * 34, 'alt', 10) + T(x0 + 155, 62, `N${v + 1}'s membership list`, 'dsb-b', 'middle');
            s += T(x0 + 16, 88, 'node', 'dsb-s') + T(x0 + 120, 88, 'heartbeat', 'dsb-s', 'middle') + T(x0 + 205, 88, 'unchanged', 'dsb-s', 'middle') + T(x0 + 290, 88, 'status', 'dsb-s', 'end');
            for (let j = 0; j < N; j++) {
              const y = 100 + j * 30, b = status(v, j), age = S.now - S.last[v][j];
              s += R(x0 + 8, y, 294, 26, b === 'dead' ? 'badsoft' : b === 'suspect' ? 'on' : '', 5);
              s += T(x0 + 16, y + 18, 'N' + (j + 1) + (j === v ? ' (me)' : ''), 'dsb-b') + T(x0 + 120, y + 18, S.tab[v][j], 'dsb-m', 'middle') + T(x0 + 205, y + 18, j === v ? '–' : age + ' rnd', 'dsb-m', 'middle') + T(x0 + 290, y + 18, b, 'dsb-b ' + (b === 'dead' ? 'dsb-bad' : b === 'suspect' ? 'dsb-onf' : 'dsb-acc'), 'end');
            }
            s += T(x0 + 155, 360, `suspect after ${S.tfail} rounds without a rise,`, 'dsb-s', 'middle') + T(x0 + 155, 376, `dead after ${2 * S.tfail}`, 'dsb-s', 'middle');
            api.svg(SVG(W, 445, s));
          };
          const tick = () => {
            S.now++;
            for (let i = 0; i < N; i++) if (!S.down.includes(i)) { S.tab[i][i]++; S.last[i][i] = S.now; }
            for (let i = 0; i < N; i++) if (!S.down.includes(i)) { pick(r, N, 2, i).forEach(p => net.send(i, p, 'g', { tab: S.tab[i].slice() }, 520)); }
            api.refresh();
          };
          const lp = loop(api, dt => {
            acc += dt; if (acc >= 900) { acc = 0; tick(); }
            net.down = new Set(S.down);
            net.step(dt, m => { const t = S.tab[m.b]; m.data.tab.forEach((h, j) => { if (h > t[j]) { t[j] = h; S.last[m.b][j] = S.now; } }); });
            draw();
          });
          onClick(api, id => { const i = +id.slice(1); if (i === S.viewer) { api.toast('That is the viewer: switch viewer to crash it'); return; } const k = S.down.indexOf(i); if (k >= 0) S.down.splice(k, 1); else S.down.push(i); api.refresh(); });
          bar(api, btn('view', '👁 Next viewer', true) + sld('tf', 'T<sub>fail</sub>', 2, 10, S.tfail, 1, v => v + ' rnd') + btn('heal', 'Revive all'), (b, el) => {
            if (b === 'view') { let v = S.viewer; do v = (v + 1) % N; while (S.down.includes(v)); S.viewer = v; }
            if (b === 'tf') S.tfail = +el.value;
            if (b === 'heal') S.down = [];
            api.refresh();
          });
          lp.start();
        },
        code: st => { const S = st.hb; const v = S.viewer; const rows = S.tab && S.status ? S.tab[v].map((h, j) => `${S.status(v, j) === 'dead' ? 'DN' : 'UN'}  10.0.0.${j + 1}   ${(1.1 + j * 0.07).toFixed(2)} GiB   16      rack1`) : []; return code('Merging gossip + what an operator sees', ['def on_gossip(their_table):', '    for node, hb in their_table.items():', '        if hb > table[node].hb:          # newer news', '            table[node] = (hb, now())  # reset its age', '', `$ nodetool status    # Cassandra, as N${v + 1} sees it (illustrative)`, '--  Address    Load       Tokens  Rack', ...rows], 'py', [2, 3]); },
        panel: st => { const S = st.hb; const N = 8; const b = S.status ? Array.from({ length: N }, (_, j) => S.status(S.viewer, j)) : []; return { title: `Viewer N${S.viewer + 1} · round ${S.now}`, rows: [{ k: 'Actually crashed', v: S.down.length ? S.down.map(i => 'N' + (i + 1)).join(', ') : 'none' }, { k: 'Viewer: suspect', v: b.filter(x => x === 'suspect').length, hl: b.includes('suspect') }, { k: 'Viewer: dead', v: b.filter(x => x === 'dead').length }, { k: 'T_fail', v: S.tfail + ' rounds' }], foot: 'Small T<sub>fail</sub> = fast detection, but an unlucky node that simply hasn\'t been gossiped to for a while gets falsely suspected.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'SWIM: ask a friend', tag: 'Play',
        body: `<p><b>SWIM</b> (Das, Gupta and Motivala, Cornell, 2002) probes instead of counting. Each period, A <b>pings</b> one random member B. No ack in time? A asks k others to <b>ping-req</b> B on its behalf. Only if nobody hears back is B <b>suspected</b>, and declared dead if that persists.</p>
               <p>Cut the A–B link: B is fine, just unreachable from A. Toggle indirect probes off to see a false positive.</p>`,
        note: ['Cheap and scalable', 'Each node sends a constant number of probes per period, whatever the cluster size. Membership changes ride <b>piggybacked</b> on those same ping and ack packets, so they spread by gossip for free.'],
        scene(api) {
          const st = api.st, S = st.sw; const net = Net();
          let t = 0, gotAck = false, via = '';
          const PER = 4300;
          const setup = () => { net.clear(); net.cut = new Set(S.scen === 'cut' ? [lk(0, 1)] : []); net.down = new Set(S.scen === 'crash' ? [1] : []); };
          const restart = () => { setup(); t = 0; gotAck = false; via = ''; S.status = 'alive'; S.fails = 0; S.log = []; S.periods = 0; S.phase = ''; };
          setup();
          const log = s => { S.log.push(s); if (S.log.length > 3) S.log.shift(); };
          const draw = () => {
            let s = '';
            [[0, 1]].concat([2, 3, 4].flatMap(h => [[0, h], [h, 1]])).forEach(([a, b]) => s += L(SP[a][0], SP[a][1], SP[b][0], SP[b][1], net.cut.has(lk(a, b)) ? 'cut' : 'thin'));
            if (net.cut.size) s += T(340, 196, '✂ link A–B lossy', 'dsb-b dsb-bad', 'middle');
            s += net.draw(SP, m => m.kind === 'ping' ? 'soft' : m.kind === 'pingreq' ? 'blue' : 'acc', 7);
            SP.forEach(([x, y], i) => {
              const dn = net.down.has(i);
              const cls = i === 0 ? 'dsb-n lead' : dn ? 'dsb-n down' : i === 1 ? (S.status === 'alive' ? 'dsb-n' : S.status === 'suspect' ? 'dsb-n warm' : 'dsb-n bad') : 'dsb-n soft';
              s += C(x, y, i < 2 ? 28 : 21, cls) + T(x, y + 6, SN[i], i === 0 || (i === 1 && S.status === 'dead') ? 'dsb-wb' : 'dsb-b', 'middle', 'style="font-size:16px"');
            });
            s += T(100, 252, 'prober', 'dsb-s', 'middle') + T(580, 252, 'target', 'dsb-s', 'middle') + T(340, 440, 'helpers (k = 3)', 'dsb-s', 'middle');
            const sc = S.status === 'alive' ? 'dsb-acc' : S.status === 'suspect' ? 'dsb-onf' : 'dsb-bad';
            s += T(580, 136, 'A thinks B is', 'dsb-s', 'middle') + T(580, 160, S.status.toUpperCase(), 'dsb-h ' + sc, 'middle');
            // period progress
            s += R(180, 108, 320, 10, 'alt', 5) + R(180, 108, 320 * Math.min(1, t / PER), 10, 'teal', 5) + T(340, 136, S.phase, 'dsb-b', 'middle');
            S.log.forEach((l, i) => s += T(340, 30 + i * 22, l, i === S.log.length - 1 ? 'dsb-m' : 'dsb-s', 'middle'));
            s += C(30, 300, 6, 'dsb-msg soft') + T(42, 304, 'ping', 'dsb-s') + C(30, 322, 6, 'dsb-msg blue') + T(42, 326, 'ping-req', 'dsb-s') + C(30, 344, 6, 'dsb-msg acc') + T(42, 348, 'ack', 'dsb-s');
            api.svg(SVG(W, 450, s));
          };
          const lp = loop(api, dt => {
            const t0 = t; t += dt;
            const at = x => t0 < x && t >= x;
            if (S.status !== 'dead') {
              if (at(1)) { S.periods++; S.phase = `period ${S.periods}: A pings B`; net.send(0, 1, 'ping', { direct: true }, 450); }
              if (at(1250) && !gotAck) { if (S.ind) { S.phase = 'no ack: A sends ping-req to C, D, E'; [2, 3, 4].forEach(h => net.send(0, h, 'pingreq', {}, 420)); } else S.phase = 'no ack… (indirect probes off)'; }
              if (at(3500)) {
                if (gotAck) { S.status = 'alive'; S.fails = 0; log(`period ${S.periods}: ack ${via} → B alive`); }
                else { S.fails++; S.status = S.fails >= 2 ? 'dead' : 'suspect'; log(`period ${S.periods}: no ack at all → B ${S.status}`); if (S.status === 'dead') { S.phase = 'B declared dead and removed'; api.toast(S.scen === 'cut' ? '<b>False positive!</b> B was healthy the whole time' : 'B really crashed: correctly declared dead'); } }
                api.refresh();
              }
              if (t >= PER) { t = 0; gotAck = false; via = ''; }
            }
            net.step(dt, m => {
              if (m.kind === 'ping') net.send(1, m.a, 'ack', { direct: m.data.direct }, 450);
              else if (m.kind === 'pingreq') net.send(m.b, 1, 'ping', {}, 420);
              else if (m.kind === 'ack') { if (m.b === 0) { gotAck = true; via = 'direct'; S.phase = 'ack from B'; } else net.send(m.b, 0, 'ack', { from: m.b }, 420); }
              if (m.kind === 'ack' && m.b === 0 && m.data.from) { via = 'via ' + SN[m.data.from]; S.phase = 'ack relayed ' + via; }
            });
            draw();
          });
          bar(api, btn('ok', 'Healthy', S.scen === 'ok') + btn('cut', '✂ Cut A–B', S.scen === 'cut') + btn('crash', '💥 Crash B', S.scen === 'crash') + btn('ind', 'Indirect probes: ' + (S.ind ? 'ON' : 'OFF'), S.ind), (b, el, o) => {
            if (['ok', 'cut', 'crash'].includes(b)) { S.scen = b; setPri(o, '[data-b=ok],[data-b=cut],[data-b=crash]', x => x.dataset.b === b); restart(); }
            if (b === 'ind') { S.ind = !S.ind; el.textContent = 'Indirect probes: ' + (S.ind ? 'ON' : 'OFF'); el.classList.toggle('pri', S.ind); restart(); }
            api.refresh();
          });
          restart(); lp.start();
        },
        code: st => code('SWIM protocol period', ['every T (protocol period):', '    B = next_member_round_robin()', '    if ping(B, timeout):  return alive(B)', '    for H in random.sample(members, k):', '        H.ping_req(B)          # "ping B for me"', '    if any_ack_before(T): return alive(B)', '    mark_suspect(B)            # gossip it', '    # not refuted within the suspicion timeout', '    # -> confirm dead (B can refute: "I\'m alive!")'], 'py', st.sw.status === 'dead' ? [6, 7, 8] : st.sw.scen === 'ok' ? [2] : st.sw.ind ? [3, 4, 5] : [6]),
        panel: st => { const S = st.sw; return { title: 'Prober A', rows: [{ k: 'Scenario', v: { ok: 'healthy', cut: 'A–B link lossy', crash: 'B crashed' }[S.scen] }, { k: 'Indirect probes', v: S.ind ? 'k = 3' : 'off' }, { k: 'Periods run', v: S.periods }, { k: 'A\'s verdict on B', v: S.status, hl: S.status !== 'alive' }, { k: 'Truth', v: S.scen === 'crash' ? 'dead' : 'alive' }], foot: 'Indirect probes route around one bad path. A truly dead B is still found within a couple of periods.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Phi accrual: how suspicious?', tag: 'Play',
        body: `<p>A fixed timeout gives a yes/no answer. The <b>phi accrual detector</b> (Hayashibara et al., 2004) outputs a <b>suspicion level</b> instead. It learns the heartbeat interval's mean and spread, then asks: how likely is a beat <i>this</i> late? <b>φ = −log₁₀ P(later)</b>, so φ = 8 means a 1 in 10⁸ chance of being wrong.</p>
               <p>Stop the heartbeats, fake a GC pause, or make the network jittery.</p>`,
        note: ['In production', '<b>Cassandra</b> convicts a node at <code>phi_convict_threshold: 8</code> (default) and uses an exponential model of intervals. <b>Akka</b> Cluster uses the normal model drawn here, also with threshold 8.'],
        scene(api) {
          const st = api.st, S = st.phi; const r = Math.random;
          let now = 0, lastBeat = 0, next = 1000, gc = false; const beats = [], hist = [], samples = [];
          for (let i = 0; i < 30; i++) hist.push(1000 + gauss(r) * 60);
          const WIN = 10000, x0 = 40, x1 = 460, X = t => x1 - (now - t) / WIN * (x1 - x0);
          const py0 = 360, py1 = 140, PMAX = 16, Y = p => py0 - Math.min(p, PMAX) / PMAX * (py0 - py1);
          let fr = 0;
          const draw = () => {
            const { m, sd } = stats(hist), sdu = Math.max(sd, 100), since = now - lastBeat, phi = phiOf(since, m, sdu);
            Object.assign(S, { phi, m, sd, since });
            const over = phi >= S.thr;
            let s = T(x0, 52, 'heartbeats from node B', 'dsb-s') + L(x0, 85, x1, 85, 'thin');
            beats.filter(b => now - b < WIN).forEach(b => s += T(X(b), 92, '♥', 'dsb-b dsb-acc', 'middle', 'style="font-size:16px"'));
            s += T(x0, 128, 'φ (suspicion) over time', 'dsb-s');
            s += L(x0, py0, x1, py0, 'ink') + L(x0, py0, x0, py1, 'ink');
            [0, 4, 8, 12, 16].forEach(p => s += T(x0 - 6, Y(p) + 4, p, 'dsb-s', 'end'));
            const vis = samples.filter(([t]) => now - t < WIN);
            if (vis.length > 1) s += `<polyline points="${vis.map(([t, p]) => X(t).toFixed(1) + ',' + Y(p).toFixed(1)).join(' ')}" fill="none" style="stroke:var(--accent);stroke-width:2.5"/>`;
            vis.filter(([, p]) => p >= S.thr).forEach(([t, p]) => s += C(X(t), Y(p), 2.5, 'dsb-msg bad', 'style="stroke:none"'));
            s += L(x0, Y(S.thr), x1, Y(S.thr), 'bad dash') + T(x1, Y(S.thr) - 6, 'threshold ' + S.thr, 'dsb-s dsb-bad', 'end');
            s += T(x0, 386, '← 10 seconds ago', 'dsb-s') + T(x1, 386, 'now', 'dsb-s', 'end');
            s += T(250, 24, over ? `φ = ${phi > 39 ? '≥40' : phi.toFixed(1)}: B is CONVICTED (suspected down)` : `φ = ${phi.toFixed(2)}: B looks fine`, 'dsb-b ' + (over ? 'dsb-bad' : 'dsb-acc'), 'middle');
            // right: interval histogram with tail
            const hx0 = 490, hx1 = 665, hy0 = 300, hy1 = 150, TMAX = 3000, HX = t => hx0 + Math.min(t, TMAX) / TMAX * (hx1 - hx0);
            s += T(hx0, 128, 'learned intervals (ms)', 'dsb-s');
            const bins = new Array(30).fill(0); hist.forEach(v => bins[Math.min(29, Math.floor(v / 100))]++); const bm = Math.max(...bins);
            bins.forEach((c, i) => { if (c) { const h = c / bm * (hy0 - hy1 - 20); s += R(HX(i * 100) + 0.5, hy0 - h, (hx1 - hx0) / 30 - 1, h, 'acc', 1); } });
            let curve = ''; for (let t = 0; t <= TMAX; t += 25) { const d = Math.exp(-0.5 * ((t - m) / sdu) ** 2); curve += `${HX(t).toFixed(1)},${(hy0 - d * (hy0 - hy1 - 20)).toFixed(1)} `; }
            s += `<polyline points="${curve}" fill="none" style="stroke:var(--ink3);stroke-width:1.5"/>`;
            s += L(hx0, hy0, hx1, hy0, 'ink') + [0, 1000, 2000, 3000].map(t => T(HX(t), hy0 + 14, t / 1000 + 's', 'dsb-s', 'middle')).join('');
            s += L(HX(since), hy0, HX(since), hy1 - 4, 'bad') + T(HX(since), hy1 - 10, 'now: ' + (since / 1000).toFixed(1) + 's', 'dsb-s dsb-bad', since > 2200 ? 'end' : 'middle');
            s += T(hx0, 336, `mean ${m.toFixed(0)} ms`, 'dsb-m') + T(hx0, 356, `std  ${sd.toFixed(0)} ms`, 'dsb-m') + T(hx0, 376, `P(later) = 10^−${Math.min(phi, 40).toFixed(1)}`, 'dsb-m');
            api.svg(SVG(W, 440, s));
          };
          const lp = loop(api, dt => {
            now += dt;
            if (!S.stop && now >= next) { const iv = now - lastBeat; hist.push(iv); if (hist.length > 100) hist.shift(); lastBeat = now; beats.push(now); next = now + Math.max(200, 1000 + gauss(r) * (S.jit ? 280 : 60)) + (gc ? 4000 : 0); gc = false; }
            const { m, sd } = stats(hist); samples.push([now, phiOf(now - lastBeat, m, Math.max(sd, 100))]); while (samples.length && now - samples[0][0] > WIN + 500) samples.shift();
            while (beats.length && now - beats[0] > WIN + 500) beats.shift();
            draw(); if (++fr % 15 === 0) api.refresh();
          });
          bar(api, btn('stop', S.stop ? '▶ Resume heartbeats' : '⏹ Stop heartbeats', S.stop) + btn('gc', '⏸ GC pause 4 s') + btn('jit', 'Network: ' + (S.jit ? 'jittery' : 'calm'), S.jit) + sld('thr', 'threshold', 1, 16, S.thr), (b, el) => {
            if (b === 'stop') { S.stop = !S.stop; if (!S.stop) next = now + 1000; el.textContent = S.stop ? '▶ Resume heartbeats' : '⏹ Stop heartbeats'; el.classList.toggle('pri', S.stop); }
            if (b === 'gc') { gc = true; api.toast('B froze in a <b>4-second GC pause</b>: its next beat comes late'); }
            if (b === 'jit') { S.jit = !S.jit; el.textContent = 'Network: ' + (S.jit ? 'jittery' : 'calm'); el.classList.toggle('pri', S.jit); }
            if (b === 'thr') S.thr = +el.value;
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Phi accrual (normal model, as in Akka)', ['def phi(now):', '    t = now - last_heartbeat', '    mean, std = stats(intervals[-1000:])', '    std = max(std, min_std)          # 100 ms', '    p_later = 1 - normal_cdf(t, mean, std)', '    return -log10(p_later)', '', `# φ now = ${st.phi.phi > 39 ? '≥40' : st.phi.phi.toFixed(2)}   threshold = ${st.phi.thr}`, `# jittery history -> wider std -> slower to convict`], 'py', [4, 5]),
        panel: st => { const S = st.phi; return { title: 'Detector on node A', rows: [{ k: 'Since last beat', v: (S.since / 1000).toFixed(2) + ' s' }, { k: 'Mean interval', v: S.m.toFixed(0) + ' ms' }, { k: 'Std deviation', v: S.sd.toFixed(0) + ' ms' }, { k: 'φ', v: S.phi > 39 ? '≥ 40' : S.phi.toFixed(2), hl: S.phi >= S.thr }, { k: 'Verdict', v: S.phi >= S.thr ? 'convicted' : 'alive' }], foot: 'The same 3-second silence is alarming on a calm network and normal on a jittery one. φ adapts; a fixed timeout cannot.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Push, pull & real systems', tag: 'Deep dive',
        body: `<p>Demers' paper compared <b>push</b> (tell a random peer), <b>pull</b> (ask a random peer) and <b>push-pull</b> (exchange both ways). Push is fast early but slow to find the last few; pull is the reverse; push-pull takes about <b>log₃N + O(log log N)</b> rounds (Karp et al., 2000). Periodic push-pull of full state is called <b>anti-entropy</b>.</p>
               <p>Real simulations below. Grow N to 10,000.</p>`,
        note: ['In the wild', '<b>Cassandra</b> gossips every second in a 3-message push-pull (SYN, ACK, ACK2) of versioned digests; data replicas are repaired with Merkle trees (see <a href="#/replication">Replication</a>). <b>Consul</b> uses Serf, built on HashiCorp\'s <b>memberlist</b>: SWIM plus "Lifeguard" tweaks (2017) that cut false positives from overloaded nodes.'],
        scene(api) {
          const st = api.st, S = st.pp; const tm = timers(api); let prog = 0;
          const compute = () => { const N = NS[S.ni]; S.res = MODES.map(([m]) => { const runs = [0, 1, 2, 3, 4].map(k => epidemic(N, m, rng(S.seed * 97 + k * 13 + S.ni))); const len = Math.max(...runs.map(c => c.length)); const avg = Array.from({ length: len }, (_, i) => runs.reduce((a, c) => a + (c[i] ?? 1), 0) / runs.length); return { m, avg, rounds: runs.reduce((a, c) => a + c.length - 1, 0) / runs.length }; }); prog = 0; };
          const draw = () => {
            const N = NS[S.ni], maxR = Math.max(10, Math.ceil(Math.max(...S.res.map(r => r.avg.length)) / 5) * 5);
            const x0 = 70, x1 = 640, y0 = 330, y1 = 60, X = r => x0 + r / maxR * (x1 - x0), Y = f => y0 - f * (y0 - y1);
            let s = T(355, 34, `N = ${N.toLocaleString()} nodes · one random peer per node per round · average of 5 runs`, 'dsb-b', 'middle');
            s += L(x0, y0, x1, y0, 'ink') + L(x0, y0, x0, y1, 'ink');
            [0, 0.5, 1].forEach(f => s += T(x0 - 8, Y(f) + 4, f * 100 + '%', 'dsb-s', 'end') + L(x0, Y(f), x1, Y(f), 'thin'));
            for (let r = 0; r <= maxR; r += 5) s += T(X(r), y0 + 18, r, 'dsb-s', 'middle');
            s += T((x0 + x1) / 2, y0 + 38, 'round', 'dsb-s', 'middle');
            S.res.forEach((res, i) => {
              const col = MODES[i][2], n = Math.max(2, Math.ceil(res.avg.length * prog));
              s += `<polyline points="${res.avg.slice(0, n).map((f, r) => X(r).toFixed(1) + ',' + Y(f).toFixed(1)).join(' ')}" fill="none" style="stroke:${col};stroke-width:3"/>`;
              const y = 392 + i * 22; s += R(80, y - 11, 22, 8, '', 3, `style="fill:${col};stroke:none"`) + T(110, y - 3, MODES[i][1], 'dsb-b') + T(220, y - 3, prog >= 1 ? `everyone after ${res.rounds.toFixed(1)} rounds` : '…', 'dsb-m');
            });
            const lg2 = Math.log2(N), ln = Math.log(N);
            s += T(470, 392 - 3, `log₂N + ln N = ${(lg2 + ln).toFixed(1)}`, 'dsb-s') + T(470, 414 - 3, `log₂N + ln ln N = ${(lg2 + Math.log(ln)).toFixed(1)}`, 'dsb-s') + T(470, 436 - 3, `log₃N = ${(Math.log(N) / Math.log(3)).toFixed(1)}`, 'dsb-s');
            api.svg(SVG(W, 450, s));
          };
          const anim = () => { tm.clear(); prog = 0; const t0 = performance.now(); tm.every(30, () => { prog = Math.min(1, (performance.now() - t0) / 1400); draw(); if (prog >= 1) { tm.clear(); api.refresh(); } }); };
          bar(api, sld('n', 'N', 0, 5, S.ni, 1, v => NS[v].toLocaleString()) + btn('run', '↻ Run again', true), (b, el) => {
            if (b === 'n') S.ni = +el.value;
            if (b === 'run') S.seed++;
            compute(); anim(); api.refresh();
          });
          compute(); draw(); anim();
        },
        code: () => code('memberlist (Consul / Serf), Go', ['cfg := memberlist.DefaultLANConfig()', '// ProbeInterval  = 1s     SWIM period', '// ProbeTimeout   = 500ms  direct ack wait', '// IndirectChecks = 3      ping-req helpers', '// GossipInterval = 200ms  piggyback flush', '// GossipNodes    = 3      fanout', '// PushPullInterval = 30s  full-state anti-entropy', 'list, err := memberlist.Create(cfg)', 'list.Join([]string{"10.0.0.1"})  // any seed'], 'go', [3, 5, 6]),
        panel: st => { const S = st.pp; return { title: `N = ${NS[S.ni].toLocaleString()}`, rows: (S.res || []).map((r, i) => ({ k: MODES[i][1], v: r.rounds.toFixed(1) + ' rounds', hl: i === 2 })).concat([{ k: 'Messages per round', v: NS[S.ni].toLocaleString() + ' (all modes)' }]), foot: 'A thousand times more nodes costs only a handful of extra rounds. Push-pull wins because both sides of every exchange learn.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p><b>Gossip</b> spreads news in about <b>log N</b> rounds with constant per-node load. Heartbeat counters, <b>SWIM</b> probes with indirect <b>ping-req</b>, and <b>φ accrual</b> turn it into failure detection that avoids most false alarms. Push-pull <b>anti-entropy</b> repairs whatever slips through.</p>
               <p>Sandbox: spread a rumour with fanout 3. Next: making reads fast with <a href="#/caching">distributed caching</a>.</p>`,
        scene(api) { spreadScene(api, 'sp2'); },
        panel: spreadPanel('sp2'),
        quiz: [
          { q: 'A gossip cluster grows from 1,000 to 2,000 nodes. Roughly how does the time to spread news change?', o: ['It doubles', 'It adds about one round', 'It stays exactly the same', 'It squares'], a: 1, why: 'Spread time grows like log N: doubling N adds about one round.' },
          { q: 'Why does SWIM send ping-req through other members before suspecting B?', o: ['To encrypt the probe', 'So a problem on the single A–B path does not get a healthy B declared dead', 'To elect a leader', 'To reduce the number of messages'], a: 1, why: 'Indirect probes take different network paths, so a lossy link or busy A doesn\'t cause a false positive.' },
          { q: 'A phi accrual detector reports φ = 3 for node B. What does that mean?', o: ['B missed exactly 3 heartbeats', 'B is 3 seconds late', 'Under the learned model, a beat this late would happen about 1 time in 1,000', 'B is definitely dead'], a: 2, why: 'φ = −log₁₀ P(later). φ = 3 means P ≈ 10⁻³: suspicious but below a typical threshold of 8.' },
        ],
      },
    ],
  });
})();
