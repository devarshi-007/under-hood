// Lesson 7 · Building an Adder
(() => {
  const paint = (api, html) => { const first = !api.stage.querySelector('svg'); api.svg(html); if (!first) api.stage.querySelector('svg').style.animation = 'none'; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const bitsOf = (n, w = 8) => ((n >>> 0) & (2 ** w - 1)).toString(2).padStart(w, '0').split('').map(Number);
  const sgn = v => (v & 255) > 127 ? (v & 255) - 256 : v & 255;
  const minus = n => n < 0 ? '−' + -n : String(n);
  const GK = () => window.GateKit; // defined by the Logic Gates lesson (all lesson files load before any step runs)
  const css = document.createElement('style');
  css.textContent = `.adders-svg text{font-family:var(--mono);font-weight:700;fill:var(--ink)} .adders-svg .sub{fill:var(--ink2);font-weight:600}
    .adders-svg .dg{font-size:40px;cursor:pointer} .adders-svg .dg:hover{fill:var(--accent)} .adders-svg .cy{fill:#d98a00;font-size:22px} :root[data-theme=dark] .adders-svg .cy{fill:var(--on)}
    .adders-svg .sm{font-size:40px;fill:var(--accent)} .adders-svg .band{fill:var(--on-soft);stroke:var(--on);stroke-width:2}
    .adders-svg .rule{stroke:var(--ink);stroke-width:3} .adders-svg .pop{animation:adders-pop .35s cubic-bezier(.2,1.6,.4,1)}
    @keyframes adders-pop{from{opacity:0;transform:translateY(-10px)}}
    .adders-svg .cell{fill:var(--panel);stroke:var(--line);stroke-width:1.5} .adders-svg .cell.on{fill:var(--on);stroke:#c47f00} .adders-svg .cell.done{fill:var(--accent);stroke:var(--accent-ink)}
    .adders-svg .big{font-family:var(--sans);font-weight:800}
    .adders-svg .bt{fill:var(--panel);stroke:var(--ink);stroke-width:2;transition:fill .15s} .adders-svg .bt.on{fill:var(--on)} .adders-svg .bt.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:4 3}
    .adders-svg .clk{cursor:pointer} .adders-svg .clk:hover .bt{stroke:var(--accent)}
    .adders-svg .bt.xr{stroke-width:1.5} .adders-svg .bt.xr.flip{fill:color-mix(in srgb,#4d8dff 35%,var(--panel));stroke:#4d8dff}
    .adders-svg .fa{fill:var(--face-l);stroke:var(--stroke);stroke-width:2;transition:fill .15s} .adders-svg .fa.busy{fill:var(--on)} .adders-svg .fat{fill:#fff}
    .adders-svg .w{fill:none;stroke:var(--ink3);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round} .adders-svg .w.on{stroke:var(--on);stroke-dasharray:8 6;animation:flow .5s linear infinite}
    .adders-svg .lamp{fill:var(--panel);stroke:var(--ink);stroke-width:3} .adders-svg .lamp.on{fill:var(--on)}
    .adders-svg .glow{fill:var(--on);opacity:0;transition:opacity .25s} .adders-svg .glow.on{opacity:.3}`;
  document.head.appendChild(css);

  // per-bit adder values, bit 0 = least significant
  function add8(a, b, cin = 0) {
    const c = [cin], s = [];
    for (let i = 0; i < 8; i++) { const x = a >> i & 1, y = b >> i & 1; s[i] = x ^ y ^ c[i]; c[i + 1] = (x & y) | (c[i] & (x ^ y)); }
    return { s, c, sum: s.reduce((t, v, i) => t | v << i, 0) };
  }

  // flat 8-bit ripple-carry adder: one column per bit, carries run right to left. o.p = stages finished (0..8)
  function ripple(api, a, b, o = {}) {
    const p = o.p ?? 8, sub = o.sub, flip = sub && o.subOn ? 1 : 0, bx = flip ? b ^ 255 : b, r = add8(a, bx, flip);
    const X = i => 96 + (7 - i) * 62, Y = { W: 44, A: 70, B: 122, X: 176, F: 234, S: 312 };
    const tile = (x, y, bit, cls, id) => `<g ${id ? `data-id="${id}" class="clk"` : ''}><rect class="bt ${cls} ${bit ? 'on' : ''}" x="${x - 18}" y="${y - 17}" width="36" height="34" rx="7"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">${bit}</text></g>`;
    let h = '';
    for (let i = 0; i < 8; i++) {
      const x = X(i);
      h += `<text class="sub" x="${x}" y="${Y.W}" text-anchor="middle" font-size="11">${2 ** i}</text>`;
      h += `<path class="w ${a >> i & 1 ? 'on' : ''}" d="M${x - 9} ${Y.A} V${Y.F - 24}"/>`;
      h += sub ? `<path class="w ${b >> i & 1 ? 'on' : ''}" d="M${x + 9} ${Y.B} V${Y.X}"/><path class="w ${bx >> i & 1 ? 'on' : ''}" d="M${x + 9} ${Y.X} V${Y.F - 24}"/>` : `<path class="w ${b >> i & 1 ? 'on' : ''}" d="M${x + 9} ${Y.B} V${Y.F - 24}"/>`;
      h += `<path class="w ${p > i && r.s[i] ? 'on' : ''}" d="M${x} ${Y.F + 24} V${Y.S}"/>`;
      // carry from this column to the next one on the left
      h += `<path class="w ${p > i && r.c[i + 1] ? 'on' : ''}" d="M${x - 22} ${Y.F + 8} H${x - 40}"/>`;
      if (p > i) h += `<text class="cy" x="${x - 31}" y="${Y.F - 4}" text-anchor="middle" style="font-size:14px">${r.c[i + 1]}</text>`;
    }
    if (sub) h += `<path class="w ${o.subOn ? 'on' : ''}" d="M592 ${Y.X} H${X(7) - 30} M574 ${Y.X} V${Y.F + 8} H${X(0) + 22}"/>`;
    else h += `<path class="w" d="M574 ${Y.F + 8} H${X(0) + 22}"/>`;
    h += `<text class="sub" x="${sub ? 600 : 580}" y="${Y.F + (sub ? 34 : 13)}" font-size="12">cin=${flip}</text>`;
    for (let i = 0; i < 8; i++) {
      const x = X(i);
      h += tile(x, Y.A, a >> i & 1, 'clk', 'a' + i) + tile(x, Y.B, b >> i & 1, 'clk', 'b' + i);
      if (sub) h += `<rect class="bt xr ${o.subOn ? 'flip' : ''}" x="${x - 9}" y="${Y.X - 13}" width="36" height="26" rx="13"/><text x="${x + 9}" y="${Y.X + 5}" text-anchor="middle" font-size="12">${o.subOn ? '⊕1' : '⊕0'}</text>`;
      const busy = o.anim && p === i + 1 && p < 8;
      h += `<rect class="fa ${busy ? 'busy' : ''}" x="${x - 22}" y="${Y.F - 24}" width="44" height="48" rx="8"/><text class="fat" x="${x}" y="${Y.F + 5}" text-anchor="middle" font-size="13">FA</text>`;
      h += p > i ? `<g class="${o.anim && i === p - 1 ? 'pop' : ''}">${tile(x, Y.S, r.s[i], '', null)}</g>` : `<rect class="bt ghost" x="${x - 18}" y="${Y.S - 17}" width="36" height="34" rx="7"/>`;
    }
    const co = p >= 8 && r.c[8];
    h += `<circle class="glow ${co ? 'on' : ''}" cx="34" cy="${Y.F + 8}" r="34"/><circle class="lamp ${co ? 'on' : ''}" cx="34" cy="${Y.F + 8}" r="13"/><text class="sub" x="34" y="${Y.F + 40}" text-anchor="middle" font-size="11">carry out</text>`;
    const lab = v => o.signed ? minus(sgn(v)) : v;
    h += `<text x="566" y="${Y.A + 5}" font-size="14">A = ${lab(a)}</text><text x="566" y="${Y.B + 5}" font-size="14">B = ${lab(b)}</text>`;
    if (sub) h += `<g data-id="sub" class="clk"><rect class="bt ${o.subOn ? 'on' : ''}" x="592" y="${Y.X - 15}" width="44" height="30" rx="7"/><text x="614" y="${Y.X + 5}" text-anchor="middle" font-size="11">SUB ${o.subOn ? 1 : 0}</text></g>`;
    h += `<text x="566" y="${Y.S + 5}" font-size="14" style="fill:var(--accent)">${p >= 8 ? '= ' + lab(r.sum) : 'adding…'}</text>`;
    paint(api, `<svg class="scene adders-svg" viewBox="0 0 640 ${o.h || 350}">${h}</svg>`);
    return r;
  }

  const HALF = { inputs: [{ id: 'A', x: 100, y: 140 }, { id: 'B', x: 100, y: 270 }],
    gates: [{ id: 'S', type: 'XOR', x: 300, y: 140, in: ['A', 'B'], mx: [200, 230] }, { id: 'C', type: 'AND', x: 300, y: 270, in: ['A', 'B'], mx: [200, 230] }],
    outs: [{ x: 520, y: 140, src: 'S', label: 'sum' }, { x: 520, y: 270, src: 'C', label: 'carry' }], dots: [[200, 140, 'A'], [230, 270, 'B']] };
  const FULL = { inputs: [{ id: 'A', x: 76, y: 100 }, { id: 'B', x: 76, y: 190 }, { id: 'Cin', x: 76, y: 330, label: 'Cin' }],
    gates: [{ id: 'x1', type: 'XOR', x: 200, y: 112, in: ['A', 'B'], mx: [150, 150] }, { id: 'n1', type: 'AND', x: 200, y: 220, in: ['A', 'B'], mx: [128, 165] },
      { id: 'S', type: 'XOR', x: 380, y: 150, in: ['x1', 'Cin'], mx: [318, 340] }, { id: 'n2', type: 'AND', x: 380, y: 262, in: ['x1', 'Cin'], mx: [300, 352] },
      { id: 'Co', type: 'OR', x: 490, y: 296, in: ['n1', 'n2'], mx: [472, 464] }],
    outs: [{ x: 612, y: 150, src: 'S', label: 'S' }, { x: 612, y: 296, src: 'Co', label: 'Cout' }], dots: [[128, 100, 'A'], [150, 190, 'B'], [300, 112, 'x1'], [340, 330, 'Cin']] };

  Course.register({
    id: 'adders',
    state: () => ({ ha: 6, hb: 7, col: 0, A: 1, B: 1, C: 0, ra: 105, rb: 77, rp: 8, n: 16, sa: 9, sb: 5, sub: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Adding by hand', tag: 'Concept',
        body: `<p>Binary addition works just like school addition, column by column from the right. There are only four cases: 0+0 = 0, 0+1 = 1, and <b>1+1 = 10</b>: write 0, <b>carry the 1</b>.</p>
               <p>Step through the columns. Click any digit to change the numbers.</p>`,
        note: ['Three at once', 'From the second column on, you may be adding <b>three</b> bits: A, B and the carry. 1 + 1 + 1 = 11: write 1, carry 1.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const a = st.ha, b = st.hb, r = add8(a, b), cols = 4, X = i => 470 - i * 80;
            let h = '';
            if (st.col > 0 && st.col <= cols) h += `<rect class="band" x="${X(st.col - 1) - 32}" y="52" width="64" height="276" rx="12"/>`;
            for (let i = 0; i < cols; i++) {
              h += `<text class="dg" data-id="a${i}" x="${X(i)}" y="160" text-anchor="middle">${a >> i & 1}</text>`;
              h += `<text class="dg" data-id="b${i}" x="${X(i)}" y="230" text-anchor="middle">${b >> i & 1}</text>`;
              if (i < st.col) h += `<text class="sm ${i === st.col - 1 ? 'pop' : ''}" x="${X(i)}" y="310" text-anchor="middle">${r.s[i]}</text>`;
            }
            for (let i = 1; i <= cols; i++) if (i <= st.col && r.c[i]) h += `<text class="cy ${i === st.col ? 'pop' : ''}" x="${X(i)}" y="92" text-anchor="middle">1</text>`;
            if (st.col >= cols && r.c[4]) h += `<text class="sm pop" x="${X(4)}" y="310" text-anchor="middle">1</text>`;
            h += `<text x="${X(4)}" y="230" text-anchor="middle" font-size="36">+</text><line class="rule" x1="${X(4) - 30}" y1="252" x2="${X(0) + 34}" y2="252"/>`;
            h += `<text class="sub" x="60" y="92" font-size="13">carry</text><text class="sub" x="568" y="160" font-size="18">${a}</text><text class="sub" x="568" y="230" font-size="18">${b}</text>`;
            if (st.col >= cols) h += `<text x="568" y="310" font-size="18" style="fill:var(--accent)">${a + b}</text>`;
            paint(api, `<svg class="scene adders-svg" viewBox="0 0 640 360">${h}</svg>`);
          };
          const step = () => {
            if (st.col >= 4) { st.col = 0; } else st.col++;
            draw(); api.refresh();
            const r = add8(st.ha, st.hb);
            if (st.col > 0 && st.col <= 4 && (st.ha >> st.col - 1 & 1) + (st.hb >> st.col - 1 & 1) + r.c[st.col - 1] >= 2) api.toast('Two or more 1s: write ' + r.s[st.col - 1] + ', <b>carry 1</b>');
          };
          onClick(api, id => { const k = id[0] === 'a' ? 'ha' : 'hb', i = +id[1]; st[k] ^= 1 << i; st.col = 0; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" id="ad-n">Next column ▶</button><button class="sbtn" id="ad-a">▶▶ Auto</button><button class="sbtn" id="ad-r">🎲 New numbers</button>`, 'bottom');
          o.querySelector('#ad-n').onclick = step;
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#ad-a').textContent = '▶▶ Auto'; };
          o.querySelector('#ad-a').onclick = () => { if (timer) return stop(); st.col = 0; draw(); timer = setInterval(() => { if (st.col >= 4) return stop(); step(); }, 800); o.querySelector('#ad-a').textContent = '⏸ Stop'; };
          o.querySelector('#ad-r').onclick = () => { st.ha = 1 + Math.floor(Math.random() * 15); st.hb = 1 + Math.floor(Math.random() * 15); st.col = 0; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => { const r = add8(st.ha, st.hb), i = st.col - 1;
          return { title: 'Column rule', lines: ['<span class="c"># for each column, right to left:</span>', 'total = a + b + carry', 'digit = total % <span class="n">2</span>', 'carry = total // <span class="n">2</span>', '', i >= 0 && i < 4 ? `<span class="c"># column ${i}: ${st.ha >> i & 1} + ${st.hb >> i & 1} + ${r.c[i]} = ${(st.ha >> i & 1) + (st.hb >> i & 1) + r.c[i]} → digit ${r.s[i]}, carry ${r.c[i + 1]}</span>` : `<span class="c"># bin(${st.ha} + ${st.hb}) = '${(st.ha + st.hb).toString(2)}'</span>`], hl: i >= 0 && i < 4 ? [5] : [] }; },
        panel: () => ({ title: 'The four cases', rows: [['0 + 0', '0', 'carry 0'], ['0 + 1', '1', 'carry 0'], ['1 + 1', '10', 'write 0, carry 1'], ['1 + 1 + 1', '11', 'write 1, carry 1']].map(([k, v, sub]) => ({ k, sub, v })) }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The half adder', tag: 'Play',
        body: `<p>Look at one column of two bits. The sum digit is 1 when the bits <b>differ</b>: that's <b>XOR</b>. The carry is 1 when <b>both</b> are 1: that's <b>AND</b>.</p>
               <p>So two gates add two bits. This is a <b>half adder</b>. Try 1 + 1.</p>`,
        note: ['Why "half"?', 'It has no input for a carry coming <b>from</b> the column on its right, so it can only handle the rightmost column. Half the job.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, GK().draw(HALF, GK().evaluate(HALF, { A: st.A, B: st.B }), { extra: `<text class="sub" x="320" y="370" text-anchor="middle" font-size="15">${st.A} + ${st.B} = ${st.A & st.B}${st.A ^ st.B}  (binary)</text>` }));
          onClick(api, id => { if (id[0] === 'i') { st[id[2]] ^= 1; draw(); api.refresh(); if (st.A && st.B) api.toast('1 + 1 = 10: sum 0, <b>carry 1</b>'); } });
          draw();
        },
        code: st => ({ title: 'Half adder', lines: ['<span class="k">def</span> half_add(a, b):', '    s = a ^ b      <span class="c"># XOR</span>', '    c = a & b      <span class="c"># AND</span>', '    <span class="k">return</span> c, s', '', `half_add(${st.A}, ${st.B})  <span class="c"># → (${st.A & st.B}, ${st.A ^ st.B})</span>`], hl: [5] }),
        panel: st => ({ title: 'Truth table (live)', rows: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => ({ k: `${a} + ${b}`, sub: 'carry · sum', v: `${a & b} · ${a ^ b}`, hl: st.A === a && st.B === b })), foot: 'The carry and sum columns are just the AND and XOR truth tables side by side.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The full adder', tag: 'Play',
        body: `<p>A <b>full adder</b> adds three bits: A, B and the <b>carry in</b> from the right. It's two half adders plus an OR gate to merge their carries.</p>
               <p>Flip the three inputs and follow the signals. Try 1 + 1 + 1.</p>`,
        note: ['Count them', 'Five gates, about <b>28 transistors</b> in a typical CMOS design. A 64-bit adder needs 64 of these.'],
        scene(api) {
          const st = api.st;
          const draw = () => paint(api, GK().draw(FULL, GK().evaluate(FULL, { A: st.A, B: st.B, Cin: st.C }), { w: 680, extra: `<text class="sub" x="340" y="384" text-anchor="middle" font-size="15">${st.A} + ${st.B} + ${st.C} = ${st.A + st.B + st.C}  →  Cout ${(st.A + st.B + st.C) >> 1}, S ${(st.A + st.B + st.C) & 1}</text>` }));
          onClick(api, id => { if (id[0] === 'i') { const k = id.slice(2) === 'Cin' ? 'C' : id[2]; st[k] ^= 1; draw(); api.refresh(); if (st.A && st.B && st.C) api.toast('1 + 1 + 1 = 11: both lamps on'); } });
          draw();
        },
        code: st => ({ title: 'Full adder', lines: ['<span class="k">def</span> full_add(a, b, cin):', '    c1, s1 = half_add(a, b)', '    c2, s  = half_add(s1, cin)', '    <span class="k">return</span> c1 | c2, s', '', `full_add(${st.A}, ${st.B}, ${st.C})  <span class="c"># → (${(st.A + st.B + st.C) >> 1}, ${(st.A + st.B + st.C) & 1})</span>`], hl: [5] }),
        panel: st => ({ title: 'Truth table (live)', rows: [...Array(8)].map((_, n) => { const a = n >> 2 & 1, b = n >> 1 & 1, c = n & 1, t = a + b + c; return { k: `${a} ${b} ${c}`, sub: n ? '' : 'A B Cin', v: `${t >> 1} · ${t & 1}`, hl: a === st.A && b === st.B && c === st.C }; }), foot: 'Right column: Cout · S.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Ripple-carry adder', tag: 'Play',
        body: `<p>Chain 8 full adders, each one's carry out feeding the next one's carry in, and you can add two whole <b>bytes</b>. Press Add and watch the carry <b>ripple</b> from right to left.</p>
               <p>Click the tiles to set A and B. Try 255 + 1.</p>`,
        note: ['Inside your CPU', 'This is the core of the <b>ALU</b>, the part of the processor that does arithmetic. A modern CPU core contains several adders, each 64 bits wide.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = (anim) => ripple(api, st.ra, st.rb, { p: st.rp, anim });
          const run = () => {
            clearInterval(timer); st.rp = 0; draw(true); api.refresh();
            timer = setInterval(() => {
              st.rp++; draw(true); api.refresh();
              if (st.rp >= 8) { clearInterval(timer); timer = null; const r = add8(st.ra, st.rb); api.toast(r.c[8] ? `💥 Carry out! ${st.ra} + ${st.rb} = ${st.ra + st.rb} doesn't fit in 8 bits` : `${st.ra} + ${st.rb} = <b>${r.sum}</b>`); }
            }, 330);
          };
          onClick(api, id => { const k = id[0] === 'a' ? 'ra' : 'rb', i = +id.slice(1); st[k] ^= 1 << i; run(); });
          const o = api.overlay(`<button class="sbtn pri" id="ad-go">▶ Add</button><button class="sbtn" id="ad-ff">255 + 1</button><button class="sbtn" id="ad-rn">🎲 Random</button>`, 'bottom');
          o.querySelector('#ad-go').onclick = run;
          o.querySelector('#ad-ff').onclick = () => { st.ra = 255; st.rb = 1; run(); };
          o.querySelector('#ad-rn').onclick = () => { st.ra = Math.floor(Math.random() * 256); st.rb = Math.floor(Math.random() * 256); run(); };
          api.onLeave(() => clearInterval(timer));
          draw(false);
        },
        code: st => { const r = add8(st.ra, st.rb);
          return { title: 'The carry chain', lines: [...Array(8)].map((_, i) => `bit ${i}: ${st.ra >> i & 1} + ${st.rb >> i & 1} + c${i}=${r.c[i]}  →  s=${st.rp > i ? r.s[i] : '?'}  c${i + 1}=${st.rp > i ? r.c[i + 1] : '?'}`), hl: st.rp > 0 && st.rp <= 8 ? [st.rp - 1] : [] }; },
        panel: st => { const r = add8(st.ra, st.rb);
          return { title: 'Bytes', rows: [{ k: 'A', v: st.ra }, { k: 'B', v: st.rb }, { k: 'Stages done', v: st.rp + ' / 8' }, { k: 'Sum', sub: '8 bits', v: st.rp >= 8 ? r.sum : '…', hl: st.rp >= 8 }, { k: 'Carry out', v: st.rp >= 8 ? r.c[8] : '…', hl: st.rp >= 8 && r.c[8] }], foot: 'The carry out is exactly the <b>C flag</b> in a CPU. TINY-8\'s <code>ADD</code> sets it, and <code>JC</code> can jump on it.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Faster than a ripple', tag: 'Deep dive',
        body: `<p>A ripple adder is slow: bit 63 can't finish until the carry has crawled through all 63 bits below it, about <b>2 gate delays per bit</b>.</p>
               <p>Fast adders compute every carry <b>at once</b>. Each bit says whether it <b>generates</b> a carry (a AND b) or <b>propagates</b> one (a XOR b); a tree of gates combines those in about log₂(n) levels. Race them.</p>`,
        note: ['Real designs', 'This family is called <b>carry-lookahead</b>. The parallel-prefix version by Kogge and Stone (1973) is a classic choice inside fast CPUs: more gates, far less waiting.'],
        scene(api) {
          const st = api.st; let timer = null, t = 0;
          const rip = () => 2 * st.n, look = () => 2 * Math.log2(st.n) + 2;
          const draw = () => {
            const n = st.n, W = 520, cw = W / n, L = Math.log2(n) + 1;
            let h = `<text x="60" y="70" font-size="15">Ripple carry</text><text class="sub" x="580" y="70" text-anchor="end" font-size="13">${Math.min(t, rip())} / ${rip()} gate delays</text>`;
            for (let i = 0; i < n; i++) { const done = t >= 2 * (i + 1), on = !done && t >= 2 * i; h += `<rect class="cell ${done ? 'done' : on ? 'on' : ''}" x="${60 + (n - 1 - i) * cw}" y="84" width="${Math.max(cw - 3, 2)}" height="44" rx="${Math.min(6, cw / 3)}"/>`; }
            h += `<text x="60" y="200" font-size="15">Carry-lookahead</text><text class="sub" x="580" y="200" text-anchor="end" font-size="13">${Math.min(t, look())} / ${look()} gate delays</text>`;
            for (let l = 0; l < L; l++) { const done = t >= look() * (l + 1) / L, on = !done && t >= look() * l / L; h += `<rect class="cell ${done ? 'done' : on ? 'on' : ''}" x="60" y="${214 + l * (110 / L)}" width="${W}" height="${110 / L - 4}" rx="6"/>`; }
            h += `<text class="sub" x="320" y="${214 + 128}" text-anchor="middle" font-size="12">${L} levels, all ${n} bits in parallel</text>`;
            const ps = 10;
            h += `<text class="big" x="320" y="34" text-anchor="middle" font-size="18">${n}-bit add · at ~${ps} ps per gate: ripple ${(rip() * ps / 1000).toFixed(2)} ns vs lookahead ${(look() * ps / 1000).toFixed(2)} ns</text>`;
            paint(api, `<svg class="scene adders-svg" viewBox="0 0 640 360">${h}</svg>`);
          };
          const stop = () => { clearInterval(timer); timer = null; };
          const race = () => { stop(); t = 0; draw(); timer = setInterval(() => { t++; draw(); if (t === Math.ceil(look())) api.toast('Lookahead finished!'); if (t >= rip()) { stop(); api.toast(`Ripple took ${(rip() / look()).toFixed(1)}× longer`); } }, Math.max(18, 1600 / rip())); };
          const o = api.overlay(`<span class="slider">width <input type="range" min="2" max="6" value="${Math.log2(st.n)}" id="ad-w"><b>${st.n} bits</b></span><button class="sbtn pri" id="ad-race">▶ Race</button>`, 'bottom');
          const inp = o.querySelector('#ad-w');
          inp.oninput = () => { st.n = 2 ** +inp.value; inp.nextElementSibling.textContent = st.n + ' bits'; stop(); t = 0; draw(); api.refresh(); };
          o.querySelector('#ad-race').onclick = race;
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'Generate and propagate', lines: ['g[i] = a[i] & b[i]   <span class="c">// this bit makes a carry</span>', 'p[i] = a[i] ^ b[i]   <span class="c">// this bit passes one along</span>', 'c[i+1] = g[i] | (p[i] & c[i])', '', '<span class="c">// unrolled, no waiting on c[1]:</span>', 'c[2] = g[1] | (p[1] & g[0]) | (p[1] & p[0] & c[0])', '', `<span class="c">// ${st.n} bits: ripple ${2 * st.n} vs lookahead ~${2 * Math.log2(st.n) + 2} delays</span>`], hl: [5] }),
        panel: st => ({ title: 'Delay (gate delays)', rows: [4, 8, 16, 32, 64].map(n => ({ k: n + ' bits', sub: 'ripple · lookahead', v: `${2 * n} · ${2 * Math.log2(n) + 2}`, hl: n === st.n })), foot: 'The slowest path through a circuit limits the clock speed, so shaving adder delay makes the whole CPU faster.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Subtraction for free', tag: 'Big idea',
        body: `<p>Remember two's complement from "Negative Numbers & Hex"? <b>A − B = A + (flip B) + 1</b>. One control wire, SUB, does both jobs: it drives an <b>XOR</b> on every B bit (XOR with 1 flips a bit) and feeds the <b>+1</b> into the carry in.</p>
               <p>Toggle SUB and drag the sliders.</p>`,
        note: ['TINY-8 preview', 'The toy CPU later in this course has <code>ADD</code> and <code>SUB</code> instructions. Both run on this one adder; the instruction just sets the SUB wire.'],
        scene(api) {
          const st = api.st;
          const draw = () => ripple(api, st.sa & 255, st.sb & 255, { sub: 1, subOn: st.sub, signed: true });
          const o = api.overlay(`<button class="sbtn pri" id="ad-sub">SUB = ${st.sub}</button><span class="slider">A <input type="range" min="-128" max="127" value="${st.sa}" id="ad-sa"><b>${st.sa}</b></span><span class="slider">B <input type="range" min="-128" max="127" value="${st.sb}" id="ad-sb"><b>${st.sb}</b></span>`, 'bottom');
          o.querySelector('#ad-sub').onclick = () => { st.sub ^= 1; o.querySelector('#ad-sub').textContent = 'SUB = ' + st.sub; draw(); api.refresh(); api.toast(st.sub ? 'Subtracting: B flipped, carry in = 1' : 'Adding: B passes straight through'); };
          ['sa', 'sb'].forEach(k => { const inp = o.querySelector('#ad-' + k); inp.oninput = () => { st[k] = +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh(); }; });
          onClick(api, id => { if (id === 'sub') return o.querySelector('#ad-sub').click(); const k = id[0] === 'a' ? 'sa' : 'sb', i = +id.slice(1); st[k] = sgn((st[k] & 255) ^ 1 << i); const inp = o.querySelector('#ad-' + k); inp.value = st[k]; inp.nextElementSibling.textContent = st[k]; draw(); api.refresh(); });
          draw();
        },
        code: st => { const r = add8(st.sa & 255, st.sub ? (st.sb & 255) ^ 255 : st.sb & 255, st.sub);
          return { title: 'Add/subtract unit (Verilog)', lines: ['<span class="k">input</span>  [7:0] a, b;  <span class="k">input</span> sub;', '<span class="k">wire</span>   [7:0] bx = b ^ {8{sub}};   <span class="c">// flip B if sub</span>', '<span class="k">assign</span> {cout, s} = a + bx + sub; <span class="c">// +1 via carry in</span>', '', `<span class="c">// ${minus(st.sa)} ${st.sub ? '−' : '+'} ${minus(st.sb)} = ${minus(sgn(r.sum))}</span>`], hl: st.sub ? [1, 2] : [2] }; },
        panel: st => { const r = add8(st.sa & 255, st.sub ? (st.sb & 255) ^ 255 : st.sb & 255, st.sub), want = st.sub ? st.sa - st.sb : st.sa + st.sb;
          return { title: 'Result', rows: [{ k: 'Operation', v: st.sub ? 'A − B' : 'A + B' }, { k: 'Adder output', sub: 'signed', v: minus(sgn(r.sum)), hl: true }, { k: 'True answer', v: minus(want) }, { k: 'Overflow?', v: want < -128 || want > 127 ? 'yes: doesn\'t fit' : 'no' }] }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Two gates make a half adder, five make a full adder, and a chain of full adders adds whole numbers, and subtracts too. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'In a half adder, which gate produces the <b>sum</b> bit?', o: ['AND', 'OR', 'XOR', 'NOT'], a: 2, why: 'The sum is 1 when exactly one input is 1: XOR.' },
          { q: 'How many inputs does a full adder have?', o: ['1', '2', '3', '8'], a: 2, why: 'A, B and the carry in from the column to the right.' },
          { q: 'Why do fast CPUs use carry-lookahead instead of ripple carry?', o: ['It uses fewer gates', 'It computes all carries at once instead of waiting bit by bit', 'It can add decimals', 'It avoids overflow'], a: 1, why: 'Ripple waits for each carry in turn; lookahead works them out in parallel.' },
        ],
        scene(api) { ripple(api, 105, 77, { p: 8 }); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Half adder', sub: 'XOR + AND', v: '2 gates' }, { k: 'Full adder', sub: 'adds 3 bits', v: '5 gates' }, { k: 'Ripple carry', sub: 'chain of full adders', v: '2n delays' }, { k: 'Lookahead', sub: 'carries in parallel', v: '~log n' }, { k: 'Subtract', sub: 'flip B, carry in 1', v: 'A + ¬B + 1' }],
          foot: 'Next up: circuits that <b>remember</b> a bit instead of forgetting it the moment the input changes.' }),
      },
    ],
  });
  // keep spaces between highlighted tokens: each code line becomes a single flex item
  Course.lessons['adders'].steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } });
})();
