// Lesson · RAM & Addresses
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.na{animation:none}
    svg .box.ram-glass polygon{fill:transparent;stroke:var(--ink3);stroke-dasharray:4 3}
    svg .ram-thr{stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4} svg .ram-thrt{fill:var(--bad);font:700 11px var(--mono)}
    svg .ram-t{fill:var(--ink);font:600 12px var(--sans)} svg .ram-s{fill:var(--ink2);font:600 11px var(--mono)}`;
  document.head.appendChild(css);
  const paint = (api, html) => { const again = !!api.stage.firstElementChild; api.svg(html); if (again) api.stage.firstElementChild.classList.add('na'); };
  const cw = f => st => { const c = f(st); c.lines = c.lines.map(l => '<span>' + l + '</span>'); return c; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const bin = (v, w = 8) => v.toString(2).padStart(w, '0');
  const hex2 = v => v.toString(16).toUpperCase().padStart(2, '0');
  const INIT = [72, 105, 33, 0, 7, 42, 255, 13, 3, 4, 0, 99, 128, 64, 1, 200];
  const BYTE_C = ['#4f86e8', '#16a394', '#e59a12', '#d1497a'];

  // human-sized byte counts
  const human = n => { const u = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']; let i = 0, v = n; while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; } return (v >= 100 ? Math.round(v) : +v.toFixed(v < 10 ? 1 : 0)) + ' ' + u[i]; };
  const MILESTONES = [[16, '64 KB', 'Commodore 64 (1982)'], [20, '1 MB', 'Intel 8086 (1978)'], [24, '16 MB', 'Intel 80286 (1982)'], [32, '4 GB', 'Intel 80386 (1985), 32-bit PCs'], [48, '256 TB', 'x86-64 CPUs today'], [64, '16 EB', 'full 64-bit (theory)']];

  // a row of 16 memory "houses"
  function street(mem, o = {}) {
    let s = Iso.box(-0.5, -0.6, -0.35, 16 * 1.25 + 0.5, 2.4, 0.35, { cls: 'board' });
    for (let a = 0; a < 16; a++) {
      const x = a * 1.25, sel = o.sel === a, h = sel ? 1.25 : 0.9;
      s += Iso.box(x, 0, 0, 1, 1.1, h, { cls: (o.click ? 'click ' : '') + (sel ? 'on' : 'plain') + (o.pop === a ? ' pop' : ''), id: o.click ? a : null, extra: Iso.textL(x + 0.5, 1.1, h / 2, a, '', 12) });
    }
    return s;
  }

  Course.register({
    id: 'ram',
    state: () => ({ mem: INIT.slice(), sel: 7, addr: 5, val: 99, A: 0, phase: 0, op: null, bits: 32, t: 0, refresh: true, cells: [1, 0, 1, 1, 0, 0, 1, 0].map(b => ({ b, q: b ? 1 : 0 })), lost: false, open: -1, ra: -1, rkind: '', hexv: '12345678', little: true, ghz: 4, trip: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A street of numbered houses', tag: 'Concept',
        body: `<p><b>RAM</b> is a long street of tiny houses. Each house holds exactly <b>one byte</b>, and each has a number painted on it: its <b>address</b>.</p>
               <p>To find any byte, the CPU just names the address. No searching, every house is equally quick to reach. Click a few houses.</p>`,
        note: ['Name check', 'RAM stands for <b>random-access memory</b>: you can jump to any address in any order, unlike a tape you must wind through.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(30);
            let s = street(st.mem, { click: true, sel: st.sel, pop });
            s += Iso.pill(st.sel * 1.25 + 0.5, 0.55, 1.25, `mem[${st.sel}] = ${st.mem[st.sel]}`, 'acc', 60);
            paint(api, Iso.svg(s, 40, 600, 380));
          };
          onClick(api, id => { st.sel = +id; draw(+id); api.refresh(); });
          draw();
        },
        code: cw(st => ({ title: 'Reading a house', lines: ['<span class="c">// C: memory is an array of bytes</span>', `<span class="k">unsigned char</span> x = mem[<span class="n">${st.sel}</span>];`, '', `<span class="c">// TINY-8</span>`, `<span class="k">LDA</span> ${st.sel}        <span class="c">; A ← mem[${st.sel}] = ${st.mem[st.sel]}</span>`], hl: [1, 4] })),
        panel: st => ({ title: 'House ' + st.sel, rows: [{ k: 'Address', v: st.sel }, { k: 'Value', v: st.mem[st.sel], hl: true }, { k: 'Binary', v: bin(st.mem[st.sel]) }, { k: 'As a letter', v: st.mem[st.sel] >= 32 && st.mem[st.sel] < 127 ? String.fromCharCode(st.mem[st.sel]).replace('<', '&lt;') : '—' }],
          foot: 'A laptop with 16 GB of RAM has about <b>17 billion</b> houses.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Reading and writing', tag: 'Play',
        body: `<p>The CPU talks to RAM over two sets of wires. It puts an address on the <b>address bus</b>; the byte travels on the <b>data bus</b>: from RAM for a <b>read</b>, to RAM for a <b>write</b>.</p>
               <p>Pick an address and a value, then read and write.</p>`,
        note: ['Remember TINY-8?', '<code>LDA a</code> is a read and <code>STA a</code> is a write. Every load and store your programs do is this little conversation.'],
        scene(api) {
          const st = api.st; const T = [];
          const draw = pop => {
            Iso.reset(26);
            const x0 = 4, cx = x0 + st.addr * 1.25 + 0.5;
            let s = Iso.box(-3.6, -0.6, -0.35, x0 + 16 * 1.25 + 4, 5.2, 0.35, { cls: 'board' });
            s += Iso.line([[0, 3.0, 0.05], [cx, 3.0, 0.05], [cx, 1.1, 0.05]], 'wire' + (st.phase === 1 ? ' live' : ''));
            s += Iso.line([[0, 4.0, 0.05], [cx + 0.25, 4.0, 0.05], [cx + 0.25, 1.1, 0.05]], 'wire' + (st.phase === 2 ? ' live' : ''));
            s += Iso.box(-3, 0.8, 0, 2.6, 2.8, 1.6, { cls: 'plain', extra: Iso.textL(-1.7, 3.6, 0.8, 'CPU', 'big', 18) });
            for (let a = 0; a < 16; a++) {
              const x = x0 + a * 1.25, sel = a === st.addr, h = sel ? 1.2 : 0.9;
              s += Iso.box(x, 0, 0, 1, 1.1, h, { cls: sel && st.phase ? 'on' : sel ? 'click' : 'plain click', id: a, extra: Iso.textL(x + 0.5, 1.1, h / 2, a, '', 11) });
            }
            s += Iso.pill(x0 + 4, 3.0, 0, 'address bus: ' + st.addr, st.phase === 1 ? 'on' : 'soft');
            s += Iso.pill(x0 + 13, 4.0, 0, 'data bus: ' + (st.phase === 2 ? (st.op === 'read' ? st.mem[st.addr] : st.val) : '–'), st.phase === 2 ? 'on' : 'soft');
            s += Iso.pill(-1.7, 2.2, 1.6, 'A = ' + st.A, 'acc', 40);
            s += Iso.pill(cx, 0.55, 1.2, 'mem[' + st.addr + '] = ' + st.mem[st.addr], st.phase === 2 ? 'on' : '', 46);
            paint(api, Iso.svg(s, 30, 620, 400));
          };
          const go = op => {
            T.forEach(clearTimeout); st.op = op; st.phase = 1; draw(); api.refresh();
            T.push(setTimeout(() => { st.phase = 2; if (op === 'write') st.mem[st.addr] = st.val; draw(); api.refresh(); }, 650));
            T.push(setTimeout(() => { if (op === 'read') st.A = st.mem[st.addr]; st.phase = 0; draw(); api.refresh(); }, 1400));
          };
          const o = api.overlay(`<span class="slider">address <input type="range" min="0" max="15" value="${st.addr}" data-k="addr"><b>${st.addr}</b></span><span class="slider">value <input type="range" min="0" max="255" value="${st.val}" data-k="val"><b>${st.val}</b></span><button class="sbtn pri" data-op="read">READ</button><button class="sbtn" data-op="write">WRITE</button>`, 'bottom');
          o.querySelectorAll('input').forEach(i => i.oninput = () => { st[i.dataset.k] = +i.value; i.nextElementSibling.textContent = i.value; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) go(b.dataset.op); });
          onClick(api, id => { st.addr = +id; const i = o.querySelector('[data-k=addr]'); i.value = id; i.nextElementSibling.textContent = id; draw(); api.refresh(); });
          api.onLeave(() => T.forEach(clearTimeout));
          st.phase = 0; draw();
        },
        code: cw(st => ({ title: st.op === 'write' ? 'A write' : 'A read', lines: st.op === 'write' ? ['<span class="c">; STA: CPU → RAM</span>', `address bus ← <span class="n">${st.addr}</span>`, `data bus    ← <span class="n">${st.val}</span>`, `mem[${st.addr}]    ← data bus`] : ['<span class="c">; LDA: RAM → CPU</span>', `address bus ← <span class="n">${st.addr}</span>`, `data bus    ← mem[${st.addr}]`, `A           ← data bus`], hl: st.phase === 1 ? [1] : st.phase === 2 ? [2, 3] : [] })),
        panel: st => ({ title: 'Bus traffic', rows: [{ k: 'Operation', v: st.op || '–' }, { k: 'Address', v: st.addr }, { k: 'mem[' + st.addr + ']', v: st.mem[st.addr], hl: st.op === 'write' }, { k: 'Register A', v: st.A, hl: st.op === 'read' }], foot: 'Tip: click a house to set the address.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'How many houses?', tag: 'Concept',
        body: `<p>The address bus has a fixed number of wires, and each wire is one bit. With <b>n</b> address bits there are <b>2ⁿ</b> addresses, so the bus width decides the <b>most memory</b> a CPU can reach.</p>
               <p>That's why 32-bit computers topped out at <b>4 GB</b>. Drag the slider.</p>`,
        note: ['Real story', 'By the late 2000s, PCs with 32-bit Windows could not use more than about 3–4 GB, however much RAM you installed. The move to 64-bit fixed it.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30);
            const n = st.bits, shown = Math.min(n, 16);
            let s = Iso.box(-0.6, -0.6, -0.35, 16 * 1.15 + 0.7, 2.2, 0.35, { cls: 'board' });
            for (let k = 0; k < 16; k++) s += k < shown ? Iso.box(k * 1.15, 0, 0, 0.9, 0.9, 0.9, { cls: 'on' + (k === shown - 1 ? ' pop' : ''), extra: Iso.textL(k * 1.15 + 0.45, 0.9, 0.45, 'A' + (n - 1 - k), '', 10) }) : Iso.box(k * 1.15, 0, 0, 0.9, 0.9, 0.2, { cls: 'ghost' });
            if (n > 16) s += Iso.pill(16 * 1.15 - 1.2, 2.9, -0.35, `+ ${n - 16} more wires`, 'soft');
            s += Iso.pill(8 * 1.15, 0.45, 1, `${n} wires → 2^${n} = ${human(2 ** n)}`, 'acc', 80);
            paint(api, Iso.svg(s, 40, 600, 360));
          };
          const o = api.overlay(`<span class="slider">address bits <input type="range" min="4" max="64" value="${st.bits}" data-b style="width:240px"><b>${st.bits}</b></span>`, 'bottom');
          const inp = o.querySelector('[data-b]');
          inp.oninput = () => { st.bits = +inp.value; inp.nextElementSibling.textContent = st.bits; draw(); api.refresh(); const m = MILESTONES.find(x => x[0] === st.bits); if (m) api.toast(`${m[1]}: ${m[2]}`); };
          draw();
        },
        code: cw(st => ({ title: 'The rule', lines: ['max_bytes = <span class="n">2</span> ** address_bits', '', `<span class="n">2</span> ** <span class="n">${st.bits}</span> = <span class="n">${(2n ** BigInt(st.bits)).toLocaleString('en-US')}</span> bytes`, `        = <span class="n">${human(2 ** st.bits)}</span>`], hl: [2, 3] })),
        panel: st => ({ title: 'Address bus history', rows: MILESTONES.map(([b, sz, who]) => ({ k: b + ' bits', sub: who, v: sz, hl: st.bits === b })) }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The leaky bucket', tag: 'Play',
        body: `<p>Each bit of RAM (<b>DRAM</b>) is one <b>transistor</b> and one tiny <b>capacitor</b>, a bucket of electrons. Full = 1, empty = 0.</p>
               <p>But the buckets <b>leak</b>. Below the red line, a 1 reads as 0. So the memory controller <b>refreshes</b> every row: read it, then write it back full. Turn refresh off and watch.</p>`,
        note: ['Real numbers', 'The DDR standards require every row to be refreshed at least every <b>64 ms</b>, over and over, even while your computer sleeps. (The leak here is sped up.)'],
        scene(api) {
          const st = api.st; let last = performance.now(), sinceRef = 0;
          const RATE = [0.010, 0.013, 0.009, 0.012, 0.011, 0.014, 0.0105, 0.0125];
          const draw = () => {
            Iso.reset(32); const H = 2.4;
            let s = Iso.box(-0.6, -0.6, -0.35, 8 * 1.6 + 0.6, 3.4, 0.35, { cls: 'board' });
            st.cells.forEach((c, k) => {
              const x = k * 1.6, read = c.q >= 0.5 ? 1 : 0, bad = c.b && !read;
              if (c.q > 0.01) s += Iso.box(x + 0.1, 0.1, 0, 0.8, 0.8, H * c.q, { cls: bad ? '' : 'on' });
              s += Iso.box(x, 0, 0, 1, 1, H, { cls: 'ram-glass' });
              s += Iso.box(x, 1.5, 0, 1.0, 0.7, 0.45, { cls: 'plain', extra: Iso.textL(x + 0.5, 2.2, 0.22, 'T', '', 10) });
              s += Iso.pill(x + 0.5, 0.5, H, (bad ? '✗ ' : '') + read, bad ? 'soft' : read ? 'on' : 'soft', 22);
            });
            const a = Iso.P(-0.3, 1.0, H / 2), b = Iso.P(8 * 1.6, 1.0, H / 2);
            s += `<line class="ram-thr" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><text class="ram-thrt" x="${b[0] + 6}" y="${b[1] + 4}">reads as 1 above</text>`;
            paint(api, Iso.svg(s, 40, 620, 400));
          };
          const tick = () => {
            const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
            st.t += dt * 50;  // simulated ms (sped-up leak)
            st.cells.forEach((c, k) => { c.q = Math.max(0, c.q - RATE[k] * c.q * dt * 50 * 0.6); });
            if (st.refresh) { sinceRef += dt * 50; if (sinceRef >= 64) { sinceRef = 0; refresh(false); } }
            if (!st.lost && st.cells.some(c => c.b && c.q < 0.5)) { st.lost = true; api.toast('💥 A 1 leaked into a 0: <b>data lost!</b>'); }
            draw(); api.refresh();
          };
          const refresh = loud => { st.cells.forEach(c => { const r = c.q >= 0.5 ? 1 : 0; c.q = r; c.b = c.b && r; }); if (loud) api.toast('Refreshed: every surviving 1 topped up'); };
          const timer = setInterval(tick, 80); api.onLeave(() => clearInterval(timer));
          const o = api.overlay(`<button class="sbtn ${st.refresh ? 'pri' : ''}" data-r="tog">Auto-refresh: ${st.refresh ? 'ON' : 'OFF'}</button><button class="sbtn" data-r="now">Refresh now</button><button class="sbtn" data-r="write">Rewrite 10110010</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('[data-r]'); if (!b) return;
            if (b.dataset.r === 'tog') { st.refresh = !st.refresh; b.textContent = 'Auto-refresh: ' + (st.refresh ? 'ON' : 'OFF'); b.classList.toggle('pri', st.refresh); }
            if (b.dataset.r === 'now') refresh(true);
            if (b.dataset.r === 'write') { st.cells = [1, 0, 1, 1, 0, 0, 1, 0].map(b => ({ b, q: b })); st.lost = false; }
            draw(); api.refresh();
          });
          draw();
        },
        code: cw(st => ({ title: 'Memory controller (pseudocode)', lines: ['<span class="k">every</span> <span class="n">64</span> ms:', '    <span class="k">for</span> row <span class="k">in</span> all_rows:', '        bits = sense(row)     <span class="c"># read: above half = 1</span>', '        write(row, bits)      <span class="c"># top the 1s back up</span>', '', `<span class="c"># auto-refresh: ${st.refresh ? 'on' : 'OFF'}</span>`], hl: st.refresh ? [0, 1, 2, 3] : [5] })),
        panel: st => ({ title: 'The 8 cells', rows: [{ k: 'Written', v: '10110010' }, { k: 'Reads now', v: st.cells.map(c => c.q >= 0.5 ? 1 : 0).join(''), hl: st.lost }, { k: 'Simulated time', v: Math.floor(st.t) + ' ms' }, { k: 'Refresh', v: st.refresh ? 'every 64 ms' : 'off' }], foot: 'That\'s the "D" in DRAM: <b>dynamic</b>, because it must be constantly refreshed. Caches use SRAM (6 transistors, no leak).' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Rows and columns', tag: 'Concept',
        body: `<p>The cells sit in a grid. An address is split in two: the high bits pick a <b>row</b>, the low bits a <b>column</b>.</p>
               <p>Opening a row copies it into the <b>row buffer</b>; then the column picks one byte out. If the next byte is in the <b>same row</b>, it's much faster. Click cells, or try +1.</p>`,
        note: ['Commands', 'Real DDR chips get exactly these commands: <code>ACT</code> (open a row), <code>RD</code>/<code>WR</code> (pick a column) and <code>PRE</code> (close the row).'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(28); const items = [], r0 = st.open, c0 = st.ra & 7;
            let s = Iso.box(-0.5, -0.5, -0.35, 8 * 1.15 + 0.4, 8 * 1.15 + 2.4, 0.35, { cls: 'board' });
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) items.push({ x: c * 1.15, y: r * 1.15, r, c });
            items.forEach(it => {
              const a = it.r * 8 + it.c, sel = a === st.ra, row = it.r === r0;
              s += `<g style="--tint:#4f86e8">` + Iso.box(it.x, it.y, 0, 0.9, 0.9, sel ? 0.9 : row ? 0.55 : 0.3, { cls: 'click ' + (sel ? 'on pop' : row ? 'tint' : 'plain'), id: a }) + '</g>';
            });
            for (let c = 0; c < 8; c++) s += `<g style="--tint:#4f86e8">` + Iso.box(c * 1.15, 8 * 1.15 + 0.5, 0, 0.9, 0.9, 0.5, { cls: r0 >= 0 ? (c === c0 ? 'on' : 'tint') : 'ghost', extra: r0 >= 0 ? Iso.textL(c * 1.15 + 0.45, 8 * 1.15 + 1.4, 0.25, 'c' + c, '', 9) : '' }) + '</g>';
            s += Iso.pill(8 * 1.15 + 1.6, 8 * 1.15 + 1.6, 0, 'row buffer' + (r0 >= 0 ? ' (row ' + r0 + ')' : ': empty'), 'soft');
            if (st.ra >= 0) s += Iso.pill((st.ra & 7) * 1.15 + 0.45, (st.ra >> 3) * 1.15 + 0.45, 0.9, `addr ${st.ra}: row ${st.ra >> 3}, col ${st.ra & 7}`, st.rkind === 'hit' ? 'acc' : 'on', 60);
            paint(api, Iso.svg(s, 36, 600, 420));
          };
          const access = a => {
            const r = a >> 3; st.rkind = st.open === r ? 'hit' : st.open < 0 ? 'empty' : 'miss'; st.open = r; st.ra = a; draw(); api.refresh();
            if (st.rkind === 'hit' && !st.sawHit) { st.sawHit = true; api.toast('Row hit: the row was already open. <b>3× faster</b>'); }
          };
          onClick(api, id => access(+id));
          const o = api.overlay(`<button class="sbtn pri" data-x="next">Next address (+1)</button><button class="sbtn" data-x="rand">Random address</button><button class="sbtn" data-x="close">Close row</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x;
            if (x === 'next') access((st.ra + 1) & 63); else if (x === 'rand') access(Math.floor(Math.random() * 64)); else { st.open = -1; st.rkind = ''; draw(); api.refresh(); } });
          draw();
        },
        code: cw(st => { const a = Math.max(0, st.ra), k = st.rkind; return { title: 'Splitting the address', lines: [`addr = <span class="n">${a}</span> = ${bin(a, 6)}`, `row  = addr >> <span class="n">3</span> = ${bin(a >> 3, 3)} = <span class="n">${a >> 3}</span>`, `col  = addr & <span class="n">7</span>  = ${bin(a & 7, 3)} = <span class="n">${a & 7}</span>`, '', '<span class="c">; commands sent to the chip:</span>', k === 'miss' ? '<span class="k">PRE</span>  <span class="k">ACT</span> row  <span class="k">RD</span> col   <span class="c">; ~42 ns</span>' : k === 'empty' ? '<span class="k">ACT</span> row  <span class="k">RD</span> col        <span class="c">; ~28 ns</span>' : k === 'hit' ? '<span class="k">RD</span> col                <span class="c">; ~14 ns</span>' : '<span class="c">; click a cell</span>'], hl: [1, 2, 5] }; }),
        panel: st => ({ title: 'Last access', rows: [{ k: 'Kind', v: st.rkind === 'hit' ? 'row hit' : st.rkind === 'miss' ? 'row miss' : st.rkind === 'empty' ? 'row closed' : '–', hl: st.rkind === 'hit' }, { k: 'Row hit', sub: 'just read', v: '≈ 14 ns' }, { k: 'Row closed', sub: 'open + read', v: '≈ 28 ns' }, { k: 'Row miss', sub: 'close + open + read', v: '≈ 42 ns' }], foot: 'Typical DDR4 timings. Reading bytes in order stays in one row: one of many reasons sequential access is fast.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Bytes, words & endianness', tag: 'Deep dive',
        body: `<p>A 32-bit number needs <b>4 bytes</b>, so it fills 4 houses in a row. But which end goes first? <b>Little-endian</b> CPUs (x86, most ARM) store the <b>lowest</b> byte at the lowest address; <b>big-endian</b> stores the highest first.</p>
               <p>Type a hex number and flip the order.</p>`,
        note: ['Fun origin', 'The names come from <i>Gulliver\'s Travels</i>, where two nations war over which end to crack a boiled egg. Danny Cohen borrowed them in a 1980 paper. Internet protocols send numbers big-endian ("network byte order").'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(34);
            const v = parseInt(st.hexv || '0', 16) >>> 0, bytes = [24, 16, 8, 0].map(s => (v >>> s) & 255);   // most significant first
            const order = st.little ? [3, 2, 1, 0] : [0, 1, 2, 3];
            let s = Iso.box(-0.6, -0.6, -0.35, 4 * 1.8 + 0.8, 5.6, 0.35, { cls: 'board' });
            bytes.forEach((b, k) => s += `<g style="--tint:${BYTE_C[k]}">` + Iso.box(k * 1.8, 0, 0.2, 1.5, 1.2, 0.9, { cls: 'tint', extra: Iso.textL(k * 1.8 + 0.75, 1.2, 0.65, hex2(b), '', 14) }) + '</g>');
            order.forEach((bi, k) => s += `<g style="--tint:${BYTE_C[bi]}">` + Iso.box(k * 1.8, 3.2, 0, 1.5, 1.2, 0.9, { cls: 'tint pop', extra: Iso.textL(k * 1.8 + 0.75, 4.4, 0.45, hex2(bytes[bi]), '', 14) }) + '</g>');
            [0, 1, 2, 3].forEach(k => s += Iso.pill(k * 1.8 + 0.75, 5.6, -0.35, '@' + (100 + k), 'soft'));
            s += Iso.pill(3.4, 0.6, 1.1, 'register: 0x' + st.hexv.toUpperCase().padStart(8, '0'), 'acc', 40);
            s += Iso.pill(9.2, 3.8, 0.5, st.little ? 'little-endian' : 'big-endian', 'on');
            paint(api, Iso.svg(s, 40, 600, 400));
          };
          const o = api.overlay(`<input class="sinput" data-h maxlength="8" value="${st.hexv}" style="width:170px" autocomplete="off"><button class="sbtn ${st.little ? 'pri' : ''}" data-e="1">Little-endian</button><button class="sbtn ${st.little ? '' : 'pri'}" data-e="0">Big-endian</button>`, 'bottom');
          const inp = o.querySelector('[data-h]');
          inp.oninput = () => { st.hexv = (inp.value.replace(/[^0-9a-f]/gi, '') || '0').slice(0, 8); draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; st.little = b.dataset.e === '1'; o.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: cw(st => { const v = parseInt(st.hexv || '0', 16) >>> 0, b0 = st.little ? v & 255 : v >>> 24; return { title: 'Peek at the bytes (C)', lines: [`<span class="k">uint32_t</span> x = <span class="n">0x${st.hexv.toUpperCase().padStart(8, '0')}</span>;`, '<span class="k">unsigned char</span> *p = (<span class="k">unsigned char</span> *)&x;', `printf(<span class="s">"%02X"</span>, p[<span class="n">0</span>]);   <span class="c">// ${st.little ? 'x86/ARM' : 'big-endian'}: ${hex2(b0)}</span>`, '', '<span class="c">// network order: htonl() swaps to big-endian</span>'], hl: [2] }; }),
        panel: st => { const v = parseInt(st.hexv || '0', 16) >>> 0, bytes = [24, 16, 8, 0].map(s => (v >>> s) & 255), order = st.little ? [3, 2, 1, 0] : [0, 1, 2, 3];
          return { title: 'Memory at 100–103', rows: order.map((bi, k) => ({ k: 'address ' + (100 + k), sub: bi === 3 ? 'lowest byte' : bi === 0 ? 'highest byte' : '', v: '0x' + hex2(bytes[bi]), hl: k === 0 })), foot: 'A <b>word</b> is the CPU\'s natural size: 4 bytes on 32-bit CPUs, 8 on 64-bit.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: '100 ns is forever', tag: 'Big idea',
        body: `<p>Fetching from RAM takes about <b>100 nanoseconds</b>. Sounds instant, but a 4 GHz CPU ticks every 0.25 ns: that's <b>400 cycles</b> of waiting, time for over a thousand instructions.</p>
               <p>Send a load to RAM and count the cycles while it travels.</p>`,
        note: ['Scale', 'In 100 ns light travels only about <b>30 metres</b>. Memory is slow mostly because of the work inside the DRAM chip, not the distance.'],
        scene(api) {
          const st = api.st; let timer = null, t0 = 0;
          const DUR = 2600;
          const draw = () => {
            Iso.reset(30); const f = st.trip, cyc = Math.round(f * 100 * st.ghz);
            let s = Iso.box(-0.6, -0.6, -0.35, 15.4, 4.4, 0.35, { cls: 'board' });
            s += Iso.line([[2.6, 1.6, 0.1], [11, 1.6, 0.1]], 'wire' + (f > 0 && f < 1 ? ' live' : ''));
            s += Iso.box(0, 0.2, 0, 2.6, 2.8, 1.6, { cls: f > 0 && f < 1 ? 'plain' : 'on', extra: Iso.textL(1.3, 3.0, 0.8, 'CPU', 'big', 18) });
            s += Iso.box(11, 0, 0, 3.4, 3.2, 0.9, { cls: 'plain', extra: Iso.textL(12.7, 3.2, 0.45, 'RAM', 'big', 16) });
            if (f > 0 && f < 1) { const p = f < 0.5 ? f * 2 : 2 - f * 2, x = 2.8 + p * 7.8; s += Iso.box(x, 1.25, 0.15, 0.7, 0.7, 0.7, { cls: 'on' }); }
            s += Iso.pill(1.3, 1.6, 1.6, f > 0 && f < 1 ? `waiting… ${cyc} cycles` : f >= 1 ? `${cyc} cycles wasted` : 'ready', f > 0 && f < 1 ? 'blink' : f >= 1 ? 'on' : 'acc', 50);
            s += Iso.pill(6.8, 1.6, 0.1, f > 0 && f < 1 ? (f < 0.5 ? 'address →' : '← data') : '~100 ns round trip', 'soft', 40);
            paint(api, Iso.svg(s, 40, 620, 380));
          };
          const go = () => { clearInterval(timer); t0 = performance.now(); timer = setInterval(() => { st.trip = Math.min(1, (performance.now() - t0) / DUR); draw(); api.refresh(); if (st.trip >= 1) { clearInterval(timer); api.toast(`${Math.round(100 * st.ghz)} cycles for one byte. Next lesson: <b>caches</b>`); } }, 50); };
          const o = api.overlay(`<button class="sbtn pri" data-go>▶ Load from RAM</button><span class="slider">clock <input type="range" min="1" max="5" step="0.5" value="${st.ghz}" data-g><b>${st.ghz} GHz</b></span>`, 'bottom');
          o.querySelector('[data-go]').onclick = go;
          const g = o.querySelector('[data-g]'); g.oninput = () => { st.ghz = +g.value; g.nextElementSibling.textContent = st.ghz + ' GHz'; draw(); api.refresh(); };
          api.onLeave(() => clearInterval(timer));
          st.trip = 0; draw();
        },
        code: cw(st => ({ title: 'The arithmetic', lines: [`clock   = <span class="n">${st.ghz}</span> GHz  → one cycle = <span class="n">${(1 / st.ghz).toFixed(2)}</span> ns`, 'RAM     = <span class="n">100</span> ns', `cycles  = 100 × ${st.ghz} = <span class="n">${Math.round(100 * st.ghz)}</span>`, '', '<span class="c">; meanwhile a modern core could have run</span>', `<span class="c">; ~${Math.round(100 * st.ghz * 3)} instructions (at ~3 per cycle)</span>`], hl: [2] })),
        panel: st => ({ title: 'The wait', rows: [{ k: 'Clock', v: st.ghz + ' GHz' }, { k: 'RAM latency', v: '≈ 100 ns' }, { k: 'Cycles lost', v: Math.round(100 * st.ghz), hl: true }, { k: 'Progress', v: Math.round(st.trip * 100) + '%' }] }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>RAM is a giant numbered street of leaky buckets, read by row and column. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'How much memory can a 32-bit address reach?', o: ['32 bytes', '4 MB', '4 GB', '16 EB'], a: 2, why: '2³² = 4,294,967,296 bytes = 4 GB.' },
          { q: 'Why must DRAM be refreshed?', o: ['To erase old data', 'Its capacitors leak charge', 'To cool it down', 'To make it faster'], a: 1, why: 'Each bit is a tiny leaking capacitor, topped up every 64 ms.' },
          { q: 'A little-endian CPU stores 0x12345678. Which byte is at the lowest address?', o: ['0x12', '0x34', '0x56', '0x78'], a: 3, why: 'Little-endian puts the least significant byte first.' },
        ],
        scene(api) { Iso.reset(30); api.svg(Iso.svg(street(INIT, { sel: 0 }) + Iso.pill(0.5, 0.55, 1.25, 'address 0', 'acc', 50), 40, 600, 360)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Address', sub: 'one byte per house', v: 'mem[a]' }, { k: 'Bus width', sub: '2ⁿ addresses', v: '32-bit = 4 GB' }, { k: 'DRAM', sub: 'capacitor + transistor', v: 'refresh 64 ms' }, { k: 'Endianness', sub: 'byte order', v: 'x86: little' }, { k: 'Latency', sub: 'one RAM access', v: '≈ 100 ns' }],
          foot: 'Next up: <b>caches</b>, the small fast memories that hide those 100 ns.' }),
      },
    ],
  });
})();
