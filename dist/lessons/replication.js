// Lesson · Replication & Consistency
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, row, setPri, loop, Net, lk, ring, rng, hash32 } = window.DSK;
  const W = 680;
  const node = (x, y, label, cls = '', id = '', r = 26) => `<g ${id ? `data-id="${id}"` : ''}>${C(x, y, r, 'dsk-n ' + cls)}${T(x, y + 5, label, /lead|bad/.test(cls) ? 'dsk-wb' : 'dsk-b', 'middle')}</g>`;
  const COL = ['#4f6fd8', '#d9534f', '#3a8f47', '#c97d06', '#7a5af5', '#c43d70', '#2492b0', '#16867d'];

  // ───────── step 1: three replication styles ─────────
  const P3 = [[160, 250], [340, 250], [520, 250]], CL = [[160, 70], [520, 70]];
  function styles(api) {
    const st = api.st; const net = Net(); const S = st.sty = st.sty || { mode: 'single', n: 0 };
    const rep = [0, 1, 2].map(() => ({ val: null, id: 0, sib: null }));
    let leader = 0, acks = null, lastMsg = '';
    const POS = [...P3, ...CL]; // 3,4 = clients
    const apply = (i, w) => { const r = rep[i]; if (S.mode === 'multi' && r.id !== w.base && r.id !== w.id && r.id !== 0) { r.sib = { a: r.val, b: w.val }; r.id = w.id; lastMsg = `conflict at N${i + 1}: concurrent writes ${r.sib.a} and ${r.sib.b}`; api.toast('⚡ <b>Write conflict</b>: two leaders accepted different values'); } else if (!r.sib) { r.val = w.val; r.id = w.id; } };
    const draw = () => {
      let s = '';
      const links = S.mode === 'single' ? [[0, 1], [0, 2]] : [[0, 1], [1, 2], [0, 2]];
      links.forEach(([a, b]) => s += L(...P3[a], ...P3[b], 'dash'));
      CL.forEach(([x, y], c) => { s += `<text x="${x}" y="${y + 10}" text-anchor="middle" style="font-size:28px">${c ? '👩' : '🧑'}</text>` + T(x, y + 32, 'client ' + (c + 1), 'dsk-s', 'middle'); });
      s += net.draw(POS, m => m.kind === 'ack' ? 'acc' : m.kind === 'rep' ? 'soft' : '', 6);
      rep.forEach((r, i) => {
        const [x, y] = P3[i], dn = net.down.has(i), isL = S.mode === 'single' ? i === leader : S.mode === 'multi' ? i !== 1 : false;
        s += node(x, y, 'N' + (i + 1), dn ? 'down' : isL ? 'lead' : '', 'n' + i, 30);
        s += T(x, y + 50, dn ? 'crashed' : isL ? 'leader' : S.mode === 'leaderless' ? 'replica' : 'follower', 'dsk-s', 'middle');
        s += R(x - 52, y + 60, 104, 30, r.sib ? 'badsoft' : 'alt', 8) + T(x, y + 80, r.sib ? `${r.sib.a} ⚡ ${r.sib.b}` : r.val === null ? 'x = (empty)' : 'x = ' + r.val, 'dsk-m', 'middle');
      });
      const tl = { single: 'every write goes to the ONE leader, which streams it to followers', multi: 'N1 and N3 both accept writes and replicate to each other', leaderless: 'the client writes to ALL replicas itself; done after W = 2 acks' }[S.mode];
      s += T(340, 160, tl, 'dsk-t', 'middle');
      if (acks) s += T(CL[acks.c][0], 130, `acks ${acks.n}/2${acks.n >= 2 ? ' ✓ done' : ''}`, 'dsk-m dsk-onf', 'middle');
      if (lastMsg) s += T(340, 400, lastMsg, 'dsk-b dsk-onf', 'middle');
      api.svg(SVG(W, 420, s));
    };
    const write = c => {
      S.n++; const val = S.n, from = 3 + c; lastMsg = '';
      if (S.mode === 'single') { if (net.down.has(leader)) { lastMsg = 'leader is down: writes fail until a follower is promoted'; api.toast('No leader: promote a follower (<b>failover</b>)'); return; } net.send(from, leader, 'w', { val, id: val, base: 0 }, 700); }
      else if (S.mode === 'multi') { const ld = c === 0 ? 0 : 2; if (net.down.has(ld)) { lastMsg = `N${ld + 1} is down`; return; } net.send(from, ld, 'w', { val, id: val, base: rep[ld].id }, 600); }
      else { acks = { c, n: 0 }; [0, 1, 2].forEach(i => net.send(from, i, 'w', { val, id: val, base: 0 }, 600 + Math.random() * 500)); }
    };
    const lp = loop(api, dt => {
      net.step(dt, m => {
        const i = m.b;
        if (m.kind === 'w') {
          apply(i, m.data);
          if (S.mode === 'single') [0, 1, 2].filter(j => j !== i).forEach(j => net.send(i, j, 'rep', m.data, 900 + Math.random() * 600));
          if (S.mode === 'multi') [0, 1, 2].filter(j => j !== i).forEach(j => net.send(i, j, 'rep', m.data, 1300 + Math.random() * 400));
          if (S.mode === 'leaderless') net.send(i, m.a, 'ack', {}, 500);
        } else if (m.kind === 'rep') apply(i, m.data);
        else if (m.kind === 'ack' && acks) acks.n++;
        api.refresh();
      });
      draw();
    });
    onClick(api, id => { const i = +id.slice(1); net.down.has(i) ? net.down.delete(i) : net.down.add(i); api.refresh(); });
    const reset = () => { rep.forEach(r => { r.val = null; r.id = 0; r.sib = null; }); net.clear(); acks = null; lastMsg = ''; leader = 0; };
    bar(api, btn('single', 'Leader–follower', S.mode === 'single') + btn('multi', 'Multi-leader', S.mode === 'multi') + btn('leaderless', 'Leaderless', S.mode === 'leaderless') + btn('w1', '🧑 write') + btn('w2', '👩 write') + btn('promo', 'Promote follower'), (b, el, o) => {
      if (['single', 'multi', 'leaderless'].includes(b)) { S.mode = b; reset(); setPri(o, '[data-b=single],[data-b=multi],[data-b=leaderless]', x => x.dataset.b === b); }
      if (b === 'w1') write(0); if (b === 'w2') write(1);
      if (b === 'promo' && S.mode === 'single') { const c = [0, 1, 2].find(i => i !== leader && !net.down.has(i)); if (c !== undefined) { leader = c; lastMsg = `N${c + 1} promoted to leader (failover)`; } }
      api.refresh();
    });
    lp.start();
    return () => ({ rep, leader });
  }

  // ───────── step 3 + recap: quorum simulator ─────────
  function quorum(api) {
    const st = api.st; const Q = st.q;
    const pos = () => ring(Q.N, 340, 200, 125);
    const CLI = [340, 200];
    let anim = [];
    const draw = () => {
      const P = pos(); let s = '';
      s += `<text x="340" y="211" text-anchor="middle" style="font-size:30px">🧑‍💻</text>`;
      anim.forEach(a => { const [x, y] = P[a.i], f = Math.min(1, a.f), g = f < .5 ? f * 2 : 2 - f * 2; s += C(CLI[0] + (x - CLI[0]) * g, CLI[1] + (y - CLI[1]) * g, 6, 'dsk-msg ' + (a.kind === 'r' ? 'acc' : '')); });
      P.forEach(([x, y], i) => {
        const dn = Q.down.includes(i), v = Q.v[i], hit = Q.last && Q.last.set.includes(i), stale = v < Q.latest;
        s += L(CLI[0], CLI[1], x, y, hit ? (Q.last.kind === 'w' ? 'on' : 'acc') : 'thin');
        s += node(x, y, 'v' + v, dn ? 'down' : hit ? (Q.last.kind === 'w' ? 'cand' : 'lead') : stale ? 'warm' : '', 'q' + i, 28);
        s += T(x, y + (y > 200 ? 46 : -38), dn ? 'crashed' : stale ? 'stale' : 'up to date', 'dsk-s', 'middle');
      });
      const ok = Q.W + Q.R > Q.N;
      s += R(20, 372, 640, 50, ok ? 'acc' : 'badsoft', 12);
      s += T(340, 393, `W + R = ${Q.W} + ${Q.R} = ${Q.W + Q.R} ${ok ? '>' : '≤'} N = ${Q.N}`, 'dsk-b', 'middle');
      s += T(340, 412, ok ? `every read set overlaps every write set in ≥ ${Q.W + Q.R - Q.N} node: reads see the latest write` : 'a read can miss every node the last write reached: stale reads possible', 'dsk-t', 'middle');
      if (Q.msg) s += T(340, 22, Q.msg, 'dsk-b ' + (Q.bad ? 'dsk-bad' : 'dsk-acc'), 'middle');
      api.svg(SVG(W, 440, s));
    };
    const up = () => [...Array(Q.N).keys()].filter(i => !Q.down.includes(i));
    const pickN = (arr, k) => arr.slice().sort(() => Math.random() - .5).slice(0, k);
    const lp = loop(api, dt => { anim.forEach(a => a.f += dt / 900); anim = anim.filter(a => a.f < 1); draw(); });
    const doWrite = () => {
      const u = up(); if (u.length < Q.W) { Q.msg = `write FAILED: only ${u.length} replicas up, need W = ${Q.W}`; Q.bad = true; Q.last = null; return; }
      const set = pickN(u, Q.W); Q.latest++; set.forEach(i => Q.v[i] = Q.latest);
      Q.last = { kind: 'w', set }; Q.msg = `write v${Q.latest} acknowledged by ${set.map(i => 'N' + (i + 1)).join(', ')} (the rest missed it)`; Q.bad = false;
      set.forEach(i => anim.push({ i, f: 0, kind: 'w' }));
    };
    const doRead = () => {
      const u = up(); if (u.length < Q.R) { Q.msg = `read FAILED: only ${u.length} up, need R = ${Q.R}`; Q.bad = true; Q.last = null; return; }
      const set = pickN(u, Q.R), got = Math.max(...set.map(i => Q.v[i]));
      Q.last = { kind: 'r', set }; Q.reads++; if (got < Q.latest) { Q.stale++; Q.msg = `read returned v${got}: STALE (latest is v${Q.latest})`; Q.bad = true; api.toast('Stale read! The read set missed the write set'); } else { Q.msg = `read asked ${set.map(i => 'N' + (i + 1)).join(', ')} → newest is v${got} ✓`; Q.bad = false; }
      set.forEach(i => anim.push({ i, f: 0, kind: 'r' }));
    };
    onClick(api, id => { const i = +id.slice(1); Q.down.includes(i) ? Q.down.splice(Q.down.indexOf(i), 1) : Q.down.push(i); Q.last = null; api.refresh(); });
    const ov = bar(api, btn('w', '✍ Write', true) + btn('r', '👁 Read', true) + sld('N', 'N', 3, 5, Q.N, 1, v => v, 'sm') + sld('W', 'W', 1, Q.N, Q.W, 1, v => v, 'sm') + sld('R', 'R', 1, Q.N, Q.R, 1, v => v, 'sm'), (b, el, o) => {
      if (b === 'w') doWrite(); if (b === 'r') doRead();
      if (b === 'N' || b === 'W' || b === 'R') {
        Q[b] = +el.value; if (b === 'N') { Q.v = Array.from({ length: Q.N }, () => Q.latest); Q.down = Q.down.filter(i => i < Q.N); }
        Q.W = Math.min(Q.W, Q.N); Q.R = Math.min(Q.R, Q.N);
        o.querySelectorAll('[data-s=W],[data-s=R]').forEach(x => { x.max = Q.N; x.value = Q[x.dataset.s]; x.parentElement.querySelector('b').textContent = Q[x.dataset.s]; });
        Q.last = null; Q.msg = '';
      }
      api.refresh();
    });
    lp.start();
  }
  const newQ = () => ({ N: 3, W: 1, R: 1, v: [0, 0, 0], latest: 0, down: [], last: null, msg: '', reads: 0, stale: 0 });
  const qPanel = st => { const Q = st.q; return { title: `N=${Q.N}  W=${Q.W}  R=${Q.R}`, rows: [{ k: 'W + R > N ?', v: Q.W + Q.R > Q.N ? 'yes' : 'no', hl: true }, { k: 'Write survives', sub: 'crashes tolerated', v: Math.max(0, Q.N - Q.W) }, { k: 'Read survives', sub: 'crashes tolerated', v: Math.max(0, Q.N - Q.R) }, { k: 'Reads / stale', v: Q.reads + ' / ' + Q.stale }], foot: 'Dynamo-style systems often use <b>N=3, W=2, R=2</b>. Cassandra exposes this per query as consistency level ONE, QUORUM or ALL.' }; };

  // ───────── step 4: consistency checker (brute force on tiny histories) ─────────
  const HIST = {
    stale: { name: 'Read after a write', ops: [{ p: 0, k: 'w', v: 1, s: 0, e: 2 }, { p: 1, k: 'r', v: 0, s: 3, e: 4.5 }] },
    order: { name: 'Readers disagree', ops: [{ p: 0, k: 'w', v: 1, s: 0, e: 1.5 }, { p: 1, k: 'w', v: 2, s: 0.5, e: 2 }, { p: 2, k: 'r', v: 1, s: 3, e: 4 }, { p: 2, k: 'r', v: 2, s: 5, e: 6 }, { p: 3, k: 'r', v: 2, s: 3, e: 4 }, { p: 3, k: 'r', v: 1, s: 5, e: 6 }] },
    causal: { name: 'Reply before question', ops: [{ p: 0, k: 'w', v: 1, s: 0, e: 1 }, { p: 1, k: 'r', v: 1, s: 1.5, e: 2.5 }, { p: 1, k: 'w', v: 2, s: 3, e: 4 }, { p: 2, k: 'r', v: 2, s: 4.5, e: 5.5 }, { p: 2, k: 'r', v: 1, s: 6, e: 7 }] },
  };
  function check(ops) {
    const n = ops.length, idx = [...ops.keys()];
    const po = (a, b) => ops[a].p === ops[b].p && ops[a].s < ops[b].s;
    const rt = (a, b) => ops[a].e < ops[b].s;
    const writer = v => idx.find(i => ops[i].k === 'w' && ops[i].v === v);
    const search = (set, before) => { // exists a legal total order of `set` respecting before(a,b)?
      const placed = new Set();
      const dfs = val => { if (placed.size === set.length) return true; for (const i of set) { if (placed.has(i)) continue; if (set.some(j => !placed.has(j) && j !== i && before(j, i))) continue; const o = ops[i]; if (o.k === 'r' && o.v !== val) continue; placed.add(i); if (dfs(o.k === 'w' ? o.v : val)) return true; placed.delete(i); } return false; };
      return dfs(0);
    };
    const eventual = ops.every(o => o.k === 'w' || o.v === 0 || writer(o.v) !== undefined);
    const seq = search(idx, po), lin = search(idx, (a, b) => po(a, b) || rt(a, b));
    // causal order = closure of program order + writes-into
    const co = idx.map(a => idx.map(b => po(a, b) || (ops[b].k === 'r' && ops[b].v !== 0 && writer(ops[b].v) === a)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (co[i][k] && co[k][j]) co[i][j] = true;
    const procs = [...new Set(ops.map(o => o.p))];
    const causal = eventual && idx.every(i => !co[i][i]) && procs.every(p => search(idx.filter(i => ops[i].k === 'w' || ops[i].p === p), (a, b) => co[a][b]));
    return { lin, seq, causal, eventual };
  }

  // ───────── step 5: replicas + Merkle trees ─────────
  const KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const newAE = () => { const r = [0, 1, 2].map(() => KEYS.map(() => 1)); r[1][2] = 0; r[2][5] = 0; r[2][6] = 0; return { r, pair: [0, 2], cmp: null, hashes: 0, repaired: 0, lastRead: null }; };
  const hx = s => (hash32(s) & 0xffff).toString(16).padStart(4, '0');
  const merkle = vals => { const lv = [vals.map((v, i) => hx(KEYS[i] + v))]; while (lv[lv.length - 1].length > 1) { const p = lv[lv.length - 1], n = []; for (let i = 0; i < p.length; i += 2) n.push(hx(p[i] + p[i + 1])); lv.push(n); } return lv.reverse(); }; // [root],[2],[4],[8]

  Course.register({
    id: 'replication',
    state: () => ({ sty: null, lag: 1500, ryw: false, sync: false, lg: null, q: newQ(), hk: 'stale', hops: null, ae: newAE(), cap: { part: false, mode: 'CP', eu: 1, us: 1, msg: '', lat: 0 }, q2: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Three ways to replicate', tag: 'Play',
        body: `<p><b>Replication</b> keeps copies of the same data on several nodes, so data survives crashes and reads scale. The big design choice: who accepts writes?</p>
               <p><b>Leader–follower</b>: one leader, as in PostgreSQL and MySQL. <b>Multi-leader</b>: several, e.g. one per data centre. <b>Leaderless</b>: any replica, as in Cassandra. Switch styles, write from both clients, crash nodes.</p>`,
        note: ['Try this', 'In multi-leader mode, press both write buttons quickly. Two leaders accept different values for the same key: a <b>write conflict</b> someone must resolve.'],
        scene(api) { styles(api); },
        code: st => { const m = (st.sty || {}).mode || 'single'; return m === 'single' ? code('PostgreSQL streaming replication', ['# primary: postgresql.conf', 'wal_level = replica', 'max_wal_senders = 10', '', '# replica: copy the primary, then follow', '$ pg_basebackup -h primary -D data -R', '# writes on the replica fail:', '# ERROR: cannot execute INSERT in a', '#        read-only transaction'], 'sh', [5]) : m === 'multi' ? code('Multi-leader: conflicts are inevitable', ['# DC1 leader: UPDATE doc SET title = "A"', '# DC2 leader: UPDATE doc SET title = "B"', '# both commit locally, then replicate...', '', 'def resolve(a, b):', '    # LWW: the bigger timestamp wins', '    return max(a, b, key=ts)', '    # or keep both & ask the user,', '    # or use a CRDT that merges'], 'py', [4, 5, 6]) : code('Cassandra: leaderless, client-chosen', ['CREATE KEYSPACE shop WITH replication =', "  {'class': 'SimpleStrategy',", "   'replication_factor': 3};", '', '-- cqlsh: wait for 2 of 3 replicas', 'CONSISTENCY QUORUM;', "INSERT INTO cart (id, item)", "  VALUES (42, 'milk');"], 'sql', [5]); },
        panel: st => { const m = (st.sty || {}).mode || 'single'; return { title: { single: 'Leader–follower', multi: 'Multi-leader', leaderless: 'Leaderless' }[m], rows: [{ k: 'Who accepts writes', v: { single: 'one leader', multi: 'several', leaderless: 'any replica' }[m] }, { k: 'Write conflicts', v: m === 'single' ? 'none' : 'possible', hl: m !== 'single' }, { k: 'Leader crash', v: m === 'single' ? 'failover needed' : 'others continue' }, { k: 'Examples', v: { single: 'Postgres, MySQL', multi: 'multi-DC setups', leaderless: 'Cassandra, Dynamo' }[m] }], foot: 'Click a node to crash or revive it.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Replication lag', tag: 'Play',
        body: `<p>Followers usually apply changes <b>asynchronously</b>: the leader says "done" before followers catch up. That gap is <b>replication lag</b>. Update your profile photo, then reload from a follower: the old photo is back!</p>
               <p>Fix it with <b>read-your-writes</b> (read your own recent changes from the leader) or <b>synchronous</b> replication (slower writes).</p>`,
        note: ['Typical lag', 'Usually milliseconds, but under load or across regions it can grow to <b>seconds or minutes</b>. Applications must tolerate it.'],
        scene(api) {
          const st = api.st; const net = Net();
          if (!st.lg) st.lg = { v: [1, 1, 1], ver: 1, stale: 0, reads: 0, lastW: -1e9, wlat: 0, msg: '', pending: null };
          const S = st.lg, P = [[340, 140], [170, 320], [510, 320], [80, 70]]; // 3 = client
          const draw = () => {
            let s = L(...P[0], ...P[1], 'dash') + L(...P[0], ...P[2], 'dash');
            s += `<text x="${P[3][0]}" y="${P[3][1] + 10}" text-anchor="middle" style="font-size:28px">🧑</text>` + T(P[3][0], P[3][1] + 32, 'you', 'dsk-s', 'middle');
            s += net.draw(P, m => m.kind === 'rep' ? 'soft' : m.kind === 'ack' || m.kind === 'resp' ? 'acc' : '', 6);
            ['leader', 'follower 1', 'follower 2'].forEach((n, i) => { const [x, y] = P[i]; const old = S.v[i] < S.ver; s += node(x, y, 'N' + (i + 1), i === 0 ? 'lead' : old ? 'warm' : '', '', 30) + T(x, y + 48, n, 'dsk-s', 'middle'); s += `<text x="${x + 50}" y="${y + 12}" style="font-size:30px">${['🐱', '🐶', '🦊', '🐼', '🐸', '🐵'][(S.v[i] - 1) % 6]}</text>` + T(x + 68, y + 30, 'photo v' + S.v[i], 'dsk-s', 'middle'); });
            if (S.msg) s += T(340, 30, S.msg, 'dsk-b ' + (S.bad ? 'dsk-bad' : 'dsk-acc'), 'middle');
            api.svg(SVG(W, 440, s));
          };
          const lp = loop(api, dt => {
            net.step(dt, m => {
              if (m.kind === 'w') { S.v[0] = m.data.v; [1, 2].forEach(i => net.send(0, i, 'rep', m.data, st.lag * (0.6 + Math.random() * 0.8) + 200)); if (!st.sync) { net.send(0, 3, 'ack', {}, 400); } else S.pending = { n: 0 }; }
              else if (m.kind === 'rep') { S.v[m.b] = Math.max(S.v[m.b], m.data.v); if (st.sync) net.send(m.b, 0, 'sack', {}, 200); }
              else if (m.kind === 'sack' && S.pending) { if (++S.pending.n === 2) { S.pending = null; net.send(0, 3, 'ack', {}, 400); } }
              else if (m.kind === 'ack') { S.wlat = net.t - S.wStart; S.lastW = net.t; S.msg = `write acknowledged after ${(S.wlat / 1000).toFixed(1)} s`; S.bad = false; }
              else if (m.kind === 'read') net.send(m.b, 3, 'resp', { v: S.v[m.b], from: m.b }, 400);
              else if (m.kind === 'resp') { S.reads++; const old = m.data.v < S.ver; if (old) { S.stale++; S.msg = `read from ${m.data.from ? 'follower ' + m.data.from : 'leader'}: OLD photo v${m.data.v}! (you wrote v${S.ver})`; S.bad = true; api.toast('Your own write <b>disappeared</b>: replication lag'); } else { S.msg = `read from ${m.data.from ? 'follower ' + m.data.from : 'leader'}: photo v${m.data.v} ✓`; S.bad = false; } }
              api.refresh();
            });
            draw();
          });
          bar(api, btn('w', '📷 New photo', true) + btn('r', '🔄 Reload', true) + sld('lag', 'lag', 0, 4000, st.lag, 250, v => (v / 1000).toFixed(1) + 's', 'sm') + btn('ryw', 'Read-your-writes', st.ryw) + btn('sync', 'Sync', st.sync), (b, el) => {
            if (b === 'w') { S.ver++; S.wStart = net.t; S.msg = 'writing…'; S.bad = false; net.send(3, 0, 'w', { v: S.ver }, 400); }
            if (b === 'r') { const toLeader = st.ryw && net.t - S.lastW < 60000 && S.lastW > 0; const i = toLeader ? 0 : 1 + Math.floor(Math.random() * 2); net.send(3, i, 'read', {}, 400); }
            if (b === 'lag') st.lag = +el.value;
            if (b === 'ryw' || b === 'sync') { st[b] = !st[b]; el.classList.toggle('pri', st[b]); }
            api.refresh();
          });
          lp.start();
        },
        code: st => code(st.ryw ? 'Read-your-writes routing' : 'Naive read routing', st.ryw ? ['def route_read(user):', '    # wrote recently? use the leader', '    if now() - user.last_write < 60:', '        return leader', '    return random.choice(followers)'] : ['def route_read(user):', '    # spread reads over followers', '    return random.choice(followers)', '', '# follower may be seconds behind'], 'py', st.ryw ? [2, 3] : [2]),
        panel: st => { const S = st.lg || { reads: 0, stale: 0, wlat: 0 }; return { title: 'Replication lag', rows: [{ k: 'Lag (approx.)', v: (st.lag / 1000).toFixed(2) + ' s' }, { k: 'Mode', v: st.sync ? 'synchronous' : 'asynchronous' }, { k: 'Last write latency', v: (S.wlat / 1000).toFixed(1) + ' s', hl: st.sync }, { k: 'Reads / stale', v: S.reads + ' / ' + S.stale, hl: S.stale > 0 }], foot: 'Synchronous replication: no stale reads, but every write waits for the slowest follower, and one dead follower blocks writes.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Quorums: W + R > N', tag: 'Play',
        body: `<p>Leaderless systems write to <b>N</b> replicas and call it done after <b>W</b> acks; reads ask <b>R</b> replicas and take the newest version. If <b>W + R &gt; N</b>, every read set <b>overlaps</b> every write set, so some replica in the read has the latest write (with strict quorums; this alone is not linearizability).</p>
               <p>Start at W = R = 1, write, then read a few times. Then raise W and R. Crash nodes to see writes or reads fail.</p>`,
        note: ['From Dynamo', 'Amazon\'s <b>Dynamo</b> paper (2007) popularised tunable N/W/R. Cassandra, Riak and Voldemort followed. DynamoDB, despite the name, uses a leader per partition.'],
        scene(api) { quorum(api); },
        code: st => code('Quorum read & write', ['def write(key, val):', `    acks = send_to_all(N=${st.q.N}, key, val)`, `    return acks >= W   # W = ${st.q.W}`, '', 'def read(key):', `    replies = ask(R=${st.q.R}, key)`, '    return max(replies, key=version)', '', `# overlap: W + R - N = ${st.q.W + st.q.R - st.q.N}`], 'py', st.q.last ? (st.q.last.kind === 'w' ? [1, 2] : [5, 6]) : [8]),
        panel: qPanel,
      },
      // 4 ─────────────────────────────
      {
        title: 'Consistency models', tag: 'Play',
        body: `<p>A <b>consistency model</b> says which results are allowed. Strongest first: <b>linearizable</b> (acts like one copy, respecting real time), <b>sequential</b> (one order that respects each client's order), <b>causal</b> (only cause-before-effect is guaranteed), <b>eventual</b> (replicas converge once writes stop).</p>
               <p>Pick a history and <b>click a read</b> to change what it returned. A real checker classifies it live.</p>`,
        note: ['Linearizability', 'Defined by Herlihy &amp; Wing (1990). It\'s what etcd and ZooKeeper writes give you, and what makes a lock service safe.'],
        scene(api) {
          const st = api.st;
          if (!st.hops) st.hops = JSON.parse(JSON.stringify(HIST[st.hk].ops));
          const XS = t => 66 + t * 55, LY = p => 70 + p * 80;
          const draw = () => {
            const ops = st.hops, res = check(ops); let s = '';
            const np = Math.max(...ops.map(o => o.p)) + 1;
            for (let p = 0; p < np; p++) s += T(30, LY(p) + 5, 'C' + (p + 1), 'dsk-b', 'middle') + L(50, LY(p), 455, LY(p), 'thin');
            s += L(50, LY(np) - 30, 455, LY(np) - 30, 'ink', 'K') + T(455, LY(np) - 12, 'real time', 'dsk-s', 'end');
            ops.forEach((o, i) => { const x = XS(o.s), w = XS(o.e) - x, y = LY(o.p); const lab = o.k === 'w' ? `w(${o.v})` : `r→${o.v}`; s += `<g ${o.k === 'r' ? `data-id="o${i}"` : ''}>${R(x, y - 15, w, 30, o.k === 'w' ? 'teal' : 'on', 7)}${T(x + w / 2, y + 5, lab, o.k === 'w' ? 'dsk-w' : 'dsk-dk', 'middle', 'style="font-size:13px"')}</g>`; });
            const rungs = [['lin', 'Linearizable'], ['seq', 'Sequential'], ['causal', 'Causal'], ['eventual', 'Eventual']];
            s += T(570, 40, 'allowed under…', 'dsk-s', 'middle');
            rungs.forEach(([k, n], i) => { const y = 56 + i * 62, ok = res[k]; s += R(480, y, 180, 50, ok ? 'acc' : 'badsoft', 10) + T(500, y + 22, n, 'dsk-b') + T(500, y + 40, ok ? '✓ allowed' : '✗ violated', ok ? 'dsk-s' : 'dsk-s dsk-bad'); if (i < 3) s += T(570, y + 58, '▲ stronger', 'dsk-s', 'middle', 'style="font-size:9px"'); });
            s += T(255, 395, 'w(1) = write x=1 · r→1 = read x, got 1 · click a read to change it', 'dsk-s', 'middle');
            api.svg(SVG(W, 420, s));
          };
          onClick(api, id => { const o = st.hops[+id.slice(1)]; o.v = (o.v + 1) % 3; draw(); api.refresh(); });
          bar(api, Object.entries(HIST).map(([k, h]) => btn(k, h.name, st.hk === k)).join(''), (b, el, o) => { st.hk = b; st.hops = JSON.parse(JSON.stringify(HIST[b].ops)); setPri(o, '[data-b]', x => x.dataset.b === b); draw(); api.refresh(); });
          draw();
        },
        code: st => { const r = check(st.hops || HIST.stale.ops); return code('How the checker decides', ['# try every order of the operations;', '# legal: each read returns the last', '# write before it (initially 0)', '', '# sequential: a legal order that keeps', `#   each client's own order  -> ${r.seq}`, '# linearizable: ...and if A ended', `#   before B began, A first  -> ${r.lin}`, '# causal: each client sees writes', `#   in cause->effect order   -> ${r.causal}`], 'py', [r.lin ? 6 : r.seq ? 4 : r.causal ? 8 : 0, r.lin ? 7 : r.seq ? 5 : r.causal ? 9 : 1]); },
        panel: st => { const r = check(st.hops || HIST.stale.ops); const best = r.lin ? 'Linearizable' : r.seq ? 'Sequential' : r.causal ? 'Causal' : r.eventual ? 'Eventual' : 'none'; return { title: HIST[st.hk].name, rows: [{ k: 'Strongest model satisfied', v: best, hl: true }, { k: 'Linearizable', v: r.lin ? '✓' : '✗' }, { k: 'Sequential', v: r.seq ? '✓' : '✗' }, { k: 'Causal', v: r.causal ? '✓' : '✗' }, { k: 'Eventual', v: r.eventual ? '✓' : '✗' }], foot: { stale: 'The write finished before the read began. Returning 0 is fine for sequential, not linearizable.', order: 'Two clients see two concurrent writes in opposite orders: causal allows it, sequential doesn\'t.', causal: 'C3 sees the reply (2) and then the original (1) that caused it: that breaks causal consistency.' }[st.hk] }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Read repair & anti-entropy', tag: 'Play',
        body: `<p>Replicas drift: a node was down and missed writes. Two repair tools. <b>Read repair</b>: when a read sees replicas disagree, it writes the newest version back to the stale ones. <b>Anti-entropy</b>: a background job compares replicas using <b>Merkle trees</b> (hash trees), descending only into subtrees whose hashes differ.</p>
               <p>Click a key to read it. Click cells to make them stale, then run anti-entropy.</p>`,
        note: ['In the wild', 'Cassandra runs Merkle-tree repair with <code>nodetool repair</code>; Dynamo described the same idea in 2007. Git and Bitcoin use Merkle trees too.'],
        scene(api) {
          const st = api.st; const A = st.ae; const tm = timers(api);
          const draw = () => {
            let s = '';
            ['A', 'B', 'C'].forEach((n, r) => {
              const x = 110 + r * 190;
              s += T(x + 50, 30, 'replica ' + n, 'dsk-b', 'middle');
              KEYS.forEach((k, i) => { const v = A.r[r][i], mx = Math.max(A.r[0][i], A.r[1][i], A.r[2][i]), y = 42 + i * 24; const hl = A.cmp && A.pair.includes(r) && A.cmp.leaves && A.cmp.leaves.includes(i); s += `<g data-id="c${r}-${i}">${R(x, y, 100, 20, v < mx ? 'badsoft' : hl ? 'on' : 'acc', 5)}${T(x + 10, y + 14, `${k}: v${v}`, 'dsk-m')}${v < mx ? T(x + 92, y + 14, 'stale', 'dsk-s dsk-bad', 'end') : ''}</g>`; });
            });
            KEYS.forEach((k, i) => s += `<g data-id="k${i}">${R(30, 42 + i * 24, 50, 20, A.lastRead === i ? 'hot' : '', 5)}${T(55, 56 + i * 24, 'get ' + k, 'dsk-m', 'middle')}</g>`);
            // merkle trees for the pair
            const [pa, pb] = A.pair, ta = merkle(A.r[pa]), tb = merkle(A.r[pb]);
            [[ta, tb, 30, pa], [tb, ta, 360, pb]].forEach(([t, o, x0, r]) => {
              s += T(x0 + 145, 250, 'Merkle tree of ' + 'ABC'[r], 'dsk-s', 'middle');
              t.forEach((lv, d) => lv.forEach((h, j) => {
                const w = 290 / lv.length, x = x0 + j * w + w / 2, y = 268 + d * 40;
                if (d > 0) { const px = x0 + Math.floor(j / 2) * (290 / t[d - 1].length) + 145 / t[d - 1].length; s += L(px, y - 32, x, y - 12, 'thin'); }
                const diff = h !== o[d][j], seen = A.cmp && A.cmp.visited && A.cmp.visited.has(d + ':' + j);
                const bw = Math.min(52, w - 4); s += R(x - bw / 2, y - 12, bw, 22, seen ? (diff ? 'bad' : 'acc') : 'alt', 5) + T(x, y + 4, d === 3 ? h.slice(0, 3) : h, seen && diff ? 'dsk-w' : 'dsk-m', 'middle', `style="font-size:${d === 3 ? 9.5 : 10.5}px"`);
              }));
            });
            api.svg(SVG(W, 410, s));
          };
          const antiEntropy = () => {
            tm.clear(); const [pa, pb] = A.pair; const ta = merkle(A.r[pa]), tb = merkle(A.r[pb]);
            A.cmp = { visited: new Set(), leaves: [] }; A.hashes = 0;
            const queue = [[0, 0]], steps = [];
            while (queue.length) { const [d, j] = queue.shift(); steps.push([d, j]); if (ta[d][j] !== tb[d][j]) { if (d === 3) A.cmp.leaves.push(j); else queue.push([d + 1, 2 * j], [d + 1, 2 * j + 1]); } }
            steps.forEach(([d, j], k) => tm.after(260 * k, () => { A.cmp.visited.add(d + ':' + j); A.hashes++; draw(); api.refresh(); }));
            tm.after(260 * steps.length + 300, () => { A.cmp.leaves.forEach(i => { const m = Math.max(A.r[pa][i], A.r[pb][i]); A.r[pa][i] = A.r[pb][i] = m; A.repaired++; }); draw(); api.refresh(); api.toast(`Compared <b>${steps.length}</b> hashes instead of 8 keys, fixed <b>${A.cmp.leaves.length}</b>`); });
          };
          onClick(api, id => {
            if (id[0] === 'k') { const i = +id.slice(1), m = Math.max(...A.r.map(r => r[i])); const fixed = A.r.filter(r => r[i] < m).length; A.r.forEach(r => r[i] = m); A.lastRead = i; A.repaired += fixed; if (fixed) api.toast(`Read saw a stale copy and <b>repaired ${fixed}</b>`); }
            else { const [r, i] = id.slice(1).split('-').map(Number); const m = Math.max(...A.r.map(x => x[i])); if (A.r[r][i] === m) { A.r.forEach((x, k) => { if (k !== r) x[i] = m + 1; }); } }
            A.cmp = null; draw(); api.refresh();
          });
          bar(api, ['A–B', 'A–C', 'B–C'].map((p, k) => btn('p' + k, p, A.pair.join() === [[0, 1], [0, 2], [1, 2]][k].join())).join('') + btn('run', '🌳 Anti-entropy', true) + btn('reset', 'Reset'), (b, el, o) => {
            if (b[0] === 'p') { A.pair = [[0, 1], [0, 2], [1, 2]][+b[1]]; A.cmp = null; setPri(o, '[data-b^=p]', x => x.dataset.b === b); }
            if (b === 'run') antiEntropy();
            if (b === 'reset') { tm.clear(); Object.assign(A, newAE()); setPri(o, '[data-b^=p]', x => x.dataset.b === 'p1'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Merkle-tree sync (sketch)', ['def sync(a, b, node=root):', '    if a.hash(node) == b.hash(node):', '        return  # whole subtree equal', '    if node.is_leaf:', '        copy_newest(a, b, node.key)', '        return', '    for child in node.children:', '        sync(a, b, child)'], 'py', st.ae.cmp ? [1, 3, 4] : [1, 2]),
        panel: st => { const A = st.ae; const stale = KEYS.reduce((n, _, i) => n + A.r.filter(r => r[i] < Math.max(...A.r.map(x => x[i]))).length, 0); return { title: 'Repair', rows: [{ k: 'Stale copies', v: stale, hl: stale > 0 }, { k: 'Hashes compared', sub: 'last run', v: A.hashes }, { k: 'Copies repaired', v: A.repaired }], foot: 'With a million keys, matching roots prove the replicas equal with <b>one</b> comparison. Differences cost about log₂(keys) hashes each.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'CAP and PACELC', tag: 'Deep dive',
        body: `<p><b>CAP</b> (Brewer 2000, proved by Gilbert &amp; Lynch 2002): when a network <b>P</b>artition happens, a replicated system must choose <b>C</b>onsistency (refuse some requests) or <b>A</b>vailability (answer, possibly stale). <b>PACELC</b> (Abadi, 2012) adds: <b>E</b>lse, with no partition, you still trade <b>L</b>atency against <b>C</b>onsistency.</p>
               <p>Cut the link, pick CP or AP, then write in Europe and read in the US.</p>`,
        note: ['Precisely', 'CAP\'s "C" means <b>linearizable</b>, and "A" means <b>every</b> request to a live node gets a non-error answer. It says nothing about the no-partition case: that\'s PACELC\'s point.'],
        scene(api) {
          const st = api.st, K = st.cap; const net = Net();
          const P = [[170, 220], [510, 220], [170, 70], [510, 70]];
          const draw = () => {
            let s = R(40, 140, 260, 170, 'alt', 16) + R(380, 140, 260, 170, 'alt', 16) + T(170, 160, 'Europe', 'dsk-s', 'middle') + T(510, 160, 'US', 'dsk-s', 'middle');
            s += L(200, 220, 480, 220, K.part ? 'cut' : 'dash');
            if (K.part) s += T(340, 210, '✂ partition', 'dsk-b dsk-bad', 'middle'); else s += T(340, 210, '~80 ms one way', 'dsk-s', 'middle');
            s += `<text x="170" y="80" text-anchor="middle" style="font-size:26px">🧑</text><text x="510" y="80" text-anchor="middle" style="font-size:26px">👩</text>`;
            s += net.draw(P, m => m.kind === 'rep' ? 'soft' : m.kind.endsWith('ok') ? 'acc' : m.kind === 'err' ? 'bad' : '', 6);
            s += node(170, 220, 'EU', 'lead', '', 30) + node(510, 220, 'US', 'lead', '', 30);
            s += R(120, 260, 100, 28, '', 7) + T(170, 279, 'x = v' + K.eu, 'dsk-m', 'middle') + R(460, 260, 100, 28, K.us < K.eu ? 'badsoft' : '', 7) + T(510, 279, 'x = v' + K.us, 'dsk-m', 'middle');
            s += R(140, 340, 400, 54, K.mode === 'CP' ? 'acc' : 'on', 12) + T(340, 362, K.part ? (K.mode === 'CP' ? 'Partition + CP: refuse what can\'t be kept consistent' : 'Partition + AP: answer anyway, maybe stale') : (K.mode === 'CP' ? 'No partition, EC: wait for the other side (slower)' : 'No partition, EL: reply locally, sync later (faster)'), 'dsk-b', 'middle') + T(340, 382, K.msg || '', 'dsk-t', 'middle');
            api.svg(SVG(W, 420, s));
          };
          const lp = loop(api, dt => {
            net.step(dt, m => {
              if (m.kind === 'w') { if (K.mode === 'CP') { if (K.part) { net.send(0, 2, 'err', {}, 300); K.msg = 'write refused: can\'t reach the US replica'; } else { K.pend = m.data.v; net.send(0, 1, 'rep', { v: m.data.v, sync: true }, 800); } } else { K.eu = m.data.v; net.send(0, 2, 'wok', {}, 300); if (!K.part) net.send(0, 1, 'rep', { v: m.data.v }, 800); else K.msg = 'write accepted in EU only; US will be stale'; } }
              else if (m.kind === 'rep') { K.us = Math.max(K.us, m.data.v); if (m.data.sync) net.send(1, 0, 'rok', {}, 800); }
              else if (m.kind === 'rok') { K.eu = K.pend; net.send(0, 2, 'wok', {}, 300); }
              else if (m.kind === 'wok') { K.lat = net.t - K.t0; K.msg = `write ok after ${Math.round(K.lat / 10)} ms (simulated)`; }
              else if (m.kind === 'r') { if (K.mode === 'CP' && K.part) { net.send(1, 3, 'err', {}, 300); K.msg = 'read refused: US can\'t confirm it has the latest'; } else net.send(1, 3, 'rdok', { v: K.us }, 300); }
              else if (m.kind === 'rdok') K.msg = `US read x = v${m.data.v}${m.data.v < K.eu ? '  (STALE: EU has v' + K.eu + ')' : ' ✓'}`;
              api.refresh();
            });
            draw();
          });
          if (K.part) net.cut.add(lk(0, 1));
          bar(api, btn('part', K.part ? 'Heal partition' : '✂ Partition', K.part) + btn('CP', 'CP', K.mode === 'CP') + btn('AP', 'AP', K.mode === 'AP') + btn('w', '🧑 EU writes', true) + btn('r', '👩 US reads', true), (b, el, o) => {
            if (b === 'part') { K.part = !K.part; K.part ? net.cut.add(lk(0, 1)) : (net.cut.delete(lk(0, 1)), K.us = Math.max(K.us, K.eu), K.msg = K.mode === 'AP' ? 'healed: replicas reconcile' : ''); el.textContent = K.part ? 'Heal partition' : '✂ Partition'; el.classList.toggle('pri', K.part); }
            if (b === 'CP' || b === 'AP') { K.mode = b; setPri(o, '[data-b=CP],[data-b=AP]', x => x.dataset.b === b); K.msg = ''; }
            if (b === 'w') { K.t0 = net.t; net.send(2, 0, 'w', { v: Math.max(K.eu, K.us) + 1 }, 300); }
            if (b === 'r') net.send(3, 1, 'r', {}, 300);
            api.refresh();
          });
          lp.start();
        },
        code: st => code('PACELC, as a decision', ['if partition:', '    PC: refuse / return error', '    PA: answer, maybe stale', 'else:', '    EC: wait for replicas (slower)', '    EL: reply now, sync later'], 'py', st.cap.part ? [st.cap.mode === 'CP' ? 1 : 2] : [st.cap.mode === 'CP' ? 4 : 5]),
        panel: st => ({ title: 'Real systems (default settings)', rows: [{ k: 'Cassandra, Dynamo, Riak', v: 'PA / EL', hl: st.cap.mode === 'AP' }, { k: 'Spanner, etcd, ZooKeeper', v: 'PC / EC', hl: st.cap.mode === 'CP' }, { k: 'DynamoDB reads', sub: 'eventual by default, strong on request', v: 'tunable' }, { k: 'Last write latency', v: st.cap.lat ? Math.round(st.cap.lat / 10) + ' ms' : '–' }], foot: '"CA" isn\'t a real option for a distributed system: partitions happen whether you choose them or not.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Replication buys durability and read scale, at the price of <b>lag</b>, <b>conflicts</b> and hard choices. Quorums with <b>W + R &gt; N</b> make reads see the latest write; consistency models name exactly what you get; CAP and PACELC name the trade-off.</p>
               <p>Sandbox: tune N, W, R and crash nodes. Next: how replicas <b>agree</b> on one order, with Raft.</p>`,
        scene(api) { quorum(api); },
        panel: qPanel,
        quiz: [
          { q: 'N = 3. Which setting guarantees a read sees the latest acknowledged write?', o: ['W = 1, R = 1', 'W = 1, R = 2', 'W = 2, R = 2', 'W = 2, R = 1'], a: 2, why: 'W + R = 4 > 3, so every read set overlaps every write set.' },
          { q: 'You update your profile and immediately see the old one. Which guarantee was missing?', o: ['Linearizability of the leader', 'Read-your-writes (you read from a lagging follower)', 'Partition tolerance', 'Idempotency'], a: 1, why: 'Async replication lag; route your own recent reads to the leader.' },
          { q: 'During a partition, an AP system will…', o: ['Refuse writes on both sides', 'Keep answering, possibly with stale data', 'Become linearizable', 'Shut down the minority side'], a: 1, why: 'Availability means every live node answers; the price is possibly stale or conflicting data.' },
        ],
      },
    ],
  });
})();
