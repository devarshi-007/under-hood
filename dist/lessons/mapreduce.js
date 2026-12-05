// Lesson · Batch & Stream Processing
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
  const { SVG, R, T, L, C, code, onClick, timers, bar, btn, sld, setPri, loop, hash32, rng } = window.DSB;
  const W = 680;
  const NC = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70'];
  const ease = t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const wrap = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const svgPt = (api, e) => { const sv = api.stage.querySelector('svg'); const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };

  // ═════════ 1. word count, phase by phase (a real map / shuffle / reduce) ═════════
  const TEXTS = [
    ['the cat sat on the mat', 'the dog sat', 'a cat and a dog'],
    ['deer bear river', 'car car river', 'deer car bear'],
    ['apple banana apple', 'cherry banana', 'apple cherry date'],
  ];
  const part = w => hash32(w) % 2;
  function wcModel(set) {
    const splits = TEXTS[set];
    const maps = splits.map(s => s.split(' ').map(w => ({ w, r: part(w) })));
    const red = [[], []];
    maps.forEach((ps, i) => ps.forEach((p, j) => { p.i = i; p.j = j; p.k = red[p.r].length; red[p.r].push(p); }));
    const groups = red.map(lst => { const m = new Map(); lst.forEach(p => m.set(p.w, (m.get(p.w) || 0) + 1)); return [...m.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1); });
    return { splits, maps, red, groups, n: red[0].length + red[1].length };
  }
  const PH_TXT = ['Three input splits, one per map task. Press Next phase.', 'map(): each task emits (word, 1) for every word, on its own', 'shuffle: pair goes to reducer hash(word) % 2, so equal words meet', 'sort & group: each reducer groups its pairs by key', 'reduce(): sum each group, write the result to the file system'];
  const my = i => 46 + i * 124, ry = r => 46 + r * 186;
  function wcScene(api, key) {
    const S = api.st[key]; const tm = timers(api); let t = 1;
    const chip = (x, y, p, op = 1) => `<g opacity="${op}">${R(x, y, 56, 20, p.r ? 'hot' : 'teal', 5)}${T(x + 28, y + 14, p.w + ' 1', p.r ? 'dsb-dk' : 'dsb-w', 'middle', 'style="font-size:11px"')}</g>`;
    const mpos = p => [192 + (p.j % 3) * 60, my(p.i) + 30 + Math.floor(p.j / 3) * 24];
    const rpos = p => [418 + (p.k % 4) * 60, ry(p.r) + 30 + Math.floor(p.k / 4) * 24];
    const draw = () => {
      const M = wcModel(S.set), ph = S.ph;
      let s = T(91, 30, 'input splits', 'dsb-s', 'middle') + T(277, 30, 'map', 'dsb-s', 'middle') + T(390, 30, 'shuffle', 'dsb-s', 'middle') + T(538, 30, 'reduce', 'dsb-s', 'middle');
      M.splits.forEach((sp, i) => {
        const y = my(i);
        s += R(16, y, 150, 112, 'alt', 10) + T(26, y + 20, 'split ' + (i + 1), 'dsb-b');
        wrap(sp, 17).forEach((ln, k) => s += T(26, y + 44 + k * 18, ln, 'dsb-m'));
        s += L(168, y + 56, 182, y + 56, '', 1) + R(184, y, 186, 112, ph >= 1 ? 'acc' : '', 10) + T(194, y + 20, 'map task ' + (i + 1), 'dsb-b');
      });
      if (ph >= 2) for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++) s += L(372, my(i) + 56, 408, ry(r) + 87, ph === 2 && t < 1 ? 'flow' : 'thin');
      for (let r = 0; r < 2; r++) s += R(410, ry(r), 256, 174, ph >= 3 ? 'on' : '', 10) + T(420, ry(r) + 20, 'reduce task ' + (r + 1), 'dsb-b') + T(656, ry(r) + 20, 'hash(w) % 2 = ' + r, 'dsb-s', 'end');
      const all = M.maps.flat();
      all.forEach(p => {
        const [mx, mY] = mpos(p), len = M.maps[p.i].length;
        if (ph === 1) { if (t >= (p.j + 1) / (len + 1)) s += chip(mx, mY, p); }
        else if (ph >= 2) s += chip(mx, mY, p, 0.22);
      });
      if (ph === 2) all.forEach((p, g) => { const u = ease(clamp(t * 1.6 - g / all.length * 0.6)); const [x0, y0] = mpos(p), [x1, y1] = rpos(p); s += chip(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, p); });
      if (ph >= 3) M.groups.forEach((gs, r) => gs.forEach(([w, n], gi) => {
        if (ph === 3 && t < gi / gs.length) return;
        const y = ry(r) + 50 + gi * 22;
        s += T(422, y, w, 'dsb-m') + T(486, y, '⟨' + Array(n).fill(1).join(',') + '⟩', 'dsb-s');
        if (ph >= 4 && (ph > 4 || t >= gi / gs.length)) s += T(652, y, '→ ' + n, 'dsb-b dsb-acc', 'end');
      }));
      s += T(340, 444, PH_TXT[ph], 'dsb-b', 'middle');
      api.svg(SVG(W, 456, s));
    };
    const lp = loop(api, dt => { t = Math.min(1, t + dt / 1300); draw(); if (t >= 1) lp.stop(); });
    const go = ph => { S.ph = ph; t = 0; lp.start(); api.refresh(); };
    bar(api, btn('next', 'Next phase ▶', true) + btn('auto', 'Run all') + btn('text', '🔀 New text') + btn('reset', 'Reset'), b => {
      if (b === 'next') { tm.clear(); if (S.ph < 4) go(S.ph + 1); else { S.ph = 0; t = 1; } }
      if (b === 'auto') { tm.clear(); S.ph = 0; t = 1; for (let k = 1; k <= 4; k++) tm.after(k * 1600 - 1200, () => go(k)); }
      if (b === 'text') { tm.clear(); S.set = (S.set + 1) % TEXTS.length; S.ph = 0; t = 1; }
      if (b === 'reset') { tm.clear(); S.ph = 0; t = 1; }
      draw(); api.refresh();
    });
    draw();
  }
  const wcCode = S => code('Word count (MapReduce, Python-style)', ['def map(doc_id, text):', '    for word in text.split():', '        emit(word, 1)', '', '# framework: partition = hash(word) % R', '#            sort pairs, group by key', '', 'def reduce(word, counts):', '    emit(word, sum(counts))'], 'py', [[], [1, 2], [4], [5], [7, 8]][S.ph]);
  const wcPanel = key => st => { const S = st[key], M = wcModel(S.set); return { title: 'Job state', rows: [{ k: 'Phase', v: ['input', 'map', 'shuffle', 'group', 'reduce'][S.ph], hl: true }, { k: 'Pairs emitted', v: S.ph >= 1 ? M.n : '–' }, { k: 'Distinct words', v: M.groups[0].length + M.groups[1].length }, { k: 'Pairs → reducer 1', v: S.ph >= 2 ? M.red[0].length : '–' }, { k: 'Pairs → reducer 2', v: S.ph >= 2 ? M.red[1].length : '–' }], foot: 'You write only <b>map</b> and <b>reduce</b>. Splitting, scheduling, shuffling and retries are the framework\'s job.' }; };

  // ═════════ 2. scheduling, locality and worker failure ═════════
  const REP = s => [s % 4, (s + 1) % 4];     // GFS keeps copies of each split on 2 workers (3 in real GFS)
  const freshJob = loc => ({
    tasks: [0, 1, 2, 3, 4, 5].map(s => ({ id: 'M' + (s + 1), kind: 'm', s, state: 'idle', w: -1, prog: 0, out: -1, remote: false })).concat([0, 1].map(r => ({ id: 'R' + (r + 1), kind: 'r', r, state: 'idle', w: -1, prog: 0 }))),
    workers: [0, 1, 2, 3].map(() => ({ dead: false, det: false, deadAt: 0, task: -1 })), t: 0, net: 0, reruns: 0, running: false, loc, fly: [], done: false,
  });
  function jobTick(J, dt, api) {
    J.t += dt;
    J.tasks.forEach(k => {
      if (k.state !== 'run') return; const w = J.workers[k.w]; if (w.dead) return;   // a dead worker silently stalls
      k.prog += dt / (k.kind === 'm' ? (k.remote ? 3200 : 2000) : 2400);
      if (k.prog >= 1) { k.state = 'done'; k.prog = 1; if (k.kind === 'm') k.out = k.w; w.task = -1; }
    });
    const redDone = J.tasks.filter(k => k.kind === 'r').every(k => k.state === 'done');
    J.workers.forEach((w, i) => {
      if (!w.dead || w.det || J.t - w.deadAt < 1500) return;
      w.det = true; w.task = -1; const re = [];
      J.tasks.forEach(k => {
        const lost = (k.state === 'run' && k.w === i) || (k.kind === 'm' && k.state === 'done' && k.out === i && !redDone);
        if (lost) { k.state = 'idle'; k.w = -1; k.prog = 0; k.out = -1; re.push(k.id); J.reruns++; }
      });
      if (re.some(x => x[0] === 'M')) J.tasks.forEach(k => { if (k.kind === 'r' && k.state === 'run') { J.workers[k.w].task = -1; k.state = 'idle'; k.w = -1; k.prog = 0; re.push(k.id); } });
      api.toast(re.length ? `Master: W${i + 1} missed its pings → re-running <b>${re.join(', ')}</b>` : `Master: W${i + 1} is dead, but held nothing still needed`);
    });
    const mapsDone = J.tasks.filter(k => k.kind === 'm').every(k => k.state === 'done');
    J.workers.forEach((w, i) => {
      if (w.dead || w.task >= 0) return;
      let pick = -1;
      const idleM = J.tasks.map((k, x) => [k, x]).filter(([k]) => k.kind === 'm' && k.state === 'idle');
      if (idleM.length) { const local = idleM.find(([k]) => REP(k.s).includes(i)); pick = J.loc && local ? local[1] : idleM[Math.floor(Math.random() * idleM.length)][1]; }
      else if (mapsDone) pick = J.tasks.findIndex(k => k.kind === 'r' && k.state === 'idle');
      if (pick < 0) return;
      const k = J.tasks[pick]; k.state = 'run'; k.w = i; k.prog = 0; w.task = pick;
      if (k.kind === 'm') { k.remote = !REP(k.s).includes(i); if (k.remote) { J.net += 64; const src = REP(k.s).find(x => !J.workers[x].dead); J.fly.push({ a: src === undefined ? REP(k.s)[0] : src, b: i, t0: J.t, dur: 1400, cls: 'bad' }); } }
      else J.tasks.filter(m => m.kind === 'm').forEach(m => { if (m.out !== i) J.fly.push({ a: m.out, b: i, t0: J.t + Math.random() * 300, dur: 900, cls: k.r ? '' : 'acc' }); });
    });
    J.fly = J.fly.filter(f => J.t - f.t0 < f.dur);
    if (!J.done && J.tasks.every(k => k.state === 'done')) { J.done = true; J.running = false; api.toast(`Job done in <b>${(J.t / 1000).toFixed(1)} s</b> · ${J.net} MB read over the network`); }
  }

  // ═════════ 3. skew ═════════
  const VOC = ['the', 'to', 'in', 'is', 'and', 'a', 'for', 'you', 'of', 'that', 'we', 'he', 'it', 'was', 'or', 'on'];
  function skewModel(z, comb, salt) {
    const r = rng(7), rs = rng(99); const wts = VOC.map((_, i) => 1 / Math.pow(i + 1, z)); const tot = wts.reduce((a, b) => a + b, 0);
    const freq = VOC.map(() => 0), load = [0, 0, 0, 0];
    for (let m = 0; m < 4; m++) {
      const mm = new Map();
      for (let k = 0; k < 250; k++) {
        let u = r() * tot, i = 0; while (i < 15 && u > wts[i]) { u -= wts[i]; i++; }
        freq[i]++; let w = VOC[i]; if (salt && i === 0) w = 'the#' + Math.floor(rs() * 4);
        mm.set(w, (mm.get(w) || 0) + 1);
      }
      mm.forEach((c, w) => { load[hash32(w) % 4] += comb ? 1 : c; });
    }
    return { freq, load, total: load.reduce((a, b) => a + b, 0) };
  }

  // ═════════ 7. Chandy-Lamport / Flink checkpoint sim ═════════
  const freshCk = () => ({ src: [{ next: 0, every: 420, acc: 0 }, { next: 0, every: 680, acc: 0 }], ch: [[], [], []], blocked: [false, false], got: {}, pend: {}, done: [], total: 0, snapTotal: {}, last: [-1, -1], n: 0, t: 0, align: true, flash: 0 });
  const TRAV = [1500, 2600, 900];

  Course.register({
    id: 'mapreduce',
    state: () => ({ wc: { set: 0, ph: 0 }, wc2: { set: 1, ph: 0 }, job: freshJob(true), sk: { z: 1.2, comb: false, salt: false, run: false }, sp: { iters: 5, msg: 'Press Run job: tasks flow through the stages.' }, win: { mode: 'tumb', size: 10, gap: 4, ev: null, sel: -1 }, wm: { D: 3, seed: 5, p: 80, pt: false }, ck: freshCk() }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Map, shuffle, reduce', tag: 'Play',
        body: `<p>In 2004 Google's Jeff Dean and Sanjay Ghemawat described <b>MapReduce</b>: write two small functions and the framework runs them on thousands of machines. <b>map</b> turns each input record into (key, value) pairs; the <b>shuffle</b> sends every pair with the same key to the same <b>reducer</b>; <b>reduce</b> combines them.</p>
               <p>Step through a word count. Watch the colours: the shuffle is plain <a href="#/sharding">hash partitioning</a>.</p>`,
        note: ['Why it caught on', 'Google used it to rebuild its web index. Yahoo engineers (Doug Cutting) built the open-source clone <b>Hadoop</b> in 2006, and "big data" was born.'],
        scene(api) { wcScene(api, 'wc'); },
        code: st => wcCode(st.wc),
        panel: wcPanel('wc'),
      },
      // 2 ─────────────────────────────
      {
        title: 'The master re-runs lost work', tag: 'Play',
        body: `<p>A <b>master</b> hands tasks to workers and pings them. If a worker goes silent, the master re-runs its tasks elsewhere, <b>including finished map tasks</b>, because their output sat on the dead machine's local disk. Map and reduce are pure functions, so running one twice is safe.</p>
               <p>Run the job and <b>click a worker</b> to crash it. Toggle <b>locality</b>: the master tries to run each map where a copy of its input already lives.</p>`,
        note: ['From the paper', 'Near the end of a job the master also launches <b>backup copies</b> of the last running tasks and takes whichever finishes first. Without them, their sort benchmark took <b>44% longer</b>, thanks to slow "straggler" machines.'],
        scene(api) {
          const st = api.st; let J = st.job;
          const wx = i => 20 + i * 165, WY = 136;
          const wc = i => [wx(i) + 75, WY + 92];
          const draw = () => {
            J = st.job;
            let s = R(250, 12, 180, 46, 'ink', 10) + T(340, 32, 'master', 'dsb-wb', 'middle') + T(340, 49, 'assigns tasks · pings workers', 'dsb-w', 'middle', 'style="font-size:10px"');
            for (let i = 0; i < 4; i++) s += L(340, 58, wx(i) + 75, WY, J.workers[i].det ? 'cut' : 'thin');
            J.tasks.forEach((k, x) => {
              const X = 28 + x * 80, cls = k.state === 'done' ? 'teal' : k.state === 'run' ? 'on' : '';
              s += R(X, 70, 72, 34, cls, 7) + T(X + 36, 85, k.id, k.state === 'done' ? 'dsb-wb' : 'dsb-b', 'middle') + T(X + 36, 99, k.state === 'idle' ? 'idle' : 'W' + (k.w + 1) + (k.state === 'done' ? ' ✓' : ''), k.state === 'done' ? 'dsb-w' : 'dsb-s', 'middle', 'style="font-size:10px"');
            });
            for (let i = 0; i < 4; i++) {
              const w = J.workers[i], X = wx(i);
              s += `<g data-id="w${i}">` + R(X, WY, 150, 196, w.dead ? 'badsoft' : J.workers[i].task >= 0 ? 'acc' : 'alt', 12) + T(X + 12, WY + 22, 'worker W' + (i + 1), 'dsb-b');
              if (w.dead) s += T(X + 138, WY + 24, '✕', 'dsb-b dsb-bad', 'end') + T(X + 12, WY + 44, w.det ? 'declared dead' : 'no reply yet…', 'dsb-s dsb-bad');
              else if (w.task >= 0) { const k = J.tasks[w.task]; s += T(X + 12, WY + 44, k.id + (k.remote ? ' · remote read' : ' · local read'), 'dsb-s') + R(X + 12, WY + 52, 126, 10, '', 4) + R(X + 12, WY + 52, 126 * k.prog, 10, k.remote ? 'bad' : 'teal', 4); }
              else s += T(X + 12, WY + 44, 'idle', 'dsb-s');
              s += T(X + 12, WY + 84, 'GFS disk (input)', 'dsb-s');
              [0, 1, 2, 3, 4, 5].filter(sp => REP(sp).includes(i)).forEach((sp, j) => s += R(X + 12 + j * 32, WY + 92, 29, 20, 'ghost', 4) + T(X + 26.5 + j * 32, WY + 106, 'S' + (sp + 1), 'dsb-m', 'middle', 'style="font-size:10px"'));
              s += T(X + 12, WY + 136, 'map output (local)', 'dsb-s');
              J.tasks.filter(k => k.kind === 'm' && k.state === 'done' && k.out === i).forEach((k, j) => { const x0 = X + 12 + (j % 3) * 42, y0 = WY + 144 + Math.floor(j / 3) * 24; s += R(x0, y0, 19, 20, 'teal', 3) + R(x0 + 19, y0, 19, 20, 'hot', 3) + T(x0 + 19, y0 + 14, k.id, 'dsb-w', 'middle', 'style="font-size:10px;paint-order:stroke;stroke:#0006;stroke-width:2px"'); });
              s += '</g>';
            }
            J.fly.forEach(f => { const u = clamp((J.t - f.t0) / f.dur); if (u <= 0) return; const [x0, y0] = wc(f.a), [x1, y1] = wc(f.b); s += C(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 50, 6, 'dsb-msg ' + f.cls); });
            const outs = J.tasks.filter(k => k.kind === 'r' && k.state === 'done');
            s += T(28, 362, 'output (GFS):', 'dsb-s');
            outs.forEach((k, j) => s += R(130 + j * 92, 348, 84, 22, 'teal', 5) + T(172 + j * 92, 363, 'part-' + k.r, 'dsb-w', 'middle'));
            s += T(340, 400, J.done ? `job done in ${(J.t / 1000).toFixed(1)} s · ${J.net} MB read remotely · ${J.reruns} task runs repeated` : J.running ? `t = ${(J.t / 1000).toFixed(1)} s · remote reads ${J.net} MB` : 'press Run job · click a worker to crash it (click again to revive)', 'dsb-b', 'middle');
            api.svg(SVG(W, 415, s));
          };
          const lp = loop(api, dt => { if (st.job.running) jobTick(st.job, dt, api); draw(); if ((st.job.fr = (st.job.fr || 0) + 1) % 15 === 0) api.refresh(); });
          onClick(api, id => { const i = +id.slice(1), w = st.job.workers[i]; if (w.dead) { w.dead = false; w.det = false; w.task = -1; st.job.tasks.forEach(k => { if (k.state === 'run' && k.w === i) { k.state = 'idle'; k.w = -1; k.prog = 0; } }); } else { w.dead = true; w.deadAt = st.job.t; } draw(); api.refresh(); });
          bar(api, btn('run', '▶ Run job', true) + btn('loc', 'Locality: ' + (J.loc ? 'ON' : 'OFF'), J.loc) + btn('reset', 'Reset'), (b, el) => {
            if (b === 'run') { if (st.job.done) st.job = freshJob(st.job.loc); st.job.running = true; }
            if (b === 'loc') { const l = !st.job.loc; st.job = freshJob(l); el.textContent = 'Locality: ' + (l ? 'ON' : 'OFF'); el.classList.toggle('pri', l); }
            if (b === 'reset') st.job = freshJob(st.job.loc);
            draw(); api.refresh();
          });
          lp.start();
        },
        code: st => code('Master (sketch)', ['every 1 s: ping each worker', '', 'on worker w silent too long:', '    for task in tasks:', '        if task.state == RUNNING and task.worker == w:', '            task.state = IDLE          # re-run', '        if task.kind == MAP and task.state == DONE and task.worker == w:', '            task.state = IDLE          # output was on w\'s disk', '', 'on worker idle:', '    task = idle map task with input on this worker', '        or any idle map task          # locality first', '    assign(task, worker)'], 'py', st.job.workers.some(w => w.det) ? [2, 6, 7] : [9, 10, 11]),
        panel: st => { const J = st.job, c = s => J.tasks.filter(k => k.state === s).length; return { title: 'Master\'s view', rows: [{ k: 'Tasks idle / running / done', v: `${c('idle')} / ${c('run')} / ${c('done')}` }, { k: 'Elapsed', v: (J.t / 1000).toFixed(1) + ' s' }, { k: 'Read over network', v: J.net + ' MB', hl: J.net > 0 }, { k: 'Task runs repeated', v: J.reruns }, { k: 'Locality', v: J.loc ? 'on' : 'off' }], foot: 'Each split is 64 MB, the original GFS chunk size. Remote reads cross the network (red dots); local ones don\'t.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Skew: one key slows everything', tag: 'Play',
        body: `<p>A job finishes when its <b>slowest reducer</b> does. Real data is <b>skewed</b>: "the" is far more common than "okapi", so whichever reducer owns "the" grinds on while the others sit idle.</p>
               <p>Raise the skew and run. Then try a <b>combiner</b> (pre-sum on each mapper) and <b>salting</b> the hot key into 4 sub-keys.</p>`,
        note: ['When combiners can\'t help', 'A combiner only works for associative operations like sum or max. A <b>join</b> on a hot key (every order of one giant customer) can\'t be pre-summed; Spark 3.0\'s adaptive execution splits skewed join partitions automatically.'],
        scene(api) {
          const st = api.st, K = st.sk; let el = 0;
          const draw = () => {
            const M = skewModel(K.z, K.comb, K.salt), mx = Math.max(...M.load), ideal = M.total / 4, fmax = Math.max(...M.freq);
            let s = T(40, 28, 'word frequency in the input (1,000 words) · colour = reducer that owns it', 'dsb-s');
            VOC.forEach((w, i) => {
              const h = M.freq[i] / fmax * 110, x = 40 + i * 38;
              if (K.salt && i === 0) { [0, 1, 2, 3].forEach(k => s += `<rect x="${x}" y="${170 - h + k * h / 4}" width="30" height="${h / 4}" fill="${NC[hash32('the#' + k) % 4]}" rx="2"/>`); }
              else s += `<rect x="${x}" y="${170 - h}" width="30" height="${h}" fill="${NC[hash32(w) % 4]}" rx="3"/>`;
              s += T(x + 15, 186, w, 'dsb-s', 'middle', 'style="font-size:10px"') + T(x + 15, 166 - h, M.freq[i], 'dsb-s', 'middle', 'style="font-size:9px"');
            });
            const sc = 440 / Math.max(mx, ideal * 1.15);
            s += T(40, 222, `pairs each reducer must process${K.comb ? ' (after combiner)' : ''}`, 'dsb-s');
            M.load.forEach((ld, r) => {
              const y = 234 + r * 40, dur = 2600 * ld / mx, fr = K.run ? clamp(el / dur) : 0, fin = K.run && fr >= 1;
              s += T(40, y + 21, 'R' + (r + 1), 'dsb-b') + `<rect x="74" y="${y + 4}" width="${ld * sc}" height="24" rx="5" fill="${NC[r]}" opacity=".25"/>` + `<rect x="74" y="${y + 4}" width="${ld * sc * fr}" height="24" rx="5" fill="${NC[r]}"/>`;
              s += T(80 + ld * sc, y + 21, ld + (fin ? (ld === mx && mx > ideal * 1.3 ? '  straggler' : '  ✓ idle') : ''), 'dsb-m' + (fin && ld === mx && mx > ideal * 1.3 ? ' dsb-bad' : ''));
            });
            const ix = 74 + ideal * sc; s += L(ix, 230, ix, 396, 'on dash') + T(ix, 410, 'ideal', 'dsb-s', 'middle');
            s += T(340, 436, `job time ≈ slowest reducer = ${mx} pairs vs ideal ${Math.round(ideal)}  (${(mx / ideal).toFixed(1)}× slower)`, 'dsb-b' + (mx / ideal > 1.6 ? ' dsb-bad' : ''), 'middle');
            api.svg(SVG(W, 448, s));
          };
          const lp = loop(api, dt => { el += dt; draw(); if (el > 2700) lp.stop(); });
          const rerun = () => { K.run = true; el = 0; lp.start(); };
          bar(api, sld('z', 'skew', 0, 2, K.z, 0.2, v => v.toFixed(1)) + btn('run', '▶ Run', true) + btn('comb', 'Combiner: ' + (K.comb ? 'ON' : 'OFF'), K.comb) + btn('salt', 'Salt "the": ' + (K.salt ? 'ON' : 'OFF'), K.salt), (b, e) => {
            if (b === 'z') { K.z = +e.value; K.run = false; lp.stop(); }
            if (b === 'run') rerun();
            if (b === 'comb' || b === 'salt') { K[b] = !K[b]; e.textContent = (b === 'comb' ? 'Combiner: ' : 'Salt "the": ') + (K[b] ? 'ON' : 'OFF'); e.classList.toggle('pri', K[b]); rerun(); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.sk.salt ? code('Salting a hot key (two rounds)', ['# round 1: spread "the" over 4 reducers', 'def map(_, text):', '    for w in text.split():', '        if w == "the":', '            w = "the#%d" % randrange(4)', '        emit(w, 1)', '', '# round 2: merge the#0..the#3 -> the', '#   (only 4 small pairs, cheap)'], 'py', [3, 4]) : code('Combiner = a local mini-reduce', ['# runs on each mapper, before the shuffle', 'def combine(word, counts):', '    emit(word, sum(counts))', '', '# before: the 1, the 1, the 1 ...', '# after:  the 87', '', '# reducer load: 1 pair per (mapper, word)'], 'py', st.sk.comb ? [1, 2, 5] : [4]),
        panel: st => { const K = st.sk, M = skewModel(K.z, K.comb, K.salt), mx = Math.max(...M.load); return { title: 'Shuffle load', rows: M.load.map((l, r) => ({ k: 'Reducer ' + (r + 1), v: l + ' pairs', hl: l === mx })).concat([{ k: 'Total shuffled', v: M.total + ' pairs' }, { k: 'Slowest / ideal', v: (mx / (M.total / 4)).toFixed(2) + '×' }]), foot: 'The combiner also shrinks the <b>shuffle</b>: fewer bytes cross the network.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'From MapReduce to Spark', tag: 'Play',
        body: `<p>MapReduce writes every job's output to disk, so an algorithm that loops (machine learning, PageRank) pays a full disk round trip per iteration. <b>Spark</b> (Matei Zaharia, Berkeley, RDD paper 2012) plans a whole <b>DAG of stages</b> and can keep data <b>in memory</b>. Stages break only at <b>shuffles</b>; everything between is pipelined.</p>
               <p>Run the job. Then click a partition to lose it: Spark rebuilds it from its <b>lineage</b>.</p>`,
        note: ['Narrow vs wide', 'A <b>narrow</b> dependency (map, filter) needs one parent partition, so a lost partition is cheap to recompute. A <b>wide</b> one (reduceByKey, join) needs all of them, which is why Spark keeps shuffle files on disk.'],
        scene(api) {
          const st = api.st, P = st.sp; const tm = timers(api);
          const RD = [['textFile', 72], ['flatMap', 168], ['map', 264], ['reduceByKey', 392], ['sortBy', 512]];
          const stat = {}; let flows = { a: false, b: false }, act = false, busy = false;
          const py = p => 64 + p * 46;
          const draw = () => {
            let s = R(36, 34, 268, 188, 'dash', 12) + R(352, 34, 80, 188, 'dash', 12) + R(472, 34, 80, 188, 'dash', 12);
            s += T(170, 238, 'Stage 1 · pipelined in one task', 'dsb-s', 'middle') + T(392, 238, 'Stage 2', 'dsb-s', 'middle') + T(512, 238, 'Stage 3', 'dsb-s', 'middle');
            s += T(328, 28, 'shuffle', 'dsb-s dsb-onf', 'middle') + T(452, 28, 'shuffle', 'dsb-s dsb-onf', 'middle');
            RD.forEach(([n, x], c) => { s += T(x, 54, n, 'dsb-s', 'middle', 'style="font-size:10px"'); if (c < 4) for (let p = 0; p < 3; p++) { if (c === 2 || c === 3) for (let q = 0; q < 3; q++) s += L(x + 17, py(p) + 16, RD[c + 1][1] - 17, py(q) + 16, (c === 2 ? flows.a : flows.b) ? 'flow' : 'thin'); else s += L(x + 17, py(p) + 16, RD[c + 1][1] - 19, py(p) + 16, '', 1); } });
            RD.forEach(([n, x], c) => { for (let p = 0; p < 3; p++) { const k = stat[c + ',' + p] || '', cls = k === 'done' ? 'teal' : k === 'run' ? 'hot' : k === 'lost' ? 'bad' : k === 'rec' ? 'on' : ''; s += `<g data-id="p${c},${p}">${R(x - 16, py(p), 32, 32, cls, 6)}${T(x, py(p) + 21, 'p' + p, k === 'done' || k === 'lost' ? 'dsb-w' : 'dsb-m', 'middle', 'style="font-size:10px"')}</g>`; } });
            s += L(530, 112, 584, 112, act ? 'on' : '', 1) + R(588, 90, 80, 44, act ? 'teal' : 'ink', 8) + T(628, 109, 'take(10)', 'dsb-w', 'middle', 'style="font-size:11px"') + T(628, 125, '→ driver', 'dsb-w', 'middle', 'style="font-size:10px"');
            // iteration comparison
            const u = 5, n = P.iters;
            s += T(40, 268, `an iterative job, ${n} iteration${n > 1 ? 's' : ''} (illustrative time units)`, 'dsb-s');
            const seg = (x, y, w, cls) => R(x, y, Math.max(0, w - 1.5), 26, cls, 3);
            let x = 140; s += T(40, 297, 'MapReduce', 'dsb-b');
            for (let i = 0; i < n; i++) { s += seg(x, 280, 4 * u, 'badsoft') + seg(x + 4 * u, 280, 2 * u, 'teal') + seg(x + 6 * u, 280, 4 * u, 'badsoft'); x += 10 * u; }
            s += T(x + 6, 297, 10 * n, 'dsb-m');
            x = 140; s += T(40, 343, 'Spark', 'dsb-b') + seg(x, 326, 4 * u, 'badsoft'); x += 4 * u;
            for (let i = 0; i < n; i++) { s += seg(x, 326, 2 * u, 'teal'); x += 2 * u; }
            s += T(x + 6, 343, 4 + 2 * n, 'dsb-m');
            s += R(140, 368, 14, 12, 'badsoft', 3) + T(160, 379, 'read / write HDFS', 'dsb-s') + R(300, 368, 14, 12, 'teal', 3) + T(320, 379, 'compute (data in memory)', 'dsb-s');
            s += T(340, 420, P.msg, 'dsb-b', 'middle');
            api.svg(SVG(W, 432, s));
          };
          const set = (c, p, v) => { stat[c + ',' + p] = v; draw(); };
          const run = () => {
            if (busy) return; busy = true; tm.clear(); Object.keys(stat).forEach(k => delete stat[k]); flows = { a: false, b: false }; act = false; P.msg = 'Stage 1: one task per partition runs textFile → flatMap → map'; draw(); api.refresh();
            let t = 0;
            for (let c = 0; c < 3; c++) { for (let p = 0; p < 3; p++) tm.after(t + p * 120, () => set(c, p, 'run')); t += 420; for (let p = 0; p < 3; p++) tm.after(t + p * 120, () => set(c, p, 'done')); }
            tm.after(t += 500, () => { flows.a = true; P.msg = 'Shuffle: map output is written to local shuffle files, then fetched'; draw(); api.refresh(); });
            tm.after(t += 1100, () => { flows.a = false; P.msg = 'Stage 2: reduceByKey sums each word'; for (let p = 0; p < 3; p++) set(3, p, 'done'); api.refresh(); });
            tm.after(t += 700, () => { flows.b = true; P.msg = 'Shuffle again: sortBy range-partitions by count'; draw(); api.refresh(); });
            tm.after(t += 1100, () => { flows.b = false; P.msg = 'Stage 3: sort'; for (let p = 0; p < 3; p++) set(4, p, 'done'); api.refresh(); });
            tm.after(t += 600, () => { act = true; busy = false; P.msg = 'Action take(10) returns the top words to the driver. Click a partition!'; draw(); api.refresh(); });
          };
          onClick(api, id => {
            if (busy || !stat['4,0']) { api.toast('Run the job first'); return; }
            const [c, p] = id.slice(1).split(',').map(Number); busy = true; tm.clear(); set(c, p, 'lost');
            if (c <= 2) {
              P.msg = `Lost map-side partition ${RD[c][0]}[p${p}]: replay its narrow lineage only`;
              for (let k = 0; k <= c; k++) { tm.after(500 + k * 450, () => set(k, p, 'rec')); tm.after(800 + k * 450, () => set(k, p, 'done')); }
              tm.after(900 + c * 450, () => { busy = false; P.msg = `Rebuilt ${RD[c][0]}[p${p}] from textFile[p${p}]: ${c + 1} step${c ? 's' : ''}, nothing else touched`; draw(); api.refresh(); });
            } else {
              P.msg = `Lost ${RD[c][0]}[p${p}]: wide dependency, so re-fetch from the saved shuffle files`;
              tm.after(400, () => { flows[c === 3 ? 'a' : 'b'] = true; set(c, p, 'rec'); });
              tm.after(1500, () => { flows.a = flows.b = false; set(c, p, 'done'); busy = false; P.msg = `Rebuilt ${RD[c][0]}[p${p}] by re-running one task over the shuffle files`; draw(); api.refresh(); });
            }
            draw(); api.refresh();
          });
          bar(api, btn('run', '▶ Run job', true) + sld('it', 'iterations', 1, 10, P.iters), (b, e) => { if (b === 'run') run(); if (b === 'it') { P.iters = +e.value; draw(); } api.refresh(); });
          draw();
        },
        code: st => code('Word count in PySpark', ['lines = sc.textFile("hdfs:///logs/*")', 'counts = (lines', '  .flatMap(lambda l: l.split())  # narrow', '  .map(lambda w: (w, 1))         # narrow', '  .reduceByKey(add))             # wide', 'counts.cache()   # keep in memory', 'top = (counts', '  .sortBy(lambda kv: -kv[1])     # wide', '  .take(10))                     # action', '', '# nothing runs until an action'], 'py', [4, 7, 8]),
        panel: st => ({ title: 'Iterative job', rows: [{ k: 'Iterations', v: st.sp.iters }, { k: 'MapReduce', sub: 'disk every iteration', v: 10 * st.sp.iters + ' units' }, { k: 'Spark', sub: 'load once, iterate in memory', v: 4 + 2 * st.sp.iters + ' units', hl: true }, { k: 'Speed-up', v: (10 * st.sp.iters / (4 + 2 * st.sp.iters)).toFixed(1) + '×' }], foot: 'The RDD paper reported Spark up to <b>20×</b> faster than Hadoop on iterative workloads.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Streams and windows', tag: 'Play',
        body: `<p>Batch jobs read a finished dataset. A <b>stream</b> never ends: clicks, payments and sensor readings keep arriving. To compute "clicks per 10 s" you cut the infinite stream into <b>windows</b>: <b>tumbling</b> (back to back), <b>sliding</b> (overlapping, so one event counts in several) or <b>session</b> (closed after a gap of silence).</p>
               <p>Click the timeline to add events (click a dot to remove it). Switch window types and press Play.</p>`,
        note: ['Where streams come from', 'Usually a partitioned log such as Kafka (see <a href="#/streams">Logs, Queues &amp; Exactly-Once</a>). Processors like Apache <b>Flink</b>, Kafka Streams and Spark Structured Streaming read it and keep window state.'],
        scene(api) {
          const st = api.st, V = st.win; let p = 65, play = false;
          if (!V.ev) { const r = rng(11); V.ev = Array.from({ length: 18 }, () => Math.round(r() * 118) / 2).sort((a, b) => a - b); }
          const X = t => 40 + t * 10;
          const wins = () => {
            const out = [], s = V.size;
            if (V.mode === 'tumb') for (let k = 0; k * s < 60; k++) out.push([k * s, k * s + s, 0]);
            else if (V.mode === 'slide') { const sl = s / 2; for (let a = -s + sl, k = 0; a < 60; a += sl, k++) out.push([a, a + s, k % 2]); }
            else { const e = V.ev.slice().sort((a, b) => a - b); let i = 0; while (i < e.length) { let j = i; while (j + 1 < e.length && e[j + 1] - e[j] <= V.gap) j++; out.push([e[i], e[j] + V.gap, 0]); i = j + 1; } }
            return out.map(([a, b, row]) => ({ a, b, row, n: V.ev.filter(t => t >= a && t < b).length }));
          };
          st.winList = wins;
          const draw = () => {
            const ws = wins(), sel = ws[V.sel];
            let s = T(40, 40, 'event stream (click to add an event)', 'dsb-s') + `<g data-id="lane">${R(40, 52, 600, 60, 'alt', 8)}</g>`;
            for (let t = 0; t <= 60; t += 5) s += L(X(t), 112, X(t), 118, 'ink') + T(X(t), 132, t + 's', 'dsb-s', 'middle', 'style="font-size:10px"');
            V.ev.forEach((t, i) => { const inS = sel && t >= sel.a && t < sel.b; s += `<g data-id="e${i}">${C(X(t), 82, inS ? 8 : 6, 'dsb-msg ' + (inS ? 'acc' : ''))}</g>`; });
            const rows = V.mode === 'slide' ? 2 : 1;
            ws.forEach((w, i) => {
              const a = Math.max(0, w.a), b = Math.min(60, w.b), y = 150 + w.row * 46, fired = p >= w.b;
              s += `<g data-id="w${i}">${R(X(a) + 1, y, (b - a) * 10 - 2, 38, i === V.sel ? 'on' : fired ? 'acc' : 'dash', 6)}${T((X(a) + X(b)) / 2, y + 24, fired || i === V.sel ? w.n : '…', 'dsb-b', 'middle')}</g>`;
            });
            if (p < 61) s += L(X(p), 46, X(p), 150 + rows * 46, 'on') + T(X(p), 44, 'now', 'dsb-s dsb-onf', 'middle');
            const y0 = 168 + rows * 46;
            s += T(40, y0 + 6, 'results emitted when each window closes:', 'dsb-s');
            ws.filter(w => p >= w.b).forEach((w, k) => { const x = 40 + (k % 6) * 100, y = y0 + 16 + Math.floor(k / 6) * 28; s += R(x, y, 94, 22, 'ghost', 5) + T(x + 47, y + 15, `[${w.a}, ${w.b}) → ${w.n}`, 'dsb-m', 'middle', 'style="font-size:10px"'); });
            api.svg(SVG(W, 420, s));
          };
          const lp = loop(api, dt => { p += dt * 0.007; if (p > 65) { p = 65; play = false; lp.stop(); } draw(); });
          onClick(api, (id, g, e) => {
            if (id === 'lane') { const t = Math.round((svgPt(api, e).x - 40) / 5) / 2; if (t >= 0 && t < 60) { V.ev.push(t); V.ev.sort((a, b) => a - b); } }
            else if (id[0] === 'e') V.ev.splice(+id.slice(1), 1);
            else if (id[0] === 'w') V.sel = V.sel === +id.slice(1) ? -1 : +id.slice(1);
            draw(); api.refresh();
          });
          const sizeLbl = () => V.mode === 'sess' ? sld('gap', 'gap', 1, 10, V.gap, 1, v => v + 's') : sld('size', 'size', 4, 20, V.size, 2, v => v + 's');
          const mk = () => bar(api, btn('tumb', 'Tumbling', V.mode === 'tumb') + btn('slide', 'Sliding', V.mode === 'slide') + btn('sess', 'Session', V.mode === 'sess') + sizeLbl() + btn('play', '▶ Play', true), (b, e) => {
            if (['tumb', 'slide', 'sess'].includes(b)) { V.mode = b; V.sel = -1; mk(); }
            if (b === 'size') { V.size = +e.value; V.sel = -1; }
            if (b === 'gap') { V.gap = +e.value; V.sel = -1; }
            if (b === 'play') { p = 0; play = true; lp.start(); }
            if (b === 'clr') { V.ev = []; V.sel = -1; }
            draw(); api.refresh();
          });
          mk(); draw();
        },
        code: st => { const s = st.win.size, m = st.win.mode; return code('Windows in Flink (Java)', ['clicks', '  .keyBy(c -> c.page)', ...(m === 'tumb' ? ['  .window(TumblingEventTimeWindows.of(', `      Duration.ofSeconds(${s})))`] : m === 'slide' ? ['  .window(SlidingEventTimeWindows.of(', `      Duration.ofSeconds(${s}),   // size`, `      Duration.ofSeconds(${s / 2})))  // slide`] : ['  .window(EventTimeSessionWindows.withGap(', `      Duration.ofSeconds(${st.win.gap})))`]), '  .sum("count");', '', '// state kept per (key, window)', '// until the window closes'], 'java', m === 'slide' ? [2, 3, 4] : [2, 3]); },
        panel: st => { const ws = st.winList ? st.winList() : []; return { title: { tumb: 'Tumbling', slide: 'Sliding', sess: 'Session' }[st.win.mode] + ' windows', rows: [{ k: 'Events', v: st.win.ev ? st.win.ev.length : 0 }, { k: 'Windows', v: ws.length }, { k: 'Counted events', sub: 'sum over windows', v: ws.reduce((a, w) => a + w.n, 0), hl: true }, { k: 'Busiest window', v: ws.length ? Math.max(...ws.map(w => w.n)) : 0 }], foot: 'Sliding windows count each event about size/slide times. Click a window to see its events.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Event time & watermarks', tag: 'Play',
        body: `<p>An event's <b>event time</b> (when it happened) differs from its <b>processing time</b> (when it reached us): a phone in a tunnel uploads its taps minutes late. Remember <a href="#/clocks">clocks</a>: you can't trust arrival order. So when is window [0,10) complete?</p>
               <p>A <b>watermark</b> says "I don't expect events older than <i>W</i> any more". Here W = newest event time seen − delay. A window fires when W passes its end; later stragglers are <b>late</b>. Play, then change the delay.</p>`,
        note: ['The trade-off', 'Small delay: fast but incomplete results. Big delay: complete but slow. Google\'s Dataflow model paper (Akidau et al., 2015), now Apache Beam, also lets late data <b>update</b> a result already emitted (Flink: <code>allowedLateness</code>).'],
        scene(api) {
          const st = api.st, Q = st.wm;
          const X = t => 40 + t * 7.4;
          const evs = () => { const r = rng(Q.seed); return Array.from({ length: 22 }, () => { const e = r() * 68, u = r(), d = u < 0.7 ? 0.5 + r() * 2 : u < 0.9 ? 3 + r() * 4 : 9 + r() * 9; return { e, a: e + d }; }).sort((a, b) => a.a - b.a); };
          const sim = (ev, D, p) => {
            const win = Array.from({ length: 7 }, (_, k) => ({ k, cnt: 0, fired: null, late: 0, truth: ev.filter(x => x.e >= k * 10 && x.e < k * 10 + 10).length })); let maxE = -Infinity, wm = -Infinity;
            const fire = at => win.forEach(w => { if (w.fired === null && wm >= (w.k + 1) * 10) { w.fired = at; w.out = w.cnt; } });
            ev.forEach(x => { x.late = false; x.seen = x.a <= p; if (!x.seen) return; const w = win[Math.floor(x.e / 10)]; if (w.fired !== null) { x.late = true; w.late++; } else w.cnt++; maxE = Math.max(maxE, x.e); wm = maxE - D; fire(x.a); });
            if (p >= 79) { wm = Infinity; fire(79); }
            return { win, wm };
          };
          st.wmSim = () => sim(evs(), Q.D, Q.p);
          const draw = () => {
            const ev = evs(), S = sim(ev, Q.D, Q.p);
            let s = T(40, 30, 'event time: when it happened', 'dsb-b');
            s += L(40, 70, 632, 70, 'ink');
            for (let t = 0; t <= 80; t += 10) s += L(X(t), 66, X(t), 74, 'ink') + T(X(t), 56, t + 's', 'dsb-s', 'middle', 'style="font-size:10px"');
            ev.forEach(x => { if (x.seen) s += L(X(x.e), 74, X(x.a), 278, x.late ? 'bad' : 'thin'); });
            S.win.forEach(w => { const x = X(w.k * 10) + 1, f = w.fired !== null; s += R(x, 84, 74 - 2, 40, f ? (w.out === w.truth ? 'acc' : 'badsoft') : 'alt', 6) + T(x + 36, 101, f ? 'sent ' + w.out : 'open ' + w.cnt, 'dsb-m', 'middle', 'style="font-size:11px"') + T(x + 36, 116, f ? (w.out === w.truth ? '✓ complete' : `true ${w.truth}`) : `[${w.k * 10},${w.k * 10 + 10})`, 'dsb-s', 'middle', 'style="font-size:10px"'); });
            ev.forEach(x => { s += x.seen ? C(X(x.e), 70, 5, 'dsb-msg ' + (x.late ? 'bad' : 'acc')) : C(X(x.e), 70, 4.5, 'dsb-n down'); if (x.seen) s += C(X(x.a), 282, 5, 'dsb-msg ' + (x.late ? 'bad' : 'soft')); });
            if (S.wm > -1e9) { const wx = S.wm === Infinity ? 632 : X(Math.max(0, S.wm)); s += L(wx, 44, wx, 132, 'on') + T(wx, 146, S.wm === Infinity ? 'watermark = ∞ (end of input)' : `watermark ${Math.max(0, S.wm).toFixed(1)}s`, 'dsb-s dsb-onf', wx > 540 ? 'end' : 'middle'); }
            s += T(40, 254, 'processing time: when it arrived', 'dsb-b') + T(632, 254, 'hollow dot = happened, not arrived yet', 'dsb-s', 'end');
            s += L(40, 282, 632, 282, 'ink');
            for (let t = 0; t <= 80; t += 10) s += L(X(t), 278, X(t), 286, 'ink') + T(X(t), 300, t + 's', 'dsb-s', 'middle', 'style="font-size:10px"');
            s += L(X(Q.p), 264, X(Q.p), 296, 'on') + T(X(Q.p), 316, 'now', 'dsb-s dsb-onf', 'middle');
            if (Q.pt) for (let k = 0; k < 8; k++) { const n = ev.filter(x => x.seen && x.a >= k * 10 && x.a < k * 10 + 10).length, tr = S.win[k] ? S.win[k].truth : 0; s += R(X(k * 10) + 1, 324, 72, 26, k < 7 && n !== tr ? 'badsoft' : 'ghost', 5) + T(X(k * 10) + 37, 341, k < 7 ? `${n} (true ${tr})` : n, 'dsb-s', 'middle', 'style="font-size:10px"'); }
            const lat = S.win.filter(w => w.fired !== null && w.fired < 79).map(w => w.fired - (w.k + 1) * 10), late = ev.filter(x => x.late).length;
            s += T(340, 376, Q.pt ? 'windows by arrival time (bottom): red = wrong answer' : `late events dropped: ${late} · avg wait after a window ends: ${lat.length ? (lat.reduce((a, b) => a + b, 0) / lat.length).toFixed(1) + ' s' : '–'}`, 'dsb-b' + (late && !Q.pt ? ' dsb-bad' : ''), 'middle');
            api.svg(SVG(W, 392, s));
          };
          const lp = loop(api, dt => { Q.p += dt * 0.008; if (Q.p >= 80) { Q.p = 80; lp.stop(); } draw(); if ((Q.fr = (Q.fr || 0) + 1) % 12 === 0) api.refresh(); });
          bar(api, btn('play', '▶ Play', true) + sld('D', 'delay', 0, 12, Q.D, 1, v => v + 's') + btn('pt', 'By arrival', Q.pt) + btn('new', '🔀 New'), (b, e) => {
            if (b === 'play') { Q.p = 0; lp.start(); }
            if (b === 'D') Q.D = +e.value;
            if (b === 'pt') { Q.pt = !Q.pt; e.classList.toggle('pri', Q.pt); }
            if (b === 'new') { Q.seed++; Q.p = 0; lp.start(); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('Watermarks in Flink (Java)', ['WatermarkStrategy', '  .<Click>forBoundedOutOfOrderness(', `      Duration.ofSeconds(${st.wm.D}))`, '  .withTimestampAssigner(', '      (c, ts) -> c.eventTime);', '', '// watermark = max event time - ' + st.wm.D + ' s', 'clicks.keyBy(c -> c.page)', '  .window(TumblingEventTimeWindows', '      .of(Duration.ofSeconds(10)))', '  .sum("count");  // late = dropped'], 'java', [1, 2, 6]),
        panel: st => { const S = st.wmSim ? st.wmSim() : { win: [] }; return { title: `delay ${st.wm.D} s`, rows: S.win.map(w => ({ k: `[${w.k * 10}, ${w.k * 10 + 10})`, sub: w.late ? w.late + ' late' : '', v: w.fired !== null ? `${w.out} / ${w.truth}` : 'open', hl: w.fired !== null && w.out !== w.truth })), foot: 'sent / true count. Highlighted rows were emitted before all their events had arrived.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Flink checkpoints: snapshots in motion', tag: 'Deep dive',
        body: `<p>How does a stream job that never stops survive a crash? Flink takes consistent <b>snapshots</b> while data keeps flowing, using a variant of <b>Chandy &amp; Lamport</b>'s 1985 distributed-snapshot algorithm. The coordinator injects a <b>barrier</b> into every source. Each operator saves its state once the barrier has arrived on <b>all</b> its inputs, holding back the input that got it first (<b>alignment</b>).</p>
               <p>Take a checkpoint, then crash. Try again with alignment off.</p>`,
        note: ['Recovery', 'On failure every operator reloads the last completed snapshot and the sources rewind to the saved Kafka offsets. State then reflects each record <b>exactly once</b>. End-to-end exactly-once also needs a transactional sink (see <a href="#/streams">Logs, Queues &amp; Exactly-Once</a>).'],
        scene(api) {
          const st = api.st; let K = st.ck;
          const PT = { s0: [118, 130], s1: [118, 300], c: [376, 215], k: [600, 215] };
          const seg = [[PT.s0, PT.c], [PT.s1, PT.c], [PT.c, PT.k]];
          const at = (ch, f) => { const [[x0, y0], [x1, y1]] = seg[ch]; const a = ch < 2 ? 60 : 62, b = ch < 2 ? 70 : 52; const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); const sx = x0 + dx / len * a, sy = y0 + dy / len * a, ex = x1 - dx / len * b, ey = y1 - dy / len * b; return [sx + (ex - sx) * f, sy + (ey - sy) * f]; };
          const inject = () => { K.n++; const n = K.n; K.pend[n] = { offs: [K.src[0].next, K.src[1].next] }; K.ch[0].push({ k: 'b', n, t0: K.t }); K.ch[1].push({ k: 'b', n, t0: K.t }); api.toast(`Checkpoint ${n}: barriers injected, sources saved offsets ${K.src[0].next} and ${K.src[1].next}`); };
          const handle = (ch, it) => {
            if (ch === 2) { const p = K.pend[it.n]; if (p && K.snapTotal[it.n] !== undefined) { K.done.push({ n: it.n, offs: p.offs, total: K.snapTotal[it.n] }); delete K.pend[it.n]; } return; }
            if (it.k === 'r') { K.total++; K.last[ch] = it.off; return; }
            const g = K.got[it.n] = K.got[it.n] || new Set(); g.add(ch);
            if (K.align) K.blocked[ch] = true;
            if (g.size === 2) { K.snapTotal[it.n] = K.total; K.blocked = [false, false]; K.ch[2].push({ k: 'b', n: it.n, t0: K.t }); }
          };
          const tick = dt => {
            K.t += dt; if (K.flash > 0) K.flash -= dt;
            K.src.forEach((s, i) => { s.acc += dt; while (s.acc >= s.every) { s.acc -= s.every; K.ch[i].push({ k: 'r', off: s.next++, t0: K.t }); } });
            K.ch.forEach((q, ch) => { while (q.length && !(ch < 2 && K.blocked[ch]) && K.t - q[0].t0 >= TRAV[ch]) handle(ch, q.shift()); });
          };
          const draw = () => {
            K = st.ck;
            let s = R(250, 10, 180, 44, 'ink', 10) + T(340, 30, 'checkpoint coordinator', 'dsb-wb', 'middle') + T(340, 46, 'JobManager', 'dsb-w', 'middle', 'style="font-size:10px"');
            seg.forEach((sg, ch) => { const [a] = [at(ch, 0)], b = at(ch, 1); s += L(a[0], a[1], b[0], b[1], ch < 2 && K.blocked[ch] ? 'on' : '', 1); });
            K.ch.forEach((q, ch) => { let prev = 2; q.forEach(it => { let f = Math.min((K.t - it.t0) / TRAV[ch], prev - 0.05); prev = f; f = Math.max(0, f); const [x, y] = at(ch, f); s += it.k === 'r' ? C(x, y, 5, 'dsb-msg ' + (ch ? 'blue' : '')) : `<g>${R(x - 4, y - 16, 8, 32, 'ink', 2)}${T(x, y - 20, it.n, 'dsb-b', 'middle', 'style="font-size:10px"')}</g>`; }); });
            [0, 1].forEach(i => { const [x, y] = PT['s' + i]; s += R(x - 70, y - 34, 128, 68, 'alt', 10) + T(x - 6, y - 12, 'source ' + (i + 1), 'dsb-b', 'middle') + T(x - 6, y + 6, 'Kafka partition ' + i, 'dsb-s', 'middle') + T(x - 6, y + 23, 'offset ' + K.src[i].next, 'dsb-m', 'middle'); });
            const [cx, cy] = PT.c; s += R(cx - 70, cy - 46, 140, 92, K.flash > 0 ? 'bad' : K.blocked.some(x => x) ? 'on' : 'acc', 12) + T(cx, cy - 22, 'count operator', 'dsb-b', 'middle') + T(cx, cy + 4, 'count = ' + K.total, 'dsb-h', 'middle') + T(cx, cy + 28, K.blocked.some(x => x) ? 'aligning: in ' + (K.blocked[0] ? '1' : '2') + ' held' : 'state', 'dsb-s', 'middle');
            const [kx, ky] = PT.k; s += R(kx - 50, ky - 30, 100, 60, 'alt', 10) + T(kx, ky - 4, 'sink', 'dsb-b', 'middle') + T(kx, ky + 14, 'acks barriers', 'dsb-s', 'middle');
            const exp = K.last[0] + 1 + K.last[1] + 1, dup = K.total - exp;
            s += T(376, 284, `records counted (distinct): ${exp}`, 'dsb-s', 'middle') + T(376, 300, dup ? `+${dup} counted twice!` : 'no duplicates ✓', 'dsb-b ' + (dup ? 'dsb-bad' : 'dsb-acc'), 'middle');
            s += T(40, 370, 'completed checkpoints (durable storage):', 'dsb-s');
            K.done.slice(-3).forEach((c, j) => { const x = 40 + j * 205; s += R(x, 380, 196, 34, 'ghost', 6) + T(x + 98, 395, `chk-${c.n} · offsets ${c.offs[0]}, ${c.offs[1]}`, 'dsb-m', 'middle', 'style="font-size:11px"') + T(x + 98, 409, `count = ${c.total}`, 'dsb-s', 'middle'); });
            if (!K.done.length) s += T(40, 400, 'none yet: a crash now restarts from zero', 'dsb-s');
            api.svg(SVG(W, 425, s));
          };
          const lp = loop(api, dt => { tick(dt); draw(); if ((K.fr = (K.fr || 0) + 1) % 12 === 0) api.refresh(); });
          bar(api, btn('chk', '📸 Checkpoint', true) + btn('crash', '💥 Crash & restore') + btn('al', 'Alignment: ' + (K.align ? 'ON' : 'OFF'), K.align) + btn('reset', 'Reset'), (b, e) => {
            if (b === 'chk') inject();
            if (b === 'crash') {
              const c = K.done[K.done.length - 1] || { n: 0, offs: [0, 0], total: 0 };
              K.ch = [[], [], []]; K.blocked = [false, false]; K.got = {}; K.pend = {}; K.src[0].next = c.offs[0]; K.src[1].next = c.offs[1]; K.src.forEach(s => s.acc = 0);
              K.total = c.total; K.last = [c.offs[0] - 1, c.offs[1] - 1]; K.flash = 600;
              api.toast(c.n ? `Restored chk-${c.n}: count ${c.total}, sources rewound to ${c.offs[0]} and ${c.offs[1]}` : 'No checkpoint yet: everything restarts from offset 0');
            }
            if (b === 'al') { K.align = !K.align; e.textContent = 'Alignment: ' + (K.align ? 'ON' : 'OFF'); e.classList.toggle('pri', K.align); }
            if (b === 'reset') { const al = K.align; st.ck = freshCk(); st.ck.align = al; K = st.ck; }
            draw(); api.refresh();
          });
          lp.start();
        },
        code: st => code('Flink checkpointing (Java)', ['env.enableCheckpointing(10_000); // 10 s', 'env.getCheckpointConfig()', '  .setCheckpointingMode(', st.ck.align ? '    CheckpointingMode.EXACTLY_ONCE);' : '    CheckpointingMode.AT_LEAST_ONCE);', '', '// operator, on barrier n from input i:', '//   block input i (if aligning)', '//   when barrier n seen on ALL inputs:', '//     snapshot state, forward barrier, unblock'], 'java', st.ck.align ? [3, 6, 7, 8] : [3, 7, 8]),
        panel: st => { const K = st.ck, exp = K.last[0] + K.last[1] + 2; return { title: 'Snapshot state', rows: [{ k: 'Count (operator state)', v: K.total }, { k: 'Distinct records counted', v: exp }, { k: 'Duplicates', v: K.total - exp, hl: K.total !== exp }, { k: 'Checkpoints done', v: K.done.length }, { k: 'Mode', v: K.align ? 'exactly-once' : 'at-least-once' }], foot: 'Without alignment, records that slipped past the first barrier land in the snapshot <b>and</b> get replayed after a restore.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p><b>MapReduce</b> splits a job into pure map and reduce tasks around a hash-partitioned <b>shuffle</b>; a master re-runs lost tasks. <b>Skew</b> makes one reducer a straggler. <b>Spark</b> plans a DAG and keeps data in memory. <b>Streams</b> compute over <b>windows</b> in event time, with <b>watermarks</b> deciding when to fire, and <b>barrier snapshots</b> for exactly-once state.</p>
               <p>Next unit, <b>In Production</b>: how do you test all this? With <a href="#/chaos">chaos engineering</a>.</p>`,
        scene(api) { wcScene(api, 'wc2'); },
        code: st => wcCode(st.wc2),
        panel: wcPanel('wc2'),
        quiz: [
          { q: 'A worker dies right after finishing two map tasks. What does the MapReduce master do?', o: ['Nothing: those tasks are done', 'Re-runs those map tasks too, because their output was on the dead worker\'s local disk', 'Restarts the whole job', 'Asks the reducers to skip those keys'], a: 1, why: 'Map output lives on the mapper\'s local disk, so it died with the machine. Pure tasks can safely run again.' },
          { q: 'Window [0,10) uses a watermark of "max event time − 5 s". When does it fire?', o: ['At processing time 10 s', 'When an event with event time ≥ 15 s has been seen', 'When the first event arrives', 'Never, streams are infinite'], a: 1, why: 'Watermark = 15 − 5 = 10 passes the window end. Events from [0,10) arriving after that are late.' },
          { q: 'Why does Flink align barriers at an operator with two inputs?', o: ['To make the job faster', 'So the snapshot contains exactly the records before the barrier on every input, a consistent cut', 'To compress the state', 'Because Kafka requires it'], a: 1, why: 'Without alignment, records after the barrier on the faster input enter the snapshot and are replayed again on recovery: at-least-once.' },
        ],
      },
    ],
  });
})();
