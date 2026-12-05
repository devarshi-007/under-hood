// Lesson · Logs, Queues & Exactly-Once
// ── shared Distributed-Systems kit (guarded: identical copy in each dist lesson, load order doesn't matter) ──
window.DSK = window.DSK || (() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .dsk-t{fill:var(--ink);font:600 12px var(--sans)} svg .dsk-b{fill:var(--ink);font:800 14px var(--sans)} svg .dsk-h{fill:var(--ink);font:800 17px var(--sans)}
    svg .dsk-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dsk-m{fill:var(--ink);font:700 12px var(--mono)} svg .dsk-w{fill:#fff;font:700 12px var(--mono)} svg .dsk-wb{fill:#fff;font:800 13px var(--sans)}
    svg .dsk-dk{fill:#2a1d00;font:700 12px var(--mono)} svg .dsk-bad{fill:var(--bad)} svg .dsk-acc{fill:var(--accent)} svg .dsk-onf{fill:#b87700}
    :root[data-theme=dark] svg .dsk-onf{fill:var(--on)}
    svg .dsk-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dsk-x.alt{fill:var(--panel2)} svg .dsk-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsk-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .dsk-x.hot{fill:var(--on);stroke:var(--on)} svg .dsk-x.bad{fill:var(--bad);stroke:var(--bad)}
    svg .dsk-x.badsoft{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad)}
    svg .dsk-x.ink{fill:#2a2c33;stroke:#2a2c33} :root[data-theme=dark] svg .dsk-x.ink{fill:#3b3f4b;stroke:#4a4f5c} svg .dsk-x.teal{fill:var(--accent);stroke:var(--accent)} svg .dsk-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
    svg .dsk-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3} svg .dsk-x.none{fill:transparent;stroke:none}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .dsk-x,svg [data-id]:hover .dsk-n{stroke:var(--accent);stroke-width:3}
    svg .dsk-n{fill:var(--panel);stroke:var(--ink);stroke-width:2.2} svg .dsk-n.lead{fill:var(--accent);stroke:var(--accent-ink)} svg .dsk-n.cand{fill:var(--on);stroke:#9a6200}
    svg .dsk-n.down{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:5 4} svg .dsk-n.bad{fill:var(--bad);stroke:var(--bad)} svg .dsk-n.soft{fill:var(--accent-soft);stroke:var(--accent)}
    svg .dsk-n.warm{fill:var(--on-soft);stroke:var(--on)}
    svg .dsk-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dsk-l.acc{stroke:var(--accent)} svg .dsk-l.on{stroke:var(--on);stroke-width:3} svg .dsk-l.bad{stroke:var(--bad);stroke-width:2.5}
    svg .dsk-l.dash{stroke-dasharray:6 5} svg .dsk-l.thin{stroke-width:1;stroke:var(--line)} svg .dsk-l.ink{stroke:var(--ink)} svg .dsk-l.fat{stroke-width:7;stroke-linecap:round}
    svg .dsk-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
    svg .dsk-l.cut{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:3 6}
    svg .dsk-hit{stroke:transparent;stroke-width:16;fill:none;cursor:pointer} svg [data-id]:hover .dsk-l{stroke:var(--accent)}
    svg .dsk-msg{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .dsk-msg.acc{fill:var(--accent)} svg .dsk-msg.bad{fill:var(--bad)} svg .dsk-msg.ink{fill:var(--ink);stroke:var(--panel)}
    svg .dsk-msg.soft{fill:var(--panel);stroke:var(--ink)} svg .dsk-msg.blue{fill:#4f6fd8} svg .dsk-msg.pink{fill:#c43d70}
    svg .dsk-blink{animation:blink 1.1s infinite} svg .dsk-pop{animation:dskpop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
    @keyframes dskpop{from{transform:scale(.4);opacity:0}}
    svg .dsk-ar{fill:var(--ink3)} svg .dsk-arA{fill:var(--accent)} svg .dsk-arO{fill:var(--on)} svg .dsk-arB{fill:var(--bad)} svg .dsk-arK{fill:var(--ink)}
    .dsk-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .dsk-sl input{width:110px} .dsk-sl.sm{padding:6px 9px;gap:5px} .dsk-sl.sm input{width:58px} .dsk-sl.sm b{min-width:18px} .dsk-sl b{min-width:34px;text-align:right}
    .dsk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;pointer-events:none} .dsk-row>*{pointer-events:auto}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('dsk-a', 'dsk-ar')}${mk('dsk-aA', 'dsk-arA')}${mk('dsk-aO', 'dsk-arO')}${mk('dsk-aB', 'dsk-arB')}${mk('dsk-aK', 'dsk-arK')}</defs>${s}</svg>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="dsk-x ${cls}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, cls = 'dsk-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="dsk-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#dsk-a${ar === 1 ? '' : ar})"` : ''}/>`;
  const C = (x, y, r, cls = 'dsk-n', ex = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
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
    if (o._dskC) { o.removeEventListener('click', o._dskC); o.removeEventListener('input', o._dskI); }   // re-used overlay: drop old handlers
    o._dskC = e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); };
    o._dskI = e => { const s = e.target.closest('[data-s]'); if (s) { const lb = s.parentElement.querySelector('b'); fn(s.dataset.s, s, o); if (lb && s._fmt) lb.innerHTML = s._fmt(+s.value); } };
    o.addEventListener('click', o._dskC); o.addEventListener('input', o._dskI);
    o.querySelectorAll('[data-s]').forEach(s => { const f = FMT[s.dataset.s]; if (f) s._fmt = f; });
    return o;
  };
  const FMT = {};
  const btn = (id, label, pri, cls = '') => `<button class="sbtn ${pri ? 'pri' : ''} ${cls}" data-b="${id}">${label}</button>`;
  const sld = (id, label, min, max, val, step = 1, fmt = v => v, cls = '') => { FMT[id] = fmt; return `<label class="dsk-sl ${cls}">${label} <input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b>${fmt(+val)}</b></label>`; };
  const row = h => `<div class="dsk-row">${h}</div>`;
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
          if (m.dead) return `<g opacity="${Math.max(0, 1 - (this.t - m.deadAt) / 260)}"><circle class="dsk-msg bad" cx="${x}" cy="${y}" r="${r + 1}"/><text class="dsk-w" x="${x}" y="${y + 4}" text-anchor="middle" style="font-size:10px">✕</text></g>`;
          return `<circle class="dsk-msg ${cls(m)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, hash32 } = window.DSK;
  const W = 680;
  const PC = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47'];
  const USERS = ['ana', 'bo', 'cy', 'dee', 'eve', 'fin', 'gil', 'hal'];

  // ───────── consumer-group simulator (steps 2 & recap) ─────────
  const NP = 4;
  const newGroup = () => ({ parts: Array.from({ length: NP }, () => []), off: new Array(NP).fill(0), cons: 2, asg: [], reb: 0, n: 0, fly: [], gen: 1, busy: {} });
  const assign = G => { G.asg = Array.from({ length: NP }, (_, p) => p % G.cons); };   // round-robin
  function groupScene(api, key) {
    const st = api.st; const G = st[key]; assign(G);
    let acc = 0, cacc = 0;
    const PY = p => 90 + p * 72, X0 = 130, CW = 26, CX = 600;
    const CY = c => G.cons === 1 ? 200 : 64 + c * (290 / (G.cons - 1));
    const draw = () => {
      let s = `<text x="50" y="${PY(1) + 40}" text-anchor="middle" style="font-size:30px">🏭</text>` + T(50, PY(1) + 66, 'producers', 'dsk-s', 'middle');
      for (let p = 0; p < NP; p++) {
        const y = PY(p), recs = G.parts[p], start = Math.max(0, recs.length - 15);
        s += T(X0 - 8, y + 5, 'P' + p, 'dsk-b', 'end');
        for (let k = 0; k < 15; k++) { const i = start + k, r = recs[i], x = X0 + k * CW; if (!r) { s += R(x, y - 13, CW - 3, 26, 'ghost', 4); continue; } const done = i < G.off[p]; s += `<rect x="${x}" y="${y - 13}" width="${CW - 3}" height="26" rx="4" style="fill:${PC[USERS.indexOf(r.u) % 6]};opacity:${done ? .3 : .9}"/>` + T(x + (CW - 3) / 2, y + 4, i, 'dsk-w', 'middle', 'style="font-size:9.5px"'); }
        const ox = X0 + (G.off[p] - start) * CW; if (ox >= X0 && ox <= X0 + 15 * CW) s += `<path d="M${ox - 1},${y + 24} l-5,9 h10z" style="fill:var(--ink)"/>`;
        const c = G.asg[p], lag = recs.length - G.off[p];
        if (!G.reb && c !== undefined) s += L(X0 + 15 * CW + 6, y, CX - 44, CY(c), 'acc');
        s += T(X0 + 15 * CW + 2, y - 18, 'lag ' + lag, lag > 8 ? 'dsk-s dsk-bad' : 'dsk-s', 'end');
      }
      G.fly.forEach(f => { const x = 80 + (X0 + 15 * CW - 100) * f.f; s += C(x, PY(1) + 30 + (PY(f.p) - PY(1) - 30) * f.f, 5, 'dsk-msg', `style="fill:${PC[USERS.indexOf(f.u) % 6]}"`); });
      for (let c = 0; c < G.cons; c++) { const mine = G.asg.map((a, p) => [a, p]).filter(([a]) => a === c).map(([, p]) => 'P' + p); s += `<g data-id="c${c}">${R(CX - 44, CY(c) - 22, 88, 44, mine.length ? 'ink' : 'ghost', 10)}${T(CX, CY(c) - 3, 'consumer ' + (c + 1), mine.length ? 'dsk-w' : 'dsk-m', 'middle', 'style="font-size:11px"')}${T(CX, CY(c) + 13, mine.length ? mine.join(' ') : 'idle', mine.length ? 'dsk-w' : 'dsk-s', 'middle', 'style="font-size:10px"')}</g>`; }
      s += T(340, 30, G.reb ? '⟳ REBALANCING: consumers stop, partitions are reassigned…' : `group "billing" · ${G.cons} consumer${G.cons > 1 ? 's' : ''} · generation ${G.gen}`, G.reb ? 'dsk-b dsk-onf' : 'dsk-b', 'middle');
      s += T(340, 415, 'each record: key = user (colour) → partition = hash(key) % 4 · ▲ = committed offset', 'dsk-s', 'middle');
      api.svg(SVG(W, 430, s));
    };
    const lp = loop(api, dt => {
      acc += dt * (G.rate || 0.0028);
      while (acc >= 1) { acc--; const u = USERS[Math.floor(Math.random() * USERS.length)], p = hash32(u) % NP; G.fly.push({ u, p, f: 0 }); }
      G.fly.forEach(f => { f.f += dt / 700; if (f.f >= 1) { G.parts[f.p].push({ u: f.u }); if (G.parts[f.p].length > 400) G.parts[f.p].splice(0, 100), G.off[f.p] = Math.max(0, G.off[f.p] - 100); } });
      G.fly = G.fly.filter(f => f.f < 1);
      if (G.reb > 0) { G.reb -= dt; if (G.reb <= 0) { G.reb = 0; assign(G); G.gen++; api.refresh(); } }
      else { cacc += dt; if (cacc > 520) { cacc = 0; for (let c = 0; c < G.cons; c++) { const ps = G.asg.map((a, p) => [a, p]).filter(([a]) => a === c).map(([, p]) => p).filter(p => G.off[p] < G.parts[p].length); if (ps.length) { const p = ps[(G.n++) % ps.length]; G.off[p]++; } } api.refresh(); } }
      draw();
    });
    const reb = () => { G.reb = 1400; api.toast('Group membership changed: <b>rebalance</b>'); };
    onClick(api, id => { if (G.cons > 1) { G.cons--; reb(); } });
    bar(api, btn('add', '+ Consumer', true) + btn('rm', '− Consumer') + sld('rate', 'produce', 1, 8, Math.round((G.rate || 0.0028) * 1000), 1, v => v + '/s', 'sm'), (b, el) => {
      if (b === 'add' && G.cons < 6) { G.cons++; reb(); if (G.cons > NP) setTimeout(() => api.toast(`More consumers than partitions: one sits <b>idle</b>`), 1500); }
      if (b === 'rm' && G.cons > 1) { G.cons--; reb(); }
      if (b === 'rate') G.rate = +el.value / 1000;
      api.refresh();
    });
    lp.start();
  }
  const groupPanel = key => st => { const G = st[key]; return { title: 'Consumer group', rows: Array.from({ length: NP }, (_, p) => ({ k: 'P' + p, sub: G.asg[p] !== undefined ? 'consumer ' + (G.asg[p] + 1) : '', v: `offset ${G.off[p]} · lag ${G.parts[p].length - G.off[p]}`, hl: G.parts[p].length - G.off[p] > 8 })), foot: 'Order is guaranteed <b>within</b> a partition, not across them. Same key → same partition → in order.' }; };
  const groupCode = st => code('confluent-kafka (Python)', ['c = Consumer({', '  "bootstrap.servers": "kafka:9092",', '  "group.id": "billing",', '  "enable.auto.commit": False})', 'c.subscribe(["orders"])', 'while True:', '    msg = c.poll(1.0)', '    if msg: handle(msg.value())', '    c.commit(msg)'], 'py', [2, 4]);

  // ───────── delivery-semantics simulator (steps 3, 4) ─────────
  const PH = ['read', 'process', 'commit'];
  const newDel = mode => ({ mode, off: 0, pos: 0, ph: 0, t: 0, applied: new Array(10).fill(0), seen: new Set(), bal: 0, crashed: false, restarts: 0, log: [] });
  function delScene(api, key, modes) {
    const st = api.st; const D = st[key];
    const order = () => D.mode === 'amo' ? ['read', 'commit', 'process'] : PH;
    const draw = () => {
      let s = T(40, 22, 'partition "payments": every message = +$10', 'dsk-s');
      for (let i = 0; i < 10; i++) { const x = 40 + i * 60, a = D.applied[i]; s += R(x, 60, 52, 40, i < D.off ? 'acc' : 'alt', 7) + T(x + 26, 78, 'm' + i, 'dsk-m', 'middle') + T(x + 26, 94, '+$10', 'dsk-s', 'middle'); s += R(x, 108, 52, 24, a === 0 ? (i < D.pos || (D.done && i < 10) ? 'ghost' : 'alt') : a > 1 ? 'bad' : 'teal', 6) + T(x + 26, 125, a === 0 ? (i < D.pos ? 'LOST' : '–') : a > 1 ? '×' + a + ' DUP' : '✓', a ? 'dsk-w' : 'dsk-s', 'middle', 'style="font-size:10.5px"'); }
      const ox = 40 + D.off * 60; s += `<path d="M${ox},56 l-6,-10 h12z" style="fill:var(--ink)"/>` + T(D.off > 7 ? ox - 10 : ox + 10, 50, 'committed offset ' + D.off, 'dsk-m', D.off > 7 ? 'end' : 'start');
      s += T(40, 148, 'times applied ↑', 'dsk-s');
      // the consumer loop
      const cy = 210, steps = order();
      s += R(60, cy - 40, 560, 110, D.crashed ? 'badsoft' : '', 14) + T(80, cy - 18, D.crashed ? '💀 consumer CRASHED' : `consumer handling m${D.pos}`, D.crashed ? 'dsk-b dsk-bad' : 'dsk-b');
      steps.forEach((p, k) => { const x = 110 + k * 170, cur = !D.crashed && D.ph === k && !D.done; s += R(x, cy, 130, 46, cur ? 'hot' : 'alt', 10) + T(x + 65, cy + 20, p === 'read' ? '1. poll()' : p === 'process' ? (D.mode === 'idem' ? 'process (dedupe)' : 'process: +$10') : 'commit offset', cur ? 'dsk-dk' : 'dsk-m', 'middle') + T(x + 65, cy + 36, `step ${k + 1}`, 'dsk-s', 'middle'); if (k < 2) s += L(x + 132, cy + 23, x + 166, cy + 23, 'ink', 'K'); });
      const exp = 100, dup = D.applied.filter(a => a > 1).length, lost = D.applied.filter((a, i) => a === 0 && i < D.pos).length;
      const handled = D.pos + (D.ph > order().indexOf('process') ? 1 : 0);
      s += R(60, 296, 560, 60, '', 12) + T(80, 320, `balance $${D.bal}   (should be $${handled * 10} for ${handled} message${handled === 1 ? '' : 's'})`, 'dsk-b');
      s += T(80, 342, `${dup} duplicate(s) · ${lost} lost · ${D.restarts} crash(es)`, dup || lost ? 'dsk-t dsk-bad' : 'dsk-t');
      if (D.mode === 'idem') s += T(600, 342, `processed ids: {${[...D.seen].sort((a, b) => a - b).slice(-6).join(',')}}`, 'dsk-s', 'end');
      api.svg(SVG(W, 380, s));
    };
    const stepPh = () => {
      if (D.crashed || D.done) return;
      const p = order()[D.ph];
      if (p === 'process') { if (D.mode === 'idem') { if (!D.seen.has(D.pos)) { D.seen.add(D.pos); D.applied[D.pos]++; D.bal += 10; } } else { D.applied[D.pos]++; D.bal += 10; if (D.applied[D.pos] === 2) api.toast(`m${D.pos} applied <b>twice</b>`); } }
      if (p === 'commit') D.off = D.pos + 1;
      D.ph++; if (D.ph === 3) { D.ph = 0; D.pos++; if (D.pos >= 10) D.done = true; }
    };
    const lp = loop(api, dt => { D.t += dt; if (D.t > 650 && !D.paused) { D.t = 0; stepPh(); api.refresh(); } draw(); });
    bar(api, (modes.length > 1 ? modes.map(([m, l]) => btn(m, l, D.mode === m)).join('') : '') + btn('crash', '💀 Crash now', true) + btn('restart', '↻ Restart') + btn('reset', 'Reset'), (b, el, o) => {
      if (modes.some(([m]) => m === b)) { Object.assign(D, newDel(b)); setPri(o, modes.map(([m]) => `[data-b=${m}]`).join(','), x => x.dataset.b === b); }
      if (b === 'crash' && !D.crashed && !D.done) { D.crashed = true; D.restarts++; D.crashPh = order()[D.ph]; }
      if (b === 'restart' && D.crashed) { D.crashed = false; D.pos = D.off; D.ph = 0; api.toast(`Restarted from committed offset <b>${D.off}</b>`); }
      if (b === 'reset') Object.assign(D, newDel(D.mode));
      api.refresh();
    });
    lp.start();
  }
  const delPanel = key => st => { const D = st[key]; const dup = D.applied.filter(a => a > 1).length, lost = D.applied.filter((a, i) => a === 0 && i < D.pos).length; return { title: { amo: 'At-most-once', alo: 'At-least-once', idem: 'At-least-once + idempotent' }[D.mode], rows: [{ k: 'Order', v: D.mode === 'amo' ? 'commit, then process' : 'process, then commit' }, { k: 'Committed offset', v: D.off }, { k: 'Duplicates', v: dup, hl: dup > 0 }, { k: 'Lost', v: lost, hl: lost > 0 }, { k: 'Balance', v: '$' + D.bal }], foot: { amo: 'Crash after commit, before processing: that message is <b>skipped</b> forever.', alo: 'Crash after processing, before commit: on restart it\'s <b>processed again</b>.', idem: 'Duplicates still arrive, but the dedupe check makes the second one a no-op.' }[D.mode] }; };

  Course.register({
    id: 'streams',
    state: () => ({ lg: null, grp: newGroup(), del: newDel('alo'), idm: newDel('idem'), ob: { mode: 'dual', crash: true, orders: [], outbox: [], topic: [], shipped: [], msg: '' }, bp: { strat: 'block', pr: 6, cr: 3 }, eos: { mode: 'eos', idem: false, lose: true, log: [], seq: 0, es: null, rp: -1 }, grp2: newGroup() }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The log', tag: 'Play',
        body: `<p>The humblest data structure: an <b>append-only log</b>. Producers add records to the end; each record gets the next <b>offset</b>. Nothing is edited in place. Each reader keeps its <b>own position</b> and reads at its own pace, and new readers can start from the beginning.</p>
               <p>Produce records and click a consumer to pause it: its <b>lag</b> grows, nobody else cares.</p>`,
        note: ['History', '<b>Apache Kafka</b> was built at LinkedIn (open-sourced 2011) around this idea. Jay Kreps\' essay "The Log" (2013) argued it is the heart of every database and distributed system.'],
        scene(api) {
          const st = api.st;
          if (!st.lg) st.lg = { recs: 0, start: 0, cons: [{ n: 'search index', off: 0, sp: 1.2, on: true }, { n: 'analytics', off: 0, sp: 0.55, on: true }, { n: 'email', off: 0, sp: 0.85, on: true }], auto: true, acc: 0 };
          const S = st.lg, CW = 30, X0 = 40;
          const draw = () => {
            const first = Math.max(S.start, S.recs - 20);
            let s = T(X0, 40, 'topic "orders" (append-only)', 'dsk-s') + T(640, 40, 'newest →', 'dsk-s', 'end');
            for (let k = 0; k < 20; k++) { const o = first + k, x = X0 + k * CW; s += o < S.recs ? R(x, 60, CW - 4, 40, 'teal', 5) + T(x + (CW - 4) / 2, 85, o, 'dsk-w', 'middle', 'style="font-size:10px"') : R(x, 60, CW - 4, 40, 'ghost', 5); }
            s += `<text x="${X0 + Math.min(19, S.recs - first) * CW + 14}" y="140" text-anchor="middle" style="font-size:24px">✍</text>` + T(X0 + Math.min(19, S.recs - first) * CW + 14, 158, 'producer', 'dsk-s', 'middle');
            S.cons.forEach((c, i) => { const y = 210 + i * 66, x = X0 + Math.max(0, Math.min(20, c.off - first)) * CW; s += `<path d="M${x},${108 + i * 4} L${x},${y - 18}" style="stroke:${PC[i + 2]};stroke-width:2;stroke-dasharray:4 3"/><path d="M${x},${104 + i * 4} l-6,10 h12z" style="fill:${PC[i + 2]}"/>`; s += `<g data-id="c${i}">${R(x - 70 < 10 ? 10 : x - 70, y - 18, 160, 46, c.on ? '' : 'ghost', 10, `style="stroke:${PC[i + 2]};stroke-width:2"`)}${T((x - 70 < 10 ? 10 : x - 70) + 80, y + 1, (c.on ? '' : '⏸ ') + c.n, 'dsk-b', 'middle')}${T((x - 70 < 10 ? 10 : x - 70) + 80, y + 19, `offset ${c.off} · lag ${S.recs - c.off}`, S.recs - c.off > 10 ? 'dsk-s dsk-bad' : 'dsk-s', 'middle')}</g>`; });
            s += T(340, 420, 'click a consumer to pause / resume it', 'dsk-s', 'middle');
            api.svg(SVG(W, 430, s));
          };
          const lp = loop(api, dt => {
            if (S.auto) { S.acc += dt; if (S.acc > 700) { S.acc = 0; S.recs++; } }
            S.cons.forEach(c => { if (c.on && c.off < S.recs) { c.t = (c.t || 0) + dt * c.sp; if (c.t > 700) { c.t = 0; c.off++; } } });
            draw(); if ((S.fr = (S.fr || 0) + 1) % 15 === 0) api.refresh();
          });
          onClick(api, id => { const c = S.cons[+id.slice(1)]; c.on = !c.on; api.refresh(); });
          bar(api, btn('auto', S.auto ? '⏸ Stop producing' : '▶ Produce', S.auto) + btn('burst', '💥 Burst of 10') + btn('replay', '⏮ Analytics: replay from 0'), (b, el) => {
            if (b === 'auto') { S.auto = !S.auto; el.textContent = S.auto ? '⏸ Stop producing' : '▶ Produce'; el.classList.toggle('pri', S.auto); }
            if (b === 'burst') S.recs += 10;
            if (b === 'replay') { S.cons[1].off = 0; api.toast('Re-reading history: the log <b>still has it</b>'); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('confluent-kafka (Python)', ['from confluent_kafka import Producer', 'p = Producer({"bootstrap.servers":', '              "kafka:9092"})', 'p.produce("orders", key="u42",', '          value=b\'{"total": 30}\')', 'p.flush()', '', '# a consumer only stores an offset:', '# "I have read up to record 17"'], 'py', [3, 4]),
        panel: st => { const S = st.lg; if (!S) return { title: 'Log', rows: [] }; return { title: 'Log end offset ' + S.recs, rows: S.cons.map(c => ({ k: c.n, sub: c.on ? 'reading' : 'paused', v: 'lag ' + (S.recs - c.off), hl: S.recs - c.off > 10 })), foot: 'Kafka keeps records for a <b>retention</b> period (7 days by default) whether or not anyone read them.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Partitions & consumer groups', tag: 'Play',
        body: `<p>One log can't take all the traffic, so a <b>topic</b> is split into <b>partitions</b>, each its own log on (possibly) a different broker. A record's key picks its partition, so one user's events stay <b>in order</b>.</p>
               <p>A <b>consumer group</b> shares the work: each partition goes to exactly one member. Add consumers and watch the <b>rebalance</b>. Add a fifth and one sits idle.</p>`,
        note: ['Scaling rule', 'Parallelism is capped by the partition count. That\'s why teams create topics with more partitions than they need today.'],
        scene(api) { groupScene(api, 'grp'); },
        code: groupCode, panel: groupPanel('grp'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Delivery semantics', tag: 'Play',
        body: `<p>A consumer does three things per message: <b>read</b> it, <b>process</b> it (here: add $10), and <b>commit</b> its offset. A crash between steps decides what you get. <b>Commit first</b>: a crash loses the message, <b>at-most-once</b>. <b>Process first</b>: a crash repeats it, <b>at-least-once</b>.</p>
               <p>Pick an order, press <b>Crash now</b> at different steps, then restart.</p>`,
        note: ['No free lunch', 'Over an unreliable network, the only choices are "maybe lost" or "maybe duplicated". Most systems pick <b>at-least-once</b> and make processing safe to repeat.'],
        scene(api) { delScene(api, 'del', [['amo', 'At-most-once'], ['alo', 'At-least-once']]); },
        code: st => st.del.mode === 'amo' ? code('At-most-once', ['msg = c.poll()', 'c.commit(msg)        # 1. commit first', 'apply(msg)           # 2. crash here?', '                     #    message lost'], 'py', [st.del.ph === 1 ? 1 : st.del.ph === 2 ? 2 : 0]) : code('At-least-once', ['msg = c.poll()', 'apply(msg)           # 1. process first', 'c.commit(msg)        # 2. crash before', '                     #    this? redo it'], 'py', [st.del.ph]),
        panel: delPanel('del'),
      },
      // 4 ─────────────────────────────
      {
        title: 'Idempotent consumers', tag: 'Play',
        body: `<p>Since duplicates will arrive, make processing <b>idempotent</b>: record each message's id in a <b>processed</b> table in the <b>same database transaction</b> as its effect. A redelivered message finds its id already there and does nothing.</p>
               <p>Crash at every step you like. The balance stays right: at-least-once delivery plus idempotence gives <b>effectively-once</b> results.</p>`,
        note: ['Why the same transaction', 'If the effect and the "seen it" marker were saved separately, a crash between them would bring the duplicate back. One transaction means both happen or neither does.'],
        scene(api) { delScene(api, 'idm', [['idem', 'Idempotent']]); },
        code: st => code('Dedupe inside the transaction', ['BEGIN;', 'INSERT INTO processed (msg_id)', "  VALUES ('m7')", '  ON CONFLICT DO NOTHING;', '-- 0 rows inserted? seen it: stop', 'UPDATE accounts', '  SET balance = balance + 10', '  WHERE id = 42;', 'COMMIT;', '-- then commit the Kafka offset'], 'sql', st.idm.ph === 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : st.idm.ph === 2 ? [9] : []),
        panel: delPanel('idm'),
      },
      // 5 ─────────────────────────────
      {
        title: 'The transactional outbox', tag: 'Play',
        body: `<p>A service saves an order in its database <b>and</b> publishes "OrderPlaced" to Kafka. Two systems, two writes: crash in between and the order exists but shipping never hears of it. That's the <b>dual-write problem</b>.</p>
               <p>The <b>outbox</b> fix: write the order and the event into the <b>same</b> database in one transaction. A relay then copies outbox rows to Kafka, retrying until it succeeds.</p>`,
        note: ['Relays', 'Often <b>change data capture</b>: Debezium tails the database\'s write-ahead log and publishes outbox rows to Kafka. The relay may publish twice, so consumers stay idempotent.'],
        scene(api) {
          const st = api.st, O = st.ob; const tm = timers(api);
          const draw = () => {
            let s = `<g>${R(30, 160, 120, 70, 'ink', 12)}${T(90, 192, 'order', 'dsk-wb', 'middle')}${T(90, 210, 'service', 'dsk-w', 'middle')}</g>`;
            if (O.down) s += T(90, 250, '💀 crashed', 'dsk-b dsk-bad', 'middle');
            s += R(210, 60, 200, 270, 'alt', 14) + T(310, 82, 'database', 'dsk-b', 'middle');
            s += T(225, 106, 'orders', 'dsk-s'); O.orders.slice(-5).forEach((o, i) => s += R(225, 112 + i * 22, 170, 18, 'acc', 4) + T(235, 125 + i * 22, `order #${o}`, 'dsk-m'));
            if (O.mode === 'outbox') { s += T(225, 236, 'outbox', 'dsk-s'); O.outbox.slice(-4).forEach((o, i) => s += R(225, 242 + i * 22, 170, 18, o.sent ? 'alt' : 'on', 4) + T(235, 255 + i * 22, `OrderPlaced #${o.id}${o.sent ? ' ✓ sent' : ''}`, 'dsk-m', 'start', 'style="font-size:10.5px"')); }
            s += R(460, 60, 190, 140, 'alt', 14) + T(555, 82, 'Kafka: orders', 'dsk-b', 'middle'); O.topic.slice(-4).forEach((e, i) => s += R(475, 94 + i * 24, 160, 20, 'teal', 4) + T(485, 108 + i * 24, `OrderPlaced #${e}`, 'dsk-w'));
            if (O.mode === 'outbox') s += R(420, 250, 110, 50, O.relayDown ? 'ghost' : '', 10) + T(475, 272, 'relay', 'dsk-b', 'middle') + T(475, 290, O.relayDown ? 'restarting…' : 'polls outbox', 'dsk-s', 'middle') + L(410, 275, 420, 275, 'ink') + L(530, 270, 555, 200, 'ink', 'K');
            s += R(460, 330, 190, 70, '', 12) + T(555, 352, '🚚 shipping', 'dsk-b', 'middle') + T(555, 376, 'shipped: ' + (O.topic.length ? [...new Set(O.topic)].map(x => '#' + x).join(' ') : 'nothing'), 'dsk-m', 'middle', 'style="font-size:10.5px"');
            const missing = O.orders.filter(o => !O.topic.includes(o));
            s += T(30, 360, missing.length && !O.busy ? `${missing.length} order(s) will NEVER ship: ${missing.map(x => '#' + x).join(' ')}` : '', 'dsk-b dsk-bad');
            s += T(340, 30, O.msg, 'dsk-b', 'middle');
            api.svg(SVG(W, 420, s));
          };
          const place = () => {
            if (O.busy) return; O.busy = true; const id = 100 + O.orders.length + 1; O.down = false;
            if (O.mode === 'dual') {
              O.msg = '1. INSERT order …'; draw();
              tm.after(700, () => { O.orders.push(id); O.msg = O.crash ? '2. … crash before publishing!' : '2. publish OrderPlaced to Kafka'; draw(); api.refresh();
                tm.after(800, () => { if (O.crash) { O.down = true; O.msg = 'service crashed between the two writes'; api.toast('Order saved, event <b>never sent</b>'); } else { O.topic.push(id); O.msg = 'both writes done (this time)'; } O.busy = false; draw(); api.refresh(); }); });
            } else {
              O.msg = 'BEGIN; INSERT order; INSERT outbox; COMMIT;'; draw();
              tm.after(800, () => { O.orders.push(id); O.outbox.push({ id, sent: false }); O.msg = O.crash ? 'committed. Relay crashes while publishing…' : 'committed atomically; relay will publish'; draw(); api.refresh();
                tm.after(700, () => { if (O.crash) { O.relayDown = true; draw(); tm.after(1400, () => { O.relayDown = false; O.msg = 'relay restarted, finds unsent outbox rows, publishes'; relay(); }); } else relay(); }); });
            }
          };
          const relay = () => { O.outbox.filter(o => !o.sent).forEach(o => { O.topic.push(o.id); o.sent = true; }); O.busy = false; draw(); api.refresh(); };
          bar(api, btn('dual', 'Dual write', O.mode === 'dual') + btn('outbox', 'Outbox', O.mode === 'outbox') + btn('place', '🛒 Place order', true) + btn('crash', O.crash ? '💀 Crash: ON' : '💀 Crash: OFF', O.crash) + btn('reset', 'Reset'), (b, el, o) => {
            if (b === 'dual' || b === 'outbox') { O.mode = b; tm.clear(); Object.assign(O, { orders: [], outbox: [], topic: [], busy: false, down: false, msg: '' }); setPri(o, '[data-b=dual],[data-b=outbox]', x => x.dataset.b === b); }
            if (b === 'place') place();
            if (b === 'crash') { O.crash = !O.crash; el.textContent = O.crash ? '💀 Crash: ON' : '💀 Crash: OFF'; el.classList.toggle('pri', O.crash); }
            if (b === 'reset') { tm.clear(); Object.assign(O, { orders: [], outbox: [], topic: [], busy: false, down: false, msg: '' }); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.ob.mode === 'dual' ? code('Dual write (broken)', ['def place_order(o):', '    db.insert("orders", o)', '    # crash here => no event, ever', '    kafka.produce("orders", o)'], 'py', [2]) : code('Transactional outbox', ['BEGIN;', "INSERT INTO orders (id, total)", "  VALUES (101, 30);", 'INSERT INTO outbox (topic, payload)', "  VALUES ('orders', '{\"id\":101}');", 'COMMIT;  -- both rows or neither', '', '-- relay: SELECT unsent rows,', '-- produce to Kafka, mark sent'], 'sql', [0, 5]),
        panel: st => { const O = st.ob; const miss = O.orders.filter(o => !O.topic.includes(o)).length; return { title: O.mode === 'dual' ? 'Dual write' : 'Outbox', rows: [{ k: 'Orders in DB', v: O.orders.length }, { k: 'Events in Kafka', v: O.topic.length }, { k: 'Orders never shipped', v: O.busy ? '…' : miss, hl: !O.busy && miss > 0 }], foot: 'The outbox trades a little latency (the relay hop) for the guarantee that the DB and the event stream agree.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Backpressure', tag: 'Play',
        body: `<p>What if the producer is faster than the consumer? Something has to give. An <b>unbounded buffer</b> grows until memory runs out. A bounded one can <b>drop</b> messages, or push back: <b>block the producer</b> until there's room. That push-back is <b>backpressure</b>.</p>
               <p>Make the producer faster than the consumer and try each strategy.</p>`,
        note: ['The log as a buffer', 'Kafka mostly avoids the dilemma: the buffer is a log on disk, terabytes deep. A slow consumer just builds <b>lag</b>, which you monitor and fix by adding consumers.'],
        scene(api) {
          const st = api.st, B = st.bp; let q = [], fly = [], out = [], mem = 0, dropped = 0, pacc = 0, cacc = 0, oom = false, blocked = 0, served = 0;
          const CAP = 12;
          const draw = () => {
            let s = `<text x="70" y="210" text-anchor="middle" style="font-size:32px">🏭</text>` + T(70, 240, `producer ${B.pr}/s`, 'dsk-s', 'middle');
            if (blocked > 0 && B.strat === 'block') s += T(70, 160, '⏸ waiting for room', 'dsk-m dsk-onf', 'middle');
            const shown = B.strat === 'unbounded' || B.strat === 'log' ? Math.min(q.length, 14) : q.length, cap = B.strat === 'unbounded' || B.strat === 'log' ? 14 : CAP;
            s += R(170, 170, cap * 24 + 16, 60, B.strat === 'log' ? 'acc' : 'alt', 10);
            for (let i = 0; i < cap; i++) s += R(178 + i * 24, 182, 20, 36, i < shown ? (B.strat === 'unbounded' && q.length > 14 ? 'bad' : 'hot') : 'ghost', 4);
            s += T(170 + (cap * 24 + 16) / 2, 160, B.strat === 'log' ? `Kafka log on disk · lag ${q.length}` : B.strat === 'unbounded' ? `in-memory queue: ${q.length} items` : `bounded queue (${CAP})`, 'dsk-s', 'middle');
            fly.forEach(f => s += C(110 + f.f * 60, 200, 5, 'dsk-msg'));
            out.forEach(f => s += C(170 + cap * 24 + 16 + f.f * 70, 200, 5, 'dsk-msg acc'));
            s += `<text x="${Math.min(640, 170 + cap * 24 + 110)}" y="210" text-anchor="middle" style="font-size:32px">⚙️</text>` + T(Math.min(640, 170 + cap * 24 + 110), 240, `consumer ${B.cr}/s`, 'dsk-s', 'middle');
            if (B.strat === 'unbounded') { s += T(170, 290, 'process memory', 'dsk-s') + R(170, 298, 340, 20, 'alt', 6) + R(170, 298, Math.min(340, mem * 3.4), 20, mem > 80 ? 'bad' : 'hot', 6) + T(520, 313, Math.round(mem) + '%', 'dsk-m'); if (oom) s += T(340, 350, '💥 OutOfMemoryError: the process died, and the buffered messages with it', 'dsk-b dsk-bad', 'middle'); }
            if (B.strat === 'drop') s += T(340, 300, `dropped: ${dropped} messages`, dropped ? 'dsk-b dsk-bad' : 'dsk-b', 'middle');
            if (B.strat === 'block') s += T(340, 300, `producer slowed to the consumer's pace · nothing lost`, 'dsk-b dsk-acc', 'middle');
            if (B.strat === 'log') s += T(340, 300, `nothing lost, nothing blocked: the consumer falls behind (lag ${q.length})`, 'dsk-b', 'middle');
            s += T(340, 60, `served ${served} · ${B.pr > B.cr ? `producer is ${(B.pr / B.cr).toFixed(1)}× faster than consumer` : 'consumer keeps up'}`, 'dsk-b', 'middle');
            api.svg(SVG(W, 400, s));
          };
          const lp = loop(api, dt => {
            if (oom) { draw(); return; }
            const full = (B.strat === 'block' || B.strat === 'drop') && q.length >= CAP;
            pacc += dt * B.pr / 1000;
            if (pacc >= 1) { if (B.strat === 'block' && full) { blocked = 1; pacc = 1; } else { pacc--; blocked = 0; fly.push({ f: 0 }); } }
            fly.forEach(f => { f.f += dt / 300; if (f.f >= 1) { if (B.strat === 'drop' && q.length >= CAP) dropped++; else q.push(1); } }); fly = fly.filter(f => f.f < 1);
            cacc += dt * B.cr / 1000; if (cacc >= 1 && q.length) { cacc--; q.shift(); out.push({ f: 0 }); served++; } if (!q.length) cacc = Math.min(cacc, 1);
            out.forEach(f => f.f += dt / 300); out = out.filter(f => f.f < 1);
            if (B.strat === 'unbounded') { mem = Math.min(100, q.length * 1.6); if (mem >= 100) { oom = true; api.toast('💥 <b>Out of memory</b>'); } }
            draw(); if ((B.fr = (B.fr || 0) + 1) % 15 === 0) { st.bpStat = { q: q.length, dropped, mem, oom, served }; api.refresh(); }
          });
          const reset = () => { q = []; fly = []; out = []; mem = 0; dropped = 0; oom = false; served = 0; };
          bar(api, ['unbounded', 'drop', 'block', 'log'].map(k => btn(k, { unbounded: 'Unbounded', drop: 'Drop', block: 'Block (backpressure)', log: 'Durable log' }[k], B.strat === k)).join('') + sld('pr', 'prod', 1, 10, B.pr, 1, v => v + '/s', 'sm') + sld('cr', 'cons', 1, 10, B.cr, 1, v => v + '/s', 'sm'), (b, el, o) => {
            if (['unbounded', 'drop', 'block', 'log'].includes(b)) { B.strat = b; reset(); setPri(o, '[data-b]', x => x.dataset.b === b); }
            if (b === 'pr' || b === 'cr') { B[b] = +el.value; if (oom) reset(); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Backpressure in code', st.bp.strat === 'block' ? ['q = queue.Queue(maxsize=12)', '', '# producer', 'q.put(item)      # BLOCKS when full', '', '# consumer', 'item = q.get()'] : st.bp.strat === 'drop' ? ['q = queue.Queue(maxsize=12)', 'try:', '    q.put_nowait(item)', 'except queue.Full:', '    dropped += 1   # shed load'] : st.bp.strat === 'log' ? ['p.produce("events", item)', '# broker appends to disk;', '# consumer lag = end - committed', '# alert on lag, add consumers'] : ['q = queue.Queue()   # no maxsize!', 'q.put(item)         # never blocks', '# ...until the heap is full'], 'py', st.bp.strat === 'block' ? [3] : st.bp.strat === 'drop' ? [4] : [0, 1]),
        panel: st => { const b = st.bpStat || { q: 0, dropped: 0, mem: 0, served: 0 }; return { title: { unbounded: 'Unbounded buffer', drop: 'Drop when full', block: 'Block the producer', log: 'Durable log' }[st.bp.strat], rows: [{ k: 'Producer / consumer', v: st.bp.pr + ' / ' + st.bp.cr + ' per s' }, { k: 'Buffered', v: b.q }, { k: 'Dropped', v: b.dropped, hl: b.dropped > 0 }, { k: 'Memory', v: Math.round(b.mem) + '%', hl: b.oom }], foot: 'TCP flow control, Reactive Streams and gRPC flow control are all backpressure.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Effectively-once & event sourcing', tag: 'Deep dive',
        body: `<p>"Exactly-once" can't mean a message is <b>delivered</b> once: networks force retries. It means the <b>effect</b> happens once. Kafka (since 0.11, 2017) builds it from two parts: an <b>idempotent producer</b> (broker drops retried records by producer id + sequence number) and <b>transactions</b> (output records and consumer offsets commit atomically).</p>
               <p>Taken further, the log becomes the database: <b>event sourcing</b>.</p>`,
        note: ['Event sourcing', 'Store every change as an immutable event; current state is a <b>fold</b> over the events. You get a full audit trail and can rebuild any past state, or a brand new view, by replaying.'],
        scene(api) {
          const st = api.st, E = st.eos; const tm = timers(api);
          const eosScene = () => {
            const draw = () => {
              let s = R(40, 130, 150, 80, 'ink', 12) + T(115, 160, 'producer', 'dsk-wb', 'middle') + T(115, 180, 'pid 7', 'dsk-w', 'middle') + T(115, 196, 'next seq ' + E.seq, 'dsk-w', 'middle');
              s += R(330, 100, 310, 150, 'alt', 12) + T(485, 122, 'broker: partition log', 'dsk-b', 'middle');
              E.log.slice(-6).forEach((r, i) => s += R(345 + (i % 3) * 98, 134 + Math.floor(i / 3) * 52, 90, 42, r.dup ? 'bad' : 'teal', 7) + T(390 + (i % 3) * 98, 152 + Math.floor(i / 3) * 52, r.v, 'dsk-w', 'middle') + T(390 + (i % 3) * 98, 168 + Math.floor(i / 3) * 52, `pid7 seq${r.seq}${r.dup ? ' DUP' : ''}`, 'dsk-w', 'middle', 'style="font-size:9.5px"'));
              s += L(190, 160, 330, 160, 'ink', 'K') + L(330, 190, 190, 190, 'acc', 'A') + T(260, 152, 'record', 'dsk-s', 'middle') + T(260, 208, 'ack', 'dsk-s', 'middle');
              if (E.fly) { const f = E.fly; const x = f.dir > 0 ? 190 + 140 * f.f : 330 - 140 * f.f; if (!(f.lost && f.f > .5)) s += C(x, f.dir > 0 ? 160 : 190, 7, 'dsk-msg ' + (f.dir > 0 ? '' : 'acc')); else if (f.f < .8) s += T(260, 230, '✕ ack lost', 'dsk-m dsk-bad', 'middle'); }
              s += T(340, 60, E.msg || 'send a record; the first ack is lost, so the producer retries', 'dsk-b', 'middle');
              const dups = E.log.filter(r => r.dup).length;
              s += R(40, 290, 600, 70, dups ? 'badsoft' : 'acc', 12) + T(340, 318, `enable.idempotence = ${E.idem}`, 'dsk-b', 'middle') + T(340, 342, E.idem ? 'broker remembers the last seq per producer and drops repeats' : `retries append duplicates: ${dups} so far`, 'dsk-t', 'middle');
              api.svg(SVG(W, 400, s));
            };
            const anim = (dir, lost, cb) => { const t0 = performance.now(); E.fly = { dir, f: 0, lost }; const fr = () => { if (!E.fly) return; E.fly.f = Math.min(1, (performance.now() - t0) / 700); draw(); if (E.fly.f < 1) requestAnimationFrame(fr); else { E.fly = null; cb(); } }; fr(); };
            const send = () => {
              if (E.busy) return; E.busy = true; const seq = E.seq, v = ['+$10', '+$25', '−$5', '+$40', '−$15'][seq % 5]; let attempt = 0;
              const go = () => { attempt++; E.msg = attempt > 1 ? `timeout → retry seq ${seq}` : `send seq ${seq}`; anim(1, false, () => {
                const dupe = E.log.some(r => r.seq === seq);
                if (dupe && E.idem) E.msg = `broker: seq ${seq} already written → ack, don't append`;
                else { E.log.push({ seq, v, dup: dupe }); if (dupe) api.toast('Duplicate record <b>in the log</b>'); }
                const lost = attempt === 1 && E.lose;
                anim(-1, lost, () => { if (lost) tm.after(500, go); else { E.seq++; E.busy = false; E.msg = E.msg.startsWith('broker') ? E.msg : `acked seq ${seq}`; draw(); api.refresh(); } });
                draw(); api.refresh(); }); };
              go();
            };
            bar(api, btn('send', '📤 Send record', true) + btn('lose', E.lose ? 'Lose 1st ack: ON' : 'Lose 1st ack: OFF', E.lose) + btn('idem', E.idem ? 'Idempotence: ON' : 'Idempotence: OFF', E.idem) + btn('mode', 'Event sourcing →'), (b, el) => {
              if (b === 'send') send();
              if (b === 'lose') { E.lose = !E.lose; el.textContent = E.lose ? 'Lose 1st ack: ON' : 'Lose 1st ack: OFF'; el.classList.toggle('pri', E.lose); }
              if (b === 'idem') { tm.clear(); E.fly = null; E.busy = false; E.idem = !E.idem; el.textContent = E.idem ? 'Idempotence: ON' : 'Idempotence: OFF'; el.classList.toggle('pri', E.idem); E.log = []; E.seq = 0; E.msg = ''; draw(); }
              if (b === 'mode') { E.mode = 'es'; tm.clear(); E.busy = false; E.fly = null; esScene(); }
              api.refresh();
            });
            draw();
          };
          const esScene = () => {
            if (!E.es) E.es = [['Opened', 0], ['Deposited', 100], ['Withdrew', 30], ['Deposited', 50]];
            const draw = () => {
              const n = E.rp < 0 ? E.es.length : E.rp; let bal = 0;
              let s = T(40, 40, 'event store for account #42 (append-only)', 'dsk-s');
              E.es.forEach(([k, a], i) => { const on = i < n; if (on) bal += k === 'Deposited' ? a : k === 'Withdrew' ? -a : 0; const x = 40 + (i % 4) * 152, y = 54 + Math.floor(i / 4) * 52; s += `<g data-id="e${i}">${R(x, y, 142, 42, on ? (k === 'Withdrew' ? 'on' : 'acc') : 'ghost', 8)}${T(x + 10, y + 18, `#${i} ${k}`, 'dsk-b')}${T(x + 10, y + 34, k === 'Opened' ? 'balance starts at 0' : (k === 'Withdrew' ? '−' : '+') + '$' + a, 'dsk-s')}</g>`; });
              const yy = 74 + Math.ceil(E.es.length / 4) * 52;
              s += T(340, yy + 20, `replaying events 0 … ${n - 1}`, 'dsk-s', 'middle');
              s += R(200, yy + 34, 280, 70, 'ink', 14) + T(340, yy + 60, 'current state = fold(events)', 'dsk-w', 'middle') + T(340, yy + 88, `balance $${bal}`, 'dsk-wb', 'middle', 'style="font-size:20px"');
              api.svg(SVG(W, Math.max(330, yy + 120), s));
            };
            onClick(api, id => { E.rp = +id.slice(1) + 1; draw(); api.refresh(); });
            bar(api, btn('dep', '+ Deposit $20', true) + btn('wd', '− Withdraw $15') + btn('live', '⏭ Replay all') + btn('mode', '← Exactly-once'), b => {
              if (b === 'dep' && E.es.length < 16) E.es.push(['Deposited', 20]);
              if (b === 'wd' && E.es.length < 16) E.es.push(['Withdrew', 15]);
              if (b === 'live' || b === 'dep' || b === 'wd') E.rp = -1;
              if (b === 'mode') { E.mode = 'eos'; eosScene(); return api.refresh(); }
              draw(); api.refresh();
            });
            draw();
          };
          E.mode === 'es' ? esScene() : eosScene();
        },
        code: st => st.eos.mode === 'es' ? code('Event sourcing', ['events = store.read("account-42")', 'balance = 0', 'for e in events:          # replay', '    if e.type == "Deposited":', '        balance += e.amount', '    elif e.type == "Withdrew":', '        balance -= e.amount', '# never UPDATE; only append events'], 'py', [2]) : code('Kafka exactly-once (Java client)', ['props.put("enable.idempotence", "true");', 'props.put("transactional.id", "pay-1");', 'producer.initTransactions();', 'producer.beginTransaction();', 'producer.send(outputRecord);', 'producer.sendOffsetsToTransaction(', '    offsets, consumer.groupMetadata());', 'producer.commitTransaction();', '// readers: isolation.level =', '//          read_committed'], 'java', st.eos.idem ? [0] : [3, 4, 5, 6, 7]),
        panel: st => st.eos.mode === 'es' ? { title: 'Event store', rows: [{ k: 'Events', v: st.eos.es ? st.eos.es.length : 0 }, { k: 'Replaying up to', v: st.eos.rp < 0 ? 'latest' : '#' + (st.eos.rp - 1), hl: true }], foot: 'Click an event to see the state as it was right after it: time travel for free.' } : { title: 'Exactly-once = effectively-once', rows: [{ k: 'Delivery attempts', v: 'may repeat' }, { k: 'Idempotent producer', sub: 'pid + sequence', v: st.eos.idem ? 'on' : 'off', hl: true }, { k: 'Duplicates in log', v: st.eos.log.filter(r => r.dup).length }, { k: 'Transactions', sub: 'outputs + offsets', v: 'atomic' }], foot: 'Inside Kafka this is airtight. Effects outside Kafka (emails, payments) still need idempotent consumers.' },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A partitioned, replayable <b>log</b> decouples producers from consumers. Consumers track <b>offsets</b>; groups split <b>partitions</b>. Crashes force a choice between <b>at-most-once</b> and <b>at-least-once</b>; idempotence, the <b>outbox</b> and transactions turn that into <b>effectively-once</b>. Backpressure keeps fast producers from drowning slow consumers.</p>
               <p>Sandbox: scale the group up and down. That's the course: you now speak distributed systems.</p>`,
        scene(api) { groupScene(api, 'grp2'); },
        panel: groupPanel('grp2'),
        quiz: [
          { q: 'A consumer processes a message, then crashes before committing its offset. On restart it…', o: ['skips the message (at-most-once)', 'processes the message again (at-least-once)', 'processes it exactly once automatically', 'loses the whole partition'], a: 1, why: 'It resumes from the last committed offset, which is before that message.' },
          { q: 'A topic has 4 partitions and the group has 6 consumers. How many consumers do work?', o: ['6', '4', '2', '1'], a: 1, why: 'Each partition goes to one consumer in a group, so 2 consumers sit idle.' },
          { q: 'What problem does the transactional outbox solve?', o: ['Slow consumers', 'Saving to the DB and publishing an event atomically (no dual-write gap)', 'Hot partitions', 'Clock skew'], a: 1, why: 'The event is written in the same DB transaction as the data, and a relay publishes it later, retrying as needed.' },
        ],
      },
    ],
  });
})();
