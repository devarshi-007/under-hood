// Lesson · Sharding & Consistent Hashing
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, hash32, rng } = window.DSK;
  const W = 680;
  const NC = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0', '#8a6d3b', '#5b6b7a'];
  const NAMES = ['ava', 'ben', 'cleo', 'dev', 'eli', 'fay', 'gus', 'hana', 'ivo', 'jun', 'kai', 'lea', 'max', 'nia', 'oz', 'pia', 'quin', 'raj', 'sam', 'tia', 'uma', 'vic', 'wes', 'xia', 'yan', 'zoe'];
  const KEYS = Array.from({ length: 240 }, (_, i) => 'user:' + (1000 + i * 7));
  const TWO32 = 4294967296;

  // ── consistent-hash ring with virtual nodes ──
  const tokens = (nodes, v) => nodes.flatMap(n => Array.from({ length: v }, (_, k) => ({ n, h: hash32('node-' + n + '#' + k) }))).sort((a, b) => a.h - b.h);
  const owner = (toks, key) => { const h = hash32(key); for (const t of toks) if (t.h >= h) return t.n; return toks[0].n; };
  const ang = h => h / TWO32 * 2 * Math.PI - Math.PI / 2;
  const ownersOf = (nodes, v) => { const t = tokens(nodes, v); return KEYS.map(k => owner(t, k)); };
  function ringScene(api, key, o = {}) {
    const st = api.st; const S = st[key];
    const cx = 210, cy = 215, rr = 160;
    const draw = () => {
      const toks = tokens(S.nodes, S.v), own = KEYS.map(k => owner(toks, k));
      let s = `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" style="stroke:var(--line);stroke-width:12"/>`;
      // arcs coloured by owner
      toks.forEach((t, i) => { const prev = toks[(i - 1 + toks.length) % toks.length]; let a0 = ang(prev.h), a1 = ang(t.h); if (a1 <= a0) a1 += 2 * Math.PI; if (toks.length === 1) { a0 = -Math.PI / 2; a1 = a0 + 2 * Math.PI - 0.001; } const big = a1 - a0 > Math.PI ? 1 : 0; s += `<path d="M${cx + rr * Math.cos(a0)},${cy + rr * Math.sin(a0)} A${rr},${rr} 0 ${big} 1 ${cx + rr * Math.cos(a1)},${cy + rr * Math.sin(a1)}" fill="none" stroke="${NC[t.n % 10]}" stroke-width="12" opacity=".35"/>`; });
      KEYS.forEach((k, i) => { const a = ang(hash32(k)), moved = S.moved && S.moved.has(i); s += `<circle cx="${cx + (rr - 22) * Math.cos(a)}" cy="${cy + (rr - 22) * Math.sin(a)}" r="${moved ? 4.5 : 3}" fill="${NC[own[i] % 10]}" ${moved ? 'stroke="var(--ink)" stroke-width="1.5"' : ''}/>`; });
      if (S.v <= 4) toks.forEach(t => { const a = ang(t.h), x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); s += `<g data-id="n${t.n}">${C(x, y, 13, 'dsk-n', `style="fill:${NC[t.n % 10]};stroke:var(--panel)"`)}${T(x, y + 4, 'N' + (t.n + 1), 'dsk-w', 'middle', 'style="font-size:10px"')}</g>`; });
      else toks.forEach(t => { const a = ang(t.h); s += `<line x1="${cx + (rr - 8) * Math.cos(a)}" y1="${cy + (rr - 8) * Math.sin(a)}" x2="${cx + (rr + 9) * Math.cos(a)}" y2="${cy + (rr + 9) * Math.sin(a)}" stroke="${NC[t.n % 10]}" stroke-width="2.5"/>`; });
      s += T(cx, cy - 6, 'hash ring', 'dsk-s', 'middle') + T(cx, cy + 12, '0 … 2³² − 1', 'dsk-s', 'middle');
      s += T(cx, cy + 30, 'keys go clockwise', 'dsk-s', 'middle') + T(cx, cy + 46, 'to the next node', 'dsk-s', 'middle');
      // load bars
      const cnt = S.nodes.map(n => own.filter(x => x === n).length), mx = Math.max(...cnt), ideal = KEYS.length / S.nodes.length;
      s += T(420, 40, 'keys per node (240 keys)', 'dsk-s');
      const bh = Math.min(30, 330 / S.nodes.length);
      S.nodes.forEach((n, i) => { const y = 52 + i * bh, w = cnt[i] / 120 * 200; s += `<g data-id="n${n}">${T(420, y + bh / 2 + 4, 'N' + (n + 1), 'dsk-b')}${R(452, y + 3, Math.min(200, w), bh - 8, '', 4, `style="fill:${NC[n % 10]};stroke:none"`)}${T(458 + Math.min(200, w), y + bh / 2 + 4, cnt[i], 'dsk-m')}</g>`; });
      const ix = 452 + ideal / 120 * 200; s += L(ix, 46, ix, 52 + S.nodes.length * bh, 'on dash') + T(ix, 52 + S.nodes.length * bh + 14, 'ideal ' + Math.round(ideal), 'dsk-s', 'middle');
      if (S.moved) s += T(340, 420, `last change moved ${S.moved.size} of ${KEYS.length} keys (${Math.round(S.moved.size / KEYS.length * 100)}%)` + (S.lastN ? ` · ideal ≈ 1/${S.lastN} = ${Math.round(100 / S.lastN)}%` : ''), 'dsk-b', 'middle');
      api.svg(SVG(W, 440, s));
    };
    const change = f => { const before = ownersOf(S.nodes, S.v); f(); const after = ownersOf(S.nodes, S.v); S.moved = new Set(KEYS.map((_, i) => i).filter(i => before[i] !== after[i])); S.lastN = S.nodes.length; draw(); api.refresh(); };
    const add = () => { if (S.nodes.length >= 10) return; let n = 0; while (S.nodes.includes(n)) n++; change(() => { S.nodes.push(n); S.nodes.sort((a, b) => a - b); }); };
    onClick(api, id => { const n = +id.slice(1); if (S.nodes.length > 1) change(() => S.nodes.splice(S.nodes.indexOf(n), 1)); });
    bar(api, btn('add', '+ Add node', true) + btn('rm', '− Remove node') + (o.vn ? sld('v', 'vnodes', 1, 64, S.v, 1, v => v) : '') + btn('reset', 'Reset'), (b, el) => {
      if (b === 'add') add();
      if (b === 'rm' && S.nodes.length > 1) change(() => S.nodes.splice(Math.floor(Math.random() * S.nodes.length), 1));
      if (b === 'v') { S.v = +el.value; S.moved = null; draw(); }
      if (b === 'reset') { Object.assign(S, o.fresh()); draw(); }
      api.refresh();
    });
    draw();
  }
  const ringStats = S => { const own = ownersOf(S.nodes, S.v); const cnt = S.nodes.map(n => own.filter(x => x === n).length); const avg = KEYS.length / S.nodes.length; const sd = Math.sqrt(cnt.reduce((a, c) => a + (c - avg) ** 2, 0) / cnt.length); return { cnt, avg, max: Math.max(...cnt), sd }; };
  const ringPanel = key => st => { const S = st[key], r = ringStats(S); return { title: `${S.nodes.length} nodes · ${S.v} vnode${S.v > 1 ? 's' : ''} each`, rows: [{ k: 'Busiest node', v: r.max + ' keys' }, { k: 'Average', v: r.avg.toFixed(0) + ' keys' }, { k: 'Max / average', v: (r.max / r.avg).toFixed(2) + '×', hl: true }, { k: 'Std deviation', v: (r.sd / r.avg * 100).toFixed(0) + '%' }, { k: 'Last change moved', v: S.moved ? S.moved.size + ' keys' : '–' }], foot: 'Click a node (on the ring or its bar) to remove it.' }; };

  // ── hot key traffic ──
  const HOT = '@celebrity';

  Course.register({
    id: 'sharding',
    state: () => ({ part: 'range', ds: 'names', ins: [], mod: { N: 4, prev: null }, ch: { nodes: [0, 1, 2, 3], v: 1, moved: null }, vn: { nodes: [0, 1, 2, 3], v: 8, moved: null }, hot: { salt: false, cache: false, share: 0.4 }, rb: { nodes: 3, asg: null, moved: 0, mode: 'fixed' }, rv: { key: 0, nodes: [0, 1, 2, 3, 4], moved: null }, ch2: { nodes: [0, 1, 2, 3, 4], v: 16, moved: null } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Split the data', tag: 'Play',
        body: `<p>When data outgrows one machine, split it into <b>shards</b> (also called partitions), each on a different node. Two classic ways: <b>range partitioning</b> (a–f here, g–m there) keeps neighbouring keys together; <b>hash partitioning</b> scatters keys by a hash.</p>
               <p>Insert user names, then timestamps, under both schemes. Then try a range scan.</p>`,
        note: ['Who does what', '<b>Range</b>: Bigtable, HBase, Spanner, CockroachDB. <b>Hash</b>: Cassandra, DynamoDB, Redis Cluster. Range makes scans cheap; hash spreads load.'],
        scene(api) {
          const st = api.st; const tm = timers(api); let scan = null;
          const RANGES = { names: [['a–f', 'a', 'f'], ['g–m', 'g', 'm'], ['n–s', 'n', 's'], ['t–z', 't', 'z']], times: [['Mon', 0, 0], ['Tue', 1, 1], ['Wed', 2, 2], ['Thu →', 3, 9]] };
          const shardOf = k => { if (st.part === 'hash') return hash32(k.key) % 4; if (st.ds === 'names') { const c = k.key[0]; return c <= 'f' ? 0 : c <= 'm' ? 1 : c <= 's' ? 2 : 3; } return Math.min(3, k.day); };
          const draw = () => {
            let s = '';
            const rg = RANGES[st.ds];
            for (let i = 0; i < 4; i++) {
              const x = 40 + i * 160, items = st.ins.filter(k => shardOf(k) === i), hit = scan && scan.includes(i);
              s += R(x, 60, 140, 330, hit ? 'on' : 'alt', 12) + T(x + 70, 84, 'node ' + (i + 1), 'dsk-b', 'middle') + T(x + 70, 102, st.part === 'range' ? 'keys ' + rg[i][0] : 'hash % 4 = ' + i, 'dsk-s', 'middle');
              items.slice(-22).forEach((k, j) => s += R(x + 10 + (j % 2) * 62, 114 + Math.floor(j / 2) * 24, 58, 20, 'acc', 5) + T(x + 39 + (j % 2) * 62, 128 + Math.floor(j / 2) * 24, k.label, 'dsk-m', 'middle', 'style="font-size:10px"'));
              s += T(x + 70, 410, items.length + ' keys', items.length > st.ins.length * 0.5 && st.ins.length > 6 ? 'dsk-b dsk-bad' : 'dsk-b', 'middle');
            }
            s += T(340, 30, scan ? `scan "${st.ds === 'names' ? 'a…c' : 'Mon'}" touched ${scan.length} of 4 nodes` : st.ds === 'times' && st.part === 'range' && st.ins.length > 6 ? 'every new event lands on the "Thu →" node: a hot spot!' : 'insert some keys', 'dsk-b', 'middle');
            api.svg(SVG(W, 425, s));
          };
          const insert = () => { tm.clear(); scan = null; st.ins = []; const r = rng(Math.floor(Math.random() * 1e6)); for (let i = 0; i < 24; i++) tm.after(i * 90, () => { const k = st.ds === 'names' ? (() => { const n = NAMES[Math.floor(r() * 26)]; return { key: n + i, label: n + i }; })() : { key: 'evt' + i, day: 3, label: 'Thu ' + String(9 + Math.floor(i / 4)).padStart(2, '0') + ':' + String((i * 13) % 60).padStart(2, '0') }; st.ins.push(k); draw(); api.refresh(); }); };
          bar(api, btn('range', 'Range', st.part === 'range') + btn('hash', 'Hash', st.part === 'hash') + btn('names', '👤 Insert names', true) + btn('times', '🕒 Insert timestamps', true) + btn('scan', '🔎 Range scan'), (b, el, o) => {
            if (b === 'range' || b === 'hash') { st.part = b; scan = null; setPri(o, '[data-b=range],[data-b=hash]', x => x.dataset.b === b); }
            if (b === 'names' || b === 'times') { st.ds = b; insert(); }
            if (b === 'scan') { if (st.part === 'range') scan = [0]; else scan = [0, 1, 2, 3]; api.toast(st.part === 'range' ? 'Range scan: <b>one</b> node' : 'Hash scattered the range: ask <b>every</b> node'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code(st.part === 'range' ? 'Range partitioning' : 'Hash partitioning', st.part === 'range' ? ['BOUNDS = ["g", "n", "t"]   # split points', 'def shard(key):', '    return bisect(BOUNDS, key)', '', '# scan a..c -> one shard', '# monotonic keys (time) -> last shard'] : ['def shard(key):', '    return hash(key) % 4', '', '# load spreads evenly', '# scan a..c -> must ask every shard'], 'py', [2]),
        panel: st => { const counts = [0, 0, 0, 0]; st.ins.forEach(k => { const i = st.part === 'hash' ? hash32(k.key) % 4 : st.ds === 'names' ? (k.key[0] <= 'f' ? 0 : k.key[0] <= 'm' ? 1 : k.key[0] <= 's' ? 2 : 3) : Math.min(3, k.day); counts[i]++; }); return { title: (st.part === 'range' ? 'Range' : 'Hash') + ' · ' + (st.ds === 'names' ? 'names' : 'timestamps'), rows: counts.map((c, i) => ({ k: 'Node ' + (i + 1), v: c + ' keys', hl: c === Math.max(...counts) && c > 0 })).concat([{ k: 'Range scan cost', v: st.part === 'range' ? '1 node' : 'all 4 nodes' }]), foot: 'Range-partitioned systems fight hot spots by <b>splitting</b> busy ranges; hash-partitioned ones lose cheap scans.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Why hash % N breaks', tag: 'Play',
        body: `<p>The obvious hash scheme is <code>node = hash(key) % N</code>. It spreads keys evenly… until N changes. Add one node and almost every key maps somewhere new, so nearly <b>all data must move</b> across the network.</p>
               <p>Each square is a key, coloured by its node. Add and remove nodes; moved keys get a dark outline.</p>`,
        note: ['The math', 'Going from N to N+1 nodes keeps a key in place only if hash % N equals hash % (N+1): about <b>1/(N+1)</b> of keys. From 4 to 5 nodes, ~80% move. Ideal would be only ~20%.'],
        scene(api) {
          const st = api.st, M = st.mod;
          const draw = () => {
            let s = '';
            KEYS.forEach((k, i) => { const h = hash32(k), n = h % M.N, moved = M.prev !== null && h % M.prev !== n, x = 40 + (i % 20) * 30, y = 50 + Math.floor(i / 20) * 28; s += `<rect x="${x}" y="${y}" width="24" height="22" rx="4" fill="${NC[n]}" ${moved ? 'stroke="var(--ink)" stroke-width="3"' : 'opacity=".85"'}/>`; });
            const mv = M.prev !== null ? KEYS.filter(k => hash32(k) % M.prev !== hash32(k) % M.N).length : 0;
            s += T(340, 30, `N = ${M.N} nodes`, 'dsk-b', 'middle');
            for (let n = 0; n < M.N; n++) s += `<rect x="${340 - M.N * 30 + n * 60 + 8}" y="414" width="14" height="14" rx="3" fill="${NC[n]}"/>` + T(340 - M.N * 30 + n * 60 + 26, 426, 'N' + (n + 1), 'dsk-s');
            if (M.prev !== null) s += T(340, 400, `${M.prev} → ${M.N} nodes: ${mv} of ${KEYS.length} keys moved (${Math.round(mv / KEYS.length * 100)}%)`, 'dsk-b ' + (mv / KEYS.length > 0.5 ? 'dsk-bad' : ''), 'middle');
            api.svg(SVG(W, 440, s));
          };
          bar(api, btn('add', '+ Add node', true) + btn('rm', '− Remove node'), b => {
            if (b === 'add' && M.N < 10) { M.prev = M.N; M.N++; const mv = KEYS.filter(k => hash32(k) % M.prev !== hash32(k) % M.N).length; api.toast(`<b>${Math.round(mv / KEYS.length * 100)}%</b> of keys moved for one new node`); }
            if (b === 'rm' && M.N > 2) { M.prev = M.N; M.N--; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Modulo placement', ['def node_for(key):', `    return hash(key) % N    # N = ${st.mod.N}`, '', '# N -> N+1: a key stays only if', '#   hash % N == hash % (N+1)', `# ideal move: 1/${st.mod.N + 1} = ${Math.round(100 / (st.mod.N + 1))}%`], 'py', [1]),
        panel: st => { const M = st.mod, mv = M.prev !== null ? KEYS.filter(k => hash32(k) % M.prev !== hash32(k) % M.N).length : 0; return { title: 'hash % N', rows: [{ k: 'Nodes', v: M.N }, { k: 'Keys moved last change', v: M.prev !== null ? mv + ' / ' + KEYS.length : '–', hl: true }, { k: 'Moved %', v: M.prev !== null ? Math.round(mv / KEYS.length * 100) + '%' : '–' }, { k: 'Minimum necessary', v: M.prev !== null ? Math.round(100 * Math.abs(M.N - M.prev) / Math.max(M.N, M.prev)) + '%' : '–' }], foot: 'At terabyte scale, moving 80% of the data to add one machine is a disaster.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Consistent hashing', tag: 'Play',
        body: `<p><b>Consistent hashing</b> (Karger et al., 1997, the idea behind Akamai) hashes both <b>nodes</b> and <b>keys</b> onto the same ring. Each key belongs to the first node <b>clockwise</b> from it. Add a node and it only takes keys from its clockwise neighbour: about <b>1/N</b> of the data moves.</p>
               <p>Add and remove nodes. Moved keys are drawn bigger. Notice how uneven the arcs are.</p>`,
        note: ['Catch', 'With one point per node, arc sizes are random: some nodes own far more of the ring than others. Next step fixes that.'],
        scene(api) { ringScene(api, 'ch', { fresh: () => ({ nodes: [0, 1, 2, 3], v: 1, moved: null }) }); },
        code: st => code('Ring lookup', ['ring = sorted((hash(n), n) for n in nodes)', '', 'def node_for(key):', '    h = hash(key)', '    i = bisect_left(ring, (h,))', '    return ring[i % len(ring)][1]  # wrap', '', '# add a node: only keys between it and', '# its predecessor change owner'], 'py', st.ch.moved ? [7, 8] : [3, 4, 5]),
        panel: ringPanel('ch'),
      },
      // 4 ─────────────────────────────
      {
        title: 'Virtual nodes', tag: 'Play',
        body: `<p>Give each physical node many points on the ring: <b>virtual nodes</b> (vnodes). Small random arcs average out, so every node owns close to <b>1/N</b> of the keys. When a node joins, it takes small slices from <b>all</b> the others instead of one victim.</p>
               <p>Drag the vnode slider from 1 to 64 and watch the bars even out. Add a node with many vnodes.</p>`,
        note: ['Real defaults', 'Cassandra used <code>num_tokens: 256</code> for years and lowered the default to <b>16</b> in 4.0, with a smarter token allocator. Dynamo used the same trick.'],
        scene(api) { ringScene(api, 'vn', { vn: true, fresh: () => ({ nodes: [0, 1, 2, 3], v: 8, moved: null }) }); },
        code: st => code('Virtual nodes', [`V = ${st.vn.v}   # vnodes per physical node`, 'ring = sorted(', '    (hash(f"{n}#{i}"), n)', '    for n in nodes for i in range(V))', '', '# more points -> smaller arcs ->', '# load closer to 1/N each'], 'py', [0]),
        panel: ringPanel('vn'),
      },
      // 5 ─────────────────────────────
      {
        title: 'Hot keys', tag: 'Play',
        body: `<p>Even perfect hashing can't split <b>one key</b>. If a celebrity's profile gets 40% of all traffic, the single node owning that key melts while the others idle: the <b>hot key</b> or celebrity problem.</p>
               <p>Watch the load, then try two fixes: <b>split the key</b> into 8 sub-keys (<code>@celebrity#0…#7</code>) spread across nodes, or put a <b>cache</b> in front.</p>`,
        note: ['In practice', 'DynamoDB documents <b>write sharding</b> (adding a random suffix to a hot partition key). Read-heavy hot keys are usually absorbed by caches such as Memcached or Redis.'],
        scene(api) {
          const st = api.st, H = st.hot; const reqs = []; const load = [0, 0, 0, 0]; let acc = 0, cacheHits = 0, tot = 0;
          const hotNode = hash32(HOT) % 4;
          const draw = () => {
            let s = `<text x="60" y="230" text-anchor="middle" style="font-size:32px">🌍</text>` + T(60, 260, 'requests', 'dsk-s', 'middle');
            if (H.cache) s += R(150, 170, 70, 90, 'acc', 10);
            reqs.forEach(q => { const x0 = 90, y0 = 220, x1 = q.cached ? 185 : 420, y1 = q.cached ? 215 : 70 + q.n * 95 + 30; s += C(x0 + (x1 - x0) * q.f, y0 + (y1 - y0) * q.f, q.hot ? 5 : 3.5, 'dsk-msg ' + (q.hot ? 'bad' : 'soft')); });
            if (H.cache) s += T(185, 160, 'cache', 'dsk-b', 'middle') + T(185, 278, 'serves 95%', 'dsk-s', 'middle') + T(185, 292, 'of hot reads', 'dsk-s', 'middle');
            for (let n = 0; n < 4; n++) {
              const y = 70 + n * 95, l = load[n], over = l > 100;
              s += R(420, y, 70, 60, over ? 'bad' : 'ink', 10) + T(455, y + 35, 'N' + (n + 1), 'dsk-wb', 'middle');
              s += R(505, y + 18, 150, 24, 'alt', 6) + R(505, y + 18, Math.min(150, l * 1.2), 24, over ? 'bad' : l > 70 ? 'hot' : 'teal', 6) + T(660, y + 34, Math.round(l) + '%', 'dsk-m', 'end');
              if (n === hotNode && !H.salt) s += T(455, y - 6, 'owns ' + HOT, 'dsk-s dsk-bad', 'middle');
              if (over) s += T(580, y + 60, 'overloaded: requests time out', 'dsk-s dsk-bad', 'middle');
            }
            s += L(505 + 120, 80, 505 + 120, 430, 'on dash') + T(625, 446, 'capacity', 'dsk-s', 'middle');
            api.svg(SVG(W, 455, s));
          };
          const lp = loop(api, dt => {
            acc += dt * 0.06;
            while (acc >= 1) { acc--; tot++; const hot = Math.random() < H.share; let n, cached = false; if (hot && H.cache && Math.random() < 0.95) { cached = true; cacheHits++; } if (hot) n = H.salt ? hash32(HOT + '#' + Math.floor(Math.random() * 8)) % 4 : hotNode; else n = Math.floor(Math.random() * 4); reqs.push({ n, hot, cached, f: 0 }); if (tot > 400) { tot = 200; cacheHits = Math.round(cacheHits / 2); } }
            const cnt = [0, 0, 0, 0]; reqs.forEach(q => { q.f += dt / 700; if (q.f >= 1 && !q.cached) cnt[q.n]++; });
            for (let i = reqs.length - 1; i >= 0; i--) if (reqs[i].f >= 1) reqs.splice(i, 1);
            // load = smoothed requests/sec relative to a capacity of 22 req/s per node
            for (let n = 0; n < 4; n++) load[n] = load[n] * 0.985 + (cnt[n] * 1000 / Math.max(dt, 1) / 22 * 100) * 0.015;
            draw(); if ((H.fr = (H.fr || 0) + 1) % 20 === 0) api.refresh();
          });
          bar(api, sld('share', 'hot share', 0, 80, Math.round(H.share * 100), 5, v => v + '%') + btn('salt', H.salt ? 'Split key: ON' : 'Split key: OFF', H.salt) + btn('cache', H.cache ? 'Cache: ON' : 'Cache: OFF', H.cache), (b, el) => {
            if (b === 'share') H.share = +el.value / 100;
            if (b === 'salt' || b === 'cache') { H[b] = !H[b]; el.textContent = (b === 'salt' ? 'Split key: ' : 'Cache: ') + (H[b] ? 'ON' : 'OFF'); el.classList.toggle('pri', H[b]); }
            api.refresh();
          });
          st.hotLoad = load; lp.start();
        },
        code: st => code(st.hot.salt ? 'Write sharding a hot key' : 'One key, one node', st.hot.salt ? ['def put(key, val):', '    k = f"{key}#{random.randrange(8)}"', '    db.put(k, val)       # spread', '', 'def get_all(key):     # reads fan out', '    return [db.get(f"{key}#{i}")', '            for i in range(8)]'] : ['node = ring.node_for("@celebrity")', '# every read and write for this key', '# goes to the same node, no matter', '# how many nodes you add'], 'py', st.hot.salt ? [1] : [0]),
        panel: st => { const l = st.hotLoad || [0, 0, 0, 0]; return { title: 'Node load', rows: l.map((v, i) => ({ k: 'N' + (i + 1), v: Math.round(v) + '%', hl: v > 100 })).concat([{ k: 'Hot key share', v: Math.round(st.hot.share * 100) + '%' }]), foot: 'Splitting costs something: reads of the hot key must now ask 8 places and merge.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Rebalancing', tag: 'Play',
        body: `<p>Another popular approach: create <b>many more partitions than nodes</b> up front (here 12) and move <b>whole partitions</b> when nodes join or leave. Keys never change partition, only partitions change node, so a new node simply steals a few.</p>
               <p>Add and remove nodes and watch partitions migrate. Each one holds 10 GB.</p>`,
        note: ['Who does this', 'Elasticsearch shards, Kafka partitions, Couchbase\'s 1,024 vBuckets and Redis Cluster\'s <b>16,384 hash slots</b>. Systems like HBase and DynamoDB instead <b>split</b> a partition when it grows too big.'],
        scene(api) {
          const st = api.st, B = st.rb; const tm = timers(api);
          if (!B.asg) B.asg = Array.from({ length: 12 }, (_, p) => p % B.nodes);
          let flying = null;
          const draw = () => {
            let s = '';
            const nw = Math.min(150, 600 / B.nodes);
            for (let n = 0; n < B.nodes; n++) {
              const x = 40 + n * (600 / B.nodes) + (600 / B.nodes - nw) / 2, ps = B.asg.map((a, p) => [a, p]).filter(([a]) => a === n).map(([, p]) => p);
              s += R(x, 90, nw, 300, 'alt', 12) + T(x + nw / 2, 114, 'node ' + (n + 1), 'dsk-b', 'middle') + T(x + nw / 2, 132, ps.length * 10 + ' GB', 'dsk-s', 'middle');
              ps.forEach((p, j) => { if (flying && flying.p === p) return; s += R(x + 10, 144 + j * 34, nw - 20, 28, '', 6, `style="fill:${NC[p % 10]};stroke:none;opacity:.85"`) + T(x + nw / 2, 163 + j * 34, 'P' + p, 'dsk-w', 'middle'); });
            }
            if (flying) { const f = flying.f, x = flying.x0 + (flying.x1 - flying.x0) * f, y = flying.y0 + (flying.y1 - flying.y0) * f - Math.sin(f * Math.PI) * 60; s += R(x, y, 60, 28, '', 6, `style="fill:${NC[flying.p % 10]};stroke:var(--ink);stroke-width:2"`) + T(x + 30, y + 19, 'P' + flying.p, 'dsk-w', 'middle'); }
            s += T(340, 40, `${B.nodes} nodes · 12 partitions · moved so far: ${B.moved * 10} GB`, 'dsk-b', 'middle');
            s += T(340, 62, `hash % N would have moved about ${Math.round((1 - 1 / B.nodes) * 120)} GB for the last change`, 'dsk-s', 'middle');
            api.svg(SVG(W, 410, s));
          };
          const colX = (n, N) => 40 + n * (600 / N) + (600 / N - Math.min(150, 600 / N)) / 2 + 10;
          const migrate = (moves, N) => { tm.clear(); moves.forEach(([p, to], k) => tm.after(k * 700, () => { const from = B.asg[p]; const fi = B.asg.filter((a, q) => a === from && q < p).length, ti = B.asg.filter(a => a === to).length; flying = { p, f: 0, x0: colX(from, N), y0: 144 + fi * 34, x1: colX(to, N), y1: 144 + ti * 34 }; const t0 = performance.now(); const fr = () => { if (!flying || flying.p !== p) return; flying.f = Math.min(1, (performance.now() - t0) / 600); if (flying.f < 1) { draw(); requestAnimationFrame(fr); } else { B.asg[p] = to; B.moved++; flying = null; draw(); api.refresh(); } }; fr(); })); };
          const plan = N => { const tgt = Array.from({ length: N }, (_, n) => Math.floor(12 / N) + (n < 12 % N ? 1 : 0)); const cnt = new Array(N).fill(0); B.asg.forEach(a => { if (a < N) cnt[a]++; }); const moves = []; const sim = B.asg.slice(); sim.forEach((a, p) => { if (a >= N || cnt[a] > tgt[a]) { const to = cnt.findIndex((c, n) => c < tgt[n]); if (to >= 0) { if (a < N) cnt[a]--; cnt[to]++; moves.push([p, to]); sim[p] = to; } } }); return moves; };
          bar(api, btn('add', '+ Add node', true) + btn('rm', '− Remove node') + btn('reset', 'Reset'), b => {
            if (flying) return;
            if (b === 'add' && B.nodes < 6) { B.nodes++; B.moved = 0; draw(); migrate(plan(B.nodes), B.nodes); }
            if (b === 'rm' && B.nodes > 2) { const N = B.nodes - 1; B.moved = 0; const moves = plan(N); migrate(moves, B.nodes); tm.after(moves.length * 700 + 50, () => { B.nodes = N; draw(); api.refresh(); }); }
            if (b === 'reset') { tm.clear(); flying = null; B.nodes = 3; B.asg = Array.from({ length: 12 }, (_, p) => p % 3); B.moved = 0; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Fixed partitions', ['PARTITIONS = 12     # fixed forever', 'def partition(key):', '    return hash(key) % PARTITIONS', '', '# small map, kept in etcd/ZooKeeper:', 'assignment = {p: node}', '# add a node: reassign a few p\'s,', '# copy those partitions, flip the map'], 'py', [6, 7]),
        panel: st => { const B = st.rb; const cnt = Array.from({ length: B.nodes }, (_, n) => (B.asg || []).filter(a => a === n).length); return { title: 'Assignment', rows: cnt.map((c, n) => ({ k: 'Node ' + (n + 1), v: c + ' partitions' })).concat([{ k: 'Moved (last change)', v: B.moved * 10 + ' GB', hl: true }]), foot: 'Choose the partition count with headroom: you can\'t have more nodes than partitions.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Rendezvous hashing & real systems', tag: 'Deep dive',
        body: `<p><b>Rendezvous</b> (highest-random-weight) hashing, from Thaler &amp; Ravishankar (1996): for each key, every node computes <code>score = hash(key, node)</code>, and the <b>highest score wins</b>. No ring needed. Remove a node and only the keys it won move, each to its runner-up.</p>
               <p>Step through keys and watch the scores. Remove a node to count moved keys.</p>`,
        note: ['Inside real databases', '<b>Cassandra</b> hashes the partition key with Murmur3 onto a token ring from −2⁶³ to 2⁶³−1, with vnodes. <b>DynamoDB</b> hashes the partition key to pick an internal partition and splits partitions automatically (each partition serves up to 3,000 read units and 1,000 write units per second).'],
        scene(api) {
          const st = api.st, V = st.rv;
          const ownerRV = (k, nodes) => nodes.reduce((b, n) => hash32(k + '|' + n) > hash32(k + '|' + b) ? n : b, nodes[0]);
          const draw = () => {
            const k = KEYS[V.key]; let s = T(340, 34, `key "${k}"`, 'dsk-h', 'middle');
            const sc = [0, 1, 2, 3, 4].map(n => ({ n, v: hash32(k + '|' + n), on: V.nodes.includes(n) }));
            const win = ownerRV(k, V.nodes);
            sc.forEach((x, i) => { const y = 64 + i * 52, w = x.v / TWO32 * 380; s += `<g data-id="n${x.n}">${R(40, y, 70, 38, x.on ? 'ink' : 'ghost', 8)}${T(75, y + 24, 'N' + (x.n + 1), x.on ? 'dsk-wb' : 'dsk-b', 'middle')}</g>`; if (x.on) s += R(122, y + 6, w, 26, '', 6, `style="fill:${NC[x.n]};opacity:${x.n === win ? 1 : .45}"`) + T(130 + w, y + 24, (x.v >>> 20).toString(), 'dsk-m'); else s += T(130, y + 24, 'removed', 'dsk-s'); if (x.n === win) s += T(600, y + 24, '← winner', 'dsk-b dsk-acc'); });
            s += T(340, 340, 'score = hash(key + node) · click a node to remove / restore it', 'dsk-s', 'middle');
            const dist = V.nodes.map(n => KEYS.filter(kk => ownerRV(kk, V.nodes) === n).length);
            s += T(340, 366, 'keys owned: ' + V.nodes.map((n, i) => `N${n + 1}=${dist[i]}`).join('  '), 'dsk-m', 'middle');
            if (V.moved !== null) s += T(340, 392, `last change moved ${V.moved} of ${KEYS.length} keys (${Math.round(V.moved / KEYS.length * 100)}%), only those the node had won`, 'dsk-b', 'middle');
            api.svg(SVG(W, 410, s));
          };
          onClick(api, id => { const n = +id.slice(1); const before = KEYS.map(k => ownerRV(k, V.nodes)); if (V.nodes.includes(n)) { if (V.nodes.length > 1) V.nodes.splice(V.nodes.indexOf(n), 1); } else { V.nodes.push(n); V.nodes.sort(); } const after = KEYS.map(k => ownerRV(k, V.nodes)); V.moved = before.filter((o, i) => o !== after[i]).length; draw(); api.refresh(); });
          bar(api, btn('prev', '← Previous key') + btn('next', 'Next key →', true), b => { V.key = (V.key + (b === 'next' ? 1 : KEYS.length - 1)) % KEYS.length; draw(); api.refresh(); });
          draw();
        },
        code: st => code('Rendezvous (HRW) hashing', ['def node_for(key, nodes):', '    return max(nodes,', '        key=lambda n: hash(key, n))', '', '# replicas: take the top 3 scores', '# cost: O(N) per lookup (fine for', '# tens of nodes; use a ring for 1000s)'], 'py', [1, 2]),
        panel: st => ({ title: 'Placement schemes', rows: [{ k: 'hash % N', sub: 'add 1 node', v: '~all keys move' }, { k: 'Consistent hashing', sub: '+ vnodes', v: '~1/N move' }, { k: 'Rendezvous', v: '~1/N move' }, { k: 'Fixed partitions', v: 'whole partitions' }, { k: 'Moved last change', v: st.rv.moved !== null ? st.rv.moved + ' keys' : '–', hl: true }], foot: 'All of these place a key on <b>N</b> replicas too: walk the ring clockwise, or take the top-N scores.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Sharding splits data across nodes. <b>Range</b> keeps order, <b>hash</b> spreads load. Plain <b>hash % N</b> reshuffles everything on resize; <b>consistent hashing</b> with <b>vnodes</b>, <b>rendezvous hashing</b> or <b>fixed partitions</b> move only what's needed. No scheme splits a single <b>hot key</b>.</p>
               <p>Sandbox: a 5-node ring with 16 vnodes. Next: moving data between services with <b>logs and queues</b>.</p>`,
        scene(api) { ringScene(api, 'ch2', { vn: true, fresh: () => ({ nodes: [0, 1, 2, 3, 4], v: 16, moved: null }) }); },
        panel: ringPanel('ch2'),
        quiz: [
          { q: 'A cluster uses node = hash(key) % N and grows from 9 to 10 nodes. Roughly what fraction of keys move?', o: ['10%', '50%', '90%', 'none'], a: 2, why: 'A key stays only if hash % 9 = hash % 10, about 1 in 10. So ~90% move.' },
          { q: 'Why add virtual nodes to a consistent-hash ring?', o: ['To encrypt keys', 'To make each physical node own a fair ~1/N share and spread rebalancing', 'To allow range scans', 'To reduce the number of replicas'], a: 1, why: 'Many small random arcs average out; a new node takes small slices from everyone.' },
          { q: 'One key receives half of all traffic. What helps most?', o: ['Adding more nodes', 'More virtual nodes', 'Splitting the key into sub-keys or caching it', 'Switching to range partitioning'], a: 2, why: 'Placement can\'t divide a single key; you must split it or absorb reads in a cache.' },
        ],
      },
    ],
  });
})();
