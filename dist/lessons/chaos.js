// Lesson · Testing & Chaos Engineering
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, hash32, rng } = window.DSB;
  const W = 680;

  // ═════════ 1 · interleavings of two read-modify-write increments ═════════
  const ORDERS = ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA'];
  const runOrder = seq => { let x = 0; const loc = {}, pc = { A: 0, B: 0 }, ev = []; for (const c of seq) { if (pc[c] === 0) { loc[c] = x; ev.push({ c, op: 'read', v: x }); } else { x = loc[c] + 1; ev.push({ c, op: 'write', v: x }); } pc[c]++; } return { x, ev }; };
  // one timed trial: A starts at 0, B at a random moment within ±50 ms; each read→write gap is 0.5–2 ms
  const trial = r => { const b = (r() - 0.5) * 100, ga = 0.5 + r() * 1.5, gb = 0.5 + r() * 1.5; return -gb < b && b < ga; };

  function ilScene(api) {
    const st = api.st, S = st.il; const tm = timers(api);
    const step = c => { if (S.seq.length >= 4 || S.seq.split(c).length - 1 >= 2) return; S.seq += c; if (S.seq.length === 4) { const x = runOrder(S.seq).x; api.toast(x === 2 ? 'x = 2: this order is fine' : '<b>Lost update!</b> Both read the same value, so one +1 vanished'); } draw(); api.refresh(); };
    const draw = () => {
      const { x, ev } = runOrder(S.seq);
      let s = T(30, 28, 'Two clients run increment() on one counter x, which starts at 0', 'dsb-b');
      s += R(30, 42, 520, 136, 'alt', 12);
      ['A', 'B'].forEach((c, j) => s += T(46, 72 + j * 60, 'client ' + c, 'dsb-b'));
      ev.forEach((e, i) => { const bx = 136 + i * 100, y = e.c === 'A' ? 52 : 112; s += R(bx, y, 90, 42, e.op === 'read' ? 'acc' : 'on', 8, 'class="dsb-pop"') + T(bx + 45, y + 17, e.op, 'dsb-s', 'middle') + T(bx + 45, y + 34, e.op === 'read' ? 'got ' + e.v : 'x = ' + e.v, 'dsb-m', 'middle'); });
      if (S.seq.length < 4) ['A', 'B'].forEach((c, j) => { if (S.seq.split(c).length - 1 < 2) { const bx = 136 + ev.length * 100, y = 52 + j * 60, nx = S.seq.split(c).length - 1 === 0 ? 'read' : 'write'; s += `<g data-id="${c}">${R(bx, y, 90, 42, 'ghost', 8)}${T(bx + 45, y + 26, '▶ ' + nx, 'dsb-s', 'middle')}</g>`; } });
      const done = S.seq.length === 4, bad = done && x !== 2;
      s += R(568, 42, 92, 136, bad ? 'bad' : done ? 'on' : '', 12) + T(614, 70, 'x', bad ? 'dsb-wb' : 'dsb-b', 'middle') + T(614, 130, x, bad ? 'dsb-wb' : 'dsb-h', 'middle', 'style="font-size:46px"') + T(614, 162, done ? (bad ? 'should be 2' : 'correct') : 'running', bad ? 'dsb-w' : 'dsb-s', 'middle');
      s += T(30, 212, 'All 6 possible orders. Click one to replay it:', 'dsb-b');
      ORDERS.forEach((o, i) => { const r = runOrder(o).x, bx = 30 + i * 106, cur = S.seq === o; s += `<g data-id="o${i}">${R(bx, 224, 98, 60, cur ? 'on' : r === 2 ? 'alt' : 'badsoft', 8)}${T(bx + 49, 248, o.split('').join(' '), 'dsb-m', 'middle')}${T(bx + 49, 272, 'x = ' + r + (r === 2 ? ' ✓' : ' ✗'), r === 2 ? 'dsb-s' : 'dsb-s dsb-bad', 'middle')}</g>`; });
      s += T(30, 318, '4 of the 6 orders lose an update. But with real timing, how often do they happen?', 'dsb-b');
      s += R(30, 332, 630, 34, 'alt', 8);
      if (S.tr) { const w = 630 * S.tr.n / 1000, wb = S.tr.n ? w * S.tr.bad / S.tr.n : 0; s += R(30, 332, w - wb, 34, 'teal', 8) + (wb ? R(30 + w - wb, 332, Math.max(4, wb), 34, 'bad', 3) : ''); s += T(345, 396, `${S.tr.n} timed runs · ${S.tr.bad} lost updates (${(S.tr.bad / Math.max(1, S.tr.n) * 100).toFixed(1)}%)`, 'dsb-b', 'middle'); if (S.tr.n === 1000) s += T(345, 418, 'a test that runs once passes ~97% of the time, and the bug ships', 'dsb-s', 'middle'); }
      else s += T(345, 354, 'press "Run 1000 timed trials"', 'dsb-s', 'middle');
      api.svg(SVG(W, 430, s));
    };
    onClick(api, id => { if (id === 'A' || id === 'B') step(id); else if (id[0] === 'o') { S.seq = ORDERS[+id.slice(1)]; draw(); api.refresh(); } });
    bar(api, btn('A', 'Step client A', true) + btn('B', 'Step client B', true) + btn('trials', '⏱ Run 1000 timed trials') + btn('reset', 'Reset'), b => {
      if (b === 'A' || b === 'B') step(b);
      if (b === 'reset') { S.seq = ''; draw(); }
      if (b === 'trials') { tm.clear(); const r = rng(Math.floor(Math.random() * 1e9)); S.tr = { n: 0, bad: 0 }; tm.every(25, () => { if (S.tr.n >= 1000) { tm.clear(); api.refresh(); return; } for (let k = 0; k < 40; k++) { S.tr.n++; if (trial(r)) S.tr.bad++; } draw(); }); }
      api.refresh();
    });
    draw();
  }

  // ═════════ 2 · the testing ladder ═════════
  const BUGS = [
    { n: 'Off-by-one in the request parser', w: 'one function, wrong output', lv: 0 },
    { n: 'Services disagree on a JSON field name', w: 'only shows when two services talk', lv: 1 },
    { n: 'Retry after a lost ack charges twice', w: 'needs a dropped message', lv: 2 },
    { n: 'Old leader keeps writing after a GC pause', w: 'needs a paused process', lv: 2 },
    { n: 'Stale read during a partition + concurrent write', w: 'needs a fault AND a rare interleaving', lv: 3 },
  ];
  const LV = [['Unit tests', 'ms · every commit'], ['Integration tests', 'seconds · real services'], ['Fault injection', 'minutes · drop, delay'], ];
  function ladderScene(api) {
    const st = api.st, S = st.lad; const tm = timers(api);
    const draw = () => {
      let s = T(30, 28, 'Turn test levels on (click), then run the suite', 'dsb-b');
      LV.forEach((l, k) => { const y = 300 - k * 110, on = S.on[k], cur = S.cur === k; s += `<g data-id="L${k}">${R(30 + k * 10, y, 200 - k * 20, 92, cur ? 'hot' : on ? 'acc' : 'ghost', 10)}${T(130, y + 38, l[0], 'dsb-b', 'middle')}${T(130, y + 58, l[1], 'dsb-s', 'middle')}${T(130, y + 78, on ? 'ON' : 'off', on ? 'dsb-s dsb-acc' : 'dsb-s', 'middle')}</g>`; });
      BUGS.forEach((b, i) => {
        const y = 52 + i * 70, c = S.caught[i], done = S.ran && S.cur == null;
        s += R(250, y, 410, 60, c != null ? 'on' : done ? 'badsoft' : 'alt', 10) + T(266, y + 25, b.n, 'dsb-b') + T(266, y + 45, b.w, 'dsb-s');
        if (c != null) s += T(648, y + 45, 'caught: ' + LV[c][0].toLowerCase(), 'dsb-s dsb-acc', 'end');
        else if (done) s += T(648, y + 45, 'escaped ✗', 'dsb-s dsb-bad', 'end');
        if (S.scan === i && S.cur != null) s += R(246, y - 4, 418, 68, 'dash', 12);
      });
      api.svg(SVG(W, 410, s));
    };
    const run = () => {
      tm.clear(); S.caught = [null, null, null, null, null]; S.ran = true; let t = 0;
      [0, 1, 2].filter(k => S.on[k]).forEach(k => { tm.after(t, () => { S.cur = k; draw(); }); BUGS.forEach((b, i) => tm.after(t + 150 + i * 170, () => { S.scan = i; if (b.lv === k && S.caught[i] == null) S.caught[i] = k; draw(); api.refresh(); })); t += 1100; });
      tm.after(t + 100, () => { S.cur = null; S.scan = null; draw(); api.refresh(); const esc = S.caught.filter(c => c == null).length; api.toast(esc ? `<b>${esc}</b> bug${esc > 1 ? 's' : ''} escaped to production` : 'Everything caught'); });
    };
    onClick(api, id => { const k = +id.slice(1); S.on[k] = !S.on[k]; S.ran = false; S.caught = [null, null, null, null, null]; draw(); api.refresh(); });
    bar(api, btn('run', '▶ Run test suite', true) + btn('all', 'All levels on') + btn('reset', 'Reset'), b => {
      if (b === 'run') run();
      if (b === 'all') { S.on = [true, true, true]; S.ran = false; S.caught = [null, null, null, null, null]; draw(); }
      if (b === 'reset') { tm.clear(); S.on = [true, false, false]; S.ran = false; S.cur = null; S.caught = [null, null, null, null, null]; draw(); }
      api.refresh();
    });
    draw();
  }

  // ═════════ 3/4 · Jepsen: toy replicated register + linearizability checker ═════════
  const JT = 24;
  function genOps(seed) {
    const r = rng(seed); const ops = [];
    [0, 1, 2].forEach(c => { let t = r() * 1.5; for (;;) { const d = 2 + Math.floor(r() * 3); if (t + d > JT) break; ops.push({ c, type: c === 2 ? 'r' : r() < 0.55 ? 'w' : 'r', s: +t.toFixed(2), e: +(t + d).toFixed(2) }); t += d + 0.3 + r() * 1.2; } });
    let v = 0; ops.slice().sort((a, b) => a.s - b.s).forEach(o => { if (o.type === 'w') o.v = ++v; });
    return ops;
  }
  // the store: c1→n1, c2→n2, c3→n3. Writes go to every node the coordinator can reach (n1+n2 are a majority).
  // Bug: reads are served by the LOCAL replica. A partition can only isolate n3. Healing copies n1's value to n3.
  function runStore(ops, parts, quorum) {
    const cut = t => parts.some(([a, b]) => t >= a && t < b);
    const evs = ops.map(o => ({ t: o.type === 'w' ? o.s : o.s + 1, o }));
    parts.forEach(([, b]) => { if (b < Infinity) evs.push({ t: b, heal: true }); });
    evs.sort((a, b) => a.t - b.t || (a.heal ? -1 : 1));
    const val = [0, 0, 0];
    for (const e of evs) {
      if (e.heal) { val[2] = val[0]; continue; }
      const o = e.o;
      if (o.type === 'w') { if (cut(e.t)) val[0] = val[1] = o.v; else val[0] = val[1] = val[2] = o.v; o.res = 'ok'; }
      else if (quorum && o.c === 2 && cut(e.t)) { o.res = 'fail'; o.rv = null; }
      else { o.res = 'ok'; o.rv = val[o.c]; }
    }
    return ops;
  }
  // brute-force (Wing & Gong style) search for a linearization, memoised on (placed set, register value)
  function linCheck(all) {
    const H = all.filter(o => o.res === 'ok'), n = H.length, full = 2 ** n - 1;
    const memo = new Set(), order = []; let best = [], states = 0;
    const dfs = (mask, val) => {
      states++; if (order.length > best.length) best = order.slice();
      if (mask === full) return true;
      const key = mask + ',' + val; if (memo.has(key)) return false; memo.add(key);
      let minE = Infinity; for (let i = 0; i < n; i++) if (!(mask & 2 ** i)) minE = Math.min(minE, H[i].e);
      for (let i = 0; i < n; i++) {
        if (mask & 2 ** i || H[i].s > minE) continue;
        const o = H[i];
        if (o.type === 'w' || o.rv === val) { order.push(i); if (dfs(mask + 2 ** i, o.type === 'w' ? o.v : val)) return true; order.pop(); }
      }
      return false;
    };
    const ok = dfs(0, 0);
    let wit = null;
    if (!ok) for (const r of H.filter(o => o.type === 'r').sort((a, b) => a.s - b.s)) {
      const w0 = H.find(o => o.type === 'w' && o.v === r.rv);
      const w = H.filter(o => o.type === 'w' && o.v !== r.rv && o.e < r.s && (r.rv === 0 || (w0 && w0.e < o.s))).sort((a, b) => b.e - a.e)[0];
      if (w) { wit = { r, w }; break; }
    }
    // linearization points (greedy, valid because the order respects real time)
    const pts = []; let p = -1; (ok ? order : best).forEach(i => { p = Math.max(p + 0.05, H[i].s); pts.push([H[i], Math.min(p, H[i].e)]); });
    return { ok, states, pts, wit, n };
  }
  const X = t => 90 + t * (570 / JT), LY = c => 54 + c * 50;
  function timeline(ops, parts, now, o = {}) {
    let s = '';
    parts.forEach(([a, b]) => { const x0 = X(Math.min(a, now)), x1 = X(Math.min(b, now)); if (x1 > x0) s += `<rect x="${x0}" y="42" width="${x1 - x0}" height="160" fill="var(--bad)" opacity=".12"/>` + T(x0 + 2, 39, 'n3 cut off', 'dsb-s dsb-bad'); });
    [0, 1, 2].forEach(c => s += T(18, LY(c) + 21, `c${c + 1}→n${c + 1}`, 'dsb-m') + L(X(0), LY(c) + 15, X(JT), LY(c) + 15, 'thin'));
    for (let t = 0; t <= JT; t += 4) s += L(X(t), 204, X(t), 210, 'thin') + T(X(t), 224, 't=' + t, 'dsb-s', 'middle');
    ops.forEach(op => {
      if (op.s > now) return;
      const x0 = X(op.s), x1 = X(Math.min(op.e, now)), done = op.e <= now, y = LY(op.c);
      const hot = o.mark && o.mark.has(op) ? o.mark.get(op) : '';
      const cls = hot || (op.type === 'w' ? 'acc' : op.res === 'fail' && done ? 'ghost' : 'alt');
      s += R(x0, y, x1 - x0, 30, cls, 6);
      if (x1 - x0 > 30) s += T((x0 + x1) / 2, y + 20, op.type === 'w' ? 'w ' + op.v : 'r ' + (!done ? '…' : op.res === 'fail' ? '✕' : op.rv), hot === 'bad' ? 'dsb-w' : 'dsb-m', 'middle');
    });
    if (now < JT) s += L(X(now), 36, X(now), 204, 'on');
    return s;
  }
  const clone = ops => ops.map(o => Object.assign({}, o));

  function jepsenScene(api) {
    const st = api.st, J = st.jp;
    if (!J.ops) J.ops = genOps(J.seed);
    const partsNow = () => J.parts.map(([a, b]) => [a, b == null ? Infinity : b]);
    const draw = () => {
      runStore(J.ops, partsNow(), J.quorum);
      let s = T(18, 24, 'History: each bar is one operation, from invoke to reply', 'dsb-b');
      s += timeline(J.ops, partsNow(), J.now);
      const cut = J.parts.some(([a, b]) => b == null);
      const P = [[120, 290], [120, 390], [300, 340]], v = [0, 0, 0];
      // node values at "now"
      const val = [0, 0, 0]; { const ps = partsNow(); const cutAt = t => ps.some(([a, b]) => t >= a && t < b); const evs = J.ops.filter(o => o.type === 'w' && o.s <= J.now).map(o => ({ t: o.s, o })); ps.forEach(([, b]) => { if (b <= J.now) evs.push({ t: b, heal: 1 }); }); evs.sort((a, b) => a.t - b.t); evs.forEach(e => { if (e.heal) val[2] = val[0]; else if (cutAt(e.t)) val[0] = val[1] = e.o.v; else val[0] = val[1] = val[2] = e.o.v; }); }
      s += L(P[0][0], P[0][1], P[1][0], P[1][1], 'ink') + L(P[0][0], P[0][1], P[2][0], P[2][1], cut ? 'cut' : 'ink') + L(P[1][0], P[1][1], P[2][0], P[2][1], cut ? 'cut' : 'ink');
      P.forEach(([x, y], i) => s += C(x, y, 26, 'dsb-n ' + (i === 2 && cut ? 'bad' : val[i] < Math.max(...val) ? 'warm' : 'soft')) + T(x, y - 3, 'n' + (i + 1), i === 2 && cut ? 'dsb-wb' : 'dsb-b', 'middle') + T(x, y + 13, 'x=' + val[i], i === 2 && cut ? 'dsb-w' : 'dsb-m', 'middle'));
      if (cut) s += T(300, 386, '⚡ partitioned', 'dsb-b dsb-bad', 'middle');
      s += T(380, 270, 'Jepsen-style test run', 'dsb-b') + T(380, 292, 'clients: random reads + writes', 'dsb-s') + T(380, 310, 'nemesis: you (cut n3 off)', 'dsb-s') + T(380, 328, 'reads: ' + (J.quorum ? 'majority quorum' : 'local replica (fast)'), 'dsb-s');
      const fin = J.now >= JT;
      s += T(380, 360, fin ? `done: ${J.ops.length} ops recorded` : `t = ${J.now.toFixed(1)} / ${JT}`, 'dsb-b');
      if (fin) s += T(380, 382, 'next step: check this history →', 'dsb-s dsb-acc');
      api.svg(SVG(W, 410, s));
    };
    const lp = loop(api, dt => {
      J.now = Math.min(JT, J.now + dt / 1000 * 3);
      if (J.now >= JT) { lp.stop(); J.parts = J.parts.map(([a, b]) => [a, b == null ? JT : b]); runStore(J.ops, J.parts, J.quorum); st.hist = { ops: clone(J.ops), parts: J.parts.map(p => p.slice()), quorum: J.quorum }; api.toast('History recorded. Is it <b>linearizable</b>? Next step checks.'); setPlay(); }
      draw(); if ((J.fr = (J.fr || 0) + 1) % 10 === 0) api.refresh();
    });
    let o;
    const setPlay = () => { const b = o && o.querySelector('[data-b=play]'); if (b) b.textContent = lp.on ? '⏸ Pause' : J.now >= JT ? '↻ Run again' : '▶ Run'; };
    o = bar(api, btn('play', '▶ Run', true) + btn('cut', '⚡ Partition n3') + btn('q', 'Quorum reads: ' + (J.quorum ? 'ON' : 'OFF'), J.quorum) + btn('seed', '🎲 New ops'), (b, el) => {
      if (b === 'play') { if (lp.on) lp.stop(); else { if (J.now >= JT) { J.now = 0; J.parts = []; } lp.start(); } setPlay(); }
      if (b === 'cut') { if (J.now >= JT) return; const open = J.parts.find(p => p[1] == null); if (open) { open[1] = J.now; el.textContent = '⚡ Partition n3'; el.classList.remove('pri'); } else { J.parts.push([J.now, null]); el.textContent = '🩹 Heal'; el.classList.add('pri'); if (!lp.on) { lp.start(); setPlay(); } } }
      if (b === 'q') { J.quorum = !J.quorum; el.textContent = 'Quorum reads: ' + (J.quorum ? 'ON' : 'OFF'); el.classList.toggle('pri', J.quorum); }
      if (b === 'seed') { lp.stop(); J.seed = Math.floor(Math.random() * 1e6); J.ops = genOps(J.seed); J.now = 0; J.parts = []; setPlay(); }
      draw(); api.refresh();
    });
    draw();
  }

  let DEF = null;
  const defaultHist = () => { if (DEF) return DEF; for (let sd = 1; sd < 200; sd++) { const ops = runStore(genOps(sd), [[6, 16]], false); if (!linCheck(ops).ok) return (DEF = { ops, parts: [[6, 16]], quorum: false, seed: sd }); } };
  function checkScene(api) {
    const st = api.st, K = st.ck; const tm = timers(api);
    if (!K.h) K.h = st.hist ? st.hist : defaultHist();
    const draw = () => {
      const h = K.h, res = K.res, mark = new Map();
      if (res && K.shown >= res.pts.length && !res.ok && res.wit) { mark.set(res.wit.r, 'bad'); mark.set(res.wit.w, 'hot'); }
      let s = T(18, 24, (h === st.hist ? 'Your Jepsen run' : h.clean ? 'A clean run (no partition)' : 'A run with a partition at t=6..16') + ` · ${h.ops.filter(o => o.res === 'ok').length} completed ops`, 'dsb-b');
      s += timeline(h.ops, h.parts, JT, { mark });
      if (res) {
        const pts = res.pts.slice(0, K.shown);
        if (pts.length > 1) s += `<polyline points="${pts.map(([op, p]) => X(p) + ',' + (LY(op.c) + 15)).join(' ')}" fill="none" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 3"/>`;
        pts.forEach(([op, p], i) => s += C(X(p), LY(op.c) + 15, 5, 'dsb-msg ink') + (i < 30 ? '' : ''));
        if (K.shown >= res.pts.length) {
          if (res.ok) s += T(340, 268, '✓ Linearizable', 'dsb-h dsb-acc', 'middle') + T(340, 292, 'the dots are one legal single-copy order: every op takes effect at an instant inside its bar', 'dsb-s', 'middle') + T(340, 312, `search explored ${res.states} states`, 'dsb-s', 'middle');
          else {
            s += T(340, 262, '✗ NOT linearizable', 'dsb-h dsb-bad', 'middle') + T(340, 286, `the search got ${res.pts.length} of ${res.n} ops into a legal order, then got stuck (${res.states} states tried)`, 'dsb-s', 'middle');
            if (res.wit) { const { r, w } = res.wit; s += L(X(w.e), LY(w.c) + 30, X(r.s), LY(r.c), 'bad', 'B'); s += T(340, 318, `write ${w.v} finished at t=${w.e.toFixed(1)}, yet c${r.c + 1} started a read at t=${r.s.toFixed(1)} and got ${r.rv}`, 'dsb-b', 'middle') + T(340, 340, 'a stale read: no single-copy order can explain it', 'dsb-s dsb-bad', 'middle'); }
          }
        } else s += T(340, 280, 'searching for a legal order…', 'dsb-b', 'middle');
      } else s += T(340, 280, 'Press "Check linearizability"', 'dsb-b', 'middle') + T(340, 302, 'it looks for ONE total order that respects real time and register rules', 'dsb-s', 'middle');
      s += T(340, 370, 'linearizable = behaves like a single copy, with each op atomic somewhere between invoke and reply', 'dsb-s', 'middle');
      api.svg(SVG(W, 400, s));
    };
    const check = () => { tm.clear(); K.res = linCheck(K.h.ops); K.shown = 0; const n = K.res.pts.length; for (let i = 1; i <= n; i++) tm.after(i * 110, () => { K.shown = i; draw(); if (i === n) { api.refresh(); api.toast(K.res.ok ? 'History is linearizable' : 'Checker found a <b>linearizability violation</b>'); } }); if (!n) { draw(); api.refresh(); } };
    bar(api, btn('check', '🔍 Check', true) + (st.hist ? btn('mine', 'Your run') : '') + btn('part', 'With partition') + btn('clean', 'No faults'), b => {
      if (b === 'check') { check(); return; }
      tm.clear(); K.res = null;
      if (b === 'mine') K.h = st.hist;
      if (b === 'part') K.h = defaultHist();
      if (b === 'clean') { const sd = (defaultHist().seed || 1); K.h = { ops: runStore(genOps(sd), [], false), parts: [], clean: true }; }
      draw(); api.refresh();
    });
    draw();
  }

  // ═════════ 5 · deterministic simulation ═════════
  // client increments a counter 5 times over a simulated network; every random choice comes from r()
  function simRun(r, idem) {
    const ev = []; let t = 0, count = 0; const seen = new Set(); const TO = 10;
    for (let i = 1; i <= 5; i++) {
      for (let k = 0; k < 6; k++) {
        const d1 = r() < 0.015 ? 13 : 1 + Math.floor(r() * 4), d2 = r() < 0.015 ? 13 : 1 + Math.floor(r() * 4), lq = r() < 0.015, la = r() < 0.015;
        ev.push({ ty: 'req', i, k, t0: t, t1: t + d1, lost: lq });
        let done = false;
        if (!lq) {
          const dup = idem && seen.has(i); if (!dup) { seen.add(i); count++; }
          ev.push({ ty: 'apply', i, t: t + d1, count, dup });
          ev.push({ ty: 'ack', i, t0: t + d1, t1: t + d1 + d2, lost: la, late: d1 + d2 > TO });
          done = !la && d1 + d2 <= TO;
        }
        if (done) { t = t + d1 + d2 + 1; break; }
        ev.push({ ty: 'timeout', i, t: t + TO }); t += TO;
      }
    }
    return { ev, count, ok: count === 5, end: t, fp: hash32(JSON.stringify(ev)).toString(16).padStart(8, '0') };
  }
  function simScene(api, key) {
    const st = api.st, D = st[key]; const tm = timers(api);
    const runAll = () => { D.grid = Array.from({ length: 120 }, (_, i) => simRun(rng(i + 1), D.idem).ok); };
    const draw = () => {
      let s = T(30, 28, D.grid ? `${D.grid.filter(x => !x).length} of 120 seeds fail (count ≠ 5)` : 'Run 120 seeds, each a whole test', 'dsb-b');
      for (let i = 0; i < 120; i++) { const x = 30 + (i % 12) * 26, y = 44 + Math.floor(i / 12) * 26, g = D.grid ? D.grid[i] : null, sel = D.seed === i + 1; s += `<g data-id="s${i + 1}">${R(x, y, 22, 22, g == null ? 'ghost' : g ? 'teal' : 'bad', 4)}${sel ? R(x - 3, y - 3, 28, 28, 'dash', 6) : ''}${T(x + 11, y + 15, i + 1, g == null ? 'dsb-s' : 'dsb-w', 'middle', 'style="font-size:9px"')}</g>`; }
      s += T(30, 326, 'click a seed to replay it', 'dsb-s');
      // sequence diagram
      const run = D.run, cx = 420, sx = 600;
      s += T(500, 22, D.real ? 'run with Math.random()' : D.seed ? 'replaying seed ' + D.seed : 'pick a seed', 'dsb-b', 'middle') + T(cx, 42, 'client', 'dsb-s', 'middle') + T(sx, 42, 'server', 'dsb-s', 'middle');
      s += L(cx, 48, cx, 362, 'thin') + L(sx, 48, sx, 362, 'thin');
      if (run) {
        const k = 300 / Math.max(40, run.end), Y = t => 56 + t * k, now = D.t; let lastY = -99;
        run.ev.forEach(e => {
          if (e.ty === 'req' || e.ty === 'ack') {
            if (e.t0 > now) return; const f = Math.min(1, (now - e.t0) / (e.t1 - e.t0)), a = e.ty === 'req' ? [cx, sx] : [sx, cx];
            const fe = e.lost ? Math.min(f, 0.5) : f, x2 = a[0] + (a[1] - a[0]) * fe, y2 = Y(e.t0) + (Y(e.t1) - Y(e.t0)) * fe;
            s += L(a[0], Y(e.t0), x2, y2, e.lost ? 'bad' : e.ty === 'req' ? 'acc' : e.late ? 'on' : 'ink', fe === 1 ? (e.ty === 'req' ? 'A' : 'K') : '');
            if (e.lost && f >= 0.5) s += T(x2, y2 + 4, '✕', 'dsb-b dsb-bad', 'middle');
            if (e.ty === 'req' && f > 0.02) s += T(cx - 8, Y(e.t0) + 4, e.k ? '↻ inc#' + e.i : 'inc#' + e.i, e.k ? 'dsb-s dsb-bad' : 'dsb-s', 'end');
          } else if (e.ty === 'apply' && e.t <= now) { const y = Y(e.t), dx = Math.abs(y - lastY) < 13 ? 38 : 0; lastY = dx ? -99 : y; s += T(sx + 8 + dx, y + 4, e.dup ? 'dup: skip' : 'n=' + e.count, e.count > 5 ? 'dsb-m dsb-bad' : 'dsb-m'); }
        });
        if (now >= run.end) s += T(500, 388, run.ok ? 'count = 5 ✓' : `count = ${run.count} ✗ duplicate increment`, run.ok ? 'dsb-b dsb-acc' : 'dsb-b dsb-bad', 'middle');
      }
      s += T(30, 350, 'trace fingerprint', 'dsb-s') + T(30, 372, run ? run.fp : '–', 'dsb-h');
      if (D.prevFp && run) s += T(30, 396, D.prevFp === run.fp ? 'same as last replay: deterministic' : 'different from last run!', D.prevFp === run.fp ? 'dsb-s dsb-acc' : 'dsb-s dsb-bad');
      api.svg(SVG(W, 412, s));
    };
    const play = (r, real) => { tm.clear(); D.prevFp = D.run && (real ? D.real : !D.real && D.lastSeed === D.seed) ? D.run.fp : null; D.real = real; D.lastSeed = D.seed; D.run = simRun(r, D.idem); D.t = 0; const step = Math.max(0.6, D.run.end / 70); tm.every(30, () => { D.t += step; if (D.t >= D.run.end) { D.t = D.run.end + 1; tm.clear(); api.refresh(); } draw(); }); api.refresh(); };
    onClick(api, id => { D.seed = +id.slice(1); play(rng(D.seed), false); });
    bar(api, btn('all', '▶ Run 120 seeds', true) + btn('replay', '↻ Replay') + btn('real', '🎲 Math.random') + btn('idem', 'Idempotency: ' + (D.idem ? 'ON' : 'OFF'), D.idem), (b, el) => {
      if (b === 'all') { runAll(); const bad = D.grid.findIndex(x => !x); if (bad >= 0 && !D.seed) { D.seed = bad + 1; play(rng(D.seed), false); } api.toast(D.grid.every(x => x) ? 'All 120 seeds pass' : `Found failing seeds. Seed <b>${bad + 1}</b> fails every single time.`); }
      if (b === 'replay') { if (!D.seed) D.seed = 1; play(rng(D.seed), false); }
      if (b === 'real') play(Math.random, true);
      if (b === 'idem') { D.idem = !D.idem; el.textContent = 'Idempotency: ' + (D.idem ? 'ON' : 'OFF'); el.classList.toggle('pri', D.idem); if (D.grid) runAll(); if (D.seed && !D.real) play(rng(D.seed), false); }
      draw(); api.refresh();
    });
    draw();
  }
  const simPanel = key => st => { const D = st[key]; const r = D.run; return { title: D.real ? 'Real-randomness run' : 'Seed ' + (D.seed || '–'), rows: [{ k: 'Failing seeds', v: D.grid ? D.grid.filter(x => !x).length + ' / 120' : '–' }, { k: 'Retries', v: r ? r.ev.filter(e => e.ty === 'timeout').length : '–' }, { k: 'Final count', v: r ? r.count : '–', hl: r && !r.ok }, { k: 'Fingerprint', v: r ? r.fp : '–' }], foot: D.idem ? 'With idempotency keys the server ignores repeats of inc#i, so retries are safe (see <a href="#/failures">Failures</a>).' : 'Messages are lost or delayed 1.5% of the time each: rare enough to slip past a normal test.' }; };

  // ═════════ 6 · chaos experiment on a 24-instance fleet ═════════
  const NI = 24, CAP = 55, RPS = 1000, DETECT = 2000;
  function fleetScene(api) {
    const st = api.st, F = st.fl;
    F.inst = Array.from({ length: NI }, () => ({ up: true, slow: false, downAt: 0, back: 0 }));
    F.hist = []; F.succ = 1; F.exp = null; let t = 0, acc = 0, low = 0, load = new Array(NI).fill(0);
    const routed = () => F.inst.map((_, k) => k).filter(k => F.inst[k].up || t - F.inst[k].downAt < DETECT);
    const tick = () => {
      const rt = routed(), healthy = rt.filter(k => F.inst[k].up && !F.inst[k].slow);
      load.fill(0);
      if (!rt.length) { F.succ = 0; return; }
      const per = RPS / rt.length, badN = rt.length - healthy.length, badReq = per * badN;
      let fail = F.retry ? (healthy.length ? 0 : badReq) : badReq;
      const lh = healthy.length ? per + (F.retry ? badReq / healthy.length : 0) : 0;
      if (lh > CAP) fail += (lh - CAP) * healthy.length;
      rt.forEach(k => load[k] = F.inst[k].up && !F.inst[k].slow ? lh : per);
      F.succ = Math.max(0, (RPS - fail) / RPS);
    };
    const revert = why => { F.inst.forEach(i => { if (!i.up) { i.up = true; } i.slow = false; }); F.exp = null; low = 0; if (why) api.toast(why); };
    const start = () => {
      if (F.exp) return; const idx = F.inst.map((_, k) => k).sort(() => Math.random() - 0.5).slice(0, F.blast);
      idx.forEach(k => { if (F.mode === 'kill') { F.inst[k].up = false; F.inst[k].downAt = t; } else F.inst[k].slow = true; });
      F.exp = { end: t + 6000, mode: F.mode, n: F.blast };
    };
    const draw = () => {
      let s = R(30, 34, 300, 34, 'ink', 8) + T(180, 56, `load balancer · ${RPS} req/s`, 'dsb-wb', 'middle');
      for (let z = 0; z < 3; z++) {
        const x0 = 30 + z * 102; s += R(x0, 86, 96, 228, 'alt', 10) + T(x0 + 48, 104, 'zone ' + 'abc'[z], 'dsb-s', 'middle') + L(180, 68, x0 + 48, 86, 'thin');
        for (let j = 0; j < 8; j++) {
          const k = z * 8 + j, i = F.inst[k], x = x0 + 8 + (j % 2) * 42, y = 114 + Math.floor(j / 2) * 48;
          const det = !i.up && t - i.downAt >= DETECT, cls = !i.up ? (det ? 'ghost' : 'bad') : i.slow ? 'on' : load[k] > CAP ? 'hot' : 'teal';
          s += R(x, y, 38, 40, cls, 6) + T(x + 19, y + 25, !i.up ? (det ? '–' : '✕') : i.slow ? 'slow' : Math.round(load[k]), !i.up && det ? 'dsb-s' : i.slow ? 'dsb-s' : 'dsb-w', 'middle', 'style="font-size:11px"');
        }
      }
      const pct = v => (v * 100).toFixed(1) + '%', ok = F.succ >= 0.99;
      s += T(370, 262, 'hypothesis: ≥ 99% succeed', 'dsb-b');
      s += T(370, 294, pct(F.succ), ok ? 'dsb-h dsb-acc' : 'dsb-h dsb-bad', 'start', 'style="font-size:26px"') + T(470, 292, ok ? 'holds' : 'broken: a weakness!', ok ? 'dsb-s dsb-acc' : 'dsb-s dsb-bad');
      s += T(370, 314, F.exp ? `${F.exp.mode === 'kill' ? 'killed' : 'slowed'} ${F.exp.n} of ${NI} · ${Math.max(0, (F.exp.end - t) / 1000).toFixed(1)} s left` : 'no experiment running', 'dsb-s');
      // chart
      const cx0 = 370, cx1 = 640, cy0 = 56, cy1 = 236, Y = v => cy1 - (Math.max(0.5, v) - 0.5) / 0.5 * (cy1 - cy0);
      s += T(cx0, 46, 'success rate, last 15 s', 'dsb-b') + R(cx0, cy0, cx1 - cx0, cy1 - cy0, 'alt', 6);
      [1, 0.9, 0.8, 0.7, 0.6, 0.5].forEach(v => s += T(cx1 + 4, Y(v) + 4, Math.round(v * 100), 'dsb-s'));
      s += L(cx0, Y(0.99), cx1, Y(0.99), 'on dash') + T(cx0 + 6, Y(0.99) + 14, 'steady state 99%', 'dsb-s');
      if (F.abort) s += L(cx0, Y(0.95), cx1, Y(0.95), 'bad dash') + T(cx0 + 6, Y(0.95) + 14, 'stop condition 95%', 'dsb-s dsb-bad');
      if (F.hist.length > 1) s += `<polyline points="${F.hist.map((v, i) => (cx0 + i * (cx1 - cx0) / 74).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}" fill="none" style="stroke:var(--accent);stroke-width:2.5"/>`;
      s += T(370, 334, 'number = req/s (capacity 55)', 'dsb-s') + T(370, 348, '✕ dead, LB still sends (2 s lag)', 'dsb-s') + T(370, 362, '– removed · yellow = slow', 'dsb-s');
      api.svg(SVG(W, 400, s));
    };
    const lp = loop(api, dt => {
      t += dt; tick();
      if (F.exp && t >= F.exp.end) revert(F.succ >= 0.99 ? 'Experiment over: the fleet held its steady state' : 'Experiment over: instances replaced');
      if (F.exp && F.abort) { low = F.succ < 0.95 ? low + dt : 0; if (low > 600) revert('<b>Stop condition hit</b>: experiment aborted automatically'); }
      F.inst.forEach(i => { if (i.back && t >= i.back) { i.up = true; i.back = 0; } });
      acc += dt; if (acc >= 200) { acc -= 200; F.hist.push(F.succ); if (F.hist.length > 75) F.hist.shift(); api.refresh(); }
      draw();
    });
    bar(api, row(btn('kill', '💀 Kill', F.mode === 'kill') + btn('lat', '🐢 Latency', F.mode === 'lat') + sld('blast', 'blast', 1, NI, F.blast, 1, v => v + '/' + NI, 'sm') + btn('go', '▶ Start', true)) + row(btn('monkey', '🐒 Kill 1') + btn('retry', 'Retries: ' + (F.retry ? 'ON' : 'OFF'), F.retry) + btn('abort', 'Auto-abort: ' + (F.abort ? 'ON' : 'OFF'), F.abort)), (b, el, o) => {
      if (b === 'kill' || b === 'lat') { F.mode = b; setPri(o, '[data-b=kill],[data-b=lat]', x => x.dataset.b === b); }
      if (b === 'blast') F.blast = +el.value;
      if (b === 'go') start();
      if (b === 'monkey') { const ups = F.inst.filter(i => i.up && !i.back); if (ups.length) { const i = ups[Math.floor(Math.random() * ups.length)]; i.up = false; i.downAt = t; i.back = t + 7000; } }
      if (b === 'retry' || b === 'abort') { F[b] = !F[b]; el.textContent = (b === 'retry' ? 'Retries: ' : 'Auto-abort: ') + (F[b] ? 'ON' : 'OFF'); el.classList.toggle('pri', F[b]); }
      api.refresh();
    });
    lp.start();
  }

  // ═════════ 7 · explicit-state model checking (TLC-style BFS) ═════════
  const PROTOS = {
    naive: { label: 'Check, then set', names: ['idle', 'checked', 'CRIT'], crit: 2,
      next(s, i) { const o = 1 - i, p = s.pc[i]; if (p === 0 && !s.f[o]) return mv(s, i, { pc: 1 }); if (p === 1) return mv(s, i, { pc: 2, f: 1 }); if (p === 2) return mv(s, i, { pc: 0, f: 0 }); return null; },
      spec: ['Check(i) == /\\ pc[i] = "idle" /\\ ~flag[1-i]', '            /\\ pc\' = [pc EXCEPT ![i] = "checked"]', 'Enter(i) == /\\ pc[i] = "checked"', '            /\\ flag\' = [flag EXCEPT ![i] = TRUE]', '            /\\ pc\' = [pc EXCEPT ![i] = "crit"]', 'Exit(i)  == /\\ pc[i] = "crit" /\\ flag\'[i] = FALSE ...', 'MutualExclusion == ~(pc[0] = "crit" /\\ pc[1] = "crit")'] },
    flag: { label: 'Set, then check', names: ['idle', 'flag up', 'CRIT'], crit: 2,
      next(s, i) { const o = 1 - i, p = s.pc[i]; if (p === 0) return mv(s, i, { pc: 1, f: 1 }); if (p === 1 && !s.f[o]) return mv(s, i, { pc: 2 }); if (p === 2) return mv(s, i, { pc: 0, f: 0 }); return null; },
      spec: ['Raise(i) == /\\ pc[i] = "idle"', '            /\\ flag\' = [flag EXCEPT ![i] = TRUE]', '            /\\ pc\' = [pc EXCEPT ![i] = "flag up"]', 'Enter(i) == /\\ pc[i] = "flag up" /\\ ~flag[1-i]', '            /\\ pc\' = [pc EXCEPT ![i] = "crit"]', 'Exit(i)  == /\\ pc[i] = "crit" /\\ flag\'[i] = FALSE ...', 'MutualExclusion == ~(pc[0] = "crit" /\\ pc[1] = "crit")'] },
    peterson: { label: "Peterson's (1981)", names: ['idle', 'flag up', 'turn set', 'CRIT'], crit: 3,
      next(s, i) { const o = 1 - i, p = s.pc[i]; if (p === 0) return mv(s, i, { pc: 1, f: 1 }); if (p === 1) return mv(s, i, { pc: 2, turn: o }); if (p === 2 && (!s.f[o] || s.turn === i)) return mv(s, i, { pc: 3 }); if (p === 3) return mv(s, i, { pc: 0, f: 0 }); return null; },
      spec: ['Raise(i) == pc[i] = "idle" /\\ flag\'[i] = TRUE ...', 'Yield(i) == pc[i] = "flag up" /\\ turn\' = 1-i ...', 'Enter(i) == /\\ pc[i] = "turn set"', '            /\\ (~flag[1-i] \\/ turn = i)', '            /\\ pc\' = [pc EXCEPT ![i] = "crit"]', 'Exit(i)  == /\\ pc[i] = "crit" /\\ flag\'[i] = FALSE ...', 'MutualExclusion == ~(pc[0] = "crit" /\\ pc[1] = "crit")'] },
  };
  const mv = (s, i, c) => { const n = { pc: s.pc.slice(), f: s.f.slice(), turn: s.turn }; if (c.pc !== undefined) n.pc[i] = c.pc; if (c.f !== undefined) n.f[i] = c.f; if (c.turn !== undefined) n.turn = c.turn; return n; };
  const skey = s => s.pc.join('') + s.f.join('') + s.turn;
  function bfs(P) {
    const init = { pc: [0, 0], f: [0, 0], turn: 0 }, k0 = skey(init);
    const seen = new Map([[k0, { s: init, d: 0, par: null, act: null }]]); const layers = [[k0]], edges = []; let fr = [k0], err = null;
    while (fr.length && !err) {
      const nf = [];
      for (const k of fr) {
        const s = seen.get(k).s; let any = false;
        for (const i of [0, 1]) {
          const n = P.next(s, i); if (!n) continue; any = true; const nk = skey(n); edges.push([k, nk]);
          if (!seen.has(nk)) { seen.set(nk, { s: n, d: seen.get(k).d + 1, par: k, act: i }); nf.push(nk); if (!err && n.pc[0] === P.crit && n.pc[1] === P.crit) err = { k: nk, kind: 'inv' }; }
        }
        if (!any && !err) err = { k, kind: 'dead' };
      }
      if (nf.length) layers.push(nf); fr = nf;
    }
    const trace = []; if (err) { let k = err.k; while (k) { trace.unshift(k); k = seen.get(k).par; } }
    return { seen, layers, edges, err, trace };
  }
  function mcScene(api) {
    const st = api.st, M = st.mc; const tm = timers(api);
    const draw = () => {
      const P = PROTOS[M.p], G = bfs(P), shown = Math.min(M.shown, G.layers.length), fin = shown >= G.layers.length && M.ran;
      const vis = new Set(G.layers.slice(0, shown).flat()), pos = {}, maxD = Math.max(1, G.layers.length - 1), dx = Math.min(100, 560 / maxD);
      G.layers.forEach((ly, d) => { const sp = Math.min(46, 250 / ly.length); ly.forEach((k, j) => pos[k] = [60 + d * dx, 185 + (j - (ly.length - 1) / 2) * sp]); });
      const onTrace = new Set(fin ? G.trace : []), trE = new Set(); if (fin) for (let i = 1; i < G.trace.length; i++) trE.add(G.trace[i - 1] + '>' + G.trace[i]);
      let s = T(30, 28, `${P.label} lock · 2 processes · explicit-state BFS`, 'dsb-b');
      G.edges.forEach(([a, b]) => { if (!vis.has(a) || !vis.has(b)) return; const t = trE.has(a + '>' + b); s += L(pos[a][0], pos[a][1], pos[b][0], pos[b][1], t ? (G.err.kind === 'inv' ? 'bad' : 'on') : 'thin'); });
      vis.forEach(k => { const [x, y] = pos[k], v = G.seen.get(k).s, bad = fin && G.err && k === G.err.k, sel = M.sel === k; s += `<g data-id="k${k}">${C(x, y, sel ? 14 : 12, 'dsb-n ' + (bad ? 'bad' : onTrace.has(k) ? 'warm' : v.pc.includes(P.crit) ? 'soft' : ''))}${T(x, y + 4, v.pc.join(''), bad ? 'dsb-w' : 'dsb-m', 'middle', 'style="font-size:9px"')}${M.p === 'peterson' ? T(x, y + 22, 't' + v.turn, 'dsb-s', 'middle', 'style="font-size:8px"') : ''}</g>`; });
      s += T(30, 330, `states found: ${vis.size} · BFS depth ${shown ? shown - 1 : 0} · circle label = pc of A, pc of B${M.p === 'peterson' ? ', t = turn' : ''}`, 'dsb-s');
      if (fin) {
        if (!G.err) s += T(340, 362, `✓ Model checking completed. No error has been found.`, 'dsb-b dsb-acc', 'middle') + T(340, 384, `all ${G.seen.size} reachable states satisfy MutualExclusion, with no deadlock`, 'dsb-s', 'middle');
        else {
          s += T(30, 356, G.err.kind === 'inv' ? '✗ Error: Invariant MutualExclusion is violated.' : '✗ Error: Deadlock reached.', 'dsb-b dsb-bad');
          const n = G.trace.length, w = Math.min(122, 620 / n);
          G.trace.forEach((k, i) => { const v = G.seen.get(k).s, x = 30 + i * w; s += R(x, 366, w - 8, 42, i === n - 1 ? 'badsoft' : 'alt', 6) + T(x + 6, 383, 'A ' + P.names[v.pc[0]], 'dsb-s') + T(x + 6, 400, 'B ' + P.names[v.pc[1]], 'dsb-s'); });
        }
      } else s += T(340, 372, M.ran ? 'exploring…' : 'press "Run model checker" to explore every reachable state', 'dsb-b', 'middle');
      api.svg(SVG(W, 415, s));
    };
    const run = () => { tm.clear(); M.ran = true; M.shown = 0; M.sel = null; const n = bfs(PROTOS[M.p]).layers.length; for (let i = 1; i <= n; i++) tm.after(i * 420, () => { M.shown = i; draw(); if (i === n) { api.refresh(); const G = bfs(PROTOS[M.p]); api.toast(G.err ? `Counterexample in <b>${G.trace.length - 1}</b> steps` : 'No error in any reachable state'); } }); draw(); };
    onClick(api, id => { M.sel = id.slice(1); draw(); api.refresh(); });
    bar(api, btn('naive', 'Check, then set', M.p === 'naive') + btn('flag', 'Set, then check', M.p === 'flag') + btn('peterson', "Peterson's", M.p === 'peterson') + btn('run', '▶ Run model checker', true), (b, el, o) => {
      if (b === 'run') run();
      else { tm.clear(); M.p = b; M.ran = false; M.shown = 1; M.sel = null; setPri(o, '[data-b=naive],[data-b=flag],[data-b=peterson]', x => x.dataset.b === b); draw(); }
      api.refresh();
    });
    draw();
  }

  Course.register({
    id: 'chaos',
    state: () => ({ il: { seq: '', tr: null }, lad: { on: [true, false, false], caught: [null, null, null, null, null], ran: false, cur: null }, jp: { seed: 11, ops: null, now: 0, parts: [], quorum: false }, hist: null, ck: { h: null, res: null, shown: 0 }, ds: { seed: null, grid: null, run: null, idem: false }, ds2: { seed: null, grid: null, run: null, idem: false }, fl: { mode: 'kill', blast: 2, retry: false, abort: false }, mc: { p: 'naive', ran: false, shown: 1, sel: null } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Bugs hide in interleavings', tag: 'Play',
        body: `<p>Two clients each run <code>x = read(); write(x + 1)</code>. Depending on how their steps <b>interleave</b>, x ends at 2, or at 1: a <b>lost update</b>. Every line of code is correct on its own. The bug lives only in the <b>order</b> things happen.</p>
               <p>Step the clients by hand, try all six orders, then run 1000 trials with real timing.</p>`,
        note: ['Why testing is hard', 'In real timing, the bad orders need two requests to land within about a millisecond of each other. Your test passes, and production hits it a few times a day. Distributed systems multiply this with messages, crashes and <a href="#/failures">partitions</a>.'],
        scene: ilScene,
        code: st => { const n = st.il.seq.length; return code('increment(): read-modify-write', ['def increment():', '    v = db.get("x")        # 1. read', '    db.put("x", v + 1)     # 2. write', '', '# fix: one atomic step on the server', '#   db.incr("x")', '# or compare-and-set in a retry loop', '#   db.cas("x", expect=v, new=v + 1)'], 'py', n >= 4 ? [4, 5] : [1, 2]); },
        panel: st => { const { x, ev } = runOrder(st.il.seq); const t = st.il.tr; return { title: 'Interleaving', rows: [{ k: 'Order so far', v: st.il.seq ? st.il.seq.split('').join(' ') : '–' }, { k: 'x', v: x, hl: st.il.seq.length === 4 && x !== 2 }, { k: 'Bad orders', v: '4 of 6' }, { k: 'Bad in real timing', v: t ? (t.bad / Math.max(1, t.n) * 100).toFixed(1) + '%' : '–' }], foot: 'The schedule space explodes: 3 clients × 3 steps already have 1,680 orders.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The testing ladder', tag: 'Concept',
        body: `<p>Each rung catches a different kind of bug. <b>Unit tests</b> check one function. <b>Integration tests</b> run real services together. <b>Fault injection</b> deliberately drops, delays and pauses things, because the interesting code paths only run when something goes wrong.</p>
               <p>Switch levels on and run the suite. One bug still escapes: it needs a fault <b>and</b> an unlucky interleaving.</p>`,
        note: ['Simple testing finds most', 'A 2014 OSDI study of real failures in Cassandra, HBase, HDFS and others (Yuan et al., "Simple Testing Can Prevent Most Critical Failures") found most catastrophic failures came from <b>wrong error handling</b> that a test of the error path would have caught.'],
        scene: ladderScene,
        code: st => code('Fault injection in a test (pytest-style)', ['def test_charge_survives_lost_ack(net):', '    net.drop_next("ack")       # inject the fault', '    pay.charge("order-7", 100)  # client retries', '    assert ledger.total("order-7") == 100', '', '# toxiproxy / tc netem do this for real', '# tc qdisc add dev eth0 root netem loss 5%'], 'py', [1]),
        panel: st => { const S = st.lad, c = S.caught.filter(x => x != null).length; return { title: 'Suite', rows: LV.map((l, k) => ({ k: l[0], sub: l[1], v: S.on[k] ? 'on' : 'off' })).concat([{ k: 'Caught', v: S.ran ? c + ' / 5' : '–', hl: true }]), foot: 'Costs grow up the ladder, so teams run unit tests on every commit and the slow fault suites nightly.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Jepsen: break it, record it', tag: 'Play',
        body: `<p><b>Jepsen</b> (Kyle Kingsbury, since 2013) tests real databases from the outside. Clients fire random operations and record every <b>invoke</b> and <b>reply</b> into a <b>history</b>, while a <b>nemesis</b> injects faults: partitions, clock skew, crashes.</p>
               <p>Run the test and be the nemesis: cut n3 off for a while. This store serves reads from the local replica.</p>`,
        note: ['Track record', 'Jepsen analyses have found consistency bugs in MongoDB, Redis, Cassandra, Elasticsearch, etcd, CockroachDB and many more. Several vendors now hire Kingsbury before a release.'],
        scene: jepsenScene,
        code: st => code('A Jepsen test (Clojure, abbreviated)', ['(def test', '  {:client    (register-client)', '   :nemesis   (nemesis/partition-random-node)', '   :generator (->> (gen/mix [r w])', '                   (gen/nemesis', '                     (cycle [(sleep 5) {:f :start}', '                             (sleep 5) {:f :stop}])))', '   :checker   (checker/linearizable', '                {:model (model/register)})})'], 'sh', st.jp.parts.some(p => p[1] == null) ? [2, 5] : [3]),
        panel: st => { const J = st.jp; const done = J.ops ? J.ops.filter(o => o.e <= J.now) : []; return { title: 'Test run', rows: [{ k: 'Time', v: J.now.toFixed(1) + ' / ' + JT }, { k: 'Ops completed', v: done.length }, { k: 'Reads at n3', v: done.filter(o => o.c === 2).length }, { k: 'Partitions', v: J.parts.length, hl: J.parts.some(p => p[1] == null) }, { k: 'Reads', v: J.quorum ? 'quorum' : 'local' }], foot: 'Like <a href="#/replication">replication lag</a>, but the test doesn\'t eyeball it: a checker reads the whole history next.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Checking linearizability', tag: 'Play',
        body: `<p>A history is <b>linearizable</b> if you can put every operation in one order, each taking effect at an instant between its invoke and reply, so that every read returns the latest write. The checker <b>searches</b> for such an order.</p>
               <p>Check the run with a partition, then a clean run. If the search fails, it shows the stale read.</p>`,
        note: ['Real checkers', 'This is the Wing &amp; Gong (1993) backtracking search. Jepsen\'s <b>Knossos</b> and the faster <b>Porcupine</b> do the same with smarter pruning. The problem is NP-complete in general, so testers keep histories short.'],
        scene: checkScene,
        code: st => code('Wing & Gong search (sketch)', ['def linearizable(history, value=0):', '    if not history: return True', '    for op in minimal(history):   # nothing unplaced', '        # finished before op started', '        if op.is_write or op.result == value:', '            v = op.arg if op.is_write else value', '            if linearizable(history - {op}, v):', '                return True', '    return False   # every choice dead-ends'], 'py', st.ck.res ? (st.ck.res.ok ? [7] : [8]) : [2]),
        panel: st => { const K = st.ck, r = K.res; return { title: 'Checker', rows: [{ k: 'History', v: K.h ? K.h.ops.filter(o => o.res === 'ok').length + ' ops' : '–' }, { k: 'States tried', v: r ? r.states : '–' }, { k: 'Placed in order', v: r ? r.pts.length + ' / ' + r.n : '–' }, { k: 'Verdict', v: r ? (r.ok ? 'linearizable' : 'VIOLATION') : '–', hl: r && !r.ok }], foot: 'The fix in the store: <b>quorum reads</b> (or reading from the <a href="#/raft">Raft</a> leader with a lease). n3 then refuses reads while cut off: it trades availability for consistency.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Deterministic simulation', tag: 'Play',
        body: `<p>A flaky failure you can't reproduce is nearly useless. <b>Deterministic simulation</b> runs the whole cluster in one thread with a fake network and a fake clock, and draws <b>every</b> random choice (delays, drops, crashes) from one <b>seed</b>. Same seed, same run, bit for bit.</p>
               <p>Run 120 seeds, click a red one and replay it as often as you like. Then try real randomness.</p>`,
        note: ['FoundationDB', 'FoundationDB\'s team built the simulator <b>before</b> the database, and ran it across many machines every night with injected disk, network and machine faults. Its creators say it is why the database has so few bugs. TigerBeetle and Antithesis use the same idea.'],
        scene: api => simScene(api, 'ds'),
        code: st => code('Simulation harness', ['def simulate(seed):', '    rnd = Random(seed)        # the ONLY randomness', '    net = SimNetwork(rnd, loss=0.015)', '    clock = SimClock()        # no real time, no threads', '    client = Client(net, clock, retry_after=10)', '    for i in range(1, 6):', '        client.increment(id=i)', '    assert server.count == 5, f"seed {seed}"', '', '# failing seed 37? rerun simulate(37), add prints'], 'py', st.ds.run && !st.ds.run.ok ? [7] : [1]),
        panel: simPanel('ds'),
      },
      // 6 ─────────────────────────────
      {
        title: 'Chaos engineering', tag: 'Play',
        body: `<p>Some weaknesses only show up in production traffic. <b>Chaos engineering</b> runs careful experiments there: state a <b>steady-state hypothesis</b> ("≥ 99% of requests succeed"), inject a real fault, and see if it holds. Start with a small <b>blast radius</b> and an automatic <b>stop condition</b>.</p>
               <p>Kill instances or add latency. Grow the blast radius until the hypothesis breaks, then turn on retries.</p>`,
        note: ['History', 'Netflix built <b>Chaos Monkey</b> around 2010, during its move to AWS: it randomly terminates production instances in business hours, so engineers fix weaknesses while awake. It was open-sourced in 2012; <b>Chaos Kong</b> later failed whole AWS regions. Many teams also run <b>game days</b>: planned outage drills.'],
        scene: fleetScene,
        code: st => code('Experiment definition (illustrative)', ['experiment:', '  hypothesis: success_rate >= 99%', `  method: ${st.fl.mode === 'kill' ? 'terminate' : 'add-latency 800ms'}`, `  targets: ${st.fl.blast} of 24 instances`, '  duration: 6s', `  stop_if: success_rate < 95%   # ${st.fl.abort ? 'armed' : 'off'}`, '  rollback: restore + replace instances'], 'sh', [3]),
        panel: st => { const F = st.fl; return { title: 'Fleet', rows: [{ k: 'Success rate', v: F.succ != null ? (F.succ * 100).toFixed(1) + '%' : '–', hl: F.succ < 0.99 }, { k: 'Blast radius', v: F.blast + ' / 24 (' + Math.round(F.blast / 24 * 100) + '%)' }, { k: 'Client retries', v: F.retry ? 'on' : 'off' }, { k: 'Capacity', v: '24 × 55 req/s' }], foot: 'Numbers are illustrative. With retries, the weakness left is <b>capacity</b>: lose more than ~6 instances and the rest overload.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Model checking with TLA+', tag: 'Deep dive',
        body: `<p>Tests sample behaviours; a <b>model checker</b> visits <b>every</b> reachable state of a small model. You write the protocol in <b>TLA+</b> (Leslie Lamport) and an invariant; the TLC checker explores breadth-first and, if the invariant can break, prints the <b>shortest</b> trace that breaks it.</p>
               <p>Check three lock protocols. Click any state to inspect it.</p>`,
        note: ['At Amazon', 'Newcombe et al., "How Amazon Web Services Uses Formal Methods" (2014 report, CACM 2015): engineers wrote TLA+ specs for S3, DynamoDB, EBS and more. For DynamoDB, TLC found a subtle replication bug whose shortest error trace was <b>35 steps</b> long, beyond what testing or review had caught.'],
        scene: mcScene,
        code: st => { const P = PROTOS[st.mc.p], G = bfs(P), fin = st.mc.ran && st.mc.shown >= G.layers.length; return code('Lock.tla (abridged) + TLC', P.spec.concat(['', '$ tlc Lock.tla', fin ? (G.err ? (G.err.kind === 'inv' ? 'Error: Invariant MutualExclusion is violated.' : 'Error: Deadlock reached.') : 'Model checking completed. No error has been found.') : '...', fin ? `${G.seen.size} distinct states found` : '']), 'sh', fin ? [P.spec.length + 2] : [P.spec.length - 1]); },
        panel: st => { const M = st.mc, P = PROTOS[M.p], G = bfs(P), v = M.sel && G.seen.get(M.sel) ? G.seen.get(M.sel).s : null; return { title: P.label, rows: [{ k: 'Reachable states', v: G.seen.size }, { k: 'Result', v: G.err ? (G.err.kind === 'inv' ? 'mutex violated' : 'deadlock') : 'no error', hl: !!G.err }, { k: 'Trace length', v: G.err ? G.trace.length - 1 + ' steps' : '–' }, { k: 'Selected state', v: v ? `A ${P.names[v.pc[0]]}, B ${P.names[v.pc[1]]}` : '–' }, { k: 'flags · turn', v: v ? v.f.join(',') + ' · ' + v.turn : '–' }], foot: 'Real specs have billions of states, so engineers check small models (3 nodes, 2 values) where most bugs already show.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Distributed bugs hide in rare <b>interleavings</b> and fault paths. Climb the ladder: unit, integration, <b>fault injection</b>; check histories for <b>linearizability</b> like Jepsen; make failures replayable with <b>deterministic simulation</b>; probe production with <b>chaos experiments</b>; and model-check designs with <b>TLA+</b>.</p>
               <p>Sandbox: the seed simulator. Next, the capstone: <a href="#/design">designing a real system</a>.</p>`,
        scene: api => simScene(api, 'ds2'),
        panel: simPanel('ds2'),
        quiz: [
          { q: 'A Jepsen run reports a linearizability violation. What does that mean?', o: ['The database crashed', 'No single-copy order of the recorded operations explains the results', 'Some requests were slow', 'The test client had a bug in its random generator'], a: 1, why: 'The checker searched every legal order of the history and none made every read return the latest write.' },
          { q: 'Why do teams run their systems under deterministic simulation?', o: ['It is faster than production', 'A failing seed reproduces the exact same run, so the bug can be debugged', 'It removes the need for unit tests', 'It proves the system correct'], a: 1, why: 'Every random choice comes from the seed, so the failure replays bit for bit.' },
          { q: 'A first chaos experiment should start with…', o: ['The whole fleet, to be realistic', 'A steady-state hypothesis, a small blast radius and a stop condition', 'Turning off monitoring', 'A TLA+ proof'], a: 1, why: 'Measure what "normal" means, limit the damage, and abort automatically if the hypothesis breaks.' },
        ],
      },
    ],
  });
})();
