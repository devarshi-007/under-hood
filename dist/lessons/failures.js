// Lesson · Failures & Partitions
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring, rng } = window.DSK;
  const W = 680;
  const node = (x, y, label, cls = '', id = '', r = 26, sub = '') => `<g ${id ? `data-id="${id}"` : ''}>${C(x, y, r, 'dsk-n ' + cls)}${T(x, y + 5, label, cls.includes('lead') || cls.includes('bad') ? 'dsk-wb' : 'dsk-b', 'middle')}${sub ? T(x, y + r + 16, sub, 'dsk-s', 'middle') : ''}</g>`;

  // ───────── step 1: why distribute ─────────
  const REG = { us: { name: 'us-east (Virginia)', y: 150 }, ap: { name: 'ap-southeast (Sydney)', y: 360 } };
  function whySim(st) {
    return { srv: [{ reg: 'us', up: true, q: [] }], reqs: [], served: [], failed: [], t: 0, acc: 0 };
  }

  // ───────── step 2: fallacies ─────────
  const FAL = [
    ['The network is reliable', 'Packets get lost: cables, switches and NICs fail. Every 3rd packet here vanishes.'],
    ['Latency is zero', 'Light in fibre needs ~70 ms one way London→San Francisco. Calls are slow.'],
    ['Bandwidth is infinite', 'A link carries only so much. Send faster than it drains and a queue builds.'],
    ['The network is secure', 'Anyone on the path can read or alter traffic unless you encrypt (TLS).'],
    ['Topology doesn\'t change', 'Links fail and routes change. Traffic detours on a longer path.'],
    ['There is one administrator', 'Some other team\'s firewall rule can silently block you.'],
    ['Transport cost is zero', 'Serialising costs CPU, and cloud egress costs money (about $0.09/GB on AWS).'],
    ['The network is homogeneous', 'Different OSes, versions and formats meet. A message B can\'t parse.'],
  ];

  // ───────── step 4: latency distribution (lognormal + rare GC pauses) ─────────
  const LAT = (() => { const r = rng(7), a = []; for (let i = 0; i < 4000; i++) { const u = r(), v = r(); const z = Math.sqrt(-2 * Math.log(u + 1e-9)) * Math.cos(2 * Math.PI * v); let x = 40 * Math.exp(0.6 * z); if (r() < 0.012) x += 300 + r() * 700; a.push(x); } return a.sort((p, q) => p - q); })();
  const fpRate = to => LAT.filter(x => x > to).length / LAT.length;
  const sampleLat = r => LAT[Math.floor(r * LAT.length)];

  // ───────── step 5 & recap: 5-node mesh ─────────
  const P5 = ring(5, 340, 230, 150);
  const comps = (n, okFn) => { const seen = new Array(n).fill(-1); let c = 0; for (let i = 0; i < n; i++) { if (seen[i] >= 0 || !okFn(i)) continue; const stk = [i]; seen[i] = c; while (stk.length) { const a = stk.pop(); for (let b = 0; b < n; b++) if (seen[b] < 0 && okFn(b) && okFn(a, b)) { seen[b] = c; stk.push(b); } } c++; } return seen; };
  function meshScene(api, opts = {}) {
    const st = api.st, net = st.mesh;
    const heard = st.heard;
    const ok = (a, b) => b === undefined ? !net.down.has(a) : net.ok(a, b);
    let acc = 0;
    const draw = () => {
      const cp = comps(5, ok);
      const big = {}; cp.forEach(c => { if (c >= 0) big[c] = (big[c] || 0) + 1; });
      let s = '';
      for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
        const [x1, y1] = P5[a], [x2, y2] = P5[b], cut = net.cut.has(lk(a, b)), slow = st.slow && st.slow.has(lk(a, b));
        s += `<g data-id="l${a}-${b}"><line class="dsk-hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${L(x1, y1, x2, y2, cut ? 'cut' : slow ? 'on dash' : '')}</g>`;
        if (cut) s += T((x1 + x2) / 2, (y1 + y2) / 2 + 4, '✂', 'dsk-b dsk-bad', 'middle');
      }
      s += net.draw(P5, m => 'soft', 3);
      const now = net.t;
      P5.forEach(([x, y], i) => {
        const dn = net.down.has(i), c = cp[i], maj = c >= 0 && big[c] >= 3;
        s += node(x, y, 'N' + (i + 1), dn ? 'down' : maj ? 'lead' : (Object.keys(big).length > 1 ? 'cand' : 'lead'), 'n' + i, 26);
        // who does node i think is alive?
        const yy = y + (y > 230 ? 44 : -44);
        if (!dn) for (let j = 0; j < 5; j++) { const alive = j === i || now - heard[i][j] < 2000; s += `<circle cx="${x - 28 + j * 14}" cy="${yy}" r="5" style="fill:${alive ? 'var(--accent)' : 'var(--bad)'};opacity:${j === i ? .45 : 1}"/>`; }
        else s += T(x, yy + 4, 'crashed', 'dsk-s', 'middle');
      });
      const nc = Object.keys(big).length;
      s += T(340, 448, nc > 1 ? `Partitioned into ${nc} groups: ` + Object.values(big).map(v => v + ' node' + (v > 1 ? 's' : '')).join(' | ') + (Object.values(big).some(v => v >= 3) ? ' · only one side has a majority (3 of 5)' : ' · no side has a majority!') : 'One connected cluster · every node hears every node', 'dsk-t', 'middle');
      s += T(340, 22, 'dots under each node = who it thinks is alive (green) or dead (red)', 'dsk-s', 'middle');
      api.svg(SVG(W, 470, s));
    };
    const lp = loop(api, dt => {
      acc += dt;
      if (acc > 600) { acc = 0; // heartbeats: everyone pings everyone
        for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b) net.send(a, b, 'hb', {}, (st.slow && st.slow.has(lk(a, b)) ? 2600 : 700) + Math.random() * 200);
      }
      net.step(dt, m => { heard[m.b][m.a] = net.t; });
      draw();
    });
    onClick(api, id => {
      if (id[0] === 'n') { const i = +id.slice(1); if (net.down.has(i)) { net.down.delete(i); heard[i] = heard[i].map(() => net.t); } else net.down.add(i); }
      else { const [a, b] = id.slice(1).split('-').map(Number), k = lk(a, b); if (opts.slowMode && opts.slowMode()) { st.slow.has(k) ? st.slow.delete(k) : st.slow.add(k); } else net.cut.has(k) ? net.cut.delete(k) : net.cut.add(k); }
      api.refresh();
    });
    lp.start();
    return { draw };
  }
  const newMesh = () => ({ mesh: Net(), heard: Array.from({ length: 5 }, () => new Array(5).fill(0)), slow: new Set() });
  const split = (net, A) => { net.cut.clear(); for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) if (A.includes(a) !== A.includes(b)) net.cut.add(lk(a, b)); };

  Course.register({
    id: 'failures',
    state: () => ({ why: null, wLoad: 12, fal: 0, sd: null, fog: true, to: 200, tc: null, ...newMesh(), pay: null, idem: false, loseNext: true, gen: null, cap: 0.3, chaos: '' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Why distribute?', tag: 'Concept',
        body: `<p>One computer is simple. So why spread a system across many? Three reasons: <b>scale</b> (one machine can only serve so many requests), <b>fault tolerance</b> (one machine will eventually die) and <b>latency</b> (users far away wait for light).</p>
               <p>Push the load, add servers, crash one, and open a region near Sydney.</p>`,
        note: ['Real numbers', 'Light in fibre covers about 200 km per millisecond. Virginia to Sydney is roughly <b>200 ms round trip</b>, no matter how fast your server is.'],
        scene(api) {
          const st = api.st; if (!st.why) st.why = whySim(st);
          const S = st.why, CAP = 8; // requests/s a server can handle
          const ux = 70, sx = 520;
          const srvPos = () => { const us = S.srv.filter(v => v.reg === 'us'), out = []; S.srv.forEach(v => { const k = (v.reg === 'us' ? us : S.srv.filter(w => w.reg === 'ap')).indexOf(v), n = v.reg === 'us' ? us.length : 1; out.push([sx + (n > 1 ? (k - (n - 1) / 2) * 70 : 0), REG[v.reg].y]); }); return out; };
          const pick = reg => { const up = S.srv.map((v, i) => [v, i]).filter(([v]) => v.up && v.q.length < 6); if (!up.length) return -1; up.sort((a, b) => (a[0].reg === reg ? 0 : 3) + a[0].q.length - ((b[0].reg === reg ? 0 : 3) + b[0].q.length)); return up[0][1]; };
          const draw = () => {
            const P = srvPos(); let s = '';
            Object.entries(REG).forEach(([k, r]) => { s += R(430, r.y - 64, 230, 128, 'alt', 14) + T(445, r.y - 46, r.name, 'dsk-s'); });
            s += `<g data-id="addap">${R(450, REG.ap.y - 26, 190, 52, 'ghost', 12)}${S.srv.some(v => v.reg === 'ap') ? '' : T(545, REG.ap.y + 5, '+ open a Sydney region', 'dsk-t', 'middle')}</g>`;
            [['us', 'Users in Virginia'], ['ap', 'Users in Sydney']].forEach(([k, n]) => { const y = REG[k].y; s += `<text x="${ux}" y="${y + 9}" text-anchor="middle" style="font-size:30px">👥</text>` + T(ux, y + 36, n, 'dsk-s', 'middle'); });
            S.reqs.forEach(q => { const [x2, y2] = P[q.to] || [sx, 200]; const f = Math.min(1, q.f), back = q.phase === 'back'; const x1 = ux + 20, y1 = REG[q.from].y; const x = back ? x2 + (x1 - x2) * f : x1 + (x2 - x1) * f, y = back ? y2 + (y1 - y2) * f : y1 + (y2 - y1) * f; s += C(x, y, 5, 'dsk-msg ' + (back ? 'acc' : '')); });
            S.failed.slice(-12).forEach(f => { if (S.t - f.t < 700) s += T(f.x, f.y - (S.t - f.t) / 25, '✕ 503', 'dsk-m dsk-bad', 'middle', `opacity="${1 - (S.t - f.t) / 700}"`); });
            S.srv.forEach((v, i) => {
              const [x, y] = P[i];
              s += `<g data-id="s${i}">${R(x - 26, y - 30, 52, 60, v.up ? 'ink' : 'ghost', 8)}${v.up ? T(x, y + 4, 'srv', 'dsk-w', 'middle') : T(x, y + 4, '💀', 'dsk-t', 'middle')}</g>`;
              for (let k = 0; k < 6; k++) s += R(x - 22 + k * 7.5, y + 36, 6, 8, k < v.q.length ? (v.q.length > 4 ? 'bad' : 'hot') : 'alt', 2);
            });
            s += T(sx, 40, 'click a server to crash / revive it', 'dsk-s', 'middle');
            api.svg(SVG(W, 450, s));
          };
          const lp = loop(api, dt => {
            S.t += dt; S.acc += dt * st.wLoad / 1000;
            while (S.acc >= 1) { S.acc -= 1; const from = Math.random() < 0.4 ? 'ap' : 'us', to = pick(from); if (to < 0) { const P = srvPos(); S.failed.push({ t: S.t, x: 260, y: REG[from].y - 10, from }); S.stat.push({ t: S.t, ok: false, from }); } else S.reqs.push({ from, to, f: 0, phase: 'go', t0: S.t, reg: S.srv[to].reg }); }
            S.reqs.forEach(q => {
              const far = q.from !== q.reg, sp = far ? 0.0009 : 0.0035;
              if (q.phase === 'go') { q.f += dt * sp; if (q.f >= 1) { const v = S.srv[q.to]; if (!v || !v.up) { q.phase = 'dead'; S.stat.push({ t: S.t, ok: false, from: q.from }); S.failed.push({ t: S.t, x: 400, y: REG[q.reg].y }); } else { q.phase = 'q'; v.q.push(q); } } }
              else if (q.phase === 'back') { q.f += dt * sp; if (q.f >= 1) { q.phase = 'done'; S.stat.push({ t: S.t, ok: true, from: q.from, lat: (far ? 200 : 8) + q.wait }); } }
            });
            S.srv.forEach(v => { if (!v.up) { v.q.forEach(q => { q.phase = 'dead'; S.stat.push({ t: S.t, ok: false, from: q.from }); }); v.q = []; return; } v.busy = (v.busy || 0) + dt; if (v.q.length && v.busy > 1000 / CAP) { v.busy = 0; const q = v.q.shift(); q.phase = 'back'; q.f = 0; q.wait = Math.round((S.t - q.t0) / 10); } if (!v.q.length) v.busy = Math.min(v.busy, 1000 / CAP); });
            S.reqs = S.reqs.filter(q => q.phase !== 'done' && q.phase !== 'dead');
            S.stat = S.stat.filter(x => S.t - x.t < 4000);
            draw(); if ((S.fr = (S.fr || 0) + 1) % 15 === 0) api.refresh();
          });
          S.stat = S.stat || [];
          onClick(api, id => {
            if (id === 'addap') { if (!S.srv.some(v => v.reg === 'ap')) { S.srv.push({ reg: 'ap', up: true, q: [] }); api.toast('Sydney users now get <b>~10 ms</b> answers instead of ~200 ms'); } }
            else { const v = S.srv[+id.slice(1)]; v.up = !v.up; if (!v.up && S.srv.some(w => w.up)) api.toast('A server died, and <b>the others keep serving</b>'); }
            api.refresh();
          });
          bar(api, btn('add', '+ server in Virginia') + btn('rm', '− server') + sld('load', 'load', 2, 40, st.wLoad, 1, v => v + '/s'), (b, el) => {
            if (b === 'add' && S.srv.filter(v => v.reg === 'us').length < 3) S.srv.splice(S.srv.filter(v => v.reg === 'us').length, 0, { reg: 'us', up: true, q: [] });
            if (b === 'rm' && S.srv.length > 1) S.srv.pop();
            if (b === 'load') st.wLoad = +el.value;
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Capacity math', ['servers  = ' + (st.why ? st.why.srv.filter(v => v.up).length : 1) + '        # alive', 'capacity = servers * 8   # req/s each', 'load     = ' + st.wLoad + '       # req/s offered', '', 'if load > capacity:', '    queue grows -> latency -> 503 errors', 'if a server dies:', '    load moves to the survivors'], 'py', st.why && st.wLoad > st.why.srv.filter(v => v.up).length * 8 ? [4, 5] : []),
        panel: st => {
          const S = st.why; if (!S || !S.stat) return { title: 'Last 4 seconds', rows: [] };
          const g = f => S.stat.filter(f), ok = g(x => x.ok), bad = g(x => !x.ok);
          const avg = reg => { const a = ok.filter(x => x.from === reg); return a.length ? Math.round(a.reduce((p, x) => p + x.lat, 0) / a.length) + ' ms' : '–'; };
          return { title: 'Last 4 seconds', rows: [{ k: 'Served', v: ok.length }, { k: 'Failed (503)', v: bad.length, hl: bad.length > 0 }, { k: 'Virginia users', sub: 'round trip', v: avg('us') }, { k: 'Sydney users', sub: 'round trip', v: avg('ap') }], foot: 'Each server handles 8 req/s here. Latency = network round trip + time in the queue (simulated).' };
        },
      },
      // 2 ─────────────────────────────
      {
        title: 'The eight fallacies', tag: 'Story',
        body: `<p>In the 1990s, engineers at <b>Sun Microsystems</b> (L Peter Deutsch, later James Gosling) listed the false assumptions everyone makes when they first write networked code: the <b>fallacies of distributed computing</b>.</p>
               <p>Click each card to watch reality break the assumption.</p>`,
        note: ['Why it matters', 'Every bug in this course comes from one of these. A function call never gets lost; a network call can.'],
        scene(api) {
          const st = api.st; let t = 0, sent = 0, cost = 0;
          const pk = [];
          const draw = () => {
            let s = '';
            FAL.forEach(([n], i) => { const x = 22 + (i % 4) * 162, y = 18 + Math.floor(i / 4) * 66; s += `<g data-id="f${i}">${R(x, y, 150, 56, i === st.fal ? 'on' : '', 10)}${T(x + 10, y + 18, (i + 1) + '.', 'dsk-s')}${n.split(' ').reduce((acc, w) => { const l = acc[acc.length - 1]; if ((l + ' ' + w).length > 19) acc.push(w); else acc[acc.length - 1] = (l ? l + ' ' : '') + w; return acc; }, ['']).map((ln, k) => T(x + 26, y + 18 + k * 16, ln, 'dsk-t')).join('')}</g>`; });
            const f = st.fal, ay = 330, ax = 90, bx = 590;
            s += R(20, 160, 640, 52, 'alt', 10) + T(340, 182, '"' + FAL[f][0] + '"  ✗', 'dsk-b', 'middle') + T(340, 201, FAL[f][1], 'dsk-s', 'middle');
            // pipe
            if (f === 4) { s += L(ax, ay, bx, ay, 'cut') + `<polyline class="dsk-l acc" points="${ax},${ay} 340,${ay + 90} ${bx},${ay}"/>` + node(340, ay + 90, 'C', '', '', 18); }
            else s += L(ax, ay, bx, ay, f === 2 ? 'thin' : '') + (f === 2 ? `<rect x="300" y="${ay - 3}" width="80" height="6" style="fill:var(--ink3)"/>` : '');
            if (f === 3) s += node(340, ay - 80, '👂', 'warm', '', 20) + T(340, ay - 108, 'eavesdropper', 'dsk-s', 'middle');
            if (f === 5) s += R(332, ay - 40, 16, 80, 'bad', 3) + T(340, ay + 58, 'firewall (not yours)', 'dsk-s', 'middle');
            pk.forEach(p => {
              let x, y, cls = 'dsk-msg';
              if (f === 4) { const u = p.f; x = u < .5 ? ax + (340 - ax) * u * 2 : 340 + (bx - 340) * (u - .5) * 2; y = u < .5 ? ay + 90 * u * 2 : ay + 90 * (1 - (u - .5) * 2); }
              else { x = ax + (bx - ax) * p.f; y = ay; }
              if (f === 5 && p.f > .44) { x = 330 - (p.f - .44) * 600; cls += ' bad'; }
              if (p.lost && p.f > .5) return;
              if (f === 2 && p.wait) { x = 300 - p.qi * 13; }
              if (f === 7 && p.f > .5) cls += ' blue';
              s += f === 7 && p.f > .5 ? `<rect class="dsk-msg blue" x="${x - 6}" y="${y - 6}" width="12" height="12"/>` : C(x, y, 6, cls);
              if (f === 3 && p.f > .5 && p.f < .75) s += C(340 + 0, ay - 80 + (1 - (p.f - .5) * 4) * 80, 4, 'dsk-msg bad');
            });
            pk.filter(p => p.lost && p.f > .5 && p.f < .75).forEach(() => s += T(340, ay - 16, '✕ lost', 'dsk-m dsk-bad', 'middle'));
            s += node(ax, ay, 'A', 'lead', '', 26) + node(bx, ay, 'B', 'lead', '', 26);
            if (f === 7 && pk.some(p => p.f > .9)) s += T(bx, ay - 40, '??? can\'t parse', 'dsk-m dsk-bad', 'middle');
            if (f === 1) s += T(340, ay + 50, 'round trip ≈ 140 ms London ↔ San Francisco (slowed down here)', 'dsk-s', 'middle');
            if (f === 2) s += T(340, ay + 50, `queue at the narrow link: ${pk.filter(p => p.wait).length} packets waiting`, 'dsk-s', 'middle');
            if (f === 6) s += T(340, ay + 50, `${sent} messages · CPU to serialise + egress ≈ $${cost.toFixed(2)} (per GB scale)`, 'dsk-s', 'middle');
            if (f === 0) s += T(340, ay + 50, `sent ${sent} · lost ${Math.floor(sent / 3)}`, 'dsk-s', 'middle');
            api.svg(SVG(W, 450, s));
          };
          const lp = loop(api, dt => {
            t += dt; const f = st.fal;
            const gap = f === 2 ? 220 : f === 1 ? 1600 : 700;
            if (t > gap) { t = 0; sent++; cost += 0.09; pk.push({ f: 0, lost: f === 0 && sent % 3 === 0 }); }
            const sp = f === 1 ? 0.00025 : f === 4 ? 0.0006 : 0.001;
            let qi = 0;
            pk.forEach(p => {
              if (f === 2 && p.f >= 0.44 && p.f < 0.45) { p.wait = true; }
              if (p.wait) { p.qi = qi++; return; }
              p.f += dt * sp;
            });
            if (f === 2) { const w = pk.filter(p => p.wait); if (w.length && (st._drain = (st._drain || 0) + dt) > 900) { st._drain = 0; w[0].wait = false; w[0].f = 0.46; } }
            for (let i = pk.length - 1; i >= 0; i--) if (pk[i].f > 1 || pk.length > 30) pk.splice(i, 1);
            draw();
          });
          onClick(api, id => { st.fal = +id.slice(1); pk.length = 0; sent = 0; cost = 0; t = 1e9; api.refresh(); });
          lp.start();
          bar(api, btn('prev', '← previous') + btn('next', 'next fallacy →', true), b => { st.fal = (st.fal + (b === 'next' ? 1 : 7)) % 8; pk.length = 0; sent = 0; cost = 0; api.refresh(); });
        },
        code: st => code('What your code assumes vs. reality', [
          '# local call: never lost, ~1 ns',
          'bal = account.get_balance()',
          '',
          'bal = rpc("bank", "get_balance")',
          '# can be lost, slow, duplicated,',
          '# snooped, rerouted, blocked,',
          '# billed, or misread:',
          '# ' + FAL[st.fal][0].toLowerCase() + '? No.',
        ], 'py', [3, 7]),
        panel: st => ({ title: 'Fallacy ' + (st.fal + 1) + ' of 8', rows: FAL.map(([n], i) => ({ k: (i + 1) + '. ' + n, v: i === st.fal ? 'watching' : '', hl: i === st.fal })).slice(0, 8), foot: 'Coined at Sun Microsystems: Deutsch listed seven in 1994; Gosling added "the network is homogeneous" in 1997.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Slow or dead?', tag: 'Play',
        body: `<p>Node A sends a request to B and waits. No answer yet. Did the request get lost? Did B crash? Is B just <b>frozen in a garbage-collection pause</b>? Was the <b>reply</b> lost?</p>
               <p>Send a request with a <b>mystery fault</b> and guess, then lift the fog. From A's side, all of them look exactly the same: silence.</p>`,
        note: ['The core problem', 'A node can only learn about another node <b>through messages</b>. Silence carries no information about <i>why</i>.'],
        scene(api) {
          const st = api.st;
          const FAULTS = [['none', 'no fault'], ['dropReq', 'request lost'], ['dropRep', 'reply lost'], ['gc', 'B frozen (GC pause, 6 s)'], ['crash', 'B crashed'], ['slow', 'network very slow']];
          if (!st.sd) st.sd = { t: 0, msgs: [], fault: 'none', sentAt: -1, gotAt: -1, bDown: false, bFrozenTill: 0, tries: 0 };
          const S = st.sd, ax = 120, bx = 560, y = 220;
          const draw = () => {
            let s = '';
            s += L(ax, y, bx, y, '');
            S.msgs.forEach(m => { if (m.dead && m.f > .5) return; const x = m.dir > 0 ? ax + (bx - ax) * m.f : bx + (ax - bx) * m.f; s += C(x, y, 7, 'dsk-msg ' + (m.dir > 0 ? '' : 'acc')); });
            S.msgs.filter(m => m.dead && !st.fog && m.f > .5 && m.f < .7).forEach(() => s += T(340, y - 20, '✕ lost', 'dsk-m dsk-bad', 'middle'));
            if (st.fog) s += `<rect x="190" y="${y - 120}" width="300" height="240" rx="30" style="fill:var(--panel2);stroke:var(--line);stroke-width:2"/><text x="340" y="${y - 6}" text-anchor="middle" style="font-size:40px">☁️</text>` + T(340, y + 30, 'the network: A can\'t see in here', 'dsk-s', 'middle');
            const wait = S.sentAt >= 0 && S.gotAt < 0 ? (S.t - S.sentAt) / 1000 : 0;
            s += node(ax, y, 'A', 'lead', '', 34);
            s += R(ax - 90, y + 56, 180, 70, wait > 0 ? 'on' : S.gotAt >= 0 ? 'acc' : '', 12);
            s += T(ax, y + 80, 'A\'s view', 'dsk-s', 'middle') + T(ax, y + 102, S.sentAt < 0 ? 'idle' : S.gotAt >= 0 ? `reply after ${((S.gotAt - S.sentAt) / 1000).toFixed(1)} s ✓` : `waiting… ${wait.toFixed(1)} s`, 'dsk-b', 'middle');
            const bState = st.fog ? '?' : S.bDown ? 'crashed' : S.t < S.bFrozenTill ? 'frozen' : 'ok';
            s += st.fog ? node(bx, y, 'B', 'down', '', 34) : node(bx, y, 'B', S.bDown ? 'bad' : S.t < S.bFrozenTill ? 'cand' : 'lead', '', 34);
            s += R(bx - 90, y + 56, 180, 70, st.fog ? 'ghost' : '', 12) + T(bx, y + 80, 'B, the truth', 'dsk-s', 'middle') + T(bx, y + 102, st.fog ? 'hidden in the fog' : bState === 'ok' ? 'running fine' : bState === 'frozen' ? '⏸ frozen in GC' : '💀 crashed', 'dsk-b', 'middle');
            if (!st.fog && S.sentAt >= 0) s += T(340, 70, 'fault this time: ' + FAULTS.find(f => f[0] === S.fault)[1], 'dsk-b dsk-onf', 'middle');
            api.svg(SVG(W, 400, s));
          };
          const send = fault => {
            S.fault = fault; S.sentAt = S.t; S.gotAt = -1; S.msgs = []; S.tries++;
            S.bDown = fault === 'crash'; S.bFrozenTill = fault === 'gc' ? S.t + 6000 : 0;
            S.msgs.push({ dir: 1, f: 0, dead: fault === 'dropReq', sp: fault === 'slow' ? 0.00012 : 0.0009 });
            api.refresh();
          };
          const lp = loop(api, dt => {
            S.t += dt;
            S.msgs.forEach(m => {
              if (m.hold) { if (S.t >= S.bFrozenTill) m.hold = false; else return; }
              m.f += dt * m.sp;
              if (m.f >= 1 && !m.done) { m.done = true; if (m.dead) return;
                if (m.dir > 0) { if (S.bDown) return; const r = { dir: -1, f: 0, dead: S.fault === 'dropRep', sp: m.sp }; if (S.t < S.bFrozenTill) r.hold = true; S.msgs.push(r); }
                else { S.gotAt = S.t; api.refresh(); }
              }
            });
            S.msgs = S.msgs.filter(m => !m.done || (m.dead && m.f < 1));
            draw();
          });
          bar(api, btn('ok', 'Send request') + btn('mys', '🎲 Send with a mystery fault', true) + btn('fog', st.fog ? '☁️ Lift the fog' : '☁️ Bring back the fog'), (b, el) => {
            if (b === 'ok') send('none');
            if (b === 'mys') send(FAULTS[1 + Math.floor(Math.random() * 5)][0]);
            if (b === 'fog') { st.fog = !st.fog; el.textContent = st.fog ? '☁️ Lift the fog' : '☁️ Bring back the fog'; api.refresh(); }
          });
          lp.start();
        },
        code: st => code('Python: the only tool A has', [
          'import requests',
          'try:',
          '    r = requests.get(URL, timeout=2.0)',
          '    print("B is alive", r.status_code)',
          'except requests.Timeout:',
          '    # crashed? frozen? request lost?',
          '    # reply lost? network slow?',
          '    # From here they all look the same.',
          '    suspect("b")',
        ], 'py', st.sd && st.sd.sentAt >= 0 ? (st.sd.gotAt >= 0 ? [3] : st.sd.t - st.sd.sentAt > 2000 ? [4, 5, 6, 7, 8] : [2]) : []),
        panel: st => { const S = st.sd || {}; const w = S.sentAt >= 0 ? (S.gotAt >= 0 ? S.gotAt - S.sentAt : S.t - S.sentAt) / 1000 : 0; return { title: 'What A knows', rows: [{ k: 'Request sent', v: S.sentAt >= 0 ? 'yes' : 'no' }, { k: 'Reply received', v: S.gotAt >= 0 ? 'yes' : 'no', hl: S.sentAt >= 0 && S.gotAt < 0 }, { k: 'Waited', v: w.toFixed(1) + ' s' }, { k: 'Why no reply?', v: S.gotAt >= 0 || S.sentAt < 0 ? '–' : 'unknowable' }], foot: st.fog ? 'Lift the fog to see what really happened.' : 'The fog is lifted: you can see the truth. A never can.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Timeouts: the trade-off', tag: 'Play',
        body: `<p>Since A can't know, it guesses with a <b>timeout</b>: no reply within T means "probably dead". The histogram shows real-looking response times: mostly fast, with a <b>long tail</b> of slow ones.</p>
               <p>Drag T. Too short: healthy nodes get declared dead (<b>false positives</b>). Too long: a real crash goes unnoticed for ages. Then crash the node.</p>`,
        note: ['In practice', 'Raft suggests election timeouts of <b>150–300 ms</b>. Cassandra uses a <b>phi accrual</b> failure detector that adapts to the measured latency distribution instead of one fixed T.'],
        scene(api) {
          const st = api.st; const tm = timers(api);
          if (!st.tc) st.tc = { pings: [], crashed: false, crashAt: 0, t: 0, fp: 0, detected: -1 };
          const H = ms => Math.max(2, Math.min(84, 84 * Math.log10(Math.max(5, ms) / 5) / Math.log10(300)));
          const S = st.tc, X = ms => 50 + Math.log10(ms / 5) / Math.log10(300) * 580; // 5 ms .. 1500 ms log axis
          const bins = new Array(48).fill(0); LAT.forEach(v => { const b = Math.floor((X(Math.min(1499, Math.max(5, v))) - 50) / 580 * 48); bins[Math.max(0, Math.min(47, b))]++; });
          const mx = Math.max(...bins);
          const draw = () => {
            let s = T(50, 30, 'response time of a healthy node (4,000 pings)', 'dsk-s');
            bins.forEach((c, i) => { const x = 50 + i * 580 / 48, ms = 5 * Math.pow(300, (i + .5) / 48), h = Math.max(c ? 2 : 0, c / mx * 150); s += `<rect x="${x + 1}" y="${190 - h}" width="${580 / 48 - 2}" height="${h}" rx="2" style="fill:${ms > st.to ? 'var(--bad)' : 'var(--accent)'}"/>`; });
            s += L(50, 190, 630, 190, 'ink');
            [10, 30, 100, 300, 1000].forEach(v => s += L(X(v), 190, X(v), 196, 'ink') + T(X(v), 210, v + ' ms', 'dsk-s', 'middle'));
            const tx = X(st.to);
            s += L(tx, 40, tx, 196, 'on') + R(tx - 46, 36, 92, 22, 'hot', 6) + T(tx, 51, 'T = ' + st.to + ' ms', 'dsk-dk', 'middle');
            s += T(Math.min(600, tx + 8), 80, fpRate(st.to) > 0 ? `${(fpRate(st.to) * 100).toFixed(1)}% false alarms →` : '', 'dsk-m dsk-bad', tx > 520 ? 'end' : 'start');
            // live strip
            const y0 = 290; s += T(50, y0 - 30, 'live: one ping every 300 ms (bar height = response time, log scale)', 'dsk-s');
            s += R(50, y0 - 18, 580, 110, 'alt', 8);
            const now = S.t;
            S.pings.forEach(p => {
              const x = 630 - (now - p.at) / 12; if (x < 54) return;
              if (p.lat === null) { const waited = Math.min(now - p.at, st.to); s += `<rect x="${x - 3}" y="${y0 + 80 - H(waited)}" width="6" height="${H(waited)}" rx="2" style="fill:var(--ink3)"/>`; if (now - p.at > st.to) s += T(x, y0 - 2, '✕', 'dsk-m dsk-bad', 'middle'); return; }
              const h = H(p.lat); const susp = p.lat > st.to;
              s += `<rect x="${x - 3}" y="${y0 + 80 - h}" width="6" height="${h}" rx="2" style="fill:${susp ? 'var(--bad)' : 'var(--accent)'}"/>`;
              if (susp) s += T(x, y0 - 2, '!', 'dsk-m dsk-bad', 'middle');
            });
            s += L(50, y0 + 80 - H(st.to), 630, y0 + 80 - H(st.to), 'on dash');
            if (S.crashed) s += T(340, y0 + 124, S.detected >= 0 ? `crash detected after ${(S.detected / 1000).toFixed(2)} s` : `node crashed ${((now - S.crashAt) / 1000).toFixed(1)} s ago… still waiting`, 'dsk-b dsk-bad', 'middle');
            else s += T(340, y0 + 124, `false alarms so far: ${S.fp} (a healthy node declared dead)`, 'dsk-t', 'middle');
            api.svg(SVG(W, 440, s));
          };
          const r = Math.random;
          tm.every(300, () => { S.pings.push({ at: S.t, lat: S.crashed ? null : sampleLat(r()) }); const p = S.pings[S.pings.length - 1]; if (p.lat > st.to) S.fp++; S.pings = S.pings.filter(p => S.t - p.at < 8000); api.refresh(); });
          const lp = loop(api, dt => { S.t += dt; if (S.crashed && S.detected < 0) { const firstLost = S.pings.find(p => p.lat === null); if (firstLost && S.t - firstLost.at > st.to) { S.detected = S.t - S.crashAt; api.toast(`Detected after <b>${(S.detected / 1000).toFixed(2)} s</b>`); api.refresh(); } } draw(); });
          bar(api, sld('to', 'timeout T', 20, 1200, st.to, 10, v => v + 'ms') + btn('crash', S.crashed ? 'Revive node' : '💀 Crash the node', true), (b, el) => {
            if (b === 'to') { st.to = +el.value; S.fp = 0; api.refresh(); }
            if (b === 'crash') { S.crashed = !S.crashed; S.crashAt = S.t; S.detected = -1; el.textContent = S.crashed ? 'Revive node' : '💀 Crash the node'; api.refresh(); }
          });
          lp.start();
        },
        code: st => code('A heartbeat failure detector', [
          'TIMEOUT = ' + (st.to / 1000).toFixed(2) + '   # seconds',
          'INTERVAL = 0.3',
          'while True:',
          '    send_ping(peer)',
          '    if not wait_for_pong(peer, TIMEOUT):',
          '        mark_dead(peer)     # maybe wrong!',
          '    sleep(INTERVAL)',
        ], 'py', [0, 5]),
        panel: st => ({ title: 'T = ' + st.to + ' ms', rows: [{ k: 'False alarm per ping', v: (fpRate(st.to) * 100).toFixed(2) + '%', hl: fpRate(st.to) > 0.02 }, { k: 'False alarms per hour', sub: 'at 1 ping / 300 ms', v: Math.round(fpRate(st.to) * 12000).toLocaleString() }, { k: 'Worst-case detection', sub: 'interval + T', v: ((300 + st.to) / 1000).toFixed(2) + ' s', hl: st.to > 800 }, { k: 'Median latency', v: Math.round(LAT[2000]) + ' ms' }, { k: '99th percentile', v: Math.round(LAT[3960]) + ' ms' }], foot: 'There is no perfect T. Every failure detector trades <b>accuracy</b> for <b>speed</b>.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Network partitions', tag: 'Play',
        body: `<p>Sometimes the network splits a cluster into groups that can't reach each other: a <b>network partition</b>. Every node is healthy, yet each side sees the other side as <b>dead</b>.</p>
               <p>Click links to cut them, or split the cluster 2 | 3. Watch each node's view of who is alive change. Only one side can hold a <b>majority</b>.</p>`,
        note: ['Real outage', 'In October 2018, a <b>43-second</b> network partition between two GitHub data centres led to about <b>24 hours</b> of degraded service while the databases were reconciled.'],
        scene(api) {
          const st = api.st; st.mesh.cut.clear(); st.mesh.down.clear();
          meshScene(api);
          bar(api, btn('split', 'Split 2 | 3', true) + btn('iso', 'Isolate N1') + btn('heal', 'Heal all'), b => {
            if (b === 'split') { split(st.mesh, [0, 1]); api.toast('Each side now thinks the other side is <b>dead</b>'); }
            if (b === 'iso') split(st.mesh, [0]);
            if (b === 'heal') { st.mesh.cut.clear(); st.mesh.down.clear(); }
            api.refresh();
          });
        },
        code: st => { const cp = comps(5, (a, b) => b === undefined ? !st.mesh.down.has(a) : st.mesh.ok(a, b)); const groups = {}; cp.forEach((c, i) => { if (c >= 0) (groups[c] = groups[c] || []).push('N' + (i + 1)); }); const g = Object.values(groups); return code('Each node\'s membership view', ['# who answered a heartbeat lately?', 'alive = {p for p in peers'
 , '         if now - last_heard[p] < 2}', '', ...g.map(x => `# sees {${x.join(',')}}` + (x.length >= 3 ? ' majority' : '')), '', 'quorum = len(alive) > len(cluster) // 2'], 'py', g.length > 1 ? [g.length + 4] : []); },
        panel: st => { const cp = comps(5, (a, b) => b === undefined ? !st.mesh.down.has(a) : st.mesh.ok(a, b)); const sz = {}; cp.forEach(c => { if (c >= 0) sz[c] = (sz[c] || 0) + 1; }); return { title: 'Cluster view', rows: [{ k: 'Links cut', v: st.mesh.cut.size }, { k: 'Nodes crashed', v: st.mesh.down.size }, { k: 'Groups', v: Object.keys(sz).length, hl: Object.keys(sz).length > 1 }, { k: 'Largest group', v: Math.max(0, ...Object.values(sz)) + ' / 5' }, { k: 'Majority exists?', v: Object.values(sz).some(v => v >= 3) ? 'yes' : 'no' }], foot: 'A partitioned node looks exactly like a crashed one. That is why later lessons insist on <b>majorities</b>.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Retries need idempotency', tag: 'Play',
        body: `<p>The fix for lost messages is to <b>retry</b>. But if the request arrived and only the <b>reply</b> was lost, a retry runs it twice. Charging a card twice is a real bug.</p>
               <p>Pay $10 with the reply lost. Then turn on an <b>idempotency key</b>: the server remembers keys it has seen and replays the old answer instead of charging again.</p>`,
        note: ['Idempotent', 'An operation is <b>idempotent</b> if doing it twice equals doing it once: <code>SET x = 5</code> is, <code>x = x + 5</code> isn\'t. Stripe\'s API takes an <code>Idempotency-Key</code> header for exactly this.'],
        scene(api) {
          const st = api.st;
          if (!st.pay) st.pay = { t: 0, msgs: [], ledger: [], seen: {}, n: 0, attempt: 0, waitTill: -1, log: [], busy: false };
          const S = st.pay, cx = 90, sx = 340, dx = 580, y = 160;
          const draw = () => {
            let s = L(cx, y, sx, y) + L(sx, y, dx, y);
            S.msgs.forEach(m => { const [x1, x2] = m.leg === 'cs' ? [cx, sx] : m.leg === 'sc' ? [sx, cx] : m.leg === 'sd' ? [sx, dx] : [dx, sx]; const x = x1 + (x2 - x1) * m.f; if (m.lost && m.f > .5) return; s += C(x, y, 7, 'dsk-msg ' + (m.leg === 'sc' || m.leg === 'ds' ? 'acc' : '')); });
            S.msgs.filter(m => m.lost && m.f > .5 && m.f < .8).forEach(() => s += T((cx + sx) / 2, y - 18, '✕ reply lost', 'dsk-m dsk-bad', 'middle'));
            s += node(cx, y, '📱', 'soft', '', 32, 'client') + node(sx, y, 'API', 'lead', '', 32, 'payments API') + `<g>${R(dx - 34, y - 34, 68, 68, 'ink', 10)}${T(dx, y + 5, 'DB', 'dsk-wb', 'middle')}${T(dx, y + 52, 'ledger', 'dsk-s', 'middle')}</g>`;
            if (S.waitTill > S.t) s += T(cx, y - 50, `retry in ${((S.waitTill - S.t) / 1000).toFixed(1)} s`, 'dsk-m dsk-onf', 'middle');
            if (st.idem) s += R(sx - 70, y + 70, 140, 26 + Object.keys(S.seen).length * 18, 'acc', 8) + T(sx, y + 88, 'keys seen', 'dsk-s', 'middle') + Object.keys(S.seen).map((k, i) => T(sx, y + 106 + i * 18, k, 'dsk-m', 'middle')).join('');
            // ledger table
            s += R(470, 240, 200, 40 + Math.max(1, S.ledger.length) * 22, '', 10) + T(485, 262, 'charges', 'dsk-s');
            S.ledger.forEach((l, i) => s += R(480, 272 + i * 22, 180, 18, l.dup ? 'badsoft' : 'acc', 4) + T(490, 285 + i * 22, `#${i + 1}  $10  ${l.key}`, 'dsk-m') + (l.dup ? T(650, 285 + i * 22, 'DUP!', 'dsk-m dsk-bad', 'end') : ''));
            const tot = S.ledger.length * 10, paid = new Set(S.ledger.map(l => l.key)).size * 10;
            s += T(30, 270, 'log', 'dsk-s');
            S.log.slice(-7).forEach((l, i) => s += T(30, 292 + i * 19, l, 'dsk-t'));
            s += T(340, 440, `card charged $${tot} for $${paid} of purchases`, tot > paid ? 'dsk-b dsk-bad' : 'dsk-b', 'middle');
            api.svg(SVG(W, 460, s));
          };
          const lg = x => { S.log.push(x); if (S.log.length > 40) S.log.shift(); };
          const attempt = () => { S.attempt++; S.busy = true; const lost = S.attempt === 1 && st.loseNext; lg(`attempt ${S.attempt}: POST /pay ${st.idem ? S.key : '(no key)'}`); S.msgs.push({ leg: 'cs', f: 0, lost: false, rep: lost }); S.timeoutAt = S.t + 2600; };
          const lp = loop(api, dt => {
            S.t += dt;
            S.msgs.forEach(m => {
              m.f += dt * 0.0016; if (m.f < 1 || m.done) return; m.done = true;
              if (m.lost) return;
              if (m.leg === 'cs') { if (st.idem && S.seen[S.key]) { lg('API: key seen before, replay saved answer'); S.msgs.push({ leg: 'sc', f: 0, lost: m.rep }); } else S.msgs.push({ leg: 'sd', f: 0, rep: m.rep }); }
              else if (m.leg === 'sd') { const dup = S.ledger.some(l => l.key === S.key); S.ledger.push({ key: S.key, dup }); if (st.idem) S.seen[S.key] = 'ok'; lg(dup ? 'DB: charge $10 (again!)' : 'DB: charge $10'); if (dup) api.toast('Charged <b>twice</b>: the retry was not idempotent'); S.msgs.push({ leg: 'ds', f: 0, rep: m.rep }); }
              else if (m.leg === 'ds') S.msgs.push({ leg: 'sc', f: 0, lost: m.rep });
              else if (m.leg === 'sc') { lg('client: 200 OK, done ✓'); S.busy = false; S.timeoutAt = -1; api.refresh(); }
            });
            S.msgs = S.msgs.filter(m => !m.done);
            if (S.busy && S.timeoutAt > 0 && S.t > S.timeoutAt) { S.timeoutAt = -1; const back = 1000 * Math.pow(2, S.attempt - 1); S.waitTill = S.t + back; lg(`client: timeout, back off ${back / 1000} s`); }
            if (S.waitTill > 0 && S.t > S.waitTill) { S.waitTill = -1; attempt(); }
            draw();
          });
          bar(api, btn('pay', '💳 Pay $10', true) + btn('lose', st.loseNext ? 'Lose first reply: ON' : 'Lose first reply: OFF', st.loseNext) + btn('idem', st.idem ? 'Idempotency key: ON' : 'Idempotency key: OFF', st.idem) + btn('reset', 'Reset'), (b, el) => {
            if (b === 'pay' && !S.busy) { S.n++; S.key = st.idem ? 'key=k' + (1000 + S.n) : 'req ' + S.n; S.attempt = 0; attempt(); }
            if (b === 'lose') { st.loseNext = !st.loseNext; el.textContent = st.loseNext ? 'Lose first reply: ON' : 'Lose first reply: OFF'; el.classList.toggle('pri', st.loseNext); }
            if (b === 'idem') { st.idem = !st.idem; el.textContent = st.idem ? 'Idempotency key: ON' : 'Idempotency key: OFF'; el.classList.toggle('pri', st.idem); }
            if (b === 'reset') { st.pay = null; api.refresh(); return api.stage.dispatchEvent(new Event('dsk-reset')); }
            api.refresh();
          });
          api.stage.addEventListener('dsk-reset', () => { Object.assign(S, { t: 0, msgs: [], ledger: [], seen: {}, n: 0, attempt: 0, waitTill: -1, log: [], busy: false }); st.pay = S; api.refresh(); });
          lp.start();
        },
        code: st => code(st.idem ? 'Server: dedupe by idempotency key' : 'Server: naive', st.idem ? [
          'def pay(req):',
          '    key = req.headers["Idempotency-Key"]',
          '    if key in seen:       # a retry?',
          '        return seen[key]  # replay it',
          '    resp = charge(req.card, 10)',
          '    seen[key] = resp      # same DB txn',
          '    return resp',
          '',
          '# client: same key on every retry',
          'sleep(base * 2**attempt + jitter())',
        ] : [
          'def pay(req):',
          '    resp = charge(req.card, 10)',
          '    # ^ runs again on every retry!',
          '    return resp',
          '',
          '# client',
          'for attempt in range(5):',
          '    try: return post("/pay", timeout=2)',
          '    except Timeout:',
          '        sleep(base * 2**attempt)  # backoff',
        ], 'py', st.idem ? [2, 3] : [1, 2]),
        panel: st => { const S = st.pay || { ledger: [] }; const u = new Set(S.ledger.map(l => l.key)).size; return { title: 'Ledger', rows: [{ k: 'Purchases', v: u }, { k: 'Charges in DB', v: S.ledger.length, hl: S.ledger.length > u }, { k: 'Duplicates', v: S.ledger.length - u }, { k: 'Idempotency key', v: st.idem ? 'on' : 'off' }], foot: 'Backoff doubles the wait each retry (1 s, 2 s, 4 s…). Add random <b>jitter</b> so thousands of clients don\'t retry in lock-step.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Two Generals & FLP', tag: 'Deep dive',
        body: `<p><b>Two Generals</b>: armies on two hills must attack together, but messengers crossing the valley can be captured. "Attack at dawn" needs an ack, the ack needs an ack… The last messenger's sender is <b>never sure</b>. No finite protocol over a lossy link achieves certainty.</p>
               <p><b>FLP</b> (Fischer, Lynch &amp; Paterson, <b>1985</b>): in a fully asynchronous network, no deterministic consensus algorithm can guarantee it finishes if even <b>one</b> node may crash.</p>`,
        note: ['How real systems cope', 'They don\'t beat FLP; they sidestep it. Raft and Paxos are always <b>safe</b>, and use <b>timeouts</b> (assuming the network is eventually well-behaved) or randomness to make progress.'],
        scene(api) {
          const st = api.st;
          if (!st.gen) st.gen = { msgs: [], delivered: 0, k: 0, t: 0, ended: false };
          const S = st.gen, ax = 90, bx = 590, y = 170;
          const draw = () => {
            let s = `<path d="M0,${y + 40} Q${ax},${y - 60} 200,${y + 40} Q340,${y + 140} 480,${y + 40} Q${bx},${y - 60} 680,${y + 40} L680,300 L0,300z" style="fill:var(--accent-soft);stroke:var(--accent);stroke-width:2"/>`;
            s += `<text x="340" y="${y + 92}" text-anchor="middle" style="font-size:30px">🏰</text>` + T(340, y + 120, `enemy in the valley · captures ${Math.round(st.cap * 100)}%`, 'dsk-s', 'middle');
            s += `<text x="${ax}" y="${y - 20}" text-anchor="middle" style="font-size:34px">⛺</text>` + T(ax, y + 14, 'General A', 'dsk-b', 'middle');
            s += `<text x="${bx}" y="${y - 20}" text-anchor="middle" style="font-size:34px">⛺</text>` + T(bx, y + 14, 'General B', 'dsk-b', 'middle');
            S.msgs.forEach(m => { const x = m.dir > 0 ? ax + (bx - ax) * m.f : bx + (ax - bx) * m.f, yy = y + 40 + Math.sin(m.f * Math.PI) * 60; if (m.cap && m.f > .5) { if (m.f < .7) s += T(x, yy - 14, 'captured!', 'dsk-m dsk-bad', 'middle'); return; } s += `<g data-id="m${m.id}"><circle class="dsk-msg ${m.dir > 0 ? '' : 'acc'}" cx="${x}" cy="${yy}" r="11"/>${T(x, yy + 4, m.k, 'dsk-m', 'middle', 'style="font-size:10px"')}</g>`; });
            // knowledge ladder
            const K = S.delivered;
            const know = ['nobody knows the plan', 'B knows the plan', 'A knows B knows', 'B knows A knows B knows', 'A knows B knows A knows B knows'];
            s += R(30, 300, 620, 116, '', 12);
            s += T(50, 324, `messages delivered: ${K}`, 'dsk-b') + T(50, 346, K < know.length ? know[K] : `${K} levels of "knows that…"`, 'dsk-t');
            const lastBy = K === 0 ? 'A' : K % 2 ? 'A' : 'B';
            s += T(50, 370, S.k === 0 ? 'press "Send" to dispatch a messenger' : `${lastBy} sent the last delivered messenger, and has no idea whether it arrived.`, 'dsk-t dsk-onf');
            s += T(50, 396, `Is either general certain the other will attack? No,`, 'dsk-b dsk-bad') + T(50, 412, `not after ${K} messages, not after any number.`, 'dsk-t dsk-bad');
            s += T(340, 26, 'click a messenger to capture it yourself', 'dsk-s', 'middle');
            api.svg(SVG(W, 480, s));
          };
          const go = (dir) => { S.k++; S.msgs.push({ id: S.k, k: S.k, dir, f: 0, cap: Math.random() < st.cap }); };
          const lp = loop(api, dt => {
            S.msgs.forEach(m => { m.f += dt * 0.0006; if (m.f >= 1 && !m.done) { m.done = true; if (!m.cap) { S.delivered++; api.refresh(); if (S.auto) setTimeout(() => go(-m.dir), 250); } else { S.auto = false; api.refresh(); } } });
            S.msgs = S.msgs.filter(m => !m.done);
            draw();
          });
          onClick(api, id => { const m = S.msgs.find(x => 'm' + x.id === id); if (m) { m.cap = true; m.f = Math.max(m.f, .5); } });
          bar(api, btn('send', '🏇 Send', true) + btn('chain', 'Auto-ack') + sld('cap', 'capture', 0, 80, Math.round(st.cap * 100), 5, v => v + '%') + btn('reset', 'Reset'), (b, el) => {
            if (b === 'send' && !S.msgs.length) go(S.delivered % 2 === 0 ? 1 : -1);
            if (b === 'chain') { S.auto = true; if (!S.msgs.length) go(S.delivered % 2 === 0 ? 1 : -1); }
            if (b === 'cap') st.cap = +el.value / 100;
            if (b === 'reset') { Object.assign(S, { msgs: [], delivered: 0, k: 0, auto: false }); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code('Why every protocol fails (proof sketch)', [
          '# Say protocol P is certain after n msgs.',
          '# Msg n may be captured, so its sender',
          '# must act without knowing it arrived:',
          '# msg n was not needed. Drop it.',
          '# Repeat down to 0 messages. Absurd,',
          '# so no such P exists.',
          '',
          '# FLP 1985: asynchronous + 1 crash =>',
          '# no deterministic consensus algorithm',
          '# is guaranteed to terminate.',
        ], 'py', st.gen && st.gen.delivered > 0 ? [1, 2, 3] : [7, 8, 9]),
        panel: st => ({ title: 'Two Generals', rows: [{ k: 'Messengers sent', v: st.gen ? st.gen.k : 0 }, { k: 'Delivered', v: st.gen ? st.gen.delivered : 0 }, { k: 'Certainty reached?', v: 'never', hl: true }, { k: 'Capture rate', v: Math.round(st.cap * 100) + '%' }], foot: 'Real systems accept this: TCP, payments and databases settle for "very likely" plus a way to <b>check or retry later</b>.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A distributed system is <b>several computers that only talk through messages</b>. Messages get lost and delayed, nodes crash, and partitions split the cluster, and nobody can tell which happened.</p>
               <p>Play chaos monkey: unleash random faults, crash nodes, cut links. Toggle <b>slow-link mode</b> and click a link to make it laggy. Next: if you can't trust messages, can you trust <b>clocks</b>?</p>`,
        note: ['Chaos engineering', 'Netflix built <b>Chaos Monkey</b> (around 2010) to kill production servers at random on purpose, so engineers had to design for failure every day.'],
        scene(api) {
          const st = api.st; let slowMode = false;
          meshScene(api, { slowMode: () => slowMode });
          bar(api, btn('chaos', '🐒 Random fault', true) + btn('slow', 'Slow-link mode: OFF') + btn('heal', 'Heal all'), (b, el) => {
            const net = st.mesh;
            if (b === 'chaos') { const r = Math.random(); if (r < .35) { const i = Math.floor(Math.random() * 5); net.down.add(i); st.chaos = 'crashed N' + (i + 1); } else if (r < .7) { const g = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 2); split(net, g); st.chaos = 'partition ' + g.map(x => 'N' + (x + 1)).join('+') + ' | rest'; } else { const a = Math.floor(Math.random() * 5), b2 = (a + 1 + Math.floor(Math.random() * 4)) % 5; st.slow.add(lk(a, b2)); st.chaos = 'slow link N' + (a + 1) + '–N' + (b2 + 1); } api.toast('Chaos: <b>' + st.chaos + '</b>'); }
            if (b === 'slow') { slowMode = !slowMode; el.textContent = 'Slow-link mode: ' + (slowMode ? 'ON' : 'OFF'); el.classList.toggle('pri', slowMode); }
            if (b === 'heal') { net.cut.clear(); net.down.clear(); st.slow.clear(); st.chaos = ''; }
            api.refresh();
          });
        },
        panel: st => ({ title: 'Chaos log', rows: [{ k: 'Last fault', v: st.chaos || '–', hl: !!st.chaos }, { k: 'Crashed', v: [...st.mesh.down].map(i => 'N' + (i + 1)).join(' ') || '–' }, { k: 'Cut links', v: st.mesh.cut.size }, { k: 'Slow links', v: st.slow.size }], foot: 'Notice: a slow link makes nodes falsely suspect each other, just like the timeout step.' }),
        quiz: [
          { q: 'Node A gets no reply from B within its timeout. What can A conclude?', o: ['B has crashed', 'Nothing certain: B may be dead, slow, or a message was lost', 'The network is partitioned', 'B rejected the request'], a: 1, why: 'Silence carries no reason. Crash, pause, lost request, lost reply and a slow network all look identical.' },
          { q: 'Why should a payment API accept an idempotency key?', o: ['To encrypt the request', 'So a retried request is executed at most once', 'To make requests faster', 'To route requests to the nearest region'], a: 1, why: 'If only the reply was lost, the client retries; the key lets the server replay the old answer instead of charging again.' },
          { q: 'What does the FLP result (1985) say?', o: ['Consensus is impossible in any network', 'In a fully asynchronous system with even one crash, no deterministic algorithm can guarantee consensus terminates', 'Clocks can never be synchronised', 'Partitions can be detected instantly'], a: 1, why: 'Practical algorithms stay safe always and rely on timeouts or randomness to make progress.' },
        ],
      },
    ],
  });
})();
