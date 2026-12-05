// Lesson · Booting Up
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .boot-scr{fill:#0b0d10;stroke:var(--stroke);stroke-width:1.2;transition:fill .3s}
    svg .boot-scr.on{fill:#0f2236}
    svg .boot-st{fill:#9fe8b0;font-family:var(--mono);font-weight:600;pointer-events:none}
    svg .box.ok .ft{fill:#3ccf6e} svg .box.ok .fr{fill:#1f9a4b}
    svg .box.bad .ft{fill:#ff5a5a} svg .box.bad .fr{fill:#b23b3b}
    .boot-tl{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px 8px;max-width:640px}
    .boot-tl button{border:0;background:var(--panel2);border-radius:8px;padding:5px 8px;font:600 12px var(--sans);cursor:pointer}
    .boot-tl button.past{background:var(--accent-soft);color:var(--accent-ink)}
    .boot-tl button.act{background:var(--on);color:#2a1d00}
    .boot-tl .sep{color:var(--ink3);font-size:11px}
    .boot-grub{background:#1b1f6e;color:#e8e8f0;font:13px/1.5 var(--mono);border:2px solid #9aa0ff;border-radius:6px;padding:8px 10px;width:380px}
    .boot-grub .h{text-align:center;color:#c9ccff;font-size:12px;margin-bottom:4px}
    .boot-grub button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:1px 8px;cursor:pointer;border-radius:3px}
    .boot-grub button:hover,.boot-grub button.sel{background:#e8e8f0;color:#1b1f6e}
    .boot-grub .f{font-size:11px;color:#c9ccff;margin-top:4px}
    .boot-gantt text{font:600 12px var(--sans);fill:var(--ink)} .boot-gantt .ax{font:11px var(--mono);fill:var(--ink2)}
    .boot-gantt .bar{fill:var(--panel);stroke:var(--line);stroke-width:1.5;transition:fill .2s}
    .boot-gantt .bar.run{fill:var(--on);stroke:var(--on)} .boot-gantt .bar.done{fill:var(--accent);stroke:var(--accent)}
    .boot-gantt .grid{stroke:var(--line);stroke-width:1} .boot-gantt .dep{stroke:var(--ink3);stroke-width:1.4;fill:none;stroke-dasharray:3 3}
    .boot-gantt .head{stroke:var(--bad);stroke-width:2} .boot-gantt .login rect{fill:var(--panel);stroke:var(--ink);stroke-width:1.5}
    .boot-gantt .login.on rect{fill:var(--accent-soft);stroke:var(--accent)}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };

  // ---------- the isometric motherboard ----------
  const C = {
    psu: { x: .4, y: .4, w: 2.6, d: 2.2, h: 1.5, l: 'PSU', fs: 13 },
    ram0: { x: 7.2, y: .6, w: 4.2, d: .35, h: 1.1, l: 'RAM', fs: 10 },
    ram1: { x: 7.2, y: 1.3, w: 4.2, d: .35, h: 1.1, l: 'RAM', fs: 10 },
    cpu: { x: 4.2, y: 2.8, w: 2.2, d: 2.2, h: .6, l: 'CPU', fs: 13 },
    flash: { x: .9, y: 4.6, w: 1.7, d: 1.1, h: .42, l: 'FIRMWARE', fs: 7.5 },
    gpu: { x: 7.6, y: 4.4, w: 3.6, d: 1.3, h: .9, l: 'GPU', fs: 12 },
    ssd: { x: 3.6, y: 6.8, w: 3.8, d: 1, h: .42, l: 'NVMe SSD', fs: 8.5 },
    lan: { x: 8.2, y: 7.5, w: 1.3, d: .9, h: .6, l: 'LAN', fs: 9 },
    usb: { x: 10.3, y: 7.5, w: 1.5, d: .6, h: .45, l: 'USB', fs: 8 },
    pwr: { x: .7, y: 7.4, w: .9, d: .9, h: .3, l: '', fs: 8 },
  };
  const grp = k => k.startsWith('ram') ? 'ram' : k;
  const ctr = k => { const c = C[k === 'ram' ? 'ram1' : k]; return [c.x + c.w / 2, c.y + c.d / 2, 0.02]; };
  const top = k => { const c = C[k === 'ram' ? 'ram0' : k]; return [c.x + c.w / 2, c.y + c.d / 2, c.h]; };
  // repaint without replaying the stage's fade-in (so fast animations stay visible)
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const inS = (s, k) => !!s && (s.has ? s.has(k) : s.includes(k));

  // o: lit, ok, bad, gone, click, wires [[a,b]], screen [lines], pills [{at,t,cls,lift}], halo [ids], noUsb
  function drawBoard(api, o = {}) {
    Iso.reset(31);
    let s = '';
    const M = { x: 2.5, y: -1.8, w: 6.8, d: .3, h: 3.7, z: -.4 }, yf = M.y + M.d + .001;
    s += Iso.box(M.x, M.y, M.z, M.w, M.d, M.h, { cls: 'plain' });
    const on = o.screen && o.screen.length;
    s += Iso.poly([[M.x + .25, yf, M.z + .35], [M.x + M.w - .25, yf, M.z + .35], [M.x + M.w - .25, yf, M.z + M.h - .25], [M.x + .25, yf, M.z + M.h - .25]], 'boot-scr' + (on ? ' on' : ''));
    (o.screen || []).forEach((t, i) => s += Iso.textL(M.x + M.w / 2, yf, M.z + M.h - .75 - i * .62, t, 'boot-st', 11));
    s += Iso.box(-.3, -.3, -.4, 12.4, 9.4, .4, { cls: 'board' });
    (o.wires || []).forEach(([a, b]) => s += Iso.line([ctr(a), ctr(b)], 'wire live'));
    Object.keys(C).filter(k => k !== 'usb' || !o.noUsb)
      .sort((a, b) => (C[a].x + C[a].w / 2 + C[a].y + C[a].d / 2) - (C[b].x + C[b].w / 2 + C[b].y + C[b].d / 2))
      .forEach(k => {
        const c = C[k], g = grp(k);
        let cls = inS(o.gone, g) ? 'ghost' : inS(o.bad, g) ? 'bad' : inS(o.ok, g) ? 'ok' : inS(o.lit, g) ? 'on' : (k === 'pwr' ? 'plain' : '');
        if (inS(o.click, g)) cls += ' click';
        s += Iso.box(c.x, c.y, 0, c.w, c.d, c.h, { cls, id: inS(o.click, g) ? g : null, extra: c.l && !inS(o.gone, g) ? Iso.textL(c.x + c.w / 2, c.y + c.d, c.h / 2, c.l, '', c.fs) : '' });
      });
    (o.halo || []).forEach(k => { const [x, y, z] = top(k); s += Iso.halo(x, y, z, 55); });
    (o.pills || []).forEach(p => { const [x, y, z] = top(p.at); s += Iso.pill(x, y, z, p.t, p.cls || '', p.lift ?? 46); });
    if (o.padB) Iso.P(12.1, 9.1, -o.padB);
    paint(api, Iso.svg(s, 30, 560, 420));
  }

  // ---------- the boot timeline ----------
  const ST = [
    { n: 'Off', who: 'nobody', lit: [], scr: [] },
    { n: 'Power', who: 'hardware', lit: ['psu', 'pwr'], wires: [['psu', 'cpu'], ['psu', 'gpu'], ['psu', 'ram']], scr: [] },
    { n: 'Reset vector', who: 'CPU', lit: ['cpu', 'flash'], wires: [['cpu', 'flash']], scr: [] },
    { n: 'POST', who: 'firmware', lit: ['flash'], ok: ['cpu', 'ram', 'gpu'], wires: [['cpu', 'ram'], ['cpu', 'gpu']], scr: ['POST: CPU  ok', 'Memory 16 GB  ok', 'Press F2 for setup'] },
    { n: 'Boot device', who: 'firmware', lit: ['flash', 'ssd'], wires: [['cpu', 'ssd']], scr: ['Boot order: NVMe, USB', 'Found EFI partition', 'Loading BOOTX64.EFI'] },
    { n: 'Bootloader', who: 'GRUB', lit: ['ssd', 'ram', 'cpu'], wires: [['ssd', 'ram']], scr: ['GNU GRUB 2.12', '> Ubuntu', '  Advanced options'] },
    { n: 'Kernel', who: 'Linux kernel', lit: ['cpu', 'ram', 'gpu', 'ssd', 'lan', 'usb'], wires: [['cpu', 'ram'], ['cpu', 'ssd'], ['cpu', 'gpu']], scr: ['[0.00] Linux 6.8.0', '[0.12] 8 CPUs up', '[1.35] Run /sbin/init'] },
    { n: 'init', who: 'systemd (PID 1)', lit: ['cpu', 'ram', 'ssd', 'lan'], wires: [['cpu', 'ram'], ['cpu', 'lan']], scr: ['[ OK ] Started Journal', '[ OK ] Started Network', '[ OK ] Started GDM'] },
    { n: 'Login', who: 'you', lit: ['gpu'], wires: [['cpu', 'gpu']], scr: ['Welcome', 'user: ada', 'password: ●●●●_'] },
  ];
  const drawStage = (api, i, extra = {}) => { const S = ST[i]; drawBoard(api, Object.assign({ lit: S.lit, ok: S.ok, wires: S.wires, screen: S.scr, halo: S.lit.filter(k => k !== 'pwr').slice(0, 1) }, extra)); };

  // flex rows in the code panel drop whitespace-only text runs, so pin them with no-break spaces
  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + '\u00a0'.repeat(sp.length))); return c; }; } }); return L; };
  Course.register(fixWS({
    id: 'boot',
    state: () => ({ tl: 0, pw: 0, rail: 0, ram: true, post: -1, postRes: {}, usb: true, ssdOK: true, mode: 'UEFI', scan: -1, found: null, grub: 0, load: null, kpct: 0, ipct: 0, kl: -1, sysT: 0, serial: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Press the power button', tag: 'Play',
        body: `<p>When you press power, the computer knows <b>nothing</b>. RAM is empty, and no program is loaded.</p>
               <p>So it starts with a tiny program, which loads a bigger one, which loads a bigger one. This relay is called <b>booting</b>. Press <b>Play</b>, or click any stage.</p>`,
        note: ['Why "boot"?', 'From <b>bootstrapping</b>: "pulling yourself up by your own bootstraps". Each stage lifts the next one into place.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const o = api.overlay(`<div class="boot-tl"><button class="sbtn pri" id="play" style="padding:5px 10px">▶ Play</button>${ST.map((S, i) => `<button data-s="${i}">${S.n}</button>`).join('<span class="sep">›</span>')}</div>`, 'bottom');
          const draw = () => {
            drawStage(api, st.tl, { padB: 4.5, click: st.tl === 0 ? ['pwr'] : [], pills: st.tl === 0 ? [{ at: 'pwr', t: 'click to power on', cls: 'soft blink', lift: 30 }] : [{ at: ST[st.tl].lit.filter(k => k !== 'pwr')[0] || 'gpu', t: ST[st.tl].who, cls: 'acc', lift: 60 }] });
            o.querySelectorAll('[data-s]').forEach(b => b.className = +b.dataset.s === st.tl ? 'act' : +b.dataset.s < st.tl ? 'past' : '');
            api.refresh();
          };
          const play = () => { t.clear(); if (st.tl >= ST.length - 1) st.tl = 0; const go = () => { if (st.tl < ST.length - 1) { st.tl++; draw(); t.after(1300, go); } else api.toast('🖥️ Booted! About 10 seconds of work, in 9 hand-offs.'); }; go(); };
          o.querySelector('#play').onclick = play;
          o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { t.clear(); st.tl = +b.dataset.s; draw(); });
          onClick(api, id => { if (id === 'pwr') play(); });
          draw();
        },
        code: st => ({ title: 'The relay, as pseudocode', lines: ['<span class="c">// each stage loads and starts the next</span>', 'psu.<span class="k">power_on</span>()          <span class="c">// voltages settle</span>', 'cpu.pc = <span class="n">0xFFFFFFF0</span>     <span class="c">// reset vector</span>', 'firmware.<span class="k">post</span>()       <span class="c">// self-test</span>', 'dev = firmware.<span class="k">find_boot</span>()', 'grub = <span class="k">load</span>(dev, <span class="s">"BOOTX64.EFI"</span>)', 'kernel = grub.<span class="k">load</span>(<span class="s">"vmlinuz"</span>)', 'kernel.<span class="k">start</span>(<span class="s">"/sbin/init"</span>)', '<span class="k">show_login</span>()'], hl: st.tl ? [st.tl] : [] }),
        panel: st => ({ title: 'Boot status', rows: [{ k: 'Stage', v: `${st.tl} / ${ST.length - 1}` }, { k: 'Now', v: ST[st.tl].n, hl: true }, { k: 'In charge', v: ST[st.tl].who }],
          foot: 'Notice how control is handed from <b>hardware</b> to <b>firmware</b> to <b>bootloader</b> to <b>kernel</b> to <b>init</b>. Each is a bigger, smarter program than the last.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Power good, then the reset vector', tag: 'Concept',
        body: `<p>First the power supply waits until its voltages are steady, then sends a <b>Power Good</b> signal. Only then is the CPU released from <b>reset</b>.</p>
               <p>A fresh CPU always looks in the same place for its first instruction: the <b>reset vector</b>. That address is wired to the <b>firmware chip</b>.</p>`,
        note: ['Remember TINY-8?', 'TINY-8 starts with <code>PC = 0</code>. A real x86 CPU starts at <code>0xFFFFFFF0</code>, 16 bytes below 4 GB. Same idea: a fixed starting address.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const p = st.pw, lit = [], pills = [], wires = [];
            if (p >= 1) { lit.push('psu', 'pwr'); wires.push(['psu', 'cpu'], ['psu', 'ram'], ['psu', 'gpu']); pills.push({ at: 'psu', t: p === 1 ? `ramping… ${Math.round(st.rail * 100)}%` : 'PWR_OK ✓', cls: p === 1 ? 'soft' : 'on', lift: 50 }); }
            if (p >= 3) { lit.push('cpu'); pills.push({ at: 'cpu', t: 'PC = 0xFFFFFFF0', cls: 'acc', lift: 58 }); }
            if (p >= 4) { lit.push('flash'); wires.push(['cpu', 'flash']); pills.push({ at: 'flash', t: p === 4 ? 'fetch EA 5B E0 00 F0' : 'firmware running', cls: 'on', lift: 50 }); }
            if (p === 0) pills.push({ at: 'pwr', t: 'click to power on', cls: 'soft blink', lift: 30 });
            drawBoard(api, { lit, wires, pills, click: ['pwr'], halo: p >= 4 ? ['flash'] : p >= 3 ? ['cpu'] : [], noUsb: true });
            api.refresh();
          };
          const run = () => {
            t.clear(); st.pw = 1; st.rail = 0; draw();
            const ramp = t.every(60, () => { st.rail = Math.min(1, st.rail + 0.08); draw(); if (st.rail >= 1) { clearInterval(ramp); t.after(400, () => { st.pw = 2; draw(); t.after(1100, () => { st.pw = 3; draw(); t.after(1300, () => { st.pw = 4; draw(); t.after(1500, () => { st.pw = 5; draw(); api.toast('The firmware is now in control'); }); }); }); }); } });
          };
          onClick(api, id => { if (id === 'pwr') run(); });
          const o = api.overlay(`<button class="sbtn pri" id="go">⏻ Power on</button><button class="sbtn" id="off">Switch off</button>`, 'bottom');
          o.querySelector('#go').onclick = run;
          o.querySelector('#off').onclick = () => { t.clear(); st.pw = 0; st.rail = 0; draw(); };
          draw();
        },
        code: st => ({ title: 'x86 CPU, straight out of reset', lines: ['<span class="c">; PSU: rails within ±5% → assert PWR_OK</span>', '<span class="c">; chipset releases the CPU from RESET</span>', 'CS:IP    = <span class="n">F000:FFF0</span>   <span class="c">; 16-bit real mode</span>', 'address  = <span class="n">0xFFFFFFF0</span>  <span class="c">; the reset vector</span>', '<span class="c">; top of memory is mapped to the flash chip</span>', '<span class="n">FFFFFFF0</span>: EA 5B E0 00 F0  <span class="k">jmp</span> F000:E05B', '<span class="c">; …now running firmware code</span>'],
          hl: [[], [0], [1], [2, 3], [4, 5], [6]][st.pw] }),
        panel: st => {
          const r = v => st.pw === 0 ? '0.00 V' : (st.pw === 1 ? v * st.rail : v).toFixed(2) + ' V';
          return { title: 'Power supply', rows: [{ k: '+12 V rail', v: r(12) }, { k: '+5 V rail', v: r(5) }, { k: '+3.3 V rail', v: r(3.3) }, { k: 'PWR_OK', sub: 'Power Good', v: st.pw >= 2 ? 'HIGH' : 'low', hl: st.pw >= 2 }, { k: 'CPU', v: st.pw >= 3 ? 'running' : st.pw >= 1 ? 'held in reset' : 'off', hl: st.pw >= 3 }],
            foot: 'The ATX standard says Power Good must wait <b>100–500 ms</b> after the voltages settle, so the CPU never runs on shaky power.' };
        },
      },
      // 3 ─────────────────────────────
      {
        title: 'POST: checking the hardware', tag: 'Play',
        body: `<p>The firmware (<b>BIOS</b> on old PCs, <b>UEFI</b> today) runs the <b>Power-On Self-Test</b>. It checks the CPU, sets up and tests RAM, finds the graphics card and storage.</p>
               <p>Run POST, then <b>pull out the RAM</b> and run it again.</p>`,
        note: ['Beep codes', 'With no RAM there is nowhere to run a graphics driver, so the board can only <b>beep</b>. The beep patterns differ by firmware vendor; the manual tells you what they mean.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const CH = ['cpu', 'ram', 'gpu', 'ssd', 'lan'];
          const draw = () => {
            const ok = CH.filter(k => st.postRes[k] === 'ok'), bad = CH.filter(k => st.postRes[k] === 'bad'), cur = CH[st.post];
            const pills = [];
            if (bad.length) pills.push({ at: 'ram', t: 'BEEP  BEEP  BEEP', cls: 'on blink', lift: 60 });
            else if (cur && !st.postRes[cur]) pills.push({ at: cur, t: 'testing…', cls: 'acc', lift: 50 });
            if (!st.ram && st.post < 0) pills.push({ at: 'ram', t: 'RAM removed', cls: 'soft', lift: 40 });
            const done = ok.length === CH.length;
            drawBoard(api, { lit: ['psu', 'flash', ...(cur && !st.postRes[cur] ? [cur] : [])], ok, bad, gone: st.ram ? [] : ['ram'], click: ['ram'], pills, noUsb: true, wires: cur ? [['cpu', cur === 'cpu' ? 'flash' : cur]] : [],
              screen: bad.length || !ok.includes('gpu') ? [] : ['POST: CPU  ok', `Memory ${ok.includes('ram') ? '16 GB  ok' : '…'}`, done ? 'Press F2 for setup' : 'Checking devices…'] });
            api.refresh();
          };
          const run = () => {
            t.clear(); st.post = 0; st.postRes = {}; draw();
            const next = () => {
              const k = CH[st.post];
              if (k === 'ram' && !st.ram) { st.postRes.ram = 'bad'; draw(); api.toast('💥 No memory found: POST halts and beeps'); return; }
              st.postRes[k] = 'ok';
              if (st.post < CH.length - 1) { st.post++; draw(); t.after(700, next); } else { st.post = CH.length; draw(); api.toast('✅ POST passed. On to finding a boot device.'); }
            };
            t.after(700, next);
          };
          const o = api.overlay(`<button class="sbtn pri" id="run">▶ Run POST</button><button class="sbtn" id="ram">${st.ram ? 'Pull out RAM' : 'Put RAM back'}</button>`, 'bottom');
          const toggle = () => { t.clear(); st.ram = !st.ram; st.post = -1; st.postRes = {}; o.querySelector('#ram').textContent = st.ram ? 'Pull out RAM' : 'Put RAM back'; draw(); };
          o.querySelector('#run').onclick = run; o.querySelector('#ram').onclick = toggle;
          onClick(api, id => { if (id === 'ram') toggle(); });
          draw();
        },
        code: st => ({ title: 'Firmware POST (simplified)', lines: ['<span class="k">check</span>(cpu)       <span class="c">// registers, cache</span>', 'mem = <span class="k">train_and_test</span>(ram)', '<span class="k">if</span> (!mem) { <span class="k">beep_forever</span>(); }', '<span class="k">init</span>(gpu)        <span class="c">// text on screen</span>', '<span class="k">init</span>(nvme)', '<span class="k">init</span>(network, usb)', '<span class="k">goto</span> find_boot_device;'],
          hl: st.postRes.ram === 'bad' ? [2] : st.post < 0 ? [] : [[0], [1], [3], [4], [5], [6]][st.post] }),
        panel: st => ({ title: 'Self-test results', rows: [['cpu', 'CPU'], ['ram', 'Memory'], ['gpu', 'Graphics'], ['ssd', 'Storage'], ['lan', 'Network & USB']].map(([k, n]) => ({ k: n, v: st.postRes[k] === 'ok' ? '✓ ok' : st.postRes[k] === 'bad' ? '✗ FAIL' : '…', hl: st.postRes[k] === 'bad' })),
          foot: 'Modern RAM must be <b>trained</b> at power-on: the firmware tunes signal timings for your exact sticks. That\'s why a new PC can sit on a black screen for a while the first time.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Finding a boot device', tag: 'Play',
        body: `<p>The firmware can't run an operating system itself. It walks a <b>boot order</b> list and asks each device: <i>do you carry a bootloader?</i> The first "yes" wins.</p>
               <p>Plug and unplug the USB stick, wipe the SSD, and press <b>Boot</b>.</p>`,
        note: ['Classic error', 'If every device says no, you get the famous <b>"No bootable device"</b> message.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const ORDER = ['usb', 'ssd', 'lan'], NAME = { usb: 'USB stick', ssd: 'NVMe SSD', lan: 'Network (PXE)' };
          const has = k => k === 'usb' ? st.usb : k === 'ssd' ? st.ssdOK : false;
          const draw = () => {
            const cur = ORDER[st.scan], pills = [], lit = ['psu', 'flash'], bad = [], ok = [];
            ORDER.forEach((k, i) => { if (i < st.scan) bad.push(k); });
            if (cur && st.found === null) { lit.push(cur); pills.push({ at: cur, t: 'bootloader?', cls: 'acc', lift: 50 }); }
            if (st.found) pills.push({ at: st.found, t: '✓ booting from here', cls: 'on', lift: 56 });
            if (!st.usb) pills.push({ at: 'usb', t: 'unplugged', cls: 'soft', lift: 36 });
            if (!st.ssdOK && st.scan < 0) pills.push({ at: 'ssd', t: 'wiped', cls: 'soft', lift: 36 });
            drawBoard(api, { lit, ok: st.found ? [st.found] : [], bad, gone: st.usb ? [] : ['usb'], click: ['usb', 'ssd'], pills, wires: cur ? [['cpu', cur]] : [],
              screen: st.found === '' ? ['No bootable device', 'found. Insert boot', 'disk and press a key'] : st.found ? ['Booting from', NAME[st.found], ''] : st.scan >= 0 ? ['Scanning boot order…'] : ['Boot order:', '1 USB  2 NVMe  3 PXE'] });
            api.refresh();
          };
          const boot = () => {
            t.clear(); st.scan = 0; st.found = null; draw();
            const step = () => {
              const k = ORDER[st.scan];
              if (has(k)) { st.found = k; draw(); api.toast(`Found a bootloader on the ${NAME[k]}`); return; }
              if (st.scan < ORDER.length - 1) { st.scan++; draw(); t.after(1000, step); } else { st.scan = ORDER.length; st.found = ''; draw(); }
            };
            t.after(1000, step);
          };
          const reset = () => { t.clear(); st.scan = -1; st.found = null; };
          const o = api.overlay(`<button class="sbtn pri" id="b">▶ Boot</button><button class="sbtn" id="u"></button><button class="sbtn" id="w"></button><button class="sbtn" id="m"></button>`, 'bottom');
          const labels = () => { o.querySelector('#u').textContent = st.usb ? 'Unplug USB' : 'Plug in USB'; o.querySelector('#w').textContent = st.ssdOK ? 'Wipe SSD' : 'Reinstall SSD'; o.querySelector('#m').textContent = 'Mode: ' + st.mode; };
          o.querySelector('#b').onclick = boot;
          o.querySelector('#u').onclick = () => { st.usb = !st.usb; reset(); labels(); draw(); };
          o.querySelector('#w').onclick = () => { st.ssdOK = !st.ssdOK; reset(); labels(); draw(); };
          o.querySelector('#m').onclick = () => { st.mode = st.mode === 'UEFI' ? 'BIOS' : 'UEFI'; labels(); api.refresh(); };
          onClick(api, id => { if (id === 'usb') o.querySelector('#u').click(); if (id === 'ssd') o.querySelector('#w').click(); });
          labels(); draw();
        },
        code: st => {
          const hl = st.scan < 0 ? [] : st.found ? [3] : st.found === '' ? [4] : [1, 2];
          return st.mode === 'UEFI'
            ? { title: 'UEFI: look for an EFI file', lines: ['<span class="k">for</span> dev <span class="k">in</span> boot_order:  <span class="c">// USB,NVMe,PXE</span>', '    esp = dev.<span class="k">find</span>(<span class="s">"EFI partition"</span>)', '    f = esp.<span class="k">open</span>(<span class="s">"\\EFI\\BOOT\\BOOTX64.EFI"</span>)', '    <span class="k">if</span> f: <span class="k">return run</span>(f)', '<span class="k">print</span>(<span class="s">"No bootable device"</span>)'], hl }
            : { title: 'Legacy BIOS: check sector 0', lines: ['<span class="k">for</span> dev <span class="k">in</span> boot_order:', '    mbr = dev.<span class="k">read</span>(sector=<span class="n">0</span>, size=<span class="n">512</span>)', '    ok = mbr[<span class="n">510</span>:<span class="n">512</span>] == [<span class="n">0x55</span>, <span class="n">0xAA</span>]', '    <span class="k">if</span> ok: <span class="k">copy to</span> <span class="n">0x7C00</span>, <span class="k">jump</span>', '<span class="k">print</span>(<span class="s">"No bootable device"</span>)'], hl };
        },
        panel: st => ({ title: 'Boot order', rows: [['usb', 'USB stick', st.usb], ['ssd', 'NVMe SSD', st.ssdOK], ['lan', 'Network (PXE)', false]].map(([k, n, h], i) => ({ k: `${i + 1}. ${n}`, sub: k === 'lan' ? 'no server' : h ? 'has bootloader' : k === 'usb' ? 'unplugged' : 'empty', v: st.found === k ? 'BOOT' : (st.scan > i || (st.scan === i && st.found !== null)) ? '✗' : '…', hl: st.found === k })),
          foot: st.mode === 'UEFI' ? 'UEFI reads a real file from a small FAT32 partition. Toggle <b>Mode</b> to see how 1980s BIOS did it.' : 'Legacy BIOS loads just the first <b>512 bytes</b> of the disk and checks for the magic <code>55 AA</code> at the end.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'The bootloader loads the kernel', tag: 'Play',
        body: `<p>The <b>bootloader</b> (on Linux usually <b>GRUB</b>) is a small program whose one job is to load the real operating system. It can offer a menu when several are installed.</p>
               <p>It copies the <b>kernel</b> and a starter disk image, the <b>initramfs</b>, from the SSD into RAM, then jumps into the kernel. Pick an entry.</p>`,
        note: ['Dual boot', 'Picking Windows makes GRUB <b>chainload</b> Windows Boot Manager, another bootloader. Bootloaders can hand off to bootloaders.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const ENT = ['Ubuntu', 'Ubuntu (recovery mode)', 'Windows Boot Manager'];
          let left = 5;
          const draw = () => {
            const L = st.load, pills = [];
            if (L === 'win') pills.push({ at: 'ram', t: 'bootmgfw.efi → RAM', cls: 'on', lift: 50 });
            else if (L) { pills.push({ at: 'ssd', t: st.kpct < 100 ? `vmlinuz ${st.kpct}%` : `initrd ${st.ipct}%`, cls: 'acc', lift: 50 }); if (st.ipct >= 100) pills.push({ at: 'cpu', t: 'jump to kernel!', cls: 'on', lift: 56 }); }
            drawBoard(api, { lit: L ? ['ssd', 'ram', ...(st.ipct >= 100 || L === 'win' ? ['cpu'] : [])] : ['psu'], wires: L ? [['ssd', 'cpu'], ['cpu', 'ram']] : [], pills, noUsb: true, padB: 7, halo: L ? ['ram'] : [],
              screen: L ? (L === 'win' ? ['Starting Windows…'] : ['Loading Linux 6.8.0…', 'Loading initial ramdisk', st.ipct >= 100 ? 'Starting kernel…' : '']) : ['GNU GRUB 2.12', '> ' + ENT[st.grub].slice(0, 20), `boots in ${left} s`] });
            api.refresh();
          };
          const o = api.overlay(`<div class="boot-grub"><div class="h">GNU GRUB  version 2.12</div>${ENT.map((e, i) => `<button data-e="${i}">${e}</button>`).join('')}<div class="f" id="cd"></div></div>`, 'bottom');
          const menu = () => { o.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('sel', +b.dataset.e === st.grub)); o.querySelector('#cd').textContent = st.load ? 'Loading…  (press Restart to see the menu again)' : `The highlighted entry will boot automatically in ${left}s.`; };
          const go = () => {
            t.clear(); st.kpct = 0; st.ipct = 0;
            st.load = st.grub === 2 ? 'win' : 'linux'; menu(); draw();
            if (st.load === 'win') { t.after(900, () => api.toast('Handed over to Windows Boot Manager')); return; }
            const iv = t.every(90, () => { if (st.kpct < 100) st.kpct = Math.min(100, st.kpct + 10); else st.ipct = Math.min(100, st.ipct + 5); draw(); if (st.ipct >= 100) { clearInterval(iv); api.toast('Kernel in RAM. GRUB\'s job is done.'); } });
          };
          const countdown = () => { t.clear(); st.load = null; left = 5; menu(); draw(); t.every(1000, () => { if (st.load) return; left--; menu(); draw(); if (left <= 0) go(); }); };
          o.querySelectorAll('[data-e]').forEach(b => { b.onmouseenter = () => { if (!st.load) { st.grub = +b.dataset.e; menu(); draw(); } }; b.onclick = () => { st.grub = +b.dataset.e; go(); }; });
          const o2 = document.createElement('button'); o2.className = 'sbtn'; o2.textContent = '↺ Restart'; o2.onclick = countdown; o.appendChild(o2);
          countdown();
        },
        code: st => ({ title: '/boot/grub/grub.cfg (trimmed)', lines: ['<span class="k">set</span> timeout=<span class="n">5</span>', '<span class="k">menuentry</span> <span class="s">\'Ubuntu\'</span> {', '  <span class="k">linux</span> /boot/vmlinuz root=/dev/nvme0n1p2 ro', '  <span class="k">initrd</span> /boot/initrd.img', '}', '<span class="k">menuentry</span> <span class="s">\'Ubuntu (recovery mode)\'</span> {', '  <span class="k">linux</span> /boot/vmlinuz root=/dev/nvme0n1p2 single', '  <span class="k">initrd</span> /boot/initrd.img', '}', '<span class="k">menuentry</span> <span class="s">\'Windows Boot Manager\'</span> {', '  <span class="k">chainloader</span> /EFI/Microsoft/Boot/bootmgfw.efi', '}'],
          hl: !st.load ? [0] : st.load === 'win' ? [10] : st.grub === 1 ? [st.kpct < 100 ? 6 : 7] : [st.kpct < 100 ? 2 : 3] }),
        panel: st => ({ title: 'Loading into RAM', rows: [{ k: 'Entry', v: ['Ubuntu', 'Recovery', 'Windows'][st.grub], hl: true }, { k: 'Kernel', sub: 'vmlinuz, compressed', v: st.load === 'linux' ? st.kpct + '%' : '—' }, { k: 'initramfs', sub: 'drivers to find the disk', v: st.load === 'linux' ? st.ipct + '%' : '—' }],
          foot: 'The kernel line ends with <b>parameters</b>, like <code>root=</code> (where the real file system lives) and <code>single</code> (rescue mode). The kernel reads these as it starts.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The kernel wakes up', tag: 'Deep dive',
        body: `<p>The kernel unpacks itself, asks the firmware which RAM is usable, turns on <b>virtual memory</b>, wakes the other CPU cores and <b>loads drivers</b> for every device it finds.</p>
               <p>Then it mounts the real file system and starts process number 1. Play the kernel's own log.</p>`,
        note: ['Try it yourself', 'On Linux, run <code>sudo dmesg</code> to read this log from your own last boot, with real timestamps in seconds.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const L = KLOG[st.kl], seen = KLOG.slice(0, st.kl).map(l => l[1]);
            drawBoard(api, { lit: L ? [L[1]] : ['psu'], ok: seen.filter(k => !L || k !== L[1]), wires: L && L[1] !== 'cpu' ? [['cpu', L[1]]] : [], halo: L ? [L[1]] : [], pills: L ? [{ at: L[1], t: L[2], cls: 'acc', lift: 56 }] : [],
              screen: KLOG.slice(Math.max(0, st.kl - 2), st.kl + 1).map(l => l[0].replace(/^\[\s*([\d.]+)\]/, (m, n) => `[${(+n).toFixed(2)}]`).slice(0, 25)) });
            api.refresh();
          };
          const stepf = () => { if (st.kl < KLOG.length - 1) { st.kl++; draw(); if (st.kl === KLOG.length - 1) api.toast('PID 1 started: the kernel steps back'); return true; } return false; };
          const o = api.overlay(`<button class="sbtn pri" id="p">▶ Play log</button><button class="sbtn" id="s">Step</button><button class="sbtn" id="r">Restart</button>`, 'bottom');
          o.querySelector('#p').onclick = () => { t.clear(); if (st.kl >= KLOG.length - 1) st.kl = -1; const go = () => { if (stepf()) t.after(1200, go); }; go(); };
          o.querySelector('#s').onclick = () => { t.clear(); stepf(); };
          o.querySelector('#r').onclick = () => { t.clear(); st.kl = -1; draw(); };
          draw();
        },
        code: st => ({ title: '$ dmesg   (example)', lines: KLOG.map(l => l[0].replace(/^(\[[^\]]+\])/, '<span class="n">$1</span>')), hl: st.kl >= 0 ? [st.kl] : [], dim: KLOG.map((l, i) => i).filter(i => i > st.kl) }),
        panel: st => ({ title: 'What the kernel just did', rows: [{ k: 'Step', v: st.kl < 0 ? '—' : `${st.kl + 1} / ${KLOG.length}` }, { k: 'Doing', v: st.kl < 0 ? 'waiting' : KLOG[st.kl][2], hl: st.kl >= 0 }, { k: 'Mode', v: st.kl < 0 ? '—' : 'kernel (ring 0)' }],
          foot: st.kl < 0 ? 'Press Play.' : KLOG[st.kl][3] }),
      },
      // 7 ─────────────────────────────
      {
        title: 'PID 1 and the login screen', tag: 'Play',
        body: `<p>The first program the kernel runs is <b>init</b>, process ID 1. On most Linux systems today that's <b>systemd</b>. It starts every background service: logging, devices, network, and finally the <b>login screen</b>.</p>
               <p>Old init systems started services <b>one after another</b>. systemd starts them <b>in parallel</b> once their dependencies are ready. Compare the two.</p>`,
        note: ['Your turn', '<code>systemd-analyze blame</code> lists which services slowed down your last boot.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const sch = schedule(st.serial), T = sch.total, W = 640, H = 400, x0 = 160, x1 = 610, sx = v => x0 + (x1 - x0) * v / 5;
            let s = `<svg class="scene boot-gantt" viewBox="0 0 ${W} ${H}">`;
            for (let k = 0; k <= 5; k++) s += `<line class="grid" x1="${sx(k)}" y1="30" x2="${sx(k)}" y2="${40 + UNITS.length * 36}"/><text class="ax" x="${sx(k)}" y="22" text-anchor="middle">${k} s</text>`;
            UNITS.forEach((u, i) => {
              const y = 40 + i * 36, [a, b] = sch.at[i], c = st.sysT >= b ? 'done' : st.sysT > a ? 'run' : '';
              s += `<text x="${x0 - 10}" y="${y + 15}" text-anchor="end">${u[0]}</text>`;
              s += `<rect class="bar ${c}" x="${sx(a)}" y="${y + 3}" width="${Math.max(2, sx(b) - sx(a))}" height="22" rx="5"/>`;
              if (!st.serial) u[2].forEach(d => { const [, db] = sch.at[d]; s += `<path class="dep" d="M${sx(db)} ${40 + d * 36 + 25} V${y + 14} H${sx(a)}"/>`; });
            });
            const gi = UNITS.findIndex(u => u[0] === 'login screen'), lon = st.sysT >= sch.at[gi][1];
            s += `<line class="head" x1="${sx(Math.min(st.sysT, 5))}" y1="30" x2="${sx(Math.min(st.sysT, 5))}" y2="${40 + UNITS.length * 36}"/>`;
            s += `<g class="login ${lon ? 'on' : ''}"><rect x="200" y="${H - 72}" width="240" height="56" rx="10"/><text x="320" y="${H - 50}" text-anchor="middle">${lon ? '🔒 Login: ada' : 'login screen not ready'}</text><text class="ax" x="320" y="${H - 30}" text-anchor="middle">${lon ? `ready at ${sch.at[gi][1].toFixed(1)} s` : `t = ${st.sysT.toFixed(1)} s`}</text></g>`;
            paint(api, s + '</svg>');
            api.refresh();
          };
          const play = () => { t.clear(); st.sysT = 0; const T = schedule(st.serial).total; const iv = t.every(50, () => { st.sysT = Math.min(T + .05, st.sysT + .05); draw(); if (st.sysT >= T) { clearInterval(iv); api.toast(st.serial ? `Serial: done in ${T.toFixed(1)} s` : `Parallel: done in ${T.toFixed(1)} s 🚀`); } }); };
          const o = api.overlay(`<button class="sbtn pri" id="p">▶ Boot services</button><button class="sbtn" id="m"></button>`, 'bottom');
          const lab = () => o.querySelector('#m').textContent = st.serial ? 'Mode: one by one (old init)' : 'Mode: parallel (systemd)';
          o.querySelector('#p').onclick = play;
          o.querySelector('#m').onclick = () => { st.serial = !st.serial; lab(); play(); };
          lab(); draw();
        },
        code: st => { const sch = schedule(st.serial), done = UNITS.map((u, i) => [sch.at[i][1], u[1]]).filter(x => x[0] <= st.sysT).sort((a, b) => a[0] - b[0]);
          return { title: 'Boot console', lines: done.length ? done.map(([, n]) => `[  <span class="n">OK</span>  ] Started <span class="s">${n}</span>`) : ['<span class="c">// press "Boot services"</span>'], hl: done.length ? [done.length - 1] : [] }; },
        panel: st => { const a = schedule(false).total, b = schedule(true).total;
          return { title: 'Boot time (illustrative)', rows: [{ k: 'One by one', v: b.toFixed(1) + ' s', hl: st.serial }, { k: 'In parallel', v: a.toFixed(1) + ' s', hl: !st.serial }, { k: 'Clock', v: st.sysT.toFixed(1) + ' s' }],
            foot: 'Dashed lines are <b>dependencies</b>: the network can\'t start before devices are detected. The rest can overlap. Next lesson: what the OS does once you\'re logged in.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>From a dead board to a login screen in a handful of hand-offs. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Right after reset, where does an x86 CPU get its first instruction?', o: ['From the SSD', 'From a fixed address, the reset vector, mapped to the firmware chip', 'From RAM, wherever the OS left it', 'From the keyboard'], a: 1, why: 'RAM is empty at power-on, so the first code must come from the firmware flash chip.' },
          { q: 'What is POST?', o: ['A message sent to the network', 'The firmware\'s power-on self-test of the hardware', 'The first process the kernel starts', 'A bootloader menu'], a: 1, why: 'Power-On Self-Test: check the CPU, train and test RAM, find devices.' },
          { q: 'Which order is right?', o: ['Kernel → firmware → bootloader → init', 'Firmware → bootloader → kernel → init', 'Bootloader → firmware → init → kernel', 'init → kernel → firmware → bootloader'], a: 1, why: 'Each stage loads the next, bigger one.' },
        ],
        scene(api) { drawStage(api, 8, { ok: ['cpu', 'ram', 'ssd', 'flash'], halo: ['gpu'] }); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Power Good', sub: 'steady voltage first', v: 'PWR_OK' }, { k: 'Reset vector', sub: 'fixed first address', v: '0xFFFFFFF0' }, { k: 'Firmware', sub: 'POST + boot order', v: 'UEFI' }, { k: 'Bootloader', sub: 'loads the kernel', v: 'GRUB' }, { k: 'PID 1', sub: 'starts everything else', v: 'systemd' }],
          foot: 'Next up: the <b>operating system</b>, the program that now runs the show.' }),
      },
    ],
  }));

  // [log line, component, short label, explanation]
  const KLOG = [
    ['[    0.000000] Linux version 6.8.0', 'cpu', 'kernel unpacked', 'The compressed kernel decompressed itself in RAM and started running at its entry point.'],
    ['[    0.000000] BIOS-e820: usable memory map', 'ram', 'memory map', 'The firmware hands over a map of which physical addresses are real, usable RAM.'],
    ['[    0.031000] Memory: 16 GB available', 'ram', 'paging on', 'The kernel builds page tables and switches on virtual memory, so every process will get its own address space.'],
    ['[    0.120000] smpboot: 8 CPUs activated', 'cpu', 'cores awake', 'Only one core ran until now. The kernel wakes the others and gives each its own scheduler queue.'],
    ['[    0.380000] pci 0000:01:00.0: VGA device', 'gpu', 'PCIe scan', 'The kernel walks the PCI Express bus and finds every device by its vendor and device ID.'],
    ['[    0.410000] nvme nvme0: 8/0/0 queues', 'ssd', 'NVMe driver', 'A matching driver is loaded for each device. The NVMe driver sets up one command queue per core.'],
    ['[    1.200000] EXT4-fs: mounted filesystem', 'ssd', 'root mounted', 'Using drivers from the initramfs, the kernel finds the real disk and mounts its root file system.'],
    ['[    1.350000] Run /sbin/init as init process', 'cpu', 'start PID 1', 'The kernel starts the first user program. From now on it mostly waits for system calls and interrupts.'],
  ];
  // [name, unit, deps, duration] — illustrative timings
  const UNITS = [
    ['journal', 'systemd-journald', [], .3],
    ['devices', 'systemd-udevd', [0], .8],
    ['mount disks', 'local-fs.target', [1], .6],
    ['network', 'NetworkManager', [1], 1.5],
    ['bluetooth', 'bluetooth.service', [1], .5],
    ['ssh server', 'ssh.service', [3], .4],
    ['login screen', 'gdm.service', [2], .7],
  ];
  function schedule(serial) {
    const at = []; let t = 0;
    UNITS.forEach((u, i) => { const a = serial ? t : Math.max(0, ...u[2].map(d => at[d][1])); at[i] = [a, a + u[3]]; t = at[i][1]; });
    return { at, total: Math.max(...at.map(x => x[1])) };
  }
})();
