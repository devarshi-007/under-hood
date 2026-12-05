// Lesson · Deadlock
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .dl-t{fill:var(--ink);font:600 12px var(--sans)} svg .dl-b{fill:var(--ink);font:800 14px var(--sans)} svg .dl-h{fill:var(--ink);font:800 28px var(--mono)}
    svg .dl-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dl-m{fill:var(--ink);font:700 12px var(--mono)} svg .dl-w{fill:#fff;font:800 12px var(--mono)}
    svg .dl-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dl-card.act{stroke:var(--accent);stroke-width:2.5} svg .dl-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
    svg .dl-row{fill:var(--accent-soft)} svg .dl-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5}
    svg .dl-e{stroke:var(--ink3);stroke-width:2.5;fill:none} svg .dl-e.req{stroke-dasharray:6 5} svg .dl-e.cyc{stroke:var(--bad);stroke-width:3.5}
    svg .dl-cell{fill:var(--panel);stroke:var(--line)} svg .dl-cell.need:hover{fill:var(--accent-soft);stroke:var(--accent)} svg .dl-cell.g{fill:var(--accent-soft)} svg .dl-cell.r{fill:color-mix(in srgb,var(--bad) 18%,var(--panel))}
    svg [data-id]{cursor:pointer} svg .dl-pulse{animation:dlpulse .5s} @keyframes dlpulse{from{opacity:.2}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="dl-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink3)"/></marker>
    <marker id="dl-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--bad)"/></marker></defs>${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`;
  const TC = ['#4f86e8', '#d1497a', '#16a394', '#9b6ad6', '#e08a00'];
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  // ---------- dining philosophers (with Coffman switches) ----------
  const COF = [['me', 'Mutual exclusion', 'ON: one holder per fork'], ['hw', 'Hold and wait', 'ON: hold one, wait for other'], ['np', 'No preemption', 'ON: no one takes a fork away'], ['cw', 'Circular wait', 'ON: all reach left first']];
  const dp0 = (cond = { me: true, hw: true, np: true, cw: true }) => ({ cond, t: 0, dead: false, fork: [-1, -1, -1, -1, -1], ph: [0, 1, 2, 3, 4].map(() => ({ s: 'think', c: 3 + rnd(10), w: 0, meals: 0, has: [] })) });
  const forksOf = (d, i) => { const l = i, r = (i + 1) % 5; return d.cond.cw ? [l, r] : [Math.min(l, r), Math.max(l, r)]; };
  const free = (d, f) => !d.cond.me || d.fork[f] === -1;
  const take = (d, i, f) => { if (d.cond.me) d.fork[f] = i; d.ph[i].has.push(f); };
  const drop = (d, i) => { d.ph[i].has.forEach(f => { if (d.fork[f] === i) d.fork[f] = -1; }); d.ph[i].has = []; };
  function dpAct(d, i) {
    const p = d.ph[i], [a, b] = forksOf(d, i);
    if (p.s === 'think') { if (--p.c <= 0) p.s = 'hungry'; }
    else if (p.s === 'hungry') {
      if (!d.cond.hw) { if (free(d, a) && free(d, b)) { take(d, i, a); take(d, i, b); p.s = 'eat'; p.c = 4 + rnd(4); } }
      else if (free(d, a)) { take(d, i, a); p.s = 'one'; p.c = 1 + rnd(2); p.w = 0; }
    } else if (p.s === 'one') {
      if (p.c > 0) p.c--;
      else if (free(d, b)) { take(d, i, b); p.s = 'eat'; p.c = 4 + rnd(4); }
      else if (!d.cond.np && ++p.w >= 3) { drop(d, i); p.s = 'think'; p.c = 1 + rnd(4); }
    } else if (p.s === 'eat') { if (--p.c <= 0) { drop(d, i); p.meals++; p.s = 'think'; p.c = 3 + rnd(10); } }
  }
  function dpTick(d) {
    if (d.dead) return; d.t++;
    [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).forEach(i => dpAct(d, i));
    d.dead = d.ph.every((p, i) => p.s === 'one' && p.c <= 0 && d.cond.np && !free(d, forksOf(d, i)[1]));
  }
  function dpForce(d) {   // everyone gets hungry at the same moment and grabs their first fork
    d.fork = [-1, -1, -1, -1, -1]; d.ph.forEach(p => { p.has = []; p.s = 'hungry'; p.c = 0; });
    for (let i = 0; i < 5; i++) { const p = d.ph[i]; if (p.s === 'hungry') { dpAct(d, i); if (p.s === 'one') p.c = 0; } }
    d.dead = d.ph.every((p, i) => p.s === 'one' && p.c <= 0 && d.cond.np && !free(d, forksOf(d, i)[1]));
  }
  function dpSVG(d, cx = 340, cy = 190) {
    let s = `<circle cx="${cx}" cy="${cy}" r="96" class="dl-card ${d.dead ? 'bad' : ''}"/><circle cx="${cx}" cy="${cy}" r="30" class="dl-slot"/><text class="dl-s" x="${cx}" y="${cy + 4}" text-anchor="middle">rice</text>`;
    const ang = k => -Math.PI / 2 + k * 2 * Math.PI / 5;
    for (let f = 0; f < 5; f++) {
      const af = ang(f) + Math.PI / 5;
      const holders = d.cond.me ? (d.fork[f] >= 0 ? [d.fork[f]] : []) : d.ph.map((p, i) => p.has.includes(f) ? i : -1).filter(i => i >= 0);
      let fx = cx + 74 * Math.cos(af), fy = cy + 74 * Math.sin(af);
      if (holders.length) { const h = ang(holders[0]); fx = cx + 112 * Math.cos(h) + 22 * Math.cos(af) - 22 * Math.cos(h); fy = cy + 112 * Math.sin(h) + 22 * Math.sin(af) - 22 * Math.sin(h); }
      const dx = 14 * Math.cos(af), dy = 14 * Math.sin(af);
      s += `<line x1="${(fx - dx).toFixed(1)}" y1="${(fy - dy).toFixed(1)}" x2="${(fx + dx).toFixed(1)}" y2="${(fy + dy).toFixed(1)}" stroke="${holders.length ? TC[holders[0]] : 'var(--ink3)'}" stroke-width="6" stroke-linecap="round"/>`;
      s += `<text class="dl-s" x="${(cx + 58 * Math.cos(af)).toFixed(1)}" y="${(cy + 58 * Math.sin(af) + 4).toFixed(1)}" text-anchor="middle">f${f}</text>`;
    }
    d.ph.forEach((p, i) => {
      const a = ang(i), x = cx + 150 * Math.cos(a), y = cy + 150 * Math.sin(a);
      const fill = d.dead ? 'var(--bad)' : p.s === 'eat' ? 'var(--accent)' : p.s === 'think' ? 'var(--ink3)' : 'var(--on)';
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" fill="${fill}" stroke="${TC[i]}" stroke-width="5"/><text class="dl-w" x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="middle">P${i}</text>`;
      s += `<text class="dl-w" x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" style="font-size:9.5px">${d.dead ? 'stuck' : { think: 'think', hungry: 'hungry', one: 'waiting', eat: 'EAT' }[p.s]}</text>`;
      s += `<text class="dl-s" x="${(x + (Math.cos(a) > 0.3 ? 38 : Math.cos(a) < -0.3 ? -38 : 0)).toFixed(1)}" y="${(y + (Math.abs(Math.cos(a)) <= 0.3 ? -38 : 4)).toFixed(1)}" text-anchor="${Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle'}">${p.meals} meals</text>`;
    });
    if (d.dead) s += `<text class="dl-b" x="${cx}" y="${cy + 210}" text-anchor="middle" style="fill:var(--bad)">${cx < 300 ? 'DEADLOCK: a ring of waiting' : 'DEADLOCK: everyone holds one fork and waits for the next, forever'}</text>`;
    return s;
  }
  function dpScene(api, withSwitches) {
    const st = api.st; let timer = null;
    const draw = () => {
      let s = dpSVG(st.dp, withSwitches ? 234 : 340, 196);
      if (withSwitches) COF.forEach(([k, n, d], j) => {
        const y = 40 + j * 82, on = st.dp.cond[k];
        s += `<g data-id="c${k}"><rect class="dl-card ${on ? '' : 'act'}" x="470" y="${y}" width="202" height="70" rx="12"/>
          <rect x="480" y="${y + 14}" width="40" height="22" rx="11" fill="${on ? 'var(--bad)' : 'var(--accent)'}"/><circle cx="${on ? 509 : 491}" cy="${y + 25}" r="8" fill="#fff"/>
          <text class="dl-b" x="528" y="${y + 30}" style="font-size:13px">${n}</text><text class="dl-s" x="482" y="${y + 54}" style="font-size:10.5px">${on ? d : { me: 'OFF: forks can be shared', hw: 'OFF: take both or none', np: 'OFF: give up after waiting', cw: 'OFF: lower fork first' }[k]}</text></g>`;
      });
      if (withSwitches) { const all = COF.every(([k]) => st.dp.cond[k]); s += `<text class="dl-b" x="571" y="378" text-anchor="middle" style="font-size:12.5px;fill:${all ? 'var(--bad)' : 'var(--accent)'}">${all ? 'All 4 hold: deadlock possible' : 'Deadlock impossible'}</text>`; }
      api.svg(SVG(680, 420, s));
    };
    const tick = () => { const was = st.dp.dead; dpTick(st.dp); draw(); if (st.dp.t % 4 === 0) api.refresh(); if (st.dp.dead && !was) { api.refresh(); api.toast('<b>Deadlock!</b> Nobody can ever eat again'); stop(); } };
    const o = api.overlay(`<button class="sbtn pri" data-a="run">⏸ Pause</button><button class="sbtn" data-a="force">Everyone grabs at once</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
    const rb = o.querySelector('[data-a=run]');
    const start = () => { clearInterval(timer); timer = setInterval(tick, 170); rb.textContent = '⏸ Pause'; };
    const stop = () => { clearInterval(timer); timer = null; rb.textContent = '▶ Run'; };
    o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'run') timer ? stop() : (st.dp.dead || start());
      else if (a === 'force') { if (st.dp.dead) return; dpForce(st.dp); draw(); api.refresh(); if (st.dp.dead) { stop(); api.toast('<b>Deadlock!</b> Each holds the fork on one side'); } else api.toast('No deadlock: the ring of waiting <b>cannot close</b>'); }
      else { st.dp = dp0({ ...st.dp.cond }); draw(); api.refresh(); start(); } });
    onId(api, id => { if (id[0] !== 'c') return; const c = { ...st.dp.cond }; c[id.slice(1)] = !c[id.slice(1)]; st.dp = dp0(c); draw(); api.refresh(); start(); });
    api.onLeave(stop);
    start(); draw();
  }
  const dpPanel = st => ({ title: st.dp.dead ? 'Deadlocked' : 'Dinner in progress', rows: st.dp.ph.map((p, i) => ({ k: 'P' + i, sub: { think: 'thinking', hungry: 'hungry', one: 'holds 1 fork, waiting', eat: 'eating' }[p.s], v: p.meals + ' meals', hl: st.dp.dead })), foot: 'Edsger Dijkstra posed this puzzle in 1965; Tony Hoare gave it the philosophers.' });

  // ---------- resource-allocation graph ----------
  const PX = k => 110 + k * 155, RX = k => 110 + k * 155;
  const rag0 = () => ({ own: [-1, -1, -1, -1], req: [-1, -1, -1, -1], sel: -1 });   // own[r] = process; req[p] = resource
  function wfg(g) { const e = []; g.req.forEach((r, p) => { if (r >= 0 && g.own[r] >= 0 && g.own[r] !== p) e.push([p, g.own[r]]); }); return e; }
  function findCycle(g) {
    const E = wfg(g), next = [-1, -1, -1, -1]; E.forEach(([a, b]) => next[a] = b);
    for (let s = 0; s < 4; s++) { const path = []; let v = s; while (v >= 0 && !path.includes(v)) { path.push(v); v = next[v]; } if (v >= 0) return path.slice(path.indexOf(v)); }
    return null;
  }
  function ragSVG(g) {
    const cyc = findCycle(g), inC = p => cyc && cyc.includes(p);
    let s = `<text class="dl-s" x="20" y="22">PROCESSES (click one, then a resource)</text><text class="dl-s" x="20" y="300">RESOURCES (one instance each)</text>`;
    const edge = (x1, y1, x2, y2, cls) => `<path class="dl-e ${cls}" d="M${x1} ${y1} L${x2} ${y2}" marker-end="url(#${/cyc/.test(cls) ? 'dl-ar' : 'dl-a'})"/>`;
    g.own.forEach((p, r) => { if (p >= 0) s += edge(RX(r), 236, PX(p) + (r - p) * 6, 98, inC(p) && cyc.some(q => g.req[q] === r) ? 'cyc' : ''); });
    g.req.forEach((r, p) => { if (r >= 0) s += edge(PX(p) + 10, 98, RX(r) + 10, 234, 'req' + (inC(p) ? ' cyc' : '')); });
    for (let p = 0; p < 4; p++) s += `<g data-id="p${p}"><circle cx="${PX(p)}" cy="70" r="28" fill="${TC[p]}" stroke="${g.sel === p ? 'var(--ink)' : inC(p) ? 'var(--bad)' : 'transparent'}" stroke-width="4"/><text class="dl-w" x="${PX(p)}" y="75" text-anchor="middle" style="font-size:14px">P${p + 1}</text></g>`;
    for (let r = 0; r < 4; r++) s += `<g data-id="r${r}"><rect class="dl-card" x="${RX(r) - 28}" y="236" width="56" height="48" rx="8" ${g.own[r] >= 0 ? `style="stroke:${TC[g.own[r]]};stroke-width:3"` : ''}/><text class="dl-m" x="${RX(r)}" y="265" text-anchor="middle">R${r + 1}</text></g>`;
    s += `<g><line class="dl-e" x1="20" y1="336" x2="56" y2="336" marker-end="url(#dl-a)"/><text class="dl-s" x="62" y="340">R → P: holds</text><line class="dl-e req" x1="180" y1="336" x2="216" y2="336" marker-end="url(#dl-a)"/><text class="dl-s" x="222" y="340">P → R: waiting for</text></g>`;
    const E = wfg(g);
    s += `<text class="dl-s" x="400" y="340">wait-for: ${E.length ? E.map(([a, b]) => `P${a + 1}→P${b + 1}`).join('  ') : 'nobody waits'}</text>`;
    s += `<text class="dl-b" x="340" y="372" text-anchor="middle" style="fill:${cyc ? 'var(--bad)' : 'var(--accent)'}">${cyc ? 'CYCLE ' + cyc.concat(cyc[0]).map(p => 'P' + (p + 1)).join(' → ') + ' = DEADLOCK' : 'No cycle: no deadlock'}</text>`;
    return SVG(680, 390, s);
  }

  // ---------- lock ordering ----------
  const lo0 = ord => ({ ord, own: { A: -1, B: -1 }, bal: { A: 100, B: 100 }, pc: [0, 0], wait: [null, null], dead: false });
  const loProg = (lo, t) => { const f = t === 0 || lo.ord ? ['A', 'B'] : ['B', 'A']; return [['lock', f[0]], ['lock', f[1]], ['move'], ['unlock']]; };
  function loStep(lo, t) {
    if (lo.dead) return; const P = loProg(lo, t), i = P[lo.pc[t]]; if (!i) return;
    if (i[0] === 'lock') { if (lo.own[i[1]] === -1) { lo.own[i[1]] = t; lo.pc[t]++; lo.wait[t] = null; } else lo.wait[t] = i[1]; }
    else if (i[0] === 'move') { const [from, to] = t === 0 ? ['A', 'B'] : ['B', 'A']; lo.bal[from] -= 10; lo.bal[to] += 10; lo.pc[t]++; }
    else { lo.own.A = lo.own.A === t ? -1 : lo.own.A; lo.own.B = lo.own.B === t ? -1 : lo.own.B; lo.pc[t]++; }
    lo.dead = lo.wait[0] && lo.wait[1] && lo.own[lo.wait[0]] === 1 && lo.own[lo.wait[1]] === 0;
  }
  function loSVG(lo) {
    let s = '';
    [0, 1].forEach(t => {
      const x = t ? 450 : 20, P = loProg(lo, t), fn = t ? 'transfer(B, A)' : 'transfer(A, B)';
      s += `<g data-id="t${t}"><rect class="dl-card ${lo.dead ? 'bad' : ''}" x="${x}" y="24" width="210" height="196" rx="12"/><circle cx="${x + 20}" cy="46" r="8" fill="${TC[t]}"/><text class="dl-b" x="${x + 34}" y="51">T${t + 1}: ${fn}</text>`;
      P.forEach((i, k) => {
        const y = 66 + k * 32, txt = i[0] === 'lock' ? `lock(${i[1]})` : i[0] === 'move' ? `move $10` : 'unlock both';
        if (lo.pc[t] === k) s += `<rect class="dl-row" x="${x + 8}" y="${y}" width="194" height="26" rx="6" ${lo.wait[t] && i[0] === 'lock' ? 'style="fill:color-mix(in srgb,var(--bad) 22%,transparent)"' : ''}/>`;
        s += `<text class="dl-m" x="${x + 16}" y="${y + 18}" ${lo.pc[t] > k ? 'opacity=".45"' : ''}>${lo.pc[t] === k ? '▶ ' : lo.pc[t] > k ? '✓ ' : '  '}${txt}</text>`;
      });
      s += `<text class="dl-s" x="${x + 16}" y="${206}">${lo.pc[t] > 3 ? 'done ✓' : lo.wait[t] ? 'BLOCKED on lock ' + lo.wait[t] : 'click to step'}</text></g>`;
    });
    ['A', 'B'].forEach((a, k) => {
      const y = 40 + k * 100, o = lo.own[a];
      s += `<rect class="dl-card" x="270" y="${y}" width="140" height="80" rx="12" ${o >= 0 ? `style="stroke:${TC[o]};stroke-width:3.5"` : ''}/><text class="dl-b" x="286" y="${y + 26}">Account ${a}</text><text class="dl-m" x="286" y="${y + 48}">$${lo.bal[a]}</text><text class="dl-s" x="286" y="${y + 68}">lock: ${o >= 0 ? 'held by T' + (o + 1) : 'free'}</text>`;
    });
    if (lo.dead) s += `<text class="dl-b" x="340" y="262" text-anchor="middle" style="fill:var(--bad)">Deadlock: T1 holds A wants B, T2 holds B wants A</text>`;
    else if (lo.pc[0] > 3 && lo.pc[1] > 3) s += `<text class="dl-b" x="340" y="262" text-anchor="middle" style="fill:var(--accent)">Both transfers finished. Total still $${lo.bal.A + lo.bal.B}</text>`;
    return SVG(680, 280, s);
  }

  // ---------- livelock & starvation ----------
  const LC = { grab: '#4f86e8', try: 'var(--on)', back: 'var(--bad)', wait: 'var(--line)', work: 'var(--accent)', idle: 'var(--panel2)', read: '#16a394', blocked: 'var(--bad)', write: '#9b6ad6', want: 'var(--on)' };
  const lv0 = (mode, fix) => ({ mode, fix, t: 0, done: [0, 0, 0, 0], wmax: 0, wcur: 0, lk: { A: -1, B: -1 },
    th: mode === 'live' ? [0, 1].map(i => ({ s: 'grab', c: 0, h: [], first: i ? 'B' : 'A', second: i ? 'A' : 'B' })) : [0, 1, 2, 3].map(i => ({ s: 'idle', c: i === 3 ? 4 : rnd(3), h: [] })) });
  function lvTick(v) {
    v.t++;
    if (v.mode === 'live') {
      v.th.forEach((th, i) => {
        if (th.s === 'grab') { if (v.lk[th.first] === -1) { v.lk[th.first] = i; th.s = 'try'; } }
        else if (th.s === 'try') { if (v.lk[th.second] === -1) { v.lk[th.second] = i; th.s = 'work'; th.c = 4; } else th.s = 'back'; }
        else if (th.s === 'back') { v.lk[th.first] = -1; th.s = 'wait'; th.c = v.fix ? 1 + rnd(4) : 1; }
        else if (th.s === 'wait') { if (--th.c <= 0) th.s = 'grab'; }
        else if (th.s === 'work') { if (--th.c <= 0) { v.lk.A = v.lk.A === i ? -1 : v.lk.A; v.lk.B = v.lk.B === i ? -1 : v.lk.B; v.done[i]++; th.s = 'idle'; th.c = 2; } }
        else if (th.s === 'idle') { if (--th.c <= 0) th.s = 'grab'; }
      });
    } else {
      const R = v.th.slice(0, 3), W = v.th[3], readers = () => R.filter(r => r.s === 'read').length;
      const wWaiting = W.s === 'want';
      R.forEach((r, i) => {
        if (r.s === 'idle') { if (--r.c <= 0) r.s = 'blocked'; }
        if (r.s === 'read') { if (--r.c <= 0) { r.s = 'idle'; r.c = rnd(3); v.done[i]++; } }
        else if (r.s === 'blocked') { if (W.s !== 'write' && !(v.fix && wWaiting)) { r.s = 'read'; r.c = 4 + rnd(3); } }
      });
      if (W.s === 'idle') { if (--W.c <= 0) { W.s = 'want'; v.wcur = 0; } }
      else if (W.s === 'want') { v.wcur++; v.wmax = Math.max(v.wmax, v.wcur); if (!readers()) { W.s = 'write'; W.c = 3; } }
      else if (W.s === 'write') { if (--W.c <= 0) { W.s = 'idle'; W.c = 6; v.done[3]++; v.wcur = 0; } }
    }
    v.th.forEach(th => { th.h.push(th.s); if (th.h.length > 56) th.h.shift(); });
  }
  function lvSVG(v) {
    const names = v.mode === 'live' ? ['T1 (A then B)', 'T2 (B then A)'] : ['reader 1', 'reader 2', 'reader 3', 'writer'];
    let s = `<text class="dl-s" x="20" y="24">${v.mode === 'live' ? 'TWO POLITE THREADS: trylock, and back off on failure' : 'READERS–WRITER LOCK: ' + (v.fix ? 'writer priority' : 'readers first')} · time →</text>`;
    v.th.forEach((th, i) => {
      const y = 40 + i * (v.mode === 'live' ? 74 : 56);
      s += `<text class="dl-m" x="20" y="${y + 22}">${names[i]}</text><rect class="dl-slot" x="140" y="${y}" width="${56 * 9 + 4}" height="34" rx="6"/>`;
      th.h.forEach((h, k) => s += `<rect x="${142 + k * 9}" y="${y + 3}" width="8" height="28" rx="2" fill="${LC[h]}"/>`);
      s += `<text class="dl-s" x="140" y="${y + 50}">done: ${v.done[i]}${v.mode === 'star' && i === 3 && th.s === 'want' ? ' · waiting ' + v.wcur + ' ticks' : ''}</text>`;
    });
    const L = v.mode === 'live' ? [['grab', 'grab 1st'], ['try', 'try 2nd'], ['back', 'fail, release'], ['wait', 'back off'], ['work', 'got both: work']] : [['read', 'reading'], ['blocked', 'blocked'], ['want', 'writer waiting'], ['write', 'writing']];
    let lx = 20; L.forEach(([k, t]) => { s += `<rect x="${lx}" y="276" width="14" height="14" rx="3" fill="${LC[k]}" stroke="var(--ink3)" stroke-width=".5"/><text class="dl-s" x="${lx + 19}" y="288">${t}</text>`; lx += 34 + t.length * 6.6; });
    const stuck = v.mode === 'live' ? v.done[0] + v.done[1] === 0 && v.t > 20 : v.th[3].s === 'want' && v.wcur > 25;
    if (stuck) s += `<text class="dl-b" x="340" y="322" text-anchor="middle" style="fill:var(--bad)">${v.mode === 'live' ? 'LIVELOCK: busy all the time, zero progress' : 'STARVATION: the writer may wait forever'}</text>`;
    return SVG(680, 336, s);
  }

  // ---------- banker's algorithm (Silberschatz example) ----------
  const bk0 = () => ({ alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], avail: [3, 3, 2], done: [0, 0, 0, 0, 0], seq: null, safe: true, msg: 'Click a Need cell to request 1 unit, or a process name to let it finish.', last: null, shown: 0 });
  const need = (b, i) => b.max[i].map((m, j) => m - b.alloc[i][j]);
  const le = (a, c) => a.every((x, j) => x <= c[j]);
  function safety(b) {
    const work = b.avail.slice(), fin = b.done.map(Boolean), seq = [];
    let prog = true;
    while (prog) { prog = false; for (let i = 0; i < 5; i++) if (!fin[i] && le(need(b, i), work)) { b.alloc[i].forEach((x, j) => work[j] += x); fin[i] = true; seq.push(i); prog = true; } }
    return { safe: fin.every(Boolean), seq };
  }
  function bkRequest(b, i, req) {
    b.last = { i, req };
    const R = 'P' + i + ' asks (' + req.join(',') + ')';
    if (b.done[i]) return (b.msg = `P${i} already finished`, 'no');
    if (!le(req, need(b, i))) return (b.msg = `${R}: more than its declared max, error`, 'no');
    if (!le(req, b.avail)) return (b.msg = `${R}: not available right now, P${i} must wait`, 'wait');
    req.forEach((x, j) => { b.avail[j] -= x; b.alloc[i][j] += x; });
    const r = safety(b); b.seq = r.seq; b.safe = r.safe; b.shown = 0;
    if (r.safe) { b.msg = `${R}: still SAFE, granted`; return 'ok'; }
    req.forEach((x, j) => { b.avail[j] += x; b.alloc[i][j] -= x; });
    b.msg = `${R}: would be UNSAFE, denied (P${i} waits)`; return 'unsafe';
  }
  function bkFinish(b, i) {
    if (b.done[i]) return 'no';
    const n = need(b, i);
    if (!le(n, b.avail)) { b.msg = `P${i} can't finish yet: needs (${n.join(',')}) but only (${b.avail.join(',')}) free`; return 'no'; }
    b.alloc[i].forEach((x, j) => b.avail[j] += x); b.alloc[i] = [0, 0, 0]; b.done[i] = 1;
    const r = safety(b); b.seq = r.seq; b.safe = r.safe; b.shown = 0; b.msg = `P${i} got what it needed, finished, and returned everything`; return 'ok';
  }
  function bkSVG(b) {
    let s = '';
    const groups = [['Allocation', i => b.alloc[i]], ['Max', i => b.max[i]], ['Need = Max − Alloc', i => need(b, i)]];
    const cw = 34, x0 = 76, gx = g => x0 + g * (3 * cw + 22);
    groups.forEach(([n], g) => { s += `<text class="dl-s" x="${gx(g)}" y="22">${n}</text>`; ['A', 'B', 'C'].forEach((r, j) => s += `<text class="dl-m" x="${gx(g) + j * cw + cw / 2}" y="42" text-anchor="middle">${r}</text>`); });
    for (let i = 0; i < 5; i++) {
      const y = 50 + i * 36, done = b.done[i], pos = b.seq ? b.seq.indexOf(i) : -1, lit = pos >= 0 && pos < b.shown;
      s += `<g data-id="f${i}"><rect class="dl-cell ${lit ? 'g' : ''}" x="16" y="${y}" width="52" height="30" rx="6" ${done ? 'opacity=".4"' : ''}/><text class="dl-m" x="42" y="${y + 20}" text-anchor="middle">P${i}</text></g>`;
      groups.forEach(([, f], g) => f(i).forEach((v, j) => {
        const isN = g === 2, x = gx(g) + j * cw, hot = b.last && b.last.i === i && b.last.req[j];
        s += `<g ${isN && !done ? `data-id="n${i}${j}"` : ''}><rect class="dl-cell ${isN && !done ? 'need' : ''} ${hot && g === 0 ? 'g' : ''}" x="${x + 2}" y="${y}" width="${cw - 4}" height="30" rx="5" ${done ? 'opacity=".4"' : ''}/><text class="dl-m" x="${x + cw / 2}" y="${y + 20}" text-anchor="middle" ${done ? 'opacity=".4"' : ''}>${v}</text></g>`;
      }));
      if (pos >= 0 && pos < b.shown) s += `<text class="dl-s" x="${gx(3)}" y="${y + 20}" style="fill:var(--accent)">#${pos + 1} can finish</text>`;
    }
    s += `<text class="dl-s" x="16" y="250">Available</text>`;
    b.avail.forEach((v, j) => s += `<rect class="dl-cell g" x="${gx(0) + j * cw + 2}" y="236" width="${cw - 4}" height="30" rx="5"/><text class="dl-m" x="${gx(0) + j * cw + cw / 2}" y="256" text-anchor="middle">${v}</text>`);
    s += `<text class="dl-s" x="${gx(1)}" y="256">${b.safe ? 'safe sequence:' : 'if granted:'}</text>`;
    if (b.seq) b.seq.slice(0, b.shown).forEach((p, k) => s += `<rect x="${gx(1) + 104 + k * 44}" y="238" width="38" height="26" rx="7" fill="var(--accent)"/><text class="dl-w" x="${gx(1) + 123 + k * 44}" y="256" text-anchor="middle">P${p}</text>`);
    if (b.seq && !b.safe && b.shown >= b.seq.length) s += `<text class="dl-m" x="${gx(1) + 110 + b.seq.length * 44}" y="256" style="fill:var(--bad)">stuck ✗</text>`;
    s += `<text class="dl-b" x="340" y="300" text-anchor="middle" style="fill:${/UNSAFE|wait|can't|error/.test(b.msg) ? 'var(--bad)' : /SAFE|finished/.test(b.msg) ? 'var(--accent)' : 'var(--ink)'}">${b.msg}</text>`;
    return SVG(680, 320, s);
  }

  Course.register({
    id: 'deadlock',
    state: () => ({ dp: dp0(), rag: rag0(), lo: lo0(false), lv: lv0('live', false), bk: bk0() }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Five philosophers, five forks', tag: 'Story',
        body: `<p>Five philosophers share a round table with one fork between each pair. To eat you need <b>both</b> neighbouring forks. Each one grabs the left fork, then the right.</p>
               <p>Let dinner run. Usually it works, until everyone grabs their left fork at once. Then each waits for a neighbour who is also waiting: <b>deadlock</b>.</p>`,
        note: ['Forks are locks', 'Each philosopher is a thread, each fork a mutex. A deadlock in real code is the same picture: threads blocked forever, using no CPU, and nothing in the logs.'],
        scene(api) { dpScene(api, false); },
        code: () => ({ title: 'philosopher.c', lines: ['pthread_mutex_t forks[5];', '', `${K('void')} *philosopher(${K('void')} *arg) {`, `    ${K('int')} i = *(${K('int')} *)arg;`, `    ${K('for')} (;;) {`, '        think();', '        pthread_mutex_lock(&amp;forks[i]);           ' + C('// left'), '        pthread_mutex_lock(&amp;forks[(i + 1) % 5]); ' + C('// right'), '        eat();', '        pthread_mutex_unlock(&amp;forks[(i + 1) % 5]);', '        pthread_mutex_unlock(&amp;forks[i]);', '    }', '}'], hl: [6, 7] }),
        panel: dpPanel,
      },
      // 2 ─────────────────────────────
      {
        title: 'The four Coffman conditions', tag: 'Play',
        body: `<p>In 1971 Coffman and colleagues showed deadlock needs <b>all four</b> conditions at once. Break any one and it becomes impossible.</p>
               <p>Switch a condition off, then press <b>Everyone grabs at once</b>. With all four on, the table locks up. With any one off, the ring of waiting can never close.</p>`,
        note: ['Which one do real systems break?', 'Usually <b>circular wait</b>, with a global lock order (next steps). Hold-and-wait is broken by taking all locks up front; no-preemption by <code>pthread_mutex_trylock</code> plus back-off.'],
        scene(api) { dpScene(api, true); },
        code: st => { const c = st.dp.cond; return { title: 'How each fix looks in code', lines: [C('// circular wait OFF: lowest-numbered fork first'), `${K('int')} a = min(i, (i+1)%5), b = max(i, (i+1)%5);`, 'lock(&amp;forks[a]); lock(&amp;forks[b]);', '', C('// hold and wait OFF: both or neither'), 'lock(&amp;waiter); lock(left); lock(right); unlock(&amp;waiter);', '', C('// no preemption OFF: give up and retry'), `${K('if')} (pthread_mutex_trylock(&amp;forks[r]) != ${N(0)}) {`, '    unlock(&amp;forks[l]); backoff(); ' + K('continue') + ';', '}'], hl: [...(!c.cw ? [0, 1, 2] : []), ...(!c.hw ? [4, 5] : []), ...(!c.np ? [7, 8, 9, 10] : [])] }; },
        panel: st => ({ title: 'Conditions', rows: COF.map(([k, n]) => ({ k: n, v: st.dp.cond[k] ? 'holds' : 'broken', hl: !st.dp.cond[k] })).concat([{ k: 'Deadlock possible?', v: COF.every(([k]) => st.dp.cond[k]) ? 'YES' : 'no' }]), foot: 'Mutual exclusion is the hardest to break: most resources (a lock, a printer) really can\'t be shared.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Finding a cycle in the wait-for graph', tag: 'Play',
        body: `<p>An OS can <b>detect</b> deadlock by drawing who holds what and who waits for what. Squash it down to "P waits for Q" and you get a <b>wait-for graph</b>.</p>
               <p>A deadlock is exactly a <b>cycle</b>. Click a process, then a resource: a free one is granted, a held one makes it wait. Click a held resource with its owner to release it.</p>`,
        note: ['Linux lockdep', 'The kernel\'s <code>lockdep</code> checker records the order locks are taken in and warns "possible circular locking dependency" the first time a cycle could form, before it ever deadlocks for real.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(ragSVG(st.rag));
          onId(api, id => {
            const g = st.rag, k = +id[1];
            if (id[0] === 'p') { g.sel = g.sel === k ? -1 : k; }
            else if (g.sel >= 0) {
              const p = g.sel;
              if (g.own[k] === p) { g.own[k] = -1; const w = g.req.findIndex(r => r === k); if (w >= 0) { g.own[k] = w; g.req[w] = -1; } }
              else if (g.req[p] >= 0) api.toast(`P${p + 1} is blocked: a waiting process can't ask for more`);
              else if (g.own[k] === -1) g.own[k] = p;
              else { g.req[p] = k; if (findCycle(g)) api.toast('<b>Cycle found</b>: those processes are deadlocked'); }
              g.sel = -1;
            }
            draw(); api.refresh();
          });
          const o = api.overlay(`<button class="sbtn pri" data-a="ex">Build a deadlock</button><button class="sbtn" data-a="clr">Clear</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            st.rag = rag0(); if (b.dataset.a === 'ex') { st.rag.own = [0, 1, 2, -1]; st.rag.req = [1, 2, 0, -1]; api.toast('P1 → P2 → P3 → P1'); } draw(); api.refresh(); });
          draw();
        },
        code: st => { const c = findCycle(st.rag); return { title: 'Cycle detection (each P waits for ≤1 resource)', lines: [C('// waits_for[p] = owner of the lock p is blocked on'), `${K('for')} (start = ${N(0)}; start &lt; n; start++) {`, `    seen = {}; p = start;`, `    ${K('while')} (p != NONE &amp;&amp; !seen[p]) {`, '        seen[p] = true;', '        p = waits_for[p];', '    }', `    ${K('if')} (p != NONE) ${K('return')} DEADLOCK;   ${C('// came back round')}`, '}', K('return') + ' OK;'], hl: c ? [7] : [9] }; },
        panel: st => { const c = findCycle(st.rag); return { title: 'Graph', rows: [0, 1, 2, 3].map(p => ({ k: 'P' + (p + 1), sub: 'holds ' + (st.rag.own.map((o, r) => o === p ? 'R' + (r + 1) : '').filter(Boolean).join(',') || 'nothing'), v: st.rag.req[p] >= 0 ? 'waits R' + (st.rag.req[p] + 1) : 'running', hl: c && c.includes(p) })), foot: c ? 'Recovery options: kill a process in the cycle, or roll one back.' : 'With several instances per resource a cycle is necessary but not sufficient.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Prevention: always lock in the same order', tag: 'Play',
        body: `<p>Two bank transfers run at once: T1 moves money A→B, T2 moves B→A. Each locks the <b>source</b> account first. Step them so both take their first lock: stuck.</p>
               <p>The fix is a global <b>lock order</b>: always lock the lower account first, whatever the direction. Now circular wait can't happen.</p>`,
        note: ['In the kernel', 'Linux documents lock orders in comments (e.g. <code>mm/rmap.c</code> lists which locks nest inside which). Ordering by memory address is a common trick when two locks of the same kind must be held.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(loSVG(st.lo));
          const step = t => { loStep(st.lo, t); draw(); api.refresh(); if (st.lo.dead) api.toast('<b>Deadlock</b>: each holds the lock the other needs'); };
          onId(api, id => step(+id[1]));
          const o = api.overlay(`<button class="sbtn pri" data-a="0">Step T1</button><button class="sbtn pri" data-a="1">Step T2</button><button class="sbtn" data-a="r">Reset</button><button class="sbtn ${st.lo.ord ? 'pri' : ''}" data-a="o">Lock order: ${st.lo.ord ? 'A before B' : 'source first'}</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'r') { st.lo = lo0(st.lo.ord); draw(); api.refresh(); }
            else if (a === 'o') { st.lo = lo0(!st.lo.ord); b.textContent = 'Lock order: ' + (st.lo.ord ? 'A before B' : 'source first'); b.classList.toggle('pri', st.lo.ord); draw(); api.refresh(); }
            else step(+a); });
          draw();
        },
        code: st => ({ title: 'transfer.c', lines: [`${K('void')} transfer(${K('struct')} acct *from, ${K('struct')} acct *to, ${K('int')} amt) {`, ...(st.lo.ord ? [`    ${K('struct')} acct *a = from &lt; to ? from : to;  ${C('// lower address')}`, `    ${K('struct')} acct *b = from &lt; to ? to : from;`, '    pthread_mutex_lock(&amp;a->m);', '    pthread_mutex_lock(&amp;b->m);'] : ['    pthread_mutex_lock(&amp;from->m);', '    pthread_mutex_lock(&amp;to->m);   ' + C('// T2 locks B, then A!'), '', '']), '    from->bal -= amt;  to->bal += amt;', '    pthread_mutex_unlock(&amp;to->m);', '    pthread_mutex_unlock(&amp;from->m);', '}'], hl: st.lo.ord ? [1, 2, 3, 4] : [1, 2] }),
        panel: st => ({ title: st.lo.ord ? 'Ordered locking' : 'Source-first locking', rows: [{ k: 'Lock A', v: st.lo.own.A >= 0 ? 'T' + (st.lo.own.A + 1) : 'free' }, { k: 'Lock B', v: st.lo.own.B >= 0 ? 'T' + (st.lo.own.B + 1) : 'free' }, { k: 'T1', v: st.lo.pc[0] > 3 ? 'done' : st.lo.wait[0] ? 'blocked' : 'ready' }, { k: 'T2', v: st.lo.pc[1] > 3 ? 'done' : st.lo.wait[1] ? 'blocked' : 'ready' }, { k: 'Deadlocked', v: st.lo.dead ? 'YES' : 'no', hl: st.lo.dead }] }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Livelock and starvation', tag: 'Concept',
        body: `<p>Two cousins of deadlock. In <b>livelock</b>, threads keep reacting to each other, grab, fail, back off, retry, in perfect lockstep: busy, but no progress.</p>
               <p>In <b>starvation</b>, the system makes progress but one thread never gets a turn: here, readers keep a readers–writer lock busy so the writer waits forever. Try each fix.</p>`,
        note: ['Real fixes', 'Ethernet solved its own livelock with <b>random exponential back-off</b> after collisions. Linux\'s <code>rwsem</code> stops new readers once a writer is waiting, so writers can\'t starve.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(lvSVG(st.lv));
          const timer = setInterval(() => { lvTick(st.lv); draw(); if (st.lv.t % 4 === 0) api.refresh(); }, 140);
          api.onLeave(() => clearInterval(timer));
          const fixName = () => st.lv.mode === 'live' ? 'Fix: random back-off' : 'Fix: writer priority';
          const o = api.overlay(`<button class="sbtn ${st.lv.mode === 'live' ? 'pri' : ''}" data-m="live">Livelock</button><button class="sbtn ${st.lv.mode === 'star' ? 'pri' : ''}" data-m="star">Starvation</button><button class="sbtn ${st.lv.fix ? 'pri' : ''}" data-f>${fixName()}: ${st.lv.fix ? 'ON' : 'OFF'}</button>`, 'bottom');
          const fb = o.querySelector('[data-f]');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { st.lv = lv0(b.dataset.m, false); o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else st.lv = lv0(st.lv.mode, !st.lv.fix);
            fb.textContent = fixName() + ': ' + (st.lv.fix ? 'ON' : 'OFF'); fb.classList.toggle('pri', st.lv.fix); draw(); api.refresh(); });
          draw();
        },
        code: st => st.lv.mode === 'live'
          ? { title: 'Polite locking that livelocks', lines: [`${K('for')} (;;) {`, '    pthread_mutex_lock(&amp;first);', `    ${K('if')} (pthread_mutex_trylock(&amp;second) == ${N(0)})`, `        ${K('break')};                 ${C('// got both')}`, '    pthread_mutex_unlock(&amp;first);  ' + C('// be polite'), st.lv.fix ? '    usleep(rand() % 1000);         ' + C('// random back-off') : '    usleep(100);                   ' + C('// same delay as the other'), '}', 'work();'], hl: st.lv.fix ? [5] : [4, 5] }
          : { title: 'pthread readers–writer lock', lines: ['pthread_rwlock_t rw;', C('// readers:'), 'pthread_rwlock_rdlock(&amp;rw);  ' + C('// many at once'), 'read_data();', 'pthread_rwlock_unlock(&amp;rw);', C('// writer:'), 'pthread_rwlock_wrlock(&amp;rw);  ' + C('// needs zero readers'), 'write_data();', 'pthread_rwlock_unlock(&amp;rw);', st.lv.fix ? C('// writer-preferring: new readers wait') : C('// glibc default prefers readers')], hl: st.lv.fix ? [9] : [6] },
        panel: st => st.lv.mode === 'live'
          ? { title: 'Livelock', rows: [{ k: 'Ticks', v: st.lv.t }, { k: 'T1 finished', v: st.lv.done[0] }, { k: 'T2 finished', v: st.lv.done[1] }, { k: 'Progress?', v: st.lv.done[0] + st.lv.done[1] ? 'yes' : 'none', hl: !(st.lv.done[0] + st.lv.done[1]) }], foot: 'Unlike deadlock, the CPUs are 100% busy.' }
          : { title: 'Starvation', rows: [{ k: 'Reads done', v: st.lv.done[0] + st.lv.done[1] + st.lv.done[2] }, { k: 'Writes done', v: st.lv.done[3], hl: !st.lv.done[3] }, { k: 'Writer waiting now', v: st.lv.wcur + ' ticks' }, { k: 'Longest wait', v: st.lv.wmax + ' ticks' }], foot: 'glibc lets you pick: <code>PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP</code>.' },
      },
      // 6 ─────────────────────────────
      {
        title: "The banker's algorithm", tag: 'Deep dive',
        body: `<p><b>Avoidance</b>: each process declares its maximum need up front. Before granting a request, the OS pretends to grant it and asks: is there still some order in which <b>every</b> process can finish? If yes the state is <b>safe</b>; if not, the request waits.</p>
               <p>Click Need cells to request units, or a process name to let it finish.</p>`,
        note: ['Try', 'Click P1\'s Need A once, then Need C twice: safe, sequence shown. Now try P0\'s Need B twice. The second request is denied: there would be no guaranteed way out. Dijkstra designed this around 1965.'],
        scene(api) {
          const st = api.st; let T = [];
          const draw = () => api.svg(bkSVG(st.bk));
          const reveal = () => { T.forEach(clearTimeout); T = []; st.bk.shown = 0; const n = st.bk.seq ? st.bk.seq.length + (st.bk.safe ? 0 : 1) : 0; for (let k = 1; k <= n; k++) T.push(setTimeout(() => { st.bk.shown = k; draw(); }, k * 260)); };
          onId(api, id => {
            const b = st.bk;
            if (id[0] === 'n') { const i = +id[1], j = +id[2], req = [0, 0, 0]; req[j] = 1; const r = bkRequest(b, i, req); if (r === 'unsafe') api.toast('Denied: <b>unsafe state</b>'); }
            else { const r = bkFinish(b, +id[1]); if (r === 'ok') api.toast(`P${id[1]} finished: resources returned`); }
            draw(); reveal(); api.refresh();
          });
          const o = api.overlay(`<button class="sbtn" data-a="p1">P1 asks (1,0,2)</button><button class="sbtn" data-a="p0">P0 asks (0,2,0)</button><button class="sbtn pri" data-a="chk">Run safety check</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'r') st.bk = bk0();
            else if (a === 'chk') { const r = safety(st.bk); st.bk.seq = r.seq; st.bk.safe = r.safe; st.bk.msg = r.safe ? 'Current state is SAFE' : 'Current state is UNSAFE'; }
            else bkRequest(st.bk, a === 'p1' ? 1 : 0, a === 'p1' ? [1, 0, 2] : [0, 2, 0]);
            draw(); reveal(); api.refresh(); });
          api.onLeave(() => T.forEach(clearTimeout));
          draw();
        },
        code: () => ({ title: 'Safety check', lines: ['work = available; finish[i] = false', `${K('repeat')}:`, `    find i ${K('with')} !finish[i] ${K('and')} need[i] ≤ work`, `    work += alloc[i]       ${C('# i finishes, returns all')}`, '    finish[i] = true', `${K('until')} no such i`, `safe = ${K('all')}(finish)`, '', C('# on a request: pretend to grant it,'), C('# run the check, roll back if unsafe')], hl: [2, 3] }),
        panel: st => ({ title: st.bk.safe ? 'Safe state' : 'Unsafe state', rows: [{ k: 'Available', v: '(' + st.bk.avail.join(', ') + ')', hl: true }, { k: 'Safe sequence', v: st.bk.seq ? st.bk.seq.map(p => 'P' + p).join(' ') || '–' : '–' }, { k: 'Finished', v: st.bk.done.reduce((a, b) => a + b, 0) + ' / 5' }], foot: 'Elegant but rare in practice: real programs don\'t know their maximum needs. Classic example from Silberschatz, <i>Operating System Concepts</i>.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Deadlock needs mutual exclusion, hold-and-wait, no preemption and circular wait. Systems prevent it (lock ordering), avoid it (banker's), or detect cycles and recover. Next: memory, starting with <b>address spaces</b>. Optional quiz:</p>`,
        quiz: [
          { q: 'Which change makes the dining philosophers deadlock-free?', o: ['Adding a sixth philosopher', 'Making everyone pick up the lower-numbered fork first', 'Eating faster', 'Thinking longer'], a: 1, why: 'A global order breaks circular wait.' },
          { q: 'A wait-for graph shows a deadlock when it has…', o: ['More than 3 nodes', 'A cycle', 'A process with no edges', 'Two resources'], a: 1, why: 'Each process in the cycle waits for the next one, forever.' },
          { q: 'Two threads keep grabbing, failing and releasing in lockstep. That is…', o: ['Deadlock', 'Livelock', 'A race condition', 'Thrashing'], a: 1, why: 'They stay busy but make no progress. Random back-off fixes it.' },
        ],
        scene(api) { const d = dp0(); dpForce(d); api.svg(SVG(680, 420, dpSVG(d))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Deadlock', sub: 'blocked forever', v: 'cycle' }, { k: 'Coffman', sub: 'all four needed', v: 'ME·HW·NP·CW' }, { k: 'Prevention', sub: 'global lock order', v: 'A < B' }, { k: 'Detection', sub: 'wait-for graph', v: 'DFS' }, { k: 'Avoidance', sub: 'safe states', v: "banker's" }, { k: 'Cousins', sub: 'no progress / no turn', v: 'livelock, starvation' }], foot: 'Next up: <b>address spaces</b>.' }),
      },
    ],
  });
})();
