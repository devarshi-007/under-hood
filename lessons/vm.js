// Lesson · Virtual Memory
(() => {
  const P = 'vm';
  const css = document.createElement('style');
  css.textContent = `
    svg .vm-t{fill:var(--ink);font:700 13px var(--mono)} svg .vm-m{fill:var(--ink2);font:600 11px var(--mono)}
    svg .vm-h{fill:var(--ink);font:800 15px var(--sans)} svg .vm-s{fill:var(--ink2);font:700 10.5px var(--sans);letter-spacing:.1em}
    svg .vm-w{fill:#fff;font:700 13px var(--mono)} svg .vm-big{fill:var(--ink);font:800 34px var(--mono)}
    svg .vm-c{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .vm-c.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2}
    svg .vm-c.acc{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2.2}
    svg .vm-c.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2.2}
    svg .vm-c.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
    svg .vm-c.dark{fill:var(--code-bg);stroke:var(--stroke)}
    svg .vm-c.fon{fill:var(--on);stroke:#c77f00} svg .vm-c.facc{fill:var(--accent);stroke:var(--accent-ink)}
    svg .vm-k{cursor:pointer} svg .vm-k:hover .vm-c{stroke:var(--accent)}
    svg .vm-ln{stroke:var(--ink3);stroke-width:2.5;fill:none}
    svg .vm-ln.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:flow .5s linear infinite}
    svg .vm-ln.bad{stroke:var(--bad)} svg .vm-ahp{fill:var(--on)}
    svg .vm-dot{fill:var(--on);stroke:var(--stroke);stroke-width:1.5}
    svg .vm-term{fill:var(--code-ink);font:600 12px var(--mono)} svg .vm-term.bad{fill:#ff7b72} svg .vm-term.ok{fill:#7fd6c8}
    svg .vm-pop{animation:vmpop .4s cubic-bezier(.2,1.6,.4,1)} @keyframes vmpop{from{opacity:0;transform:translateY(6px)}}
    svg .vm-shake{animation:shake .3s}`;
  document.head.appendChild(css);

  const hex = (n, w = 4) => '0x' + n.toString(16).toUpperCase().padStart(w, '0');
  // the engine gives top overlays the class "top", which collides with the header bar style; drop it
  const ovl = (api, html, pos) => { const o = api.overlay(html, pos); o.classList.remove("top"); return o; };
  const onClick = (api, fn, ev = 'click') => api.stage.addEventListener(ev, e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); });
  // replace the scene without replaying the fade-in animation (keeps animations smooth)
  function paint(api, s) {
    const old = api.stage.querySelector('svg.scene');
    if (!old) { api.svg(s); return; }
    const t = document.createElement('div'); t.innerHTML = s; const n = t.firstElementChild;
    old.setAttribute('viewBox', n.getAttribute('viewBox')); old.innerHTML = n.innerHTML;
  }
  const flat = (api, inner, w = 720, h = 560) => paint(api, `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs><marker id="vm-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vm-ahp"/></marker></defs>${inner}</svg>`);
  const T = (x, y, s, cls = 'vm-t', a = 'middle', ex = '') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}" dominant-baseline="central" ${ex}>${s}</text>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="vm-c ${cls}" ${ex}/>`;
  const later = api => { const ids = []; api.onLeave(() => ids.forEach(clearTimeout)); return (fn, ms) => ids.push(setTimeout(fn, ms)); };

  // program A's page table (16 virtual pages of 4 KB, 8 physical frames)
  const PT = { 1: 3, 2: 5, 3: 7, 4: 1, 5: 'disk', 8: 2, 15: 6 };
  const ROLE = { 0: 'NULL', 1: 'code', 2: 'data', 3: 'data', 4: 'data', 5: 'data', 8: 'heap', 15: 'stack' };
  const PERM = { 1: 'R-X', 2: 'RW-', 3: 'RW-', 4: 'RW-', 5: 'RW-', 8: 'RW-', 15: 'RW-' };
  const parseVA = s => { const v = parseInt(String(s).trim().replace(/^0x/i, ''), 16); return isNaN(v) ? null : v & 0xFFFF; };

  Course.register({
    id: 'vm',
    state: () => ({
      c: { vm: false, mem: Array(8).fill(null), last: null, got: null },
      va: 0x2345, ph: 0,
      tlb: [], hits: 0, miss: 0, seq: 0, pat: 'seq', hist: [], lastHit: null,
      fr: [null, null, null], fifo: [], faults: 0, phits: 0, pf: null,
      sg: { term: ['$ ./a.out'], row: null, res: null, act: null, dead: false },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Everyone wants address 0x1000', tag: 'Story',
        body: `<p>Two programs were built by the same compiler, so both keep their score at address <code>0x1000</code>. Run them on one shared RAM and they <b>trample each other</b>.</p>
               <p>Click the three buttons in order, then switch <b>virtual memory</b> on and try again.</p>`,
        note: ['Real history', 'Early PCs running MS-DOS had no protection at all: one buggy program could overwrite another, or the system itself, and freeze the whole machine.'],
        scene(api) {
          const st = api.st, c = st.c;
          const FR = () => c.vm ? { A: 5, B: 2 } : { A: 1, B: 1 };
          const TINT = { A: '#4d8dff', B: '#ff7a59' };
          const fx = f => 3 + f * 1.25, PX = { A: 1, B: 8.6 };
          const draw = () => {
            Iso.reset(31); const fr = FR();
            let s = Iso.box(-0.6, -0.8, -0.4, 14, 8.8, 0.4, { cls: 'board' });
            s += Iso.textT(1.3, 0.55, 0, 'RAM →', 'dark', 15);
            ['A', 'B'].forEach(w => {
              const px = PX[w] + 1, tx = fx(fr[w]) + 0.55, cl = 'wire' + (c.last === w ? ' live' : '');
              if (c.vm) { s += Iso.line([[px, 6, 0], [px, 5.4, 0], [7, 5.4, 0], [7, 4.6, 0]], cl) + Iso.line([[7, 3.4, 0], [7, 2.6, 0], [tx, 2.6, 0], [tx, 1.1, 0]], cl); }
              else s += Iso.line([[px, 6, 0], [px, 2.6, 0], [tx, 2.6, 0], [tx, 1.1, 0]], cl);
            });
            const items = [];
            for (let f = 0; f < 8; f++) {
              const m = c.mem[f], h = m ? 1 : 0.45, x = fx(f);
              items.push({ k: x, s: (m ? `<g style="--tint:${TINT[m.who]}">` : '') + Iso.box(x, 0, 0, 1.1, 1.1, h, { cls: m ? 'tint' + (c.last === m.who ? ' pop' : '') : 'plain', extra: Iso.textL(x + 0.55, 1.1, h / 2, 'F' + f, '', 11) }) + (m ? '</g>' : '') });
            }
            if (c.vm) items.push({ k: 9.4, s: Iso.box(6, 3.4, 0, 2, 1.2, 0.9, { cls: 'plain', extra: Iso.textL(7, 4.6, 0.45, 'MMU', '', 13) }) });
            ['A', 'B'].forEach(w => items.push({ k: PX[w] + 6, s: `<g style="--tint:${TINT[w]}">` + Iso.box(PX[w], 6, 0, 2, 1.4, 1.2, { cls: 'tint', extra: Iso.textL(PX[w] + 1, 7.4, 0.6, 'PROG ' + w, '', 12) }) + '</g>' }));
            items.sort((a, b) => a.k - b.k).forEach(i => s += i.s);
            for (let f = 0; f < 8; f++) if (c.mem[f]) s += Iso.pill(fx(f) + 0.55, 0.55, 1, String(c.mem[f].v), c.mem[f].who === 'A' ? 'acc' : 'on', 28);
            ['A', 'B'].forEach(w => s += Iso.pill(PX[w] + 1, 6.7, 1.2, w + ': 0x1000 → F' + fr[w], 'soft', 38));
            api.svg(Iso.svg(s, 30));
          };
          const o = ovl(api, `<button class="sbtn" id="a">A stores 42</button><button class="sbtn" id="b">B stores 99</button><button class="sbtn" id="r">A reads it back</button><button class="sbtn pri" id="v">Virtual memory: ${c.vm ? 'ON' : 'OFF'}</button>`, 'bottom');
          const act = (w, v) => { c.mem[FR()[w]] = { v, who: w }; c.last = w; draw(); api.refresh(); };
          o.querySelector('#a').onclick = () => act('A', 42);
          o.querySelector('#b').onclick = () => act('B', 99);
          o.querySelector('#r').onclick = () => {
            const m = c.mem[FR().A]; c.got = m ? m.v : '—'; c.last = 'A'; draw(); api.refresh();
            api.toast(c.got === 42 ? '✅ A gets its <b>42</b> back. Separate worlds!' : c.got === 99 ? '💥 A reads <b>99</b>! Program B trampled its data' : 'Nothing stored there yet');
          };
          o.querySelector('#v').onclick = e => { c.vm = !c.vm; c.mem = Array(8).fill(null); c.last = null; c.got = null; e.target.textContent = 'Virtual memory: ' + (c.vm ? 'ON' : 'OFF'); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Both programs, same code', lines: ['<span class="c">// compiled into BOTH programs</span>', 'int *score = (int *)<span class="n">0x1000</span>;', '', '*score = <span class="n">42</span>;        <span class="c">// program A</span>', '*score = <span class="n">99</span>;        <span class="c">// program B</span>', 'printf(<span class="s">"%d"</span>, *score); <span class="c">// A expects 42</span>'], hl: [st.c.last === 'B' ? 4 : st.c.got != null ? 5 : st.c.last === 'A' ? 3 : 1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Virtual memory', v: st.c.vm ? 'ON' : 'OFF', hl: st.c.vm }, { k: "A's 0x1000", sub: 'lands in', v: 'frame ' + (st.c.vm ? 5 : 1) }, { k: "B's 0x1000", sub: 'lands in', v: 'frame ' + (st.c.vm ? 2 : 1) }, { k: 'A reads back', v: st.c.got ?? '—', hl: st.c.got === 99 }],
          foot: 'With virtual memory, the same <b>virtual</b> address points to a different <b>physical</b> place for each program.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Pages: memory in 4 KB chunks', tag: 'Concept',
        body: `<p>Translating every single byte would need a gigantic table. So memory is cut into <b>pages</b> of 4096 bytes (4 KB).</p>
               <p>An address splits in two: the <b>page number</b> (which chunk) and the <b>offset</b> (which byte inside it). In hex the split is easy: 4096 = <code>0x1000</code>, so the first digit is the page. Drag the slider.</p>`,
        note: ['On your PC', 'x86-64 uses 48-bit virtual addresses: a 36-bit page number and a 12-bit offset. That gives each program 256 TB of pretend space.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const va = st.va, pg = va >> 12, off = va & 0xFFF, hx = va.toString(16).toUpperCase().padStart(4, '0');
            let s = T(360, 62, 'VIRTUAL ADDRESS', 'vm-s');
            s += T(196, 112, '0x', 'vm-big');
            [...hx].forEach((d, i) => { s += R(228 + i * 66, 80, 58, 64, i ? 'acc' : 'on', 10) + T(257 + i * 66, 113, d, 'vm-big'); });
            const bits = va.toString(2).padStart(16, '0');
            [...bits].forEach((b, i) => { const x = 72 + i * 36; s += R(x, 176, 30, 30, b === '1' ? (i < 4 ? 'fon' : 'facc') : (i < 4 ? 'on' : 'acc'), 6) + T(x + 15, 191, b, b === '1' ? 'vm-w' : 'vm-t'); });
            s += `<path d="M74 216 v8 h136 v-8" class="vm-ln"/><path d="M218 216 v8 h428 v-8" class="vm-ln"/>`;
            s += T(142, 238, 'PAGE NUMBER (4 bits)', 'vm-s') + T(432, 238, 'OFFSET INSIDE THE PAGE (12 bits)', 'vm-s');
            s += T(360, 282, 'ALL 16 PAGES OF THIS PROGRAM', 'vm-s');
            for (let p = 0; p < 16; p++) { const x = 72 + p * 36; s += `<g class="vm-k" data-id="p${p}">` + R(x, 298, 32, 40, p === pg ? 'fon' : '', 6) + T(x + 16, 318, p.toString(16).toUpperCase(), p === pg ? 'vm-w' : 'vm-t') + '</g>'; }
            const px = 72 + pg * 36, mx = 72 + off / 4096 * 576;
            s += `<path d="M${px} 340 L72 404 M${px + 32} 340 L648 404" class="vm-ln" stroke-dasharray="4 4"/>`;
            s += R(72, 404, 576, 46, 'on', 8);
            [0, 1024, 2048, 3072, 4096].forEach(b => { const x = 72 + b / 4096 * 576; s += `<line x1="${x}" y1="450" x2="${x}" y2="458" class="vm-ln"/>` + T(x, 470, b, 'vm-m'); });
            s += `<line x1="${mx}" y1="398" x2="${mx}" y2="456" stroke="var(--accent)" stroke-width="3"/><circle cx="${mx}" cy="398" r="6" fill="var(--accent)"/>`;
            s += mx < 360 ? T(mx + 14, 427, `← byte ${off} of page ${pg.toString(16).toUpperCase()}`, 'vm-t', 'start') : T(mx - 14, 427, `byte ${off} of page ${pg.toString(16).toUpperCase()} →`, 'vm-t', 'end');
            flat(api, s);
          };
          const o = ovl(api, `<span class="slider">address <input type="range" min="0" max="65535" value="${st.va}" style="width:220px"></span><button class="sbtn" id="b1">+1 byte</button><button class="sbtn pri" id="pg">+1 page (4 KB)</button>`, 'bottom');
          const inp = o.querySelector('input');
          const set = v => { st.va = (v + 65536) % 65536; inp.value = st.va; draw(); api.refresh(); };
          inp.oninput = () => set(+inp.value);
          o.querySelector('#b1').onclick = () => set(st.va + 1);
          o.querySelector('#pg').onclick = () => set(st.va + 4096);
          onClick(api, id => set((+id.slice(1) << 12) | (st.va & 0xFFF)));
          draw();
        },
        code: st => ({ title: 'Splitting an address', lines: [`va     = <span class="n">${hex(st.va)}</span>`, `page   = va >> <span class="n">12</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="c"># = ${(st.va >> 12)}</span>`, `offset = va &amp; <span class="n">0xFFF</span>&nbsp;&nbsp;&nbsp;<span class="c"># = ${hex(st.va & 0xFFF, 3)} = ${st.va & 0xFFF}</span>`], hl: [1, 2] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Virtual address', v: hex(st.va) }, { k: 'Page number', v: st.va >> 12, hl: true }, { k: 'Offset', v: st.va & 0xFFF }, { k: 'Page size', v: '4096 B' }],
          foot: 'The offset never changes during translation. Only the <b>page number</b> gets swapped for a physical one.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The page table', tag: 'Play',
        body: `<p>Each program has a <b>page table</b>: one row per virtual page, saying which physical <b>frame</b> holds it. A chip in the CPU called the <b>MMU</b> does this lookup on every memory access.</p>
               <p>Click a virtual page, or type an address, and watch it translate.</p>`,
        note: ['Every program gets one', 'When the OS switches programs, it just points the CPU at a different page table (the <code>CR3</code> register on x86). Instantly, a whole new world of addresses.'],
        scene(api) {
          const st = api.st, at = later(api);
          const RY = 98, RH = 24, FH = 48;
          const draw = () => {
            const va = st.va, vp = va >> 12, off = va & 0xFFF, e = PT[vp], ph = st.ph;
            let s = T(95, 84, 'VIRTUAL PAGES', 'vm-s') + T(345, 84, 'PAGE TABLE (program A)', 'vm-s') + T(620, 84, 'PHYSICAL RAM', 'vm-s');
            for (let p = 0; p < 16; p++) {
              const y = RY + p * RH, sel = p === vp && ph >= 1, en = PT[p];
              s += `<g class="vm-k" data-id="v${p}">` + R(30, y, 140, RH - 3, sel ? 'on' : en == null ? 'ghost' : '', 5) + T(40, y + 10.5, 'page ' + p.toString(16).toUpperCase(), 'vm-t', 'start') + T(162, y + 10.5, ROLE[p] || '', 'vm-m', 'end') + '</g>';
              const trow = p === vp && ph >= 2, cls = trow ? (typeof e === 'number' ? 'on' : 'bad') : en == null ? 'ghost' : '';
              s += R(255, y, 180, RH - 3, cls, 5) + T(265, y + 10.5, p.toString(16).toUpperCase(), 'vm-m', 'start') + T(425, y + 10.5, en == null ? 'not mapped' : en === 'disk' ? 'on disk' : 'frame ' + en + '  ✓', 'vm-t', 'end');
            }
            const owner = {}; Object.entries(PT).forEach(([v, f]) => { if (typeof f === 'number') owner[f] = +v; });
            for (let f = 0; f < 8; f++) {
              const y = RY + f * FH, sel = f === e && ph >= 3;
              s += R(550, y, 140, FH - 4, sel ? 'fon' : 'acc', 7) + T(562, y + 15, 'frame ' + f, sel ? 'vm-w' : 'vm-t', 'start') + T(562, y + 31, hex(f << 12) + (owner[f] != null ? ' ← A:p' + owner[f].toString(16).toUpperCase() : '  (free)'), sel ? 'vm-w' : 'vm-m', 'start');
            }
            const yv = RY + vp * RH + 10.5;
            if (ph >= 2) s += `<path d="M172 ${yv} L251 ${yv}" class="vm-ln live" marker-end="url(#vm-ah)"/>`;
            if (ph >= 3 && typeof e === 'number') s += `<path d="M437 ${yv} C 490 ${yv}, 495 ${RY + e * FH + 22}, 546 ${RY + e * FH + 22}" class="vm-ln live" marker-end="url(#vm-ah)"/>`;
            let msg = `${hex(va)}  =  page ${vp.toString(16).toUpperCase()}  +  offset ${hex(off, 3)}`;
            if (ph >= 3) msg = typeof e === 'number' ? `${hex(va)}  →  page ${vp.toString(16).toUpperCase()}  →  frame ${e}  →  physical ${hex((e << 12) | off)}` : e === 'disk' ? `page ${vp.toString(16).toUpperCase()} is on disk: PAGE FAULT (step 5)` : `page ${vp.toString(16).toUpperCase()} not mapped: SEGFAULT (step 6)`;
            s += R(30, 498, 660, 38, ph >= 3 ? (typeof e === 'number' ? 'acc' : 'bad') : '', 10) + T(360, 517, msg, 'vm-t');
            flat(api, s);
          };
          const go = va => {
            st.va = va; st.ph = 1; draw(); api.refresh();
            at(() => { st.ph = 2; draw(); api.refresh(); }, 650);
            at(() => { st.ph = 3; draw(); api.refresh(); }, 1300);
          };
          const o = ovl(api, `<input class="sinput" id="va" value="${hex(st.va)}" autocomplete="off" style="width:150px"><button class="sbtn pri" id="tr">Translate</button>`);
          const inp = o.querySelector('#va');
          const run = () => { const v = parseVA(inp.value); if (v == null) return api.toast('Type a hex address like 0x2345'); go(v); };
          o.querySelector('#tr').onclick = run;
          inp.onkeydown = e => { if (e.key === 'Enter') run(); };
          onClick(api, id => { const v = (+id.slice(1) << 12) | (st.va & 0xFFF); inp.value = hex(v); go(v); });
          go(st.va);
        },
        code: st => {
          const vp = st.va >> 12, e = PT[vp];
          return { title: 'What the MMU does (every access!)', lines: [`vpn    = va >> <span class="n">12</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="c"># ${vp}</span>`, `offset = va &amp; <span class="n">0xFFF</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="c"># ${hex(st.va & 0xFFF, 3)}</span>`, `entry  = page_table[vpn]`, `<span class="k">if not</span> entry.present: fault()  <span class="c"># OS steps in</span>`, `pa = (entry.frame &lt;&lt; <span class="n">12</span>) | offset`, `<span class="c"># pa = ${typeof e === 'number' ? hex((e << 12) | (st.va & 0xFFF)) : '—'}</span>`],
            hl: st.ph <= 1 ? [0, 1] : st.ph === 2 ? [2] : typeof e === 'number' ? [4, 5] : [3] };
        },
        panel: st => { const vp = st.va >> 12, e = PT[vp]; return { title: 'Translation', rows: [{ k: 'Virtual', v: hex(st.va) }, { k: 'Page', v: vp.toString(16).toUpperCase() }, { k: 'Entry', v: e == null ? 'not mapped' : e === 'disk' ? 'on disk' : 'frame ' + e }, { k: 'Physical', v: typeof e === 'number' && st.ph >= 3 ? hex((e << 12) | (st.va & 0xFFF)) : '—', hl: st.ph >= 3 }],
          foot: 'Try page 0, page 5 and page 7. Not every page has a frame.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The TLB: a cache of translations', tag: 'Concept',
        body: `<p>Real page tables live in RAM, and walking them costs up to <b>4 extra memory reads</b> per access. Far too slow to do every time.</p>
               <p>So the MMU keeps the last few translations in a tiny, ultra-fast cache: the <b>TLB</b> (translation lookaside buffer). Run both access patterns and compare the hit rate.</p>`,
        note: ['Remember caches?', 'Same trick as the last lesson: keep recent things close. A typical CPU core has about 64 entries in its first-level data TLB, and still hits well over 95% of the time.'],
        scene(api) {
          const st = api.st; let timer = null, raf = null, dot = null;
          const MP = [1, 2, 3, 4, 8, 15];
          const draw = () => {
            let s = R(36, 196, 120, 108, 'dark', 12) + T(96, 230, 'CPU', 'vm-w') + T(96, 256, st.lastVA != null ? hex(st.lastVA) : '—', 'vm-w') + T(96, 276, 'wants', 'vm-m');
            s += `<path d="M156 250 H258" class="vm-ln"/><path d="M442 250 H536" class="vm-ln"/>`;
            s += T(350, 128, 'TLB  (4 entries, very fast)', 'vm-s');
            for (let i = 0; i < 4; i++) {
              const en = st.tlb[i], y = 144 + i * 54, hit = en && st.lastHit != null && en.vpn === (st.lastVA >> 12);
              s += R(260, y, 180, 46, hit ? (st.lastHit ? 'acc' : 'on') : en ? '' : 'ghost', 8) + T(350, y + 23, en ? `page ${en.vpn.toString(16).toUpperCase()} → frame ${PT[en.vpn]}` : 'empty', en ? 'vm-t' : 'vm-m');
            }
            s += T(613, 98, 'PAGE TABLE  (in RAM, slow)', 'vm-s');
            MP.forEach((v, i) => { const y = 114 + i * 44, w = st.lastHit === false && v === (st.lastVA >> 12); s += R(538, y, 150, 36, w ? 'on' : '', 7) + T(613, y + 18, `page ${v.toString(16).toUpperCase()} → frame ${PT[v]}`, 'vm-t'); });
            s += T(360, 406, 'LAST 24 ACCESSES   (green = TLB hit, red = miss → table walk)', 'vm-s');
            st.hist.slice(-24).forEach((h, i) => s += R(72 + i * 24, 420, 20, 28, h ? 'facc' : 'bad', 4) + T(82 + i * 24, 434, h ? 'H' : 'M', h ? 'vm-w' : 'vm-t'));
            s += '<circle id="vmdot" class="vm-dot" r="9" cx="-40" cy="-40"/>';
            flat(api, s); dot = api.stage.querySelector('#vmdot');
          };
          const fly = (pts, ms) => {
            cancelAnimationFrame(raf); const t0 = performance.now();
            const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = segs.reduce((a, b) => a + b, 0);
            const f = now => { let d = Math.min(1, (now - t0) / ms) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) d -= segs[i++]; const a = pts[i], b = pts[i + 1], u = Math.min(1, d / segs[i]);
              if (dot) { dot.setAttribute('cx', a[0] + (b[0] - a[0]) * u); dot.setAttribute('cy', a[1] + (b[1] - a[1]) * u); } if (now - t0 < ms) raf = requestAnimationFrame(f); };
            raf = requestAnimationFrame(f);
          };
          const access = () => {
            let va;
            if (st.pat === 'seq') { va = 0x1000 + (st.seq * 256) % 0x4000; st.seq++; }
            else va = (MP[Math.floor(Math.random() * MP.length)] << 12) | Math.floor(Math.random() * 4096);
            const vp = va >> 12, i = st.tlb.findIndex(e => e.vpn === vp);
            st.lastVA = va;
            if (i >= 0) { st.hits++; st.lastHit = true; const [e] = st.tlb.splice(i, 1); st.tlb.unshift(e); }
            else { st.miss++; st.lastHit = false; st.tlb.unshift({ vpn: vp }); if (st.tlb.length > 4) st.tlb.pop(); }
            st.hist.push(st.lastHit); draw(); api.refresh();
            fly(st.lastHit ? [[156, 250], [260, 250], [156, 250]] : [[156, 250], [260, 250], [538, 250], [260, 250], [156, 250]], st.lastHit ? 260 : 700);
          };
          const o = ovl(api, `<button class="sbtn" id="one">Step</button><button class="sbtn pri" id="run">▶ Run</button><button class="sbtn" id="pat">Pattern: ${st.pat === 'seq' ? 'walk an array' : 'random jumps'}</button><button class="sbtn" id="rst">Reset</button>`);
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#run').textContent = '▶ Run'; };
          o.querySelector('#one').onclick = access;
          o.querySelector('#run').onclick = () => { if (timer) return stop(); timer = setInterval(access, 330); o.querySelector('#run').textContent = '⏸ Pause'; };
          o.querySelector('#pat').onclick = e => { st.pat = st.pat === 'seq' ? 'rnd' : 'seq'; st.hits = st.miss = 0; st.hist = []; e.target.textContent = 'Pattern: ' + (st.pat === 'seq' ? 'walk an array' : 'random jumps'); draw(); api.refresh(); };
          o.querySelector('#rst').onclick = () => { st.tlb = []; st.hits = st.miss = st.seq = 0; st.hist = []; st.lastHit = null; st.lastVA = null; draw(); api.refresh(); };
          api.onLeave(() => { stop(); cancelAnimationFrame(raf); });
          draw();
        },
        code: st => ({ title: 'TLB lookup', lines: ['entry = tlb.lookup(vpn)', '<span class="k">if</span> entry:                    <span class="c"># hit: ~1 cycle</span>', '    frame = entry.frame', '<span class="k">else</span>:                        <span class="c"># miss: slow walk</span>', '    frame = walk(page_table, vpn)', '    tlb.insert(vpn, frame)     <span class="c"># evict LRU</span>', 'pa = frame &lt;&lt; <span class="n">12</span> | offset'],
          hl: st.lastHit == null ? [] : st.lastHit ? [1, 2, 6] : [3, 4, 5, 6] }),
        panel: st => { const n = st.hits + st.miss; return { title: 'Live state', rows: [{ k: 'Pattern', v: st.pat === 'seq' ? 'array walk' : 'random' }, { k: 'TLB hits', v: st.hits }, { k: 'Misses', sub: 'table walks', v: st.miss }, { k: 'Hit rate', v: n ? Math.round(st.hits / n * 100) + '%' : '—', hl: true }],
          foot: 'Walking an array touches 16 addresses per page here (one every 256 bytes), so only the first one misses.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Page faults & swap', tag: 'Deep dive',
        body: `<p>A program can use more memory than you have RAM. Pages that don't fit wait on disk in a <b>swap</b> area. Touching one causes a <b>page fault</b>: the CPU stops, the OS loads the page into a frame (evicting an old one), fixes the table, and retries.</p>
               <p>Click pages. Then run the loop with 3 frames, and again with 4.</p>`,
        note: ['Thrashing', 'A RAM read takes about 100 ns; loading a page from an SSD takes around 0.1 ms, a thousand times longer (a hard disk: ~10 ms). When the working set doesn\'t fit, the machine spends its life faulting. That\'s the "everything freezes" feeling when RAM runs out.'],
        scene(api) {
          const st = api.st, at = later(api);
          const nf = () => st.fr.length;
          const draw = (last, evicted) => {
            Iso.reset(31); const items = [];
            let s = Iso.box(-0.6, -0.6, -0.4, 12.4, 7.6, 0.4, { cls: 'board' });
            const fx = j => 0.6 + j * 1.75;
            if (last != null) { const j = st.fr.indexOf(last); if (j >= 0) s += Iso.line([[last * 1.2 + 0.5, 5, 0], [last * 1.2 + 0.5, 3.6, 0], [fx(j) + 0.65, 3.6, 0], [fx(j) + 0.65, 3.1, 0]], 'wire live'); }
            if (st.pf != null) s += Iso.line([[9.6, 2, 0], [9.6, 2.6, 0], [fx(st.fr.indexOf(st.pf)) + 0.65, 2.6, 0]], 'wire live');
            for (let i = 0; i < 8; i++) { const res = st.fr.includes(i), h = res ? 0.9 : 0.4; items.push({ k: i * 1.2 + 5, s: Iso.box(i * 1.2, 5, 0, 1, 1, h, { cls: 'click ' + (res ? 'on' : 'plain') + (i === last ? ' pop' : ''), id: 'p' + i, extra: Iso.textL(i * 1.2 + 0.5, 6, h / 2, 'P' + i, '', 11) }) }); }
            st.fr.forEach((p, j) => items.push({ k: fx(j) + 1.8, s: (p != null ? '<g style="--tint:#ffc04d">' : '') + Iso.box(fx(j), 1.8, 0, 1.3, 1.3, 0.8, { cls: p != null ? 'tint' + (p === st.pf ? ' pop' : '') : 'plain', extra: Iso.textL(fx(j) + 0.65, 3.1, 0.4, 'F' + j, '', 11) }) + (p != null ? '</g>' : '') }));
            items.push({ k: 9.6, s: Iso.box(8.6, 0, 0, 2, 2, 1.3, { cls: 'plain', extra: Iso.textL(9.6, 2, 0.65, 'SWAP', '', 13) }) });
            items.sort((a, b) => a.k - b.k).forEach(i => s += i.s);
            st.fr.forEach((p, j) => { if (p != null) s += Iso.pill(fx(j) + 0.65, 2.45, 0.8, 'P' + p, p === st.pf ? 'on' : 'acc', 30); });
            s += Iso.pill(fx((nf() - 1) / 2) + 0.65, 1.8, 0.8, `RAM: ${nf()} frames`, 'soft', 78);
            const onDisk = [...Array(8).keys()].filter(i => !st.fr.includes(i));
            s += Iso.pill(9.6, 1, 1.3, evicted != null ? `P${evicted} → swap` : `${onDisk.length} pages on disk`, evicted != null ? 'on' : 'soft', 50);
            api.svg(Iso.svg(s, 30));
          };
          const touch = p => {
            if (st.fr.includes(p)) { st.phits++; st.pf = null; draw(p); api.refresh(); return; }
            st.faults++; let j = st.fr.indexOf(null), ev = null;
            if (j < 0) { const old = st.fifo.shift(); j = st.fr.indexOf(old); ev = old; }
            st.fr[j] = p; st.fifo.push(p); st.pf = p; draw(p, ev); api.refresh();
            api.toast(`⚡ Page fault! P${p} loaded from disk` + (ev != null ? ` (P${ev} evicted)` : ''));
          };
          onClick(api, id => touch(+id.slice(1)));
          const o = ovl(api, `<button class="sbtn pri" id="loop">▶ Loop over P0–P3 twice</button><button class="sbtn" id="ram">RAM: ${nf()} frames</button><button class="sbtn" id="rst">Reset</button>`, 'bottom');
          const reset = n => { st.fr = Array(n).fill(null); st.fifo = []; st.faults = st.phits = 0; st.pf = null; };
          o.querySelector('#loop').onclick = () => { reset(nf()); draw(); [0, 1, 2, 3, 0, 1, 2, 3].forEach((p, k) => at(() => touch(p), 200 + k * 650)); };
          o.querySelector('#ram').onclick = e => { reset(nf() === 3 ? 4 : 3); e.target.textContent = `RAM: ${nf()} frames`; draw(); api.refresh(); };
          o.querySelector('#rst').onclick = () => { reset(nf()); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'The OS page-fault handler', lines: ['<span class="k">on</span> page_fault(vpn):', '    frame = free_frame() <span class="k">or</span> evict(oldest)', '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">if</span> victim.dirty: write_to_swap(victim)', '    read_from_disk(vpn, frame)  <span class="c"># ~0.1 ms on an SSD</span>', '    page_table[vpn] = frame, present', '    retry the instruction'], hl: st.pf != null ? [0, 1, 3, 4, 5] : [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'RAM frames', v: st.fr.length }, { k: 'Hits', sub: '~100 ns each', v: st.phits }, { k: 'Page faults', sub: '~0.1 ms each', v: st.faults, hl: st.pf != null }, { k: 'Time waiting on disk', v: '≈ ' + (st.faults * 0.1).toFixed(1) + ' ms' }],
          foot: 'Pages load only when first touched: <b>demand paging</b>. That\'s why a fresh program starts with every page on disk.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Segmentation fault', tag: 'Concept',
        body: `<p>Each page table entry also carries <b>permission bits</b>: Readable, Writable, eXecutable. The MMU checks them on every access.</p>
               <p>Break a rule (touch an unmapped page, or write to read-only code) and the OS kills the program with a <b>segmentation fault</b>. Try each pointer.</p>`,
        note: ['Why page 0 is empty', 'The OS deliberately leaves page 0 unmapped, so following a <code>NULL</code> pointer crashes loudly instead of silently corrupting data. Tony Hoare called inventing null references his "billion-dollar mistake".'],
        scene(api) {
          const st = api.st, g = st.sg;
          const ACTS = [
            { id: 'heap', b: '*heap = 42', va: 0x8010, w: true, ln: 3 }, { id: 'rc', b: 'read code', va: 0x1000, w: false, ln: 4 },
            { id: 'wc', b: 'write code', va: 0x1000, w: true, ln: 5 }, { id: 'null', b: '*NULL = 1', va: 0x0000, w: true, ln: 6 }, { id: 'u7', b: 'read 0x7000', va: 0x7000, w: false, ln: 7 }];
          const draw = () => {
            let s = T(40, 70, 'PAGE', 'vm-s', 'start') + T(110, 70, 'USE', 'vm-s', 'start') + T(220, 70, 'R W X', 'vm-s', 'start') + T(345, 70, 'FRAME', 'vm-s', 'end');
            for (let p = 0; p < 16; p++) {
              const y = 84 + p * 26, pm = PERM[p], hl = g.row === p, cls = hl ? (g.res === 'ok' ? 'acc' : 'bad') : pm ? '' : 'ghost';
              s += R(30, y, 325, 22, cls, 5) + T(40, y + 11, p.toString(16).toUpperCase(), 'vm-t', 'start') + T(110, y + 11, ROLE[p] || '—', 'vm-m', 'start');
              s += T(220, y + 11, pm ? pm.split('').join(' ') : '- - -', pm ? 'vm-t' : 'vm-m', 'start') + T(345, y + 11, PT[p] == null ? '—' : PT[p], 'vm-t', 'end');
            }
            s += R(385, 84, 305, 250, 'dark', 12) + T(400, 104, 'TERMINAL', 'vm-s', 'start');
            g.term.slice(-9).forEach((l, i) => { const bad = /Segmentation/.test(l), ok = /✓/.test(l); s += T(400, 130 + i * 22, l.replace(/</g, '&lt;'), 'vm-term' + (bad ? ' bad' : ok ? ' ok' : ''), 'start'); });
            const dead = g.dead;
            s += `<g class="${g.res === 'bad' ? 'vm-shake' : ''}">` + R(385, 352, 305, 132, dead ? 'bad' : 'acc', 14) + T(537, 392, dead ? '💥  a.out crashed' : '🟢  a.out running', 'vm-h') + T(537, 424, dead ? 'killed by signal SIGSEGV' : g.act ? 'last access allowed' : 'pick a pointer below', 'vm-m') + (g.why ? T(537, 450, g.why, 'vm-t') : '') + '</g>';
            flat(api, s);
          };
          const o = ovl(api, ACTS.map(a => `<button class="sbtn" data-a="${a.id}">${a.b}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => {
            const a = ACTS.find(x => x.id === b.dataset.a), vp = a.va >> 12, pm = PERM[vp];
            if (g.dead) { g.term.push('$ ./a.out'); g.dead = false; }
            g.act = a; g.row = vp;
            if (!pm) { g.res = 'bad'; g.why = `page ${vp.toString(16).toUpperCase()} is not mapped`; }
            else if (a.w && pm[1] !== 'W') { g.res = 'bad'; g.why = `page ${vp} is read-only (${pm})`; }
            else { g.res = 'ok'; g.why = ''; }
            if (g.res === 'ok') g.term.push(`${a.w ? 'wrote to' : 'read from'} ${hex(a.va)} ✓`);
            else { g.term.push('Segmentation fault (core dumped)'); g.dead = true; api.toast('💥 SIGSEGV: ' + g.why); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'crash.c', lines: ['int  *heap = malloc(<span class="n">64</span>);   <span class="c">// page 8: RW-</span>', 'char *code = (char *)main;   <span class="c">// page 1: R-X</span>', 'int  *null = NULL;           <span class="c">// page 0: unmapped</span>', '*heap = <span class="n">42</span>;                 <span class="c">// ✓ allowed</span>', 'char c = *code;              <span class="c">// ✓ reading code is fine</span>', '*code = <span class="n">0</span>;                  <span class="c">// ✗ page is read-only</span>', '*null = <span class="n">1</span>;                  <span class="c">// ✗ page 0 not mapped</span>', 'int x = *(int *)<span class="n">0x7000</span>;     <span class="c">// ✗ page 7 not mapped</span>'], hl: st.sg.act ? [st.sg.act.ln] : [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Last access', v: st.sg.act ? hex(st.sg.act.va) : '—' }, { k: 'Page', v: st.sg.row == null ? '—' : st.sg.row.toString(16).toUpperCase() }, { k: 'Permissions', v: st.sg.row == null ? '—' : PERM[st.sg.row] || 'none' }, { k: 'Result', v: st.sg.res == null ? '—' : st.sg.res === 'ok' ? 'allowed' : 'SIGSEGV', hl: st.sg.res === 'bad' }],
          foot: 'The crash is a <b>feature</b>: it stops a buggy program before it can damage anything else.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Every program lives in its own private, pretend address space; the MMU and OS map it onto real RAM page by page. Next: where pages go when they leave RAM, <b>storage</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'With 4 KB pages, which part of the 16-bit address <code>0x3ABC</code> is the page number?', o: ['0x3', '0xABC', '0x3A', '0xBC'], a: 0, why: '4096 = 2¹², so the low 12 bits (three hex digits) are the offset. The page is 3.' },
          { q: 'What does the TLB hold?', o: ['Recently used pages of data', 'Recent virtual → physical translations', 'The whole page table', 'Pages swapped to disk'], a: 1, why: 'It caches translations so the MMU rarely has to walk the page table.' },
          { q: 'A program writes through a pointer into a page that is not mapped at all. What happens?', o: ['The OS loads it from swap', 'The write silently goes to page 0', 'The program gets a segmentation fault', 'The TLB fixes it'], a: 2, why: 'Swap is for pages that exist but are on disk. An unmapped page is illegal: SIGSEGV.' },
        ],
        scene(api) {
          Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 12.2, 7.4, 0.4, { cls: 'board' });
          const MAP = { A: [5, 0, 3], B: [2, 6, 1] }, TINT = { A: '#4d8dff', B: '#ff7a59' }, PX = { A: 0.4, B: 6.4 };
          ['A', 'B'].forEach(w => MAP[w].forEach((f, k) => s += Iso.line([[PX[w] + k * 1.6 + 0.6, 5, 0], [PX[w] + k * 1.6 + 0.6, 3 + (w === 'A' ? 0 : 0.5), 0], [f * 1.45 + 0.6, 3 + (w === 'A' ? 0 : 0.5), 0], [f * 1.45 + 0.6, 1.2, 0]], 'wire')));
          const items = [];
          for (let f = 0; f < 8; f++) { const w = MAP.A.includes(f) ? 'A' : MAP.B.includes(f) ? 'B' : null; items.push({ k: f * 1.45, s: (w ? `<g style="--tint:${TINT[w]}">` : '') + Iso.box(f * 1.45, 0, 0, 1.2, 1.2, w ? 0.7 : 0.35, { cls: w ? 'tint' : 'plain', extra: Iso.textL(f * 1.45 + 0.6, 1.2, w ? 0.35 : 0.17, 'F' + f, '', 11) }) + (w ? '</g>' : '') }); }
          ['A', 'B'].forEach(w => [0, 1, 2].forEach(k => items.push({ k: PX[w] + k * 1.6 + 5, s: `<g style="--tint:${TINT[w]}">` + Iso.box(PX[w] + k * 1.6, 5, 0, 1.2, 1.2, 0.8, { cls: 'tint', extra: Iso.textL(PX[w] + k * 1.6 + 0.6, 6.2, 0.4, w + ':p' + k, '', 10) }) + '</g>' })));
          items.sort((a, b) => a.k - b.k).forEach(i => s += i.s);
          s += Iso.pill(2, 5.6, 0.8, 'program A', 'acc', 44) + Iso.pill(8, 5.6, 0.8, 'program B', 'on', 44) + Iso.pill(5.5, 0.6, 1, 'one shared physical RAM', 'soft', 95);
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Virtual address', sub: 'private to each program', v: '0x1000' }, { k: 'Page', sub: 'unit of mapping', v: '4 KB' }, { k: 'Page table + MMU', sub: 'virtual → physical', v: 'p → frame' }, { k: 'TLB', sub: 'cache of translations', v: '~64 entries' }, { k: 'Page fault', sub: 'load from swap', v: '~0.1 ms' }, { k: 'Segfault', sub: 'illegal access', v: 'SIGSEGV' }] }),
      },
    ],
  });
})();
