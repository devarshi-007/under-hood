// Lesson · Modern CPU Tricks
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.na{animation:none} svg .md-t{fill:var(--ink);font:600 12px var(--sans)} svg .md-m{fill:var(--ink);font:700 12px var(--mono)} svg .md-s{fill:var(--ink2);font:600 11px var(--mono)}
    svg .md-big{fill:var(--ink);font:800 26px var(--sans)} svg .md-gl{stroke:var(--line);stroke-width:1} svg .md-ax{stroke:var(--ink3);stroke-width:1.5}
    svg .md-node{fill:var(--panel);stroke:var(--ink3);stroke-width:2} svg .md-node.cur{fill:var(--accent);stroke:var(--accent)}
    svg .md-nt{fill:var(--ink);font:700 12px var(--sans)} svg .md-node.cur+text,svg .md-node.cur~.md-in{fill:#fff}
    svg .md-arr{stroke:var(--ink3);stroke-width:2;fill:none;marker-end:url(#md-ah)} svg #md-ah path{fill:var(--ink3)}
    svg .md-ok{fill:#3fa34d} svg .md-bad{fill:var(--bad)} svg .md-cellt{fill:#fff;font:700 13px var(--mono)}
    svg .md-wait{fill:url(#md-hatch)} svg .md-hb{fill:var(--panel2)} svg .md-hl{stroke:var(--ink3);stroke-width:2}
    svg .md-now{fill:var(--on);opacity:.16} svg .md-line1{stroke:var(--accent);stroke-width:3;fill:none} svg .md-line2{stroke:var(--on);stroke-width:3;fill:none}
    svg .md-dot1{fill:var(--accent)} svg .md-dot2{fill:var(--on)} svg .md-core{fill:var(--line)} svg .md-core.on{fill:var(--on)} svg .md-chip{fill:var(--panel);stroke:var(--ink);stroke-width:2}`;
  document.head.appendChild(css);
  const paint = (api, html) => { const again = !!api.stage.firstElementChild; api.svg(html); if (again) api.stage.firstElementChild.classList.add('na'); };
  const cw = f => st => { const c = f(st); c.lines = c.lines.map(l => '<span>' + l + '</span>'); return c; };
  const SVG = (w, h, s, defs = '') => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>${s}</svg>`;
  const ARROW = `<marker id="md-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`;
  const HATCH = `<pattern id="md-hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" class="md-hb"/><line x1="0" y1="0" x2="0" y2="7" class="md-hl"/></pattern>`;
  const HUES = ['#4f86e8', '#16a394', '#e59a12', '#e0663d', '#b46ad6', '#3fa34d', '#d1497a', '#5b6ee0'];

  function player(api, o) {
    let timer = null;
    const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button>${o.extra || ''}`, 'bottom');
    const btn = ov.querySelector('[data-a=play]');
    const stop = () => { clearInterval(timer); timer = null; btn.textContent = '▶ Play'; };
    const step = () => { if (o.get() >= o.max()) { stop(); return; } o.set(o.get() + 1); o.draw(); api.refresh(); if (o.get() >= o.max()) { stop(); o.done && o.done(); } };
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

  // ---------- branch predictor ----------
  const PAT = { loop: i => i % 4 !== 3, always: () => true, alt: i => i % 2 === 0 };
  const STN = [['strongly', 'not taken'], ['weakly', 'not taken'], ['weakly', 'taken'], ['strongly', 'taken']];
  function runPred(st) {
    let c = 1; const hist = [];
    for (let i = 0; i < st.bi; i++) {
      const t = st.pat === 'random' ? st.rnd[i] : PAT[st.pat](i), p = c >= 2;
      hist.push({ t, ok: p === t }); c = t ? Math.min(3, c + 1) : Math.max(0, c - 1);
    }
    const ok = hist.filter(h => h.ok).length;
    return { c, hist, ok, acc: hist.length ? Math.round(100 * ok / hist.length) : 0 };
  }

  // ---------- out-of-order ----------
  const OOO = [
    { t: 'LOAD r1 ← [x]', lat: 8, dep: [], c: 'cache miss!' }, { t: 'ADD  r2 ← r1 + 1', lat: 1, dep: [0] }, { t: 'MUL  r3 ← r4 × 2', lat: 3, dep: [] },
    { t: 'ADD  r5 ← r3 + r6', lat: 1, dep: [2] }, { t: 'SUB  r7 ← r8 − 1', lat: 1, dep: [] }, { t: 'STORE [y] ← r2', lat: 1, dep: [1] },
  ];
  function oooSched(ooo) {
    const start = [], end = [], used = new Set();
    if (!ooo) OOO.forEach((x, i) => { const r = Math.max(i ? start[i - 1] + 1 : 1, ...x.dep.map(d => end[d] + 1)); start[i] = r; end[i] = r + x.lat - 1; });
    else for (let c = 1, left = OOO.length; left; c++) {
      const i = OOO.findIndex((x, k) => start[k] == null && x.dep.every(d => start[d] != null && end[d] < c));
      if (i >= 0) { start[i] = c; end[i] = c + OOO[i].lat - 1; left--; }
    }
    return { start, end, total: Math.max(...end) };
  }

  // ---------- superscalar ----------
  const NSS = 16, ssDep = i => (i % 4 === 3 ? i - 1 : null);
  function ssSched(W) {
    const cyc = []; let i = 0, c = 0;
    while (i < NSS) { c++; let n = 0; while (n < W && i < NSS && !(ssDep(i) != null && cyc[ssDep(i)] >= c)) { cyc[i] = c; i++; n++; } }
    return { cyc, total: c };
  }

  // ---------- SIMD ----------
  const VA = [3, 1, 4, 1, 5, 9, 2, 6], VB = [2, 7, 1, 8, 2, 8, 1, 8];

  // ---------- history (approximate top desktop chips; base clocks) ----------
  const HIST = [[1993, 0.066, 1, 'Pentium'], [1995, 0.2, 1, 'Pentium Pro'], [1997, 0.3, 1, 'Pentium II'], [2000, 1.0, 1, 'Athlon 1 GHz'], [2001, 2.0, 1, 'Pentium 4'],
    [2002, 3.06, 1, 'Pentium 4'], [2004, 3.8, 1, 'Pentium 4 570J'], [2005, 3.2, 2, 'Pentium D'], [2007, 2.4, 4, 'Core 2 Quad'], [2011, 3.4, 4, 'Core i7-2600K'],
    [2017, 3.6, 8, 'Ryzen 7 1800X'], [2019, 3.5, 16, 'Ryzen 9 3950X'], [2022, 3.0, 24, 'Core i9-13900K']];

  Course.register({
    id: 'modern',
    state: () => ({ pat: 'loop', bi: 0, rnd: Array.from({ length: 64 }, () => Math.random() < 0.5), sp: 0, guess: null, oc: 0, ooo: false, W: 1, sc: 16, n: 4, p: 90, t: 0, simd: 0, mode: 'scalar', hy: 6 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Guessing branches', tag: 'Play',
        body: `<p>Remember: a branch isn't decided until EX, but the pipe must keep fetching. So the CPU <b>guesses</b>, using the branch's history.</p>
               <p>A <b>2-bit counter</b> predicts "taken" in its top two states, and moves one step per outcome, so a single surprise doesn't flip it. Feed it a pattern.</p>`,
        note: ['Real numbers', 'Modern predictors track thousands of branches and their recent history, and are right <b>well over 90%</b> of the time on typical code.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const r = runPred(st), xs = [110, 250, 390, 530];
            let s = '';
            xs.forEach((x, k) => {
              if (k < 3) { s += `<path class="md-arr" d="M${x + 38} 78 Q ${x + 70} 52 ${xs[k + 1] - 40} 78"/><text class="md-s" x="${x + 70}" y="56" text-anchor="middle">T</text>`;
                s += `<path class="md-arr" d="M${xs[k + 1] - 38} 118 Q ${x + 70} 144 ${x + 40} 118"/><text class="md-s" x="${x + 70}" y="156" text-anchor="middle">N</text>`; }
              s += `<circle class="md-node ${r.c === k ? 'cur' : ''}" cx="${x}" cy="98" r="40"/>`;
              s += `<text class="md-nt" x="${x}" y="92" text-anchor="middle" ${r.c === k ? 'style="fill:#fff"' : ''}>${STN[k][0]}</text><text class="md-nt" x="${x}" y="108" text-anchor="middle" ${r.c === k ? 'style="fill:#fff"' : ''}>${STN[k][1]}</text>`;
              s += `<text class="md-s" x="${x}" y="156" text-anchor="middle">${k.toString(2).padStart(2, '0')}</text>`;
            });
            s += `<text class="md-t" x="320" y="196" text-anchor="middle">next guess: <tspan style="font-weight:800;fill:var(--accent)">${r.c >= 2 ? 'TAKEN' : 'NOT TAKEN'}</tspan></text>`;
            const H = r.hist.slice(-16), x0 = 320 - H.length * 18;
            s += `<text class="md-s" x="40" y="236">history (newest right)</text>`;
            H.forEach((h, k) => { s += `<rect class="${h.ok ? 'md-ok' : 'md-bad'}" x="${x0 + k * 36}" y="248" width="32" height="32" rx="6"/><text class="md-cellt" x="${x0 + k * 36 + 16}" y="269" text-anchor="middle">${h.t ? 'T' : 'N'}</text>`; });
            if (!H.length) s += `<text class="md-s" x="320" y="270" text-anchor="middle">press Play</text>`;
            s += `<text class="md-big" x="320" y="336" text-anchor="middle">${r.hist.length ? r.acc + '% right' : '–'}</text><text class="md-s" x="320" y="358" text-anchor="middle">${r.ok} of ${r.hist.length} guesses · green = right, red = wrong</text>`;
            paint(api, SVG(640, 380, s, ARROW));
          };
          player(api, { get: () => st.bi, set: v => st.bi = v, max: () => 48, draw, ms: 260,
            extra: ['loop', 'always', 'alt', 'random'].map(p => `<button class="sbtn ${st.pat === p ? 'pri' : ''}" data-m="${p}">${{ loop: 'Loop of 4', always: 'Always', alt: 'Alternate', random: 'Random' }[p]}</button>`).join(''),
            mode: m => { st.pat = m; st.bi = 0; },
            done: () => { const r = runPred(st); api.toast(st.pat === 'alt' ? `Alternating fools it: <b>${r.acc}%</b>. Real predictors also use history` : st.pat === 'random' ? `Random is unguessable: about <b>50%</b>` : `<b>${r.acc}%</b> right: it learned the pattern`); } });
        },
        code: cw(st => ({ title: 'The loop & the predictor', lines: ['<span class="k">for</span> (r = <span class="n">0</span>; r < <span class="n">1000</span>; r++)', '    <span class="k">for</span> (i = <span class="n">0</span>; i < <span class="n">4</span>; i++)   <span class="c">// T T T N, T T T N…</span>', '        sum += a[i];', '', '<span class="c">// 2-bit saturating counter, 0..3</span>', 'guess = counter >= <span class="n">2</span>;', '<span class="k">if</span> (taken) counter = min(counter + <span class="n">1</span>, <span class="n">3</span>);', '<span class="k">else</span>       counter = max(counter - <span class="n">1</span>, <span class="n">0</span>);'],
          hl: (() => { const r = runPred(st), h = r.hist[r.hist.length - 1]; return h ? [5, h.t ? 6 : 7] : [5]; })() })),
        panel: st => { const r = runPred(st); return { title: 'Predictor', rows: [{ k: 'Pattern', v: st.pat }, { k: 'Counter', v: r.c + ' (' + r.c.toString(2).padStart(2, '0') + ')' }, { k: 'Guesses', v: r.hist.length }, { k: 'Accuracy', v: r.hist.length ? r.acc + '%' : '–', hl: true }], foot: 'Every wrong guess flushes the pipeline: in a modern CPU that\'s around 15–20 cycles lost.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Speculative execution', tag: 'Concept',
        body: `<p>The CPU doesn't just fetch the guessed path: it <b>executes</b> it, results held aside in a waiting area. That's <b>speculative execution</b>.</p>
               <p>Guessed right? The results are <b>committed</b> instantly. Wrong? They are <b>squashed</b> as if they never happened. Try both.</p>`,
        note: ['Dark side', 'In 2018 the <b>Spectre</b> attacks showed that squashed work still leaves traces in the cache, enough to leak secrets. More in the Security lesson.'],
        scene(api) {
          const st = api.st; let timer = null;
          const A = ['LOAD', 'ADD', 'MUL', 'STORE'], B = ['SUB', 'OUT', 'JMP', 'LOAD'];
          const draw = () => {
            Iso.reset(34);
            let s = Iso.box(-0.6, -0.8, -0.35, 13.2, 6.4, 0.35, { cls: 'board' });
            s += Iso.box(0, 1.6, 0, 1.8, 1.8, st.guess ? 1 : 1.4, { cls: st.guess ? 'plain' : 'on', extra: Iso.textL(0.9, 3.4, st.guess ? 0.5 : 0.7, 'if (x<n)', '', 11) });
            s += Iso.line([[1.8, 2.5, 0.2], [2.6, 2.5, 0.2], [2.6, 0.5, 0.2], [3.2, 0.5, 0.2]], 'wire' + (st.guess !== 'wrong' ? ' live' : ''));
            s += Iso.line([[2.6, 2.5, 0.2], [2.6, 4.5, 0.2], [3.2, 4.5, 0.2]], 'wire' + (st.guess === 'wrong' ? ' live' : ''));
            A.forEach((t, k) => {
              if (k >= st.sp) return;
              const cls = st.guess === 'right' ? 'on' : st.guess === 'wrong' ? 'ghost' : '';
              s += `<g style="--tint:#e59a12">` + Iso.box(3.4 + k * 2.3, 0, 0, 1.6, 1.0, st.guess === 'wrong' ? 0.2 : 0.9, { cls: (cls || 'tint') + (k === st.sp - 1 && !st.guess ? ' pop' : ''), extra: Iso.textL(4.2 + k * 2.3, 1.0, st.guess === 'wrong' ? 0.1 : 0.45, t, st.guess === 'wrong' ? 'dark' : '', 11) }) + '</g>';
            });
            B.forEach((t, k) => s += st.guess === 'wrong' ? Iso.box(3.4 + k * 2.3, 4, 0, 1.6, 1.0, 0.9, { cls: 'pop', extra: Iso.textL(4.2 + k * 2.3, 5.0, 0.45, t, '', 11) }) : Iso.box(3.4 + k * 2.3, 4, 0, 1.6, 1.0, 0.2, { cls: 'ghost', extra: Iso.textL(4.2 + k * 2.3, 5.0, 0.1, t, 'dark', 10) }));
            s += Iso.pill(8.3, 0.5, 1.2, st.guess === 'right' ? 'committed ✓' : st.guess === 'wrong' ? 'squashed ✗' : 'guessed path: speculative', st.guess === 'right' ? 'acc' : st.guess === 'wrong' ? 'soft' : 'on', 40);
            s += Iso.pill(8.3, 4.5, 0.9, st.guess === 'wrong' ? 'real path, starting late' : 'other path', st.guess === 'wrong' ? '' : 'soft', 30);
            s += Iso.pill(0.9, 2.5, st.guess ? 1 : 1.4, st.guess ? 'resolved' : 'waiting for x…', st.guess ? 'soft' : 'blink', 40);
            paint(api, Iso.svg(s, 30, 600, 420));
          };
          const run = () => { clearInterval(timer); st.sp = 0; st.guess = null; draw(); api.refresh(); timer = setInterval(() => { if (st.sp < 4) { st.sp++; draw(); api.refresh(); } else clearInterval(timer); }, 450); };
          const o = api.overlay(`<button class="sbtn pri" data-g="go">▶ Run ahead</button><button class="sbtn" data-g="right">Guess was right</button><button class="sbtn" data-g="wrong">Guess was wrong</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('[data-g]'); if (!b) return;
            if (b.dataset.g === 'go') return run();
            clearInterval(timer); st.sp = 4; st.guess = b.dataset.g; draw(); api.refresh();
            api.toast(st.guess === 'right' ? '4 instructions done <b>before</b> we even knew. Free speed' : 'Work thrown away. We lost time, but nothing worse than waiting');
          });
          api.onLeave(() => clearInterval(timer));
          draw(); if (!st.guess && !st.sp) run();
        },
        code: cw(st => ({ title: 'What the CPU sees', lines: ['<span class="k">if</span> (x < n) {        <span class="c">// x is still loading…</span>', '    y = a[x];          <span class="c">// run speculatively</span>', '    z = y * <span class="n">2</span>;', '} <span class="k">else</span> {', '    z = <span class="n">0</span>;', '}'], hl: st.guess === 'wrong' ? [4] : [1, 2], dim: st.guess === 'wrong' ? [1, 2] : [] })),
        panel: st => ({ title: 'Speculation', rows: [{ k: 'Ran ahead', v: st.sp + ' instr' }, { k: 'Branch', v: st.guess ? 'resolved' : 'pending' }, { k: 'Outcome', v: st.guess === 'right' ? 'commit' : st.guess === 'wrong' ? 'squash' : '…', hl: !!st.guess }], foot: 'Speculative results sit in the <b>reorder buffer</b> and only become real when the branch is confirmed.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Out-of-order execution', tag: 'Deep dive',
        body: `<p>A load that misses the cache can take hundreds of cycles. Instead of freezing, the CPU looks ahead for instructions that <b>don't depend</b> on it and runs those first: <b>out-of-order execution</b>.</p>
               <p>Results are still committed <b>in program order</b>, so the program can't tell. Race the two modes.</p>`,
        note: ['Under the hood', 'Hardware tracks which registers each instruction needs (with <b>register renaming</b> to remove false clashes) and keeps hundreds of instructions in flight in the <b>reorder buffer</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = oooSched(st.ooo), nc = 15, lab = 190, cwid = 30, rh = 40, top = 40;
            let s = '';
            if (st.oc) s += `<rect class="md-now" x="${lab + (st.oc - 1) * cwid}" y="${top - 26}" width="${cwid}" height="${26 + OOO.length * rh}" rx="4"/>`;
            for (let c = 1; c <= nc; c++) s += `<text class="md-s" x="${lab + (c - 0.5) * cwid}" y="${top - 8}" text-anchor="middle">${c}</text>`;
            OOO.forEach((x, i) => {
              const y = top + i * rh, a = S.start[i], b = S.end[i];
              s += `<line class="md-gl" x1="10" x2="${lab + nc * cwid}" y1="${y}" y2="${y}"/><text class="md-m" x="12" y="${y + 24}">${x.t}</text>`;
              const w0 = i + 1;  // fetched / waiting from here
              if (a > w0 && st.oc >= w0) s += `<rect class="md-wait" x="${lab + (w0 - 1) * cwid + 2}" y="${y + 8}" width="${(Math.min(a, st.oc + 1) - w0) * cwid - 4}" height="${rh - 16}" rx="5"/>`;
              if (st.oc >= a) s += `<rect x="${lab + (a - 1) * cwid + 2}" y="${y + 6}" width="${(Math.min(b, st.oc) - a + 1) * cwid - 4}" height="${rh - 12}" rx="6" style="fill:${HUES[i]}"/>`;
              if (x.c && st.oc >= a) s += `<text class="md-cellt" x="${lab + (a - 1) * cwid + 10}" y="${y + 25}" style="font-size:11px">${x.c}</text>`;
            });
            const done = st.oc >= S.total;
            s += `<text class="md-t" x="${lab}" y="${top + OOO.length * rh + 28}">${done ? `finished in <tspan style="font-weight:800">${S.total} cycles</tspan>` : 'hatched = waiting, coloured = executing'}</text>`;
            paint(api, SVG(660, 330, s, HATCH));
          };
          player(api, { get: () => st.oc, set: v => st.oc = v, max: () => oooSched(st.ooo).total, draw, ms: 420,
            extra: `<button class="sbtn ${st.ooo ? '' : 'pri'}" data-m="in">In order</button><button class="sbtn ${st.ooo ? 'pri' : ''}" data-m="ooo">Out of order</button>`,
            mode: m => { st.ooo = m === 'ooo'; st.oc = 0; },
            done: () => api.toast(st.ooo ? '<b>10 cycles</b>: the MUL, ADD and SUB hid inside the load\'s wait' : '<b>15 cycles</b>: everyone queued behind the slow load') });
        },
        code: cw(st => { const S = oooSched(st.ooo), order = OOO.map((_, i) => i).sort((a, b) => S.start[a] - S.start[b]); return { title: st.ooo ? 'Execution order (out of order)' : 'Execution order (in order)', lines: order.map(i => `<span class="n">${S.start[i]}</span>: ${OOO[i].t}${OOO[i].dep.length ? '   <span class="c">; waits for ' + OOO[i].dep.map(d => OOO[d].t.split(' ').filter(Boolean)[1]).join(', ') + '</span>' : ''}`), hl: order.map((i, k) => S.start[i] <= st.oc && S.end[i] >= st.oc ? k : -1).filter(k => k >= 0) }; }),
        panel: st => { const a = oooSched(false).total, b = oooSched(true).total; return { title: 'Race', rows: [{ k: 'In order', v: a + ' cycles', hl: !st.ooo }, { k: 'Out of order', v: b + ' cycles', hl: st.ooo }, { k: 'Speed-up', v: (a / b).toFixed(1) + '×' }], foot: 'Real cache misses cost 100+ cycles, so there is a lot more independent work to find.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Superscalar', tag: 'Concept',
        body: `<p>Why one instruction per cycle? A <b>superscalar</b> CPU has several decoders and ALUs side by side, so it can start <b>several</b> independent instructions in the same cycle.</p>
               <p>Each column below is one cycle. Widen the CPU and watch the program squash shorter, until dependencies (dark cubes) get in the way.</p>`,
        note: ['Real chips', 'Apple\'s M1 performance cores (2020) can decode <b>8 instructions per cycle</b>. Most desktop x86 cores handle 4–6.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = ssSched(st.W); Iso.reset(34);
            const items = [], lane = {};
            S.cyc.forEach((c, i) => { lane[c] = (lane[c] || 0); items.push({ i, c, l: lane[c]++ }); });
            const cols = S.total;
            let s = Iso.box(-0.5, -0.5, -0.35, cols * 1.2 + 0.6, st.W * 1.2 + 0.6, 0.35, { cls: 'board' });
            items.filter(it => it.c <= st.sc).sort((a, b) => (a.c + a.l) - (b.c + b.l)).forEach(it => {
              const dep = ssDep(it.i) != null;
              s += `<g style="--tint:${dep ? '#3a3d46' : HUES[Math.floor(it.i / 4) % HUES.length]}">` + Iso.box((it.c - 1) * 1.2, it.l * 1.2, 0, 1, 1, 0.9, { cls: 'tint' + (it.c === st.sc ? ' pop' : ''), extra: Iso.textL((it.c - 1) * 1.2 + 0.5, it.l * 1.2 + 1, 0.45, 'i' + (it.i + 1), '', 11) }) + '</g>';
            });
            s += Iso.pill(cols * 0.6 + 0.6, st.W * 1.2 + 1.3, -0.35, `${st.W}-wide · ${st.sc >= cols ? cols + ' cycles' : 'cycle ' + st.sc}`, 'acc');
            paint(api, Iso.svg(s, 30, 600, 400));
          };
          player(api, { get: () => st.sc, set: v => st.sc = v, max: () => ssSched(st.W).total, draw, ms: 380,
            extra: [1, 2, 4, 8].map(w => `<button class="sbtn ${st.W === w ? 'pri' : ''}" data-m="${w}">${w}-wide</button>`).join(''),
            mode: m => { st.W = +m; st.sc = ssSched(st.W).total; },
            done: () => { const t = ssSched(st.W).total; api.toast(`16 instructions in <b>${t} cycles</b>: ${(16 / t).toFixed(1)} per cycle`); } });
        },
        code: cw(st => ({ title: 'Instruction stream', lines: ['i1  i2  i3  <span class="k">i4</span>    <span class="c">; i4 needs i3\'s result</span>', 'i5  i6  i7  <span class="k">i8</span>    <span class="c">; i8 needs i7</span>', 'i9  i10 i11 <span class="k">i12</span>   <span class="c">; …</span>', 'i13 i14 i15 <span class="k">i16</span>', '', `<span class="c">; ${st.W}-wide: up to ${st.W} independent per cycle</span>`], hl: [5] })),
        panel: st => { const t = ssSched(st.W).total; return { title: 'Width', rows: [{ k: 'Issue width', v: st.W }, { k: 'Cycles', v: t }, { k: 'Instructions per cycle', sub: 'IPC', v: (16 / t).toFixed(2), hl: true }], foot: 'Going from 4 to 8 wide barely helps here: the dependent pairs set the pace. Real code has the same problem.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Many cores', tag: 'Concept',
        body: `<p>A <b>core</b> is a complete CPU: its own pipeline, registers and ALUs. Modern chips pack many, each running a different program or thread.</p>
               <p>But a job only speeds up if it can be <b>split</b>. The part that can't (the serial part) sets a hard limit: <b>Amdahl's law</b>. Try both sliders.</p>`,
        note: ['Amdahl\'s law (1967)', 'If 10% of a job is serial, even infinite cores give at most a <b>10×</b> speed-up.'],
        scene(api) {
          const st = api.st; let timer = null, t0 = 0;
          const total = () => (1 - st.p / 100) * 10 + (st.p / 100) * 10 / st.n;
          const draw = () => {
            const n = st.n, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), ser = (1 - st.p / 100) * 10, T = total();
            Iso.reset(30);
            let s = Iso.box(-0.6, -0.6, -0.4, 4 * 1.6 + 0.4, 4 * 1.6 + 0.4, 0.4, { cls: 'board' });
            for (let k = 0; k < n; k++) {
              const x = (k % cols) * 1.6 * 4 / cols / 1, y = Math.floor(k / cols) * 1.6 * 4 / cols;
              const busy = st.t > 0 && st.t < T && (k === 0 || st.t > ser), sz = 1.6 * 4 / cols - 0.35;
              s += Iso.box(x, y, 0, sz, sz, busy ? 0.9 : 0.5, { cls: busy ? 'on' : 'plain', extra: cols <= 3 ? Iso.textL(x + sz / 2, y + sz, busy ? 0.45 : 0.25, 'core ' + k, '', 10) : '' });
            }
            s += Iso.pill(3.1, 3.1, 1.2, st.t >= T ? `done in ${T.toFixed(1)} s` : st.t > 0 ? (st.t <= ser ? 'serial part: 1 core works' : 'parallel part: all cores') : `${n} core${n > 1 ? 's' : ''}`, st.t >= T ? 'acc' : 'on', 90);
            paint(api, Iso.svg(s, 30, 560, 400));
          };
          const run = () => { clearInterval(timer); t0 = performance.now(); st.t = 0.001; timer = setInterval(() => { st.t = (performance.now() - t0) / 300; if (st.t >= total()) { st.t = total(); clearInterval(timer); api.toast(`${st.n} cores: <b>${(10 / total()).toFixed(1)}×</b> faster`); } draw(); api.refresh(); }, 60); };
          const o = api.overlay(`<span class="slider">cores <input type="range" min="1" max="16" value="${st.n}" data-k="n"><b>${st.n}</b></span><span class="slider">parallel <input type="range" min="0" max="100" step="5" value="${st.p}" data-k="p"><b>${st.p}%</b></span><button class="sbtn pri" data-run>▶ Run job</button>`, 'bottom');
          o.querySelectorAll('input').forEach(inp => inp.oninput = () => { clearInterval(timer); st[inp.dataset.k] = +inp.value; inp.nextElementSibling.textContent = inp.value + (inp.dataset.k === 'p' ? '%' : ''); st.t = 0; draw(); api.refresh(); });
          o.querySelector('[data-run]').onclick = run;
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: cw(st => { const p = st.p / 100, sp = 1 / ((1 - p) + p / st.n); return { title: 'Amdahl\'s law', lines: ['speedup = <span class="n">1</span> / ((<span class="n">1</span> − p) + p / n)', '', `p = <span class="n">${p.toFixed(2)}</span>   <span class="c"># parallel fraction</span>`, `n = <span class="n">${st.n}</span>      <span class="c"># cores</span>`, `speedup = <span class="n">${sp.toFixed(2)}</span>×`, `limit (n → ∞) = <span class="n">${p < 1 ? (1 / (1 - p)).toFixed(1) + '×' : '∞'}</span>`], hl: [4] }; }),
        panel: st => { const p = st.p / 100, sp = 1 / ((1 - p) + p / st.n); return { title: 'The job', rows: [{ k: 'Time on 1 core', v: '10.0 s' }, { k: `Time on ${st.n}`, v: (10 / sp).toFixed(1) + ' s' }, { k: 'Speed-up', v: sp.toFixed(2) + '×', hl: true }, { k: 'Cores idle', sub: 'on average', v: Math.round(100 * (1 - sp / st.n)) + '%' }] }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'SIMD: one instruction, many numbers', tag: 'Concept',
        body: `<p>Lots of work is the <b>same operation</b> on many numbers: brightening every pixel, mixing audio samples. <b>SIMD</b> (single instruction, multiple data) uses extra-wide registers to do them in one go.</p>
               <p>Add these two arrays one pair at a time, then with a single SIMD add.</p>`,
        note: ['Real widths', 'Intel\'s <b>AVX</b> (2011) registers are 256 bits: 8 floats at once. AVX-512 doubles that. Phones have ARM <b>NEON</b>, 128 bits.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            Iso.reset(30); const done = st.simd, gap = 1.25;
            let s = '';
            ['a', 'b', 'c'].forEach((nm, r) => {
              const y = r * 1.9;
              s += Iso.box(-1.9, y - 0.3, -0.3, 8 * gap + 2.1, 1.5, 0.3, { cls: 'board' });
              s += Iso.box(-1.6, y, 0, 0.9, 0.9, 0.9, { cls: 'plain', extra: Iso.textL(-1.15, y + 0.9, 0.45, nm + '[ ]', '', 11) });
              for (let k = 0; k < 8; k++) {
                const lit = r < 2 ? (st.mode === 'simd' ? done > 0 && done < 9 && st.flash : k === done - 1) : k < done;
                const v = r === 0 ? VA[k] : r === 1 ? VB[k] : VA[k] + VB[k];
                s += Iso.box(k * gap, y, 0, 1, 1, r === 2 && k >= done ? 0.25 : 0.8, { cls: r === 2 ? (k < done ? 'on' + (st.mode === 'simd' || k === done - 1 ? ' pop' : '') : 'ghost') : lit ? 'on' : '', extra: r === 2 && k >= done ? '' : Iso.textL(k * gap + 0.5, y + 1, 0.4, v, '', 13) });
              }
            });
            s += Iso.pill(4.4, 0.5, 1.2, st.mode === 'simd' ? 'vaddps: 8 adds, 1 instruction' : `scalar add #${Math.min(done, 8)}`, st.mode === 'simd' ? 'acc' : 'on', 40);
            paint(api, Iso.svg(s, 30, 600, 400));
          };
          const go = mode => {
            clearInterval(timer); st.mode = mode; st.simd = 0; st.flash = false; draw(); api.refresh();
            if (mode === 'simd') { timer = setTimeout(() => { st.simd = 8; st.flash = true; draw(); api.refresh(); api.toast('All 8 in <b>one</b> instruction'); }, 350); return; }
            timer = setInterval(() => { st.simd++; draw(); api.refresh(); if (st.simd >= 8) { clearInterval(timer); api.toast('8 instructions for 8 additions'); } }, 420);
          };
          const o = api.overlay(`<button class="sbtn" data-s="scalar">One at a time</button><button class="sbtn pri" data-s="simd">SIMD: all at once</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) go(b.dataset.s); });
          api.onLeave(() => { clearInterval(timer); clearTimeout(timer); });
          draw();
        },
        code: cw(st => ({ title: st.mode === 'simd' ? 'SIMD (AVX intrinsics in C)' : 'Scalar C', lines: st.mode === 'simd' ? ['<span class="c">// 8 floats per register</span>', '__m256 va = _mm256_loadu_ps(a);', '__m256 vb = _mm256_loadu_ps(b);', '__m256 vc = _mm256_add_ps(va, vb);  <span class="c">// one vaddps</span>', '_mm256_storeu_ps(c, vc);'] : ['<span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i < <span class="n">8</span>; i++)', `    c[i] = a[i] + b[i];   <span class="c">// i = ${Math.min(st.simd, 8) ? Math.min(st.simd, 8) - 1 : '–'}</span>`], hl: st.mode === 'simd' ? [3] : [1] })),
        panel: st => ({ title: 'Work done', rows: [{ k: 'Mode', v: st.mode === 'simd' ? 'SIMD' : 'scalar' }, { k: 'Additions', v: Math.min(st.simd, 8) }, { k: 'Instructions', v: st.mode === 'simd' ? (st.simd ? 1 : 0) : Math.min(st.simd, 8), hl: true }], foot: 'Compilers often turn simple loops into SIMD for you ("auto-vectorisation"). GPUs take this idea to the extreme.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'The power wall', tag: 'Big idea',
        body: `<p>For decades clocks got faster every year. Then, around <b>2004</b>, they stopped. A chip's power is roughly <b>P ≈ C·V²·f</b>, and faster clocks need higher voltage, so heat grew far faster than speed.</p>
               <p>Chips hit about 100 W, the limit of a normal cooler. So designers spent new transistors on <b>more cores</b> instead. Drag through history.</p>`,
        note: ['Real story', 'In 2004 Intel cancelled its planned 4 GHz Pentium 4 and moved to dual-core chips. Today\'s boost clocks touch about 6 GHz, but only briefly and on one or two cores.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const W = 660, H = 420, x0 = 60, x1 = 600, y0 = 300, y1 = 50;
            const X = yr => x0 + (yr - 1993) / (2022 - 1993) * (x1 - x0), YG = g => y0 - g / 4 * (y0 - y1), YC = c => y0 - c / 24 * (y0 - y1);
            let s = '';
            [0, 1, 2, 3, 4].forEach(g => s += `<line class="md-gl" x1="${x0}" x2="${x1}" y1="${YG(g)}" y2="${YG(g)}"/><text class="md-s" x="${x0 - 8}" y="${YG(g) + 4}" text-anchor="end" style="fill:var(--accent)">${g} GHz</text><text class="md-s" x="${x1 + 8}" y="${YG(g) + 4}" style="fill:#c07a00">${g * 6}</text>`);
            [1995, 2000, 2005, 2010, 2015, 2020].forEach(yr => s += `<text class="md-s" x="${X(yr)}" y="${y0 + 18}" text-anchor="middle">${yr}</text>`);
            s += `<text class="md-s" x="${x1 + 8}" y="${y1 - 16}" style="fill:#c07a00">cores</text><text class="md-s" x="${x0 - 8}" y="${y1 - 16}" text-anchor="end" style="fill:var(--accent)">clock</text>`;
            const pts = HIST.slice(0, st.hy + 1);
            s += `<polyline class="md-line1" points="${pts.map(h => X(h[0]) + ',' + YG(h[1])).join(' ')}"/><polyline class="md-line2" points="${pts.map(h => X(h[0]) + ',' + YC(h[2])).join(' ')}"/>`;
            pts.forEach(h => s += `<circle class="md-dot1" cx="${X(h[0])}" cy="${YG(h[1])}" r="5"/><circle class="md-dot2" cx="${X(h[0])}" cy="${YC(h[2])}" r="5"/>`);
            const h = HIST[st.hy];
            s += `<line class="md-ax" x1="${X(h[0])}" x2="${X(h[0])}" y1="${y1 - 6}" y2="${y0}" stroke-dasharray="4 4"/>`;
            // the chip
            const cx = 330, cy = 360, n = h[2], cols = Math.ceil(Math.sqrt(n)), sz = 34 / cols;
            s += `<rect class="md-chip" x="${cx - 160}" y="${cy - 26}" width="52" height="52" rx="6"/>`;
            for (let k = 0; k < n; k++) s += `<rect class="md-core on" x="${cx - 156 + (k % cols) * (44 / cols)}" y="${cy - 22 + Math.floor(k / cols) * (44 / cols)}" width="${44 / cols - 3}" height="${44 / cols - 3}" rx="2"/>`;
            s += `<text class="md-t" x="${cx - 96}" y="${cy - 4}" style="font-weight:800">${h[0]} · ${h[3]}</text><text class="md-s" x="${cx - 96}" y="${cy + 16}">${h[1] < 1 ? Math.round(h[1] * 1000) + ' MHz' : h[1] + ' GHz'} base · ${n} core${n > 1 ? 's' : ''}</text>`;
            paint(api, SVG(W, H, s));
          };
          const o = api.overlay(`<span class="slider">year <input type="range" min="0" max="${HIST.length - 1}" value="${st.hy}" data-y style="width:260px"><b>${HIST[st.hy][0]}</b></span>`, 'bottom');
          const inp = o.querySelector('[data-y]');
          inp.oninput = () => { st.hy = +inp.value; inp.nextElementSibling.textContent = HIST[st.hy][0]; draw(); api.refresh(); if (HIST[st.hy][0] === 2005) api.toast('2005: the clock race ends, the <b>core race</b> begins'); };
          draw();
        },
        code: cw(st => { const f = HIST[st.hy][1]; return { title: 'Why heat explodes (toy model)', lines: ['<span class="c"># dynamic power of a chip</span>', 'P ≈ C × V² × f', '', '<span class="c"># higher f needs higher V, so roughly</span>', 'P ∝ f³', '', '2 × clock  →  ~8 × heat', '2 × cores  →  ~2 × heat'], hl: [6, 7] }; }),
        panel: st => { const h = HIST[st.hy]; return { title: h[0] + ': ' + h[3], rows: [{ k: 'Clock', sub: 'base', v: h[1] < 1 ? Math.round(h[1] * 1000) + ' MHz' : h[1] + ' GHz', hl: h[0] <= 2004 }, { k: 'Cores', v: h[2], hl: h[0] > 2004 }, { k: 'Total GHz', sub: 'clock × cores', v: (h[1] * h[2]).toFixed(1) }], foot: 'Approximate top desktop chips. The single-core era ends at the dashed line\'s 2004–2005 mark.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Guessing, running ahead, reordering, going wide and going multi-core: that's how a modern CPU runs billions of instructions a second. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What happens to speculative results when the branch guess was wrong?', o: ['They are committed anyway', 'They are squashed', 'They are saved to disk', 'The program crashes'], a: 1, why: 'They are thrown away before they become visible.' },
          { q: 'Out-of-order execution helps most when…', o: ['Every instruction depends on the previous one', 'A slow load blocks the next instruction but later ones are independent', 'The program has no loads', 'The clock is very slow'], a: 1, why: 'Independent work fills the time spent waiting.' },
          { q: 'Why did CPUs add cores instead of raising clock speed after ~2005?', o: ['Higher clocks needed more voltage and produced too much heat', 'Software couldn\'t use faster clocks', 'Cores are smaller than clocks', 'Transistors stopped shrinking'], a: 0, why: 'Power grows much faster than clock speed: the power wall.' },
        ],
        scene(api) {
          Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 7.2, 7.2, 0.4, { cls: 'board' });
          for (let k = 0; k < 8; k++) { const x = (k % 4) * 1.6, y = Math.floor(k / 4) * 1.6; s += Iso.box(x, y, 0, 1.25, 1.25, 0.9, { cls: 'on', extra: Iso.textL(x + 0.62, y + 1.25, 0.45, 'core', '', 9) }); }
          s += Iso.box(0, 3.4, 0, 6, 2.4, 0.5, { cls: 'plain', extra: Iso.textL(3, 5.8, 0.25, 'shared cache', '', 12) });
          paint(api, Iso.svg(s + Iso.pill(3, 1.4, 1, '8 cores', 'acc', 60)));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Branch prediction', v: '>90% right' }, { k: 'Speculation', sub: 'commit or squash', v: 'run ahead' }, { k: 'Out of order', sub: 'hide slow loads', v: 'reorder' }, { k: 'Superscalar', sub: 'several per cycle', v: 'IPC > 1' }, { k: 'Cores & SIMD', sub: 'parallel work', v: 'wide' }],
          foot: 'Next unit: <b>memory</b>. Why the CPU spends so much time waiting for it, and what RAM really is.' }),
      },
    ],
  });
})();
