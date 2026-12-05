// Lesson · Scheduling
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .sc-flat text{font:600 13px var(--sans);fill:var(--ink)} .sc-flat .mono{font:600 12px var(--mono)} .sc-flat .sm{font:500 11.5px var(--sans);fill:var(--ink2)}
    .sc-flat .lane{fill:var(--panel);stroke:var(--line);stroke-width:1} .sc-flat .wait{fill:url(#scWait);stroke:none}
    .sc-flat .cs{fill:var(--ink3)} .sc-flat .idle{fill:var(--panel2);stroke:var(--line);stroke-dasharray:3 3}
    .sc-flat .blk{stroke:var(--ink);stroke-width:1.2} .sc-flat .bt{fill:#fff;font:800 12px var(--mono);pointer-events:none}
    .sc-flat .grid{stroke:var(--line);stroke-width:1} .sc-flat .ax{font:11px var(--mono);fill:var(--ink2)}
    .sc-flat .head{stroke:var(--bad);stroke-width:2} .sc-flat .arr{fill:var(--ink)}
    .sc-flat .lbl{cursor:pointer} .sc-flat .lbl:hover rect{stroke:var(--accent)}
    .sc-flat .st{fill:var(--panel);stroke:var(--ink);stroke-width:1.5} .sc-flat .st.on{fill:var(--accent-soft);stroke:var(--accent)}
    .sc-flat .edge{stroke:var(--ink3);stroke-width:1.5;fill:none;marker-end:url(#scArr)}
    .sc-flat .tok{stroke:var(--ink);stroke-width:1.2;transition:transform .35s}
    .sc-flat .h-bg{fill:var(--panel2)} .sc-flat .h-ln{stroke:var(--line);stroke-width:3}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const COL = ['#4d8dff', '#e86fb0', '#3ccf6e', '#ff8a4c', '#b48cff'];
  const DEFS = `<defs><pattern id="scWait" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" class="h-bg"/><line x1="0" y1="0" x2="0" y2="7" class="h-ln"/></pattern>
    <marker id="scArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink3)"/></marker></defs>`;

  // ---------- CPU scheduler simulation (time in half-units so a switch can cost 0.5) ----------
  // procs: [{n, arr, burst, pri}], policy: 'FCFS' | 'RR' | 'PRI'
  function simulate(procs, policy, q = 2, cs = 0) {
    const H = 2, rem = procs.map(p => p.burst * H), fin = [], first = [], segs = [];
    const ready = []; let t = 0, cur = null, slice = 0, last = null, switches = 0, guard = 0;
    const arrive = tt => procs.forEach((p, i) => { if (p.arr * H === tt) ready.push(i); });
    const push = (p, a, b) => { const L = segs[segs.length - 1]; if (L && L.p === p && L.b === a) L.b = b; else segs.push({ p, a, b }); };
    arrive(0);
    while (fin.filter(x => x != null).length < procs.length && guard++ < 2000) {
      if (policy === 'PRI' && ready.length) {
        const best = ready.reduce((b, i) => procs[i].pri < procs[b].pri ? i : b, ready[0]);
        if (cur == null || procs[best].pri < procs[cur].pri) { if (cur != null) ready.push(cur); ready.splice(ready.indexOf(best), 1); cur = best; }
      }
      if (cur == null && ready.length) { cur = ready.shift(); slice = q * H; }
      if (cur == null) { push('idle', t, t + 1); t++; arrive(t); continue; }
      if (last != null && last !== cur && cs > 0) {
        for (let k = 0; k < cs * H; k++) { push('cs', t, t + 1); t++; arrive(t); }
      }
      if (last != null && last !== cur) switches++;
      if (first[cur] == null) first[cur] = t;
      push(cur, t, t + 1); rem[cur]--; slice--; last = cur; t++; arrive(t);
      if (rem[cur] === 0) { fin[cur] = t; cur = null; }
      else if (policy === 'RR' && slice <= 0) { ready.push(cur); cur = null; }
    }
    const S = v => v / H;
    const wait = procs.map((p, i) => S(fin[i]) - p.arr - p.burst), resp = procs.map((p, i) => S(first[i]) - p.arr);
    return { segs: segs.map(s => ({ p: s.p, a: S(s.a), b: S(s.b) })), fin: fin.map(S), wait, resp, total: S(t), switches,
      avgWait: wait.reduce((a, b) => a + b, 0) / procs.length, avgResp: resp.reduce((a, b) => a + b, 0) / procs.length,
      busy: segs.filter(s => typeof s.p === 'number').reduce((a, s) => a + S(s.b - s.a), 0) };
  }
  const PN = { FCFS: 'First come, first served', RR: 'Round robin (q = 2)', PRI: 'Priority' };

  function gantt(procs, R, tNow, o = {}) {
    const W = 640, x0 = 62, x1 = 620, T = Math.max(R.total, o.minT || 0), sx = v => x0 + (x1 - x0) * v / T, laneY = i => 84 + i * 40;
    let s = `<svg class="scene sc-flat" viewBox="0 0 ${W} ${o.h || 330}">${DEFS}`;
    for (let k = 0; k <= T; k += T > 24 ? 4 : 2) s += `<line class="grid" x1="${sx(k)}" y1="18" x2="${sx(k)}" y2="${laneY(procs.length) - 6}"/><text class="ax" x="${sx(k)}" y="12" text-anchor="middle">${k}</text>`;
    s += `<text x="10" y="44" style="font-weight:800">CPU</text>`;
    R.segs.forEach(g => {
      if (g.a >= tNow) return; const b = Math.min(g.b, tNow), w = sx(b) - sx(g.a);
      if (g.p === 'idle') s += `<rect class="idle" x="${sx(g.a)}" y="24" width="${w}" height="32"/>`;
      else if (g.p === 'cs') s += `<rect class="cs" x="${sx(g.a)}" y="24" width="${w}" height="32"/>`;
      else { s += `<rect class="blk" x="${sx(g.a)}" y="24" width="${w}" height="32" rx="3" style="fill:${COL[g.p]}"/>`; if (w > 22) s += `<text class="bt" x="${sx(g.a) + w / 2}" y="45" text-anchor="middle">${procs[g.p].n}</text>`; }
    });
    if (!o.noLanes) procs.forEach((p, i) => {
      const y = laneY(i), f = R.fin[i];
      s += `<g class="lbl" data-id="p${i}"><rect x="6" y="${y}" width="48" height="28" rx="6" style="fill:${COL[i]};stroke:var(--ink);stroke-width:1.2"/><text class="bt" x="30" y="${y + 18}" text-anchor="middle">${p.n}</text></g>`;
      s += `<rect class="lane" x="${x0}" y="${y}" width="${x1 - x0}" height="28" rx="4"/>`;
      if (tNow > p.arr) s += `<rect class="wait" x="${sx(p.arr)}" y="${y + 4}" width="${sx(Math.min(f, tNow)) - sx(p.arr)}" height="20"/>`;
      R.segs.filter(g => g.p === i && g.a < tNow).forEach(g => s += `<rect class="blk" x="${sx(g.a)}" y="${y + 2}" width="${sx(Math.min(g.b, tNow)) - sx(g.a)}" height="24" rx="3" style="fill:${COL[i]}"/>`);
      s += `<path class="arr" d="M${sx(p.arr)} ${y - 1} l-5 -7 h10z"/>`;
      if (tNow >= f) s += `<text class="mono" x="${Math.min(sx(f) + 6, x1 - 50)}" y="${y + 19}" style="font-size:11px">${R.wait[i] ? 'waited ' + R.wait[i] : 'no wait'}</text>`;
    });
    if (tNow < T) s += `<line class="head" x1="${sx(tNow)}" y1="18" x2="${sx(tNow)}" y2="${o.noLanes ? 60 : laneY(procs.length) - 6}"/>`;
    return s;
  }

  // ---------- I/O blocking simulation ----------
  const IOJ = [{ n: 'A', seq: [['cpu', 2], ['io', 4], ['cpu', 2]] }, { n: 'B', seq: [['cpu', 3], ['io', 3], ['cpu', 1]] }, { n: 'C', seq: [['cpu', 4]] }];
  function simIO(multi) {
    const J = IOJ.map(j => ({ k: 0, left: j.seq[0][1] })), len = i => IOJ[i].seq.length, ph = i => IOJ[i].seq[J[i].k][0];
    const cpu = [], disk = [], states = []; const ready = [0, 1, 2], dq = []; let cur = null, io = null;
    const adv = i => { J[i].left--; if (J[i].left > 0) return false; J[i].k++; if (J[i].k < len(i)) J[i].left = IOJ[i].seq[J[i].k][1]; return true; };
    for (let t = 0; t < 60; t++) {
      if (cur == null && ready.length) cur = ready.shift();
      if (io == null && dq.length) io = dq.shift();
      states.push(IOJ.map((j, i) => J[i].k >= len(i) ? 'done' : ph(i) === 'io' ? 'blocked' : i === cur ? 'running' : 'ready'));
      if (J.every((x, i) => x.k >= len(i))) break;
      const run = cur != null && ph(cur) === 'cpu' ? cur : null;
      cpu.push(run); disk.push(io);
      // CPU-waits mode: the process keeps the CPU even while its disk read runs
      if (run != null && adv(run)) { if (J[run].k < len(run)) dq.push(run); if (multi || J[run].k >= len(run)) cur = null; }
      if (io != null && adv(io)) { const i = io; io = null; if (J[i].k < len(i) && multi) ready.push(i); }
    }
    const T = cpu.length, used = cpu.filter(x => x != null).length;
    return { cpu, disk, states, T, util: Math.round(used / T * 100) };
  }

  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + '\u00a0'.repeat(sp.length))); return c; }; } }); return L; };
  Course.register(fixWS({
    id: 'scheduling',
    state: () => ({ slice: 6, prog: [0, 0, 0], curApp: 0, switches: 0, procs: [{ n: 'P1', arr: 0, burst: 8, pri: 3 }, { n: 'P2', arr: 1, burst: 4, pri: 1 }, { n: 'P3', arr: 2, burst: 2, pri: 4 }, { n: 'P4', arr: 3, burst: 5, pri: 2 }], pol: 'FCFS', tNow: 99, q: 2, tq: 99, multi: true, tio: 99, cores: null, bal: false, ctick: 0, cdone: 0, cend: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One CPU, many programs', tag: 'Concept',
        body: `<p>Your music plays, a download runs and you type, all on what may be <b>one CPU core</b>. The trick: the OS gives each program a tiny <b>time slice</b>, then switches to the next.</p>
               <p>Make the slices long and you can see the switching. Make them short and everything seems to run at once.</p>`,
        note: ['Real numbers', 'Real time slices are a few <b>milliseconds</b>. That\'s hundreds of switches every second, far too fast for you to notice.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const APPS = [['Music', '#e86fb0'], ['Download', '#4d8dff'], ['Editor', '#3ccf6e']];
          let ticks = 0;
          const draw = () => {
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 12.4, 9.4, .4, { cls: 'board' });
            APPS.forEach((a, i) => {
              const y = .2 + i * 2.3, run = st.curApp === i;
              s += `<g style="--tint:${a[1]}">` + Iso.box(.3, y, 0, 2.6, 1.3, .6, { cls: run ? 'tint' : 'plain', extra: Iso.textL(1.6, y + 1.3, .3, a[0], '', 11) }) + '</g>';
              s += Iso.box(3.3, y + .3, 0, 7.2, .7, .2, { cls: 'plain' });
              const w = Math.max(.05, 7.2 * st.prog[i] / 100);
              s += `<g style="--tint:${a[1]}">` + Iso.box(3.3, y + .3, .2, w, .7, .3, { cls: 'tint' }) + '</g>';
            });
            const cy = 7.2, ay = .2 + st.curApp * 2.3;
            s += Iso.line([[9.6, cy + .8, .02], [2.9, ay + .65, .02]], 'wire live');
            s += Iso.box(8.5, cy, 0, 2.2, 1.6, .8, { cls: 'on', extra: Iso.textL(9.6, cy + 1.6, .4, 'CPU', '', 12) });
            s += Iso.pill(6, 9.6, 0, 'running: ' + APPS[st.curApp][0], 'acc', 0);
            paint(api, Iso.svg(s, 30));
          };
          t.every(40, () => {
            st.prog[st.curApp] = (st.prog[st.curApp] + 1.2) % 100; ticks++;
            const sliceTicks = Math.max(1, Math.round(2 ** st.slice / 4));
            if (ticks >= sliceTicks) { ticks = 0; st.curApp = (st.curApp + 1) % 3; st.switches++; }
            draw();
          });
          t.every(500, () => api.refresh());
          const o = api.overlay(`<span class="slider">time slice <input type="range" min="0" max="7" value="${st.slice}" id="sl"><b id="sv"></b></span>`, 'bottom');
          const lab = () => o.querySelector('#sv').textContent = (2 ** st.slice * 10) + ' ms';
          o.querySelector('#sl').oninput = e => { st.slice = +e.target.value; lab(); api.refresh(); if (st.slice === 0) api.toast('Now they all seem to run at once'); };
          lab(); draw();
        },
        code: st => ({ title: 'The scheduler loop (pseudocode)', lines: ['<span class="k">loop</span>:', '    p = ready_queue.<span class="k">pop</span>()', `    <span class="k">run</span>(p, slice = <span class="n">${2 ** st.slice * 10} ms</span>)`, '    <span class="c">// a timer interrupt fires: time\'s up</span>', '    ready_queue.<span class="k">push</span>(p)'], hl: [2] }),
        panel: st => ({ title: 'Time slicing (slowed down)', rows: [{ k: 'Slice', v: (2 ** st.slice * 10) + ' ms' }, { k: 'Switches / second', v: Math.round(1000 / (2 ** st.slice * 10)), hl: true }, { k: 'Running now', v: ['Music', 'Download', 'Editor'][st.curApp] }],
          foot: 'What forces a program off the CPU? A <b>timer interrupt</b> (remember interrupts?). The OS sets a hardware timer, and when it fires, the kernel takes over.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The scheduler simulator', tag: 'Play',
        body: `<p>The rule for picking who runs next is the <b>scheduling policy</b>. Same four jobs, three policies. Watch the Gantt chart and the <b>waiting time</b> (striped).</p>
               <p>Switch policy, and click a job's label to change its length.</p>`,
        note: ['Convoy effect', 'With first-come-first-served, one long job at the front makes every short job behind it wait, like a slow truck on a one-lane road.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => { const R = simulate(st.procs, st.pol, 2); paint(api, gantt(st.procs, R, st.tNow) + '</svg>'); api.refresh(); };
          const play = () => { t.clear(); st.tNow = 0; const T = simulate(st.procs, st.pol, 2).total; const iv = t.every(60, () => { st.tNow = Math.min(T, st.tNow + .25); draw(); if (st.tNow >= T) { clearInterval(iv); } }); };
          const o = api.overlay(Object.keys(PN).map(k => `<button class="sbtn${k === st.pol ? ' pri' : ''}" data-p="${k}">${PN[k]}</button>`).join('') + `<button class="sbtn" id="rnd">🎲 New jobs</button>`, 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.pol = b.dataset.p; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); play(); });
          o.querySelector('#rnd').onclick = () => { st.procs.forEach((p, i) => { p.burst = 1 + Math.floor(Math.random() * 8); p.arr = i === 0 ? 0 : Math.floor(Math.random() * 6); p.pri = 1 + Math.floor(Math.random() * 4); }); play(); };
          onClick(api, id => { if (id[0] !== 'p') return; const p = st.procs[+id.slice(1)]; p.burst = p.burst % 9 + 1; play(); });
          play();
        },
        code: st => ({ title: 'Picking the next job', lines: st.pol === 'FCFS'
          ? ['<span class="c">// first come, first served</span>', 'p = queue.<span class="k">pop_front</span>()', '<span class="k">run</span>(p) <span class="k">until</span> it finishes']
          : st.pol === 'RR' ? ['<span class="c">// round robin, quantum = 2</span>', 'p = queue.<span class="k">pop_front</span>()', '<span class="k">run</span>(p, <span class="n">2</span> units)', '<span class="k">if</span> !p.done: queue.<span class="k">push_back</span>(p)']
          : ['<span class="c">// preemptive priority (1 = most urgent)</span>', 'p = queue.<span class="k">min_by</span>(priority)', '<span class="k">run</span>(p) <span class="k">until</span> done <span class="k">or</span>', '    a more urgent job arrives'], hl: [1] }),
        panel: st => { const r = k => simulate(st.procs, k, 2);
          return { title: 'Average waiting time', rows: Object.keys(PN).map(k => ({ k: PN[k], v: r(k).avgWait.toFixed(2), hl: k === st.pol })).concat([{ k: 'Jobs', sub: 'length · priority', v: st.procs.map(p => p.burst + '·' + p.pri).join(' ') }]),
            foot: 'No policy wins everywhere. Shortest jobs first minimises waiting, but you rarely know a job\'s length in advance.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Switching isn\'t free', tag: 'Concept',
        body: `<p>A <b>context switch</b> saves one process's registers, loads another's, and switches memory maps. The caches are then full of the old process's data, so the new one starts slowly.</p>
               <p>Grey slivers are switches. Shrink the quantum: snappier response, but more time wasted.</p>`,
        note: ['Exaggerated', 'Here a switch costs half a time unit so you can see it. A real switch takes a few <b>microseconds</b>, against slices of a few milliseconds.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => { const R = simulate(st.procs, 'RR', st.q, .5); paint(api, gantt(st.procs, R, st.tq, { minT: 28 }) + '</svg>'); api.refresh(); };
          const play = () => { t.clear(); st.tq = 0; const T = simulate(st.procs, 'RR', st.q, .5).total; const iv = t.every(50, () => { st.tq = Math.min(T, st.tq + .3); draw(); if (st.tq >= T) clearInterval(iv); }); };
          const o = api.overlay(`<span class="slider">quantum <input type="range" min="1" max="8" value="${st.q}" id="q"><b id="qv">${st.q}</b></span><button class="sbtn" id="re">↺ Replay</button>`, 'bottom');
          o.querySelector('#q').oninput = e => { st.q = +e.target.value; o.querySelector('#qv').textContent = st.q; st.tq = 99; draw(); };
          o.querySelector('#re').onclick = play;
          play();
        },
        code: st => ({ title: 'A context switch (simplified)', lines: ['<span class="c">// timer interrupt: kernel takes over</span>', '<span class="k">save</span>(old.regs)      <span class="c">// PC, SP, all registers</span>', 'next = <span class="k">pick_next</span>()', '<span class="k">load_page_table</span>(next) <span class="c">// x86: write CR3</span>', '<span class="k">restore</span>(next.regs)', '<span class="k">return_to_user</span>()     <span class="c">// resumes next</span>'], hl: [1, 3, 4] }),
        panel: st => { const R = simulate(st.procs, 'RR', st.q, .5), sw = R.segs.filter(g => g.p === 'cs').reduce((a, g) => a + g.b - g.a, 0);
          return { title: `Round robin, quantum ${st.q}`, rows: [{ k: 'Context switches', v: R.switches }, { k: 'Time lost switching', v: sw.toFixed(1) + ' units', hl: true }, { k: 'Useful CPU', v: Math.round(R.busy / R.total * 100) + '%' }, { k: 'Avg response', sub: 'arrive → first run', v: R.avgResp.toFixed(2) }],
            foot: 'Linux does not use one fixed quantum: its scheduler hands out slices so each task gets a fair share of a short target period.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Waiting for the disk', tag: 'Play',
        body: `<p>Most programs don't compute all the time. They read a file, then wait millions of CPU cycles for the disk. A waiting process is <b>blocked</b>; the OS runs someone else.</p>
               <p>When the disk finishes, an <b>interrupt</b> moves the process back to <b>ready</b>. Compare with a CPU that just sits and waits.</p>`,
        note: ['Three states', 'Every process is <b>running</b>, <b>ready</b> (wants the CPU) or <b>blocked</b> (waiting for something). The scheduler only chooses among the ready ones.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const R = simIO(st.multi), T = 22, W = 640, x0 = 62, x1 = 620, sx = v => x0 + (x1 - x0) * v / T, tn = Math.min(st.tio, R.T);
            let s = `<svg class="scene sc-flat" viewBox="0 0 ${W} 400">${DEFS}`;
            for (let k = 0; k <= T; k += 2) s += `<line class="grid" x1="${sx(k)}" y1="18" x2="${sx(k)}" y2="122"/><text class="ax" x="${sx(k)}" y="12" text-anchor="middle">${k}</text>`;
            [['CPU', R.cpu, 24], ['Disk', R.disk, 76]].forEach(([n, row, y]) => {
              s += `<text x="10" y="${y + 21}" style="font-weight:800">${n}</text><rect class="lane" x="${x0}" y="${y}" width="${x1 - x0}" height="32" rx="4"/>`;
              row.forEach((p, k) => { if (k >= tn) return; s += p == null ? (n === 'CPU' ? `<rect class="idle" x="${sx(k)}" y="${y}" width="${sx(k + 1) - sx(k)}" height="32"/>` : '') : `<rect class="blk" x="${sx(k)}" y="${y}" width="${sx(k + 1) - sx(k)}" height="32" style="fill:${COL[p]}"/><text class="bt" x="${(sx(k) + sx(k + 1)) / 2}" y="${y + 21}" text-anchor="middle">${IOJ[p].n}</text>`; });
            });
            if (tn < R.T) s += `<line class="head" x1="${sx(tn)}" y1="18" x2="${sx(tn)}" y2="122"/>`;
            // state diagram
            const S = { running: [320, 170], ready: [140, 300], blocked: [500, 300] }, snap = R.states[Math.min(Math.floor(tn), R.states.length - 1)];
            s += `<path class="edge" d="M178 280 Q 200 200 268 178"/><path class="edge" d="M300 196 Q 230 250 190 286"/><path class="edge" d="M372 180 Q 450 200 470 270"/><path class="edge" d="M455 312 Q 320 350 192 312"/>`;
            s += `<text class="sm" x="196" y="216">picked</text><text class="sm" x="236" y="262">slice over</text><text class="sm" x="440" y="214">reads disk</text><text class="sm" x="270" y="354">interrupt: disk done</text>`;
            Object.entries(S).forEach(([k, [x, y]]) => { const here = snap.map((v, i) => v === k ? i : -1).filter(i => i >= 0); s += `<rect class="st ${here.length ? 'on' : ''}" x="${x - 60}" y="${y - 24}" width="120" height="48" rx="24"/><text x="${x}" y="${y - 4}" text-anchor="middle">${k}</text>`; here.forEach((i, j) => s += `<circle class="tok" cx="${x - (here.length - 1) * 11 + j * 22}" cy="${y + 12}" r="9" style="fill:${COL[i]}"/>`); });
            const dn = snap.map((v, i) => v === 'done' ? IOJ[i].n : '').filter(Boolean);
            s += `<text class="sm" x="610" y="390" text-anchor="end">finished: ${dn.join(', ') || '—'}</text>`;
            paint(api, s + '</svg>'); api.refresh();
          };
          const play = () => { t.clear(); st.tio = 0; const T = simIO(st.multi).T; const iv = t.every(70, () => { st.tio = Math.min(T, st.tio + .2); draw(); if (st.tio >= T) { clearInterval(iv); api.toast(`CPU busy ${simIO(st.multi).util}% of the time`); } }); };
          const o = api.overlay(`<button class="sbtn pri" id="m"></button><button class="sbtn" id="re">↺ Replay</button>`, 'bottom');
          const lab = () => o.querySelector('#m').textContent = st.multi ? 'Mode: switch while waiting' : 'Mode: CPU waits (no multitasking)';
          o.querySelector('#m').onclick = () => { st.multi = !st.multi; lab(); play(); };
          o.querySelector('#re').onclick = play;
          lab(); play();
        },
        code: st => ({ title: 'What blocking looks like', lines: ['n = <span class="k">read</span>(fd, buf, <span class="n">4096</span>);', '<span class="c">// kernel: start the disk request,</span>', '<span class="c">// mark this process BLOCKED,</span>', '<span class="c">// schedule() another one.</span>', '<span class="c">// …disk interrupt arrives…</span>', '<span class="c">// mark it READY again; read() returns</span>'], hl: st.multi ? [2, 3] : [0] }),
        panel: st => { const a = simIO(true), b = simIO(false);
          return { title: 'Same three jobs', rows: [{ k: 'CPU waits', sub: 'finish time', v: b.T }, { k: 'Switch while waiting', sub: 'finish time', v: a.T }, { k: 'CPU busy', v: (st.multi ? a : b).util + '%', hl: true }],
            foot: 'An SSD read takes around 100 µs. At 3 GHz that\'s about <b>300,000</b> cycles the CPU would waste waiting.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Many cores, many queues', tag: 'Deep dive',
        body: `<p>Modern CPUs have several cores. Linux keeps a <b>run queue per core</b>. If one core's queue piles up while others sit idle, the scheduler <b>migrates</b> tasks: <b>load balancing</b>.</p>
               <p>Spawn tasks on core 0, with balancing off and then on.</p>`,
        note: ['Why not migrate always?', 'A task\'s data sits warm in its core\'s cache. Move it and it starts cold. So schedulers only rebalance when the imbalance is worth it, and prefer cores that share a cache.'],
        scene(api) {
          const st = api.st, t = timers(api);
          if (!st.cores) st.cores = [[], [], [], []];
          let moved = null;
          const draw = () => {
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 12.4, 9.2, .4, { cls: 'board' });
            st.cores.forEach((q, c) => {
              const x = .3 + c * 3.05;
              s += Iso.box(x, .3, 0, 2.4, 8.4, .15, { cls: 'plain' });
            });
            st.cores.forEach((q, c) => {
              const x = .3 + c * 3.05;
              // queue: task cubes stacked toward the back, front task on the core
              q.slice().reverse().forEach((tk, j) => { const k = q.length - 1 - j, y = 6.2 - k * 1.05; if (k === 0) return; s += `<g style="--tint:${COL[tk.c]}">` + Iso.box(x + .6, y, .15, 1.2, .85, .8, { cls: 'tint' + (tk === moved ? ' pop' : '') }) + '</g>'; });
              s += Iso.box(x, 7.2, .15, 2.4, 1.5, 1, { cls: q.length ? 'on' : '', extra: Iso.textL(x + 1.2, 8.7, .5, 'CORE ' + c, '', 11) });
              if (q[0]) s += `<g style="--tint:${COL[q[0].c]}">` + Iso.box(x + .6, 7.5, 1.15, 1.2, .9, .3 + .5 * q[0].rem / 4, { cls: 'tint' }) + '</g>';
            });
            if (!st.cores.some(q => q.length) && !st.cdone) s += Iso.pill(6, 4.5, .3, 'press "Spawn 8 tasks"', 'soft blink', 0);
            paint(api, Iso.svg(s, 30)); api.refresh();
          };
          const tick = () => {
            if (!st.cores.some(q => q.length)) return;
            st.ctick++;
            st.cores.forEach(q => { if (q[0]) { q[0].rem--; if (q[0].rem <= 0) { q.shift(); st.cdone++; } } });
            moved = null;
            if (st.bal) { const L = st.cores.map(q => q.length), mx = L.indexOf(Math.max(...L)), mn = L.indexOf(Math.min(...L)); if (L[mx] - L[mn] >= 2) { moved = st.cores[mx].pop(); st.cores[mn].push(moved); } }
            if (!st.cores.some(q => q.length)) { st.cend = st.ctick; api.toast(`All done in ${st.ctick} ticks`); }
            draw();
          };
          t.every(450, tick);
          const o = api.overlay(`<button class="sbtn pri" id="sp">Spawn 8 tasks on core 0</button><button class="sbtn" id="b"></button>`, 'bottom');
          const lab = () => o.querySelector('#b').textContent = st.bal ? 'Load balancing: ON' : 'Load balancing: OFF';
          o.querySelector('#sp').onclick = () => { st.cores = [[], [], [], []]; for (let i = 0; i < 8; i++) st.cores[0].push({ c: i % COL.length, rem: 4 }); st.ctick = 0; st.cdone = 0; st.cend = null; draw(); };
          o.querySelector('#b').onclick = () => { st.bal = !st.bal; lab(); api.refresh(); };
          lab(); draw();
        },
        code: st => ({ title: 'Load balancing (simplified)', lines: ['<span class="c">// runs periodically on each core</span>', 'busiest = <span class="k">max</span>(cores, key=queue_len)', 'idlest  = <span class="k">min</span>(cores, key=queue_len)', '<span class="k">if</span> busiest.len - idlest.len >= <span class="n">2</span>:', '    <span class="k">migrate</span>(busiest.queue.<span class="k">pop</span>(), idlest)'], hl: st.bal ? [3, 4] : [] }),
        panel: st => ({ title: 'Run queues', rows: (st.cores || [[], [], [], []]).map((q, c) => ({ k: 'Core ' + c, v: q.length + ' tasks', hl: q.length > 2 })).concat([{ k: 'Ticks', v: st.cend ?? st.ctick }, { k: 'Done', v: st.cdone + ' / 8' }]),
          foot: 'Without balancing, 8 tasks on one core take 8× as long while 3 cores idle. With it, they finish about 4× sooner.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Slices, policies, switches, queues. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'How can one CPU core seem to run many programs at once?', o: ['It runs them all in the same instant', 'It switches between them in tiny time slices', 'Each program gets its own transistor', 'It only runs the newest one'], a: 1, why: 'Slices of a few ms, switched by timer interrupts, too fast to notice.' },
          { q: 'Why can a very small round-robin quantum be bad?', o: ['Programs run in the wrong order', 'Too much time goes to context switches', 'It uses more RAM', 'Long jobs never run'], a: 1, why: 'Every switch costs time and cools the caches.' },
          { q: 'A process starts reading a file from disk. What does the OS do?', o: ['Waits with the CPU idle', 'Marks it blocked and runs another process', 'Kills the process', 'Restarts the disk'], a: 1, why: 'Blocked processes leave the CPU; an interrupt makes them ready again.' },
        ],
        scene(api) {
          const st = api.st;
          paint(api, gantt(st.procs, simulate(st.procs, 'RR', 2), 999, { noLanes: true, h: 120 }) + `<text x="320" y="96" text-anchor="middle" class="sm">round robin: everyone gets a turn</text></svg>`);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Time slice', sub: 'a few ms each', v: 'quantum' }, { k: 'Policies', sub: 'FCFS · RR · priority', v: '3' }, { k: 'Context switch', sub: 'save + restore', v: '~µs' }, { k: 'States', sub: 'running · ready · blocked', v: '3' }, { k: 'Multicore', sub: 'queue per core', v: 'balance' }],
          foot: 'Next up: <b>file systems</b>, how a disk full of numbered blocks becomes folders and files.' }),
      },
    ],
  }));
})();
