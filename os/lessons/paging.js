// Lesson · Paging & Page Tables
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .pg-t{fill:var(--ink);font:600 12px var(--sans)} svg .pg-b{fill:var(--ink);font:800 14px var(--sans)} svg .pg-h{fill:var(--ink);font:800 24px var(--mono)}
    svg .pg-s{fill:var(--ink2);font:600 11px var(--mono)} svg .pg-m{fill:var(--ink);font:700 12px var(--mono)} svg .pg-w{fill:#fff;font:800 12px var(--mono)}
    svg .pg-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .pg-card.act{stroke:var(--accent);stroke-width:2.5} svg .pg-card.bad{stroke:var(--bad);stroke-width:3}
    svg .pg-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.2} svg .pg-ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg .pg-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .pg-slot{stroke:var(--accent)} svg .pg-pulse{animation:pgpulse .45s} @keyframes pgpulse{from{opacity:.15}}
    #overlay .sinput.pg-in{width:170px;font-size:14px;padding:6px 8px}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const hx = (n, w = 0) => n.toString(16).padStart(w, '0');
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const LC = ['#9b6ad6', '#4f86e8', '#16a394', '#e08a00', '#d1497a'];   // PML4, PDPT, PD, PT, offset
  const LVN = ['PML4', 'PDPT', 'PD', 'PT'];

  // ---------- a small, deterministic process (ASLR off layout) ----------
  const REGS = [[0x555555554000, 0x555555559000, 'a.out code+data'], [0x555555559000, 0x55555557a000, '[heap]'], [0x7ffff7d8a000, 0x7ffff7fa5000, 'libc.so.6'], [0x7ffffffde000, 0x7ffffffff000, '[stack]']];
  const regionOf = va => REGS.find(r => va >= r[0] && va < r[1]);
  const covers = (start, size) => REGS.some(r => r[0] < start + size && r[1] > start);
  const hsh = (a, b) => { let h = 2166136261 ^ a; const s = String(b); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); };
  const frameOf = (lvl, start) => 0x10000 + hsh(lvl, start) % 0x3f0000;   // physical frame number
  const CR3 = 0x1a2b3;
  function walk(va) {
    const steps = []; let table = CR3;
    for (let L = 0; L < 4; L++) {
      const sh = 39 - 9 * L, idx = Math.floor(va / 2 ** sh) % 512, start = Math.floor(va / 2 ** sh) * 2 ** sh;
      const present = covers(start, 2 ** sh), next = present ? frameOf(L, start) : 0;
      steps.push({ L, idx, table, present, next, addr: table * 4096 + idx * 8 });
      if (!present) return { steps, fault: L };
      table = next;
    }
    return { steps, pfn: table, pa: table * 4096 + va % 4096 };
  }
  const split = va => [39, 30, 21, 12].map(sh => Math.floor(va / 2 ** sh) % 512).concat([va % 4096]);
  function bitsRow(va, y, opt = {}) {   // the 48 translated bits, coloured by field
    const g = opt.huge || 0, F = g === 2 ? [[9, 0], [9, 1], [30, 4]] : g === 1 ? [[9, 0], [9, 1], [9, 2], [21, 4]] : [[9, 0], [9, 1], [9, 2], [9, 3], [12, 4]];
    const bin = Math.floor(va % 2 ** 48).toString(2).padStart(48, '0');
    let s = '', at = 0, x = 20; const bw = 12.6;
    F.forEach(([n, c], fi) => {
      for (let k = 0; k < n; k++) { const b = bin[at + k]; s += `<rect x="${(x + k * bw).toFixed(1)}" y="${y}" width="${bw - 1.5}" height="24" rx="2" fill="${b === '1' ? LC[c] : `color-mix(in srgb,${LC[c]} 18%,var(--panel))`}"/><text x="${(x + k * bw + bw / 2 - 0.7).toFixed(1)}" y="${y + 16}" text-anchor="middle" style="font:700 9px var(--mono);fill:${b === '1' ? '#fff' : 'var(--ink2)'}">${b}</text>`; }
      const lab = c === 4 ? `offset (${n} bits)` : `${LVN[c]} index`, val = '0x' + hx(va % 2 ** n);
      s += `<text class="pg-s" x="${x + n * bw / 2}" y="${y + 40}" text-anchor="middle" style="fill:${LC[c]}">${n * bw > 70 ? lab : LVN[c] || 'off'}</text>`;
      if (!opt.noVal) s += `<text class="pg-m" x="${x + n * bw / 2}" y="${y + 56}" text-anchor="middle" style="fill:${LC[c]}">${c === 4 ? val : split(va)[c]}</text>`;
      x += n * bw + 4; at += n;
    });
    return s;
  }

  // ---------- TLB ----------
  const tlb0 = () => ({ e: [], n: 4, hits: 0, miss: 0, cyc: 0, last: null, flushes: 0, pcid: false, asid: 1 });
  function tlbAccess(T, vpn) {
    T.clk = (T.clk || 0) + 1;
    let i = T.e.findIndex(x => x.v === vpn && (!T.pcid || x.a === T.asid));
    const hit = i >= 0;
    if (hit) { T.hits++; T.cyc += 1; T.e[i].t = T.clk; }
    else { T.miss++; T.cyc += 1 + 4 * 25; if (T.e.length >= T.n) { i = T.e.reduce((m, x, k) => x.t < T.e[m].t ? k : m, 0); T.e.splice(i, 1); } T.e.push({ v: vpn, t: T.clk, a: T.asid, pfn: frameOf(3, vpn) }); }
    T.last = { vpn, hit };
  }

  // ---------- page faults ----------
  const PF = [
    { n: 'code page', k: 'file', d: 'a.out, not yet read', addr: 0x555555555000 },
    { n: 'heap page', k: 'anon', d: 'malloc\'d, never touched', addr: 0x55555555a000 },
    { n: 'mapped file', k: 'cached', d: 'in the page cache', addr: 0x7ffff7c00000 },
    { n: 'stack page', k: 'present', d: 'already in RAM', addr: 0x7fffffffe000 },
    { n: 'after fork()', k: 'cow', d: 'shared, read-only', addr: 0x555555558000 },
    { n: 'NULL page', k: 'none', d: 'not mapped at all', addr: 0x0 },
  ];
  const PFR = {
    file: ['major', 'read 4 KB from disk into a new frame, map it', '~100 µs on SSD, ~10 ms on HDD'],
    anon: ['minor', 'grab a free frame, fill it with zeros, map it', '~1 µs'],
    cached: ['minor', 'page is already in RAM (page cache): just map it', '~1 µs'],
    present: ['none', 'TLB/page table hit: no fault at all', '~1 ns'],
    cow: ['minor', 'write to a shared page: copy it, map the copy writable', '~2 µs'],
    none: ['SIGSEGV', 'no VMA covers this address: signal the process', 'process dies'],
  };
  const pf0 = () => ({ st: PF.map(p => p.k), min: 0, maj: 0, last: -1, ph: 0 });

  Course.register({
    id: 'paging',
    state: () => ({ va1: 0x555555558123, flatM: 22, va: 0x7fffffffe3c8, ph: 5, pte: { P: 1, RW: 0, US: 1, A: 0, D: 0, NX: 1 }, pteRes: null, T: tlb0(), pf: pf0(), huge: 0, ws: 10 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Page number + offset', tag: 'Concept',
        body: `<p><b>Paging</b> cuts virtual and physical memory into fixed 4 KB <b>pages</b>. Any address then splits in two: the low <b>12 bits</b> are the <b>offset</b> inside the page (2¹² = 4096), and everything above is the <b>virtual page number</b>.</p>
               <p>Drag through four pages. The offset wraps at 4096 and the page number ticks up.</p>`,
        note: ['Why it helps', 'Every piece is the same size, so any free physical frame can hold any page. No more hunting for a big enough hole: external fragmentation is gone.'],
        scene(api) {
          const st = api.st, base = 0x555555558000;
          const draw = () => {
            const va = st.va1, off = va % 4096, vpn = Math.floor(va / 4096);
            let s = `<text class="pg-s" x="20" y="24">FOUR VIRTUAL PAGES OF A PROCESS · 4096 bytes each</text>`;
            for (let p = 0; p < 4; p++) { const x = 20 + p * 160, on = vpn === Math.floor(base / 4096) + p; s += `<rect class="pg-card ${on ? 'act' : ''}" x="${x}" y="36" width="152" height="90" rx="10"/><text class="pg-m" x="${x + 12}" y="58">page …${hx(Math.floor(base / 4096) + p).slice(-4)}</text><text class="pg-s" x="${x + 12}" y="76">0x${hx(base + p * 4096)}</text><text class="pg-s" x="${x + 12}" y="114">…${hx(base + p * 4096 + 4095).slice(-4)}</text>`; }
            const mx = 20 + (va - base) / 16384 * 632;
            s += `<line x1="${mx}" x2="${mx}" y1="30" y2="132" stroke="var(--on)" stroke-width="3"/><circle cx="${mx}" cy="30" r="6" fill="var(--on)"/>`;
            s += `<text class="pg-h" x="340" y="176" text-anchor="middle">0x<tspan style="fill:${LC[1]}">${hx(vpn)}</tspan><tspan style="fill:${LC[4]}">${hx(off, 3)}</tspan></text>`;
            s += `<text class="pg-s" x="340" y="198" text-anchor="middle"><tspan style="fill:${LC[1]}">virtual page number</tspan>   <tspan style="fill:${LC[4]}">offset (3 hex digits = 12 bits)</tspan></text>`;
            const bin = (va % 65536).toString(2).padStart(16, '0');
            for (let k = 0; k < 16; k++) { const of = k >= 4, b = bin[k]; s += `<rect x="${130 + k * 27}" y="216" width="24" height="30" rx="4" fill="${b === '1' ? (of ? LC[4] : LC[1]) : 'var(--panel2)'}" stroke="var(--line)"/><text class="pg-m" x="${142 + k * 27}" y="236" text-anchor="middle" style="fill:${b === '1' ? '#fff' : 'var(--ink)'}">${b}</text>`; }
            s += `<text class="pg-s" x="120" y="236" text-anchor="end">…low 16 bits</text>`;
            s += `<rect class="pg-card" x="80" y="266" width="240" height="60" rx="10"/><text class="pg-s" x="96" y="288">page number = va &gt;&gt; 12</text><text class="pg-m" x="96" y="312" style="fill:${LC[1]};font-size:15px">0x${hx(vpn)}</text>`;
            s += `<rect class="pg-card" x="360" y="266" width="240" height="60" rx="10"/><text class="pg-s" x="376" y="288">offset = va &amp; 0xfff</text><text class="pg-m" x="376" y="312" style="fill:${LC[4]};font-size:15px">0x${hx(off, 3)} = ${off}</text>`;
            api.svg(SVG(680, 340, s));
          };
          const o = api.overlay(`<span class="slider">address <input type="range" min="0" max="16383" value="${st.va1 - base}" data-v style="width:320px"></span>`, 'bottom');
          o.querySelector('[data-v]').oninput = e => { st.va1 = base + +e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Splitting an address in C', lines: [`uintptr_t va = ${N('0x' + hx(st.va1))};`, `uintptr_t vpn    = va &gt;&gt; ${N(12)};      ${C('// 0x' + hx(Math.floor(st.va1 / 4096)))}`, `uintptr_t offset = va &amp; ${N('0xfff')};   ${C('// ' + st.va1 % 4096)}`, '', `$ getconf PAGESIZE`, N('4096')], hl: [1, 2] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Virtual address', v: '0x' + hx(st.va1) }, { k: 'Page number', v: '0x' + hx(Math.floor(st.va1 / 4096)), hl: true }, { k: 'Offset', v: st.va1 % 4096 }, { k: 'Page size', v: '4096 B' }], foot: 'The offset passes through translation unchanged: only the page number gets mapped.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Why not one big table?', tag: 'Concept',
        body: `<p>A <b>page table</b> maps each virtual page number to a physical frame. With 48-bit addresses there are 2³⁶ possible pages. A flat array of 8-byte entries would need <b>512 GiB per process</b>.</p>
               <p>So x86-64 uses a <b>tree</b>: four levels of 4 KB tables, each with 512 entries, built only where memory is actually used. Drag how much memory the process maps.</p>`,
        note: ['Sparse wins', 'A typical process uses a few hundred MB scattered across a 128 TiB space. The tree needs a few hundred KB of tables; the flat array would need more RAM than your machine has.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const M = 2 ** st.flatM, pt = Math.ceil(M / 2 ** 21), pd = Math.ceil(M / 2 ** 30), pdpt = Math.ceil(M / 2 ** 39), tot = (pt + pd + pdpt + 1) * 4096, flat = 2 ** 39;
            const fmt = b => b >= 2 ** 30 ? (b / 2 ** 30).toFixed(b >= 2 ** 33 ? 0 : 1) + ' GiB' : b >= 2 ** 20 ? (b / 2 ** 20).toFixed(1) + ' MiB' : (b / 1024).toFixed(0) + ' KiB';
            const X = b => 20 + 600 * (Math.log2(b) - 10) / 30;
            let s = `<text class="pg-s" x="20" y="24">PROCESS MAPS ${fmt(M)} · page-table memory needed (log scale)</text>`;
            [[1024, '1 KiB'], [2 ** 20, '1 MiB'], [2 ** 30, '1 GiB'], [2 ** 40, '1 TiB']].forEach(([b, t]) => s += `<line class="pg-ln" x1="${X(b)}" x2="${X(b)}" y1="40" y2="196" style="stroke-dasharray:3 4"/><text class="pg-s" x="${X(b)}" y="212" text-anchor="middle">${t}</text>`);
            s += `<text class="pg-b" x="20" y="62">Flat table</text><rect x="20" y="70" width="${X(flat) - 20}" height="34" rx="6" fill="var(--bad)"/><text class="pg-w" x="${X(flat) - 10}" y="92" text-anchor="end">512 GiB, always</text>`;
            s += `<text class="pg-b" x="20" y="138">4-level tree</text><rect class="pg-pulse" x="20" y="146" width="${Math.max(8, X(tot) - 20)}" height="34" rx="6" fill="var(--accent)"/><text class="pg-m" x="${X(tot) + 8}" y="168">${fmt(tot)}</text>`;
            const T = [[1, 'PML4', LC[0]], [pdpt, 'PDPT', LC[1]], [pd, 'PD', LC[2]], [pt, 'PT', LC[3]]];
            T.forEach(([n, nm, c], k) => { const x = 20 + k * 162; s += `<rect class="pg-card" x="${x}" y="236" width="150" height="70" rx="10"/><rect x="${x}" y="236" width="8" height="70" rx="3" fill="${c}"/><text class="pg-m" x="${x + 18}" y="260">${nm} tables</text><text class="pg-h" x="${x + 18}" y="294" style="font-size:20px;fill:${c}">${n.toLocaleString('en-US')}</text>`; });
            s += `<text class="pg-s" x="20" y="326">each table = 4 KiB = 512 entries × 8 bytes · one PT covers 2 MiB, one PD 1 GiB, one PDPT 512 GiB</text>`;
            api.svg(SVG(680, 340, s));
          };
          const o = api.overlay(`<span class="slider">memory mapped <input type="range" min="12" max="36" value="${st.flatM}" data-m style="width:260px"></span>`, 'bottom');
          o.querySelector('[data-m]').oninput = e => { st.flatM = +e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'The arithmetic', lines: [C('// flat table for a 48-bit address space'), `pages   = ${N('2^48')} / ${N('2^12')}  = ${N('2^36')}`, `entries = ${N('2^36')} × ${N(8)} B  = ${N('2^39')} B = 512 GiB`, '', C('// one level of the tree'), `${N(512)} entries × ${N(8)} B = ${N(4096)} B = one page`, `${N(9)} index bits per level × ${N(4)} levels + ${N(12)} offset = ${N(48)}`], hl: [2, 6] }),
        panel: st => { const M = 2 ** st.flatM, n = Math.ceil(M / 2 ** 21) + Math.ceil(M / 2 ** 30) + Math.ceil(M / 2 ** 39) + 1; return { title: 'Tables needed', rows: [{ k: 'Mapped', v: M >= 2 ** 30 ? M / 2 ** 30 + ' GiB' : M >= 2 ** 20 ? M / 2 ** 20 + ' MiB' : M / 1024 + ' KiB' }, { k: 'Tables', v: n.toLocaleString('en-US') }, { k: 'Overhead', v: (100 * n * 4096 / M).toFixed(2) + '%', hl: true }], foot: 'For dense memory the tree costs about 0.2% (8 bytes per 4 KB page).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Walk the 4-level page table', tag: 'Play',
        body: `<p>The MMU splits a 48-bit address into four <b>9-bit indexes</b> and a 12-bit offset. Starting from the <b>CR3</b> register it reads one entry per level: PML4 → PDPT → PD → PT. Each entry points to the next table; the last one gives the <b>physical frame</b>.</p>
               <p>Type an address or pick one, then step the walk. Unmapped addresses stop early with a <b>page fault</b>.</p>`,
        note: ['Who does this?', 'On x86 the <b>hardware</b> walks the tables on every TLB miss; the kernel only builds them. Linux calls the levels pgd, pud, pmd and pte.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const W = walk(st.va), ph = st.ph;
            let s = `<text class="pg-s" x="20" y="18">VIRTUAL ADDRESS 0x${hx(st.va, 12)} ${regionOf(st.va) ? '· in ' + regionOf(st.va)[2] : '· not in any mapping'}</text>`;
            s += bitsRow(st.va, 26);
            s += `<rect class="pg-card" x="20" y="100" width="80" height="40" rx="8"/><text class="pg-s" x="30" y="116">CR3</text><text class="pg-m" x="30" y="132">0x${hx(CR3)}</text>`;
            W.steps.forEach((t, k) => {
              const x = 116 + k * 136, on = ph > k, cur = ph === k + 1;
              s += `<rect class="pg-card ${cur ? 'act' : ''} ${on && !t.present ? 'bad' : ''}" x="${x}" y="100" width="126" height="176" rx="10" ${on ? '' : 'opacity=".45"'}/><rect x="${x}" y="100" width="126" height="8" rx="3" fill="${LC[k]}"/>`;
              s += `<text class="pg-m" x="${x + 8}" y="124">${LVN[k]}</text><text class="pg-s" x="${x + 118}" y="124" text-anchor="end" style="font-size:9.5px">@${hx(t.table)}</text>`;
              for (let d = -2; d <= 2; d++) {
                const i = t.idx + d; if (i < 0 || i > 511) continue;
                const y = 134 + (d + 2) * 26, me = d === 0;
                s += `<rect class="pg-slot" x="${x + 6}" y="${y}" width="114" height="22" rx="4" ${me && on ? `style="fill:${t.present ? LC[k] : 'var(--bad)'};stroke:none"` : ''}/>`;
                s += `<text class="pg-s" x="${x + 10}" y="${y + 15}" style="${me && on ? 'fill:#fff;font-weight:800' : ''}">[${i}] ${me ? (on ? (t.present ? '→ ' + hx(t.next) + ' P' : 'P=0 ✗') : '…') : '·'}</text>`;
              }
              if (on && t.present) s += `<path class="pg-ar" d="M${x + 120} 189 L${x + 136} 189"/>`;
            });
            if (ph > 0 && ph <= W.steps.length) { const k = ph - 1, t = W.steps[k]; s += `<text class="pg-t" x="20" y="300">Read ${LVN[k]}[${t.idx}] at physical 0x${hx(t.addr)}: ${t.present ? `present, next table in frame 0x${hx(t.next)}` : 'NOT PRESENT → page fault'}</text>`; }
            if (ph >= 5 && W.pfn) s += `<rect class="pg-card act pg-pulse" x="116" y="314" width="530" height="40" rx="10"/><text class="pg-b" x="130" y="339">physical = 0x${hx(W.pfn)} × 4096 + 0x${hx(st.va % 4096, 3)} = 0x${hx(W.pa)}</text>`;
            if (W.fault != null && ph > W.fault) s += `<text class="pg-b" x="20" y="340" style="fill:var(--bad)">Page fault at the ${LVN[W.fault]} level: the kernel's handler takes over (here: SIGSEGV)</text>`;
            api.svg(SVG(680, 420, s));
          };
          const go = () => { clearInterval(timer); st.ph = 0; draw(); api.refresh(); timer = setInterval(() => { const W = walk(st.va), end = W.fault != null ? W.fault + 1 : 5; st.ph++; draw(); api.refresh(); if (st.ph >= end) { clearInterval(timer); if (W.fault != null) api.toast('<b>Page fault</b>: entry not present'); } }, 600); };
          const P = [['code', 0x555555555149], ['heap', 0x55555555a2a0], ['libc', 0x7ffff7dd2d70], ['stack', 0x7fffffffe3c8], ['NULL', 0x0], ['wild', 0x123456789000]];
          const o = api.overlay(`<input class="sinput pg-in" value="0x${hx(st.va)}" spellcheck="false"><button class="sbtn pri" data-a="go">▶ Walk</button><button class="sbtn" data-a="st">Step</button>` + P.map(([n], i) => `<button class="sbtn" data-p="${i}">${n}</button>`).join(''), 'bottom');
          const inp = o.querySelector('input');
          const setVa = v => { st.va = Math.max(0, Math.min(2 ** 47 - 1, v)); inp.value = '0x' + hx(st.va); st.ph = 0; };
          inp.onchange = () => { const v = parseInt(inp.value.replace(/^0x/i, ''), 16); if (!isNaN(v)) { setVa(v); go(); } };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { setVa(P[+b.dataset.p][1]); go(); }
            else if (b.dataset.a === 'go') go();
            else { clearInterval(timer); const W = walk(st.va), end = W.fault != null ? W.fault + 1 : 5; st.ph = st.ph >= end ? 1 : st.ph + 1; draw(); api.refresh(); } });
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => { const s = split(st.va); return { title: 'What the MMU does on a TLB miss', lines: [`pml4 = CR3 &amp; ~${N('0xfff')};`, `pdpt = pml4[${N(s[0])}].frame;   ${C('// bits 47-39')}`, `pd   = pdpt[${N(s[1])}].frame;   ${C('// bits 38-30')}`, `pt   = pd[${N(s[2])}].frame;     ${C('// bits 29-21')}`, `pfn  = pt[${N(s[3])}].frame;     ${C('// bits 20-12')}`, `pa   = pfn &lt;&lt; ${N(12)} | ${N('0x' + hx(s[4], 3))};  ${C('// bits 11-0')}`, C('// any entry with P=0 → #PF exception')], hl: st.ph ? [Math.min(st.ph, 5)] : [0] }; },
        panel: st => { const W = walk(st.va); return { title: 'Walk', rows: W.steps.map((t, k) => ({ k: LVN[k] + '[' + t.idx + ']', v: st.ph > k ? (t.present ? '→ 0x' + hx(t.next) : 'not present') : '…', hl: st.ph === k + 1 })).concat([{ k: 'Physical', v: st.ph >= 5 && W.pa != null ? '0x' + hx(W.pa) : '–' }]), foot: 'Up to 4 extra memory reads per access: that is why the TLB exists. Frame numbers are invented for this toy.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Inside an entry: the PTE bits', tag: 'Play',
        body: `<p>Each 8-byte <b>page-table entry</b> holds the frame number plus flag bits the MMU checks on every access: <b>P</b>resent, <b>R/W</b> (writable), <b>U/S</b> (user may touch it), <b>NX</b> (no execute). The hardware also sets <b>A</b>ccessed and <b>D</b>irty for the kernel to read later.</p>
               <p>Toggle bits, then try accesses. Watch A and D flip on by themselves.</p>`,
        note: ['Error code', 'On a fault the CPU pushes an error code: bit 0 = protection violation (vs not present), bit 1 = write, bit 2 = user mode, bit 4 = instruction fetch. The faulting address goes in CR2.'],
        scene(api) {
          const st = api.st;
          const B = [['NX', 63, 'no execute'], ['D', 6, 'dirty'], ['A', 5, 'accessed'], ['US', 2, 'user'], ['RW', 1, 'writable'], ['P', 0, 'present']];
          const draw = () => {
            const p = st.pte, pfn = 0x1d3a7;
            let s = `<text class="pg-s" x="20" y="22">PAGE-TABLE ENTRY (64 bits) · click the flag bits</text>`;
            s += `<rect class="pg-slot" x="20" y="32" width="640" height="54" rx="8"/>`;
            const pos = { NX: 20, D: 470, A: 520, US: 570, RW: 610, P: 650 };
            s += `<rect x="70" y="38" width="380" height="42" rx="6" fill="color-mix(in srgb,#4f86e8 22%,var(--panel))"/><text class="pg-m" x="260" y="56" text-anchor="middle">physical frame number (bits 51–12)</text><text class="pg-m" x="260" y="72" text-anchor="middle" style="fill:#4f86e8">0x${hx(pfn)}</text>`;
            B.forEach(([k, bit, nm]) => { const x = k === 'NX' ? 26 : pos[k] - 36, on = p[k]; s += `<g data-id="${k}"><rect x="${x}" y="38" width="38" height="42" rx="6" fill="${on ? (k === 'A' || k === 'D' ? 'var(--on)' : 'var(--accent)') : 'var(--panel)'}" stroke="var(--line)"/><text class="pg-w" x="${x + 19}" y="56" text-anchor="middle" style="fill:${on ? '#fff' : 'var(--ink)'}">${k === 'US' ? 'U' : k === 'RW' ? 'W' : k}</text><text class="pg-m" x="${x + 19}" y="74" text-anchor="middle" style="fill:${on ? '#fff' : 'var(--ink)'}">${on}</text></g><text class="pg-s" x="${x + 19}" y="100" text-anchor="middle" style="font-size:9px">${bit}</text>`; });
            s += `<text class="pg-s" x="20" y="124">value = 0x${(BigInt(p.NX) << 63n | BigInt(pfn) << 12n | BigInt(p.D << 6 | p.A << 5 | p.US << 2 | p.RW << 1 | p.P)).toString(16).padStart(16, '0')}</text>`;
            B.slice().reverse().forEach(([k, , nm], i) => s += `<text class="pg-s" x="${20 + i * 108}" y="146"><tspan style="font-weight:800;fill:var(--ink)">${k === 'US' ? 'U/S' : k === 'RW' ? 'R/W' : k}</tspan> ${nm}</text>`);
            const R = st.pteRes;
            if (R) {
              s += `<rect class="pg-card ${R.ok ? 'act' : 'bad'} pg-pulse" x="20" y="166" width="640" height="${R.ok ? 70 : 92}" rx="12"/><text class="pg-b" x="36" y="192">${R.what}</text>`;
              s += `<text class="pg-t" x="36" y="216" style="fill:${R.ok ? 'var(--accent)' : 'var(--bad)'}">${R.msg}</text>`;
              if (!R.ok) s += `<text class="pg-m" x="36" y="240">#PF error code = 0b${R.ec.toString(2).padStart(5, '0')}  (P=${R.ec & 1} W=${R.ec >> 1 & 1} U=${R.ec >> 2 & 1} I=${R.ec >> 4 & 1})</text>`;
            } else s += `<text class="pg-t" x="340" y="200" text-anchor="middle">Pick an access below.</text>`;
            api.svg(SVG(680, 272, s));
          };
          const access = (kind, user) => {
            const p = st.pte, ec = (p.P ? 1 : 0) | (kind === 'w' ? 2 : 0) | (user ? 4 : 0) | (kind === 'x' ? 16 : 0);
            const what = `${user ? 'User' : 'Kernel'} ${{ r: 'reads', w: 'writes', x: 'executes' }[kind]} the page`;
            let why = null;
            if (!p.P) why = 'P = 0: page not present (maybe swapped out, maybe never mapped)';
            else if (user && !p.US) why = 'U/S = 0: kernel-only page, user code may not touch it';
            else if (kind === 'w' && !p.RW) why = 'R/W = 0: read-only page (code, or copy-on-write)';
            else if (kind === 'x' && p.NX) why = 'NX = 1: data page, executing it is forbidden';
            if (why) st.pteRes = { ok: false, what, msg: 'PAGE FAULT · ' + why, ec };
            else { p.A = 1; if (kind === 'w') p.D = 1; st.pteRes = { ok: true, what, msg: `Allowed. Hardware set A = 1${kind === 'w' ? ' and D = 1 (the kernel must write this page back before reusing the frame)' : ''}` }; }
            draw(); api.refresh();
          };
          onId(api, id => { st.pte[id] ^= 1; st.pteRes = null; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="r1">user read</button><button class="sbtn pri" data-a="w1">user write</button><button class="sbtn pri" data-a="x1">user exec</button><button class="sbtn" data-a="w0">kernel write</button><button class="sbtn" data-a="clr">clear A/D</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'clr') { st.pte.A = 0; st.pte.D = 0; st.pteRes = null; draw(); api.refresh(); } else access(a[0], a[1] === '1'); });
          draw();
        },
        code: st => ({ title: 'Linux names for these bits', lines: [`_PAGE_PRESENT   ${N('(1 &lt;&lt; 0)')}   ${st.pte.P ? '' : C('// clear')}`, `_PAGE_RW        ${N('(1 &lt;&lt; 1)')}`, `_PAGE_USER      ${N('(1 &lt;&lt; 2)')}`, `_PAGE_ACCESSED  ${N('(1 &lt;&lt; 5)')}   ${C('// set by CPU')}`, `_PAGE_DIRTY     ${N('(1 &lt;&lt; 6)')}   ${C('// set by CPU on write')}`, `_PAGE_NX        ${N('(1ULL &lt;&lt; 63)')}`, '', C('// mprotect(addr, len, PROT_READ) clears RW'), C('// in every PTE of the range')], hl: [['P', 0], ['RW', 1], ['US', 2], ['A', 3], ['D', 4], ['NX', 5]].filter(([k]) => st.pte[k]).map(([, i]) => i) }),
        panel: st => ({ title: 'This PTE', rows: [['P', 'present'], ['RW', 'writable'], ['US', 'user'], ['A', 'accessed'], ['D', 'dirty'], ['NX', 'no-execute']].map(([k, n]) => ({ k: n, v: st.pte[k], hl: (k === 'A' || k === 'D') && st.pte[k] })), foot: 'The kernel clears A bits periodically to see which pages are still in use: the next lesson\'s page replacement builds on that.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'The TLB: caching translations', tag: 'Play',
        body: `<p>Four extra memory reads per access would make every program crawl. The <b>TLB</b> (translation lookaside buffer) caches recent page → frame translations inside the CPU. A <b>hit</b> costs nothing extra; a <b>miss</b> triggers the walk.</p>
               <p>Touch pages, run the patterns, then switch processes: without <b>PCID</b> the TLB must be flushed.</p>`,
        note: ['Real sizes', 'A modern core has about 64 L1 data-TLB entries and a shared L2 TLB with 1,500–3,000 entries. <code>perf stat -e dTLB-load-misses ./prog</code> counts misses on Linux.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const T = st.T;
            let s = `<text class="pg-s" x="20" y="22">VIRTUAL PAGES OF PROCESS ${T.asid === 1 ? 'A' : 'B'} · click one to access it</text>`;
            for (let v = 0; v < 8; v++) { const x = 20 + v * 80, last = T.last && T.last.vpn === v; s += `<g data-id="v${v}"><rect class="pg-slot" x="${x}" y="32" width="72" height="50" rx="8" ${last ? `style="fill:${T.last.hit ? 'var(--accent)' : 'var(--bad)'};stroke:none"` : ''}/><text class="pg-m" x="${x + 36}" y="62" text-anchor="middle" style="${last ? 'fill:#fff' : ''}">page ${v}</text></g>`; }
            s += `<rect class="pg-card" x="20" y="104" width="300" height="${30 + T.n * 34}" rx="12"/><text class="pg-b" x="36" y="126">TLB · ${T.n} entries · LRU</text>`;
            for (let i = 0; i < T.n; i++) { const e = T.e[i], y = 138 + i * 34, hot = e && T.last && T.last.vpn === e.v && (!T.pcid || e.a === T.asid); s += `<rect class="pg-slot ${hot ? 'pg-pulse' : ''}" x="34" y="${y}" width="272" height="28" rx="6" ${hot ? `style="stroke:${T.last.hit ? 'var(--accent)' : 'var(--on)'};stroke-width:2.5"` : ''}/><text class="pg-m" x="46" y="${y + 19}">${e ? `${T.pcid ? (e.a === 1 ? 'A' : 'B') + ' · ' : ''}page ${e.v} → frame 0x${hx(e.pfn)}` : 'empty'}</text>`; }
            const miss = T.last && !T.last.hit;
            s += `<rect class="pg-card ${miss ? 'bad' : ''}" x="350" y="104" width="310" height="${30 + T.n * 34}" rx="12"/><text class="pg-b" x="366" y="126">Page walk (on a miss)</text>`;
            LVN.forEach((n, k) => { const x = 366 + k * 72; s += `<rect x="${x}" y="150" width="62" height="40" rx="8" fill="${miss ? LC[k] : 'var(--panel2)'}" stroke="var(--line)" ${miss ? `class="pg-pulse" style="animation-delay:${k * 0.12}s"` : ''}/><text class="pg-m" x="${x + 31}" y="175" text-anchor="middle" style="${miss ? 'fill:#fff' : ''}">${n}</text>`; });
            s += `<text class="pg-t" x="366" y="222">${!T.last ? 'idle' : T.last.hit ? 'Hit: no walk needed' : '4 memory reads, then fill the TLB'}</text>`;
            const tot = T.hits + T.miss;
            s += `<text class="pg-b" x="20" y="290"><tspan style="fill:var(--accent)">${T.hits} hits</tspan> · <tspan style="fill:var(--bad)">${T.miss} misses</tspan> · hit rate ${tot ? Math.round(100 * T.hits / tot) + '%' : '–'} · flushes ${T.flushes}</text>`;
            api.svg(SVG(680, 304, s));
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const play = seq => { stop(); let i = 0; timer = setInterval(() => { if (i >= seq.length) { stop(); const t = st.T.hits + st.T.miss; api.toast(`Hit rate <b>${Math.round(100 * st.T.hits / t)}%</b>`); return; } tlbAccess(st.T, seq[i++]); draw(); api.refresh(); }, 160); };
          onId(api, id => { stop(); tlbAccess(st.T, +id.slice(1)); draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="loop">Loop pages 0–2</button><button class="sbtn" data-a="rand">Random</button><button class="sbtn" data-a="sw">Switch process</button><button class="sbtn ${st.T.pcid ? 'pri' : ''}" data-a="pcid">PCID: ${st.T.pcid ? 'ON' : 'OFF'}</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, T = st.T;
            if (a === 'loop') play(Array.from({ length: 24 }, (_, i) => i % 3));
            else if (a === 'rand') play(Array.from({ length: 24 }, () => rnd(8)));
            else if (a === 'sw') { stop(); T.asid = 3 - T.asid; if (!T.pcid) { T.e = []; T.flushes++; api.toast('CR3 reloaded: <b>TLB flushed</b>'); } else api.toast('PCID: entries tagged by process, <b>no flush</b>'); T.last = null; draw(); api.refresh(); }
            else if (a === 'pcid') { stop(); T.pcid = !T.pcid; b.textContent = 'PCID: ' + (T.pcid ? 'ON' : 'OFF'); b.classList.toggle('pri', T.pcid); T.e = []; draw(); api.refresh(); }
            else { stop(); st.T = tlb0(); st.T.pcid = T.pcid; draw(); api.refresh(); } });
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Every memory access', lines: ['entry = tlb_lookup(vpn, pcid);', `${K('if')} (entry)                ${C('// hit: ~0 extra cycles')}`, '    pfn = entry->pfn;', `${K('else')} {                     ${C('// miss')}`, '    pfn = page_walk(cr3, vpn); ' + C('// 4 reads'), '    tlb_insert(vpn, pfn);       ' + C('// evict LRU'), '}', '', C('// context switch: mov cr3, new_table'), C(st.T.pcid ? '//   with PCID: old entries stay, tagged' : '//   without PCID: whole TLB flushed')], hl: st.T.last ? (st.T.last.hit ? [1, 2] : [3, 4, 5]) : [8, 9] }),
        panel: st => { const T = st.T, n = T.hits + T.miss; return { title: 'TLB stats', rows: [{ k: 'Hits', v: T.hits }, { k: 'Misses', sub: 'page walks', v: T.miss }, { k: 'Hit rate', v: n ? Math.round(100 * T.hits / n) + '%' : '–', hl: true }, { k: 'Running', v: 'process ' + (T.asid === 1 ? 'A' : 'B') }], foot: 'After the Meltdown fixes (2018) the kernel switches page tables on every syscall, so PCID became important for speed.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Page faults: minor, major, fatal', tag: 'Play',
        body: `<p>A <b>page fault</b> is not always an error. Linux maps memory <b>lazily</b>: <code>malloc</code> and <code>mmap</code> just record a region, and the first touch faults so the kernel can supply the page.</p>
               <p>A <b>minor</b> fault finds the data already in RAM or needs only a zeroed frame. A <b>major</b> fault must read from disk. Touch each page.</p>`,
        note: ['Measure it', '<code>/usr/bin/time -v ./prog</code> reports "Major (requiring I/O) page faults" and "Minor (reclaiming a frame) page faults". <code>ps -o min_flt,maj_flt -p PID</code> shows running totals.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = st.pf;
            let s = `<text class="pg-s" x="20" y="22">SIX VIRTUAL PAGES · click to touch one (a write for "after fork()")</text>`;
            PF.forEach((p, i) => {
              const x = 20 + (i % 3) * 216, y = 34 + Math.floor(i / 3) * 96, k = P.st[i], last = P.last === i;
              const col = k === 'present' ? 'var(--accent)' : k === 'none' ? 'var(--ink3)' : 'var(--on)';
              s += `<g data-id="p${i}"><rect class="pg-card ${last ? 'act' : ''}" x="${x}" y="${y}" width="204" height="84" rx="12"/><rect x="${x}" y="${y}" width="10" height="84" rx="4" fill="${col}"/>`;
              s += `<text class="pg-b" x="${x + 20}" y="${y + 24}">${p.n}</text><text class="pg-s" x="${x + 20}" y="${y + 42}">0x${hx(p.addr, 12)}</text><text class="pg-s" x="${x + 20}" y="${y + 62}">${k === 'present' ? 'in RAM, mapped ✓' : p.d}</text></g>`;
            });
            if (P.last >= 0) {
              const r = PFR[P.lastKind];
              s += `<rect class="pg-card ${r[0] === 'SIGSEGV' ? 'bad' : 'act'} pg-pulse" x="20" y="232" width="640" height="76" rx="12"/>`;
              s += `<text class="pg-b" x="36" y="258" style="fill:${r[0] === 'SIGSEGV' ? 'var(--bad)' : r[0] === 'none' ? 'var(--accent)' : r[0] === 'major' ? 'var(--bad)' : 'var(--on)'}">${r[0] === 'none' ? 'No fault' : r[0] === 'SIGSEGV' ? 'Invalid access → SIGSEGV' : r[0].toUpperCase() + ' fault'}</text>`;
              s += `<text class="pg-t" x="36" y="280">Kernel: ${r[1]}</text><text class="pg-s" x="36" y="298">cost ${r[2]}</text>`;
            }
            api.svg(SVG(680, 320, s));
          };
          onId(api, id => {
            const i = +id.slice(1), P = st.pf, k = P.st[i], r = PFR[k];
            P.last = i; P.lastKind = k;
            if (r[0] === 'major') P.maj++; else if (r[0] === 'minor') P.min++;
            if (k !== 'none' && k !== 'present') P.st[i] = 'present';
            draw(); api.refresh();
            if (r[0] === 'SIGSEGV') api.toast('Segmentation fault (core dumped)'); else if (r[0] === 'major') api.toast('Major fault: <b>waited on the disk</b>');
          });
          const o = api.overlay(`<button class="sbtn" data-a="r">Reset (evict everything)</button>`, 'bottom');
          o.onclick = e => { if (e.target.closest('[data-a]')) { st.pf = pf0(); draw(); api.refresh(); } };
          draw();
        },
        code: st => { const k = st.pf.last >= 0 ? st.pf.lastKind : null; return { title: 'The page-fault handler (simplified mm/memory.c)', lines: ['do_page_fault(addr, error_code):', '    vma = find_vma(mm, addr);', `    ${K('if')} (!vma) ${K('return')} send_sig(SIGSEGV);`, `    ${K('if')} (write &amp;&amp; pte_present(pte))`, '        do_wp_page();       ' + C('// copy-on-write'), `    ${K('else if')} (vma_is_anonymous(vma))`, '        do_anonymous_page(); ' + C('// zeroed frame'), `    ${K('else')}`, '        do_fault();          ' + C('// file: page cache or disk'), '    retry the instruction'], hl: k === 'none' ? [1, 2] : k === 'cow' ? [3, 4, 9] : k === 'anon' ? [5, 6, 9] : k === 'file' || k === 'cached' ? [7, 8, 9] : [] }; },
        panel: st => ({ title: '$ ps -o min_flt,maj_flt', rows: [{ k: 'min_flt', v: st.pf.min, hl: st.pf.last >= 0 && PFR[st.pf.lastKind][0] === 'minor' }, { k: 'maj_flt', v: st.pf.maj, hl: st.pf.last >= 0 && PFR[st.pf.lastKind][0] === 'major' }, { k: 'Pages in RAM', v: st.pf.st.filter(k => k === 'present').length + ' / 5' }], foot: 'Starting a big program can take thousands of minor faults: this is normal.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Huge pages', tag: 'Deep dive',
        body: `<p>Set the <b>PS</b> bit in a PD entry and the walk stops one level early: the entry maps a whole <b>2 MiB</b> page, and the offset grows to 21 bits. In a PDPT entry it maps <b>1 GiB</b>.</p>
               <p>Fewer levels means faster walks, and each TLB entry covers far more memory. Compare the <b>TLB reach</b> for a big working set.</p>`,
        note: ['On Linux', '<b>Transparent huge pages</b> (THP) promote 2 MiB regions automatically: see <code>/sys/kernel/mm/transparent_hugepage/enabled</code>, or ask with <code>madvise(addr, len, MADV_HUGEPAGE)</code>. Databases and VMs often reserve <code>hugetlbfs</code> pages explicitly.'],
        scene(api) {
          const st = api.st, va = 0x7f3a1c2d5e8c;
          const draw = () => {
            const g = st.huge, size = [4096, 2 ** 21, 2 ** 30][g], lv = 4 - g;
            let s = `<text class="pg-s" x="20" y="20">ADDRESS SPLIT WITH ${['4 KiB', '2 MiB', '1 GiB'][g]} PAGES</text>` + bitsRow(va, 28, { huge: g, noVal: true });
            s += `<text class="pg-s" x="20" y="112">WALK: ${lv} table read${lv > 1 ? 's' : ''} per TLB miss</text>`;
            for (let k = 0; k < 4; k++) { const on = k < lv; s += `<rect x="${20 + k * 110}" y="122" width="100" height="40" rx="8" fill="${on ? LC[k] : 'var(--panel2)'}" stroke="var(--line)" ${on ? '' : 'stroke-dasharray="4 3"'}/><text class="pg-m" x="${70 + k * 110}" y="147" text-anchor="middle" style="${on ? 'fill:#fff' : 'fill:var(--ink3)'}">${on ? LVN[k] : 'skipped'}</text>`; }
            s += `<rect x="460" y="122" width="200" height="40" rx="8" fill="${LC[4]}"/><text class="pg-w" x="560" y="147" text-anchor="middle">${['4 KiB', '2 MiB', '1 GiB'][g]} page</text>`;
            const bytes = 2 ** st.ws * 2 ** 20, reach = 1536 * size, cov = Math.min(1, reach / bytes);
            const fmt = b => b >= 2 ** 30 ? (b / 2 ** 30).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' GiB' : (b / 2 ** 20).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' MiB';
            s += `<text class="pg-s" x="20" y="196">TLB REACH ≈ 1,536 L2 TLB entries × page size = ${fmt(reach)}${g === 2 ? ' (real CPUs keep far fewer 1 GiB entries)' : ''}</text>`;
            s += `<text class="pg-b" x="20" y="222">Working set: ${fmt(bytes)}</text><rect class="pg-slot" x="20" y="232" width="640" height="34" rx="7"/><rect class="pg-pulse" x="20" y="232" width="${640 * cov}" height="34" rx="7" fill="${cov >= 1 ? 'var(--accent)' : 'var(--on)'}"/>`;
            s += `<text class="pg-m" x="30" y="254" style="fill:${cov > 0.15 ? '#fff' : 'var(--ink)'}">${(100 * cov).toFixed(cov < 0.01 ? 2 : 0)}% covered by the TLB</text>`;
            s += `<text class="pg-t" x="20" y="294">${cov >= 1 ? 'Everything fits: after warm-up, almost no page walks.' : 'The rest misses the TLB and pays a page walk on access.'}</text>`;
            api.svg(SVG(680, 310, s));
          };
          const o = api.overlay(`<button class="sbtn ${st.huge === 0 ? 'pri' : ''}" data-g="0">4 KiB</button><button class="sbtn ${st.huge === 1 ? 'pri' : ''}" data-g="1">2 MiB</button><button class="sbtn ${st.huge === 2 ? 'pri' : ''}" data-g="2">1 GiB</button><span class="slider">working set <input type="range" min="0" max="16" value="${st.ws}" data-w></span>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; st.huge = +b.dataset.g; o.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('[data-w]').oninput = e => { st.ws = +e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Transparent huge pages', lines: ['$ cat /sys/kernel/mm/transparent_hugepage/enabled', 'always [madvise] never', '', C('// ask for huge pages on one region'), `${K('void')} *p = mmap(NULL, ${N('1UL &lt;&lt; 30')}, PROT_READ | PROT_WRITE,`, '               MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);', 'madvise(p, 1UL &lt;&lt; 30, MADV_HUGEPAGE);', '', `$ grep AnonHugePages /proc/meminfo`, `AnonHugePages:   ${N('1048576')} kB`], hl: st.huge ? [6] : [1] }),
        panel: st => { const size = [4096, 2 ** 21, 2 ** 30][st.huge]; return { title: ['4 KiB', '2 MiB', '1 GiB'][st.huge] + ' pages', rows: [{ k: 'Offset bits', v: [12, 21, 30][st.huge] }, { k: 'Levels walked', v: 4 - st.huge, hl: true }, { k: 'TLB reach', sub: '1,536 entries', v: size * 1536 >= 2 ** 30 ? size * 1536 / 2 ** 30 + ' GiB' : size * 1536 / 2 ** 20 + ' MiB' }], foot: 'Cost: a 2 MiB page wastes memory if only a little of it is used, and must be found as 512 contiguous frames.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Addresses split into page number and offset; a 4-level tree of tables maps pages to frames, with permission bits checked on every access; the TLB caches translations; faults fill pages in lazily. Next: what to do when RAM is <b>full</b>. Optional quiz:</p>`,
        quiz: [
          { q: 'With 4 KiB pages, how many bits of an address are the offset?', o: ['4', '9', '12', '48'], a: 2, why: '2¹² = 4096 bytes per page.' },
          { q: 'Why does x86-64 use a 4-level page table instead of one flat array?', o: ['It is faster than one lookup', 'A flat table would be 512 GiB per process; the tree only exists where memory is used', 'The CPU has four cores', 'Pages are 4 KiB'], a: 1, why: 'Address spaces are huge but sparse.' },
          { q: 'Touching a freshly malloc\'d page for the first time causes…', o: ['A major fault', 'A minor fault: the kernel supplies a zeroed frame', 'SIGSEGV', 'A TLB hit'], a: 1, why: 'Anonymous memory is allocated lazily on first touch.' },
        ],
        scene(api) { api.svg(SVG(680, 120, bitsRow(0x7fffffffe3c8, 30))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Page / offset', sub: '4 KiB', v: 'va >> 12' }, { k: 'Page-table walk', sub: 'PML4 → PT', v: '4 levels' }, { k: 'PTE bits', sub: 'P RW US A D NX', v: 'checked by MMU' }, { k: 'TLB', sub: 'translation cache', v: 'hit / walk' }, { k: 'Page faults', sub: 'lazy allocation', v: 'minor / major' }, { k: 'Huge pages', sub: 'PS bit', v: '2 MiB / 1 GiB' }], foot: 'Next up: <b>page replacement</b>.' }),
      },
    ],
  });
})();
