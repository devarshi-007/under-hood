// Lesson · Caches
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.na{animation:none}
    svg .ca-t{fill:var(--ink);font:600 12px var(--sans)} svg .ca-b{fill:var(--ink);font:800 13px var(--sans)} svg .ca-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ca-m{fill:var(--ink);font:700 11px var(--mono)}
    svg .ca-cell{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ca-cell.alt{fill:var(--panel2)} svg .ca-cell.in{fill:var(--accent-soft);stroke:var(--accent)}
    svg .ca-cell.hit{fill:#3fa34d;stroke:#3fa34d} svg .ca-cell.miss{fill:var(--bad);stroke:var(--bad)} svg .ca-cell.nb{fill:color-mix(in srgb,var(--bad) 30%,var(--panel));stroke:var(--bad)}
    svg .ca-cell.hit+text,svg .ca-cell.miss+text{fill:#fff} svg [data-id]{cursor:pointer} svg [data-id]:hover .ca-cell{stroke:var(--accent);stroke-width:2.5}
    svg .ca-slot{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ca-slot.last{stroke:var(--on);stroke-width:2.5}
    svg .ca-bar{fill:var(--accent)} svg .ca-bar.slow{fill:var(--on)} svg .ca-bar.vslow{fill:var(--bad)} svg .ca-track{fill:var(--panel2);stroke:var(--line)}
    svg .ca-ping{fill:var(--ink)} svg .ca-gl{stroke:var(--line);stroke-width:1} svg .ca-row:hover .ca-track{stroke:var(--accent)}
    svg .ca-bit{stroke:var(--ink);stroke-width:1.5} svg .ca-bitt{fill:#fff;font:800 14px var(--mono)}`;
  document.head.appendChild(css);
  const paint = (api, html) => { const again = !!api.stage.firstElementChild; api.svg(html); if (again) api.stage.firstElementChild.classList.add('na'); };
  const cw = f => st => { const c = f(st); c.lines = c.lines.map(l => '<span>' + l + '</span>'); return c; };
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';

  // ---------- latency ladder ----------
  const LAD = [['Register', 0.3, '0.3 s', 'a blink'], ['L1 cache', 1, '1 s', 'a heartbeat'], ['L2 cache', 4, '4 s', 'a deep breath'], ['L3 cache', 15, '15 s', 'tying a shoelace'],
    ['RAM', 100, '1.7 min', 'making a coffee'], ['SSD', 1e5, '1.2 days', 'a weekend away'], ['Hard disk', 1e7, '4 months', 'a school term']];
  const fmtNs = ns => ns < 1000 ? ns + ' ns' : ns < 1e6 ? ns / 1000 + ' µs' : ns / 1e6 + ' ms';

  // ---------- cache simulator ----------
  const mk = cfg => ({ cfg, lines: Array.from({ length: cfg.n }, () => ({ tag: -1, t: 0 })), clock: 0, hits: 0, miss: 0, last: null, seen: {} });
  function access(c, addr) {
    const L = Math.floor(addr / c.cfg.ls); c.clock++;
    let slot, hit;
    if (c.cfg.direct) { slot = L % c.cfg.n; hit = c.lines[slot].tag === L; }
    else {
      slot = c.lines.findIndex(l => l.tag === L); hit = slot >= 0;
      if (!hit) { slot = c.lines.findIndex(l => l.tag < 0); if (slot < 0) slot = c.lines.reduce((m, l, i) => (l.t < c.lines[m].t ? i : m), 0); }
    }
    const ev = hit ? -1 : c.lines[slot].tag;
    c.lines[slot] = { tag: L, t: c.clock }; hit ? c.hits++ : c.miss++; c.seen[addr] = hit ? 'hit' : 'miss';
    c.last = { addr, hit, slot, L, ev };
    return c.last;
  }
  // memory grid (64 bytes) + cache slots
  function simSVG(c, o = {}) {
    const ls = c.cfg.ls, cs = 36, x0 = (680 - 16 * cs) / 2, y0 = o.top || 34, last = c.last;
    const cached = new Set(c.lines.filter(l => l.tag >= 0).map(l => l.tag));
    let s = `<text class="ca-s" x="${x0}" y="${y0 - 10}">MEMORY · 64 bytes · click any byte</text>`;
    for (let a = 0; a < 64; a++) {
      const x = x0 + (a % 16) * cs, y = y0 + Math.floor(a / 16) * cs, L = Math.floor(a / ls);
      const cls = last && last.addr === a ? (last.hit ? 'hit' : 'miss') : last && !last.hit && last.L === L ? 'nb' : cached.has(L) ? 'in' : (L % 2 ? 'alt' : '');
      s += `<g data-id="${a}"><rect class="ca-cell ${cls}" x="${x + 2}" y="${y + 2}" width="${cs - 4}" height="${cs - 4}" rx="6"/><text class="ca-m" x="${x + cs / 2}" y="${y + cs / 2 + 4}" text-anchor="middle" ${cls === 'hit' || cls === 'miss' ? 'style="fill:#fff"' : ''}>${a}</text></g>`;
    }
    const cy = y0 + 4 * cs + 34, sh = c.cfg.n > 4 ? 26 : 34;
    s += `<text class="ca-s" x="${x0}" y="${cy - 10}">CACHE · ${c.cfg.n} lines × ${ls} byte${ls > 1 ? 's' : ''}${c.cfg.direct ? ' · direct-mapped' : ' · least-recently-used out'}</text>`;
    c.lines.forEach((l, k) => {
      const y = cy + k * sh, isLast = last && last.slot === k;
      s += `<rect class="ca-slot ${isLast ? 'last' : ''}" x="${x0}" y="${y}" width="${16 * cs}" height="${sh - 4}" rx="7"/>`;
      s += `<text class="ca-s" x="${x0 + 10}" y="${y + sh / 2 + 2}">${c.cfg.direct ? 'index ' + k : 'line ' + k}</text>`;
      if (l.tag < 0) s += `<text class="ca-s" x="${x0 + 90}" y="${y + sh / 2 + 2}">empty</text>`;
      else for (let j = 0; j < ls; j++) {
        const a = l.tag * ls + j, x = x0 + 80 + j * Math.min(40, 440 / ls);
        s += `<rect class="ca-cell ${last && last.addr === a ? (last.hit ? 'hit' : 'miss') : 'in'}" x="${x}" y="${y + 3}" width="${Math.min(40, 440 / ls) - 4}" height="${sh - 10}" rx="5"/><text class="ca-m" x="${x + Math.min(40, 440 / ls) / 2 - 2}" y="${y + sh / 2 + 2}" text-anchor="middle" ${last && last.addr === a ? 'style="fill:#fff"' : ''}>${a}</text>`;
      }
      if (c.cfg.direct && l.tag >= 0) s += `<text class="ca-s" x="${x0 + 16 * cs - 10}" y="${y + sh / 2 + 2}" text-anchor="end">tag ${Math.floor(l.tag / c.cfg.n)}</text>`;
    });
    const by = cy + c.cfg.n * sh + 22, tot = c.hits + c.miss;
    s += `<text class="ca-b" x="${x0}" y="${by}"><tspan style="fill:#3fa34d">${c.hits} hits</tspan> · <tspan style="fill:var(--bad)">${c.miss} misses</tspan> · hit rate ${pct(c.hits, tot)}</text>`;
    if (last) s += `<text class="ca-t" x="${x0 + 16 * cs}" y="${by}" text-anchor="end">${last.hit ? `address ${last.addr}: hit` : `address ${last.addr}: miss, loaded ${ls > 1 ? 'bytes ' + last.L * ls + '–' + (last.L * ls + ls - 1) : 'it'}${last.ev >= 0 ? ', evicted line ' + last.ev : ''}`}</text>`;
    return SVG(680, by + 14, (o.pre || '') + s);
  }
  const PATS = {
    walk: () => Array.from({ length: 32 }, (_, i) => i),
    random: () => Array.from({ length: 32 }, () => Math.floor(Math.random() * 64)),
  };
  // play through an address list, plus click-to-access; extra buttons carry data-m
  function simPlay(api, o) {
    let timer = null;
    const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Auto-run</button><button class="sbtn" data-a="step">Step</button><button class="sbtn" data-a="reset">Reset</button>${o.extra || ''}`, 'bottom');
    const btn = ov.querySelector('[data-a=play]');
    const stop = () => { clearInterval(timer); timer = null; btn.textContent = '▶ Auto-run'; };
    const step = () => { const st = o.st(); if (st.pi >= st.pat.length) { stop(); o.done && o.done(); return; } access(st.c, st.pat[st.pi++]); o.draw(); api.refresh(); if (st.pi >= st.pat.length) { stop(); o.done && o.done(); } };
    ov.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'play') { if (timer) return stop(); if (o.st().pi >= o.st().pat.length) o.reset(); timer = setInterval(step, o.ms || 260); btn.textContent = '⏸ Pause'; }
      else if (b.dataset.a === 'step') { stop(); step(); }
      else if (b.dataset.a === 'reset') { stop(); o.reset(); o.draw(); api.refresh(); }
      else if (b.dataset.m) { stop(); o.mode(b.dataset.m); ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); o.reset(); o.draw(); api.refresh(); }
    });
    api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; stop(); access(o.st().c, +g.dataset.id); o.draw(); api.refresh(); });
    api.onLeave(stop);
    o.draw();
  }

  // ---------- hierarchy ----------
  const LV = [['L1', 0.90, 4, '48 KB per core'], ['L2', 0.06, 14, '1–2 MB per core'], ['L3', 0.03, 45, '~32 MB shared'], ['RAM', 0.01, 400, '16+ GB']];
  const avgCycles = LV.reduce((a, l) => a + l[1] * l[2], 0);

  // ---------- race ----------
  function race() {
    const runs = ['row', 'col'].map(kind => {
      const c = mk({ n: 4, ls: 8 }), seq = [], cost = [];
      for (let i = 0; i < 64; i++) { const r = kind === 'row' ? i >> 3 : i & 7, k = kind === 'row' ? i & 7 : i >> 3, a = r * 8 + k; const h = access(c, a).hit; seq.push({ a, h }); cost.push(h ? 1 : 100); }
      let t = 0; const at = cost.map(x => (t += x)); return { kind, seq, at, total: t, miss: c.miss };
    });
    return runs;
  }
  const RACE = race();

  Course.register({
    id: 'cache',
    state: () => ({ human: false, lad: -1, c: mk({ n: 4, ls: 4 }), pat: PATS.walk(), pi: 0, pk: 'walk', ls: 4, ws: 8, lv: null, lvc: [0, 0, 0, 0], lvq: 0, rt: 0, dm: mk({ n: 4, ls: 4, direct: true }), da: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The latency ladder', tag: 'Concept',
        body: `<p>Last lesson: RAM is ~100 ns away. Here's the whole ladder, from registers inside the CPU down to a spinning disk. Each rung is <b>bigger</b> but <b>slower</b>.</p>
               <p>Numbers this small are hard to feel, so flip on <b>human scale</b>: pretend 1 ns is 1 second. Click a rung to fetch from it.</p>`,
        note: ['Notice', 'The bars use a log scale: every grid line is <b>10× slower</b>. A hard disk is ten million times slower than L1.'],
        scene(api) {
          const st = api.st; let raf = null;
          const X = ns => 180 + (Math.log10(ns) + 1) / 9 * 440;
          const draw = (ping = -1, f = 0) => {
            let s = '';
            for (let d = -1; d <= 8; d++) s += `<line class="ca-gl" x1="${X(10 ** d)}" x2="${X(10 ** d)}" y1="40" y2="${50 + LAD.length * 52}"/>`;
            [[0.1, '0.1 ns'], [1e2, '100 ns'], [1e5, '100 µs'], [1e8, '100 ms']].forEach(([v, t]) => s += `<text class="ca-s" x="${X(v)}" y="30" text-anchor="middle">${st.human ? { '0.1 ns': '0.1 s', '100 ns': '100 s', '100 µs': '1.2 days', '100 ms': '3 years' }[t] : t}</text>`);
            LAD.forEach(([n, ns, hs, hw], k) => {
              const y = 50 + k * 52, w = X(ns) - 180, cls = k < 4 ? '' : k === 4 ? 'slow' : 'vslow';
              s += `<g class="ca-row" data-id="${k}"><rect x="10" y="${y - 4}" width="660" height="46" fill="transparent"/><text class="ca-b" x="20" y="${y + 23}">${n}</text>`;
              s += `<rect class="ca-track" x="180" y="${y + 6}" width="440" height="26" rx="6"/><rect class="ca-bar ${cls}" x="180" y="${y + 6}" width="${Math.max(6, w)}" height="26" rx="6" opacity="${st.lad === k ? 1 : 0.85}"/>`;
              s += `<text class="ca-m" x="${X(ns) > 430 ? X(ns) - 12 : X(ns) + 10}" y="${y + 23}" ${X(ns) > 430 ? 'style="fill:#fff" text-anchor="end"' : ''}>${st.human ? hs + ' · ' + hw : '≈ ' + fmtNs(ns)}</text></g>`;
              if (ping === k) s += `<circle class="ca-ping" cx="${180 + w * (f < 0.5 ? f * 2 : 2 - f * 2)}" cy="${y + 19}" r="8"/>`;
            });
            paint(api, SVG(680, 60 + LAD.length * 52, s));
          };
          api.stage.addEventListener('click', e => {
            const g = e.target.closest('[data-id]'); if (!g) return; const k = +g.dataset.id; st.lad = k; cancelAnimationFrame(raf);
            const dur = 500 + k * 600, t0 = performance.now();
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / dur); draw(k, f); if (f < 1) raf = requestAnimationFrame(fr); else { draw(); api.toast(`${LAD[k][0]}: ${st.human ? LAD[k][2] + ', like ' + LAD[k][3] : '≈ ' + fmtNs(LAD[k][1])}`); } };
            fr(); api.refresh();
          });
          const o = api.overlay(`<button class="sbtn ${st.human ? 'pri' : ''}" data-h>${st.human ? 'Human scale: ON (1 ns = 1 s)' : 'Human scale: OFF'}</button>`, 'bottom');
          o.querySelector('[data-h]').onclick = e => { st.human = !st.human; e.target.textContent = st.human ? 'Human scale: ON (1 ns = 1 s)' : 'Human scale: OFF'; e.target.classList.toggle('pri', st.human); draw(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: cw(st => ({ title: 'Typical latencies (2020s desktop)', lines: LAD.map(([n, ns, hs]) => `${n.padEnd(10, ' ')} <span class="n">${('≈ ' + fmtNs(ns)).padEnd(10, ' ')}</span><span class="c">${st.human ? '# ' + hs : ''}</span>`), hl: st.lad >= 0 ? [st.lad] : [] })),
        panel: st => ({ title: st.lad >= 0 ? LAD[st.lad][0] : 'Pick a rung', rows: st.lad >= 0 ? [{ k: 'Real time', v: '≈ ' + fmtNs(LAD[st.lad][1]) }, { k: 'If 1 ns = 1 s', v: LAD[st.lad][2], hl: true }, { k: 'Like…', v: LAD[st.lad][3] }, { k: 'vs L1', v: (LAD[st.lad][1] >= 1 ? LAD[st.lad][1].toLocaleString('en-US') + '×' : '0.3×') }] : [{ k: 'Fastest', v: 'registers' }, { k: 'Slowest', v: 'hard disk' }], foot: 'Rough, typical figures: real chips vary by a factor of 2 or so.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'A cache, up close', tag: 'Play',
        body: `<p>A <b>cache</b> keeps copies of recently used memory close to the CPU. Every access first checks it: a <b>hit</b> is fast, a <b>miss</b> goes to RAM.</p>
               <p>On a miss the cache copies a whole <b>cache line</b>, here 4 bytes, so the neighbours come along for free. Click bytes or auto-run a pattern.</p>`,
        note: ['Real size', 'Real cache lines are <b>64 bytes</b>. A typical L1 data cache holds 48 KB: just 768 lines.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, simSVG(st.c));
          simPlay(api, { st: () => st, draw, reset: () => { st.c = mk({ n: 4, ls: 4 }); st.pat = PATS[st.pk](); st.pi = 0; }, mode: m => st.pk = m,
            extra: `<button class="sbtn ${st.pk === 'walk' ? 'pri' : ''}" data-m="walk">Walk an array</button><button class="sbtn ${st.pk === 'random' ? 'pri' : ''}" data-m="random">Random</button>`,
            done: () => api.toast(`${st.pk === 'walk' ? 'Walking in order' : 'Random jumping'}: <b>${pct(st.c.hits, st.c.hits + st.c.miss)}</b> hits`) });
        },
        code: cw(st => ({ title: 'Every load does this', lines: ['line = addr / LINE_SIZE', '<span class="k">if</span> line <span class="k">in</span> cache:', '    <span class="k">return</span> cache[line][addr % LINE_SIZE]   <span class="c"># hit: ~1 ns</span>', '<span class="k">else</span>:', '    evict the least recently used line', '    cache[line] = ram.read_line(line)      <span class="c"># miss: ~100 ns</span>'], hl: st.c.last ? (st.c.last.hit ? [1, 2] : [3, 4, 5]) : [] })),
        panel: st => ({ title: 'Cache stats', rows: [{ k: 'Hits', v: st.c.hits }, { k: 'Misses', v: st.c.miss }, { k: 'Hit rate', v: pct(st.c.hits, st.c.hits + st.c.miss), hl: true }, { k: 'Avg access', sub: '1 ns hit, 100 ns miss', v: st.c.hits + st.c.miss ? ((st.c.hits + 100 * st.c.miss) / (st.c.hits + st.c.miss)).toFixed(1) + ' ns' : '–' }] }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Spatial locality', tag: 'Concept',
        body: `<p>Programs tend to use memory that's <b>next to</b> what they just used: walking an array, reading a struct, running the next instruction. That's <b>spatial locality</b>.</p>
               <p>Bigger cache lines exploit it. Walk the same array with different line sizes and watch the hit rate climb.</p>`,
        note: ['Rule of thumb', 'Hit rate when walking bytes in order = 1 − 1/line size. With 64-byte lines that\'s over <b>98%</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, simSVG(st.c));
          const reset = () => { st.c = mk({ n: 4, ls: st.ls }); st.pat = PATS.walk(); st.pi = 0; };
          reset();
          simPlay(api, { st: () => st, draw, reset, mode: m => st.ls = +m, ms: 180,
            extra: [1, 2, 4, 8].map(n => `<button class="sbtn ${st.ls === n ? 'pri' : ''}" data-m="${n}">${n} B line</button>`).join(''),
            done: () => api.toast(`${st.ls}-byte lines: <b>${pct(st.c.hits, st.c.hits + st.c.miss)}</b> hit rate`) });
        },
        code: cw(st => ({ title: 'The loop', lines: ['<span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i < <span class="n">32</span>; i++)', '    sum += bytes[i];      <span class="c">// neighbours, one after another</span>', '', `<span class="c">// line = ${st.ls} B → 1 miss per ${st.ls} bytes</span>`, `<span class="c">// expected hit rate: ${Math.round(100 * (1 - 1 / st.ls))}%</span>`], hl: [1] })),
        panel: st => ({ title: 'Line size ' + st.ls + ' B', rows: [1, 2, 4, 8].map(n => ({ k: n + '-byte lines', v: Math.round(100 * (1 - 1 / n)) + '%', hl: n === st.ls })).concat([{ k: 'This run', v: pct(st.c.hits, st.c.hits + st.c.miss) }]) }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Temporal locality', tag: 'Concept',
        body: `<p>Programs also reuse the <b>same</b> data again soon: a loop counter, a small lookup table. That's <b>temporal locality</b>.</p>
               <p>Loop 4 times over a small array. If it fits in the 8-line cache, every pass after the first is all hits. Make it a bit too big and watch what LRU does.</p>`,
        note: ['The LRU cliff', 'Looping over 9 items with an 8-slot LRU cache misses <b>every time</b>: each new item evicts exactly the one you\'ll need next. Real caches use smarter replacement to soften this.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, simSVG(st.c));
          const reset = () => { st.c = mk({ n: 8, ls: 1 }); st.pat = Array.from({ length: st.ws * 4 }, (_, i) => i % st.ws); st.pi = 0; };
          reset();
          simPlay(api, { st: () => st, draw, reset, mode: m => st.ws = +m, ms: 150,
            extra: [4, 8, 9, 16].map(n => `<button class="sbtn ${st.ws === n ? 'pri' : ''}" data-m="${n}">${n} items</button>`).join(''),
            done: () => api.toast(st.ws <= 8 ? `Fits: <b>${pct(st.c.hits, st.c.hits + st.c.miss)}</b> hits, thanks to reuse` : `Too big by ${st.ws - 8}: <b>${pct(st.c.hits, st.c.hits + st.c.miss)}</b> hits. Ouch`) });
        },
        code: cw(st => ({ title: 'The loop', lines: ['<span class="k">for</span> (<span class="k">int</span> pass = <span class="n">0</span>; pass < <span class="n">4</span>; pass++)', `    <span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i < <span class="n">${st.ws}</span>; i++)`, '        sum += table[i];   <span class="c">// same items, again and again</span>', '', `<span class="c">// pass ${Math.min(4, Math.floor(st.pi / st.ws) + 1)} of 4</span>`], hl: [2] })),
        panel: st => ({ title: 'Working set: ' + st.ws + ' items', rows: [{ k: 'Cache size', v: '8 lines' }, { k: 'Fits?', v: st.ws <= 8 ? 'yes' : 'no', hl: true }, { k: 'Hits', v: st.c.hits }, { k: 'Misses', v: st.c.miss }, { k: 'Hit rate', v: pct(st.c.hits, st.c.hits + st.c.miss) }], foot: 'Line size is 1 byte here, so only reuse can produce hits.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'L1, L2, L3', tag: 'Concept',
        body: `<p>One cache can't be both huge and fast, so CPUs stack them. Each core has a tiny, very fast <b>L1</b> and a bigger <b>L2</b>; all cores share a large <b>L3</b>. Then RAM.</p>
               <p>A load checks each level in turn. Fire some loads and see where they're found.</p>`,
        note: ['Why it works', 'Thanks to locality, roughly 9 in 10 loads hit in L1. Even so, the rare trip to RAM costs so much it can dominate the average.'],
        scene(api) {
          const st = api.st; const T = [];
          const draw = () => {
            Iso.reset(28); const lit = k => st.lv && st.lv.k >= k ? (st.lv.k === k && st.lv.found ? 'on' : 'plain') : '';
            let s = Iso.box(-0.6, -0.6, -0.4, 17.2, 9.4, 0.4, { cls: 'board' });
            s += `<g style="--tint:#16a394">` + Iso.box(0, 5.4, 0, 11.4, 2.4, 0.6, { cls: st.lv && st.lv.k >= 2 ? (st.lv.k === 2 && st.lv.found ? 'on' : 'tint') : 'tint', extra: Iso.textL(5.7, 7.8, 0.3, 'L3 · shared by all cores', '', 12) }) + '</g>';
            for (let c = 0; c < 4; c++) {
              const x = c * 3, me = c === 0;
              s += Iso.box(x, 2.6, 0, 2.4, 2.2, 0.5, { cls: me && st.lv && st.lv.k >= 1 ? (st.lv.k === 1 && st.lv.found ? 'on' : 'plain') : 'plain', extra: Iso.textL(x + 1.2, 4.8, 0.25, 'L2', '', 11) });
              s += Iso.box(x + 0.3, 0, 0, 1.8, 2, 1.2, { cls: me ? 'click' : '', extra: Iso.textL(x + 1.2, 2, 0.75, 'core ' + c, '', 10) });
              s += Iso.box(x + 0.6, 0.5, 1.2, 1.2, 1.0, 0.35, { cls: me && st.lv && st.lv.k >= 0 ? (st.lv.k === 0 && st.lv.found ? 'on' : 'plain') : 'plain', extra: Iso.textL(x + 1.2, 1.5, 1.37, 'L1', '', 9) });
            }
            s += Iso.line([[11.4, 6.6, 0.1], [13, 6.6, 0.1]], 'wire' + (st.lv && st.lv.k === 3 ? ' live' : ''));
            s += Iso.box(13, 4.6, 0, 3.4, 3.6, 0.9, { cls: st.lv && st.lv.k === 3 && st.lv.found ? 'on' : 'plain', extra: Iso.textL(14.7, 8.2, 0.45, 'RAM', 'big', 15) });
            if (st.lv) s += Iso.pill(1.2, 1, 1.6, st.lv.found ? `found in ${LV[st.lv.k][0]}: ${LV[st.lv.k][2]} cycles` : `checking ${LV[st.lv.k][0]}…`, st.lv.found ? (st.lv.k === 0 ? 'acc' : 'on') : 'soft', 60);
            paint(api, Iso.svg(s, 30, 620, 420));
          };
          const pick = () => { let r = Math.random(), k = 0; while (k < 3 && r > LV[k][1]) { r -= LV[k][1]; k++; } return k; };
          const load = () => {
            T.forEach(clearTimeout); T.length = 0; const k = pick();
            for (let j = 0; j <= k; j++) T.push(setTimeout(() => { st.lv = { k: j, found: j === k }; if (j === k) { st.lvc[k]++; st.lvq++; } draw(); api.refresh(); }, j * 380));
          };
          const o = api.overlay(`<button class="sbtn pri" data-l="1">Load one value</button><button class="sbtn" data-l="1000">Run 1,000 loads</button><button class="sbtn" data-l="0">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('[data-l]'); if (!b) return; const n = +b.dataset.l;
            if (n === 1) return load();
            T.forEach(clearTimeout);
            if (n === 0) { st.lvc = [0, 0, 0, 0]; st.lvq = 0; st.lv = null; }
            else { for (let i = 0; i < n; i++) { const k = pick(); st.lvc[k]++; st.lvq++; } st.lv = null; api.toast(`Average: <b>${(st.lvc.reduce((a, c, k) => a + c * LV[k][2], 0) / st.lvq).toFixed(1)} cycles</b> per load`); }
            draw(); api.refresh();
          });
          api.stage.addEventListener('click', e => { if (e.target.closest('[data-id]')) load(); });
          api.onLeave(() => T.forEach(clearTimeout));
          draw();
        },
        code: cw(st => ({ title: 'A load, level by level', lines: LV.map(([n, , cyc], k) => `${k ? '<span class="k">else if</span>' : '<span class="k">if</span>     '} (in_${n.toLowerCase().padEnd(3, ' ')}(addr)) <span class="k">return</span>;  <span class="c">// ~${cyc} cycles</span>`), hl: st.lv ? [st.lv.k] : [] })),
        panel: st => ({ title: `Loads: ${st.lvq.toLocaleString('en-US')}`, rows: LV.map(([n, , cyc, size], k) => ({ k: n, sub: size + ' · ' + cyc + ' cyc', v: st.lvq ? pct(st.lvc[k], st.lvq) : '–', hl: st.lv && st.lv.k === k && st.lv.found })).concat([{ k: 'Average', v: st.lvq ? (st.lvc.reduce((a, c, k) => a + c * LV[k][2], 0) / st.lvq).toFixed(1) + ' cyc' : avgCycles.toFixed(1) + ' cyc (expected)' }]), foot: 'On Linux, <code>lscpu</code> lists your own cache sizes.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Row vs column: a race', tag: 'Play',
        body: `<p>A 2D array in C is stored <b>row by row</b>. Two loops add up the same 64 numbers, just in a different order.</p>
               <p>Row order walks memory in sequence: one miss per 8 numbers. Column order jumps a whole row each step and misses <b>every time</b>. Start the race.</p>`,
        note: ['In real life', 'For big matrices the column-order loop is often <b>several times slower</b>, with exactly the same arithmetic. Same code, different cache behaviour.'],
        scene(api) {
          const st = api.st; let timer = null;
          const NS_PER_TICK = 60;
          const draw = () => {
            let s = '';
            RACE.forEach((R, ri) => {
              const x0 = 30 + ri * 330, y0 = 56, cs = 32, done = R.at.filter(t => t <= st.rt).length;
              s += `<text class="ca-b" x="${x0}" y="24">${ri ? 'Column by column' : 'Row by row'}</text><text class="ca-s" x="${x0}" y="42">for ${ri ? 'col: for row' : 'row: for col'} · cache 4 lines × 8</text>`;
              for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
                const a = r * 8 + c, i = R.seq.findIndex(q => q.a === a), vis = i < done, cur = i === done - 1;
                s += `<rect class="ca-cell ${vis ? (R.seq[i].h ? 'hit' : 'miss') : (r % 2 ? 'alt' : '')}" x="${x0 + c * cs}" y="${y0 + r * cs}" width="${cs - 3}" height="${cs - 3}" rx="5" ${cur ? 'style="stroke:var(--ink);stroke-width:3"' : ''}/>`;
              }
              const t = Math.min(st.rt, R.total), by = y0 + 8 * cs + 22;
              s += `<rect class="ca-track" x="${x0}" y="${by}" width="${8 * cs}" height="16" rx="5"/><rect class="ca-bar ${ri ? 'vslow' : ''}" x="${x0}" y="${by}" width="${8 * cs * done / 64}" height="16" rx="5"/>`;
              s += `<text class="ca-t" x="${x0}" y="${by + 38}">${done}/64 done · ${t.toLocaleString('en-US')} ns${done === 64 ? ' ✓' : ''}</text>`;
              s += `<text class="ca-s" x="${x0}" y="${by + 56}">${R.seq.slice(0, done).filter(q => !q.h).length} misses</text>`;
            });
            paint(api, SVG(680, 420, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const go = () => { stop(); st.rt = 0; timer = setInterval(() => { st.rt += NS_PER_TICK; draw(); api.refresh(); if (st.rt >= RACE[0].total && st.rt - NS_PER_TICK < RACE[0].total) api.toast('Row order finished!'); if (st.rt >= RACE[1].total) { stop(); api.toast(`Column order: <b>${(RACE[1].total / RACE[0].total).toFixed(1)}× slower</b>`); } }, 40); };
          const o = api.overlay(`<button class="sbtn pri" data-go>▶ Start the race</button><button class="sbtn" data-z>Reset</button>`, 'bottom');
          o.querySelector('[data-go]').onclick = go;
          o.querySelector('[data-z]').onclick = () => { stop(); st.rt = 0; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: cw(st => { const rd = RACE[0].at.filter(t => t <= st.rt).length < 64, cd = RACE[1].at.filter(t => t <= st.rt).length < 64; return { title: 'Same sum, two orders', lines: ['<span class="k">int</span> a[<span class="n">8</span>][<span class="n">8</span>];   <span class="c">// stored row by row</span>', '', '<span class="c">// fast: walks memory in order</span>', '<span class="k">for</span> (r = <span class="n">0</span>; r < <span class="n">8</span>; r++)', '    <span class="k">for</span> (c = <span class="n">0</span>; c < <span class="n">8</span>; c++) sum += a[r][c];', '', '<span class="c">// slow: jumps 8 ints every step</span>', '<span class="k">for</span> (c = <span class="n">0</span>; c < <span class="n">8</span>; c++)', '    <span class="k">for</span> (r = <span class="n">0</span>; r < <span class="n">8</span>; r++) sum += a[r][c];'], hl: st.rt ? [rd ? 4 : -1, cd ? 8 : -1].filter(x => x >= 0) : [] }; }),
        panel: () => ({ title: 'Final score', rows: [{ k: 'Row order', sub: RACE[0].miss + ' misses', v: RACE[0].total + ' ns', hl: true }, { k: 'Column order', sub: RACE[1].miss + ' misses', v: RACE[1].total + ' ns' }, { k: 'Slow-down', v: (RACE[1].total / RACE[0].total).toFixed(1) + '×' }], foot: 'Model: hit = 1 ns, miss = 100 ns. Fortran and MATLAB store columns first, so there the fast loop is the other one.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Tag, index, offset', tag: 'Deep dive',
        body: `<p>How does a cache find a line without searching? In a <b>direct-mapped</b> cache, the address itself says where to look. The low bits are the <b>offset</b> inside the line, the next bits the <b>index</b> (which slot), the rest the <b>tag</b> (which line is there now).</p>
               <p>Try addresses 0 and 16: same index, different tags. They keep kicking each other out: a <b>conflict miss</b>.</p>`,
        note: ['Real caches', 'Real L1s are <b>8- to 12-way set-associative</b>: each index has a small set of slots, which avoids most ping-pong while staying fast.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const a = st.da, bits = a.toString(2).padStart(6, '0'), cols = ['#d1497a', '#d1497a', '#4f86e8', '#4f86e8', '#16a394', '#16a394'];
            let pre = `<text class="ca-s" x="52" y="22">ADDRESS ${a} =</text>`;
            [...bits].forEach((b, k) => pre += `<rect class="ca-bit" x="${170 + k * 34}" y="6" width="30" height="26" rx="5" style="fill:${cols[k]}"/><text class="ca-bitt" x="${185 + k * 34}" y="24" text-anchor="middle">${b}</text>`);
            pre += `<text class="ca-s" x="${170 + 6 * 34 + 10}" y="22">tag <tspan style="fill:#d1497a">${a >> 4}</tspan> · index <tspan style="fill:#4f86e8">${(a >> 2) & 3}</tspan> · offset <tspan style="fill:#16a394">${a & 3}</tspan></text>`;
            paint(api, simSVG(st.dm, { top: 70, pre }));
          };
          const acc = a => { st.da = a; access(st.dm, a); draw(); api.refresh(); };
          let pp = 0;
          const o = api.overlay(`<span class="slider">address <input type="range" min="0" max="63" value="${st.da}" data-a><b>${st.da}</b></span><button class="sbtn pri" data-x="go">Access</button><button class="sbtn" data-x="pp">Ping-pong 0 ↔ 16</button><button class="sbtn" data-x="rs">Reset</button>`, 'bottom');
          const inp = o.querySelector('[data-a]');
          inp.oninput = () => { st.da = +inp.value; inp.nextElementSibling.textContent = st.da; st.dm.last = null; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return;
            if (b.dataset.x === 'go') acc(st.da);
            if (b.dataset.x === 'pp') { const a = pp++ % 2 ? 16 : 0; inp.value = a; inp.nextElementSibling.textContent = a; acc(a); if (pp === 4) api.toast('Both map to index 0: <b>every access misses</b>'); }
            if (b.dataset.x === 'rs') { st.dm = mk({ n: 4, ls: 4, direct: true }); pp = 0; draw(); api.refresh(); } });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const a = +g.dataset.id; inp.value = a; inp.nextElementSibling.textContent = a; acc(a); });
          draw();
        },
        code: cw(st => { const a = st.da, l = st.dm.lines[(a >> 2) & 3], hit = l.tag === a >> 2; return { title: 'The lookup (no searching!)', lines: [`offset = addr & <span class="n">3</span>        = <span class="n">${a & 3}</span>`, `index  = (addr >> <span class="n">2</span>) & <span class="n">3</span> = <span class="n">${(a >> 2) & 3}</span>`, `tag    = addr >> <span class="n">4</span>        = <span class="n">${a >> 4}</span>`, '', `slot = cache[index]       <span class="c">// holds tag ${l.tag < 0 ? '(empty)' : Math.floor(l.tag / 4)}</span>`, '<span class="k">if</span> (slot.valid && slot.tag == tag)  <span class="c">// hit</span>', '    <span class="k">return</span> slot.data[offset];'], hl: st.dm.last ? (st.dm.last.hit ? [5, 6] : [4]) : [0, 1, 2] }; }),
        panel: st => ({ title: 'Direct-mapped cache', rows: [{ k: 'Lines', v: '4 × 4 B' }, { k: 'Hits', v: st.dm.hits }, { k: 'Misses', v: st.dm.miss, hl: st.dm.last && !st.dm.last.hit }, { k: 'Last', v: st.dm.last ? (st.dm.last.hit ? 'hit' : st.dm.last.ev >= 0 ? 'conflict miss' : 'cold miss') : '–' }], foot: '6-bit address: 2 bits tag, 2 bits index, 2 bits offset.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Caches turn a 100 ns memory into one that usually answers in about a nanosecond, as long as programs keep their locality. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'On a cache miss, what gets copied from RAM?', o: ['Just the one byte', 'A whole cache line of neighbouring bytes', 'The entire page', 'Nothing, it reads RAM directly'], a: 1, why: 'A full line (64 bytes on real CPUs), so neighbours become hits.' },
          { q: 'A loop reuses the same small table over and over. That\'s…', o: ['Spatial locality', 'Temporal locality', 'A conflict miss', 'Endianness'], a: 1, why: 'Reusing the same data soon after is temporal locality.' },
          { q: 'Why is column-order traversal of a C 2D array slow?', o: ['It does more additions', 'Each step jumps to a different cache line', 'Columns are stored on disk', 'The compiler forbids it'], a: 1, why: 'C stores rows contiguously, so walking a column misses again and again.' },
        ],
        scene(api) { const c = mk({ n: 4, ls: 4 }); [0, 1, 2, 3, 4, 5, 20, 21].forEach(a => access(c, a)); api.svg(simSVG(c)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Latency ladder', sub: 'L1 → disk', v: '1 ns → 10 ms' }, { k: 'Cache line', sub: 'copied on a miss', v: '64 B' }, { k: 'Locality', sub: 'spatial & temporal', v: 'why it works' }, { k: 'Hierarchy', sub: 'L1 · L2 · L3', v: 'small → big' }, { k: 'Address split', sub: 'direct-mapped', v: 'tag|index|offset' }],
          foot: 'Next up: <b>virtual memory</b>, how every program gets its own private address space.' }),
      },
    ],
  });
})();
