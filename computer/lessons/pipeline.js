// Lesson · Pipelining
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.na{animation:none} svg .pl-t{fill:var(--ink);font:600 12px var(--sans)} svg .pl-m{fill:var(--ink);font:700 12px var(--mono)} svg .pl-s{fill:var(--ink2);font:600 11px var(--mono)}
    svg .pl-cell{font:700 11px var(--mono);fill:#fff;pointer-events:none} svg .pl-gl{stroke:var(--line);stroke-width:1}
    svg .pl-now{fill:var(--on);opacity:.16} svg .pl-hd{fill:var(--ink2);font:700 11px var(--mono)} svg .pl-hd.cur{fill:var(--ink)}
    svg .pl-st rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .pl-st.busy rect{stroke:none}
    svg .pl-st text{font:700 12px var(--mono);fill:var(--ink2)} svg .pl-st.busy text{fill:#fff}
    svg .pl-bad{fill:var(--bad);font:700 11px var(--sans)} svg .pl-x{stroke:var(--bad);stroke-width:2}
    svg .pl-arrow{stroke:var(--bad);stroke-width:2.5;fill:none;marker-end:url(#pl-ah)} svg #pl-ah path{fill:var(--bad)}
    svg .pl-stall{fill:url(#pl-hatch)} svg .pl-hb{fill:var(--panel2)} svg .pl-hl{stroke:var(--ink3);stroke-width:2}
    svg .pl-pipe{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .pl-latch{fill:var(--ink)} svg .pl-dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5}
    svg .pl-bar{fill:var(--accent)} svg .pl-bar2{fill:var(--on)} svg .pl-big{fill:var(--ink);font:800 20px var(--sans)}`;
  document.head.appendChild(css);
  const paint = (api, html) => { const again = !!api.stage.firstElementChild; api.svg(html); if (again) api.stage.firstElementChild.classList.add('na'); };
  const cw = f => st => { const c = f(st); c.lines = c.lines.map(l => '<span>' + l + '</span>'); return c; };
  const STC = { IF: '#4f86e8', ID: '#16a394', EX: '#e59a12', MEM: '#b46ad6', WB: '#e0663d', Wash: '#4f86e8', Dry: '#e0663d', Fold: '#16a394' };
  const ST5 = ['IF', 'ID', 'EX', 'MEM', 'WB'];

  // ---------- in-order 5-stage scheduler ----------
  // ins: { t, dst, src:[], load, br, flush }   mode: 'none' | 'stall' | 'fwd'
  function sched(prog, mode) {
    const out = []; let prev = null, brE = null;
    prog.forEach((ins, i) => {
      const r = { t: ins.t, c: ins.c, cells: [], flush: !!ins.flush };
      let f = i === 0 ? 1 : out[i - 1].idS;
      if (!ins.flush && brE != null) { f = brE + 1; brE = null; }
      const idS = Math.max(f + 1, prev ? prev.d + 1 : 0);
      let ready = idS;
      if (!ins.flush) for (const s of ins.src || []) {
        const p = [...out].reverse().find(q => !q.flush && q.dst === s); if (!p) continue;
        const need = mode === 'fwd' ? (p.load ? p.m : p.e) : p.w;
        if (need > idS) { if (mode === 'none') r.wrong = (r.wrong ? r.wrong + ' & ' : '') + s; ready = Math.max(ready, need); }
      }
      const d = mode === 'none' ? idS : ready;
      Object.assign(r, { f, idS, d, e: d + 1, m: d + 2, w: d + 3, dst: ins.dst, load: ins.load });
      for (let c = f; c < idS; c++) r.cells.push({ c, s: 'IF', stall: c > f });
      for (let c = idS; c <= d; c++) r.cells.push({ c, s: 'ID', stall: c > idS });
      r.cells.push({ c: r.e, s: 'EX' }, { c: r.m, s: 'MEM' }, { c: r.w, s: 'WB' });
      if (ins.br) brE = r.e;
      out.push(r); if (!ins.flush) prev = r;
    });
    // cut flushed instructions at the cycle the branch resolved
    let cut = null;
    out.forEach((r, i) => { if (prog[i].br) cut = r.e; else if (r.flush) r.cells = r.cells.filter(x => x.c <= cut).map(x => ({ ...x, x: true })); });
    return out;
  }
  const lastCycle = rows => Math.max(...rows.flatMap(r => r.cells.map(x => x.c)));

  // ---------- instructions × cycles diagram ----------
  function grid(rows, cur, o = {}) {
    const stages = o.stages || ST5, W = 680, lab = o.lab || 128, nc = o.nc || Math.max(lastCycle(rows), 9);
    const cwid = Math.min(50, (W - lab - 10) / nc), rh = o.rh || 34, top = o.strip === false ? 10 : 92, hdr = 26;
    const H = top + hdr + rows.length * rh + 16 + (o.extraH || 0);
    let s = `<defs><pattern id="pl-hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" class="pl-hb"/><line x1="0" y1="0" x2="0" y2="7" class="pl-hl"/></pattern>
      <marker id="pl-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
    // stage strip: what is in each stage right now
    if (o.strip !== false) {
      const sw = Math.min(120, (W - 20) / stages.length - 10), x0 = (W - stages.length * (sw + 10) + 10) / 2;
      s += `<text class="pl-s" x="${W / 2}" y="14" text-anchor="middle">${cur ? (o.cycleName ? o.cycleName(cur) : 'cycle ' + cur) : 'press Play or Step'}</text>`;
      stages.forEach((sg, k) => {
        const occ = rows.find(r => r.cells.some(x => x.c === cur && x.s === sg && !x.stall && !x.x));
        const stl = rows.find(r => r.cells.some(x => x.c === cur && x.s === sg && x.stall));
        const x = x0 + k * (sw + 10);
        s += `<g class="pl-st ${occ ? 'busy' : ''}"><rect x="${x}" y="24" width="${sw}" height="54" rx="10" ${occ ? `style="fill:${STC[sg]}"` : ''}/>
          <text x="${x + sw / 2}" y="42" text-anchor="middle">${sg}</text><text x="${x + sw / 2}" y="62" text-anchor="middle" style="font-size:11px">${occ ? occ.t : stl ? 'stalled' : '—'}</text></g>`;
        if (k < stages.length - 1) s += `<path d="M${x + sw + 2} 51 l6 0" stroke="var(--ink3)" stroke-width="2"/>`;
      });
    }
    const gy = top + hdr;
    if (cur) s += `<rect class="pl-now" x="${lab + (cur - 1) * cwid}" y="${top}" width="${cwid}" height="${hdr + rows.length * rh}" rx="4"/>`;
    for (let c = 1; c <= nc; c++) s += `<text class="pl-hd ${c === cur ? 'cur' : ''}" x="${lab + (c - 0.5) * cwid}" y="${top + 17}" text-anchor="middle">${o.hdr ? o.hdr(c) : c}</text>`;
    rows.forEach((r, i) => {
      const y = gy + i * rh;
      s += `<line class="pl-gl" x1="6" x2="${lab + nc * cwid}" y1="${y}" y2="${y}"/>`;
      s += `<text class="pl-m" x="10" y="${y + rh / 2 + 4}" ${r.flush ? 'opacity=".5"' : ''}>${r.t}</text>`;
      if (r.c) s += `<text class="pl-s" x="${lab - 6}" y="${y + rh / 2 + 4}" text-anchor="end">${r.c}</text>`;
      r.cells.filter(x => x.c <= cur).forEach(x => {
        const cx = lab + (x.c - 1) * cwid + 2, w = cwid - 4;
        s += `<rect x="${cx}" y="${y + 4}" width="${w}" height="${rh - 8}" rx="6" ${x.stall ? 'class="pl-stall"' : `style="fill:${STC[x.s]}"`} ${x.x ? 'opacity=".35"' : ''}/>`;
        s += `<text class="pl-cell" x="${cx + w / 2}" y="${y + rh / 2 + 4}" text-anchor="middle" ${x.stall ? 'style="fill:var(--ink2)"' : ''} ${x.x ? 'opacity=".6"' : ''}>${x.stall ? (cwid > 44 ? 'stall' : '··') : (cwid < 40 && x.s === 'MEM' ? 'ME' : x.s)}</text>`;
        if (x.x) s += `<line class="pl-x" x1="${cx}" y1="${y + rh / 2}" x2="${cx + w}" y2="${y + rh / 2}"/>`;
      });
      if (r.wrong && r.e <= cur) s += `<text class="pl-bad" x="${lab + r.w * cwid + 6}" y="${y + rh / 2 + 4}">reads old ${r.wrong}!</text>`;
    });
    (o.fwd || []).forEach(([ri, c1, rj, c2]) => {
      if (c2 > cur) return;
      const x1 = lab + (c1 - 0.5) * cwid, y1 = gy + ri * rh + rh - 6, x2 = lab + (c2 - 0.5) * cwid - 6, y2 = gy + rj * rh + 8;
      s += `<path class="pl-arrow" d="M${x1} ${y1} C ${x1} ${y2 - 4}, ${x2 - 10} ${y1 + 6}, ${x2} ${y2}"/>`;
    });
    return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  }

  // play / step / reset controls for any "cycle" animation; extra buttons use data-m
  function player(api, o) {
    let timer = null;
    const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button>${o.extra || ''}`, 'bottom');
    const btn = ov.querySelector('[data-a=play]');
    const stop = () => { clearInterval(timer); timer = null; btn.textContent = '▶ Play'; };
    const step = () => { if (o.get() >= o.max()) { stop(); o.done && o.done(); return; } o.set(o.get() + 1); o.draw(); api.refresh(); if (o.get() >= o.max()) { stop(); o.done && o.done(); } };
    ov.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'play') { if (timer) return stop(); if (o.get() >= o.max()) o.set(0); timer = setInterval(step, o.ms || 600); btn.textContent = '⏸ Pause'; }
      else if (b.dataset.a === 'step') { stop(); step(); }
      else if (b.dataset.a === 'reset') { stop(); o.set(0); o.draw(); api.refresh(); }
      else if (b.dataset.m) { stop(); o.mode(b.dataset.m); ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); o.draw(); api.refresh(); }
    });
    api.onLeave(stop);
    o.draw();
  }

  // ---------- programs ----------
  const P_SIMPLE = [{ t: 'LDA 12', c: '' }, { t: 'LDB 13', c: '' }, { t: 'LDI 5', c: '' }, { t: 'STA 14', c: '' }, { t: 'OUT', c: '' }, { t: 'HLT', c: '' }];
  const P_HAZ = [
    { t: 'LDA 12', c: 'A=3', dst: 'A', load: true }, { t: 'LDB 13', c: 'B=4', dst: 'B', load: true },
    { t: 'ADD', c: 'A=A+B', dst: 'A', src: ['A', 'B'] }, { t: 'STA 14', c: 'mem=A', src: ['A'] }, { t: 'OUT', c: 'show A', src: ['A'] },
  ];
  const P_BR = taken => [
    { t: 'SUB', c: 'A=A−B' }, { t: 'JZ 6', c: taken ? 'Z=1: jump!' : 'Z=0: no jump', br: taken },
    { t: 'LDI 1', c: taken ? 'wrong path' : '', flush: taken }, { t: 'OUT', c: taken ? 'wrong path' : '', flush: taken },
    { t: 'STA 14', c: taken ? '6: target' : '' }, { t: 'HLT', c: '' },
  ];
  const laundry = seq => ['👕 Load 1', '👖 Load 2', '🧦 Load 3', '🧥 Load 4'].map((t, k) => {
    const s0 = seq ? 3 * k + 1 : k + 1;
    return { t, cells: ['Wash', 'Dry', 'Fold'].map((s, j) => ({ c: s0 + j, s })) };
  });
  const clock = c => { const m = 18 * 60 + (c - 1) * 30; return `${(Math.floor(m / 60) - 1) % 12 + 1}:${String(m % 60).padStart(2, '0')}`; };
  const fwdArrows = rows => {
    const A = [];
    P_HAZ.forEach((ins, j) => (ins.src || []).forEach(sr => {
      const i = [...Array(j).keys()].reverse().find(k => P_HAZ[k].dst === sr); if (i == null) return;
      const p = rows[i], q = rows[j], from = p.load ? p.m : p.e;
      if (q.e === from + 1) A.push([i, from, j, q.e]);
    }));
    return A;
  };

  Course.register({
    id: 'pipeline',
    state: () => ({ lc: 0, seq: true, sc: 0, piped: false, gc: 0, k: 5, hc: 0, hm: 'none', bc: 0, taken: true, fc: 0, fm: 'fwd' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Laundry night', tag: 'Story',
        body: `<p>Four loads of laundry. Washing, drying and folding take 30 minutes each. Done <b>one load at a time</b>, that's 6 hours.</p>
               <p>But the washer is free as soon as load 1 moves to the dryer. <b>Overlap</b> them and the same work takes 3 hours. Play both.</p>`,
        note: ['Notice', 'Each load still takes 90 minutes from wet to folded. You didn\'t speed up any one load: you finished <b>more loads per hour</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, grid(laundry(st.seq), st.lc, { stages: ['Wash', 'Dry', 'Fold'], nc: 12, lab: 112, rh: 46, hdr: clock, cycleName: c => clock(c) + ' pm' }));
          player(api, { get: () => st.lc, set: v => st.lc = v, max: () => st.seq ? 12 : 6, draw, ms: 550,
            extra: `<button class="sbtn ${st.seq ? 'pri' : ''}" data-m="seq">One at a time</button><button class="sbtn ${st.seq ? '' : 'pri'}" data-m="pipe">Overlapped</button>`,
            mode: m => { st.seq = m === 'seq'; st.lc = 0; },
            done: () => api.toast(st.seq ? 'Done at midnight: 6 hours. Try <b>Overlapped</b>' : 'Done by 9 pm: <b>twice as fast</b>, same machines') });
        },
        code: cw(st => ({ title: 'The schedule', lines: st.seq ? ['<span class="k">for</span> load <span class="k">in</span> loads:', '    wash(load)    <span class="c"># 30 min</span>', '    dry(load)     <span class="c"># dryer idle until now</span>', '    fold(load)', '', '<span class="c"># 4 loads × 90 min = 6 h</span>'] : ['<span class="c"># every 30 minutes, all at once:</span>', 'washer ← next load', 'dryer  ← load from washer', 'table  ← load from dryer', '', '<span class="c"># 90 min + 3 × 30 min = 3 h</span>'], hl: [5] })),
        panel: st => ({ title: 'Laundry stats', rows: [{ k: 'Mode', v: st.seq ? 'one at a time' : 'overlapped' }, { k: 'Time now', v: clock(Math.max(1, st.lc)) + ' pm' }, { k: 'Loads done', v: laundry(st.seq).filter(r => r.cells[2].c <= st.lc).length + ' / 4', hl: true }, { k: 'Total time', v: st.seq ? '6 h' : '3 h' }, { k: 'Time per load', v: '90 min' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Five stages', tag: 'Concept',
        body: `<p>Remember fetch, decode, execute? Real CPUs split each instruction into five stages: <b>IF</b> fetch, <b>ID</b> decode and read registers, <b>EX</b> compute, <b>MEM</b> access memory, <b>WB</b> write back.</p>
               <p>Each stage is its own circuit. Without pipelining, four of them sit idle. Step it, then switch on <b>Pipelined</b>.</p>`,
        note: ['History', 'This five-stage design is the "classic RISC pipeline" from the 1980s MIPS chips, still the textbook model today.'],
        scene(api) {
          const st = api.st, P = P_SIMPLE.map(p => p.t);
          const at = (k, c) => st.piped ? c - k - 1 : (c - 5 * k - 1);   // which stage instruction k is in at cycle c
          const draw = () => {
            Iso.reset(42); let s = Iso.box(-0.6, -0.6, -0.35, 5 * 2.1 + 0.6, 2.8, 0.35, { cls: 'board' });
            const occ = ST5.map((_, j) => P.findIndex((_, k) => at(k, st.sc) === j));
            ST5.forEach((sg, j) => {
              const busy = occ[j] >= 0, x = j * 2.1;
              if (j < 4) s += Iso.line([[x + 1.6, 0.8, 0.3], [x + 2.1, 0.8, 0.3]], 'wire' + (busy ? ' live' : ''));
              s += `<g style="--tint:${STC[sg]}">` + Iso.box(x, 0, 0, 1.6, 1.6, busy ? 1.3 : 0.7, { cls: busy ? 'tint' : 'plain', extra: Iso.textL(x + 0.8, 1.6, busy ? 0.65 : 0.35, sg, 'big', 14) }) + '</g>';
            });
            ST5.forEach((sg, j) => { if (occ[j] >= 0) s += Iso.pill(j * 2.1 + 0.8, 0.8, 1.3, P[occ[j]], 'on', 34 + (j % 2) * 30); });
            const done = P.filter((_, k) => at(k, st.sc) > 4).length;
            s += Iso.pill(5, 3.6, 0, `cycle ${st.sc} · finished ${done}`, 'acc');
            paint(api, Iso.svg(s, 40, 600, 380));
          };
          const max = () => st.piped ? P.length + 4 : P.length * 5;
          player(api, { get: () => st.sc, set: v => st.sc = v, max, draw, ms: 520,
            extra: `<button class="sbtn ${st.piped ? '' : 'pri'}" data-m="off">One at a time</button><button class="sbtn ${st.piped ? 'pri' : ''}" data-m="on">Pipelined</button>`,
            mode: m => { st.piped = m === 'on'; st.sc = 0; },
            done: () => api.toast(st.piped ? `6 instructions in <b>10 cycles</b> instead of 30` : 'Busy 1 stage in 5. Now try <b>Pipelined</b>') });
        },
        code: cw(st => {
          const P = P_SIMPLE.map(p => p.t), busy = ST5.map((_, j) => P.some((_, k) => (st.piped ? st.sc - k - 1 : st.sc - 5 * k - 1) === j));
          return { title: 'What each stage does', lines: ['<span class="k">IF</span>   IR ← mem[PC];  PC ← PC + 1', '<span class="k">ID</span>   split opcode / operand, read A and B', '<span class="k">EX</span>   ALU: add, subtract, compare', '<span class="k">MEM</span>  read or write data memory', '<span class="k">WB</span>   write the result into A or B'], hl: busy.map((b, j) => b ? j : -1).filter(j => j >= 0) };
        }),
        panel: st => { const P = P_SIMPLE, done = P.filter((_, k) => (st.piped ? st.sc - k - 1 : st.sc - 5 * k - 1) > 4).length;
          return { title: 'Pipeline', rows: [{ k: 'Cycle', v: st.sc }, { k: 'Finished', v: done + ' / 6', hl: true }, { k: 'Stages busy', v: ST5.filter((_, j) => P.some((_, k) => (st.piped ? st.sc - k - 1 : st.sc - 5 * k - 1) === j)).length + ' / 5' }, { k: 'Total cycles', v: st.piped ? '6 + 4 = 10' : '6 × 5 = 30' }] }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The pipeline diagram', tag: 'Play',
        body: `<p>Engineers draw pipelines as a chart: <b>instructions</b> down the side, <b>clock cycles</b> across the top. Every cycle, everything moves one stage to the right.</p>
               <p>Once the pipe is full, <b>one instruction finishes every cycle</b>, even though each one takes five.</p>`,
        note: ['Jargon', 'Filling the pipe at the start is the <b>fill</b>, emptying it at the end the <b>drain</b>. For long programs they barely matter.'],
        scene(api) {
          const st = api.st, rows = sched(P_SIMPLE, 'stall');
          const draw = () => paint(api, grid(rows, st.gc, { nc: 10, rh: 40 }));
          player(api, { get: () => st.gc, set: v => st.gc = v, max: () => 10, draw, ms: 650, done: () => api.toast('From cycle 5 on: <b>one finished instruction per cycle</b>') });
          api.stage.addEventListener('click', e => { const sv = api.stage.querySelector('svg'); if (!sv) return; const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(sv.getScreenCTM().inverse()); const c = Math.ceil((p.x - 128) / 50); if (c >= 1 && c <= 10 && p.y > 92) { st.gc = c; draw(); api.refresh(); } });
        },
        code: cw(st => { const rows = sched(P_SIMPLE, 'stall'); return { title: `Cycle ${st.gc}: who is where`, lines: rows.map(r => { const x = r.cells.find(q => q.c === st.gc); return `${r.t.padEnd(7, ' ')} ${x ? '<span class="k">' + x.s + '</span>' : r.w < st.gc ? '<span class="c">done</span>' : '<span class="c">waiting</span>'}`; }), hl: rows.map((r, i) => r.cells.some(q => q.c === st.gc) ? i : -1).filter(i => i >= 0) }; }),
        panel: st => { const rows = sched(P_SIMPLE, 'stall'), done = rows.filter(r => r.w <= st.gc).length;
          return { title: 'Throughput', rows: [{ k: 'Cycle', v: st.gc }, { k: 'In flight', v: rows.filter(r => r.cells.some(q => q.c === st.gc)).length }, { k: 'Finished', v: done, hl: true }, { k: 'Cycles per instruction', sub: 'so far', v: done ? (st.gc / done).toFixed(2) : '–' }], foot: 'Tip: click a column to jump to that cycle. For a long program the CPI approaches <b>1.0</b>.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Throughput vs latency', tag: 'Big idea',
        body: `<p>Cut the work into more stages and each stage is shorter, so the <b>clock</b> can tick faster: more instructions per second (<b>throughput</b>).</p>
               <p>But every stage adds a latch with its own delay, so one instruction's trip (<b>latency</b>) gets slower. Drag the slider.</p>`,
        note: ['Real story', 'Intel\'s Pentium 4 "Prescott" (2004) went to a <b>31-stage</b> pipeline to chase high GHz. Every wrong branch guess emptied a very long pipe; later designs went back to about 14–19 stages.'],
        scene(api) {
          const st = api.st; let t0 = performance.now();
          const LOGIC = 5, LATCH = 0.3;
          const calc = k => { const cyc = LOGIC / k + LATCH; return { cyc, ghz: 1 / cyc, lat: k * cyc }; };
          const draw = () => {
            const k = st.k, r = calc(k), W = 680, px = 60, pw = 560, py = 70, ph = 46;
            let s = `<text class="pl-t" x="${px}" y="${py - 14}">${k} stage${k > 1 ? 's' : ''}: a new instruction enters every ${r.cyc.toFixed(2)} ns</text>`;
            s += `<rect class="pl-pipe" x="${px}" y="${py}" width="${pw}" height="${ph}" rx="8"/>`;
            for (let j = 1; j < k; j++) s += `<rect class="pl-latch" x="${px + pw * j / k - 2}" y="${py}" width="4" height="${ph}"/>`;
            s += '<g id="pl-dots"></g>';
            // bars
            const by = 190, bh = 180, maxLat = calc(20).lat, maxG = calc(20).ghz;
            const bar = (x, v, m, cls, lab, val) => `<rect class="${cls}" x="${x}" y="${by + bh - bh * v / m}" width="120" height="${bh * v / m}" rx="6"/><text class="pl-big" x="${x + 60}" y="${by + bh - bh * v / m - 10}" text-anchor="middle">${val}</text><text class="pl-t" x="${x + 60}" y="${by + bh + 20}" text-anchor="middle">${lab}</text>`;
            s += `<line class="pl-gl" x1="80" x2="600" y1="${by + bh}" y2="${by + bh}"/>`;
            s += bar(150, r.lat, maxLat, 'pl-bar2', 'latency: one trip', r.lat.toFixed(1) + ' ns');
            s += bar(410, r.ghz, maxG, 'pl-bar', 'throughput: billion instr/s', r.ghz.toFixed(2));
            paint(api, `<svg class="scene" viewBox="0 0 ${W} 440" preserveAspectRatio="xMidYMid meet">${s}</svg>`);
            t0 = performance.now();
          };
          const anim = setInterval(() => {
            const g = api.stage.querySelector('#pl-dots'); if (!g) return;
            const k = st.k, cycMs = 900 / Math.sqrt(k), t = (performance.now() - t0) / cycMs, px = 60, pw = 560;
            let h = '';
            for (let n = Math.floor(t) - k; n <= Math.floor(t); n++) {
              const stage = Math.floor(t) - n; if (stage < 0 || stage >= k) continue;
              h += `<circle class="pl-dot" cx="${px + pw * (stage + 0.5) / k}" cy="93" r="${Math.min(14, 200 / k / 2.4)}"/>`;
            }
            g.innerHTML = h;
          }, 60);
          api.onLeave(() => clearInterval(anim));
          const o = api.overlay(`<span class="slider">stages <input type="range" min="1" max="20" value="${st.k}" data-k><b>${st.k}</b></span>`, 'bottom');
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { st.k = +inp.value; inp.nextElementSibling.textContent = st.k; draw(); api.refresh(); if (st.k === 20) api.toast('20 stages: fast clock, but a 11 ns trip'); };
          draw();
        },
        code: cw(st => { const c = 5 / st.k + 0.3; return { title: 'The arithmetic', lines: ['logic_delay = <span class="n">5.0</span> ns   <span class="c"># all the gates in a row</span>', 'latch_delay = <span class="n">0.3</span> ns   <span class="c"># per stage register</span>', '', `cycle   = 5.0 / <span class="n">${st.k}</span> + 0.3 = <span class="n">${c.toFixed(2)}</span> ns`, `clock   = 1 / cycle   = <span class="n">${(1 / c).toFixed(2)}</span> GHz`, `latency = ${st.k} × cycle  = <span class="n">${(st.k * c).toFixed(2)}</span> ns`], hl: [4, 5] }; }),
        panel: st => { const c = 5 / st.k + 0.3; return { title: 'Your pipeline', rows: [{ k: 'Stages', v: st.k }, { k: 'Clock', v: (1 / c).toFixed(2) + ' GHz', hl: true }, { k: 'Latency', sub: 'one instruction', v: (st.k * c).toFixed(1) + ' ns' }, { k: 'Speed-up', sub: 'vs 1 stage', v: ((5.3) / c).toFixed(1) + '×' }], foot: 'Speed-up flattens out: the latch delay never shrinks. And longer pipes suffer more from hazards (next).' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Data hazards & stalls', tag: 'Concept',
        body: `<p><code>ADD</code> needs A and B, but <code>LDA</code> and <code>LDB</code> only write them in their WB stage, two cycles too late. If the pipe charges ahead, ADD reads the <b>old</b> values: a <b>data hazard</b>.</p>
               <p>The fix: <b>stall</b>. Hold ADD in ID and let empty <b>bubbles</b> flow down the pipe until B is ready. Compare both.</p>`,
        note: ['Who does this?', 'Hardware called the <b>hazard detection unit</b> compares register numbers every cycle. Compilers also help by reordering code to put unrelated work between the two.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, grid(sched(P_HAZ, st.hm), st.hc, { nc: 13, rh: 40 }));
          player(api, { get: () => st.hc, set: v => st.hc = v, max: () => lastCycle(sched(P_HAZ, st.hm)), draw, ms: 600,
            extra: `<button class="sbtn ${st.hm === 'none' ? 'pri' : ''}" data-m="none">Charge ahead</button><button class="sbtn ${st.hm === 'stall' ? 'pri' : ''}" data-m="stall">Stall</button>`,
            mode: m => { st.hm = m; st.hc = 0; },
            done: () => api.toast(st.hm === 'none' ? 'Fast, but <b>wrong</b>: OUT shows 3, not 7' : 'Correct: 7. Cost: 4 cycles of bubbles') });
        },
        code: cw(st => ({ title: 'The program', lines: ['<span class="k">LDA</span> 12   <span class="c">; A ← mem[12] = 3</span>', '<span class="k">LDB</span> 13   <span class="c">; B ← mem[13] = 4</span>', '<span class="k">ADD</span>      <span class="c">; A ← A + B   needs A and B!</span>', '<span class="k">STA</span> 14   <span class="c">; needs the new A</span>', '<span class="k">OUT</span>      <span class="c">; needs the new A</span>'], hl: [2] })),
        panel: st => { const r = sched(P_HAZ, st.hm), n = lastCycle(r), ok = st.hm !== 'none';
          return { title: 'Result', rows: [{ k: 'Total cycles', v: n }, { k: 'Bubbles', v: n - 9 }, { k: 'OUT shows', v: ok ? 7 : 3, hl: true }, { k: 'Correct?', v: ok ? 'yes' : 'NO' }], foot: ok ? 'Stalls keep the answer right but waste cycles.' : 'ADD read A and B before the loads wrote them (0 + 0), and OUT read A before ADD wrote it.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Branch hazards', tag: 'Concept',
        body: `<p>A jump is decided only in <b>EX</b>. By then the pipe has already fetched the next two instructions, assuming "no jump".</p>
               <p>If the jump <b>is</b> taken, those two were the wrong path: the CPU <b>flushes</b> them and refetches from the target. Toggle the branch.</p>`,
        note: ['Cost', 'Here a taken branch wastes 2 cycles. In a 20-stage pipe it can waste 15 or more, and roughly <b>one instruction in five</b> is a branch. The next lesson shows how CPUs guess.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, grid(sched(P_BR(st.taken), 'fwd'), st.bc, { nc: 10, rh: 40 }));
          player(api, { get: () => st.bc, set: v => st.bc = v, max: () => 10, draw, ms: 650,
            extra: `<button class="sbtn ${st.taken ? 'pri' : ''}" data-m="t">Branch taken</button><button class="sbtn ${st.taken ? '' : 'pri'}" data-m="n">Not taken</button>`,
            mode: m => { st.taken = m === 't'; st.bc = 0; },
            done: () => api.toast(st.taken ? '2 instructions flushed: <b>2 cycles lost</b>' : 'Guess "no jump" was right: no cycles lost') });
        },
        code: cw(st => ({ title: 'The program', lines: ['    <span class="k">SUB</span>       <span class="c">; sets Z if A − B = 0</span>', '    <span class="k">JZ</span>  6     <span class="c">; jump if Z</span>', '    <span class="k">LDI</span> 1', '    <span class="k">OUT</span>', '6:  <span class="k">STA</span> 14    <span class="c">; jump target</span>', '    <span class="k">HLT</span>'], hl: st.taken ? [1, 4] : [1, 2], dim: st.taken ? [2, 3] : [] })),
        panel: st => ({ title: 'Branch', rows: [{ k: 'Outcome', v: st.taken ? 'taken' : 'not taken' }, { k: 'Resolved in', v: 'EX' }, { k: 'Flushed', v: st.taken ? 2 : 0, hl: st.taken }, { k: 'Cycles lost', v: st.taken ? 2 : 0 }] }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Forwarding', tag: 'Deep dive',
        body: `<p>ADD's result exists at the end of its <b>EX</b> stage, long before WB. So why wait? <b>Forwarding</b> (or <b>bypassing</b>) adds wires that route a result straight into the next instruction's EX.</p>
               <p>Loads still cost one bubble: their data only appears after <b>MEM</b>. That's the famous <b>load-use</b> stall.</p>`,
        note: ['Under the hood', 'Forwarding is just a few comparators and a multiplexer in front of each ALU input. Cheap, and it removes most stalls.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const r = sched(P_HAZ, st.fm); paint(api, grid(r, st.fc, { nc: 13, rh: 40, fwd: st.fm === 'fwd' ? fwdArrows(r) : [] })); };
          player(api, { get: () => st.fc, set: v => st.fc = v, max: () => lastCycle(sched(P_HAZ, st.fm)), draw, ms: 600,
            extra: `<button class="sbtn ${st.fm === 'stall' ? 'pri' : ''}" data-m="stall">Stall only</button><button class="sbtn ${st.fm === 'fwd' ? 'pri' : ''}" data-m="fwd">Forwarding</button>`,
            mode: m => { st.fm = m; st.fc = 0; },
            done: () => api.toast(st.fm === 'fwd' ? '10 cycles instead of 13, same correct answer' : '13 cycles. Now switch on <b>Forwarding</b>') });
        },
        code: cw(st => ({ title: 'Forwarding unit (Verilog-ish)', lines: ['<span class="c">// in front of each ALU input</span>', '<span class="k">if</span> (EX_MEM.rd == ID_EX.rs)', '    alu_in = EX_MEM.result;   <span class="c">// from last cycle\'s EX</span>', '<span class="k">else if</span> (MEM_WB.rd == ID_EX.rs)', '    alu_in = MEM_WB.value;    <span class="c">// ALU result or load, 2 instrs ago</span>', '<span class="k">else</span>', '    alu_in = regfile[ID_EX.rs];'], hl: st.fm === 'fwd' ? [1, 2, 3, 4] : [6] })),
        panel: st => { const n = lastCycle(sched(P_HAZ, st.fm)); return { title: 'Cost', rows: [{ k: 'Mode', v: st.fm === 'fwd' ? 'forwarding' : 'stall only' }, { k: 'Total cycles', v: n, hl: true }, { k: 'Bubbles', v: n - 9 }, { k: 'Ideal', sub: '5 instr, no hazards', v: 9 }], foot: 'Red arrows: a value taking the shortcut instead of the register file.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Pipelining is the laundry trick applied to instructions, plus clever fixes for when they trip over each other. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'A 5-stage pipeline mostly improves…', o: ['The latency of one instruction', 'How many instructions finish per second', 'The size of memory', 'The number of registers'], a: 1, why: 'Each instruction still takes 5 stages; you just finish one per cycle.' },
          { q: 'An instruction needs a value the one just before it hasn\'t written yet. That is a…', o: ['Branch hazard', 'Data hazard', 'Cache miss', 'Stack overflow'], a: 1, why: 'It depends on data that is still in the pipe.' },
          { q: 'What happens to wrongly fetched instructions after a taken branch?', o: ['They run anyway', 'They are flushed', 'They wait in RAM', 'The CPU restarts'], a: 1, why: 'They are cancelled before they can write anything.' },
        ],
        scene(api) { paint(api, grid(sched(P_SIMPLE, 'stall'), 10, { nc: 10, rh: 40 })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Pipeline', sub: 'overlap the stages', v: 'IF ID EX MEM WB' }, { k: 'Throughput', sub: 'vs latency', v: '1 per cycle' }, { k: 'Stall', sub: 'wait for data', v: 'bubbles' }, { k: 'Flush', sub: 'wrong branch path', v: '2 lost' }, { k: 'Forwarding', sub: 'skip the wait', v: 'bypass' }],
          foot: 'Next up: <b>modern CPU tricks</b>: guessing branches, running out of order and many cores.' }),
      },
    ],
  });
})();
