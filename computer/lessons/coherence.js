// Lesson · Multicore & Cache Coherence
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .co-t{fill:var(--ink);font:600 12px var(--sans)} svg .co-b{fill:var(--ink);font:800 14px var(--sans)} svg .co-h{fill:var(--ink);font:800 26px var(--mono)}
    svg .co-s{fill:var(--ink2);font:600 11px var(--mono)} svg .co-m{fill:var(--ink);font:700 12px var(--mono)} svg .co-w{fill:#fff;font:800 12px var(--mono)} svg .co-W{fill:#fff;font:800 22px var(--mono)}
    svg .co-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .co-card.act{stroke:var(--accent);stroke-width:2.5} svg .co-card.bad{stroke:var(--bad);stroke-width:2.5;fill:color-mix(in srgb,var(--bad) 10%,var(--panel))}
    svg .co-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .co-bus{fill:var(--panel2);stroke:var(--ink3);stroke-width:1.5}
    svg .co-ln{stroke:var(--ink3);stroke-width:2;fill:none} svg .co-ln.live{stroke:var(--on);stroke-width:3;stroke-dasharray:7 5;animation:flow .5s linear infinite}
    svg .co-btn rect{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .co-btn:hover rect{stroke:var(--accent);stroke-width:2} svg .co-btn text{fill:var(--ink);font:700 11px var(--sans)}
    svg .co-btn.w rect{fill:var(--accent-soft)} svg [data-id]{cursor:pointer}
    svg .co-flash{animation:coflash .7s} @keyframes coflash{0%{opacity:.2}50%{opacity:1}75%{opacity:.5}}
    svg .co-pk{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .co-pk.d{fill:var(--accent)} svg .co-pk.i{fill:var(--bad)}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const SC = { M: '#e0663e', E: '#3fa34d', S: '#4f86e8', I: '#8a8a90' };
  const SN = { M: 'Modified', E: 'Exclusive', S: 'Shared', I: 'Invalid' };
  const btn = (id, x, y, w, t, cls = '') => `<g class="co-btn ${cls}" data-id="${id}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="7"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle">${t}</text></g>`;
  // tiny rAF animator: frame(f) with f 0→1, then done()
  function anim(api, dur, frame, done) {
    let raf, t0 = performance.now(), dead = false;
    const go = () => { if (dead) return; const f = Math.min(1, (performance.now() - t0) / dur); frame(f); if (f < 1) raf = requestAnimationFrame(go); else done && done(); };
    go(); const stop = () => { dead = true; cancelAnimationFrame(raf); }; api.onLeave(stop); return stop;
  }
  const lerp = (a, b, f) => a + (b - a) * f;
  const along = (pts, f) => { // position along a polyline
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let d = f * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const g = seg[i] ? Math.min(1, d / seg[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], g), lerp(pts[i][1], pts[i + 1][1], g)]; } d -= seg[i]; }
    return pts[pts.length - 1];
  };

  // ---------- 1. two copies ----------
  const two0 = () => ({ coh: false, mem: 5, c: [{ v: null, ok: false }, { v: null, ok: false }], last: null, stale: false });
  function twoAct(t, k, op) {
    const me = t.c[k], other = t.c[1 - k];
    if (op === 'r') {
      if (me.v !== null && me.ok) { t.last = { k, op, txt: `Core ${k} reads x from its own L1: ${me.v}` }; }
      else {
        const src = t.coh && other.dirty ? other.v : t.mem;
        if (t.coh && other.dirty) { t.mem = other.v; other.dirty = false; }
        me.v = src; me.ok = true; me.dirty = false; t.last = { k, op, txt: `Core ${k} misses, fetches x = ${src}` };
      }
    } else {
      if (me.v === null || !me.ok) { me.v = t.coh && other.dirty ? other.v : t.mem; }
      me.v = me.v + 1; me.ok = true; me.dirty = true; t.w = k;
      if (t.coh && other.v !== null) { other.ok = false; t.last = { k, op, inv: 1 - k, txt: `Core ${k} writes x = ${me.v} and tells Core ${1 - k} to drop its copy` }; }
      else t.last = { k, op, txt: `Core ${k} writes x = ${me.v} in its own L1 only` };
    }
    t.stale = !t.coh && t.c.some(c => c.v !== null && c.ok) && t.c[0].v !== t.c[1].v && t.c[0].v !== null && t.c[1].v !== null;
  }
  function twoSVG(t, pk) {
    let s = '';
    [0, 1].forEach(k => {
      const x = k ? 400 : 60, c = t.c[k], act = t.last && t.last.k === k, inv = c.v !== null && !c.ok;
      const staleMe = t.stale && t.w !== k;
      s += `<rect class="co-card ${staleMe ? 'bad' : act ? 'act' : ''}" x="${x}" y="20" width="220" height="196" rx="14"/>`;
      s += `<text class="co-b" x="${x + 16}" y="46">Core ${k}</text><text class="co-s" x="${x + 204}" y="46" text-anchor="end">${k ? 'thread B' : 'thread A'}</text>`;
      s += `<rect class="co-slot" x="${x + 16}" y="60" width="188" height="70" rx="10"/><text class="co-s" x="${x + 28}" y="78">private L1 cache</text>`;
      s += c.v === null ? `<text class="co-t" x="${x + 110}" y="112" text-anchor="middle">empty</text>`
        : `<text class="co-h ${act || (t.last && t.last.inv === k) ? 'co-flash' : ''}" x="${x + 110}" y="116" text-anchor="middle" ${inv ? 'style="text-decoration:line-through;fill:var(--ink3)"' : staleMe ? 'style="fill:var(--bad)"' : ''}>x = ${c.v}</text>`;
      if (inv) s += `<text class="co-s" x="${x + 196}" y="78" text-anchor="end" style="fill:var(--bad)">invalidated</text>`;
      if (staleMe) s += `<text class="co-s" x="${x + 196}" y="78" text-anchor="end" style="fill:var(--bad)">STALE!</text>`;
      s += btn('r' + k, x + 16, 144, 90, 'Read x') + btn('w' + k, x + 114, 144, 90, 'x = x + 1', 'w');
      s += `<line class="co-ln ${pk && (pk.k === k) ? 'live' : ''}" x1="${x + 110}" y1="216" x2="${x + 110}" y2="262"/>`;
    });
    s += `<rect class="co-bus" x="60" y="262" width="560" height="26" rx="8"/><text class="co-s" x="340" y="279" text-anchor="middle">${t.coh ? 'shared bus · every cache snoops (listens to) it' : 'shared bus'}</text>`;
    s += `<line class="co-ln" x1="340" y1="288" x2="340" y2="318"/><rect class="co-card" x="240" y="318" width="200" height="64" rx="12"/><text class="co-s" x="256" y="338">RAM</text><text class="co-h" x="340" y="368" text-anchor="middle" style="font-size:20px">x = ${t.mem}</text>`;
    if (pk) { const [px, py] = pk.p; s += `<circle class="co-pk ${pk.cls || ''}" cx="${px}" cy="${py}" r="9"/>`; }
    s += `<text class="co-b" x="340" y="416" text-anchor="middle" style="fill:${t.stale ? 'var(--bad)' : 'var(--ink)'}">${t.stale ? 'The two cores disagree about x. That\'s a bug waiting to happen.' : t.last ? t.last.txt : 'Read x on both cores, then change it on one.'}</text>`;
    return SVG(680, 440, s);
  }

  // ---------- 2. MESI ----------
  const mesi0 = n => ({ n, L: Array.from({ length: n }, () => ({ s: 'I', v: 0 })), mem: 0, ver: 0, ev: null, log: [], msgs: 0 });
  function mesiDo(m, k, op) {
    const me = m.L[k], from = me.s, ev = { k, op, from, bus: null, flush: -1, tr: [], hit: false };
    const others = m.L.map((l, i) => i).filter(i => i !== k);
    if (op === 'r') {
      if (from !== 'I') { ev.hit = true; }
      else {
        ev.bus = 'BusRd'; m.msgs++;
        const own = others.find(i => m.L[i].s === 'M'); if (own !== undefined) { ev.flush = own; m.mem = m.L[own].v; }
        const holders = others.filter(i => m.L[i].s !== 'I');
        holders.forEach(i => { if (m.L[i].s !== 'S') ev.tr.push([i, m.L[i].s, 'S']); m.L[i].s = 'S'; });
        me.v = own !== undefined ? m.mem : holders.length ? m.L[holders[0]].v : m.mem;
        me.s = holders.length ? 'S' : 'E';
      }
    } else {
      if (from === 'M') ev.hit = true;
      else if (from === 'E') { ev.hit = true; me.s = 'M'; }
      else {
        ev.bus = from === 'S' ? 'BusUpgr' : 'BusRdX'; m.msgs++;
        const own = others.find(i => m.L[i].s === 'M'); if (own !== undefined) { ev.flush = own; m.mem = m.L[own].v; }
        if (from === 'I') me.v = own !== undefined ? m.L[own].v : (others.map(i => m.L[i]).find(l => l.s !== 'I') || { v: m.mem }).v;
        others.forEach(i => { if (m.L[i].s !== 'I') { ev.tr.push([i, m.L[i].s, 'I']); m.L[i].s = 'I'; } });
        me.s = 'M';
      }
      me.v = ++m.ver;
    }
    ev.to = me.s; m.ev = ev;
    const txt = ev.hit ? (op === 'r' ? `C${k} read: hit in ${from}` : from === 'E' ? `C${k} write: E→M silently, no bus traffic` : `C${k} write: hit in M`)
      : `C${k} ${op === 'r' ? 'read' : 'write'}: ${ev.bus}${ev.flush >= 0 ? `, C${ev.flush} flushes dirty data` : ''}${ev.tr.length ? ', ' + ev.tr.map(t => `C${t[0]} ${t[1]}→${t[2]}`).join(', ') : ''} · C${k} ${from}→${me.s}`;
    m.log.unshift(txt); m.log = m.log.slice(0, 3);
  }
  const mesiPos = (m, k) => { const w = 140, g = m.n === 2 ? 100 : 24, tot = m.n * w + (m.n - 1) * g, x0 = (680 - tot) / 2; return x0 + k * (w + g); };
  function mesiSVG(m, an) {
    let s = '';
    const ev = m.ev, f = an ? an.f : 1;
    for (let k = 0; k < m.n; k++) {
      const x = mesiPos(m, k), l = m.L[k], act = ev && ev.k === k;
      const touched = ev && (ev.tr.some(t => t[0] === k) || ev.flush === k) && f > 0.45;
      const showS = an && act && f < 0.85 ? ev.from : an && ev.tr.some(t => t[0] === k) && f < 0.55 ? ev.tr.find(t => t[0] === k)[1] : l.s;
      s += `<rect class="co-card ${act ? 'act' : ''} ${touched ? 'co-flash' : ''}" x="${x}" y="16" width="140" height="196" rx="14"/>`;
      s += `<text class="co-b" x="${x + 14}" y="40">Core ${k}</text><text class="co-s" x="${x + 126}" y="40" text-anchor="end">L1</text>`;
      s += `<rect x="${x + 14}" y="52" width="112" height="76" rx="10" fill="${SC[showS]}"/><text class="co-W" x="${x + 70}" y="88" text-anchor="middle" style="font-size:30px">${showS}</text>`;
      s += `<text class="co-w" x="${x + 70}" y="116" text-anchor="middle" style="font-size:11px">${SN[showS]}${showS !== 'I' ? ' · v' + l.v : ''}</text>`;
      s += btn('r' + k, x + 14, 140, 112, 'Read') + btn('w' + k, x + 14, 172, 112, 'Write', 'w');
      const live = an && (act || ev.tr.some(t => t[0] === k) || ev.flush === k || (ev.bus && !act));
      s += `<line class="co-ln ${live && ev.bus ? 'live' : ''}" x1="${x + 70}" y1="212" x2="${x + 70}" y2="250"/>`;
    }
    s += `<rect class="co-bus" x="24" y="250" width="632" height="28" rx="8"/><text class="co-s" x="340" y="268" text-anchor="middle">${an && ev.bus ? ev.bus + ' broadcast · every cache snoops it' : 'snooping bus'}</text>`;
    s += `<line class="co-ln ${an && ev.flush >= 0 ? 'live' : ''}" x1="340" y1="278" x2="340" y2="304"/><rect class="co-card" x="250" y="304" width="180" height="54" rx="12"/><text class="co-s" x="264" y="322">RAM · line X</text><text class="co-m" x="340" y="345" text-anchor="middle" style="font-size:15px">v${m.mem}${m.L.some(l => l.s === 'M') ? '  (stale)' : ''}</text>`;
    if (an && ev.bus) { // packets: request down to bus then fan out; flush data back
      const rx = mesiPos(m, ev.k) + 70;
      if (f < 0.4) { const [px, py] = along([[rx, 212], [rx, 264]], f / 0.4); s += `<circle class="co-pk ${ev.bus === 'BusRd' ? '' : 'i'}" cx="${px}" cy="${py}" r="8"/>`; }
      else if (f < 0.7) { for (let k = 0; k < m.n; k++) if (k !== ev.k) { const ox = mesiPos(m, k) + 70, [px, py] = along([[rx, 264], [ox, 264], [ox, 212]], (f - 0.4) / 0.3); s += `<circle class="co-pk ${ev.bus === 'BusRd' ? '' : 'i'}" cx="${px}" cy="${py}" r="7"/>`; } }
      else if (ev.bus !== 'BusUpgr') { const sx = ev.flush >= 0 ? mesiPos(m, ev.flush) + 70 : 340, sy = ev.flush >= 0 ? 212 : 304, [px, py] = along([[sx, sy], [sx, 264], [rx, 264], [rx, 212]], (f - 0.7) / 0.3); s += `<circle class="co-pk d" cx="${px}" cy="${py}" r="8"/>`; }
    }
    s += `<text class="co-s" x="24" y="386">EVENTS (newest first)</text>`;
    m.log.forEach((t, i) => s += `<text class="co-m" x="24" y="${406 + i * 20}" ${i ? 'opacity=".55"' : ''}>${t}</text>`);
    if (!m.log.length) s += `<text class="co-t" x="24" y="406">Click Read or Write on any core. Watch the bus and the other caches.</text>`;
    return SVG(680, 470, s);
  }
  const mesiCode = m => {
    const ev = m.ev, row = !ev ? -1 : { M: 3, E: 4, S: 5, I: 6 }[ev.from];
    const snoop = ev && ev.tr.length ? { M: 9, E: 10, S: 11 }[ev.tr[0][1]] : -1;
    return { title: 'MESI rules, per cache line', lines: [C('// my own core asks:'), '<b>state</b>  <b>my read</b>            <b>my write</b>',
      C('-----  -------            --------'),
      `${K('M')}      hit                hit`, `${K('E')}      hit                hit, silently → M`, `${K('S')}      hit                ${N('BusUpgr')} → M`, `${K('I')}      ${N('BusRd')} → E or S     ${N('BusRdX')} → M`,
      '', C('// I snoop another core on the bus:'), `${K('M')}      BusRd: flush → S   BusRdX: flush → I`, `${K('E')}      BusRd: → S         BusRdX: → I`, `${K('S')}      BusRd: stay S      BusRdX/Upgr: → I`],
      hl: [row, snoop].filter(x => x >= 0) };
  };

  // ---------- 3. false sharing ----------
  const fs0 = () => ({ pad: 0, run: false, t: 0, cnt: [0, 0], own: 0, phase: 0, fly: 0, xfer: 0, goal: 600 });
  const W = 6, F = 30; // work ticks before the other core's request lands, ticks the line spends in flight
  function fsTick(f) {
    if (f.cnt[0] >= f.goal && f.cnt[1] >= f.goal) return;
    f.t++;
    const same = f.pad < 56;
    if (!same) { f.cnt = f.cnt.map(c => Math.min(f.goal, c + 1)); return; }
    if (f.fly > 0) { if (--f.fly === 0) { f.own = 1 - f.own; f.phase = 0; } return; }
    if (f.cnt[f.own] < f.goal) f.cnt[f.own]++;
    if (++f.phase >= W || f.cnt[f.own] >= f.goal) { if (f.cnt[1 - f.own] < f.goal) { f.fly = F; f.xfer++; } else f.phase = 0; }
  }
  function fsSVG(f) {
    let s = '';
    const same = f.pad < 56, bslot = 1 + f.pad / 8;
    [0, 1].forEach(k => {
      const x = k ? 420 : 40, has = !same || (f.fly === 0 && f.own === k);
      s += `<rect class="co-card ${has && f.run ? 'act' : ''}" x="${x}" y="16" width="220" height="118" rx="14"/><text class="co-b" x="${x + 16}" y="42">Core ${k}</text><text class="co-s" x="${x + 204}" y="42" text-anchor="end">${k ? 'b++ forever' : 'a++ forever'}</text>`;
      s += `<text class="co-h" x="${x + 110}" y="84" text-anchor="middle">${k ? 'b' : 'a'} = ${f.cnt[k]}</text>`;
      s += `<rect class="co-slot" x="${x + 16}" y="100" width="188" height="16" rx="5"/><rect x="${x + 16}" y="100" width="${188 * f.cnt[k] / f.goal}" height="16" rx="5" fill="${k ? '#d1497a' : '#4f86e8'}"/>`;
      s += `<text class="co-s" x="${x + 110}" y="${150}" text-anchor="middle">${!same ? 'owns its own line ✓' : has ? 'holds the line (M)' : f.fly && f.own === k ? 'line stolen: stalled' : 'waiting for the line…'}</text>`;
    });
    // flying line token
    if (same && f.fly > 0) { const g = 1 - f.fly / F, from = f.own ? 530 : 150, to = f.own ? 150 : 530, px = lerp(from, to, g), py = 186 - Math.sin(g * Math.PI) * 12;
      s += `<rect x="${px - 34}" y="${py - 12}" width="68" height="24" rx="7" fill="var(--on)" stroke="var(--ink)" stroke-width="1.5"/><text class="co-m" x="${px}" y="${py + 4}" text-anchor="middle">line 0</text>`; }
    // memory: 2 lines x 8 slots of 8 bytes
    const x0 = 40, y0 = 238, cw = 70;
    s += `<text class="co-s" x="${x0}" y="${y0 - 10}">MEMORY · each row is one 64-byte cache line · each box is 8 bytes</text>`;
    for (let r = 0; r < 2; r++) {
      s += `<rect class="co-bus" x="${x0 - 6}" y="${y0 + r * 56 - 4}" width="${8 * cw + 12}" height="48" rx="9" ${same && r === 0 ? 'style="stroke:var(--bad);stroke-width:2.5"' : ''}/>`;
      for (let c = 0; c < 8; c++) {
        const i = r * 8 + c, isA = i === 0, isB = i === bslot, isP = i > 0 && i < bslot;
        s += `<rect class="co-slot" x="${x0 + c * cw + 2}" y="${y0 + r * 56}" width="${cw - 4}" height="40" rx="6" ${isA ? 'style="fill:#4f86e8"' : isB ? 'style="fill:#d1497a"' : isP ? 'style="fill:var(--panel)" stroke-dasharray="4 3"' : ''}/>`;
        s += `<text class="${isA || isB ? 'co-w' : 'co-s'}" x="${x0 + c * cw + cw / 2}" y="${y0 + r * 56 + 25}" text-anchor="middle">${isA ? 'a' : isB ? 'b' : isP ? 'pad' : '·'}</text>`;
      }
      s += `<text class="co-s" x="${x0 + 8 * cw + 14}" y="${y0 + r * 56 + 25}">line ${r}</text>`;
    }
    const tp = f.t ? (f.cnt[0] + f.cnt[1]) / f.t : 0;
    s += `<text class="co-b" x="340" y="${y0 + 140}" text-anchor="middle" style="fill:${same ? 'var(--bad)' : 'var(--accent)'}">${same ? `a and b share line 0: it ping-pongs (${f.xfer} transfers)` : 'a and b live on different lines: no fighting'}</text>`;
    s += `<text class="co-t" x="340" y="${y0 + 162}" text-anchor="middle">${f.t ? `time: ${f.t} ticks · ${tp.toFixed(2)} increments per tick${same ? ` · about ${(2 / Math.max(tp, 0.01)).toFixed(0)}× slower than padded` : ''}` : 'Press Run.'}</text>`;
    return SVG(680, 440, s);
  }

  // ---------- 4. store buffers ----------
  const PROG = fence => [[['st', 'x'], ...(fence ? [['mf']] : []), ['ld', 'y', 'r1']], [['st', 'y'], ...(fence ? [['mf']] : []), ['ld', 'x', 'r2']]];
  const sb0 = (fence = false, hist) => ({ fence, pc: [0, 0], sb: [[], []], mem: { x: 0, y: 0 }, r: { r1: null, r2: null }, hist: hist || { '00': 0, '01': 0, '10': 0, '11': 0 }, runs: 0, last: null });
  function sbStep(b, k) {
    const P = PROG(b.fence)[k]; if (b.pc[k] >= P.length) return false;
    const ins = P[b.pc[k]];
    if (ins[0] === 'st') b.sb[k].push(ins[1]);
    else if (ins[0] === 'mf') { while (b.sb[k].length) b.mem[b.sb[k].shift()] = 1; }
    else b.r[ins[2]] = b.sb[k].includes(ins[1]) ? 1 : b.mem[ins[1]];
    b.pc[k]++; b.last = k; return true;
  }
  const sbDrain = (b, k) => { if (!b.sb[k].length) return false; b.mem[b.sb[k].shift()] = 1; return true; };
  const sbDone = b => b.pc[0] >= PROG(b.fence)[0].length && b.pc[1] >= PROG(b.fence)[1].length;
  function sbRandom(b) {
    const t = sb0(b.fence);
    while (!sbDone(t) || t.sb[0].length || t.sb[1].length) {
      const opts = []; [0, 1].forEach(k => { if (t.pc[k] < PROG(t.fence)[k].length) opts.push(['s', k]); if (t.sb[k].length) opts.push(['d', k]); });
      // drains are slow in real hardware: weight steps higher
      const pool = opts.flatMap(o => o[0] === 's' ? [o, o, o] : [o]); const o = pool[Math.floor(Math.random() * pool.length)];
      o[0] === 's' ? sbStep(t, o[1]) : sbDrain(t, o[1]);
    }
    return '' + t.r.r1 + t.r.r2;
  }
  const INSN = (ins, k) => ins[0] === 'st' ? `${ins[1]} = 1` : ins[0] === 'mf' ? 'mfence' : `${ins[2]} = ${ins[1]}`;
  function sbSVG(b) {
    let s = '';
    [0, 1].forEach(k => {
      const x = k ? 380 : 40, P = PROG(b.fence)[k];
      s += `<g data-id="s${k}"><rect class="co-card ${b.last === k ? 'act' : ''}" x="${x}" y="16" width="260" height="${44 + P.length * 30}" rx="14"/><text class="co-b" x="${x + 16}" y="40">Core ${k}</text><text class="co-s" x="${x + 244}" y="40" text-anchor="end">${b.pc[k] >= P.length ? 'done ✓' : 'click to step ▶'}</text>`;
      P.forEach((ins, i) => { const y = 52 + i * 30, nx = b.pc[k] === i, dn = b.pc[k] > i;
        if (nx) s += `<rect x="${x + 10}" y="${y}" width="240" height="26" rx="6" style="fill:var(--accent-soft)"/>`;
        s += `<text class="co-m" x="${x + 20}" y="${y + 18}" ${dn ? 'opacity=".45"' : ''} ${ins[0] === 'mf' ? 'style="fill:var(--accent)"' : ''}>${nx ? '▶ ' : dn ? '✓ ' : '  '}${INSN(ins, k)}</text>`; });
      s += `</g>`;
      const sy = 150;
      s += `<g data-id="d${k}"><rect class="co-slot" x="${x}" y="${sy}" width="260" height="54" rx="10" ${b.sb[k].length ? 'style="stroke:var(--on);stroke-width:2.5"' : ''}/><text class="co-s" x="${x + 12}" y="${sy + 18}">store buffer${b.sb[k].length ? ' · click to drain ▼' : ' (empty)'}</text>`;
      b.sb[k].forEach((v, i) => s += `<rect x="${x + 12 + i * 70}" y="${sy + 26}" width="62" height="22" rx="6" fill="var(--on)"/><text class="co-m" x="${x + 43 + i * 70}" y="${sy + 41}" text-anchor="middle">${v} = 1</text>`);
      s += `</g><line class="co-ln ${b.sb[k].length ? 'live' : ''}" x1="${x + 130}" y1="${sy + 54}" x2="${x + 130}" y2="234"/>`;
    });
    s += `<rect class="co-card" x="140" y="234" width="400" height="58" rx="12"/><text class="co-s" x="156" y="254">shared memory (what every core sees)</text>`;
    s += `<text class="co-m" x="250" y="280" text-anchor="middle" style="font-size:16px">x = ${b.mem.x}</text><text class="co-m" x="430" y="280" text-anchor="middle" style="font-size:16px">y = ${b.mem.y}</text>`;
    const done = sbDone(b), weird = done && b.r.r1 === 0 && b.r.r2 === 0;
    s += `<text class="co-b" x="340" y="322" text-anchor="middle" style="fill:${weird ? 'var(--bad)' : 'var(--ink)'}">r1 = ${b.r.r1 ?? '?'} · r2 = ${b.r.r2 ?? '?'}${weird ? '  ← both 0! Each core missed the other\'s store.' : ''}</text>`;
    // histogram
    const tot = Object.values(b.hist).reduce((a, c) => a + c, 0) || 1, keys = ['00', '01', '10', '11'];
    s += `<text class="co-s" x="40" y="352">${b.runs ? `${b.runs} RANDOM RUNS${b.fence ? ' WITH mfence' : ''}: (r1, r2) outcomes · toy timing, real chips hit (0, 0) less often` : 'Use "Run 1,000 random" to let the hardware pick the timing.'}</text>`;
    keys.forEach((kk, i) => { const x = 40 + i * 152, w = 140 * b.hist[kk] / tot;
      s += `<rect class="co-slot" x="${x}" y="362" width="140" height="22" rx="6"/><rect x="${x}" y="362" width="${w}" height="22" rx="6" fill="${kk === '00' ? 'var(--bad)' : 'var(--accent)'}"/><text class="co-m" x="${x}" y="402">(${kk[0]}, ${kk[1]}): ${b.hist[kk]}</text>`; });
    return SVG(680, 420, s);
  }

  // ---------- 5. directory / NUMA ----------
  const dir0 = () => ({ mode: 'dir', op: 'w', sh: new Set([2, 9, 13]), owner: -1, msgs: 0, last: null, ops: 0 });
  const corePos = k => { const node = k >> 3, i = k & 7; return [node ? 400 : 40, 56].map((v, j) => j ? v + Math.floor(i / 4) * 64 : v + (i % 4) * 60); };
  const HOME = [255, 250]; // home directory sits on node 0
  function dirDo(d, k) {
    const ev = { k, op: d.op, targets: [], home: d.mode === 'dir' };
    const others = [...Array(16).keys()].filter(i => i !== k);
    if (d.mode === 'snoop') { ev.targets = others; ev.n = 15 + (d.op === 'w' ? 0 : 0); }
    else {
      const holders = d.owner >= 0 ? [d.owner] : [...d.sh];
      ev.targets = d.op === 'w' ? holders.filter(i => i !== k) : (d.owner >= 0 && d.owner !== k ? [d.owner] : []);
      ev.n = 1 + ev.targets.length * 2 + 1; // request + invalidate/ack pairs + reply
    }
    if (d.op === 'w') { d.sh = new Set(); d.owner = k; } else { if (d.owner >= 0) d.sh.add(d.owner); d.owner = -1; d.sh.add(k); }
    d.msgs += ev.n; d.ops++; d.last = ev; return ev;
  }
  function dirSVG(d, f) {
    let s = '';
    [0, 1].forEach(n => {
      const x = n ? 384 : 24;
      s += `<rect class="co-bus" x="${x}" y="20" width="272" height="168" rx="14"/><text class="co-s" x="${x + 12}" y="40">NUMA node ${n} · socket ${n}</text>`;
      s += `<rect class="co-card" x="${x + 24}" y="206" width="224" height="${n ? 50 : 76}" rx="12"/><text class="co-s" x="${x + 36}" y="226">local DRAM (node ${n})</text>`;
      s += `<text class="co-t" x="${x + 36}" y="246">${n ? 'not this line\'s home' : 'home of line X'}</text>`;
    });
    // directory entry on node 0
    const bits = [...Array(16).keys()].map(i => d.owner === i || d.sh.has(i) ? 1 : 0).join('');
    s += `<text class="co-m" x="60" y="272" ${d.mode === 'dir' ? '' : 'opacity=".35"'}>dir: ${d.owner >= 0 ? 'M' : 'S'} ${bits}</text>`;
    s += `<line class="co-ln" x1="340" y1="104" x2="384" y2="104" style="stroke-width:5"/><line class="co-ln" x1="296" y1="104" x2="340" y2="104" style="stroke-width:5"/><text class="co-s" x="340" y="96" text-anchor="middle">link</text>`;
    for (let k = 0; k < 16; k++) {
      const [x, y] = corePos(k), m = d.owner === k ? 'M' : d.sh.has(k) ? 'S' : 'I', req = d.last && d.last.k === k, tgt = d.last && d.last.targets.includes(k) && f > 0.5;
      s += `<g data-id="c${k}"><rect x="${x + 4}" y="${y}" width="50" height="50" rx="9" fill="${SC[m]}" ${req ? 'stroke="var(--ink)" stroke-width="3"' : ''} class="${tgt ? 'co-flash' : ''}"/><text class="co-w" x="${x + 29}" y="${y + 21}" text-anchor="middle">C${k}</text><text class="co-w" x="${x + 29}" y="${y + 39}" text-anchor="middle" style="font-size:14px">${m}</text></g>`;
    }
    if (d.last && f < 1) {
      const [rx, ry] = corePos(d.last.k).map((v, j) => v + (j ? 25 : 29));
      if (!d.last.home) d.last.targets.forEach(t => { const [tx, ty] = corePos(t).map((v, j) => v + (j ? 25 : 29)); s += `<circle class="co-pk i" cx="${lerp(rx, tx, f)}" cy="${lerp(ry, ty, f)}" r="5"/>`; });
      else if (f < 0.5) { const g = f / 0.5; s += `<circle class="co-pk" cx="${lerp(rx, HOME[0], g)}" cy="${lerp(ry, HOME[1], g)}" r="7"/>`; }
      else { const g = (f - 0.5) / 0.5; d.last.targets.forEach(t => { const [tx, ty] = corePos(t).map((v, j) => v + (j ? 25 : 29)); s += `<circle class="co-pk i" cx="${lerp(HOME[0], tx, g)}" cy="${lerp(HOME[1], ty, g)}" r="7"/>`; });
        s += `<circle class="co-pk d" cx="${lerp(HOME[0], rx, g)}" cy="${lerp(HOME[1], ry, g)}" r="7"/>`; }
    }
    const remote = d.last && d.last.k >= 8;
    s += `<text class="co-b" x="340" y="306" text-anchor="middle" dy="6">${d.last ? `C${d.last.k} ${d.last.op === 'w' ? 'writes' : 'reads'}: ${d.last.n} messages${d.last.home ? ` (ask home, ${d.last.targets.length ? 'poke ' + d.last.targets.length + ' sharer' + (d.last.targets.length > 1 ? 's' : '') : 'no one else to poke'})` : ' (shout to all 15)'}` : 'Click any core.'}</text>`;
    s += `<text class="co-t" x="340" y="334" text-anchor="middle">${d.last ? (remote ? 'Node 1 core, home on node 0: a remote access, ≈ 140 ns instead of ≈ 90 ns' : 'Node 0 core, home on node 0: a local access, ≈ 90 ns') : 'Grey = Invalid, blue = Shared, orange = Modified.'}</text>`;
    s += `<text class="co-s" x="340" y="356" text-anchor="middle">total messages so far: ${d.msgs} in ${d.ops} operations</text>`;
    return SVG(680, 370, s);
  }

  // ---------- 6. state diagram ----------
  const NODE = { M: [340, 60], E: [560, 200], S: [120, 200], I: [340, 330] };
  const EDGE = { // [state, event] -> [next, label]
    'I|PrRd|1': ['S', 'PrRd / BusRd (others have it)'], 'I|PrRd|0': ['E', 'PrRd / BusRd (no one else)'], 'I|PrWr': ['M', 'PrWr / BusRdX'],
    'S|PrRd': ['S', 'PrRd: hit'], 'S|PrWr': ['M', 'PrWr / BusUpgr'], 'S|BusRd': ['S', 'snoop BusRd: stay'], 'S|BusRdX': ['I', 'snoop BusRdX: drop it'],
    'E|PrRd': ['E', 'PrRd: hit'], 'E|PrWr': ['M', 'PrWr: silent upgrade'], 'E|BusRd': ['S', 'snoop BusRd: share'], 'E|BusRdX': ['I', 'snoop BusRdX: drop it'],
    'M|PrRd': ['M', 'PrRd: hit'], 'M|PrWr': ['M', 'PrWr: hit'], 'M|BusRd': ['S', 'snoop BusRd: flush, share'], 'M|BusRdX': ['I', 'snoop BusRdX: flush, drop'],
    'I|BusRd': ['I', 'not mine: ignore'], 'I|BusRdX': ['I', 'not mine: ignore'],
  };
  function diagSVG(g, f) {
    let s = '';
    const pairs = [['I', 'S'], ['I', 'E'], ['I', 'M'], ['S', 'M'], ['E', 'M'], ['E', 'S'], ['M', 'S']];
    pairs.forEach(([a, b]) => { const [x1, y1] = NODE[a], [x2, y2] = NODE[b]; s += `<line class="co-ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" opacity=".5"/>`; });
    if (g.prev && g.prev !== g.s) { const [x1, y1] = NODE[g.prev], [x2, y2] = NODE[g.s]; s += `<line class="co-ln live" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (f < 1) s += `<circle class="co-pk" cx="${lerp(x1, x2, f)}" cy="${lerp(y1, y2, f)}" r="9"/>`; }
    Object.entries(NODE).forEach(([k, [x, y]]) => { const cur = (f >= 1 || !g.prev ? g.s : g.prev) === k;
      s += `<circle cx="${x}" cy="${y}" r="${cur ? 44 : 38}" fill="${SC[k]}" ${cur ? 'stroke="var(--ink)" stroke-width="4"' : 'opacity=".55"'}/><text class="co-W" x="${x}" y="${y + 2}" text-anchor="middle">${k}</text><text class="co-w" x="${x}" y="${y + 20}" text-anchor="middle" style="font-size:10px">${SN[k]}</text>`; });
    s += `<text class="co-b" x="340" y="400" text-anchor="middle">${g.lbl || 'One cache line in one core. Fire events below.'}</text>`;
    return SVG(680, 420, s);
  }

  Course.register({
    id: 'coherence',
    state: () => ({ two: two0(), m: mesi0(2), fs: fs0(), sb: sb0(), dir: dir0(), g: { s: 'I', prev: null, lbl: '', others: 1 } }),
    steps: [
      {
        title: 'Two cores, two copies', tag: 'Story',
        body: `<p>Remember <a href="#/modern">Many cores</a> and <a href="#/cache">Caches</a>? Each core has its <b>own private L1</b>. So when two threads use the same variable, there can be <b>two copies</b> of it.</p>
               <p>Read <code>x</code> on both cores, then add 1 on one of them. With coherence off, who is right?</p>`,
        note: ['Why it matters', 'Without <b>cache coherence</b>, every multithreaded program would see random old values. Hardware guarantees that all cores agree on each memory location.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = pk => api.svg(twoSVG(st.two, pk));
          const ov = api.overlay(`<button class="sbtn ${st.two.coh ? 'pri' : ''}" data-a="coh">Coherence: ${st.two.coh ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'coh') { st.two.coh = !st.two.coh; b.classList.toggle('pri', st.two.coh); b.textContent = 'Coherence: ' + (st.two.coh ? 'ON' : 'OFF'); }
            const coh = st.two.coh; st.two = two0(); st.two.coh = coh; draw(); api.refresh(); });
          onId(api, id => {
            const k = +id[1], op = id[0]; stop && stop();
                        twoAct(st.two, k, op);
            const x = (k ? 400 : 60) + 110, needBus = op === 'w' ? st.two.last.inv !== undefined : st.two.last.txt.includes('misses');
            if (needBus && st.two.coh) { const ox = (k ? 60 : 400) + 110, path = op === 'w' ? [[x, 216], [x, 275], [ox, 275], [ox, 216]] : [[x, 216], [x, 275], [340, 275], [340, 318]];
              stop = anim(api, 650, fr => draw({ k, p: along(path, fr), cls: op === 'w' ? 'i' : '' }), () => { draw(); if (st.two.last.inv !== undefined) api.toast('Invalidate! The other copy is dropped, so nobody can read a stale x.'); }); }
            else draw();
            if (st.two.stale) api.toast('Stale data: one core still sees the old x.');
            api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'Two threads, one variable (C)', lines: [K('int') + ' x = ' + N(5) + ';            ' + C('// shared'), '', C('// thread A on core 0'), 'x = x + ' + N(1) + ';', '', C('// thread B on core 1'), 'printf(' + '"%d"' + ', x);   ' + C(`// sees ${st.two.c[1].v ?? '?'}`)], hl: st.two.last ? [st.two.last.k ? 6 : 3] : [] }),
        panel: st => ({ title: 'Who sees what', rows: [{ k: 'Core 0 L1', v: st.two.c[0].v === null ? '–' : st.two.c[0].ok ? 'x = ' + st.two.c[0].v : 'invalid' }, { k: 'Core 1 L1', v: st.two.c[1].v === null ? '–' : st.two.c[1].ok ? 'x = ' + st.two.c[1].v : 'invalid' }, { k: 'RAM', v: 'x = ' + st.two.mem }, { k: 'Agree?', v: st.two.stale ? 'NO' : 'yes', hl: st.two.stale }], foot: 'Caches are <b>write-back</b>: a write stays in L1 until the line is evicted, so RAM is often out of date too.' }),
      },
      {
        title: 'MESI: four states per line', tag: 'Play',
        body: `<p>Real CPUs tag every cache line with a state: <b>M</b>odified (mine, dirty), <b>E</b>xclusive (mine, clean), <b>S</b>hared (read-only copy), <b>I</b>nvalid. That's the <b>MESI protocol</b>.</p>
               <p>Every cache <b>snoops</b> the bus. A write first broadcasts an invalidate, so only one core can ever hold a line in M.</p>`,
        note: ['Try', 'Read on core 0 (gets E), then read on core 1 (both drop to S), then write on core 1. Then write on core 0: watch the dirty data get flushed. Intel uses a variant called MESIF, AMD uses MOESI.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = an => api.svg(mesiSVG(st.m, an));
          const ov = api.overlay(`<button class="sbtn ${st.m.n === 2 ? 'pri' : ''}" data-n="2">2 cores</button><button class="sbtn ${st.m.n === 4 ? 'pri' : ''}" data-n="4">4 cores</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop();
            const n = b.dataset.n ? +b.dataset.n : st.m.n; st.m = mesi0(n); ov.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('pri', +x.dataset.n === n)); draw(); api.refresh(); });
          onId(api, id => {
            stop && stop(); mesiDo(st.m, +id.slice(1), id[0]); api.refresh();
            const ev = st.m.ev;
            if (ev.bus) stop = anim(api, 1100, f => draw({ f }), () => { draw(); if (ev.flush >= 0) api.toast(`Core ${ev.flush} had the only fresh copy, so it flushed it.`); });
            else { draw(); if (ev.from === 'E' && ev.op === 'w') api.toast('E → M with zero bus traffic: the point of the E state.'); }
          });
          draw();
        },
        code: st => mesiCode(st.m),
        panel: st => ({ title: 'Line X in each cache', rows: [...st.m.L.map((l, k) => ({ k: 'Core ' + k, sub: SN[l.s], v: l.s + (l.s !== 'I' ? ' · v' + l.v : ''), hl: st.m.ev && st.m.ev.k === k })), { k: 'RAM', v: 'v' + st.m.mem }, { k: 'Bus messages', v: st.m.msgs }],
          foot: 'Invariant: at most one M or E copy, <i>or</i> any number of S copies. Never both.' }),
      },
      {
        title: 'False sharing', tag: 'Play',
        body: `<p>Coherence works on whole <b>64-byte lines</b>, not variables. Two threads bumping two <i>different</i> counters still fight if the counters sit on the <b>same line</b>: it ping-pongs between the cores.</p>
               <p>That's <b>false sharing</b>. Press Run, then slide the padding until <code>b</code> moves to its own line.</p>`,
        note: ['Real fix', 'Pad or align hot per-thread data to 64 bytes: <code>alignas(64)</code> in C/C++, <code>@Contended</code> in Java, <code>CachePadded</code> in Rust\'s crossbeam. The speed-up shown is illustrative; real cases range from 2× to over 10×.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(fsSVG(st.fs));
          const ov = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="reset">Reset</button><label class="slider">padding <input type="range" min="0" max="56" step="8" value="${st.fs.pad}"><b>${st.fs.pad} B</b></label>`, 'bottom');
          const rb = ov.querySelector('[data-a=run]');
          const stopT = () => { clearInterval(timer); timer = null; st.fs.run = false; rb.textContent = '▶ Run'; };
          const tick = () => { for (let i = 0; i < 12; i++) fsTick(st.fs); draw(); if (st.fs.cnt[0] >= st.fs.goal && st.fs.cnt[1] >= st.fs.goal) { stopT(); draw(); api.refresh(); api.toast(st.fs.pad < 56 ? `Finished in ${st.fs.t} ticks. Now pad them apart and race again.` : `Finished in ${st.fs.t} ticks: each core kept its line hot in L1.`); } };
          const reset = () => { const p = st.fs.pad; st.fs = fs0(); st.fs.pad = p; };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'run') { if (timer) return stopT(); if (st.fs.cnt[0] >= st.fs.goal) reset(); st.fs.run = true; timer = setInterval(tick, 30); rb.textContent = '⏸ Pause'; }
            else { stopT(); reset(); draw(); } api.refresh(); });
          ov.querySelector('input').addEventListener('input', e => { st.fs.pad = +e.target.value; ov.querySelector('b').textContent = st.fs.pad + ' B'; const run = !!timer; stopT(); reset(); if (run) { st.fs.run = true; timer = setInterval(tick, 30); rb.textContent = '⏸ Pause'; } draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'counters.c', lines: [K('struct') + ' counters {', `    ${K('long')} a;            ${C('// thread 0: a++')}`, st.fs.pad ? `    ${K('char')} pad[${N(st.fs.pad)}];     ${C('// spacer')}` : C('    // (no padding)'), `    ${K('long')} b;            ${C('// thread 1: b++')}`, '};', '', C(`// offsetof(b) = ${8 + st.fs.pad} → line ${(8 + st.fs.pad) >> 6}`), C('// cleaner: alignas(64) long b;'), '', C('// find it on Linux:'), '$ perf c2c record ./app', '$ perf c2c report     ' + C('# HITM = line stolen')], hl: [2, 6] }),
        panel: st => ({ title: 'The race', rows: [{ k: 'a, b', v: st.fs.cnt.join(', ') }, { k: 'Same line?', v: st.fs.pad < 56 ? 'yes' : 'no', hl: st.fs.pad < 56 }, { k: 'Line transfers', v: st.fs.xfer }, { k: 'Ticks', v: st.fs.t }], foot: 'A line transfer between cores costs tens of nanoseconds, about 100× an L1 hit.' }),
      },
      {
        title: 'Store buffers & fences', tag: 'Concept',
        body: `<p>Even with MESI, cores <b>don't wait</b> for their stores: they park them in a private <b>store buffer</b> and run on. So each core can read the old value of the other's variable.</p>
               <p>Step the cores by hand to get <code>r1 = r2 = 0</code>, which seems impossible. A <b>fence</b> or an <b>atomic</b> instruction drains the buffer first.</p>`,
        note: ['Atomics', 'An atomic read-modify-write like <code>lock add</code> (C11 <code>atomic_fetch_add</code>) holds the line in M for the whole operation and acts as a full fence on x86. ARM is even looser than x86, so it needs barriers like <code>dmb</code> or <code>ldar</code>/<code>stlr</code> in more places.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(sbSVG(st.sb));
          const ov = api.overlay(`<button class="sbtn ${st.sb.fence ? 'pri' : ''}" data-a="f">mfence: ${st.sb.fence ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="rand">Run 1,000 random</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'f') { st.sb = sb0(!st.sb.fence); b.classList.toggle('pri', st.sb.fence); b.textContent = 'mfence: ' + (st.sb.fence ? 'ON' : 'OFF'); }
            else if (b.dataset.a === 'rand') { for (let i = 0; i < 1000; i++) st.sb.hist[sbRandom(st.sb)]++; st.sb.runs += 1000;
              api.toast(st.sb.fence ? `With fences: (0, 0) happened ${st.sb.hist['00']} times.` : `(0, 0) happened ${st.sb.hist['00']} times out of ${st.sb.runs}!`); }
            else st.sb = sb0(st.sb.fence);
            draw(); api.refresh(); });
          onId(api, id => { const k = +id[1];
            if (id[0] === 's') { if (!sbStep(st.sb, k)) api.toast('That core is finished. Drain its store buffer, or Reset.'); }
            else if (!sbDrain(st.sb, k)) api.toast('Nothing waiting in that store buffer.');
            if (sbDone(st.sb) && st.sb.r.r1 === 0 && st.sb.r.r2 === 0) api.toast('r1 = r2 = 0: legal on x86! Stores sat in the buffers while the loads ran.');
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const f = st.sb.fence, L = [C('; core 0 (x86-64)'), `${K('mov')} dword [x], ${N(1)}`, ...(f ? [`${K('mfence')}            ${C('; wait for store buffer')}`] : []), `${K('mov')} eax, [y]       ${C('; r1')}`, '', C('; core 1'), `${K('mov')} dword [y], ${N(1)}`, ...(f ? [`${K('mfence')}`] : []), `${K('mov')} eax, [x]       ${C('; r2')}`, '', C('// C11: seq_cst stores emit xchg/mfence'), `atomic_store(&x, ${N(1)});`, C('// relaxed stores do not:'), `atomic_store_explicit(&x, ${N(1)}, memory_order_relaxed);`];
          const hl = []; [0, 1].forEach(k => { const p = st.sb.pc[k], base = k ? (f ? 6 : 5) : 1; if (p < (f ? 3 : 2)) hl.push(base + p); }); return { title: 'The store-buffer litmus test', lines: L, hl }; },
        panel: st => ({ title: 'Litmus state', rows: [{ k: 'Core 0 buffer', v: st.sb.sb[0].join(', ') || '–' }, { k: 'Core 1 buffer', v: st.sb.sb[1].join(', ') || '–' }, { k: 'Memory', v: `x=${st.sb.mem.x} y=${st.sb.mem.y}` }, { k: 'r1, r2', v: `${st.sb.r.r1 ?? '?'}, ${st.sb.r.r2 ?? '?'}`, hl: st.sb.r.r1 === 0 && st.sb.r.r2 === 0 }], foot: 'x86 promises <b>TSO</b> (total store order): only store→load can be reordered. ARM and RISC-V allow more.' }),
      },
      {
        title: 'Directories & NUMA', tag: 'Deep dive',
        body: `<p>Broadcasting every miss to every core doesn't scale past a few dozen cores. Big chips keep a <b>directory</b>: for each line, a bit-vector of which cores hold it. A miss asks the line's <b>home</b>, which pokes <b>only the sharers</b>.</p>
               <p>Multi-socket servers are <b>NUMA</b>: memory on the other socket is slower. Compare the message counts.</p>`,
        note: ['Real chips', 'AMD EPYC and Intel Xeon use directory-style filters (snoop filters) so a 96-core chip isn\'t flooded. On Linux, <code>numactl</code> pins threads and memory to the same node.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = f => api.svg(dirSVG(st.dir, f));
          const ov = api.overlay(`<button class="sbtn ${st.dir.mode === 'snoop' ? 'pri' : ''}" data-m="snoop">Broadcast snooping</button><button class="sbtn ${st.dir.mode === 'dir' ? 'pri' : ''}" data-m="dir">Directory</button><span style="width:10px"></span><button class="sbtn ${st.dir.op === 'r' ? 'pri' : ''}" data-o="r">click = read</button><button class="sbtn ${st.dir.op === 'w' ? 'pri' : ''}" data-o="w">click = write</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop();
            if (b.dataset.m) { const op = st.dir.op; st.dir = dir0(); st.dir.mode = b.dataset.m; st.dir.op = op; ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else { st.dir.op = b.dataset.o; ov.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('pri', x === b)); }
            draw(1); api.refresh(); });
          onId(api, id => { stop && stop(); dirDo(st.dir, +id.slice(1)); api.refresh(); stop = anim(api, 900, f => draw(f), () => draw(1)); });
          draw(1);
        },
        code: st => ({ title: 'Seeing NUMA on Linux', lines: ['$ numactl --hardware', 'available: 2 nodes (0-1)', 'node 0 cpus: 0 1 2 3 4 5 6 7', 'node 1 cpus: 8 9 10 11 12 13 14 15', 'node distances:', 'node   0   1', '  0:  10  21', '  1:  21  10', '', C('# keep a job and its memory on node 0'), '$ numactl --cpunodebind=0 --membind=0 ./app'], hl: st.dir.last ? [st.dir.last.k >= 8 ? 7 : 6, st.dir.last.k >= 8 ? 3 : 2] : [] }),
        panel: st => ({ title: st.dir.mode === 'dir' ? 'Directory mode' : 'Snooping mode', rows: [{ k: 'Last op', v: st.dir.last ? `C${st.dir.last.k} ${st.dir.last.op === 'w' ? 'write' : 'read'}` : '–' }, { k: 'Messages', v: st.dir.last ? st.dir.last.n : '–', hl: true }, { k: 'Total', v: st.dir.msgs }, { k: 'Sharers now', v: st.dir.owner >= 0 ? 'C' + st.dir.owner + ' (M)' : [...st.dir.sh].map(i => 'C' + i).join(' ') || '–' }], foot: 'Distance 10 vs 21: the kernel\'s estimate that remote memory costs about 2× local.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Private caches, kept honest by <b>MESI</b> invalidations. Lines, not variables, are the unit, so <b>false sharing</b> hurts. Store buffers need <b>fences</b>, and big machines use <b>directories</b>. Next: what's inside the DRAM chips at the bottom of it all.</p>`,
        scene(api) {
          const st = api.st, g = st.g; let stop = null;
          const draw = f => api.svg(diagSVG(g, f));
          const ov = api.overlay(`<button class="sbtn" data-e="PrRd">my read</button><button class="sbtn" data-e="PrWr">my write</button><button class="sbtn" data-e="BusRd">other core reads</button><button class="sbtn" data-e="BusRdX">other core writes</button><button class="sbtn ${g.others ? 'pri' : ''}" data-o>others cache it: ${g.others ? 'yes' : 'no'}</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.o !== undefined) { g.others = g.others ? 0 : 1; b.classList.toggle('pri', !!g.others); b.textContent = 'others cache it: ' + (g.others ? 'yes' : 'no'); return; }
            const ev = b.dataset.e, key = g.s === 'I' && ev === 'PrRd' ? `I|PrRd|${g.others}` : `${g.s}|${ev}`, [nx, lbl] = EDGE[key];
            stop && stop(); g.prev = g.s; g.s = nx; g.lbl = `${g.prev} → ${nx}: ${lbl}`; api.refresh();
            stop = anim(api, 500, f => draw(f), () => draw(1)); });
          draw(1);
        },
        panel: st => ({ title: 'This line', rows: [{ k: 'State', v: st.g.s + ' · ' + SN[st.g.s], hl: true }, { k: 'Dirty?', v: st.g.s === 'M' ? 'yes' : 'no' }, { k: 'Others may have it?', v: st.g.s === 'S' ? 'yes' : st.g.s === 'I' ? '–' : 'no' }] }),
        quiz: [
          { q: 'Core 1 writes a line that cores 0 and 2 hold in Shared. What happens?', o: ['All three keep a copy and RAM is updated', 'Cores 0 and 2 are invalidated, core 1 goes to M', 'Core 1 must wait until the others evict it', 'Nothing: Shared lines are read-only forever'], a: 1, why: 'The write broadcasts an invalidate (BusUpgr/BusRdX); the other copies go to I and the writer owns the line in M.' },
          { q: 'Two threads update two different longs in the same 64-byte line. The fix?', o: ['Use a bigger cache', 'Pad or align them onto separate cache lines', 'Make them volatile', 'Use more threads'], a: 1, why: 'That\'s false sharing: coherence tracks whole lines, so spacing the variables 64 bytes apart stops the ping-pong.' },
          { q: 'Why can both loads in the store-buffer test read 0 on x86?', o: ['Caches are not coherent', 'Each store waits in its core\'s store buffer while the later load runs', 'The compiler deleted the stores', 'RAM is too slow to hold two values'], a: 1, why: 'Stores are buffered privately; a fence (mfence) or an atomic drains the buffer before the load.' },
        ],
      },
    ],
  });
})();
