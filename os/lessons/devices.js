// OS course · Devices, Drivers & Interrupts
(() => {
  if (!document.getElementById('dv-css')) {
    const css = document.createElement('style'); css.id = 'dv-css';
    css.textContent = `svg .dv-t{fill:var(--ink);font:600 12px var(--sans)} svg .dv-b{fill:var(--ink);font:800 14px var(--sans)} svg .dv-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .dv-s{fill:var(--ink2);font:600 11px var(--mono)} svg .dv-m{fill:var(--ink);font:700 12px var(--mono)} svg .dv-w{fill:#fff;font:700 12px var(--mono)} svg .dv-wb{fill:#fff;font:800 15px var(--sans)}
      svg .dv-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .dv-r.alt{fill:var(--panel2)} svg .dv-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .dv-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .dv-r.full{fill:var(--accent);stroke:var(--accent)} svg .dv-r.hot{fill:var(--on);stroke:var(--on)}
      svg .dv-r.bad{fill:var(--bad);stroke:var(--bad)} svg .dv-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .dv-r.grey{fill:var(--ink3);stroke:var(--ink3)}
      svg .dv-r.spin{fill:url(#dv-spin);stroke:var(--bad)} svg .dv-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none}
      svg .dv-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .dv-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:dv-flow .5s linear infinite}
      svg .dv-l.thin{stroke-width:1;stroke:var(--line)} svg .dv-l.dash{stroke-dasharray:5 4}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .dv-r{stroke:var(--accent);stroke-width:2.5}
      @keyframes dv-flow{to{stroke-dashoffset:-14}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="dv-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
    <pattern id="dv-spin" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" style="fill:color-mix(in srgb,var(--bad) 25%,var(--panel))"/><line x1="0" y1="0" x2="0" y2="6" style="stroke:var(--bad);stroke-width:2"/></pattern></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="dv-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'dv-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="dv-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const hex = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, '0');

  // ---------- step 2 model: polling vs interrupts vs DMA ----------
  const NW = 8;
  function ioPlan(d) {
    const P = { poll: [], intr: [], dma: [] }; let t = 0;
    for (let i = 0; i < NW; i++) { P.poll.push(['dev', t, t + d, 'dev'], ['cpu', t, t + d, 'spin'], ['cpu', t + d, t + d + 1, 'io']); t += d + 1; } P.poll.end = t; P.poll.busy = t;
    t = 0;
    for (let i = 0; i < NW; i++) { P.intr.push(['dev', t, t + d, 'dev'], ['cpu', t, t + d, 'free'], ['cpu', t + d, t + d + 2, 'io']); t += d + 2; } P.intr.end = t; P.intr.busy = 2 * NW;
    P.dma.push(['cpu', 0, 1, 'io']); for (let i = 0; i < NW; i++) P.dma.push(['dev', 1 + i * d, 1 + (i + 1) * d, 'dev']);
    P.dma.push(['cpu', 1, 1 + NW * d, 'free'], ['cpu', 1 + NW * d, 3 + NW * d, 'io']); P.dma.end = 3 + NW * d; P.dma.busy = 3;
    return P;
  }
  const free = (p, end) => Math.max(0, Math.round(100 * (end - p.busy) / end));

  // ---------- step 4 devices ----------
  const DEV = {
    null: { n: '/dev/null', t: 'c', mm: '1, 3', perm: 'crw-rw-rw-', drv: 'mem driver (null)', hw: 'no hardware at all',
      read: ['read(fd, buf, 16)', 'returns 0  → end of file, always'], write: ['write(fd, "hi", 2)', 'returns 2  → bytes accepted, then thrown away'], ioctl: ['ioctl(fd, TIOCGWINSZ, &ws)', '-1 ENOTTY  → not a terminal'] },
    zero: { n: '/dev/zero', t: 'c', mm: '1, 5', perm: 'crw-rw-rw-', drv: 'mem driver (zero)', hw: 'no hardware at all',
      read: ['read(fd, buf, 16)', '00 00 00 00 00 00 00 00 …  (endless zeros)'], write: ['write(fd, "hi", 2)', 'returns 2  → discarded'], ioctl: ['ioctl(fd, TIOCGWINSZ, &ws)', '-1 ENOTTY'] },
    urandom: { n: '/dev/urandom', t: 'c', mm: '1, 9', perm: 'crw-rw-rw-', drv: 'random driver', hw: 'CPU RNG + interrupt timing noise',
      read: ['read(fd, buf, 8)', () => Array.from({ length: 8 }, () => hex(Math.random() * 256 | 0)).join(' ')], write: ['write(fd, "hi", 2)', 'returns 2  → mixed into the entropy pool'], ioctl: ['ioctl(fd, RNDGETENTCNT, &n)', 'n = 256  (bits of entropy)'] },
    tty: { n: '/dev/tty', t: 'c', mm: '5, 0', perm: 'crw-rw-rw-', drv: 'tty layer + line discipline', hw: 'your terminal window',
      read: ['read(fd, buf, 64)', 'blocks until Enter… "hello\\n" (6 bytes)'], write: ['write(fd, "hi\\n", 3)', '"hi" appears on your screen'], ioctl: ['ioctl(fd, TIOCGWINSZ, &ws)', 'ws.ws_row = 40, ws.ws_col = 120'] },
    sda: { n: '/dev/sda', t: 'b', mm: '8, 0', perm: 'brw-rw----', drv: 'sd (SCSI disk) driver', hw: 'SATA disk, 512-byte sectors',
      read: ['pread(fd, buf, 512, 0)', 'sector 0 … last bytes: 55 AA  (boot signature)'], write: ['write(fd, buf, 512)', '-1 EACCES  → only root / group disk'], ioctl: ['ioctl(fd, BLKGETSIZE64, &sz)', 'sz = 512110190592 bytes (512 GB)'] },
  };

  // ---------- step 5: disk scheduling ----------
  function schedule(alg, head, reqs) {
    const q = reqs.slice(), out = [];
    if (alg === 'FCFS') return q.map(c => ({ c, svc: true }));
    if (alg === 'SSTF') { let h = head; while (q.length) { let bi = 0; q.forEach((c, i) => { if (Math.abs(c - h) < Math.abs(q[bi] - h)) bi = i; }); h = q.splice(bi, 1)[0]; out.push({ c: h, svc: true }); } return out; }
    const up = q.filter(c => c >= head).sort((a, b) => a - b), dn = q.filter(c => c < head).sort((a, b) => b - a);
    up.forEach(c => out.push({ c, svc: true }));
    if (alg === 'SCAN') { if (dn.length) { if (!up.length || up[up.length - 1] !== 199) out.push({ c: 199 }); dn.forEach(c => out.push({ c, svc: true })); } }
    if (alg === 'C-SCAN') { if (dn.length) { out.push({ c: 199 }, { c: 0, jump: true }); dn.slice().reverse().forEach(c => out.push({ c, svc: true })); } }
    if (alg === 'LOOK') dn.forEach(c => out.push({ c, svc: true }));
    return out;
  }
  const seekLen = (head, path) => { let h = head, d = 0; path.forEach(p => { d += Math.abs(p.c - h); h = p.c; }); return d; };
  const CLASSIC = [98, 183, 37, 122, 14, 124, 65, 67];

  Course.register({
    id: 'devices',
    state: () => ({
      io: { mode: 'port', term: '', lsr: 1, ph: null, ch: '', sent: 0 },
      d: 6, ioT: -1,
      th: 'split', keyLat: null, keyMax: 0,
      dev: 'tty', op: null, out: '',
      alg: 'SSTF', reqs: CLASSIC.slice(), head: 53, run: null,
      ur: { sq: [], cq: [], fly: [], sys: 0, done: 0, poll: false, n: 0 },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Registers on the bus', tag: 'Concept',
        body: `<p>The kernel talks to a device by reading and writing its <b>registers</b>: a status register ("are you ready?") and a data register ("here's a byte").</p>
               <p>On x86 they can live in a separate <b>port I/O</b> space (<code>in</code>/<code>out</code> instructions) or be <b>memory-mapped</b>: ordinary loads and stores to special addresses. Type something and send it to the serial port.</p>`,
        note: ['Recap', 'The CPU only ever reads and writes numbers at addresses. A "device" is just hardware that answers at some of those addresses.'],
        scene(api) {
          const st = api.st, io = st.io; let timer = null, queue = '', t0 = 0;
          const PH = [['poll', 550], ['write', 550], ['shift', 450]];
          const draw = () => {
            const port = io.mode === 'port';
            let s = '';
            // address space bar
            s += T(340, 28, port ? 'I/O PORT SPACE · 64 K ports · separate from memory' : 'PHYSICAL ADDRESS SPACE · the device sits among RAM', 'dv-s');
            const segs = port ? [['0x60 kbd', 1], ['0x70 RTC', 1], ['0x3F8 COM1', 1.4, 1], ['0xCF8 PCI', 1], ['…', 1]] : [['RAM 0–3 GB', 2.2], ['0xFE001000 UART', 1.8, 1], ['0xFEE00000 APIC', 1.6], ['RAM ≥ 4 GB', 1.6]];
            const tot = segs.reduce((a, x) => a + x[1], 0); let x = 40;
            segs.forEach(([lab, w, me]) => { const ww = w / tot * 600; s += R(x, 38, ww - 4, 34, me ? 'hot' : 'alt', 6) + T(x + ww / 2 - 2, 60, lab, me ? 'dv-m' : 'dv-s'); x += ww; });
            s += `<path d="M ${port ? 285 : 300} 74 L 560 108" class="dv-l dash"/>`;
            // CPU
            s += R(30, 140, 140, 110, 'dark', 12) + T(100, 190, 'CPU', 'dv-wb') + T(100, 212, port ? 'out dx, al' : 'mov [rdi], eax', 'dv-w');
            // bus
            s += L(170, 195, 470, 195, io.ph ? 'live' : '') + T(320, 186, port ? 'I/O bus cycle' : 'memory bus cycle', 'dv-s');
            // device
            s += R(470, 108, 190, 190, '', 12) + T(565, 130, 'UART (serial port)', 'dv-b');
            const off = port ? ['0x3F8', '0x3FD'] : ['+0x00', '+0x14'];
            s += R(488, 145, 154, 38, io.ph === 'write' ? 'on' : 'alt', 7) + T(498, 160, 'DATA (THR) ' + off[0], 'dv-s', 'start') + T(565, 177, io.ch && io.ph !== 'poll' ? `'${esc(io.ch)}' = 0x${hex(io.ch.charCodeAt(0))}` : '—', 'dv-m');
            s += R(488, 195, 154, 56, io.ph === 'poll' ? 'on' : 'alt', 7) + T(498, 210, 'STATUS (LSR) ' + off[1], 'dv-s', 'start');
            for (let b = 7; b >= 0; b--) { const v = b === 5 ? io.lsr : (b === 6 ? io.lsr : 0), xx = 497 + (7 - b) * 18; s += R(xx, 218, 15, 22, b === 5 ? (v ? 'full' : 'bad') : 'alt', 3) + T(xx + 7.5, 234, v, b === 5 ? 'dv-w' : 'dv-s'); }
            s += T(565, 268, 'bit 5 = ready for a byte', 'dv-s');
            s += L(565, 298, 565, 320, io.ph === 'shift' ? 'live' : '', 'marker-end="url(#dv-ar)"');
            // packet
            if (io.ph) {
              const f = Math.min(1, (performance.now() - t0) / PH.find(p => p[0] === io.ph)[1]);
              if (io.ph === 'poll') { const xx = f < .5 ? 175 + f * 2 * 290 : 465 - (f - .5) * 2 * 290; s += R(xx - 22, 183, 44, 24, f < .5 ? 'dark' : 'full', 12) + T(xx, 199, f < .5 ? 'read' : 'bit5=1', 'dv-w'); }
              if (io.ph === 'write') { const xx = 175 + f * 290; s += R(xx - 18, 183, 36, 24, 'hot', 12) + T(xx, 199, esc(io.ch), 'dv-m'); }
            }
            // terminal
            s += R(30, 324, 630, 64, 'dark', 10) + T(46, 343, 'serial console (the other end of the wire)', 'dv-s', 'start', 'style="fill:#9a9a9a"');
            s += T(46, 372, esc(io.term.slice(-46)) + (Math.floor(performance.now() / 500) % 2 ? '▌' : ' '), 'dv-wb', 'start', 'style="font-family:var(--mono)"');
            api.svg(SVG(690, 400, s));
          };
          const stepOne = () => {
            if (!io.ph) { if (!queue.length) { clearInterval(timer); timer = null; draw(); return; } io.ch = queue[0]; queue = queue.slice(1); io.ph = 'poll'; t0 = performance.now(); api.refresh(); }
            const k = PH.findIndex(p => p[0] === io.ph);
            if (performance.now() - t0 > PH[k][1]) {
              if (io.ph === 'write') io.lsr = 0;
              if (io.ph === 'shift') { io.term += io.ch; io.lsr = 1; io.sent++; }
              io.ph = k < 2 ? PH[k + 1][0] : null; t0 = performance.now(); api.refresh();
            }
            draw();
          };
          const o = api.overlay(`<button class="sbtn ${io.mode === 'port' ? 'pri' : ''}" data-m="port">Port I/O</button><button class="sbtn ${io.mode === 'mmio' ? 'pri' : ''}" data-m="mmio">Memory-mapped</button>
            <input class="sinput" id="dv-in" maxlength="14" value="Hi kernel!" style="width:170px;font-size:16px"><button class="sbtn pri" data-go>Send ▶</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { io.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); }
            if (b.dataset.go !== undefined) { queue += o.querySelector('#dv-in').value || '?'; io.term += io.term ? ' ' : ''; if (!timer) timer = setInterval(stepOne, 30); }
          });
          const blink = setInterval(() => { if (!timer) draw(); }, 500);
          api.onLeave(() => { clearInterval(timer); clearInterval(blink); io.ph = null; io.lsr = 1; });
          draw();
        },
        code: st => st.io.mode === 'port'
          ? { title: 'Port I/O (x86, legacy COM1)', lines: [C('// Linux style: outb(value, port)'), K('#define') + ' COM1 ' + N('0x3F8'), C('// LSR (port base+5) bit 5: ready?'), K('while') + ' (!(inb(COM1 + ' + N('5') + ') &amp; ' + N('0x20') + '))', '    cpu_relax();', 'outb(c, COM1);       ' + C('// out dx, al')], hl: st.io.ph === 'poll' ? [3] : st.io.ph ? [5] : [] }
          : { title: 'Memory-mapped I/O', lines: [C('// map the registers into kernel space'), 'base = ioremap(' + N('0xFE001000') + ', ' + N('0x1000') + ');', '', K('while') + ' (!(readl(base + ' + N('0x14') + ') &amp; ' + N('0x20') + '))', '    cpu_relax();', 'writel(c, base + ' + N('0x00') + ');  ' + C('// a store')], hl: st.io.ph === 'poll' ? [3] : st.io.ph ? [5] : [1] },
        panel: st => ({ title: 'Live state', rows: [{ k: 'Mode', v: st.io.mode === 'port' ? 'port I/O' : 'MMIO' }, { k: 'Phase', v: st.io.ph || 'idle', hl: !!st.io.ph }, { k: 'LSR bit 5', sub: 'ready?', v: st.io.lsr }, { k: 'Bytes sent', v: st.io.sent }],
          foot: 'On Linux, <code>cat /proc/ioports</code> and <code>cat /proc/iomem</code> list who owns which addresses.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Polling, interrupts, DMA', tag: 'Play',
        body: `<p>Read 8 words from a device. <b>Polling</b>: the CPU spins asking "done yet?". <b>Interrupts</b>: the device taps the CPU when each word is ready, and the CPU does other work meanwhile. <b>DMA</b>: the device copies everything into RAM itself and interrupts once.</p>
               <p>Run the race, then make the device very fast.</p>`,
        note: ['Surprise', 'For very fast devices polling wins on latency: the interrupt overhead costs more than the wait. Linux NICs switch to polling under load (NAPI), and fast NVMe setups can poll too.'],
        scene(api) {
          const st = api.st; let raf = null, t0 = 0;
          const draw = (now = Infinity) => {
            const P = ioPlan(st.d), max = Math.max(P.poll.end, P.intr.end, P.dma.end), X0 = 130, W = 530, X = t => X0 + t / max * W;
            let s = T(X0, 22, 'time →', 'dv-s', 'start') + T(X0 + W, 22, max + ' ticks', 'dv-s', 'end');
            [['poll', 'Polling'], ['intr', 'Interrupts'], ['dma', 'DMA']].forEach(([k, name], gi) => {
              const y = 40 + gi * 112, p = P[k];
              s += T(20, y + 30, name, 'dv-b', 'start') + T(20, y + 48, 'device', 'dv-s', 'start') + T(20, y + 80, 'CPU', 'dv-s', 'start');
              s += R(X0, y + 34, W, 22, 'alt', 4) + R(X0, y + 64, W, 30, 'alt', 4);
              p.forEach(([row, a, b, kind]) => {
                if (a >= now) return; const bb = Math.min(b, now);
                const yy = row === 'dev' ? y + 36 : y + 66, hh = row === 'dev' ? 18 : 26;
                const cls = kind === 'dev' ? 'grey' : kind === 'spin' ? 'spin' : kind === 'io' ? 'hot' : 'soft';
                s += R(X(a) + 0.5, yy, Math.max(1, X(bb) - X(a) - 1), hh, cls, 3);
              });
              if (now >= p.end) { s += R(X(p.end), y + 64, X0 + W - X(p.end), 30, 'soft', 3); s += L(X(p.end), y + 28, X(p.end), y + 98, '', 'style="stroke:var(--ink);stroke-width:2"'); s += T(X(p.end) + (X(p.end) > 560 ? -6 : 6), y + 22, `done · CPU free ${free(p, p.end)}%`, 'dv-m', X(p.end) > 560 ? 'end' : 'start'); }
            });
            if (now < max) s += L(X(now), 34, X(now), 380, '', 'style="stroke:var(--accent);stroke-width:2"');
            const lg = [['grey', 'device busy'], ['spin', 'CPU spinning'], ['hot', 'CPU doing I/O'], ['soft', 'CPU free']];
            lg.forEach(([c, t], i) => { s += R(40 + i * 160, 380, 16, 14, c, 3) + T(62 + i * 160, 392, t, 'dv-s', 'start'); });
            api.svg(SVG(690, 404, s));
          };
          const run = () => {
            cancelAnimationFrame(raf); const P = ioPlan(st.d), max = Math.max(P.poll.end, P.intr.end, P.dma.end); t0 = performance.now();
            const fr = () => { const now = (performance.now() - t0) / 3200 * max; draw(now); if (now < max) raf = requestAnimationFrame(fr); else { st.ioT = 1; api.refresh(); } };
            fr();
          };
          const o = api.overlay(`<button class="sbtn pri" data-r>▶ Race</button><span class="slider">device time per word <input type="range" min="1" max="14" value="${st.d}" id="dv-d"> <b id="dv-dv">${st.d}</b></span>`, 'bottom');
          o.querySelector('[data-r]').onclick = run;
          o.querySelector('#dv-d').oninput = e => { st.d = +e.target.value; o.querySelector('#dv-dv').textContent = st.d; cancelAnimationFrame(raf); draw(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          run();
        },
        code: st => ({ title: 'Three ways to wait', lines: [C('// polling: burn the CPU'), K('while') + ' (!(readl(dev + STATUS) &amp; READY)) ;', 'buf[i] = readl(dev + DATA);', '', C('// interrupts: sleep, get woken per word'), 'request_irq(irq, handler, ' + N('0') + ', ' + S('"dev"') + ', d);', '', C('// DMA: hand the device a RAM address'), 'a = dma_map_single(d, buf, n, DMA_FROM_DEVICE);', 'writel(a, dev + DMA_ADDR);', 'writel(GO, dev + CTRL);'], hl: [] }),
        panel: st => { const P = ioPlan(st.d); return { title: `8 words · ${st.d} ticks each`, rows: [['Polling', P.poll], ['Interrupts', P.intr], ['DMA', P.dma]].map(([k, p]) => ({ k, sub: 'done at ' + p.end, v: free(p, p.end) + '% free', hl: p.end === Math.min(P.poll.end, P.intr.end, P.dma.end) })), foot: 'Each interrupt costs 2 ticks of CPU (enter, handle, return). Highlight = finished first.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Top half, bottom half', tag: 'Concept',
        body: `<p>While a <b>hard IRQ</b> handler runs, that CPU won't take other interrupts. So Linux splits the work: a tiny <b>top half</b> acknowledges the device and queues the rest; the <b>bottom half</b> (softirq, NAPI) does the heavy lifting later, with interrupts back on.</p>
               <p>Send a packet burst, then press a key during it. Compare both designs.</p>`,
        note: ['Real numbers', '<code>cat /proc/interrupts</code> shows per-CPU counts for every IRQ line. <code>ksoftirqd/N</code> threads in <code>top</code> are bottom halves that got too busy.'],
        scene(api) {
          const st = api.st, W = 64; let t = 0, cur = null, soft = 0; const pend = [], sched = [], hist = [], marks = [], lat = [];
          const tick = () => {
            sched.filter(e => e.at === t).forEach(e => pend.push(e));
            let state = 'user';
            if (!cur && pend.length) { const e = pend.shift(); if (e.type === 'key') { lat.push({ at: e.at, go: t }); st.keyLat = t - e.at; st.keyMax = Math.max(st.keyMax, st.keyLat); api.refresh(); } cur = { type: e.type, left: e.type === 'key' ? 1 : st.th === 'split' ? 1 : 5 }; }
            if (cur) { state = 'hard-' + cur.type; if (--cur.left === 0) { if (cur.type === 'nic' && st.th === 'split') soft += 4; cur = null; } }
            else if (soft > 0) { soft--; state = 'soft'; }
            hist[t] = state; t++; draw();
          };
          const draw = () => {
            const t0 = Math.max(0, t - W), X0 = 70, cw = 590 / W, X = k => X0 + (k - t0) * cw;
            let s = T(345, 26, st.th === 'split' ? 'SPLIT: top half (1 tick) + softirq bottom half' : 'ALL IN THE HARD IRQ HANDLER (5 ticks, IRQs off)', 'dv-b');
            s += T(20, 92, 'events', 'dv-s', 'start') + T(20, 152, 'CPU 0', 'dv-s', 'start');
            s += R(X0, 70, 590, 34, 'alt', 6) + R(X0, 128, 590, 40, 'alt', 6);
            for (let k = t0; k < t; k++) { const h = hist[k], cls = h === 'user' ? 'soft' : h === 'soft' ? 'hot' : 'bad'; s += R(X(k) + 0.3, 130, cw - 0.6, 36, cls, 1); }
            sched.forEach(e => { if (e.at >= t0 && e.at < t) s += T(X(e.at) + cw / 2, e.type === 'key' ? 98 : 88, e.type === 'key' ? '⌨' : '▼', 'dv-m', 'middle', e.type === 'key' ? 'style="fill:var(--accent);font-size:15px"' : 'style="fill:var(--bad)"'); });
            lat.forEach(l => { if (l.go >= t0 && l.go - l.at > 0) { s += L(X(l.at) + cw / 2, 112, X(l.go) + cw / 2, 112, '', 'marker-end="url(#dv-ar)" style="stroke:var(--accent);stroke-width:2"'); s += T((X(l.at) + X(l.go)) / 2 + cw / 2, 124, 'key waits ' + (l.go - l.at), 'dv-s'); } });
            s += L(X(t), 64, X(t), 174, '', 'style="stroke:var(--ink);stroke-width:1.5"');
            const lg = [['soft', 'your program'], ['bad', 'hard IRQ (interrupts off)'], ['hot', 'bottom half (softirq)']];
            lg.forEach(([c, tx], i) => { s += R(70 + i * 200, 192, 16, 14, c, 3) + T(92 + i * 200, 204, tx, 'dv-s', 'start'); });
            // stack picture
            const busy = hist[t - 1] || 'user';
            s += R(70, 232, 590, 150, '', 12);
            [['user program', busy === 'user', 'soft'], ['softirq / NAPI poll', busy === 'soft', 'hot'], ['hard IRQ handler', busy.startsWith('hard'), 'bad']].forEach(([n, on, c], i) => {
              s += R(100 + i * 190, 262, 160, 70, on ? c : 'alt', 10) + T(180 + i * 190, 302, n, on && c !== 'soft' ? 'dv-wb' : 'dv-b');
            });
            s += T(365, 358, busy === 'user' ? 'CPU is running your program' : busy === 'soft' ? 'processing packets, interrupts enabled' : busy === 'hard-key' ? 'keyboard handler: grab the scancode' : 'NIC hard IRQ: other interrupts must wait', 'dv-t');
            api.svg(SVG(690, 392, s));
          };
          const timer = setInterval(tick, 110); api.onLeave(() => clearInterval(timer));
          const burst = () => [0, 1, 2, 3].forEach(k => sched.push({ type: 'nic', at: t + k }));
          sched.push({ type: 'nic', at: 4 }, { type: 'nic', at: 5 }, { type: 'nic', at: 6 }, { type: 'key', at: 8 });
          const o = api.overlay(`<button class="sbtn" data-a="burst">▼ Packet burst</button><button class="sbtn" data-a="key">⌨ Press a key</button><button class="sbtn ${st.th === 'mono' ? 'pri' : ''}" data-a="mono">All in handler</button><button class="sbtn ${st.th === 'split' ? 'pri' : ''}" data-a="split">Top + bottom half</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'burst') burst();
            if (a === 'key') sched.push({ type: 'key', at: t });
            if (a === 'mono' || a === 'split') { st.th = a; st.keyMax = 0; o.querySelectorAll('[data-a=mono],[data-a=split]').forEach(x => x.classList.toggle('pri', x.dataset.a === a)); burst(); sched.push({ type: 'key', at: t + 2 }); api.refresh(); }
          });
          draw();
        },
        code: st => ({ title: 'A split NIC driver (simplified)', lines: [K('static') + ' irqreturn_t nic_irq(' + K('int') + ' irq, ' + K('void') + ' *d)', '{   ' + C('// top half: tiny'), '    ack_device_irq(d);', '    napi_schedule(&amp;priv->napi);', '    ' + K('return') + ' IRQ_HANDLED;', '}', K('int') + ' nic_poll(' + K('struct') + ' napi_struct *n, ' + K('int') + ' budget)', '{   ' + C('// bottom half: softirq, IRQs on'), '    done = process_rx_ring(n, budget);', '    ' + K('if') + ' (done &lt; budget)', '        napi_complete_done(n, done);', '    ' + K('return') + ' done;', '}'], hl: st.th === 'split' ? [2, 3, 9] : [] }),
        panel: st => ({ title: 'Keyboard latency', rows: [{ k: 'Design', v: st.th === 'split' ? 'top + bottom' : 'all in handler' }, { k: 'Last key waited', v: st.keyLat == null ? '–' : st.keyLat + ' ticks', hl: true }, { k: 'Worst so far', v: st.keyMax + ' ticks' }], foot: 'A long hard-IRQ handler delays every other interrupt on that CPU.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Drivers and /dev', tag: 'Play',
        body: `<p>Devices appear as files in <b>/dev</b>. A <b>character device</b> is a stream of bytes (terminal, random numbers); a <b>block device</b> is an array of fixed-size blocks you can seek in (disks). The <b>major number</b> picks the driver.</p>
               <p>Pick a device, then call <code>read</code>, <code>write</code> or the catch-all <code>ioctl</code>.</p>`,
        note: ['ioctl', '"I/O control" is the escape hatch for anything that isn\'t read or write: terminal size, disk size, ejecting a CD. Each driver defines its own request codes.'],
        scene(api) {
          const st = api.st; let raf = null, t0 = 0;
          const draw = (f = -1) => {
            const D = DEV[st.dev];
            let s = T(20, 26, '$ ls -l /dev   (click one)', 'dv-s', 'start');
            Object.entries(DEV).forEach(([k, d], i) => {
              const y = 38 + i * 46, me = k === st.dev;
              s += `<g data-id="${k}">` + R(20, y, 250, 38, me ? 'on' : '', 8) + T(32, y + 16, d.perm, 'dv-s', 'start') + T(130, y + 16, d.mm, 'dv-s', 'start') + T(32, y + 31, d.n, 'dv-m', 'start') + T(258, y + 31, d.t === 'c' ? 'char' : 'block', 'dv-s', 'end') + `</g>`;
            });
            const layers = ['process', 'system call: ' + (st.op || 'read/write/ioctl'), 'VFS → major ' + D.mm.split(',')[0], D.t === 'b' ? 'block layer + I/O scheduler' : 'char device table', D.drv, D.hw];
            layers.forEach((l, i) => {
              const y = 34 + i * 52, lit = f >= 0 && Math.abs(f * 2 * (layers.length - 1) - (f < .5 ? i : 2 * (layers.length - 1) - i) ) < 0.01 + 0;
              const pos = f < 0 ? -1 : f < .5 ? f * 2 * (layers.length - 1) : (1 - f) * 2 * (layers.length - 1);
              const on = f >= 0 && Math.round(pos) === i;
              s += R(300, y, 370, 40, on ? 'on' : i === 0 ? 'dark' : i === 5 ? 'acc' : 'alt', 8) + T(485, y + 25, esc(l), i === 0 && !on ? 'dv-wb' : 'dv-t');
              if (i < layers.length - 1) s += L(485, y + 40, 485, y + 52, '', 'marker-end="url(#dv-ar)"');
            });
            s += R(20, 340, 650, 50, 'dark', 10);
            s += T(34, 360, st.op ? esc(D[st.op][0]) : 'pick an operation below', 'dv-s', 'start', 'style="fill:#aaa"');
            s += T(34, 380, f >= 0 && f < 1 ? '…' : esc(st.out || ''), 'dv-w', 'start');
            api.svg(SVG(690, 400, s));
          };
          const go = op => {
            st.op = op; cancelAnimationFrame(raf); t0 = performance.now(); api.refresh();
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / 1400); if (f >= 1) { const r = DEV[st.dev][op][1]; st.out = typeof r === 'function' ? r() : r; draw(); api.refresh(); return; } draw(f); raf = requestAnimationFrame(fr); };
            fr();
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.dev = g.dataset.id; st.op = null; st.out = ''; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-o="read">read()</button><button class="sbtn" data-o="write">write()</button><button class="sbtn" data-o="ioctl">ioctl()</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) go(b.dataset.o); });
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => { const D = DEV[st.dev]; return { title: 'From C', lines: [K('int') + ' fd = open(' + S('"' + D.n + '"') + ', O_RDWR);', K('char') + ' buf[' + N('512') + '];', K('struct') + ' winsize ws; uint64_t sz;', '', esc(D.read[0]) + ';', esc(D.write[0]) + ';', esc(D.ioctl[0]) + ';'], hl: st.op ? [{ read: 4, write: 5, ioctl: 6 }[st.op]] : [0] }; },
        panel: st => { const D = DEV[st.dev]; return { title: D.n, rows: [{ k: 'Type', v: D.t === 'c' ? 'character' : 'block', hl: true }, { k: 'Major, minor', v: D.mm }, { k: 'Driver', v: D.drv.split(' ')[0] }, { k: 'Backed by', v: D.hw.length > 22 ? D.hw.slice(0, 20) + '…' : D.hw }], foot: 'In <code>ls -l</code>, the first letter is <b>c</b> or <b>b</b>, and "8, 0" replaces the file size.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The elevator algorithm', tag: 'Play',
        body: `<p>A hard disk's head must physically <b>seek</b> to a cylinder, which takes milliseconds. Serving requests in arrival order zig-zags wildly. Smarter <b>I/O schedulers</b> reorder the queue.</p>
               <p><b>SCAN</b> works like a lift: sweep one way serving everything, then come back. Click the track to add requests and compare algorithms.</p>`,
        note: ['Linux today', '<code>cat /sys/block/sda/queue/scheduler</code> → <code>[mq-deadline] kyber bfq none</code>. NVMe SSDs have no head to move, so they usually use <b>none</b>.'],
        scene(api) {
          const st = api.st; let raf = null;
          const X = c => 40 + c * 3;
          const draw = (p = null) => {
            const path = schedule(st.alg, st.head, st.reqs), n = path.length, Y0 = 92, dy = Math.min(32, 270 / Math.max(1, n));
            let s = T(40, 26, st.alg + ' · head starts at ' + st.head + ' · click the track to add a request', 'dv-s', 'start');
            s += `<g data-id="track">` + R(30, 40, 630, 36, 'alt', 8) + `</g>`;
            for (let c = 0; c <= 200; c += 50) s += T(X(Math.min(c, 199)), 90 + n * dy + 22, c === 200 ? 199 : c, 'dv-s') + L(X(Math.min(c, 199)), 80, X(Math.min(c, 199)), Y0 + n * dy + 4, 'thin');
            // path
            const pts = [[X(st.head), Y0]].concat(path.map((q, i) => [X(q.c), Y0 + (i + 1) * dy]));
            let done = n; let hx = X(st.head), hy = Y0;
            if (p != null) {
              const segs = pts.slice(1).map((q, i) => Math.abs(q[0] - pts[i][0]) + 1), tot = segs.reduce((a, b) => a + b, 0); let d = p * tot; done = 0;
              while (done < segs.length && d > segs[done]) { d -= segs[done]; done++; }
              if (done < segs.length) { const a = pts[done], b = pts[done + 1], f = d / segs[done]; hx = a[0] + (b[0] - a[0]) * f; hy = a[1] + (b[1] - a[1]) * f; } else { hx = pts[n][0]; hy = pts[n][1]; }
            } else { hx = pts[n][0]; hy = pts[n][1]; }
            const shown = pts.slice(0, done + 1).concat(p != null && done < n ? [[hx, hy]] : []);
            s += `<polyline points="${shown.map(q => q.join(',')).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linejoin:round"/>`;
            path.forEach((q, i) => { if (i < done) s += `<circle cx="${pts[i + 1][0]}" cy="${pts[i + 1][1]}" r="${q.svc ? 4.5 : 3}" style="fill:${q.svc ? 'var(--accent)' : 'var(--ink3)'}"/>`; });
            const servedSet = new Set(path.slice(0, done).filter(q => q.svc).map(q => q.c));
            st.reqs.forEach(c => { const sv = servedSet.has(c); s += R(X(c) - 13, 46, 26, 24, sv ? 'acc' : 'hot', 6) + T(X(c), 62, c, 'dv-m', 'middle', 'style="font-size:10px;pointer-events:none"'); });
            s += `<circle cx="${hx}" cy="${p != null ? hy : 58}" r="8" style="fill:var(--ink)"/>`;
            if (p == null) s += `<circle cx="${X(st.head)}" cy="58" r="7" style="fill:var(--ink)"/>` + T(X(st.head), 36, 'head', 'dv-s');
            const tot = seekLen(st.head, path);
            s += T(660, 90 + n * dy + 44, `total head movement: ${tot} cylinders`, 'dv-b', 'end');
            api.svg(SVG(690, 90 + n * dy + 56, s));
          };
          const run = () => { cancelAnimationFrame(raf); const t0 = performance.now(); const fr = () => { const p = Math.min(1, (performance.now() - t0) / 3000); draw(p); if (p < 1) raf = requestAnimationFrame(fr); else api.refresh(); }; fr(); };
          api.stage.addEventListener('click', e => {
            if (!e.target.closest('[data-id=track]')) return; const svg = api.stage.querySelector('svg'), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
            const c = Math.max(0, Math.min(199, Math.round((pt.matrixTransform(svg.getScreenCTM().inverse()).x - 40) / 3)));
            if (st.reqs.includes(c)) return; if (st.reqs.length >= 14) st.reqs.shift(); st.reqs.push(c); cancelAnimationFrame(raf); draw(); api.refresh();
          });
          const o = api.overlay(['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK'].map(a => `<button class="sbtn ${st.alg === a ? 'pri' : ''}" data-a="${a}">${a}</button>`).join('') + `<button class="sbtn" data-x="rnd">🎲</button><button class="sbtn" data-x="cls">Classic</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a) { st.alg = b.dataset.a; o.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('pri', x === b)); run(); api.refresh(); }
            if (b.dataset.x === 'rnd') { st.reqs = Array.from({ length: 9 }, () => Math.random() * 200 | 0).filter((v, i, a) => a.indexOf(v) === i); run(); api.refresh(); }
            if (b.dataset.x === 'cls') { st.reqs = CLASSIC.slice(); run(); api.refresh(); }
          });
          api.onLeave(() => cancelAnimationFrame(raf));
          run();
        },
        code: st => { const path = schedule(st.alg, st.head, st.reqs); return { title: 'Service order', lines: [C('// queue (arrival order)'), st.reqs.join(', '), '', C('// ' + st.alg + ' serves them as'), path.map(q => q.svc ? q.c : `<span class="c">${q.jump ? '↩0' : q.c}</span>`).join(' → '), '', C('// seek distance: ') + N(seekLen(st.head, path))], hl: [4] }; },
        panel: st => ({ title: 'Head movement', rows: ['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK'].map(a => ({ k: a, sub: { FCFS: 'arrival order', SSTF: 'nearest first', SCAN: 'lift, to the end', 'C-SCAN': 'one way, wrap', LOOK: 'lift, turn early' }[a], v: seekLen(st.head, schedule(a, st.head, st.reqs)), hl: a === st.alg })), foot: 'SSTF is short but can <b>starve</b> far-away requests. SCAN-style sweeps bound the wait.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: io_uring', tag: 'Deep dive',
        body: `<p>Classic <code>read()</code> is one system call per I/O, and it blocks. <b>io_uring</b> (Linux 5.1, 2019) shares two ring buffers between your program and the kernel: you drop requests into the <b>submission queue</b>, the kernel posts results into the <b>completion queue</b>.</p>
               <p>Queue several reads, submit them with <b>one</b> syscall, and watch them finish out of order.</p>`,
        note: ['SQPOLL', 'With <code>IORING_SETUP_SQPOLL</code> a kernel thread watches the ring, so a busy program can do I/O with <b>zero</b> system calls.'],
        scene(api) {
          const st = api.st, u = st.ur; const files = ['a.log', 'b.db', 'c.jpg', 'd.mp4', 'e.txt', 'f.idx'];
          const ring = (cx, cy, items, label, sub) => {
            let s = `<circle cx="${cx}" cy="${cy}" r="78" style="fill:none;stroke:var(--line);stroke-width:14"/>`;
            for (let k = 0; k < 8; k++) {
              const a = -Math.PI / 2 + k * Math.PI / 4, x = cx + 78 * Math.cos(a), y = cy + 78 * Math.sin(a), it = items[k];
              s += R(x - 26, y - 13, 52, 26, it ? (it.res ? 'full' : 'hot') : '', 7) + (it ? T(x, y + 4, it.f, it.res ? 'dv-w' : 'dv-m', 'middle', 'style="font-size:10px"') : '');
            }
            return s + T(cx, cy - 4, label, 'dv-b') + T(cx, cy + 14, sub, 'dv-s');
          };
          const draw = () => {
            let s = R(10, 10, 670, 108, 'alt', 12) + T(24, 32, 'USER SPACE · your program', 'dv-s', 'start') + T(24, 412, 'KERNEL', 'dv-s', 'start');
            s += L(10, 250, 680, 250, 'dash thin', 'style="stroke:var(--ink3)"') + T(345, 240, 'shared', 'dv-s') + T(345, 266, 'memory', 'dv-s') + T(24, 244, 'user ↑', 'dv-s', 'start') + T(24, 264, 'kernel ↓', 'dv-s', 'start');
            s += ring(190, 250, u.sq.slice(0, 8).concat(Array(8).fill(null)).slice(0, 8), 'SQ', `${u.sq.length} waiting`);
            s += ring(500, 250, u.cq.slice(0, 8).concat(Array(8).fill(null)).slice(0, 8), 'CQ', `${u.cq.length} ready`);
            s += T(190, 142, 'you write requests (SQEs) ↓', 'dv-t') + T(500, 142, '↑ you read results (CQEs)', 'dv-t');
            s += R(250, 32, 190, 50, 'dark', 10) + T(345, 54, 'app', 'dv-wb') + T(345, 72, `syscalls so far: ${u.sys}`, 'dv-w');
            // in flight
            s += T(345, 362, u.poll ? 'SQPOLL kernel thread grabs requests by itself' : 'in flight (device working)', 'dv-s');
            u.fly.forEach((f, i) => { const x = 210 + (i % 5) * 56, y = 372 + Math.floor(i / 5) * 24; s += R(x, y, 50, 20, 'alt', 5) + R(x, y, 50 * f.p / f.dur, 20, 'soft', 5) + T(x + 25, y + 14, f.f, 'dv-m', 'middle', 'style="font-size:10px"'); });
            api.svg(SVG(690, 424, s));
          };
          const submit = (sys) => { if (!u.sq.length) return; if (sys) u.sys++; u.sq.splice(0).forEach(r => u.fly.push({ f: r.f, p: 0, dur: 8 + Math.random() * 22 | 0 })); };
          const tick = () => {
            if (u.poll) submit(false);
            let ch = false;
            u.fly.forEach(f => f.p++); u.fly = u.fly.filter(f => { if (f.p >= f.dur) { if (u.cq.length < 8) { u.cq.push({ f: f.f, res: 1 }); ch = true; return false; } f.p = f.dur; } return true; });
            draw(); if (ch) api.refresh();
          };
          const timer = setInterval(tick, 100); api.onLeave(() => clearInterval(timer));
          const o = api.overlay(`<button class="sbtn" data-a="q">+ Queue a read</button><button class="sbtn pri" data-a="s">Submit (1 syscall)</button><button class="sbtn" data-a="r">Reap results</button><button class="sbtn ${u.poll ? 'pri' : ''}" data-a="p">SQPOLL: ${u.poll ? 'on' : 'off'}</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'q') { if (u.sq.length >= 8) return api.toast('SQ is full: submit first'); u.sq.push({ f: files[u.n++ % files.length] }); }
            if (a === 's') { if (!u.sq.length) api.toast('Nothing queued'); submit(!u.poll); }
            if (a === 'r') { u.done += u.cq.length; if (u.cq.length) api.toast(`Reaped ${u.cq.length} results with <b>0</b> syscalls`); u.cq = []; }
            if (a === 'p') { u.poll = !u.poll; e.target.textContent = 'SQPOLL: ' + (u.poll ? 'on' : 'off'); e.target.classList.toggle('pri', u.poll); }
            draw(); api.refresh();
          });
          if (!u.sq.length && !u.fly.length && !u.cq.length) { u.sq.push({ f: 'a.log' }, { f: 'b.db' }, { f: 'c.jpg' }); u.n = 3; }
          draw();
        },
        code: st => ({ title: 'liburing', lines: [K('struct') + ' io_uring ring;', 'io_uring_queue_init(' + N('8') + ', &amp;ring, ' + N('0') + ');', '', K('for') + ' (i = ' + N('0') + '; i &lt; n; i++) { ' + C('// no syscalls'), '  sqe = io_uring_get_sqe(&amp;ring);', '  io_uring_prep_read(sqe, fd[i], buf[i],', '                     ' + N('4096') + ', ' + N('0') + ');', '}', 'io_uring_submit(&amp;ring); ' + C('// 1 syscall'), '', 'io_uring_wait_cqe(&amp;ring, &amp;cqe);', C('// cqe->res = bytes read'), 'io_uring_cqe_seen(&amp;ring, cqe);'], hl: st.ur.cq.length ? [10, 11, 12] : st.ur.fly.length ? [8] : [4, 5, 6] }),
        panel: st => { const u = st.ur, total = u.done + u.cq.length; return { title: 'Counting system calls', rows: [{ k: 'Reads completed', v: total }, { k: 'io_uring syscalls', v: u.sys, hl: true }, { k: 'Plain read() would need', v: total + u.fly.length }, { k: 'In flight', v: u.fly.length }], foot: 'Databases and high-speed servers use io_uring to keep thousands of I/Os in flight.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Registers, interrupts, DMA, drivers, schedulers, rings: that's the whole path from <code>read()</code> to the hardware. Click a part to recall its job. Next up: the <b>file systems</b> built on top of block devices.</p>`,
        quiz: [
          { q: 'Why does Linux split interrupt handling into a top half and a bottom half?', o: ['To use two CPUs', 'To keep the time with interrupts disabled short', 'Because devices send two signals', 'To save memory'], a: 1, why: 'The top half acks quickly; the heavy work runs later with interrupts enabled.' },
          { q: 'Which lets a device copy data into RAM without the CPU moving each word?', o: ['Polling', 'Port I/O', 'DMA', 'ioctl'], a: 2, why: 'Direct Memory Access: the CPU only sets it up and handles one completion interrupt.' },
          { q: '<code>brw-rw---- 8, 0 /dev/sda</code>: what is "8"?', o: ['The file size', 'The major number, which picks the driver', 'The number of partitions', 'The user id'], a: 1, why: 'Major 8 is the SCSI disk (sd) driver; minor 0 is the whole first disk.' },
        ],
        scene(api) {
          const st = api.st; st.pick = st.pick || null;
          const parts = { cpu: 'CPU: talks to device registers', ram: 'RAM: DMA writes land here', disk: 'disk: block device, seeks', nic: 'NIC: interrupts, NAPI polling' };
          const draw = () => {
            Iso.reset(34); let s = Iso.box(-0.6, -0.6, -0.4, 12.2, 7.2, 0.4, { cls: 'board' });
            const live = st.pick && st.pick !== 'cpu';
            s += Iso.line([[2.6, 1.3, 0.05], [5.2, 1.3, 0.05]], 'wire' + (live ? ' live' : ''));
            s += Iso.line([[1.3, 2.6, 0.05], [1.3, 4.4, 0.05], [8, 4.4, 0.05]], 'wire' + (live ? ' live' : ''));
            const B = [['cpu', 0, 0, 2.6, 2.6, 1, 'CPU'], ['ram', 5.2, 0, 4.4, 2.2, 0.7, 'RAM'], ['disk', 8, 3.4, 2.4, 2.2, 1.2, 'DISK'], ['nic', 4.4, 3.8, 1.8, 1.6, 0.8, 'NIC']];
            B.sort((a, b) => (a[1] + a[2]) - (b[1] + b[2])).forEach(([id, x, y, w, d, h, lab]) => s += Iso.box(x, y, 0, w, d, h, { cls: 'click' + (st.pick === id ? ' on' : ''), id, extra: Iso.textL(x + w / 2, y + d, h / 2, lab, 'big', 13) }));
            if (st.pick) { const b = B.find(q => q[0] === st.pick); s += Iso.pill(b[1] + b[3] / 2, b[2] + b[4] / 2, b[5], parts[st.pick], 'acc', 120); }
            api.svg(Iso.svg(s, 40, 560, 380));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.pick = g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'MMIO / port I/O', sub: 'registers at addresses', v: 'outb' }, { k: 'DMA', sub: 'device copies to RAM', v: '1 IRQ' }, { k: 'Top / bottom half', sub: 'short IRQs', v: 'NAPI' }, { k: 'Char vs block', sub: '/dev + major', v: 'c / b' }, { k: 'io_uring', sub: 'shared rings', v: 'SQ/CQ' }] }),
      },
    ],
  });
})();
