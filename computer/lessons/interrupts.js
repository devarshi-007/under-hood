// Lesson · Interrupts
(() => {
  const K = 'interrupts-';
  const css = document.createElement('style');
  css.textContent = `
    svg .${K}t{fill:var(--ink);font:700 13px var(--mono)} svg .${K}m{fill:var(--ink2);font:600 11px var(--mono)}
    svg .${K}h{fill:var(--ink);font:800 15px var(--sans)} svg .${K}s{fill:var(--ink2);font:700 10.5px var(--sans);letter-spacing:.1em}
    svg .${K}w{fill:#fff;font:700 13px var(--mono)} svg .${K}e{font-size:34px}
    svg .${K}c{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .${K}c.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg .${K}c.acc{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
    svg .${K}c.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
    svg .${K}c.dark{fill:var(--face-l);stroke:var(--stroke)} svg .${K}c.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
    svg .${K}c.fon{fill:var(--on);stroke:#c77f00} svg .${K}c.facc{fill:var(--accent);stroke:var(--accent-ink)} svg .${K}c.fbad{fill:var(--bad);stroke:var(--bad)}
    svg .${K}c.fgrey{fill:var(--ink3);stroke:var(--ink3)} svg .${K}c.fblue{fill:#4d8dff;stroke:#2f6ad6} svg .${K}c.fpur{fill:#b48cff;stroke:#8d62e0}
    svg .${K}ring{animation:${K}ring .15s infinite alternate;transform-box:fill-box;transform-origin:center} @keyframes ${K}ring{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
    svg .${K}ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg .${K}glow{animation:blink .6s infinite}`;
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
  const T = (x, y, s, c = 't', a = 'middle', ex = '') => `<text x="${x}" y="${y}" class="${K}${c}" text-anchor="${a}" dominant-baseline="central" ${ex}>${s}</text>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${K}c ${c}" ${ex}/>`;
  const later = api => { const ids = []; api.onLeave(() => ids.forEach(clearTimeout)); return (fn, ms) => { ids.push(setTimeout(fn, ms)); }; };
  const rafLoop = (api, fn) => { let raf, last = performance.now(); const f = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); api.onLeave(() => cancelAnimationFrame(raf)); };
  const hx = (n, w = 2) => '0x' + n.toString(16).toUpperCase().padStart(w, '0');
  // PS/2 scan code set 1 "make" codes (what a classic keyboard controller sends on port 0x60)
  const SC = { Q: 0x10, W: 0x11, E: 0x12, R: 0x13, T: 0x14, Y: 0x15, U: 0x16, I: 0x17, O: 0x18, P: 0x19, A: 0x1E, S: 0x1F, D: 0x20, F: 0x21, G: 0x22, H: 0x23, J: 0x24, K: 0x25, L: 0x26, Z: 0x2C, X: 0x2D, C: 0x2E, V: 0x2F, B: 0x30, N: 0x31, M: 0x32, ' ': 0x39, 1: 0x02, 2: 0x03, 3: 0x04, 4: 0x05, 5: 0x06, 6: 0x07, 7: 0x08, 8: 0x09, 9: 0x0A, 0: 0x0B };
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  // tiny TINY-8 program for step 3 (extended with PUSH/POP/IRET)
  const PROG = { 0: 'LDA 13', 1: 'ADD', 2: 'STA 13', 3: 'JMP 0', 8: 'PUSH A', 9: 'LDA 15', 10: 'OUT', 11: 'POP A', 12: 'IRET' };
  const NOTE = { 0: 'A ← count', 1: 'A ← A + B', 2: 'count ← A', 3: 'loop forever', 8: 'save A', 9: 'A ← key (port)', 10: 'print it', 11: 'restore A', 12: 'return!' };
  const newCpu = () => ({ pc: 0, A: 0, B: 1, Z: 0, C: 0, count: 0, key: 72, stack: [], pend: false, micro: [], inH: false, out: '', msg: 'Press Step, or Run. Then press a key.', hl: null, ki: 0 });
  const SRC = { nmi: ['NMI', 0, 1.2, 'fbad', 'power failing'], tmr: ['Timer', 1, 1.0, 'fon', 'IRQ 0'], kbd: ['Keyboard', 2, 1.6, 'fblue', 'IRQ 1'], dsk: ['Disk', 3, 2.2, 'fpur', 'IRQ 14'] };

  Course.register({
    id: 'interrupts',
    state: () => ({
      ch: { mode: 'poll', every: 3, t: 0, run: false, done: 20, slots: [], chopped: 0, wasted: 0, late: 0, fin: false, x: 150, phase: 'chop', pt: 0 },
      kb: { n: 0, last: null, ph: 0, typed: '', frames: 0 },
      cpu: newCpu(),
      tm: { on: true, bug: false, hist: [], cur: 0, left: 4, slice: 0, tick: 0, sw: 0, fired: false },
      pr: { stack: [], pend: [], IF: true, log: '' },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The chef and the oven', tag: 'Story',
        body: `<p>A chef is chopping vegetables while a cake bakes. Option one: walk over and <b>check the oven</b> every few minutes. That's <b>polling</b>. Option two: set a <b>timer</b> that rings when it's done. That's an <b>interrupt</b>.</p>
               <p>Bake a cake each way. Try polling every 1 s, then every 8 s.</p>`,
        note: ['The trade-off', 'Poll often and you waste your time checking. Poll rarely and the cake waits (and burns). An interrupt gets both right: zero wasted checks, instant response.'],
        scene(api) {
          const st = api.st, c = st.ch, SPEED = 5, N = 40;
          const draw = () => {
            const bx = 150, ox = 560, done = c.t >= c.done;
            let s = R(70, 210, 170, 60, '', 10) + T(155, 290, 'CUTTING BOARD', 's') + T(120, 238, '🥕', 'e') + T(190, 238, '🥬', 'e');
            s += R(470, 120, 180, 160, 'dark', 14) + R(492, 150, 136, 80, done ? (c.fin ? 'acc' : 'fon') : c.run ? 'on' : 'ghost', 8) + T(560, 190, done ? '🎂' : c.run ? '🔥' : '', 'e') + T(560, 258, 'OVEN', 'w');
            if (c.mode === 'irq') s += `<text x="640" y="120" class="${K}e ${done && !c.fin ? K + 'ring' : ''}" text-anchor="middle" dominant-baseline="central">⏰</text>`;
            s += `<text x="${c.x}" y="170" class="${K}e" text-anchor="middle" dominant-baseline="central" style="font-size:46px">🧑‍🍳</text>`;
            s += T(c.x, 118, { chop: 'chopping', check: 'checking…', handle: 'cake out!', idle: '' }[c.phase] || '', 'm');
            s += T(40, 336, 'CHEF\'S TIME, SECOND BY SECOND', 's', 'start');
            for (let i = 0; i < N; i++) { const v = c.slots[i]; s += R(40 + i * 16, 350, 14, 36, v ? { chop: 'facc', check: 'fgrey', handle: 'fon' }[v] : 'ghost', 3); if (c.done > i && c.done <= i + 1) s += `<line x1="${40 + i * 16 + 7}" x2="${40 + i * 16 + 7}" y1="340" y2="396" stroke="var(--bad)" stroke-width="2"/>`; }
            s += T(40 + c.done * 16, 408, '▲ cake ready', 'm', 'middle', 'style="fill:var(--bad)"');
            [['facc', 'useful work'], ['fgrey', 'checking (wasted)'], ['fon', 'taking the cake out']].forEach(([cl, l], i) => s += R(40 + i * 210, 432, 14, 14, cl, 3) + T(62 + i * 210, 439, l, 'm', 'start'));
            s += T(360, 490, c.fin ? `wasted ${c.wasted} s checking · cake waited ${c.late} s · chopped ${c.chopped} veggies` : 'press ▶ Bake a cake', 'h');
            flat(api, s);
          };
          let acc = 0;
          rafLoop(api, dt => {
            if (c.run) {
              acc += dt * SPEED;
              while (acc >= 1 && c.run) {
                acc -= 1; const sec = Math.floor(c.t), ready = c.t >= c.done; let act;
                if (c.mode === 'irq') act = ready ? 'handle' : 'chop';
                else act = (sec + 1) % c.every === 0 ? (ready ? 'handle' : 'check') : 'chop';
                if (act === 'check') c.wasted++; if (act === 'chop') c.chopped++;
                c.slots[sec] = act; c.phase = act; c.t += 1;
                if (act === 'handle') { c.late = Math.max(0, sec - Math.ceil(c.done) + (c.mode === 'irq' ? 0 : 0)); c.run = false; c.fin = true; api.refresh(); api.toast(c.mode === 'irq' ? '⏰ Ring! Cake out the moment it\'s ready' : c.late > 2 ? `🔥 The cake waited ${c.late} s. A bit burnt!` : `Cake out after ${c.wasted} wasted checks`); }
                if (c.t >= N) c.run = false;
              }
            }
            const tx = c.phase === 'chop' || c.phase === 'idle' ? 150 : 430; c.x += (tx - c.x) * Math.min(1, dt * 10);
            draw();
          });
          const o = ovl(api, `<button class="sbtn pri" id="go">▶ Bake a cake</button><button class="sbtn" id="md">Mode: ${c.mode === 'poll' ? 'polling' : 'timer (interrupt)'}</button><span class="slider" id="sl">check every <input type="range" min="1" max="8" value="${c.every}"><b>${c.every} s</b></span>`, 'bottom');
          const sl = o.querySelector('#sl'); sl.style.display = c.mode === 'poll' ? '' : 'none';
          o.querySelector('#go').onclick = () => { Object.assign(c, { t: 0, run: true, slots: [], chopped: 0, wasted: 0, late: 0, fin: false, phase: 'chop', done: 18 + Math.floor(Math.random() * 9) + 0.5 }); acc = 0; api.refresh(); };
          o.querySelector('#md').onclick = e => { c.mode = c.mode === 'poll' ? 'irq' : 'poll'; e.target.textContent = 'Mode: ' + (c.mode === 'poll' ? 'polling' : 'timer (interrupt)'); sl.style.display = c.mode === 'poll' ? '' : 'none'; c.run = false; c.fin = false; c.slots = []; c.phase = 'idle'; api.refresh(); };
          sl.querySelector('input').oninput = e => { c.every = +e.target.value; sl.querySelector('b').textContent = c.every + ' s'; api.refresh(); };
        },
        code: st => st.ch.mode === 'poll'
          ? { title: 'Polling', lines: ['<span class="k">while</span> (<span class="n">1</span>) {', '    chop_for(every);', '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">if</span> (oven_done())      <span class="c">// walk over and look</span>', '        take_out_cake();', '}'], hl: { chop: [1], check: [2], handle: [3] }[st.ch.phase] || [] }
          : { title: 'Interrupt', lines: ['set_timer(bake_time, on_ring);', '<span class="k">while</span> (<span class="n">1</span>) chop();      <span class="c">// never checks</span>', '', '<span class="k">void</span> on_ring(<span class="k">void</span>) {     <span class="c">// runs when it rings</span>', '    take_out_cake();', '}'], hl: st.ch.phase === 'handle' ? [3, 4] : [1] },
        panel: st => ({ title: 'Result', rows: [{ k: 'Mode', v: st.ch.mode === 'poll' ? 'poll every ' + st.ch.every + ' s' : 'timer' }, { k: 'Time wasted checking', v: st.ch.wasted + ' s', hl: st.ch.wasted > 0 }, { k: 'Cake waited', v: st.ch.fin ? st.ch.late + ' s' : '—' }, { k: 'Veggies chopped', v: st.ch.chopped }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Press a key', tag: 'Play',
        body: `<p>A CPU has a special input pin, the <b>interrupt request</b> (IRQ) line. When you press a key, the keyboard controller raises it. The CPU drops what it's doing, runs a tiny <b>interrupt handler</b> that reads the key, then carries on.</p>
               <p>Type on your real keyboard (or click the keys) and watch.</p>`,
        note: ['USB twist', 'USB keyboards are actually <b>polled</b>, typically every 1–8 ms, but by the USB controller chip, not the CPU. The controller then raises an interrupt, so the CPU still never has to ask.'],
        scene(api) {
          const st = api.st, k = st.kb, at = later(api); let busy = false, down = null;
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.35, 14.2, 9.2, 0.35, { cls: 'board' });
            s += Iso.line([[6.2, 5.2, 0], [6.2, 3.4, 0], [7.4, 3.4, 0], [7.4, 2.6, 0]], 'wire' + (k.ph === 1 ? ' live' : ''));
            s += Iso.line([[5.4, 5.2, 0], [5.4, 3.0, 0], [6.6, 3.0, 0], [6.6, 2.6, 0]], 'wire' + (k.ph === 2 ? ' live' : ''));
            s += Iso.line([[9, 1.3, 0], [10.4, 1.3, 0]], 'wire' + (k.ph === 3 ? ' live' : ''));
            s += Iso.box(5.6, 0, 0, 3, 2.6, 1.3, { cls: k.ph === 2 ? 'on' : 'plain', extra: Iso.textL(7.1, 2.6, 0.85, 'CPU', 'big', 18) + Iso.textL(7.1, 2.6, 0.35, k.ph === 2 ? 'HANDLER' : 'game', '', 11) });
            s += Iso.box(10.4, 0, 0, 3, 2.6, 1.5, { cls: 'plain', extra: Iso.textL(11.9, 2.6, 0.95, (k.typed.slice(-8) || '_').replace(/ /g, '␣'), 'big', 15) + Iso.textL(11.9, 2.6, 0.35, 'screen', '', 10) });
            s += Iso.box(0, 5.2, 0, 7.2, 3.2, 0.35, { cls: 'plain' });
            ROWS.forEach((row, r) => [...row].forEach((ch, i) => { const on = down === ch; s += Iso.box(0.3 + r * 0.35 + i * 0.68, 5.45 + r * 0.95, 0.35, 0.56, 0.75, on ? 0.12 : 0.32, { cls: 'click' + (on ? ' on' : ''), id: 'k' + ch, extra: Iso.textT(0.58 + r * 0.35 + i * 0.68, 5.82 + r * 0.95, 0.35 + (on ? 0.12 : 0.32), ch, 'dark', 11) }); }));
            s += Iso.pill(8.4, 3.4, 0, k.ph === 1 ? 'IRQ 1 raised!' : 'IRQ line', k.ph === 1 ? 'on blink' : 'soft');
            s += Iso.pill(7.1, 1.3, 1.3, k.ph === 2 ? `reading scancode ${hx(SC[k.last] || 0)}` : k.ph === 3 ? 'return to game' : `game running · frame ${k.frames}`, k.ph === 2 ? 'on' : 'acc', 50);
            api.svg(Iso.svg(s, 30));
          };
          const press = ch => {
            if (busy) return; busy = true; down = ch; k.last = ch; k.n++; k.ph = 1; draw(); api.refresh();
            at(() => { k.ph = 2; draw(); api.refresh(); }, 380);
            at(() => { k.ph = 3; down = null; k.typed += ch; draw(); api.refresh(); }, 1000);
            at(() => { k.ph = 0; busy = false; draw(); api.refresh(); }, 1450);
          };
          onClick(api, id => press(id.slice(1)));
          const kd = e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const ch = e.key.length === 1 ? e.key.toUpperCase() : null; if (ch && SC[ch] != null) { e.preventDefault(); press(ch); } };
          addEventListener('keydown', kd); api.onLeave(() => removeEventListener('keydown', kd));
          const t = setInterval(() => { if (k.ph === 0) { k.frames++; draw(); } }, 500); api.onLeave(() => clearInterval(t));
          const o = ovl(api, `<button class="sbtn pri" id="h">Type "HI"</button><button class="sbtn" id="c">Clear screen</button>`, 'bottom');
          o.querySelector('#h').onclick = () => { press('H'); at(() => press('I'), 1550); };
          o.querySelector('#c').onclick = () => { k.typed = ''; draw(); };
          draw();
        },
        code: st => ({ title: 'keyboard_isr (x86)', lines: ['keyboard_isr:          <span class="c">; IRQ 1 lands here</span>', '    push  rax', '    in    al, <span class="n">0x60</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="c">; read the scancode</span>', '    call  buffer_put', '    mov   al, <span class="n">0x20</span>', '    out   <span class="n">0x20</span>, al     <span class="c">; tell the PIC: done (EOI)</span>', '    pop   rax', '    iretq              <span class="c">; back to the game</span>'], hl: { 0: [], 1: [0], 2: [1, 2, 3], 3: [4, 5, 6, 7] }[st.kb.ph] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Interrupts', v: st.kb.n }, { k: 'Last key', v: st.kb.last ?? '—' }, { k: 'Scancode', sub: 'PS/2 set 1', v: st.kb.last ? hx(SC[st.kb.last]) : '—', hl: st.kb.ph === 2 }, { k: 'CPU is running', v: st.kb.ph === 2 ? 'handler' : 'game' }],
          foot: 'A handler like this runs in a few microseconds. You could type thousands of keys a second and the game would barely notice.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Save, jump, return', tag: 'Concept',
        body: `<p>Between two instructions, the CPU checks the IRQ line. If it's raised, the CPU <b>saves</b> the program counter and flags on the stack, looks up the handler's address in the <b>interrupt vector table</b>, and <b>jumps</b>. The handler ends with <code>IRET</code>, which pops everything back.</p>
               <p>Step through TINY-8 and press a key at any moment.</p>`,
        note: ['Invisible to the program', 'The interrupted loop never knows it was paused. Because the handler saves and restores everything it touches (<code>PUSH A</code> / <code>POP A</code>), the program carries on exactly where it left off.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const c = st.cpu;
            let s = T(30, 74, 'MEMORY (TINY-8 + interrupts)', 's', 'start');
            for (let a = 0; a < 16; a++) {
              const y = 86 + a * 26, cur = c.pc === a && !c.micro.length, txt = a === 13 ? `count = ${c.count}` : a === 15 ? `key port = ${hx(c.key)}` : PROG[a] || '·';
              s += R(30, y, 290, 22, cur ? 'on' : a >= 8 && a <= 12 ? 'acc' : '', 5) + T(40, y + 11, String(a).padStart(2, ' '), 'm', 'start') + T(70, y + 11, txt, PROG[a] || a === 13 || a === 15 ? 't' : 'm', 'start') + T(312, y + 11, NOTE[a] || '', 'm', 'end');
              if (cur) s += T(22, y + 11, '▶', 't', 'end', 'style="fill:var(--on)"');
            }
            s += T(350, 74, 'REGISTERS', 's', 'start') + R(345, 86, 180, 110, c.hl === 'save' || c.hl === 'jump' ? 'on' : '', 10);
            [['PC', c.pc], ['A', c.A], ['B', c.B], ['flags', `Z=${c.Z} C=${c.C}`]].forEach(([k, v], i) => s += T(360, 106 + i * 24, k, 'm', 'start') + T(510, 106 + i * 24, v, 't', 'end'));
            s += T(350, 218, 'STACK', 's', 'start') + R(345, 230, 180, 150, c.hl === 'save' ? 'on' : '', 10);
            c.stack.slice().reverse().forEach((e, i) => s += R(357, 242 + i * 32, 156, 26, i === 0 ? 'facc' : '', 6) + T(435, 255 + i * 32, e.k + ' = ' + e.v, i === 0 ? 'w' : 't'));
            if (!c.stack.length) s += T(435, 305, 'empty', 'm');
            s += T(555, 74, 'VECTOR TABLE', 's', 'start') + R(550, 86, 150, 110, '', 10);
            [['IRQ0 timer', 'OS'], ['IRQ1 keybd', '8'], ['IRQ14 disk', 'OS']].forEach(([k, v], i) => s += R(558, 94 + i * 32, 134, 26, i === 1 && c.hl === 'vec' ? 'fon' : '', 5) + T(566, 107 + i * 32, k, 'm', 'start') + T(684, 107 + i * 32, '→ ' + v, 't', 'end'));
            s += T(555, 218, 'OUTPUT', 's', 'start') + R(550, 230, 150, 50, 'dark', 10) + T(625, 255, c.out.slice(-9) || '_', 'w');
            s += R(550, 300, 150, 80, c.pend ? 'bad' : c.inH ? 'acc' : '', 10, c.pend ? `class="${K}c bad ${K}glow"` : '') + T(625, 326, 'IRQ 1 LINE', 's') + T(625, 352, c.pend ? 'RAISED' : c.inH ? 'in handler' : 'quiet', 'h');
            s += R(345, 404, 355, 98, '', 10) + `<foreignObject x="355" y="410" width="335" height="88"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 13px var(--sans);color:var(--ink);line-height:1.4">${c.msg}</div></foreignObject>`;
            flat(api, s);
          };
          const exec = () => {
            const c = st.cpu;
            if (c.micro.length) { c.micro.shift()(); return; }
            if (c.pend && !c.inH) {
              c.msg = '⚡ IRQ 1 is raised. The CPU finished its instruction; now it <b>saves PC and flags</b> on the stack.';
              c.stack.push({ k: 'flags', v: `Z${c.Z}C${c.C}` }, { k: 'PC', v: c.pc }); c.hl = 'save';
              c.micro.push(() => { c.hl = 'vec'; c.msg = 'It looks up IRQ 1 in the <b>vector table</b>: the handler lives at address 8.'; },
                () => { c.pc = 8; c.inH = true; c.pend = false; c.hl = 'jump'; c.msg = '<b>Jump!</b> PC ← 8. The keyboard handler starts running.'; });
              return;
            }
            c.hl = null; const ins = PROG[c.pc] || 'HLT', at = c.pc; c.pc = (c.pc + 1) & 15;
            if (ins === 'LDA 13') { c.A = c.count; c.msg = `LDA 13: A ← count (${c.A}).`; }
            else if (ins === 'ADD') { const r = c.A + c.B; c.C = r > 255 ? 1 : 0; c.A = r & 255; c.Z = c.A ? 0 : 1; c.msg = `ADD: A ← A + B = ${c.A}.`; }
            else if (ins === 'STA 13') { c.count = c.A; c.msg = `STA 13: count ← ${c.A}. The main program just counts forever.`; }
            else if (ins === 'JMP 0') { c.pc = 0; c.msg = 'JMP 0: back to the top of the loop.'; }
            else if (ins === 'PUSH A') { c.stack.push({ k: 'A', v: c.A }); c.msg = 'PUSH A: the handler saves A, because it\'s about to use it.'; }
            else if (ins === 'LDA 15') { c.A = c.key; c.msg = `LDA 15: read the key from the memory-mapped keyboard port: ${hx(c.key)} = '${String.fromCharCode(c.key)}'.`; }
            else if (ins === 'OUT') { c.out += String.fromCharCode(c.A); c.msg = `OUT: show '${String.fromCharCode(c.A)}' on the display.`; }
            else if (ins === 'POP A') { const e = c.stack.pop(); c.A = e ? e.v : 0; c.msg = `POP A: restore A = ${c.A}, exactly as the main program left it.`; }
            else if (ins === 'IRET') { const p = c.stack.pop(), f = c.stack.pop(); c.pc = p ? p.v : 0; if (f) { c.Z = +f.v[1]; c.C = +f.v[3]; } c.inH = false; c.hl = 'jump'; c.msg = `IRET: pop PC (${c.pc}) and flags. The main loop resumes as if nothing happened.`; }
            else { c.msg = `Address ${at} is empty.`; }
          };
          const step = () => { exec(); draw(); api.refresh(); };
          const o = ovl(api, `<button class="sbtn" id="st">Step</button><button class="sbtn" id="run">▶ Run</button><button class="sbtn pri" id="key">⌨ Press a key (IRQ 1)</button><button class="sbtn" id="rs">Reset</button>`);
          const stop = () => { clearInterval(timer); timer = null; o.querySelector('#run').textContent = '▶ Run'; };
          o.querySelector('#st').onclick = step;
          o.querySelector('#run').onclick = () => { if (timer) return stop(); timer = setInterval(step, 700); o.querySelector('#run').textContent = '⏸ Pause'; };
          o.querySelector('#key').onclick = () => { const c = st.cpu, w = 'HELLO'; c.key = w.charCodeAt(c.ki++ % w.length); c.pend = true; c.msg = `You pressed '${String.fromCharCode(c.key)}'. The IRQ line goes up. The CPU will notice before its next instruction. Press Step.`; draw(); api.refresh(); };
          o.querySelector('#rs').onclick = () => { stop(); st.cpu = newCpu(); draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: st => ({ title: 'What the hardware does', lines: ['<span class="c">; after every instruction:</span>', '<span class="k">if</span> irq_line <span class="k">and</span> interrupts_enabled:', '    push flags', '    push PC', '    PC ← vector_table[irq]', '<span class="c">; ...handler runs...</span>', 'IRET: pop PC, pop flags'],
          hl: { save: [1, 2, 3], vec: [4], jump: st.cpu.inH ? [4] : [6] }[st.cpu.hl] || (st.cpu.inH ? [5] : []) }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'PC', v: st.cpu.pc, hl: true }, { k: 'Running', v: st.cpu.inH ? 'handler' : 'main loop' }, { k: 'IRQ 1', v: st.cpu.pend ? 'raised' : '—' }, { k: 'Stack depth', v: st.cpu.stack.length }, { k: 'count', sub: 'main loop\'s work', v: st.cpu.count }] }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The timer: the OS heartbeat', tag: 'Big idea',
        body: `<p>A chip on the motherboard fires a <b>timer interrupt</b> every few milliseconds. Each tick hands control back to the operating system, which can then switch to another program. That is how one CPU runs many programs "at once".</p>
               <p>Make program B hang in an infinite loop, then switch the timer off.</p>`,
        note: ['History', 'Windows 3.1 and classic Mac OS used <b>cooperative</b> multitasking: programs had to give the CPU back voluntarily. One frozen app could hang the whole machine. Timer-driven <b>preemptive</b> multitasking fixed that.'],
        scene(api) {
          const st = api.st, m = st.tm, W = 56, P = ['A', 'B', 'C'], COL = ['facc', 'fblue', 'fpur'];
          const draw = () => {
            let s = T(40, 74, 'WHO HAS THE CPU (newest on the right)', 's', 'start');
            ['A', 'B', 'C', 'OS'].forEach((n, r) => { const y = 96 + r * 64; s += T(40, y + 22, n === 'OS' ? 'OS' : 'prog ' + n, 'h', 'start') + R(118, y, W * 10 + 8, 46, 'ghost', 8); });
            m.hist.slice(-W).forEach((h, i) => { const r = h.who === 'OS' ? 3 : P.indexOf(h.who); s += R(122 + i * 10, 100 + r * 64, 9, 38, h.who === 'OS' ? 'fon' : COL[r], 2); if (h.tmr) s += T(126 + i * 10, 362, '⚡', 'm'); });
            s += T(122, 384, '⚡ = timer interrupt', 'm', 'start');
            const recent = m.hist.slice(-W), share = n => recent.length ? Math.round(recent.filter(h => h.who === n).length / recent.length * 100) : 0;
            P.forEach((n, i) => { const v = share(n); s += R(118 + i * 190, 410, 170, 64, v === 0 && recent.length > 30 ? 'bad' : '', 10) + T(203 + i * 190, 432, 'prog ' + n + (n === 'B' && m.bug ? ' 🐛' : ''), 'h') + T(203 + i * 190, 456, v === 0 && recent.length > 30 ? 'frozen!' : v + '% of CPU', 'm'); });
            s += T(360, 504, m.on ? 'Timer ON: every program gets a turn, even the buggy one is cut off.' : m.bug ? 'Timer OFF: B never gives the CPU back. Everything else is stuck.' : 'Timer OFF: programs must hand the CPU back by themselves.', 't');
            flat(api, s);
          };
          const tick = () => {
            m.tick++; let who, tmr = false;
            if (m.sw > 0) { who = 'OS'; m.sw--; if (!m.sw) { m.cur = (m.cur + 1) % 3; m.left = 3 + Math.floor(Math.random() * 4); m.slice = 0; } }
            else if (m.on && m.slice >= 8) { who = 'OS'; tmr = true; m.sw = 0; m.cur = (m.cur + 1) % 3; m.left = 3 + Math.floor(Math.random() * 4); m.slice = 0; }
            else {
              who = P[m.cur]; m.slice++;
              if (!(m.bug && who === 'B')) { m.left--; if (m.left <= 0) { m.sw = 1; } }
            }
            m.hist.push({ who, tmr }); if (m.hist.length > 400) m.hist.shift();
            m.fired = tmr; draw(); if (m.tick % 4 === 0 || tmr) api.refresh();
          };
          const t = setInterval(tick, 90); api.onLeave(() => clearInterval(t));
          const o = ovl(api, `<button class="sbtn pri" id="bug">🐛 B: while(1);</button><button class="sbtn" id="tm">Timer interrupt: ${m.on ? 'ON' : 'OFF'}</button><button class="sbtn" id="rs">Reset</button>`, 'bottom');
          o.querySelector('#bug').onclick = e => { m.bug = !m.bug; e.target.textContent = m.bug ? '✅ Fix B' : '🐛 B: while(1);'; if (m.bug) api.toast('B is now stuck in an infinite loop'); };
          o.querySelector('#tm').onclick = e => { m.on = !m.on; e.target.textContent = 'Timer interrupt: ' + (m.on ? 'ON' : 'OFF'); };
          o.querySelector('#rs').onclick = () => { Object.assign(m, { hist: [], cur: 0, left: 4, slice: 0, sw: 0, bug: false }); o.querySelector('#bug').textContent = '🐛 B: while(1);'; draw(); };
          draw();
        },
        code: st => ({ title: 'The timer handler (simplified)', lines: ['<span class="k">void</span> timer_isr(<span class="k">void</span>) {   <span class="c">// every ~1–10 ms</span>', '    ticks++;', '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">if</span> (--current->slice == <span class="n">0</span>)', '        schedule();      <span class="c">// save regs, switch</span>', '    eoi();               <span class="c">// acknowledge it</span>', '}'], hl: st.tm.on ? (st.tm.fired ? [2, 3] : [1]) : [] }),
        panel: st => { const r = st.tm.hist.slice(-56), sh = n => r.length ? Math.round(r.filter(h => h.who === n).length / r.length * 100) + '%' : '—'; return { title: 'CPU share (recent)', rows: [{ k: 'prog A', v: sh('A') }, { k: 'prog B', sub: st.tm.bug ? 'infinite loop' : '', v: sh('B'), hl: st.tm.bug }, { k: 'prog C', v: sh('C') }, { k: 'OS', sub: 'switching', v: sh('OS') }],
          foot: 'Linux usually sets this tick between 100 and 1000 times a second (<code>CONFIG_HZ</code>). More in the <b>Scheduling</b> lesson.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Priorities & masking', tag: 'Deep dive',
        body: `<p>Interrupts have <b>priorities</b>. A more urgent one can interrupt a handler that is already running (nesting); a less urgent one waits as <b>pending</b>. Code can also <b>mask</b> interrupts (<code>cli</code>) during a delicate moment, and unmask them (<code>sti</code>) after.</p>
               <p>The <b>NMI</b> (non-maskable interrupt) ignores the mask: it's for emergencies. Fire some interrupts.</p>`,
        note: ['Classic PC', 'The original IBM PC used an Intel 8259 interrupt controller: IRQ 0 (timer) beat IRQ 1 (keyboard), and so on down the line. Modern PCs use the APIC, which sorts by priority classes, but the idea is the same.'],
        scene(api) {
          const st = api.st, p = st.pr;
          const prio = id => SRC[id][1];
          const dispatch = () => {
            p.pend.sort((a, b) => prio(a) - prio(b));
            for (let i = 0; i < p.pend.length; i++) {
              const id = p.pend[i], top = p.stack[p.stack.length - 1];
              const ok = (id === 'nmi' || p.IF) && (!top || prio(id) < prio(top.id));
              if (ok) { p.pend.splice(i, 1); p.stack.push({ id, t: 0 }); p.log = `${SRC[id][0]} starts` + (top ? `, interrupting ${SRC[top.id][0]}` : ''); api.refresh(); return dispatch(); }
            }
          };
          const draw = () => {
            let s = T(60, 72, 'CPU: WHAT IS RUNNING (nested, top = now)', 's', 'start');
            s += R(60, 440, 320, 46, p.stack.length ? '' : 'acc', 8) + T(220, 463, 'main program' + (p.stack.length ? ' (paused)' : ''), 't');
            p.stack.forEach((h, i) => { const y = 384 - i * 56, src = SRC[h.id], top = i === p.stack.length - 1; s += R(60, y, 320, 46, top ? src[3] : 'ghost', 8) + T(76, y + 23, `${src[0]} handler`, top ? 'w' : 't', 'start') + R(250, y + 16, 110, 14, '', 4) + `<rect x="250" y="${y + 16}" width="${110 * Math.min(1, h.t / src[2])}" height="14" rx="4" fill="${top ? '#fff' : 'var(--ink3)'}" opacity=".8"/>`; });
            s += T(420, 72, 'PENDING (waiting)', 's', 'start') + R(415, 86, 270, 230, '', 10);
            p.pend.forEach((id, i) => s += R(427, 98 + i * 50, 246, 40, SRC[id][3], 8) + T(441, 118 + i * 50, `${SRC[id][0]} (${SRC[id][4]})`, 'w', 'start'));
            if (!p.pend.length) s += T(550, 200, 'nothing waiting', 'm');
            s += R(415, 340, 270, 70, p.IF ? 'acc' : 'bad', 10) + T(550, 362, 'INTERRUPT FLAG', 's') + T(550, 388, p.IF ? 'IF = 1  (sti: enabled)' : 'IF = 0  (cli: masked)', 'h');
            s += T(550, 440, 'priority: NMI > Timer > Keyboard > Disk', 'm') + T(550, 470, p.log, 't');
            flat(api, s);
          };
          rafLoop(api, dt => {
            const top = p.stack[p.stack.length - 1];
            if (top) { top.t += dt; if (top.t >= SRC[top.id][2]) { p.stack.pop(); p.log = `${SRC[top.id][0]} done (IRET)`; dispatch(); api.refresh(); } }
            draw();
          });
          const o = ovl(api, Object.keys(SRC).map(id => `<button class="sbtn" data-s="${id}">${SRC[id][0]}</button>`).join('') + `<button class="sbtn pri" id="if">${p.IF ? 'cli (mask)' : 'sti (unmask)'}</button>`, 'bottom');
          o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const id = b.dataset.s; if (p.pend.includes(id) || p.stack.some(h => h.id === id)) return api.toast(SRC[id][0] + ' is already waiting or running'); p.pend.push(id); p.log = SRC[id][0] + ' raised'; dispatch(); if (p.pend.includes(id)) p.log = `${SRC[id][0]} must wait` + (!p.IF && id !== 'nmi' ? ' (masked)' : ' (lower priority)'); api.refresh(); });
          o.querySelector('#if').onclick = e => { p.IF = !p.IF; e.target.textContent = p.IF ? 'cli (mask)' : 'sti (unmask)'; p.log = p.IF ? 'sti: pending interrupts may fire now' : 'cli: maskable interrupts must wait'; dispatch(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Masking a critical section (x86)', lines: ['cli                    <span class="c">; IF = 0: mask interrupts</span>', 'mov  [queue_head], rax  <span class="c">; must not be interrupted</span>', 'sti                    <span class="c">; IF = 1: pending ones fire</span>', '', '<span class="c">; NMI ignores IF: hardware errors, watchdogs</span>'], hl: st.pr.IF ? (st.pr.stack.some(h => h.id === 'nmi') ? [4] : [2]) : [0, 1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Running', v: st.pr.stack.length ? SRC[st.pr.stack[st.pr.stack.length - 1].id][0] : 'main', hl: !!st.pr.stack.length }, { k: 'Nesting depth', v: st.pr.stack.length }, { k: 'Pending', v: st.pr.pend.length ? st.pr.pend.map(i => SRC[i][0]).join(', ') : '—' }, { k: 'IF flag', v: st.pr.IF ? '1' : '0 (masked)' }],
          foot: 'Try: fire Disk, then Keyboard, then Timer. Then cli and fire them again, and finally the NMI.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Devices raise their hand; the CPU saves its place, runs a handler and returns. The timer interrupt is what lets an OS share the CPU. Next: how the computer turns bytes into <b>pixels on a screen</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why is an interrupt usually better than polling?', o: ['It makes the device faster', 'The CPU doesn\'t waste time checking, and still reacts at once', 'It uses fewer wires', 'Polling is impossible on modern CPUs'], a: 1, why: 'Polling burns CPU time on checks and reacts late if you check rarely.' },
          { q: 'When an interrupt arrives, what does the CPU do first?', o: ['Throws away the current program', 'Saves PC and flags, then jumps to the handler from the vector table', 'Reboots', 'Waits for the program to finish'], a: 1, why: 'Save, jump via the vector table, run the handler, IRET.' },
          { q: 'What lets an OS take the CPU back from a program stuck in an infinite loop?', o: ['The keyboard interrupt', 'The program calling yield()', 'The timer interrupt', 'DMA'], a: 2, why: 'The timer fires regardless of what the program does, handing control to the OS.' },
        ],
        scene(api) {
          Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.35, 13, 6.2, 0.35, { cls: 'board' });
          [['⌨', 0.2, 4], ['⏱', 3.6, 4], ['💽', 7, 4]].forEach(([n, x, y]) => s += Iso.line([[x + 1, y, 0], [x + 1, 2.8, 0], [9.6, 2.8, 0], [9.6, 2.2, 0]], 'wire live'));
          s += Iso.box(8.4, 0, 0, 3.2, 2.2, 1.4, { cls: 'plain', extra: Iso.textL(10, 2.2, 0.9, 'CPU', 'big', 20) + Iso.textL(10, 2.2, 0.38, 'handler', '', 11) });
          [['KEYBOARD', 0.2, '#4d8dff'], ['TIMER', 3.6, '#ffb52e'], ['DISK', 7, '#b48cff']].forEach(([n, x, c]) => s += `<g style="--tint:${c}">` + Iso.box(x, 4, 0, 2, 1.6, 0.8, { cls: 'tint', extra: Iso.textL(x + 1, 5.6, 0.4, n, '', 11) }) + '</g>');
          s += Iso.pill(4.6, 2.8, 0, 'IRQ lines', 'on') + Iso.pill(10, 1.1, 1.4, 'save → handler → IRET', 'acc', 46);
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Polling vs interrupts', sub: 'ask vs be told', v: '⏰' }, { k: 'IRQ', sub: 'device raises a line', v: 'IRQ 1' }, { k: 'Vector table', sub: 'IRQ → handler address', v: 'jump' }, { k: 'IRET', sub: 'restore and resume', v: 'pop' }, { k: 'Timer interrupt', sub: 'OS takes back the CPU', v: '~1–10 ms' }, { k: 'Masking / NMI', sub: 'cli, sti, emergencies', v: 'IF' }] }),
      },
    ],
  });
})();
