// Lesson · One Keypress, End to End (the grand finale)
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.keypress-still svg.scene{animation:none}
    svg .box.keypress-ok .ft{fill:var(--accent)} svg .box.keypress-ok .fr{fill:var(--accent-ink)}
    svg .box.keypress-screen .fl{fill:#101a1c} svg .box.keypress-screen.on .fl{fill:#123a36}
    svg .box.keypress-dim .ft{fill:var(--panel2)}
    .keypress-f text{font-family:var(--mono);font-weight:700;font-size:12.5px;fill:var(--ink)}
    .keypress-f .sub{fill:var(--ink2);font-size:12px} .keypress-f .grid{stroke:var(--line)} .keypress-f .head{stroke:var(--ink);stroke-width:2.5}
    .keypress-list a{color:var(--accent-ink);font-weight:700}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('keypress-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  // listen to the learner's real keyboard (letters and digits only; arrows stay for navigation)
  const realKeys = (api, fn) => {
    const h = e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (/^[a-z0-9]$/i.test(e.key)) fn(e.key.toUpperCase()); };
    addEventListener('keydown', h); api.onLeave(() => removeEventListener('keydown', h));
  };

  // ---------- the journey ----------
  const L = (id, t) => `<a href="#/${id}">${t}</a>`;
  const STAGES = [
    { n: 'Key switch closes a circuit', at: 'key', ms: 5, link: ['bits', 'Bits & Switches'], code: 'switch closes → row wire meets column wire' },
    { n: 'Controller scans the matrix', at: 'mcu', ms: 1, link: ['clock', 'The Clock'], code: 'scan rows → key A at row 2, col 0' },
    { n: 'USB report sent', at: 'usb', ms: 4, link: ['bus', 'Buses & Devices'], code: 'HID report: 00 00 04 00 00 00 00 00' },
    { n: 'Interrupt!', at: 'cpu', ms: 0.05, link: ['interrupts', 'Interrupts'], code: 'IRQ → CPU saves state, runs handler' },
    { n: 'Driver decodes it', at: 'cpu', ms: 0.05, link: ['fetch', 'Fetch, Decode, Execute'], code: 'usbhid: usage 0x04 → KEY_A pressed' },
    { n: 'OS input event queue', at: 'ram', ms: 0.1, link: ['os', 'The Operating System'], code: 'queue.push({EV_KEY, KEY_A, down})' },
    { n: 'Scheduler wakes the app', at: 'cpu', ms: 0.2, link: ['scheduling', 'Scheduling'], code: 'editor: SLEEPING → READY → RUNNING' },
    { n: 'App updates its text buffer', at: 'ram', ms: 1, link: ['ram', 'RAM & Addresses'], code: "buffer.insert('a')  // byte 0x61" },
    { n: 'App renders the glyph', at: 'cpu', ms: 4, link: ['text', 'Text & Pictures'], code: 'lay out the line, draw the glyph' },
    { n: 'GPU writes the framebuffer', at: 'gpu', ms: 10, link: ['gpu', 'GPUs & Parallelism'], code: 'composite → framebuffer, await vsync' },
    { n: 'Display lights the pixels', at: 'mon', ms: 10, link: ['display', 'Pixels on a Screen'], code: 'scan out rows, pixels change colour' },
  ];
  const TOTAL = STAGES.reduce((a, s) => a + s.ms, 0);
  const fmtMs = v => v < 0.1 ? '<0.1' : v < 1 ? v.toFixed(1) : String(Math.round(v * 10) / 10);

  // ---------- the whole computer, isometric ----------
  const ANCH = { key: [1.75, 7.0, 0.7], mcu: [4.4, 7.0, 0.5], usb: [6.7, 7.6, 0.6], cpu: [7.7, 4.9, 0.9], ram: [9.3, 5.2, 0.8], gpu: [8.3, 6.9, 0.9], mon: [11, 1.0, 2.0] };
  function drawMachine(api, o = {}) {
    const act = o.active != null && o.active >= 0 ? STAGES[o.active].at : null, lit = o.lit || new Set(), on = k => act === k || lit.has(k);
    Iso.reset(o.u || 31); let s = Iso.box(-0.6, -0.4, -0.4, 14.4, 9.4, 0.4, { cls: 'board' });
    const items = [];
    const add = (d, h) => items.push({ d, h });
    // wires (drawn first, on the desk)
    s += Iso.line([[5.0, 7.4, 0], [6.3, 7.6, 0.2]], 'wire' + (on('usb') ? ' live' : ''));
    s += Iso.line([[9.4, 6.9, 0.2], [10.6, 2.0, 0], [11.0, 1.2, 0]], 'wire' + (on('mon') || on('gpu') ? ' live' : ''));
    // keyboard
    add(0, Iso.box(0, 6.2, 0, 5.0, 2.0, 0.35, { cls: 'plain' }));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      const isA = r === 1 && c === 2, pressed = isA && (on('key') || o.pressed);
      add(c * 0.6 + r * 0.6 + 6.4 + 0.1, Iso.box(0.3 + c * 0.6, 6.4 + r * 0.6, 0.35, 0.5, 0.5, pressed ? 0.1 : 0.25, { cls: isA ? 'click ' + (pressed ? 'on' : 'keypress-ok') : '', id: isA ? 'key' : null, extra: isA ? Iso.textL(0.55 + c * 0.6, 6.9 + r * 0.6, 0.45, o.letter || 'A', '', 9) : '' }));
    }
    add(11.5, Iso.box(4.4, 6.6, 0.35, 0.45, 0.45, 0.2, { cls: on('mcu') ? 'on' : 'plain' }));
    // motherboard + chips
    add(9.6, Iso.box(6.0, 3.6, 0, 4.4, 4.6, 0.15, { cls: 'plain' }));
    add(14.2, Iso.box(6.3, 7.3, 0.15, 0.8, 0.6, 0.35, { cls: on('usb') ? 'on' : '', extra: Iso.textL(6.7, 7.9, 0.32, 'USB', '', 8) }));
    add(12.8, Iso.box(7.0, 4.2, 0.15, 1.4, 1.4, 0.6, { cls: on('cpu') ? 'on' : '', extra: Iso.textL(7.7, 5.6, 0.45, 'CPU', '', 11) }));
    add(13.6, Iso.box(9.0, 4.0, 0.15, 0.6, 2.4, 0.55, { cls: on('ram') ? 'on' : '', extra: Iso.textL(9.3, 6.4, 0.42, 'RAM', '', 8) }));
    add(15.2, Iso.box(7.0, 6.3, 0.15, 2.6, 1.2, 0.6, { cls: on('gpu') ? 'on' : '', extra: Iso.textL(8.3, 7.5, 0.45, 'GPU', '', 11) }));
    // monitor (screen faces the viewer on its front-left face)
    add(2.6, Iso.box(10.6, 0.9, 0, 0.8, 0.8, 0.5, { cls: 'plain' }));
    const scr = o.letter && (on('mon') || o.shown);
    add(3.0, Iso.box(9.0, 0.6, 0.5, 4.0, 0.5, 3.0, { cls: 'keypress-screen ' + (scr ? 'on' : ''), extra: Iso.textL(11.0, 1.1, 2.0, scr ? (o.text || o.letter) : '', '', 34) + (scr ? '' : Iso.textL(11.0, 1.1, 2.0, '▌', '', 30)) }));
    items.sort((a, b) => a.d - b.d).forEach(it => s += it.h);
    if (act) { const [x, y, z] = ANCH[act]; s += Iso.halo(x, y, z, 60); s += Iso.pill(x, y, z, STAGES[o.active].n, 'on', 54); }
    if (o.extra) s += o.extra;
    put(api, Iso.svg(s, 30, 600, 400));
  }

  // ---------- 5x7 font for the pixel step ----------
  const FONT = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001100011100110101100111000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111' };

  // ---------- matrix ----------
  const ROWS = ['123456', 'QWERTY', 'ASDFGH', 'ZXCVBN'];
  const hid = ch => /[A-Z]/.test(ch) ? 0x04 + ch.charCodeAt(0) - 65 : 0x1e + (+ch - 1);
  const hex2 = b => b.toString(16).padStart(2, '0');

  // ---------- latency model ----------
  const lat = st => [
    ['Key travel + debounce', 5, '#9aa3b5'], ['Matrix scan', 1, '#9aa3b5'],
    ['Wait for USB poll', st.fast ? 0.5 : 4, '#4d8dff'], ['Interrupt + driver + OS', 0.3, '#7c6cf0'],
    ['App update + render', st.slowApp ? 30 : 5, 'var(--accent)'], ['Wait for next refresh', st.hz144 ? 3.5 : 8.3, 'var(--on)'],
    ['Scan-out + pixel response', st.hz144 ? 5 : 10, '#e46aa7']];

  Course.register({
    id: 'keypress',
    state: () => ({ j: -1, letter: 'A', mx: { scan: 0, held: null, found: null }, irq: { phase: 0, waited: 0, fast: false }, os: { phase: 0, queue: [] }, px: { text: 'HI', phase: 0, row: -1 },
      fast: false, hz144: false, slowApp: false, playT: -1, lastKey: 'A' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Press a key', tag: 'Story',
        body: `<p>You press <b>A</b>, and a letter appears on screen almost instantly. In that blink, nearly <b>every idea in this course</b> takes part.</p>
               <p>Press the button, or <b>press a letter on your real keyboard</b>, and follow the journey through the whole machine.</p>`,
        note: ['Fun fact', 'The whole trip usually takes a few tens of milliseconds. In that time your CPU runs tens of millions of instructions.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => drawMachine(api, { active: st.j, letter: st.letter, shown: st.j === -2, lit: new Set(st.j >= 0 ? STAGES.slice(0, st.j).map(s => s.at) : []) });
          const go = ch => {
            clearTimeout(tm); st.letter = ch || st.letter; st.j = 0; draw(); api.refresh();
            const next = () => { tm = setTimeout(() => { st.j++; if (st.j >= STAGES.length) { st.j = -2; draw(); api.refresh(); api.toast(`✨ "${st.letter}" on screen after about <b>${Math.round(TOTAL)} ms</b>`); return; } draw(); api.refresh(); next(); }, 650); };
            next();
          };
          onClick(api, id => { if (id === 'key') go(); });
          realKeys(api, go);
          const o = api.overlay(`<button class="sbtn pri" id="pa">⌨ Press A</button><span class="sbtn" style="cursor:default;font-weight:500">or type any letter</span>`, 'bottom');
          o.querySelector('#pa').onclick = () => go('A');
          api.onLeave(() => { clearTimeout(tm); if (st.j >= 0) st.j = -2; });
          draw();
        },
        code: st => ({ title: 'Trace of one keypress', lines: STAGES.map((s, i) => `<span class="n">${String(i + 1).padStart(2)}</span> ${s.code}`), hl: st.j >= 0 ? [st.j] : [] }),
        panel: st => ({ title: 'The journey', rows: STAGES.map((s, i) => ({ k: s.n, sub: L(s.link[0], s.link[1]), v: st.j === -2 || (st.j >= 0 && i < st.j) ? '✓' : st.j === i ? '▶' : '·', hl: st.j === i })),
          foot: 'Each grey link takes you back to the lesson that explained that stage.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Inside the keyboard', tag: 'Concept',
        body: `<p>Under the keys is a grid of wires: <b>rows</b> and <b>columns</b>. A key is just a <b>switch</b> where a row crosses a column (${L('bits', 'remember bits?')}).</p>
               <p>A tiny controller chip <b>scans</b>: it powers one row at a time and reads which columns light up. Hold a key (click it, or press it on your keyboard) and watch the scan find it.</p>`,
        note: ['Speed', 'The real scan sweeps all rows about a thousand times a second, timed by its own ' + L('clock', 'clock') + '. It also <b>debounces</b>: metal contacts bounce for a few milliseconds, so the chip waits until the signal settles.'],
        scene(api) {
          const st = api.st, M = st.mx; let iv;
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-1.6, -0.6, -0.4, 8.6, 6.0, 0.4, { cls: 'board' });
            ROWS.forEach((_, r) => s += Iso.line([[-1.2, r * 1.3 + 0.5, 0], [6.9, r * 1.3 + 0.5, 0]], 'wire' + (M.scan === r ? ' live' : '')));
            for (let c = 0; c < 6; c++) { const hit = M.found && M.found[1] === c && M.scan === M.found[0]; s += Iso.line([[c * 1.15 + 0.5, -0.4, 0.02], [c * 1.15 + 0.5, 5.3, 0.02]], 'wire' + (hit ? ' live' : '')); }
            s += Iso.box(-1.4, -0.4, 0, 0.7, 5.6, 0.5, { cls: 'plain', extra: Iso.textR(-0.7, 2.4, 0.25, 'CONTROLLER', '', 9) });
            ROWS.forEach((row, r) => [...row].forEach((ch, c) => {
              const held = M.held === ch, x = c * 1.15, y = r * 1.3;
              s += Iso.box(x, y, 0.1, 1.0, 1.0, held ? 0.25 : 0.6, { cls: 'click ' + (held ? 'on' : M.scan === r ? 'keypress-ok' : ''), id: ch, extra: Iso.textL(x + 0.5, y + 1.0, held ? 0.22 : 0.4, ch, '', 13) });
            }));
            s += Iso.pill(8.6, 2.4, 0, M.found ? `found ${M.held}: row ${M.found[0]}, col ${M.found[1]} → HID 0x${hex2(hid(M.held))}` : `scanning row ${M.scan}…`, M.found ? 'on' : 'soft', 0);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const tick = () => {
            M.scan = (M.scan + 1) % 4;
            if (M.held) { const r = ROWS.findIndex(x => x.includes(M.held)); if (r === M.scan && !M.found) { M.found = [r, ROWS[r].indexOf(M.held)]; api.toast(`🔎 Row ${r} powered, column ${M.found[1]} answered: it's <b>${M.held}</b>`); } }
            draw(); api.refresh();
          };
          const hold = ch => { if (!ROWS.join('').includes(ch)) return; M.held = ch; M.found = null; draw(); api.refresh(); clearTimeout(M.t); M.t = setTimeout(() => { M.held = null; M.found = null; draw(); api.refresh(); }, 2600); };
          onClick(api, hold); realKeys(api, hold);
          iv = setInterval(tick, 420); api.onLeave(() => { clearInterval(iv); clearTimeout(M.t); });
          draw();
        },
        code: st => { const M = st.mx, code = M.found ? hex2(hid(M.held)) : '00';
          return { title: 'Keyboard firmware (simplified)', lines: ['<span class="k">forever</span>:', '  <span class="k">for</span> row <span class="k">in</span> <span class="n">0</span>..<span class="n">3</span>:', '    power(row)', '    cols = read_columns()', '    <span class="k">for</span> col <span class="k">in</span> cols: mark_down(row, col)', '  debounce(); build_report()', '', '<span class="c">// 8-byte USB report: mods, 0, then up to 6 keys</span>', `report = <span class="n">00 00 ${code} 00 00 00 00 00</span>`], hl: M.found ? [4, 8] : [2, 3] }; },
        panel: st => ({ title: 'Matrix', rows: [{ k: 'Row powered', v: st.mx.scan, hl: true }, { k: 'Key held', v: st.mx.held || '–' }, { k: 'Found at', v: st.mx.found ? `row ${st.mx.found[0]}, col ${st.mx.found[1]}` : '–' }, { k: 'USB key code', sub: 'HID usage ID', v: st.mx.found ? '0x' + hex2(hid(st.mx.held)) : '–' }],
          foot: '24 keys need only 4 + 6 = 10 wires this way. A full keyboard needs about 8 × 16 wires, not 100+.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Down the wire, into the CPU', tag: 'Concept',
        body: `<p>USB keyboards don't shout: the computer <b>polls</b> them, often every 8 ms ("anything new?"). The report rides the ${L('bus', 'bus')} to the USB controller, which copies it into RAM by itself (<b>DMA</b>) and raises an ${L('interrupts', 'interrupt')}.</p>
               <p>The CPU drops what it was doing, runs the <b>driver</b>, then carries on. Press and watch.</p>`,
        note: ['Gaming keyboards', 'Ask to be polled every 1 ms (1000 Hz) instead of 8 ms, shaving a few milliseconds off the average wait.'],
        scene(api) {
          const st = api.st, I = st.irq; let tm = [], iv;
          const PH = ['idle', 'report waiting for a poll', 'USB packet on the wire', 'DMA into RAM', 'interrupt → CPU', 'driver running', 'done'];
          const cpuDoing = () => I.phase === 4 ? 'saving state…' : I.phase === 5 ? 'usbhid driver' : 'music player';
          const draw = () => {
            const extra = Iso.pill(7.7, 4.9, 0.75, 'CPU: ' + cpuDoing(), I.phase === 4 || I.phase === 5 ? 'on' : 'soft', 70) + (I.poll ? Iso.pill(6.7, 7.6, 0.5, 'poll?', 'acc', 40) : '');
            const map = { 1: 'mcu', 2: 'usb', 3: 'ram', 4: 'cpu', 5: 'cpu' };
            drawMachine(api, { active: null, letter: 'A', pressed: I.phase >= 1 && I.phase < 6, lit: new Set(map[I.phase] ? [map[I.phase]] : []), extra });
          };
          const clear = () => { tm.forEach(clearTimeout); tm = []; };
          const press = () => {
            if (I.phase > 0 && I.phase < 6) return; clear();
            I.phase = 1; const per = I.fast ? 100 : 800; const wait = per - (performance.now() % per); I.waited = wait / 100;
            draw(); api.refresh();
            const seq = [[wait, 2], [wait + 700, 3], [wait + 1300, 4], [wait + 1900, 5], [wait + 2900, 6]];
            seq.forEach(([t, p]) => tm.push(setTimeout(() => { I.phase = p; draw(); api.refresh(); if (p === 6) api.toast('⚡ The CPU handled the key in microseconds, then went back to the music'); }, t)));
          };
          iv = setInterval(() => { I.poll = !I.poll; if (I.phase === 0 || I.phase === 6 || I.phase === 1) draw(); }, 200);
          onClick(api, id => { if (id === 'key') press(); });
          realKeys(api, press);
          const o = api.overlay(`<button class="sbtn pri" id="pr">⌨ Press A</button><button class="sbtn ${I.fast ? 'pri' : ''}" id="fs">${I.fast ? '1000 Hz polling' : '125 Hz polling'}</button>`, 'bottom');
          o.querySelector('#pr').onclick = press;
          o.querySelector('#fs').onclick = e => { I.fast = !I.fast; e.target.textContent = I.fast ? '1000 Hz polling' : '125 Hz polling'; e.target.classList.toggle('pri', I.fast); api.refresh(); };
          api.onLeave(() => { clear(); clearInterval(iv); I.phase = 0; });
          draw();
          void PH;
        },
        code: st => ({ title: 'Interrupt handling (pseudocode)', lines: ['<span class="c">; CPU, between two instructions:</span>', '<span class="k">if</span> irq_pending:', '    push flags, pc    <span class="c">; save place</span>', '    pc = idt[usb]     <span class="c">; to handler</span>', 'usb_handler:', '    report = dma_buf  <span class="c">; in RAM</span>', '    input_report_key(KEY_A, <span class="n">1</span>)', '    iret              <span class="c">; resume</span>'],
          hl: { 0: [], 1: [], 2: [], 3: [], 4: [1, 2, 3], 5: [5, 6], 6: [7] }[st.irq.phase] }),
        panel: st => { const I = st.irq; return { title: 'This keypress', rows: [{ k: 'Phase', v: ['idle', 'waiting for poll', 'on the wire', 'DMA to RAM', 'interrupt', 'driver', 'done'][I.phase], hl: true }, { k: 'Waited for poll', sub: 'real time', v: I.phase ? I.waited.toFixed(1) + ' ms' : '–' }, { k: 'Polling', v: I.fast ? 'every 1 ms' : 'every 8 ms' }],
          foot: 'Animation slowed about 100×. The interrupt and driver really take a few microseconds.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'The OS hands it to the app', tag: 'Concept',
        body: `<p>The driver drops a "key A down" event into the ${L('os', "operating system's")} <b>input queue</b>. Your text editor has been <b>asleep</b>, blocked waiting for exactly this.</p>
               <p>The ${L('scheduling', 'scheduler')} marks it <b>ready</b> and gives it a CPU core. The app reads the event and inserts the letter into its <b>text buffer</b> in ${L('ram', 'RAM')}.</p>`,
        note: ['Sleeping is good', 'An app waiting for input uses no CPU at all. That\'s why a laptop with ten open apps can still sip battery.'],
        scene(api) {
          const st = api.st, O = st.os; let tm = [];
          const PROCS = [['editor', 'EDITOR'], ['browser', 'BROWSER'], ['music', 'MUSIC']];
          const state = p => p === 'editor' ? ['SLEEPING', 'SLEEPING', 'READY', 'RUNNING', 'RUNNING', 'SLEEPING'][O.phase] : p === 'music' ? (O.phase === 3 || O.phase === 4 ? 'READY' : 'RUNNING') : 'SLEEPING';
          const draw = () => {
            Iso.reset(31); let s = Iso.box(-0.6, -0.6, -0.4, 13.2, 7.4, 0.4, { cls: 'board' });
            // queue
            s += Iso.box(0, 0.2, 0, 6.2, 1.2, 0.15, { cls: 'plain', extra: Iso.textL(3.1, 1.4, 0.08, 'INPUT EVENT QUEUE', '', 8) });
            if (O.phase === 1) s += Iso.box(4.8, 0.4, 0.15, 0.8, 0.8, 0.6, { cls: 'on pop', extra: Iso.textL(5.2, 1.2, 0.45, 'A↓', '', 10) });
            // CPU core
            const onCore = state('editor') === 'RUNNING' ? 'EDITOR' : 'MUSIC';
            s += Iso.box(9.4, 0.0, 0, 2.6, 2.2, 1.0, { cls: onCore === 'EDITOR' ? 'on' : '', extra: Iso.textL(10.7, 2.2, 0.5, 'CPU CORE', '', 11) });
            s += Iso.pill(10.7, 1.1, 1.0, 'running: ' + onCore.toLowerCase(), onCore === 'EDITOR' ? 'on' : 'soft', 40);
            PROCS.forEach(([k, lab], i) => {
              const x = i * 3.4, stt = state(k), cls = stt === 'RUNNING' ? 'keypress-ok' : stt === 'READY' ? 'on' : 'keypress-dim';
              s += Iso.box(x, 3.8, 0, 2.4, 1.8, stt === 'SLEEPING' ? 0.5 : 1.0, { cls, extra: Iso.textL(x + 1.2, 5.6, stt === 'SLEEPING' ? 0.25 : 0.5, lab, '', 10) });
              s += Iso.pill(x + 1.2, 4.7, stt === 'SLEEPING' ? 0.5 : 1.0, stt.toLowerCase() + (stt === 'SLEEPING' ? ' 💤' : ''), stt === 'RUNNING' ? 'acc' : stt === 'READY' ? 'on' : 'soft', 30);
            });
            if (O.phase >= 4) s += Iso.pill(1.2, 6.4, 0, `text buffer: "${O.buf}"`, 'acc', 0);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const press = ch => {
            if (O.phase > 0 && O.phase < 5) return; tm.forEach(clearTimeout); tm = [];
            O.ch = ch || 'A'; O.phase = 1; draw(); api.refresh();
            [[900, 2], [1800, 3], [2700, 4], [4200, 5]].forEach(([t, p]) => tm.push(setTimeout(() => { O.phase = p; if (p === 4) O.buf = (O.buf || 'Hello ').slice(-12) + O.ch.toLowerCase(); draw(); api.refresh(); if (p === 5) api.toast('💤 Letter stored. The editor goes back to sleep until the next key'); }, t)));
          };
          realKeys(api, press);
          const o = api.overlay(`<button class="sbtn pri" id="pr">⌨ Press A</button>`, 'bottom');
          o.querySelector('#pr').onclick = () => press('A');
          api.onLeave(() => { tm.forEach(clearTimeout); O.phase = 0; });
          O.buf = O.buf || 'Hello '; draw();
        },
        code: st => ({ title: 'The editor\'s main loop (C, Linux)', lines: ['<span class="k">struct</span> input_event ev;', '<span class="k">for</span> (;;) {', '    read(fd, &ev, <span class="k">sizeof</span> ev);   <span class="c">// sleeps here</span>', '    <span class="c">// ev.type = EV_KEY, ev.code = KEY_A (30), ev.value = 1</span>', '    <span class="k">if</span> (ev.type == EV_KEY && ev.value == <span class="n">1</span>)', '        buffer_insert(&doc, key_to_char(ev.code));', '    request_redraw();', '}'],
          hl: [[2], [2], [2], [3, 4], [5, 6], [2]][st.os.phase] }),
        panel: st => ({ title: 'Processes', rows: [{ k: 'Event', v: st.os.phase >= 1 && st.os.phase < 5 ? 'KEY_A down' : '–' }, { k: 'Editor', v: ['sleeping', 'sleeping', 'ready', 'running', 'running', 'sleeping'][st.os.phase], hl: st.os.phase === 3 || st.os.phase === 4 }, { k: 'Text buffer', v: `"${st.os.buf || 'Hello '}"` }],
          foot: 'See ' + L('processes', 'Processes & Threads') + ' for sleeping and waking, and ' + L('text', 'Text & Pictures') + ' for how the letter is stored as a byte.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'From letter to pixels', tag: 'Concept',
        body: `<p>The app draws the new glyph, the ${L('gpu', 'GPU')} composites every window into the <b>framebuffer</b>, and the ${L('display', 'display')} reads that memory out <b>row by row</b>, about 60 times a second.</p>
               <p>Type letters, then render. The amber sweep is the display's refresh scanning down the screen.</p>`,
        note: ['Waiting for the beam', 'A finished frame waits for the next refresh. At 60 Hz that\'s up to 16.7 ms, a big slice of the total delay.'],
        scene(api) {
          const st = api.st, X = st.px; let iv;
          const W = 20, H = 9;
          const pix = () => { const g = []; const t = (X.text || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); [...t].forEach((ch, k) => { const f = FONT[ch]; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (f[r * 5 + c] === '1') g.push([1 + k * 6 + c, 1 + r]); }); return g; };
          const draw = () => {
            Iso.reset(22); let s = Iso.box(-0.6, -0.6, -0.4, W * 1.05 + 0.7, H * 1.05 + 0.7, 0.4, { cls: 'board' });
            const set = new Set(pix().map(([x, y]) => x + ',' + y));
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
              const onFb = X.phase >= 1 && set.has(x + ',' + y), shown = onFb && (X.phase === 3 || (X.phase === 2 && y <= X.row)), scan = X.phase === 2 && y === X.row;
              s += Iso.box(x * 1.05, y * 1.05, 0, 0.95, 0.95, shown ? 0.7 : onFb ? 0.25 : 0.12, { cls: shown ? 'on' : onFb ? 'keypress-ok' : scan ? 'keypress-dim' : 'plain' });
            }
            s += Iso.pill(W * 0.52, -0.3, 0.2, ['framebuffer empty', 'GPU wrote the framebuffer (teal)', `refresh scanning row ${X.row}`, 'pixels lit ✓'][X.phase], X.phase === 3 ? 'acc' : X.phase === 2 ? 'on' : 'soft', 26);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const render = () => {
            clearInterval(iv); X.phase = 1; X.row = -1; draw(); api.refresh();
            setTimeout(() => { X.phase = 2; X.row = 0; iv = setInterval(() => { X.row++; if (X.row >= H) { clearInterval(iv); X.phase = 3; api.toast('🖥 One refresh later, the letters are light'); } draw(); api.refresh(); }, 160); draw(); }, 900);
          };
          const o = api.overlay(`<input class="sinput" id="tx" maxlength="3" value="${X.text}" style="width:120px">` + `<button class="sbtn pri" id="rd">▶ Render & refresh</button>`, 'bottom');
          o.querySelector('#tx').oninput = e => { X.text = e.target.value; X.phase = 0; draw(); api.refresh(); };
          o.querySelector('#rd').onclick = render;
          api.onLeave(() => clearInterval(iv));
          draw();
        },
        code: st => ({ title: 'Pixels in memory', lines: ['<span class="c">// framebuffer: one 32-bit colour per pixel</span>', 'uint32_t fb[height][width];', '', '<span class="c">// GPU / compositor</span>', 'draw_glyph(fb, x, y, font[<span class="s">\'' + ((st.px.text || 'A')[0] || 'A').toUpperCase() + '\'</span>]);', '', '<span class="c">// display controller, every 16.7 ms</span>', '<span class="k">for</span> row <span class="k">in</span> <span class="n">0</span>..height: send_to_panel(fb[row]);'],
          hl: [[1], [4], [7], [7]][st.px.phase] }),
        panel: st => ({ title: 'This frame', rows: [{ k: 'Text', v: (st.px.text || '').toUpperCase() || '–' }, { k: 'Stage', v: ['idle', 'framebuffer written', 'scanning out', 'on screen'][st.px.phase], hl: true }, { k: 'Real screen', sub: '1920 × 1080 × 4 bytes', v: '≈ 8 MB / frame' }],
          foot: 'At 60 Hz the display moves about half a gigabyte of pixels per second out of that memory.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Where the milliseconds go', tag: 'Big idea',
        body: `<p>Add up the stages. The computing itself is tiny; most of the time is <b>waiting</b>: for the switch to settle, for the next USB poll, for the next screen refresh.</p>
               <p>Try a gaming keyboard and a 144 Hz monitor, or a heavy app. Press any key to race the timeline.</p>`,
        note: ['Real measurements', 'In 2017 Dan Luu measured keypress-to-screen delay on many computers. The fastest was a 1983 <b>Apple IIe</b> at about 30 ms; many modern machines took 50 to 100 ms or more, mostly from software layers.'],
        scene(api) {
          const st = api.st; let raf;
          const draw = () => {
            const P = lat(st), tot = P.reduce((a, p) => a + p[1], 0), top = 60, scale = 380 / top;
            let g = `<svg class="scene keypress-f" viewBox="0 0 640 400"><text x="20" y="30" style="font-size:17px">Total: ${tot.toFixed(1)} ms</text><text class="sub" x="620" y="30" text-anchor="end">${st.playT >= tot ? `"${st.lastKey}" is on screen` : st.playT >= 0 ? 'travelling…' : 'press any key'}</text>`, x = 190;
            for (let ms = 0; ms <= top; ms += 10) { const gx = 190 + ms * scale; g += `<line class="grid" x1="${gx}" x2="${gx}" y1="56" y2="${66 + P.length * 38}"/><text class="sub" x="${gx}" y="52" text-anchor="middle">${ms}</text>`; }
            P.forEach(([n, d, c], i) => {
              const y = 66 + i * 38, w = Math.max(d * scale, 2), lit = st.playT < 0 || st.playT >= (x - 190) / scale;
              g += `<text x="180" y="${y + 17}" text-anchor="end">${n}</text><rect x="${x}" y="${y}" width="${w}" height="24" rx="5" fill="${c}" opacity="${lit ? 1 : 0.25}"/><text class="sub" x="${x + w + 6}" y="${y + 17}">${fmtMs(d)} ms</text>`;
              x += w;
            });
            if (st.playT >= 0) { const hx = 190 + Math.min(st.playT, tot) * scale; g += `<line class="head" x1="${hx}" x2="${hx}" y1="56" y2="${66 + P.length * 38}"/>`; }
            put(api, g + '</svg>');
          };
          const go = ch => {
            cancelAnimationFrame(raf); st.lastKey = ch || 'A'; const tot = lat(st).reduce((a, p) => a + p[1], 0), t0 = performance.now();
            const f = now => { st.playT = (now - t0) / 60; draw(); if (st.playT < tot) raf = requestAnimationFrame(f); else { api.refresh(); api.toast(`⌨ → 🖥 "${st.lastKey}" in <b>${tot.toFixed(0)} ms</b> (slowed 60× so you can watch)`); } };
            raf = requestAnimationFrame(f);
          };
          realKeys(api, go);
          const lbl = { fast: '🎮 1000 Hz keyboard', hz144: '🖥 144 Hz monitor', slowApp: '🐌 Heavy app' };
          const o = api.overlay(Object.keys(lbl).map(k => `<button class="sbtn ${st[k] ? 'pri' : ''}" data-t="${k}">${lbl[k]}</button>`).join('') + `<button class="sbtn pri" id="go">⌨ Press</button>`, 'bottom');
          o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; st[k] = !st[k]; b.classList.toggle('pri', st[k]); st.playT = -1; draw(); api.refresh(); });
          o.querySelector('#go').onclick = () => go('A');
          api.onLeave(() => { cancelAnimationFrame(raf); st.playT = -1; });
          draw();
        },
        code: st => { const P = lat(st); return { title: 'Latency budget', lines: P.map(([n, d]) => `${n.padEnd(26)} <span class="n">${fmtMs(d).padStart(5)} ms</span>`).concat(['', `<span class="k">total</span>${' '.repeat(22)}<span class="n">${P.reduce((a, p) => a + p[1], 0).toFixed(1).padStart(5)} ms</span>`]), hl: [P.length + 1] }; },
        panel: st => { const P = lat(st), tot = P.reduce((a, p) => a + p[1], 0), wait = P[0][1] + P[2][1] + P[5][1] + P[6][1]; return { title: 'Budget', rows: [{ k: 'Total', v: tot.toFixed(1) + ' ms', hl: true }, { k: 'Waiting', sub: 'switch, poll, refresh, panel', v: Math.round(wait / tot * 100) + '%' }, { k: 'Actual computing', v: Math.round((P[3][1] + P[4][1]) / tot * 100) + '%' }],
          foot: 'Typical values; real ones vary by hardware and software. Humans start to notice delay at roughly 50 to 100 ms.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'You now understand the whole machine', tag: 'Recap',
        body: `<p>🎉 From a ${L('transistors', 'transistor')} flipping, through ${L('gates', 'gates')}, ${L('adders', 'adders')}, ${L('fetch', 'the CPU\'s cycle')}, ${L('cache', 'caches')}, ${L('interrupts', 'interrupts')}, ${L('scheduling', 'the scheduler')} and ${L('network', 'networks')}, all the way to lit pixels: <b>you can now follow a keypress through every layer of a computer.</b></p>
               <p>That's the whole machine. Nothing in it is magic anymore. Press any key for a victory lap.</p>`,
        quiz: [
          { q: 'How does the computer learn that a USB key was pressed?', o: ['The keyboard sends electricity straight to the screen', 'The computer polls the keyboard; the report arrives by DMA and an interrupt wakes the CPU', 'The CPU checks every key a billion times a second', 'The monitor tells the CPU'], a: 1, why: 'Polling + DMA + an interrupt: the CPU only gets involved when there\'s news.' },
          { q: 'While waiting for your next keypress, the text editor is…', o: ['Spinning at 100% CPU', 'Asleep, blocked on input, until the scheduler wakes it', 'Turned off', 'Running in the GPU'], a: 1, why: 'Blocked processes use no CPU until their event arrives.' },
          { q: 'Where does most keypress-to-screen delay usually come from?', o: ['The CPU adding numbers', 'Waiting: switch settling, USB polling and screen refresh', 'Electricity being slow in wires', 'The keyboard\'s plastic'], a: 1, why: 'The actual computation takes microseconds; the waits take milliseconds.' },
        ],
        scene(api) {
          const st = api.st; let tm;
          const all = new Set(Object.keys(ANCH));
          const draw = (text, act) => drawMachine(api, { lit: all, letter: 'A', text, shown: true, active: act });
          let shown = 'YOU!';
          const lap = ch => {
            clearTimeout(tm); let j = 0; shown = (ch || 'A');
            const step = () => { draw(shown, j); j++; if (j < STAGES.length) tm = setTimeout(step, 180); else tm = setTimeout(() => { draw(shown + '!', null); api.toast('🏆 You understand the whole machine!'); }, 250); };
            step();
          };
          realKeys(api, lap);
          const o = api.overlay(`<button class="sbtn pri" id="cl">🎉 Victory lap</button>`, 'bottom');
          o.querySelector('#cl').onclick = () => lap('A');
          api.onLeave(() => clearTimeout(tm));
          draw(shown, null); void st;
        },
        panel: () => ({ title: 'The whole course', rows: [
          { k: L('bits', 'Information'), sub: 'bits, text, numbers', v: '01' }, { k: L('transistors', 'Logic'), sub: 'transistors → gates → memory', v: 'AND' },
          { k: L('alu', 'The CPU'), sub: 'fetch, decode, execute', v: 'PC' }, { k: L('ram', 'Memory'), sub: 'RAM, caches, virtual memory', v: '100 ns' },
          { k: L('bus', 'Input & output'), sub: 'buses, interrupts, pixels', v: 'IRQ' }, { k: L('os', 'Software'), sub: 'OS, processes, files, compilers', v: 'main()' },
          { k: L('network', 'Networking'), sub: 'packets, TCP, the web', v: 'HTTP' }, { k: L('gpu', 'The big picture'), sub: 'GPUs, security, this!', v: '✓' }].map(r => ({ ...r, k: `<span class="keypress-list">${r.k}</span>` })),
          foot: 'Pick any lesson to revisit. Thank you for following the machine all the way down.' }),
      },
    ],
  });
  Course.lessons.keypress.steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
