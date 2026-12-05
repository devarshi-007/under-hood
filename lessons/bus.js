// Lesson · Buses & Devices
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .bus-t{fill:var(--ink);font:700 13px var(--mono)} svg .bus-m{fill:var(--ink2);font:600 11px var(--mono)}
    svg .bus-h{fill:var(--ink);font:800 15px var(--sans)} svg .bus-s{fill:var(--ink2);font:700 10.5px var(--sans);letter-spacing:.1em}
    svg .bus-w{fill:#fff;font:700 13px var(--mono)}
    svg .bus-c{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .bus-c.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg .bus-c.acc{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
    svg .bus-c.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
    svg .bus-c.dark{fill:var(--face-l);stroke:var(--stroke)} svg .bus-c.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
    svg polyline.bus-l{fill:none;stroke:var(--ink3);stroke-width:3;stroke-linecap:round}
    svg polyline.bus-l.live{stroke:var(--on);stroke-dasharray:8 6;animation:flow .5s linear infinite}
    svg polyline.bus-l.dat.live{stroke:#4d8dff} svg polyline.bus-l.ctl.live{stroke:var(--bad)}
    svg .bus-wire{stroke:var(--ink3);stroke-width:2.5;fill:none} svg .bus-wire.live{stroke:var(--on);stroke-dasharray:8 6;animation:flow .5s linear infinite;stroke-width:3}
    svg .bus-pk{fill:var(--accent)} svg .bus-pk2{fill:#4d8dff} svg .bus-bad{fill:var(--bad)}
    svg .bus-flash{animation:blink .5s 3}`;
  document.head.appendChild(css);

  // the engine gives top overlays the class "top", which collides with the header bar style; drop it
  const ovl = (api, html, pos) => { const o = api.overlay(html, pos); o.classList.remove("top"); return o; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); });
  function paint(api, s) {
    const old = api.stage.querySelector('svg.scene');
    if (!old) { api.svg(s); return; }
    const t = document.createElement('div'); t.innerHTML = s; const n = t.firstElementChild;
    old.setAttribute('viewBox', n.getAttribute('viewBox')); old.innerHTML = n.innerHTML;
  }
  const flat = (api, inner, w = 720, h = 560) => paint(api, `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`);
  const T = (x, y, s, cls = 'bus-t', a = 'middle', ex = '') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}" dominant-baseline="central" ${ex}>${s}</text>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="bus-c ${cls}" ${ex}/>`;
  const later = api => { const ids = []; api.onLeave(() => ids.forEach(clearTimeout)); return (fn, ms) => { ids.push(setTimeout(fn, ms)); }; };
  const bin = (n, w) => n.toString(2).padStart(w, '0');
  const rafLoop = (api, fn) => { let raf, last = performance.now(); const f = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); api.onLeave(() => cancelAnimationFrame(raf)); };
  const chr = v => v >= 33 && v < 127 ? String.fromCharCode(v) : v === 32 ? '␣' : '·';

  const CLK = [['100 MHz', 0.1], ['200 MHz', 0.2], ['500 MHz', 0.5], ['1 GHz', 1], ['2 GHz', 2], ['4 GHz', 4], ['8 GHz', 8], ['16 GHz', 16]];
  const SP = [150, 104, 72, 50, 34, 24, 17, 12], SKEW = [0, 11, 4, 19, 7, 14, 2, 21];
  const GEN = { 3: [8, 0.985], 4: [16, 1.969], 5: [32, 3.938] };

  Course.register({
    id: 'bus',
    state: () => ({
      b: { mem: { 5: 42, 9: 0 }, A: 0, op: null, ph: 0 },
      io: { val: 65, leds: 0, scr: '', last: null, ram9: 0 },
      clk: 2, gen: 4, lanes: 16,
      dma: { run: false, t: 0, l: 0, r: 0, gl: 0, gr: 0, irq: false },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A bus: shared wires', tag: 'Concept',
        body: `<p>The CPU and RAM are separate chips. They talk over a <b>bus</b>: a bundle of parallel wires, each carrying one bit. It has three groups: <b>address</b> lines (which cell?), <b>data</b> lines (the value) and <b>control</b> lines (read or write?).</p>
               <p>Run a TINY-8 read and write and watch the wires.</p>`,
        note: ['TINY-8 fits exactly', 'With 16 memory cells, TINY-8 needs just <b>4 address lines</b> (2⁴ = 16) and 8 data lines. A modern CPU drives dozens of address lines and a 64-bit data bus per memory channel.'],
        scene(api) {
          const st = api.st, b = st.b, at = later(api);
          const AY = [0.35, 0.65, 0.95, 1.25], DY = [...Array(8).keys()].map(k => 1.75 + k * 0.3), CY = [4.35, 4.65];
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.35, 14.4, 6.1, 0.35, { cls: 'board' });
            const rd = b.op === 'rd', wr = b.op === 'wr', addr = b.addr ?? 0, data = b.dataOn ? b.data : null;
            const ln = (y, cls, live, rev) => Iso.line(rev ? [[10.5, y, 0], [2.6, y, 0]] : [[2.6, y, 0], [10.5, y, 0]], 'bus-l ' + cls + (live ? ' live' : ''));
            AY.forEach((y, k) => s += ln(y, '', b.ph >= 1 && (addr >> (3 - k)) & 1));
            DY.forEach((y, k) => s += ln(y, 'dat', data != null && (data >> (7 - k)) & 1, rd));
            CY.forEach((y, k) => s += ln(y, 'ctl', b.ph >= 1 && ((k === 0 && rd) || (k === 1 && wr))));
            s += Iso.box(0, 0, 0, 2.6, 4.9, 1.3, { cls: 'plain', extra: Iso.textL(1.3, 4.9, 0.85, 'CPU', 'big', 18) + Iso.textL(1.3, 4.9, 0.35, 'A = ' + b.A, '', 12) });
            s += Iso.box(10.5, 0, 0, 2.6, 4.9, 1.3, { cls: 'plain', extra: Iso.textL(11.8, 4.9, 0.85, 'RAM', 'big', 18) + Iso.textL(11.8, 4.9, 0.35, `[5]=${b.mem[5]} [9]=${b.mem[9]}`, '', 11) });
            s += Iso.pill(8.6, 0.8, 0, 'ADDRESS ' + (b.ph >= 1 ? bin(addr, 4) + ' = ' + addr : '····'), b.ph >= 1 ? 'on' : 'soft');
            s += Iso.pill(6.5, 2.8, 0, 'DATA ' + (data != null ? bin(data, 8) + ' = ' + data : '········'), data != null ? 'acc' : 'soft');
            s += Iso.pill(4.4, 4.5, 0, 'CONTROL ' + (b.ph >= 1 ? (rd ? 'READ' : 'WRITE') : '—'), b.ph >= 1 ? '' : 'soft');
            api.svg(Iso.svg(s, 30));
          };
          const run = (op, a) => {
            b.op = op; b.addr = a; b.ph = 1; b.dataOn = op === 'wr'; b.data = op === 'wr' ? b.A : null; draw(); api.refresh();
            at(() => { b.ph = 2; if (op === 'rd') { b.data = b.mem[a]; b.dataOn = true; } else b.mem[a] = b.data; draw(); api.refresh(); }, 900);
            at(() => { b.ph = 3; if (op === 'rd') b.A = b.data; draw(); api.refresh(); if (op === 'rd') api.toast(`A ← ${b.A}`); else api.toast(`mem[${a}] ← ${b.data}`); }, 1800);
          };
          const o = ovl(api, `<button class="sbtn pri" id="l5">LDA 5 (read)</button><button class="sbtn" id="s9">STA 9 (write)</button><button class="sbtn" id="l9">LDA 9</button><button class="sbtn" id="inc">mem[5] + 1</button>`, 'bottom');
          o.querySelector('#l5').onclick = () => run('rd', 5);
          o.querySelector('#s9').onclick = () => run('wr', 9);
          o.querySelector('#l9').onclick = () => run('rd', 9);
          o.querySelector('#inc').onclick = () => { b.mem[5] = (b.mem[5] + 1) & 255; draw(); api.refresh(); };
          draw();
        },
        code: st => { const b = st.b, rd = b.op === 'rd'; return { title: 'One bus transaction', lines: rd ? [`LDA ${b.addr}       <span class="c">; A ← mem[${b.addr}]</span>`, `  address ← <span class="n">${bin(b.addr, 4)}</span>`, `  control ← READ`, `  data    ← <span class="n">${b.ph >= 2 ? bin(b.data, 8) : '········'}</span>&nbsp;&nbsp;<span class="c">; RAM drives it</span>`, `  A       ← data`] : b.op === 'wr' ? [`STA ${b.addr}       <span class="c">; mem[${b.addr}] ← A</span>`, `  address ← <span class="n">${bin(b.addr, 4)}</span>`, `  data    ← <span class="n">${bin(b.data, 8)}</span>&nbsp;&nbsp;<span class="c">; CPU drives it</span>`, `  control ← WRITE`, `  RAM stores it`] : ['<span class="c">; press a button to run an instruction</span>'],
          hl: b.op ? (b.ph === 1 ? (rd ? [1, 2] : [1, 2, 3]) : b.ph === 2 ? (rd ? [3] : [4]) : rd ? [4] : [4]) : [] }; },
        panel: st => ({ title: 'Bus lines', rows: [{ k: 'Address', sub: '4 wires', v: st.b.ph >= 1 ? bin(st.b.addr, 4) : '—' }, { k: 'Data', sub: '8 wires', v: st.b.dataOn ? bin(st.b.data, 8) : '—', hl: !!st.b.dataOn }, { k: 'Control', sub: 'READ / WRITE', v: st.b.ph >= 1 ? (st.b.op === 'rd' ? 'READ' : 'WRITE') : '—' }, { k: 'Register A', v: st.b.A }],
          foot: 'Only one chip may drive the data lines at a time, or the signals would fight. The control lines decide who talks.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Memory-mapped I/O', tag: 'Play',
        body: `<p>How does the CPU talk to an LED or a screen? The trick: give each device an <b>address</b> on the same bus. Writing to that address doesn't reach RAM; an <b>address decoder</b> routes it to the device instead.</p>
               <p>In TINY-8 (extended), address <b>14</b> is a row of LEDs and <b>15</b> is a character display. Type a value and store it.</p>`,
        note: ['Real machines', 'Old PCs put text-mode video memory at address <code>0xB8000</code>: write a byte there and a letter appeared on screen. Today\'s graphics cards, network cards and SSDs are still controlled through memory-mapped registers.'],
        scene(api) {
          const st = api.st, io = st.io, at = later(api);
          const DEV = { 9: 4.75, 14: 8.7, 15: 12.6 };
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.35, 15.6, 6.4, 0.35, { cls: 'board' });
            [3.5, 3.85, 4.2].forEach(y => s += Iso.line([[2.4, y, 0], [14.6, y, 0]], 'bus-l' + (io.last != null ? ' live' : '')));
            Object.entries(DEV).forEach(([a, x]) => s += Iso.line([[x, 2, 0], [x, 3.5, 0]], 'wire' + (io.last === +a ? ' live' : '')));
            s += Iso.box(0, 2.2, 0, 2.4, 3, 1.3, { cls: 'plain', extra: Iso.textL(1.2, 5.2, 0.85, 'CPU', 'big', 18) + Iso.textL(1.2, 5.2, 0.35, 'A = ' + io.val, '', 11) });
            s += Iso.box(3.5, 0, 0, 2.5, 2, 1.1, { cls: 'plain', extra: Iso.textL(4.75, 2, 0.75, 'RAM', 'big', 15) + Iso.textL(4.75, 2, 0.3, '0–13', '', 11) });
            s += Iso.box(6.9, 0, 0, 3.6, 2, 0.4, { cls: 'plain', extra: Iso.textL(8.7, 2, 0.2, 'LEDs @ 14', '', 10) });
            for (let k = 0; k < 8; k++) { const on = (io.leds >> (7 - k)) & 1; s += Iso.box(7.1 + k * 0.42, 0.6, 0.4, 0.32, 0.8, on ? 0.5 : 0.2, { cls: on ? 'on' : '' }); }
            for (let k = 0; k < 8; k++) if ((io.leds >> (7 - k)) & 1) s += Iso.halo(7.26 + k * 0.42, 1, 0.9, 22);
            s += Iso.box(11.2, 0, 0, 2.8, 2, 1.6, { cls: 'plain', extra: Iso.textL(12.6, 2, 1.0, io.scr.slice(-7) || '_', 'big', 17) + Iso.textL(12.6, 2, 0.32, 'screen @ 15', '', 10) });
            if (io.last === 9) s += Iso.pill(4.75, 1, 1.1, 'mem[9] = ' + io.ram9, 'acc', 40);
            if (io.last != null) s += Iso.pill(8.5, 3.85, 0, `address ${io.last} = ${bin(io.last, 4)}`, 'on');
            api.svg(Iso.svg(s, 30));
          };
          const top = ovl(api, `<span class="slider">A = <input class="sinput" id="v" value="${chr(io.val)}" maxlength="3" style="width:90px;font-size:16px;padding:4px 8px"></span><span class="slider" id="vb" style="font-size:13px">${bin(io.val, 8)} = ${io.val}</span>`);
          const inp = top.querySelector('#v');
          inp.oninput = () => { const t = inp.value; io.val = /^\d+$/.test(t) ? Math.min(255, +t) : t ? t.charCodeAt(0) & 255 : 0; top.querySelector('#vb').textContent = `${bin(io.val, 8)} = ${io.val}`; draw(); api.refresh(); };
          // bottom buttons live in a second overlay layer inside the stage
          const bot = document.createElement('div'); bot.className = 'overlay bottom';
          bot.innerHTML = `<button class="sbtn" data-a="9">STA 9 → RAM</button><button class="sbtn pri" data-a="14">STA 14 → LEDs</button><button class="sbtn pri" data-a="15">STA 15 → screen</button>`;
          api.stage.parentElement.appendChild(bot); api.onLeave(() => bot.remove());
          bot.querySelectorAll('button').forEach(bt => bt.onclick = () => {
            const a = +bt.dataset.a; io.last = a;
            if (a === 9) io.ram9 = io.val; else if (a === 14) io.leds = io.val; else io.scr += chr(io.val);
            draw(); api.refresh(); at(() => { if (io.last === a) { io.last = null; draw(); } }, 1400);
          });
          draw();
        },
        code: st => ({ title: 'TINY-8 + memory-mapped I/O', lines: ['<span class="c">; extension: 0–13 RAM, 14 LEDs, 15 screen</span>', `LDA 12     <span class="c">; A ← ${st.io.val}</span>`, 'STA 9      <span class="c">; plain memory write</span>', 'STA 14     <span class="c">; LEDs show the bits</span>', 'STA 15     <span class="c">; screen prints a char</span>', '', '<span class="c">; inside the address decoder:</span>', '<span class="k">if</span> addr == <span class="n">14</span>: led_latch.load(data)', '<span class="k">elif</span> addr == <span class="n">15</span>: display.put(data)', '<span class="k">else</span>: ram.write(addr, data)'],
          hl: { 9: [2, 9], 14: [3, 7], 15: [4, 8] }[st.io.last] || [1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'A', v: st.io.val }, { k: 'Binary', v: bin(st.io.val, 8) }, { k: 'As a character', v: chr(st.io.val).replace('<', '&lt;') }, { k: 'LEDs', v: bin(st.io.leds, 8), hl: st.io.last === 14 }, { k: 'Screen', v: (st.io.scr.slice(-7) || '—').replace(/</g, '&lt;'), hl: st.io.last === 15 }],
          foot: 'Same instruction, <code>STA</code>. The <b>address</b> alone decides whether it lands in RAM or lights a lamp.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Serial beats parallel', tag: 'Deep dive',
        body: `<p>Eight wires send a byte per tick, so parallel should win. But no two wires are exactly alike: bits arrive a few picoseconds apart (<b>skew</b>). At high clock speeds, a byte's bits smear into the next byte.</p>
               <p>A <b>serial</b> link sends one bit at a time on one wire pair, so it has nothing to fall out of step with. Turn up the clock.</p>`,
        note: ['The great switch', 'Around 2003–2004 the industry swapped parallel PATA for serial <b>SATA</b> and parallel PCI for serial <b>PCI Express</b>. RAM is the exception: DDR is still parallel, over a few centimetres of carefully length-matched traces.'],
        scene(api) {
          const st = api.st; let t = 0, g = null;
          const PAT = [...Array(64).keys()].map(i => ((i * 37 + 11) * 73) & 255);
          let s = T(30, 72, 'PARALLEL: 8 WIRES, 1 BYTE PER TICK', 'bus-s', 'start') + R(24, 92, 56, 186, 'dark', 8) + T(52, 185, 'TX', 'bus-w') + R(640, 92, 56, 186, 'dark', 8) + T(668, 185, 'RX', 'bus-w');
          for (let k = 0; k < 8; k++) s += `<line x1="80" x2="640" y1="${108 + k * 22}" y2="${108 + k * 22}" class="bus-wire"/>`;
          s += T(30, 346, 'SERIAL: 1 WIRE PAIR, 1 BIT PER TICK', 'bus-s', 'start') + R(24, 362, 56, 56, 'dark', 8) + T(52, 390, 'TX', 'bus-w') + R(640, 362, 56, 56, 'dark', 8) + T(668, 390, 'RX', 'bus-w') + `<line x1="80" x2="640" y1="390" y2="390" class="bus-wire"/>`;
          s += '<g id="bits"></g><g id="stat"></g>';
          flat(api, s); g = api.stage.querySelector('#bits'); const stat = api.stage.querySelector('#stat');
          const V = 70;
          rafLoop(api, dt => {
            t += dt; const sp = SP[st.clk], mx = Math.max(...SKEW), bad = mx > sp / 2, sz = Math.max(5, Math.min(14, sp * 0.6));
            let h = '';
            const n0 = Math.floor((t * V - 560) / sp) - 2, n1 = Math.floor(t * V / sp) + 1;
            for (let i = Math.max(0, n0); i <= n1; i++) {
              for (let k = 0; k < 8; k++) {
                const x = 80 + t * V - i * sp - SKEW[k]; if (x < 80 || x > 640) continue;
                const bit = (PAT[i % 64] >> (7 - k)) & 1;
                h += `<rect x="${(x - sz / 2).toFixed(1)}" y="${101 + k * 22}" width="${sz.toFixed(1)}" height="14" rx="3" class="${i % 2 ? 'bus-pk2' : 'bus-pk'}" opacity="${bit ? 1 : 0.35}"/>`;
              }
              const xs = 80 + t * V - i * sp;
              if (xs >= 80 && xs <= 640) h += `<rect x="${(xs - sz / 2).toFixed(1)}" y="383" width="${sz.toFixed(1)}" height="14" rx="3" class="${Math.floor(i / 8) % 2 ? 'bus-pk2' : 'bus-pk'}" opacity="${(PAT[i % 64] & 1) ? 1 : 0.35}"/>`;
            }
            g.innerHTML = h;
            stat.innerHTML = R(170, 288, 380, 34, bad ? 'bad' : 'acc', 8) + T(360, 305, bad ? '✗ bits from different bytes overlap: garbage' : '✓ each byte arrives in one clean column', 'bus-t') +
              R(170, 428, 380, 34, 'acc', 8) + T(360, 445, '✓ one wire, nothing to fall out of step', 'bus-t') + T(360, 500, `clock: ${CLK[st.clk][0]}   ·   parallel ${bad ? '0 (broken)' : (CLK[st.clk][1] * 8).toFixed(1).replace('.0', '') + ' Gbit/s'}   ·   serial ${CLK[st.clk][1]} Gbit/s`, 'bus-t');
          });
          const o = ovl(api, `<span class="slider">clock <input type="range" min="0" max="7" value="${st.clk}"><b id="cl">${CLK[st.clk][0]}</b></span><button class="sbtn" id="dn">Slower</button><button class="sbtn pri" id="up">Faster</button>`, 'bottom');
          const inp = o.querySelector('input'), set = v => { st.clk = Math.max(0, Math.min(7, v)); inp.value = st.clk; o.querySelector('#cl').textContent = CLK[st.clk][0]; api.refresh(); if (SKEW.every(x => x <= SP[st.clk] / 2) === false && st.clk === 4) api.toast('Skew wins: parallel just broke'); };
          inp.oninput = () => set(+inp.value);
          o.querySelector('#dn').onclick = () => set(st.clk - 1);
          o.querySelector('#up').onclick = () => set(st.clk + 1);
        },
        code: st => ({ title: 'The skew budget', lines: ['tick   = 1 / clock', 'skew   = how late the slowest wire is', '', '<span class="k">if</span> skew > tick / <span class="n">2</span>:', '    receiver samples bits from', '    two different bytes  → errors', '', '<span class="c"># serial: one wire, clock is sent along</span>', '<span class="c"># with the data, so skew can\'t happen</span>'], hl: Math.max(...SKEW) > SP[st.clk] / 2 ? [3, 4, 5] : [0, 1] }),
        panel: st => { const bad = Math.max(...SKEW) > SP[st.clk] / 2, f = CLK[st.clk][1]; return { title: 'Throughput', rows: [{ k: 'Clock', v: CLK[st.clk][0] }, { k: 'Parallel (8 wires)', v: bad ? 'broken' : (f * 8).toFixed(1).replace('.0', '') + ' Gbit/s', hl: !bad }, { k: 'Serial (1 pair)', v: f + ' Gbit/s', hl: bad }],
          foot: 'At 16 GHz one serial lane moves 16 Gbit/s: that\'s one lane of PCIe 4.0.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'PCIe lanes & USB', tag: 'Play',
        body: `<p>Modern computers use fast serial links. <b>PCI Express</b> bundles independent serial <b>lanes</b>: an SSD uses 4 (x4), a graphics card 16 (x16). Each new generation doubles the speed per lane.</p>
               <p><b>USB</b> works the same way for external devices. Pick lanes and a generation and watch the traffic.</p>`,
        note: ['Check yours', 'On Linux, <code>sudo lspci -vv</code> shows each device\'s link: speed in GT/s (gigatransfers per second) and width (x1, x4, x16).'],
        scene(api) {
          const st = api.st; let t = 0;
          const build = () => {
            const n = st.lanes, gap = Math.min(22, 300 / n), y0 = 290 - (n - 1) * gap / 2;
            let s = R(24, 120, 100, 340, 'dark', 12) + T(74, 280, 'CPU', 'bus-w') + T(74, 300, 'root port', 'bus-m', 'middle', 'style="fill:#ddd"');
            s += R(596, 120, 100, 340, 'dark', 12) + T(646, 280, { 1: 'Wi-Fi', 4: 'SSD', 16: 'GPU' }[n], 'bus-w') + T(646, 300, 'x' + n, 'bus-m', 'middle', 'style="fill:#ddd"');
            for (let k = 0; k < n; k++) s += `<line x1="124" x2="596" y1="${y0 + k * gap}" y2="${y0 + k * gap}" class="bus-wire"/>`;
            s += '<g id="pk"></g>';
            const per = GEN[st.gen][1], tot = per * n;
            s += T(360, 82, `PCIe ${st.gen}.0 x${n}: ${GEN[st.gen][0]} GT/s per lane → ${tot.toFixed(1)} GB/s each way`, 'bus-h');
            s += T(360, 500, `copy a 4 GB movie: ${(4 / tot).toFixed(2)} s   (USB 2.0 would take ${(4 / 0.06).toFixed(0)} s)`, 'bus-t');
            flat(api, s);
            return { n, gap, y0 };
          };
          let L = build();
          rafLoop(api, dt => {
            t += dt; const g = api.stage.querySelector('#pk'); if (!g) return;
            const v = 60 * { 3: 1, 4: 2, 5: 4 }[st.gen], sp = 46; let h = '';
            for (let k = 0; k < L.n; k++) { const off = (k * 17) % sp; for (let x = 124 + ((t * v + off) % sp); x < 590; x += sp) h += `<rect x="${x.toFixed(1)}" y="${(L.y0 + k * L.gap - Math.min(6, L.gap / 3)).toFixed(1)}" width="22" height="${Math.min(12, L.gap / 1.5).toFixed(1)}" rx="3" class="${k % 2 ? 'bus-pk2' : 'bus-pk'}"/>`; }
            g.innerHTML = h;
          });
          const o = ovl(api, [1, 4, 16].map(n => `<button class="sbtn ${st.lanes === n ? 'pri' : ''}" data-n="${n}">x${n}</button>`).join('') + [3, 4, 5].map(g => `<button class="sbtn ${st.gen === g ? 'pri' : ''}" data-g="${g}">Gen ${g}</button>`).join(''), 'bottom');
          const sync = () => o.querySelectorAll('button').forEach(b => b.classList.toggle('pri', +b.dataset.n === st.lanes || +b.dataset.g === st.gen));
          o.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.n) st.lanes = +b.dataset.n; else st.gen = +b.dataset.g; sync(); L = build(); api.refresh(); });
        },
        code: st => ({ title: 'sudo lspci -vv', lines: [`<span class="n">01:00.0</span> ${{ 1: 'Network controller', 4: 'Non-Volatile memory controller', 16: 'VGA compatible controller' }[st.lanes]}`, `    LnkCap: Speed ${GEN[st.gen][0]}GT/s, Width x${st.lanes}`, `    LnkSta: Speed ${GEN[st.gen][0]}GT/s, Width x${st.lanes}`], hl: [2] }),
        panel: st => ({ title: 'Bandwidth (each way)', rows: [{ k: `PCIe ${st.gen}.0 x${st.lanes}`, v: (GEN[st.gen][1] * st.lanes).toFixed(1) + ' GB/s', hl: true }, { k: 'USB 2.0', sub: '480 Mbit/s', v: '0.06 GB/s' }, { k: 'USB 3.2 Gen 2', sub: '10 Gbit/s', v: '1.25 GB/s' }, { k: 'USB4', sub: '40 Gbit/s', v: '5 GB/s' }],
          foot: 'Raw link rates; real transfers lose a bit to protocol overhead.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'DMA: copying without the CPU', tag: 'Concept',
        body: `<p>Loading a file means moving thousands of bytes from the disk into RAM. If the CPU copies each one itself, it can do nothing else meanwhile.</p>
               <p>With <b>DMA</b> (direct memory access), the CPU just hands a <b>DMA engine</b> the job: from where, to where, how much. The data flows straight to RAM, and an <b>interrupt</b> says "done". Run both side by side.</p>`,
        note: ['Coming next', 'That "I\'m done" signal is an <b>interrupt</b>, the subject of the next lesson. Almost every fast device (SSDs, network cards, GPUs) uses DMA plus interrupts.'],
        scene(api) {
          const st = api.st, d = st.dma, N = 24, DT = 0.16;
          const half = (ox, dma) => {
            let s = T(ox + 170, 70, dma ? 'WITH DMA' : 'WITHOUT DMA', 'bus-s');
            s += R(ox + 20, 96, 110, 54, 'dark', 10) + T(ox + 75, 123, 'DISK', 'bus-w');
            s += R(ox + 210, 96, 110, 54, 'dark', 10) + T(ox + 265, 123, 'RAM', 'bus-w');
            s += `<g id="cpu${ox}">` + R(ox + 20, 250, 140, 70, '', 12) + `</g>` + T(ox + 90, 274, 'CPU', 'bus-h') + `<text id="cs${ox}" x="${ox + 90}" y="300" class="bus-m" text-anchor="middle" dominant-baseline="central"></text>`;
            if (dma) s += R(ox + 210, 250, 110, 70, 'acc', 12) + T(ox + 265, 285, 'DMA engine', 'bus-t');
            s += `<path d="M${ox + 130} 123 H${ox + 210}" class="bus-wire"/>`;
            if (!dma) s += `<path d="M${ox + 75} 150 V250 M${ox + 130} 250 L${ox + 245} 150" class="bus-wire"/>`;
            else s += `<path d="M${ox + 160} 285 H${ox + 210} M${ox + 265} 250 V150" class="bus-wire"/>`;
            s += T(ox + 90, 352, 'YOUR GAME', 'bus-s') + R(ox + 20, 366, 300, 90, '', 12) + `<circle id="ball${ox}" r="12" cx="${ox + 60}" cy="410" fill="var(--on)" stroke="var(--stroke)" stroke-width="1.5"/>` + `<text id="gf${ox}" x="${ox + 300}" y="440" class="bus-m" text-anchor="end" dominant-baseline="central"></text>`;
            s += `<text id="cp${ox}" x="${ox + 250}" y="340" class="bus-t" text-anchor="middle" dominant-baseline="central"></text><circle id="dot${ox}" r="8" cx="-50" cy="-50" fill="#4d8dff" stroke="var(--stroke)" stroke-width="1.5"/>`;
            return s;
          };
          flat(api, half(0, false) + `<line x1="360" x2="360" y1="60" y2="470" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 6"/>` + half(360, true) + T(360, 500, '', 'bus-t', 'middle', 'id="msg"'));
          const $ = id => api.stage.querySelector('#' + id);
          const lerp = (pts, u) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
          let ballL = 0, ballR = 0, tick = 0;
          rafLoop(api, dt => {
            if (d.run) d.t += dt;
            const copyingL = d.run && d.l < N, setup = d.run && d.t < 0.35, copyingR = d.run && d.r < N && !setup;
            if (copyingL && d.t > (d.l + 1) * DT) d.l++;
            if (copyingR && d.t > 0.35 + (d.r + 1) * DT) { d.r++; if (d.r === N) { d.irq = true; d.irqT = d.t; api.toast('🔔 DMA raises an interrupt: "copy done!"'); } }
            if (d.run && d.l >= N && d.r >= N && d.t > d.irqT + 1.2) { d.run = false; d.irq = false; api.refresh(); }
            const busyL = copyingL, busyR = setup || (d.irq && d.t - d.irqT < 0.3);
            if (!busyL) { ballL += dt; d.gl += dt * 60; } if (!busyR) { ballR += dt; d.gr += dt * 60; }
            [[0, ballL, busyL, d.gl, copyingL, d.l, false], [360, ballR, busyR, d.gr, copyingR, d.r, true]].forEach(([ox, b, busy, gf, cp, cnt, dma]) => {
              const bx = ox + 40 + Math.abs(((b * 160) % 520) - 260), by = 410 - Math.abs(Math.sin(b * 6)) * 26;
              $('ball' + ox).setAttribute('cx', bx.toFixed(1)); $('ball' + ox).setAttribute('cy', by.toFixed(1));
              $('gf' + ox).textContent = `${Math.floor(gf)} frames${busy ? '  ⏸ frozen' : ''}`;
              $('cpu' + ox).firstChild.setAttribute('class', 'bus-c ' + (busy ? 'bad' : 'acc'));
              $('cs' + ox).textContent = busy ? (dma ? (d.irq ? 'handling interrupt' : 'setting up DMA') : 'copying bytes…') : 'running your game';
              $('cp' + ox).textContent = `copied ${cnt} / ${N} KB`;
              const dot = $('dot' + ox), u = cp ? ((d.t - (dma ? 0.35 : 0)) % DT) / DT : null;
              if (u == null && !(dma && setup)) { dot.setAttribute('cx', -50); return; }
              const pts = dma ? (setup ? [[ox + 160, 285], [ox + 210, 285]] : [[ox + 130, 123], [ox + 210, 123]]) : [[ox + 75, 150], [ox + 75, 250], [ox + 130, 250], [ox + 245, 150]];
              const [x, y] = lerp(pts, dma && setup ? d.t / 0.35 : u); dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1));
            });
            $('msg').textContent = d.run || d.l ? `CPU time spent copying: left ${d.l ? '100%' : '0%'}  ·  right ≈ ${d.l ? '2%' : '0%'}` : 'Press start: both sides copy 24 KB from disk to RAM';
            if (++tick % 20 === 0) api.refresh();
          });
          const o = ovl(api, `<button class="sbtn pri" id="go">▶ Copy 24 KB from disk</button>`, 'bottom');
          o.querySelector('#go').onclick = () => { Object.assign(d, { run: true, t: 0, l: 0, r: 0, irq: false, irqT: 99 }); api.refresh(); };
        },
        code: st => ({ title: 'Two ways to read the disk', lines: ['<span class="c">// without DMA: the CPU moves every byte</span>', '<span class="k">for</span> (i = <span class="n">0</span>; i &lt; n; i++)', '    buf[i] = inb(DISK_DATA);', '', '<span class="c">// with DMA: describe the job, walk away</span>', 'dma->src = DISK; dma->dst = buf;', 'dma->len = n;  dma->start = <span class="n">1</span>;', 'run_game();    <span class="c">// interrupt fires when done</span>'], hl: st.dma.run ? [1, 2, 5, 6, 7] : [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Copied (no DMA)', v: st.dma.l + ' / 24 KB' }, { k: 'Copied (DMA)', v: st.dma.r + ' / 24 KB' }, { k: 'Game frames (no DMA)', v: Math.floor(st.dma.gl) }, { k: 'Game frames (DMA)', v: Math.floor(st.dma.gr), hl: true }],
          foot: 'Same copy speed on both sides. The difference is what the CPU gets to do meanwhile.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Chips talk over shared wires; devices hide behind addresses; fast links are serial; DMA moves data while the CPU works. Next: how a device grabs the CPU's attention, <b>interrupts</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'In memory-mapped I/O, how does the CPU send a byte to a device?', o: ['With a special USB instruction', 'By writing to the address assigned to that device', 'By copying it to the disk first', 'Through the stack'], a: 1, why: 'The address decoder routes that address to the device instead of RAM.' },
          { q: 'Why did fast links switch from wide parallel buses to serial lanes?', o: ['Serial wires are thicker', 'Parallel bits arrive at slightly different times (skew) at high speed', 'Parallel can\'t carry numbers', 'Serial uses less power per bit, always'], a: 1, why: 'Skew limits how fast a wide bus can be clocked; a serial lane has nothing to fall out of step with.' },
          { q: 'What does DMA let a device do?', o: ['Run programs on the CPU', 'Copy data to RAM without the CPU moving each byte', 'Skip the bus', 'Make RAM non-volatile'], a: 1, why: 'The CPU sets up the transfer, then is free until an interrupt says it\'s done.' },
        ],
        scene(api) {
          Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.35, 13.4, 6.6, 0.35, { cls: 'board' });
          [2.6, 2.9, 3.2].forEach(y => s += Iso.line([[1.2, y, 0], [12.2, y, 0]], 'bus-l live'));
          const D = [['CPU', 0, 0, '#4d8dff'], ['RAM', 3.4, 0, '#3ccf6e'], ['GPU', 6.8, 0, '#ff7a59'], ['SSD', 10.2, 0, '#ffb52e'], ['USB', 3.4, 4, '#b48cff'], ['NIC', 6.8, 4, '#2fb3a7']];
          D.forEach(([n, x, y]) => s += Iso.line([[x + 1.1, y ? y : 2, 0], [x + 1.1, 2.9, 0]], 'wire'));
          D.sort((a, b) => (a[1] + a[2]) - (b[1] + b[2])).forEach(([n, x, y, c]) => s += `<g style="--tint:${c}">` + Iso.box(x, y, 0, 2.2, 2, 1, { cls: 'tint', extra: Iso.textL(x + 1.1, y + 2, 0.5, n, 'big', 16) }) + '</g>');
          s += Iso.pill(6.4, 2.9, 0, 'the bus', 'on');
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Bus', sub: 'address + data + control', v: 'shared wires' }, { k: 'Memory-mapped I/O', sub: 'devices at addresses', v: 'STA 14' }, { k: 'Serial vs parallel', sub: 'skew limits width', v: 'lanes' }, { k: 'PCIe', sub: 'x1 / x4 / x16', v: '~2 GB/s/lane' }, { k: 'DMA', sub: 'copy without the CPU', v: '+ interrupt' }] }),
      },
    ],
  });
})();
