// Lesson · The Operating System
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .box.ok .ft{fill:#3ccf6e} svg .box.ok .fr{fill:#1f9a4b}
    svg .box.bad .ft{fill:#ff5a5a} svg .box.bad .fr{fill:#b23b3b}
    .os-flat text{font:600 13px var(--sans);fill:var(--ink)} .os-flat .mono{font:600 12px var(--mono)} .os-flat .sm{font:500 11.5px var(--sans);fill:var(--ink2)}
    .os-flat .ring{fill:var(--panel);stroke:var(--line);stroke-width:2}
    .os-flat .ring.r0{fill:var(--face-l)} .os-flat .ring.faint{fill:var(--panel2);stroke-dasharray:5 4}
    .os-flat .r0t{fill:#fff;font:800 14px var(--sans)} .os-flat .gate{fill:var(--accent)} .os-flat .gate.open{fill:var(--on)}
    .os-flat .tok{transition:transform .7s cubic-bezier(.5,0,.3,1)} .os-flat .tok circle{fill:var(--on);stroke:var(--ink);stroke-width:1.5}
    .os-flat .tok.bad circle{fill:var(--bad)} .os-flat .tok text{font:700 11px var(--mono);fill:#2a1d00}
    .os-flat .flash{fill:var(--bad);opacity:0;animation:osflash .9s ease-out} @keyframes osflash{20%{opacity:.45}}
    .os-flat .band{fill:var(--panel);stroke:var(--line);stroke-width:1.5;transition:fill .3s} .os-flat .band.kern{fill:var(--panel2)}
    .os-flat .band.act{fill:var(--on-soft);stroke:var(--on)} .os-flat .bound{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:8 6}
    .os-flat .bl{font:700 11px var(--sans);letter-spacing:.08em;fill:var(--bad)}
    .os-flat .term{fill:#111317;stroke:var(--ink);stroke-width:1.5} .os-flat .termt{font:700 15px var(--mono);fill:#9fe8b0}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- step 1: apps, OS, hardware ----------
  const APPS = [['music', 'Music', '#e86fb0', '♪la'], ['editor', 'Editor', '#4d8dff', 'Hello'], ['game', 'Game', '#3ccf6e', 'BOOM']];
  const HW = [['cpu', 'CPU'], ['ram', 'RAM'], ['disk', 'DISK'], ['screen', 'SCREEN']];
  function interleave(words) { let out = '', i = 0; while (words.some(w => i < w.length)) { words.forEach(w => { if (i < w.length) out += w[i]; }); i++; } return out; }

  // ---------- step 3: the write() journey ----------
  const BANDS = [
    ['Your program', 'calls write(1, "hi\\n", 3)', 0],
    ['C library (libc)', 'puts arguments in registers', 0],
    ['syscall entry', 'entry_SYSCALL_64: save registers', 1],
    ['sys_write', 'check fd and buffer, copy bytes', 1],
    ['VFS', 'fd 1 → which file? → the terminal', 1],
    ['tty driver', 'talks to this specific device', 1],
    ['Hardware', 'the screen shows the text', 1],
  ];
  const PH = [ // [band index, label, mode, explanation]
    [0, 'write', 'user', 'Your program wants to print. It cannot touch the screen itself, so it calls <code>write()</code>.'],
    [1, 'write', 'user', 'The libc wrapper loads the <b>system call number</b> (1 = write on x86-64 Linux) and the arguments into registers.'],
    [2, 'trap!', 'kernel', 'The <code>syscall</code> instruction flips the CPU into <b>kernel mode</b> and jumps to one fixed kernel entry point. The program cannot choose where to land.'],
    [3, 'write', 'kernel', 'The kernel checks everything: is fd 1 open? Is the buffer really this program\'s memory? Then it copies the 3 bytes.'],
    [4, 'write', 'kernel', 'The <b>Virtual File System</b> looks up fd 1. It is the terminal, so the request goes to the terminal driver.'],
    [5, 'write', 'kernel', 'The <b>driver</b> knows the exact device. It turns "write these bytes" into what this hardware understands.'],
    [6, 'hi', 'kernel', 'The text appears on screen.'],
    [0, '3', 'user', '<code>sysret</code> drops back to user mode. <code>write</code> returns <b>3</b>: three bytes written.'],
  ];

  // ---------- step 4: drivers ----------
  const DEV = [
    { id: 'kbd', n: 'Keyboard', vid: '046d:c31c', drv: 'usbhid', dev: '/dev/input/event3' },
    { id: 'cam', n: 'Webcam', vid: '046d:0825', drv: 'uvcvideo', dev: '/dev/video0' },
    { id: 'pad', n: 'Game pad', vid: '045e:028e', drv: 'xpad', dev: '/dev/input/js0' },
    { id: 'mys', n: 'Mystery', vid: '1234:5678', drv: null, dev: null },
  ];

  // ---------- step 5: three OSes ----------
  const OSES = {
    Linux: { tint: '#f4a51c', kernel: 'Linux', kind: 'monolithic', call: 'write()', first: 'systemd', fs: 'ext4', drv: '.ko modules', shell: 'bash', apps: 'Firefox, VS Code' },
    Windows: { tint: '#4d8dff', kernel: 'NT kernel', kind: 'hybrid', call: 'NtWriteFile()', first: 'smss.exe', fs: 'NTFS', drv: '.sys drivers', shell: 'PowerShell', apps: 'Edge, Word' },
    macOS: { tint: '#b48cff', kernel: 'XNU', kind: 'hybrid (Mach + BSD)', call: 'write()', first: 'launchd', fs: 'APFS', drv: 'kexts / DriverKit', shell: 'zsh', apps: 'Safari, Xcode' },
  };

  // flex rows in the code panel drop whitespace-only text runs, so pin them with no-break spaces
  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + '\u00a0'.repeat(sp.length))); return c; }; } }); return L; };
  Course.register(fixWS({
    id: 'os',
    state: () => ({ osOn: true, act: null, ring: null, ringLog: [], ph: -1, plugged: {}, sel: null, os: 'Linux', chunk: 12, crossT: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A manager for the machine', tag: 'Concept',
        body: `<p>Many programs run at once, but there is one CPU, one RAM, one screen. Who decides who gets what? The <b>operating system</b>: a manager and referee between programs and hardware.</p>
               <p>Switch the OS <b>off</b>, then let all apps print at once, or let the game grab memory.</p>`,
        note: ['Before OSes', 'Early 1950s computers ran one program at a time. A human operator loaded each job by hand. The OS automated that operator, hence the name.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 12.8, 10, .4, { cls: 'board' });
            const ax = i => .8 + i * 3.8, hx = i => .4 + i * 3.05;
            const act = st.act;
            // wires
            APPS.forEach((a, i) => {
              const live = act === 'print' || (act === 'mem' && a[0] === 'game');
              const tgt = act === 'mem' ? 1 : 3;
              if (!live) return;
              if (st.osOn) { s += Iso.line([[ax(i) + 1.1, 1.9, .05], [ax(i) + 1.1, 4, .05]], 'wire live'); s += Iso.line([[hx(tgt) + 1.1, 5.2, .05], [hx(tgt) + 1.1, 7.2, .05]], 'wire live'); }
              else s += Iso.line([[ax(i) + 1.1, 1.9, .05], [hx(tgt) + 1.1, 7.2, .05]], 'wire live');
            });
            APPS.forEach((a, i) => {
              const crashed = act === 'mem' && !st.osOn && a[0] === 'editor';
              s += `<g style="--tint:${a[2]}">` + Iso.box(ax(i), .5, 0, 2.2, 1.4, 1.5, { cls: crashed ? 'bad' : 'tint', extra: Iso.textL(ax(i) + 1.1, 1.9, .75, crashed ? 'CRASHED' : a[1], 'big', 13) }) + '</g>';
            });
            s += Iso.box(.2, 4, 0, 11.6, 1.2, .55, { cls: st.osOn ? 'on' : 'ghost', id: 'os', extra: st.osOn ? Iso.textL(6, 5.2, .27, 'OPERATING SYSTEM', '', 12) : '' });
            HW.forEach((h, i) => s += Iso.box(hx(i), 7.2, 0, 2.2, 1.6, 1, { cls: 'plain' + ((act === 'print' && i === 3) || (act === 'mem' && i === 1) ? ' on' : ''), extra: Iso.textL(hx(i) + 1.1, 8.8, .5, h[1], '', 12) }));
            if (act === 'print') {
              const out = st.osOn ? APPS.map(a => a[3]).join(' │ ') : interleave(APPS.map(a => a[3]));
              s += Iso.pill(hx(3) + 1.1, 8, 1, out, st.osOn ? 'acc' : 'on', 52);
            }
            if (act === 'mem') s += Iso.pill(hx(1) + 1.1, 8, 1, st.osOn ? 'OS: "no, that\'s Editor\'s memory"' : 'Game overwrote Editor!', st.osOn ? 'acc' : 'on', 52);
            if (!act) s += Iso.pill(6, 4.6, .55, st.osOn ? 'OS: the referee' : 'no OS: free-for-all', st.osOn ? 'acc' : 'soft', 40);
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          const o = api.overlay(`<button class="sbtn" id="tog"></button><button class="sbtn pri" id="pr">🖨️ All apps print</button><button class="sbtn pri" id="mem">🎮 Game grabs memory</button>`, 'bottom');
          const lab = () => o.querySelector('#tog').textContent = st.osOn ? 'OS: ON' : 'OS: OFF';
          const fire = a => { t.clear(); st.act = a; draw(); if (!st.osOn) api.toast(a === 'print' ? 'Chaos: the letters are mixed together' : 'One buggy app took down another'); t.after(3200, () => { st.act = null; draw(); }); };
          o.querySelector('#tog').onclick = () => { st.osOn = !st.osOn; st.act = null; lab(); draw(); };
          o.querySelector('#pr').onclick = () => fire('print');
          o.querySelector('#mem').onclick = () => fire('mem');
          onClick(api, id => { if (id === 'os') o.querySelector('#tog').click(); });
          lab(); draw();
        },
        code: st => ({ title: 'What the OS manages', lines: ['<span class="c">// the OS shares out every resource</span>', '<span class="k">CPU</span>     → who runs now, and for how long', '<span class="k">memory</span>  → which bytes belong to whom', '<span class="k">devices</span> → one request at a time, in order', '<span class="k">files</span>   → names, folders, permissions'], hl: st.act === 'print' ? [3] : st.act === 'mem' ? [2] : [] }),
        panel: st => ({ title: 'What happened', rows: [{ k: 'OS', v: st.osOn ? 'ON' : 'OFF', hl: !st.osOn }, { k: 'Screen', v: st.act === 'print' ? (st.osOn ? 'tidy windows' : 'garbled') : '—' }, { k: 'Editor', v: st.act === 'mem' && !st.osOn ? 'crashed' : 'fine' }],
          foot: 'The OS also hides messy details: programs say "save this file", never "move disk head to track 812".' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Kernel mode and user mode', tag: 'Concept',
        body: `<p>How can the OS stop a program from touching hardware? The <b>CPU itself</b> helps. It has a mode bit: the OS core, the <b>kernel</b>, runs in <b>kernel mode</b> (ring 0). Apps run in <b>user mode</b> (ring 3).</p>
               <p>In user mode, dangerous instructions simply fail. Try some.</p>`,
        note: ['Rings 1 and 2?', 'x86 has four rings, but almost every OS uses only two: 0 for the kernel and 3 for apps.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const W = 640, H = 420, cx = 230, cy = 210;
          const ACT = [
            ['add', 'add eax, ebx', 'math', 'ok', 'Fine: plain math needs no permission.'],
            ['mov', 'mov [my_var], eax', 'own memory', 'ok', 'Fine: this memory belongs to the app.'],
            ['in', 'in al, 0x60', 'read keyboard port', 'gp', 'Blocked: I/O ports need ring 0. General protection fault.'],
            ['cli', 'cli', 'turn off interrupts', 'gp', 'Blocked: only the kernel may disable interrupts.'],
            ['kmem', 'mov [kernel_addr], 0', 'write kernel memory', 'pf', 'Blocked: the page is marked kernel-only. Segmentation fault.'],
            ['sys', 'syscall', 'ask the kernel', 'sys', 'Allowed: syscall is the official door. The kernel does the work and returns.'],
          ];
          const draw = (anim) => {
            const a = ACT.find(x => x[0] === st.ring);
            let s = `<svg class="scene os-flat" viewBox="0 0 ${W} ${H}">`;
            s += `<circle class="ring" cx="${cx}" cy="${cy}" r="190"/><circle class="ring faint" cx="${cx}" cy="${cy}" r="142"/><circle class="ring faint" cx="${cx}" cy="${cy}" r="104"/><circle class="ring r0" cx="${cx}" cy="${cy}" r="68"/>`;
            s += `<text x="${cx}" y="${cy - 166}" text-anchor="middle">Ring 3 · user mode · apps</text><text class="sm" x="${cx}" y="${cy - 120}" text-anchor="middle">ring 2 (unused)</text><text class="sm" x="${cx}" y="${cy - 82}" text-anchor="middle">ring 1 (unused)</text>`;
            s += `<text class="r0t" x="${cx}" y="${cy - 6}" text-anchor="middle">Ring 0</text><text class="r0t" x="${cx}" y="${cy + 14}" text-anchor="middle" style="font-size:11px;font-weight:600">kernel · hardware</text>`;
            const open = a && a[3] === 'sys';
            s += `<rect class="gate ${open ? 'open' : ''}" x="${cx + 64}" y="${cy - 14}" width="44" height="28" rx="6"/><text x="${cx + 86}" y="${cy + 5}" text-anchor="middle" style="fill:#fff;font:700 11px var(--mono)">door</text>`;
            // app box
            s += `<rect x="${cx + 150}" y="${cy - 24}" width="66" height="48" rx="8" style="fill:var(--accent);stroke:var(--ink);stroke-width:1.5"/><text x="${cx + 183}" y="${cy + 5}" text-anchor="middle" style="fill:#fff;font-weight:800">App</text>`;
            if (a && anim) {
              const end = a[3] === 'ok' ? [cx + 140, cy - 60] : a[3] === 'sys' ? [cx, cy + 30] : [cx + 52, cy + (a[3] === 'pf' ? 40 : -40)];
              s += `<g class="tok ${['gp', 'pf'].includes(a[3]) ? 'bad' : ''}" id="tok" style="transform:translate(${cx + 183}px,${cy}px)"><circle r="17"/><text text-anchor="middle" y="4">${a[0]}</text></g>`;
              s += `<g id="endpos" data-x="${end[0]}" data-y="${end[1]}"></g>`;
            }
            // legend of result
            s += `<g transform="translate(450,40)"><text style="font-weight:800">CPU mode</text><text class="mono" y="22">${a && a[3] === 'sys' ? 'kernel (ring 0)' : 'user (ring 3)'}</text></g>`;
            if (a) s += `<foreignObject x="440" y="90" width="190" height="200"><div xmlns="http://www.w3.org/1999/xhtml" style="font:13px/1.45 var(--sans);color:var(--ink)"><b style="font-family:var(--mono)">${esc(a[1])}</b><br>${a[4]}</div></foreignObject>`;
            paint(api, s + '</svg>');
            if (a && anim) {
              const tok = api.stage.querySelector('#tok'), e = api.stage.querySelector('#endpos');
              requestAnimationFrame(() => requestAnimationFrame(() => { tok.style.transform = `translate(${e.dataset.x}px,${e.dataset.y}px)`; }));
              if (['gp', 'pf'].includes(a[3])) t.after(700, () => { const f = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); f.setAttribute('class', 'flash'); f.setAttribute('cx', cx); f.setAttribute('cy', cy); f.setAttribute('r', 104); api.stage.querySelector('svg').insertBefore(f, tok); });
              if (a[3] === 'sys') t.after(900, () => { tok.style.transform = `translate(${cx + 183}px,${cy}px)`; });
            }
          };
          const o = api.overlay(ACT.map(a => `<button class="sbtn" data-a="${a[0]}" style="font-family:var(--mono);font-size:12px">${esc(a[1])}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => {
            t.clear(); st.ring = b.dataset.a; const a = ACT.find(x => x[0] === st.ring);
            st.ringLog = [[a[1], a[3]], ...st.ringLog].slice(0, 5); draw(true); api.refresh();
            if (a[3] === 'gp' || a[3] === 'pf') t.after(800, () => api.toast(a[3] === 'gp' ? '⛔ General protection fault: the OS kills the app' : '⛔ Segmentation fault (core dumped)'));
          });
          draw(false);
        },
        code: st => ({ title: 'Instructions from a ring-3 app', lines: ['<span class="k">add</span>  eax, ebx         <span class="c">; ✓ math</span>', '<span class="k">mov</span>  [my_var], eax    <span class="c">; ✓ own memory</span>', '<span class="k">in</span>   al, <span class="n">0x60</span>         <span class="c">; ✗ #GP: I/O port</span>', '<span class="k">cli</span>                   <span class="c">; ✗ #GP: interrupts</span>', '<span class="k">mov</span>  [kernel_addr], <span class="n">0</span> <span class="c">; ✗ page fault</span>', '<span class="k">syscall</span>               <span class="c">; ✓ the official door</span>'],
          hl: [['add', 'mov', 'in', 'cli', 'kmem', 'sys'].indexOf(st.ring)].filter(i => i >= 0) }),
        panel: st => ({ title: 'Recent attempts', rows: st.ringLog.length ? st.ringLog.map(([i, r]) => ({ k: `<code>${esc(i)}</code>`, v: r === 'ok' ? 'allowed' : r === 'sys' ? 'via kernel' : 'BLOCKED', hl: r === 'gp' || r === 'pf' })) : [{ k: 'Click an instruction', v: '…' }],
          foot: 'The CPU checks every instruction against the current mode, in hardware, for free. That is why a crashing app usually can\'t take the whole machine down with it.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'System calls: the doorway', tag: 'Play',
        body: `<p>When an app needs hardware, it asks the kernel with a <b>system call</b>. One special instruction, <code>syscall</code>, switches the CPU to kernel mode and jumps to a fixed kernel entry point.</p>
               <p>Follow <code>write()</code> all the way to the screen and back. Press <b>Step</b>.</p>`,
        note: ['Try it', 'On Linux, <code>strace ls</code> prints every system call a program makes. Even <code>ls</code> makes dozens.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const W = 640, H = 440, bx = 30, bw = 400, bh = 44, by = i => 22 + i * 52 + (i >= 2 ? 22 : 0);
            const P = PH[st.ph];
            let s = `<svg class="scene os-flat" viewBox="0 0 ${W} ${H}">`;
            BANDS.forEach((b, i) => {
              s += `<rect class="band ${b[2] ? 'kern' : ''} ${P && P[0] === i ? 'act' : ''}" x="${bx}" y="${by(i)}" width="${bw}" height="${bh}" rx="9"/>`;
              s += `<text x="${bx + 14}" y="${by(i) + 19}">${b[0]}</text><text class="sm" x="${bx + 14}" y="${by(i) + 35}">${esc(b[1])}</text>`;
            });
            const ly = by(2) - 14;
            s += `<line class="bound" x1="${bx - 10}" y1="${ly}" x2="${bx + bw + 10}" y2="${ly}"/><text class="bl" x="${bx + bw + 16}" y="${ly - 6}">USER MODE ↑</text><text class="bl" x="${bx + bw + 16}" y="${ly + 14}">KERNEL MODE ↓</text>`;
            // terminal
            const shown = st.ph >= 6;
            s += `<rect class="term" x="460" y="${by(5) - 4}" width="160" height="96" rx="8"/><text class="sm" x="470" y="${by(5) + 14}" style="fill:#7d8290">terminal</text><text class="termt" x="472" y="${by(5) + 44}">${shown ? 'hi' : ''}<tspan style="opacity:.6">_</tspan></text>`;
            if (P) { const y = by(P[0]) + bh / 2; s += `<g class="tok" style="transform:translate(${bx + bw - 40}px,${y}px)"><circle r="19"/><text text-anchor="middle" y="4">${esc(P[1])}</text></g>`; }
            paint(api, s + '</svg>');
            api.refresh();
          };
          const step = () => { st.ph = st.ph >= PH.length - 1 ? 0 : st.ph + 1; draw(); if (st.ph === PH.length - 1) api.toast('Round trip done: user → kernel → device → user'); };
          const o = api.overlay(`<button class="sbtn pri" id="s">Step ▸</button><button class="sbtn" id="p">▶ Play</button><button class="sbtn" id="r">Reset</button>`, 'bottom');
          o.querySelector('#s').onclick = () => { t.clear(); step(); };
          o.querySelector('#p').onclick = () => { t.clear(); st.ph = -1; const go = () => { step(); if (st.ph < PH.length - 1) t.after(1300, go); }; go(); };
          o.querySelector('#r').onclick = () => { t.clear(); st.ph = -1; draw(); };
          draw();
        },
        code: st => ({ title: 'write(), from C down to the CPU', lines: ['<span class="c">// your program (C)</span>', '<span class="k">write</span>(<span class="n">1</span>, <span class="s">"hi\\n"</span>, <span class="n">3</span>);', '<span class="c">; inside libc (x86-64 assembly)</span>', '<span class="k">mov</span>  eax, <span class="n">1</span>      <span class="c">; syscall number: write</span>', '<span class="k">mov</span>  edi, <span class="n">1</span>      <span class="c">; fd 1 = standard output</span>', '<span class="k">lea</span>  rsi, [msg]  <span class="c">; pointer to "hi\\n"</span>', '<span class="k">mov</span>  edx, <span class="n">3</span>      <span class="c">; 3 bytes</span>', '<span class="k">syscall</span>          <span class="c">; → ring 0</span>', '<span class="c">; kernel: ksys_write → vfs_write → tty_write</span>', '<span class="c">; back in user mode: eax = 3</span>'],
          hl: st.ph < 0 ? [] : [[1], [3, 4, 5, 6], [7], [8], [8], [8], [8], [9]][st.ph] }),
        panel: st => { const P = PH[st.ph];
          return { title: 'CPU registers', rows: [{ k: 'Mode', v: P ? P[2] : 'user', hl: P && P[2] === 'kernel' }, { k: 'rax', sub: 'call number / result', v: st.ph >= 7 ? 3 : st.ph >= 1 ? 1 : '?' }, { k: 'rdi', sub: 'file descriptor', v: st.ph >= 1 ? 1 : '?' }, { k: 'rdx', sub: 'length', v: st.ph >= 1 ? 3 : '?' }],
            foot: P ? P[3] : 'Press Step to begin.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Drivers speak each device\'s language', tag: 'Play',
        body: `<p>Thousands of different devices exist. The kernel can't know them all, so it uses <b>drivers</b>: plug-in pieces of kernel code, one per kind of device.</p>
               <p>Every device announces a <b>vendor:product ID</b>. The kernel finds a matching driver and gives the device a name under <code>/dev</code>. Plug things in.</p>`,
        note: ['Everything is a file', 'On Unix, once a driver is loaded the device looks like a file. The same <code>read()</code> and <code>write()</code> work on a keyboard, a disk or a webcam.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            Iso.reset(30);
            let s = Iso.box(-.4, -.4, -.4, 12.8, 9, .4, { cls: 'board' });
            // kernel block with one driver slot above each device column
            s += Iso.box(.2, .3, 0, 12, 2.6, .5, { cls: 'plain', extra: Iso.textL(1.3, 2.9, .25, 'KERNEL', '', 11) });
            DEV.forEach((d, i) => {
              const ld = st.plugged[d.id] === 'ok', x = .6 + i * 3;
              s += Iso.box(x, .7, .5, 2, 1.6, ld ? 1 : .3, { cls: ld ? 'on pop' : 'ghost', extra: ld ? Iso.textL(x + 1, 2.3, .5 + .5, d.drv, '', 10) : '' });
            });
            // devices, plugged ones slide up to the kernel
            DEV.forEach((d, i) => {
              const x = .5 + i * 3, p = st.plugged[d.id], y = p ? 4.6 : 6.6;
              s += Iso.line([[x + 1.1, 2.9, .02], [x + 1.1, y, .02]], p === 'ok' ? 'wire live' : 'wire');
              s += Iso.box(x, y, 0, 2.2, 1.3, .9, { cls: 'click ' + (p === 'ok' ? 'ok' : p === 'bad' ? 'bad' : p === 'wait' ? 'on' : ''), id: d.id, extra: Iso.textL(x + 1.1, y + 1.3, .45, d.n, '', 10) });
            });
            DEV.forEach((d, i) => { const p = st.plugged[d.id], x = .5 + i * 3; if (p && d.id === st.sel) s += Iso.pill(x + 1.1, 5.25, .9, p === 'wait' ? d.vid : p === 'ok' ? d.dev : 'no driver!', p === 'ok' ? 'acc' : p === 'bad' ? 'on' : 'soft', 40); });
            if (!Object.keys(st.plugged).length) s += Iso.pill(6.4, 8.6, 0, 'click a device to plug it in', 'soft blink', 0);
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          onClick(api, id => {
            const d = DEV.find(x => x.id === id); if (!d) return;
            if (st.plugged[id]) { delete st.plugged[id]; st.sel = id; draw(); return; }
            st.plugged[id] = 'wait'; st.sel = id; draw();
            t.after(900, () => { st.plugged[id] = d.drv ? 'ok' : 'bad'; draw(); api.toast(d.drv ? `Loaded <b>${d.drv}</b> → ${d.dev}` : 'Unknown device: no driver matches its ID'); });
          });
          const o = api.overlay(`<button class="sbtn" id="un">Unplug all</button>`, 'bottom');
          o.querySelector('#un').onclick = () => { t.clear(); st.plugged = {}; st.sel = null; draw(); };
          draw();
        },
        code: st => ({ title: 'Every driver fills the same table (C)', lines: ['<span class="k">static const struct</span> file_operations fops = {', '    .open    = cam_open,', '    .read    = cam_read,     <span class="c">// grab a frame</span>', '    .write   = cam_write,', '    .release = cam_close,', '};', '<span class="c">// the kernel calls these when an app does</span>', '<span class="c">// open("/dev/video0"), read(fd, ...) etc.</span>'], hl: st.sel === 'cam' && st.plugged.cam === 'ok' ? [2] : [0] }),
        panel: st => ({ title: '$ lsusb  (simplified)', rows: DEV.map(d => ({ k: d.n, sub: d.vid, v: st.plugged[d.id] === 'ok' ? d.drv : st.plugged[d.id] === 'bad' ? 'none' : st.plugged[d.id] ? '…' : '—', hl: st.plugged[d.id] === 'bad' })),
          foot: 'Drivers run in kernel mode, so a buggy driver can crash the whole system. On Windows, most "blue screens" are caused by drivers, not by Windows itself.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Linux, Windows, macOS: one design', tag: 'Big idea',
        body: `<p>They look different, but under the hood all three share the same plan: a <b>kernel</b> in ring 0, apps in ring 3, <b>system calls</b> as the door, <b>drivers</b> for devices, processes, files.</p>
               <p>Switch between them and watch only the names change.</p>`,
        note: ['In your pocket', 'Android runs the <b>Linux</b> kernel. iPhones run <b>XNU</b>, the same kernel as macOS.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const O = OSES[st.os];
            Iso.reset(36);
            let s = Iso.box(0, 0, 0, 9, 6, .9, { cls: 'plain', extra: Iso.textL(4.5, 6, .45, 'HARDWARE', '', 13) });
            s += `<g style="--tint:${O.tint}">` + Iso.box(.8, .8, .9, 7.4, 4.4, .9, { cls: 'tint', extra: Iso.textL(4.5, 5.2, 1.35, 'KERNEL · ' + O.kernel, 'big', 14) }) + '</g>';
            s += Iso.box(1.6, 1.6, 1.8, 5.8, 2.8, .8, { cls: '', extra: Iso.textL(4.5, 4.4, 2.2, 'APPS · ' + O.apps, '', 11) });
            s += Iso.line([[6.6, 4.4, 2.2], [6.6, 4.4, 1.8]], 'wire live');
            s += Iso.pill(9, 3, .45, 'drivers: ' + O.drv, 'soft', 0);
            s += Iso.pill(8.2, 2.6, 1.35, 'syscall: ' + O.call, 'acc', 0);
            s += Iso.pill(4.5, 3, 2.6, 'first process: ' + O.first, 'on', 60);
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          const o = api.overlay(Object.keys(OSES).map(k => `<button class="sbtn${k === st.os ? ' pri' : ''}" data-o="${k}">${k}</button>`).join(''), 'bottom');
          o.querySelectorAll('button').forEach(b => b.onclick = () => { st.os = b.dataset.o; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); });
          draw();
        },
        code: st => ({ title: 'Print "hi" on each OS', lines: st.os === 'Windows'
          ? ['<span class="c">// Windows: Win32 API → ntdll → kernel</span>', '<span class="k">WriteFile</span>(hOut, <span class="s">"hi\\n"</span>, <span class="n">3</span>, &n, NULL);', '<span class="c">// ntdll.dll calls NtWriteFile, which</span>', '<span class="c">// runs the syscall instruction</span>']
          : ['<span class="c">// ' + st.os + ': POSIX</span>', '<span class="k">write</span>(<span class="n">1</span>, <span class="s">"hi\\n"</span>, <span class="n">3</span>);', '<span class="c">// libc puts the call number in a register</span>', '<span class="c">// and runs the syscall instruction</span>'], hl: [1] }),
        panel: st => { const O = OSES[st.os];
          return { title: st.os + ' under the hood', rows: [{ k: 'Kernel', sub: O.kind, v: O.kernel, hl: true }, { k: 'First process', v: O.first }, { k: 'File system', v: O.fs }, { k: 'Drivers', v: O.drv }, { k: 'Default shell', v: O.shell }],
            foot: 'Linux and macOS both follow <b>POSIX</b>, a 1988 standard, so a lot of code runs on both unchanged.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'The price of crossing', tag: 'Deep dive',
        body: `<p>Every system call switches modes, saves registers and checks arguments. That costs roughly <b>100 ns</b>, about a hundred times a normal function call (it varies by CPU and kernel).</p>
               <p>So writing a file one byte at a time is painfully slow. Drag the slider to change how many bytes go across per call.</p>`,
        note: ['Buffering', 'That\'s why C\'s <code>printf</code> doesn\'t call <code>write()</code> every time. It collects text in a buffer, often 4 KB, and crosses once it fills.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const size = 2 ** st.chunk, n = Math.ceil(1048576 / size), cube = .3 + st.chunk * .045;
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 13, 5.6, .4, { cls: 'board' });
            s += Iso.box(0, .4, 0, 3.2, 4, .5, { cls: '', extra: Iso.textL(1.6, 4.4, .25, 'APP (user)', '', 10) });
            s += Iso.box(8.8, .4, 0, 3.4, 4, .5, { cls: 'on', extra: Iso.textL(10.5, 4.4, .25, 'KERNEL', '', 10) });
            // a wall with one doorway; cubes are sorted together with the two wall pieces
            const k = Math.max(1, Math.min(8, Math.ceil(Math.log2(n + 1) / 2.5))), sp = .25 + .03 * Math.log2(n + 1), items = [];
            items.push({ c: .5, b: Iso.box(5.6, -.2, 0, .5, 1.9, 2.4, { cls: 'plain' }), key: 5.85 + .75 });
            items.push({ c: .5, b: Iso.box(5.6, 3.1, 0, .5, 1.9, 2.4, { cls: 'plain' }), key: 5.85 + 4.05 });
            for (let i = 0; i < k; i++) { const f = (st.crossT * sp + i / k) % 1, x = 2.4 + f * 7.6, y = 2.45 - cube / 2; items.push({ b: Iso.box(x, y, .5, cube, cube, cube, { cls: 'on' }), key: x + cube / 2 + 2.45 }); }
            items.sort((a, b) => a.key - b.key).forEach(it => s += it.b);
            s += Iso.pill(5.85, .7, 2.4, `${n.toLocaleString("en-US")} trips through the door`, n > 1000 ? 'on' : 'acc', 30);
            paint(api, Iso.svg(s, 30));
          };
          const o = api.overlay(`<span class="slider">bytes per write() <input type="range" min="0" max="16" value="${st.chunk}" id="c"><b id="cv"></b></span>`, 'bottom');
          const lab = () => o.querySelector('#cv').textContent = (2 ** st.chunk).toLocaleString('en-US') + ' B';
          o.querySelector('#c').oninput = e => { st.chunk = +e.target.value; lab(); draw(); api.refresh(); if (st.chunk === 0) api.toast('A million trips through the door for 1 MB!'); };
          t.every(60, () => { st.crossT += .02; draw(); });
          lab(); draw();
        },
        code: st => { const size = 2 ** st.chunk, n = Math.ceil(1048576 / size);
          return { title: '$ strace -c ./copy   (1 MB)', lines: ['<span class="c">// writing 1 MB in chunks</span>', '<span class="k">for</span> (i = <span class="n">0</span>; i &lt; <span class="n">1048576</span>; i += <span class="n">' + size + '</span>)', '    <span class="k">write</span>(fd, buf + i, <span class="n">' + size + '</span>);', '', '<span class="c">% calls   syscall</span>', `<span class="n">${String(n).padStart(9, ' ')}</span>   write`], hl: [5] }; },
        panel: st => { const size = 2 ** st.chunk, n = Math.ceil(1048576 / size), over = n * 100e-9, copy = 1048576 / 20e9, fmt = s => s >= 1e-3 ? (s * 1e3).toFixed(1) + ' ms' : (s * 1e6).toFixed(0) + ' µs';
          return { title: 'Cost estimate', rows: [{ k: 'System calls', v: n.toLocaleString('en-US'), hl: n > 1000 }, { k: 'Crossing cost', sub: '× ~100 ns', v: fmt(over) }, { k: 'Copying 1 MB', sub: '~20 GB/s', v: fmt(copy) }, { k: 'Total', v: fmt(over + copy), hl: true }],
            foot: 'Big chunks make the crossing cost disappear. Modern Linux even has <b>io_uring</b>, which lets apps queue many requests per crossing.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The OS is a referee with the CPU on its side. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'An app in user mode runs <code>cli</code> to switch off interrupts. What happens?', o: ['Interrupts switch off', 'The CPU raises a fault and the OS stops the app', 'The computer reboots', 'Nothing at all'], a: 1, why: 'Privileged instructions fault in ring 3; the kernel decides what to do, usually kill the app.' },
          { q: 'How does a program ask the kernel to write to the screen?', o: ['It writes to the screen memory directly', 'It makes a system call', 'It edits the driver', 'It restarts in kernel mode'], a: 1, why: 'The syscall instruction is the one controlled door into the kernel.' },
          { q: 'What is a driver?', o: ['The program that boots the PC', 'Kernel code that knows how to talk to one kind of device', 'A user app that draws windows', 'A type of CPU register'], a: 1, why: 'Drivers translate generic requests into a specific device\'s commands.' },
        ],
        scene(api) {
          Iso.reset(36);
          let s = Iso.box(0, 0, 0, 9, 6, .9, { cls: 'plain', extra: Iso.textL(4.5, 6, .45, 'HARDWARE', '', 13) });
          s += Iso.box(.8, .8, .9, 7.4, 4.4, .9, { cls: 'on', extra: Iso.textL(4.5, 5.2, 1.35, 'KERNEL (ring 0)', '', 13) });
          s += Iso.box(1.6, 1.6, 1.8, 5.8, 2.8, .8, { extra: Iso.textL(4.5, 4.4, 2.2, 'APPS (ring 3)', '', 12) });
          s += Iso.pill(4.5, 3, 2.6, 'syscalls go down, results come up', 'acc', 60);
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Operating system', sub: 'manager + referee', v: 'OS' }, { k: 'Kernel mode', sub: 'full power', v: 'ring 0' }, { k: 'User mode', sub: 'apps, restricted', v: 'ring 3' }, { k: 'System call', sub: 'the door in', v: 'syscall' }, { k: 'Driver', sub: 'speaks to one device', v: '/dev/…' }],
          foot: 'Next up: <b>processes and threads</b>, how the OS keeps many programs alive at once.' }),
      },
    ],
  }));
})();
