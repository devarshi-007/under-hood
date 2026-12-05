// Lesson · Kernel Mode & System Calls
(() => {
  // ── shared OS-course kit (guarded: identical copy in each OS lesson, load order doesn't matter) ──
  window.OSKitA = window.OSKitA || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg .osa-t{fill:var(--ink);font:600 12px var(--sans)} svg .osa-b{fill:var(--ink);font:800 14px var(--sans)} svg .osa-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .osa-s{fill:var(--ink2);font:600 11px var(--mono)} svg .osa-m{fill:var(--ink);font:700 12px var(--mono)} svg .osa-w{fill:#fff;font:700 12px var(--mono)} svg .osa-wb{fill:#fff;font:800 13px var(--sans)}
      svg .osa-dk{fill:#2a1d00;font:700 12px var(--mono)}
      svg .osa-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .osa-x.alt{fill:var(--panel2)} svg .osa-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .osa-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .osa-x.hot{fill:var(--on);stroke:var(--on)} svg .osa-x.bad{fill:var(--bad);stroke:var(--bad)}
      svg .osa-x.ink{fill:var(--ink);stroke:var(--ink)} svg .osa-x.teal{fill:var(--accent);stroke:var(--accent)} svg .osa-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .osa-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
      svg [data-id]{cursor:pointer} svg [data-id]:hover .osa-x{stroke:var(--accent);stroke-width:2.5}
      svg .osa-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .osa-l.acc{stroke:var(--accent)} svg .osa-l.on{stroke:var(--on);stroke-width:3} svg .osa-l.bad{stroke:var(--bad);stroke-width:3}
      svg .osa-l.dash{stroke-dasharray:6 5} svg .osa-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
      svg .osa-blink{animation:blink 1.1s infinite} svg .osa-pop{animation:osapop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes osapop{from{transform:scale(.5);opacity:0}}
      svg .osa-dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .osa-ar{fill:var(--ink3)} svg .osa-arA{fill:var(--accent)} svg .osa-arO{fill:var(--on)}
      svg .osa-tr{transition:transform .45s cubic-bezier(.3,1.2,.4,1)}`;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('osa-a', 'osa-ar')}${mk('osa-aA', 'osa-arA')}${mk('osa-aO', 'osa-arO')}</defs>${s}</svg>`;
    const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="osa-x ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, cls = 'osa-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="osa-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#osa-a${ar === 1 ? '' : ar})"` : ''}/>`;
    const KW = /^(int|char|void|return|if|else|while|for|struct|unsigned|long|const|static|pid_t|size_t|ssize_t|NULL|sizeof|break|switch|case|do|include|define|extern|bool|true|false|mov|add|sub|syscall|sysret|sysretq|call|ret|jmp|push|pop|cmp|xor|lea|hlt|cli|in|out|swapgs)$/;
    function hl(line, lang = 'c') {
      const re = lang === 'sh' ? /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_][\w.-]*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : lang === 'asm' ? /(;.*$)|("(?:[^"\\]|\\.)*")|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g;
      let out = '', last = 0, m;
      while ((m = re.exec(line))) {
        out += esc(line.slice(last, m.index));
        if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
        else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
        else if (m[3]) out += lang !== 'sh' && KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : esc(m[3]);
        else out += `<span class="n">${m[4]}</span>`;
        last = re.lastIndex;
      }
      return out + esc(line.slice(last));
    }
    const code = (title, src, lang, hlI = []) => ({ title, lines: src.map(l => hl(l, lang)), hl: hlI });
    const PAL = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0'];
    const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
    const timers = api => { const ts = []; const o = { after(ms, f) { ts.push(setTimeout(f, ms)); }, every(ms, f) { const h = setInterval(f, ms); ts.push(h); return h; }, clear() { ts.forEach(h => { clearTimeout(h); clearInterval(h); }); ts.length = 0; } }; api.onLeave(o.clear); return o; };
    // overlay helper: buttons [{id,label,pri}] or raw html; returns node, wires onclick via data-b
    const bar = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); }); return o; };
    const btn = (id, label, pri) => `<button class="sbtn ${pri ? 'pri' : ''}" data-b="${id}">${label}</button>`;
    return { esc, SVG, R, T, L, hl, code, PAL, onClick, timers, bar, btn };
  })();
  const { SVG, R, T, L, esc, code, PAL, onClick, timers, bar, btn } = window.OSKitA;

  // ───────── step 1: privileged instructions ─────────
  const INS = [
    ['add rax, rbx', false, 'ordinary arithmetic'], ['mov rax, [rsp]', false, 'read your own memory'],
    ['cli', true, 'disable interrupts'], ['hlt', true, 'halt the CPU'], ['mov cr3, rax', true, 'switch page tables'], ['in al, 0x60', true, 'read the keyboard port'],
  ];

  // ───────── step 2: write() trace ─────────
  const WS = [
    { at: 'main', ring: 3, say: 'main() calls write(1, "hi", 2)', reg: { rdi: '1', rsi: '&"hi"', rdx: '2' }, line: [1] },
    { at: 'glibc', ring: 3, say: 'glibc’s wrapper puts the syscall number 1 in rax', reg: { rax: '1' }, line: [3, 4] },
    { at: 'sys', ring: 0, say: 'syscall: CPU saves RIP→rcx, RFLAGS→r11, switches to ring 0', reg: { rcx: 'ret addr', r11: 'rflags' }, line: [5] },
    { at: 'entry', ring: 0, say: 'entry_SYSCALL_64: swapgs, kernel stack, save all registers', reg: {}, line: [7, 8, 9] },
    { at: 'table', ring: 0, say: 'do_syscall_64: sys_call_table[1] → __x64_sys_write', reg: {}, line: [10, 11] },
    { at: 'vfs', ring: 0, say: 'ksys_write → vfs_write → tty driver: "hi" appears', reg: {}, line: [12] },
    { at: 'ret', ring: 3, say: 'rax = 2 (bytes written); sysretq drops back to ring 3', reg: { rax: '2' }, line: [13] },
    { at: 'main', ring: 3, say: 'write() returns 2 to main', reg: {}, line: [1] },
  ];
  const WBOX = { main: [30, 50, 'main.c'], glibc: [170, 50, 'glibc write()'], sys: [330, 136, 'syscall'], entry: [34, 250, 'entry_SYSCALL_64'], table: [186, 250, 'sys_call_table[1]'], vfs: [338, 250, 'vfs_write → tty'], ret: [330, 136, 'sysretq'] };
  const WSRC = ['// user space: main.c', 'write(1, "hi", 2);', '// glibc wrapper (args already in rdi, rsi, rdx)', 'mov eax, 1      ; SYS_write', 'syscall', '                ; ── CPU now in ring 0 ──', '// kernel: arch/x86/entry/entry_64.S', 'entry_SYSCALL_64:', '  swapgs        ; kernel per-CPU data', '  ; switch stack, push pt_regs', 'do_syscall_64(regs, nr):', '  regs->ax = sys_call_table[nr](regs);', 'ksys_write(fd, buf, count) -> vfs_write', 'sysretq         ; back to ring 3, rax = 2'];

  // ───────── step 3: syscall table ─────────
  const TAB = [[0, 'read'], [1, 'write'], [3, 'close'], [9, 'mmap'], [39, 'getpid'], [57, 'fork'], [59, 'execve'], [60, 'exit'], [62, 'kill'], [257, 'openat']];
  const CALLS = [
    { lab: 'getpid()', nr: 39, args: [], fn: s => 4242 },
    { lab: 'openat("/etc/hostname")', nr: 257, args: ['AT_FDCWD', '"/etc/hostname"', 'O_RDONLY'], fn: s => { const fd = s.fds.length; s.fds.push('/etc/hostname'); return fd; } },
    { lab: 'read(3, buf, 64)', nr: 0, args: ['3', 'buf', '64'], fn: s => s.fds[3] ? (s.buf = 'laptop\\n', 7) : -9 },
    { lab: 'write(1, "hello\\n", 6)', nr: 1, args: ['1', '"hello\\n"', '6'], fn: s => { s.out.push('hello'); return 6; } },
    { lab: 'close(3)', nr: 3, args: ['3'], fn: s => s.fds[3] ? (s.fds.length = 3, 0) : -9 },
    { lab: 'syscall #999', nr: 999, args: [], fn: s => -38 },
  ];
  const ERR = { '-9': 'EBADF (bad file descriptor)', '-38': 'ENOSYS (no such syscall)' };

  // ───────── step 4: strace cat ─────────
  const STR = [
    ['execve("/usr/bin/cat", ["cat", "hello.txt"], ...) = 0', 'load', 'kernel replaces the process image with /usr/bin/cat'],
    ['brk(NULL)                         = 0x55d0c2a4e000', 'load', 'where does the heap end? (the dynamic loader asks)'],
    ['access("/etc/ld.so.preload", R_OK) = -1 ENOENT', 'load', 'any libraries forced to load first? no'],
    ['openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY) = 3', 'load', 'open the cache of library locations: fd 3'],
    ['mmap(NULL, 183214, PROT_READ, ..., 3, 0) = 0x7f3c1a2c3000', 'load', 'map the cache into memory'],
    ['close(3)                          = 0', 'load', 'done with the cache'],
    ['openat(AT_FDCWD, "/usr/lib/libc.so.6", ...) = 3', 'load', 'open the C library'],
    ['read(3, "\\177ELF\\2\\1\\1\\3"..., 832) = 832', 'load', 'read its ELF header'],
    ['mmap(NULL, 2034616, PROT_READ, ..., 3, 0) = 0x7f3c1a0d2000', 'load', 'map libc’s code into memory'],
    ['close(3)                          = 0', 'load', 'libc is loaded; now main() runs'],
    ['openat(AT_FDCWD, "hello.txt", O_RDONLY) = 3', 'work', 'cat opens your file: fd 3'],
    ['fstat(3, {st_mode=S_IFREG|0644, st_size=6}) = 0', 'work', 'how big, what kind of file?'],
    ['fadvise64(3, 0, 0, POSIX_FADV_SEQUENTIAL) = 0', 'work', 'hint: I will read it front to back'],
    ['read(3, "hello\\n", 131072)        = 6', 'work', 'read up to 128 KiB: got 6 bytes'],
    ['write(1, "hello\\n", 6)            = 6', 'work', 'write them to stdout (your terminal)'],
    ['read(3, "", 131072)               = 0', 'work', '0 bytes = end of file'],
    ['close(3)                          = 0', 'work', 'close the file'],
    ['close(1)                          = 0', 'work', 'close stdout (flush errors would show here)'],
    ['exit_group(0)                     = ?', 'work', 'exit all threads with status 0'],
    ['+++ exited with 0 +++', 'end', 'the process is gone'],
  ];

  // ───────── step 5: cost ─────────
  const SIZES = [1, 16, 256, 4096, 65536], MB = 1 << 20, SYS_NS = 250, COPY_MS = 0.2;
  const costMs = b => 2 * (MB / b) * SYS_NS / 1e6 + COPY_MS;
  const fmtMs = ms => ms >= 1000 ? (ms / 1000).toFixed(2) + ' s' : ms >= 1 ? ms.toFixed(1) + ' ms' : (ms * 1000).toFixed(0) + ' µs';

  Course.register({
    id: 'syscalls',
    state: () => ({ cpl: 3, ins: -1, res: '', w: -1, sel: 0, regs: null, sc: { fds: ['tty', 'tty', 'tty'], out: [], buf: '' }, look: -1, ret: null, si: -1, bi: 3, race: null, vd: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Ring 0 and ring 3', tag: 'Concept',
        body: `<p>The CPU itself enforces the kernel/user split. x86 has four <b>privilege rings</b>; Linux uses two: <b>ring 0</b> (kernel mode, anything goes) and <b>ring 3</b> (user mode). The current ring sits in the low 2 bits of the <code>CS</code> register.</p>
               <p>Run instructions in each mode. Privileged ones in ring 3 trap to the kernel instead.</p>`,
        note: ['Not just x86', 'ARM calls them <b>exception levels</b>: EL0 for apps, EL1 for the kernel, EL2 for a hypervisor. RISC-V has U, S and M modes. Same idea everywhere.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          let dot = null;
          const draw = () => {
            let o = '';
            const cx = 190, cy = 200;
            [[160, 'ring 3 · user', true], [120, 'ring 2 · unused', false], [80, 'ring 1 · unused', false], [42, 'ring 0', true]].forEach(([r, lab, used], i) => {
              o += `<circle cx="${cx}" cy="${cy}" r="${r}" class="osa-x ${i === 3 ? 'teal' : i === 0 ? '' : 'ghost'}" ${i === 0 ? 'style="fill:var(--panel)"' : ''}/>`;
              o += T(cx, cy - r + (i === 3 ? 38 : 16), lab, i === 3 ? 'osa-wb' : used ? 'osa-m' : 'osa-s', 'middle');
            });
            o += T(cx, cy + 16, 'kernel', 'osa-w', 'middle');
            if (dot) o += `<circle class="osa-dot" cx="${cx + dot.x}" cy="${cy + dot.y}" r="9" ${dot.bad ? 'style="fill:var(--bad)"' : ''}/>`;
            // CS register
            o += T(400, 40, 'CS register (low bits = CPL)', 'osa-s');
            for (let b = 0; b < 4; b++) { const v = b < 2 ? 0 : (st.cpl >> (3 - b)) & 1; o += R(400 + b * 40, 50, 34, 34, b >= 2 ? (v ? 'hot' : 'teal') : 'alt', 6) + T(417 + b * 40, 72, v, b >= 2 ? (v ? 'osa-dk' : 'osa-w') : 'osa-s', 'middle'); }
            o += T(570, 72, 'CPL = ' + st.cpl, 'osa-b');
            o += T(400, 116, 'run an instruction (click):', 'osa-s');
            INS.forEach(([n, priv, d], i) => {
              const y = 126 + i * 38, cur = st.ins === i;
              o += `<g data-id="i${i}">${R(400, y, 280, 32, cur ? (st.res === 'ok' ? 'teal' : 'bad') : '', 7)}${T(412, y + 20, esc(n), cur ? 'osa-w' : 'osa-m')}${T(668, y + 20, priv ? 'privileged' : d, cur ? 'osa-w' : 'osa-s', 'end', 'style="font-size:10px"')}</g>`;
            });
            const msg = st.ins < 0 ? 'Pick an instruction.' : st.res === 'ok' ? `${INS[st.ins][0]}: OK (${INS[st.ins][2]})` : 'General protection fault → kernel → SIGSEGV';
            o += T(350, 398, msg, 'osa-b', 'middle', st.res === 'gp' ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(700, 412, o));
          };
          const run = i => {
            tm.clear(); st.ins = i; const priv = INS[i][1], bad = priv && st.cpl === 3; st.res = bad ? 'gp' : 'ok';
            let f = 0; const r0 = st.cpl === 3 ? 140 : 20;
            tm.every(30, () => {
              f++; const r = bad ? (f < 12 ? r0 - f * 6 : r0 - (24 - f) * 6) : r0;
              dot = { x: r * Math.cos(-0.6), y: r * Math.sin(-0.6), bad: bad && f >= 10 };
              draw(); if (f >= 24) { tm.clear(); dot = { x: r0 * Math.cos(-0.6), y: r0 * Math.sin(-0.6), bad }; draw(); }
            });
            api.refresh(); if (bad) api.toast('<b>#GP</b> → "Segmentation fault"');
          };
          const ov = bar(api, btn('u', 'User mode (ring 3)', st.cpl === 3) + btn('k', 'Kernel mode (ring 0)', st.cpl === 0), (b, el, o) => { st.cpl = b === 'u' ? 3 : 0; st.ins = -1; st.res = ''; dot = null; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x.dataset.b === b)); draw(); api.refresh(); });
          onClick(api, id => run(+id.slice(1)));
          ov; draw();
        },
        code: st => code(st.cpl === 3 ? 'User program (ring 3)' : 'Kernel code (ring 0)', ['add rax, rbx     ; fine anywhere', 'mov rax, [rsp]   ; fine: my own memory', 'cli              ; ring 0 only', 'hlt              ; ring 0 only', 'mov cr3, rax     ; ring 0 only', 'in al, 0x60      ; ring 0 (unless IOPL)', '', st.cpl === 3 ? '; in ring 3 these raise #GP: the kernel' : '; the kernel uses all of these daily', st.cpl === 3 ? '; then kills you with SIGSEGV' : '; e.g. cli around tiny critical sections'], 'asm', st.ins >= 0 ? [st.ins] : []),
        panel: st => ({ title: 'CPU mode', rows: [{ k: 'CPL', v: st.cpl, hl: true }, { k: 'Mode', v: st.cpl ? 'user' : 'kernel' }, { k: 'Last result', v: st.ins < 0 ? '–' : st.res === 'ok' ? 'executed' : '#GP fault', hl: st.res === 'gp' }], foot: 'Rings 1 and 2 were meant for drivers. Almost no modern OS uses them.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Tracing write()', tag: 'Play',
        body: `<p>So how does a ring-3 program print anything? It makes a <b>system call</b>: a controlled jump into the kernel through one door, the <code>syscall</code> instruction.</p>
               <p>Follow <code>write(1, "hi", 2)</code> all the way down and back. Watch the registers and the privilege level change.</p>`,
        note: ['The calling convention', 'On x86-64 Linux: syscall number in <code>rax</code>, arguments in <code>rdi, rsi, rdx, r10, r8, r9</code>, result back in <code>rax</code>. Negative results are error codes.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const s = st.w >= 0 ? WS[st.w] : null, ring = s ? s.ring : 3;
            let o = R(20, 26, 470, 100, ring === 3 && s ? 'on' : '', 12) + T(32, 20, 'USER MODE · ring 3', 'osa-s');
            o += R(20, 226, 470, 100, ring === 0 ? 'on' : 'acc', 12) + T(32, 220, 'KERNEL MODE · ring 0', 'osa-s');
            o += L(20, 176, 490, 176, 'dash') + T(255, 170, 'privilege boundary', 'osa-s', 'middle');
            Object.entries(WBOX).forEach(([k, [x, y, lab]]) => {
              if (k === 'ret') return;
              const cur = s && (s.at === k || (k === 'sys' && s.at === 'ret'));
              const lb = k === 'sys' && s && s.at === 'ret' ? 'sysretq' : lab;
              o += R(x, y, k === 'sys' ? 120 : 140, k === 'sys' ? 70 : 52, cur ? 'hot' : '', 9) + T(x + (k === 'sys' ? 60 : 70), y + (k === 'sys' ? 40 : 31), esc(lb), cur ? 'osa-dk' : 'osa-m', 'middle', 'style="font-size:11.5px"');
            });
            if (s) { const [x, y] = WBOX[s.at], w = s.at === 'sys' || s.at === 'ret' ? 120 : 140; o += `<circle class="osa-dot osa-pop" cx="${x + w / 2}" cy="${y - 8}" r="9"/>`; }
            // registers
            const regs = {}; WS.slice(0, st.w + 1).forEach(q => Object.assign(regs, q.reg));
            o += T(510, 20, 'REGISTERS', 'osa-s');
            ['rax', 'rdi', 'rsi', 'rdx', 'rcx', 'r11'].forEach((r, i) => { const ch = s && r in s.reg; o += R(510, 28 + i * 34, 170, 28, ch ? 'hot' : 'alt', 6) + T(522, 47 + i * 34, r, ch ? 'osa-dk' : 'osa-s') + T(668, 47 + i * 34, esc(regs[r] || '–'), ch ? 'osa-dk' : 'osa-m', 'end'); });
            o += R(510, 236, 170, 34, ring === 0 ? 'teal' : 'hot', 6) + T(595, 258, 'CPL = ' + ring, ring === 0 ? 'osa-wb' : 'osa-dk', 'middle');
            // terminal
            o += R(510, 284, 170, 42, 'ink', 6) + T(522, 310, '$ ./hi  ' + (st.w >= 5 ? 'hi' : '▌'), 'osa-w');
            o += T(255, 370, s ? `${st.w + 1}/${WS.length}  ${s.say}` : 'Press Step to make the call', 'osa-b', 'middle');
            api.svg(SVG(700, 390, o));
          };
          const step = () => { st.w = st.w >= WS.length - 1 ? 0 : st.w + 1; draw(); api.refresh(); if (st.w === 2) api.toast('Crossing into <b>ring 0</b>'); if (st.w === WS.length - 1) tm.clear(); };
          bar(api, btn('s', 'Step', true) + btn('p', '▶ Play') + btn('r', 'Reset'), b => {
            tm.clear();
            if (b === 's') step(); if (b === 'p') { st.w = -1; tm.every(1100, step); step(); } if (b === 'r') { st.w = -1; draw(); api.refresh(); }
          });
          draw();
        },
        code: st => code('write(1, "hi", 2), top to bottom', WSRC, 'asm', st.w >= 0 ? WS[st.w].line : []),
        panel: st => ({ title: 'The call', rows: [{ k: 'Syscall number', sub: 'rax', v: '1 (write)' }, { k: 'Arguments', sub: 'rdi, rsi, rdx', v: '1, "hi", 2' }, { k: 'Mode now', v: st.w >= 0 && WS[st.w].ring === 0 ? 'kernel' : 'user', hl: st.w >= 0 && WS[st.w].ring === 0 }, { k: 'Return value', v: st.w >= 6 ? '2' : '–' }] }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The syscall table', tag: 'Play',
        body: `<p>Inside the kernel, the number in <code>rax</code> is just an index into <code>sys_call_table</code>, an array of function pointers. x86-64 Linux has about 460 entries.</p>
               <p>Pick a call, press <b>syscall</b>, and watch the lookup, the effect and the return value. Errors come back as small negative numbers.</p>`,
        note: ['errno', 'glibc turns a negative result like -9 into a return of -1 and sets <code>errno = EBADF</code>. That is what <code>perror()</code> prints.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const c = CALLS[st.sel];
            let o = T(24, 24, 'pick a call:', 'osa-s');
            CALLS.forEach((k, i) => o += `<g data-id="c${i}">${R(24, 32 + i * 36, 210, 30, i === st.sel ? 'teal' : '', 7)}${T(34, 51 + i * 36, esc(k.lab), i === st.sel ? 'osa-w' : 'osa-m', 'start', 'style="font-size:11px"')}</g>`);
            // registers
            o += T(250, 24, 'registers', 'osa-s');
            [['rax', c.nr], ['rdi', c.args[0] || '–'], ['rsi', c.args[1] || '–'], ['rdx', c.args[2] || '–']].forEach(([r, v], i) => o += R(250, 32 + i * 34, 160, 28, i === 0 ? 'hot' : 'alt', 6) + T(260, 51 + i * 34, r, i === 0 ? 'osa-dk' : 'osa-s') + T(400, 51 + i * 34, esc(String(v)), i === 0 ? 'osa-dk' : 'osa-m', 'end', 'style="font-size:11px"'));
            // table
            o += T(440, 24, 'sys_call_table[ ]', 'osa-s');
            TAB.forEach(([n, name], i) => { const hit = st.look === n; o += R(440, 32 + i * 27, 240, 23, hit ? 'hot' : 'alt', 5) + T(452, 48 + i * 27, String(n).padStart(3, ' '), hit ? 'osa-dk' : 'osa-s', 'start', 'style="white-space:pre"') + T(490, 48 + i * 27, '__x64_sys_' + name, hit ? 'osa-dk' : 'osa-m', 'start', 'style="font-size:11px"'); });
            if (st.look !== -1) { const i = TAB.findIndex(t => t[0] === st.look); o += i >= 0 ? L(410, 46, 436, 44 + i * 27, 'on', 'O') : T(560, 316, `no entry ${st.look}!`, 'osa-b', 'middle', 'style="fill:var(--bad)"'); }
            // process state
            o += T(24, 266, 'process 4242 · open files', 'osa-s');
            st.sc.fds.forEach((f, i) => o += R(24 + i * 100, 274, 94, 30, i === 3 ? 'on' : 'alt', 6) + T(34 + i * 100, 293, `${i}: ${f === 'tty' ? '/dev/pts/0' : 'hostname'}`, 'osa-m', 'start', 'style="font-size:10.5px"'));
            o += R(24, 316, 400, 54, 'ink', 8) + T(36, 338, '$ ' + esc(st.sc.out.join(' ') || ''), 'osa-w') + (st.sc.buf ? T(36, 358, 'buf = "' + esc(st.sc.buf) + '"', 'osa-w', 'start', 'style="opacity:.7"') : '');
            if (st.ret !== null) o += R(440, 320, 240, 50, st.ret < 0 ? 'bad' : 'teal', 8) + T(560, 342, 'rax = ' + st.ret, 'osa-wb', 'middle') + T(560, 360, st.ret < 0 ? ERR[st.ret] : 'success', 'osa-w', 'middle', 'style="font-size:10.5px"');
            api.svg(SVG(700, 384, o));
          };
          onClick(api, id => { tm.clear(); st.sel = +id.slice(1); st.look = -1; st.ret = null; draw(); api.refresh(); });
          bar(api, btn('go', 'syscall', true) + btn('rs', 'Reset process'), b => {
            tm.clear();
            if (b === 'rs') { st.sc = { fds: ['tty', 'tty', 'tty'], out: [], buf: '' }; st.look = -1; st.ret = null; draw(); api.refresh(); return; }
            const c = CALLS[st.sel]; st.ret = null; st.look = c.nr; draw();
            tm.after(650, () => { st.ret = c.fn(st.sc); draw(); api.refresh(); if (st.ret < 0) api.toast('Error: <b>' + ERR[st.ret].split(' ')[0] + '</b>'); });
          });
          draw();
        },
        code: st => { const c = CALLS[st.sel]; return code('In C, via glibc', ['#include <unistd.h>', '#include <fcntl.h>', '', 'pid_t me = getpid();', 'int fd = openat(AT_FDCWD, "/etc/hostname",', '                O_RDONLY);', 'ssize_t n = read(fd, buf, 64);', 'write(1, "hello\\n", 6);', 'close(fd);', 'syscall(999);  // raw call: returns -1, ENOSYS'], 'c', [[3], [4, 5], [6], [7], [8], [9]][st.sel]); },
        panel: st => ({ title: CALLS[st.sel].lab, rows: [{ k: 'Number', sub: 'rax', v: CALLS[st.sel].nr }, { k: 'Table lookup', v: st.look === -1 ? '–' : TAB.find(t => t[0] === st.look) ? 'found' : 'out of range', hl: st.look !== -1 }, { k: 'Return', v: st.ret === null ? '–' : st.ret, hl: st.ret !== null }, { k: 'Open fds', v: st.sc.fds.length }], foot: 'Full list: <code>man 2 syscalls</code>, or arch/x86/entry/syscalls/syscall_64.tbl in the kernel source.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'strace cat', tag: 'Play',
        body: `<p><code>strace</code> shows every system call a program makes. Even <code>cat hello.txt</code> makes about 20: first the <b>dynamic loader</b> maps libc, then cat does its real work with <code>openat</code>, <code>read</code>, <code>write</code>, <code>close</code>.</p>
               <p>Step through the trace and watch the file descriptors and the terminal.</p>`,
        note: ['Try it', 'Run <code>strace -f -e trace=file,read,write cat /etc/hostname</code>. Add <code>-c</code> for a summary table of counts and time.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const i = st.si, top = Math.max(0, Math.min(STR.length - 15, i - 9));
            let o = R(16, 16, 440, 360, 'ink', 10) + T(28, 38, '$ strace cat hello.txt', 'osa-w', 'start', 'style="opacity:.75"');
            STR.slice(top, top + 15).forEach(([l, ph], j) => { const k = top + j, cur = k === i; if (k > i) return;
              if (cur) o += `<rect x="20" y="${48 + j * 21}" width="432" height="20" rx="4" fill="${ph === 'load' ? 'var(--accent)' : 'var(--on)'}"/>`;
              o += T(28, 62 + j * 21, esc(l.length > 60 ? l.slice(0, 58) + '…' : l), cur && ph !== 'load' ? 'osa-dk' : 'osa-w', 'start', `style="font-size:10.5px;white-space:pre;${k < i ? 'opacity:.6' : ''}"`); });
            // fds
            const fds = { 0: 'terminal', 1: 'terminal', 2: 'terminal' };
            let open3 = null; STR.slice(0, i + 1).forEach(([l]) => { if (/= 3$/.test(l) && l.startsWith('openat')) open3 = l.match(/"([^"]+)"/)[1]; if (l.startsWith('close(3)')) open3 = null; if (l.startsWith('close(1)')) fds[1] = '(closed)'; });
            if (open3) fds[3] = open3.split('/').pop();
            o += T(476, 30, 'FILE DESCRIPTORS', 'osa-s');
            Object.entries(fds).forEach(([fd, f], j) => o += R(476, 38 + j * 32, 208, 27, fd === '3' ? 'hot' : 'alt', 6) + T(486, 56 + j * 32, `${fd} → ${f}`, fd === '3' ? 'osa-dk' : 'osa-m', 'start', 'style="font-size:11px"'));
            const maps = ['/usr/bin/cat'].concat(i >= 4 ? ['ld.so.cache'] : [], i >= 8 ? ['libc.so.6'] : []);
            o += T(476, 186, 'MAPPED INTO MEMORY', 'osa-s');
            maps.forEach((m, j) => o += R(476, 194 + j * 30, 208, 25, 'acc', 6) + T(486, 211 + j * 30, m, 'osa-m', 'start', 'style="font-size:11px"'));
            o += R(476, 300, 208, 50, 'ink', 8) + T(488, 322, '$ cat hello.txt', 'osa-w', 'start', 'style="font-size:11px;opacity:.75"') + T(488, 340, i >= 14 ? 'hello' : '', 'osa-w');
            o += T(350, 398, i < 0 ? 'Press Step' : `${STR[i][1] === 'load' ? 'LOADER' : STR[i][1] === 'work' ? 'CAT' : 'DONE'} · ${STR[i][2]}`, 'osa-b', 'middle');
            api.svg(SVG(700, 410, o));
          };
          const step = () => { if (st.si < STR.length - 1) { st.si++; draw(); api.refresh(); if (st.si === 10) api.toast('Loader done: now <b>cat’s own code</b> runs'); } else tm.clear(); };
          bar(api, btn('s', 'Step', true) + btn('p', '▶ Play') + btn('j', 'Skip to cat’s work') + btn('r', 'Reset'), b => {
            tm.clear();
            if (b === 's') step(); if (b === 'p') { if (st.si >= STR.length - 1) st.si = -1; tm.every(650, step); step(); }
            if (b === 'j') { st.si = 9; step(); } if (b === 'r') { st.si = -1; draw(); api.refresh(); }
          });
          draw();
        },
        code: st => { const ph = st.si >= 0 ? STR[st.si][0] : ''; const m = ph.startsWith('openat(AT_FDCWD, "hello') ? [2] : ph.startsWith('read(3') ? [4] : ph.startsWith('write') ? [5] : ph.startsWith('close(3)') && st.si > 10 ? [7] : ph.startsWith('exit') ? [8] : [];
          return code('What cat boils down to', ['int main(int argc, char **argv) {', '    char buf[131072];', '    int fd = open(argv[1], O_RDONLY);', '    ssize_t n;', '    while ((n = read(fd, buf, sizeof buf)) > 0)', '        write(1, buf, n);', '    // loop ends when read() returns 0', '    close(fd);', '    return 0;    // -> exit_group(0)', '}'], 'c', m); },
        panel: st => { const cnt = {}; STR.slice(0, st.si + 1).forEach(([l]) => { const n = l.match(/^(\w+)\(/); if (n) cnt[n[1]] = (cnt[n[1]] || 0) + 1; });
          return { title: 'Syscalls so far: ' + Object.values(cnt).reduce((a, b) => a + b, 0), rows: Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ k, v, hl: st.si >= 0 && STR[st.si][0].startsWith(k + '(') })), foot: 'Trimmed: a real trace also shows a few mprotect, arch_prctl and set_tid_address calls.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The cost of crossing', tag: 'Concept',
        body: `<p>A system call is far slower than a function call: saving registers, switching stacks, security checks and mitigations cost roughly <b>a few hundred nanoseconds</b>.</p>
               <p>Copy a 1 MiB file with different buffer sizes. Tiny buffers mean millions of crossings. That's why <code>stdio</code> buffers your <code>printf</code> calls.</p>`,
        note: ['Try it', '<code>dd if=bigfile of=/dev/null bs=1</code> versus <code>bs=64K</code>: same bytes, wildly different times. dd prints the speed at the end.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const b = SIZES[st.bi], calls = 2 * MB / b;
            let o = T(24, 28, 'copy 1 MiB: read() + write() per buffer (model: 250 ns per syscall)', 'osa-s');
            const X = ms => 160 + Math.max(0, Math.log10(ms / 0.1)) / 4 * 500;
            [0.1, 1, 10, 100, 1000].forEach(ms => o += L(X(ms), 40, X(ms), 40 + SIZES.length * 48, 'dash') + T(X(ms), 40 + SIZES.length * 48 + 16, fmtMs(ms), 'osa-s', 'middle'));
            SIZES.forEach((s, i) => {
              const y = 46 + i * 48, ms = costMs(s), sel = i === st.bi, f = st.race && sel ? Math.min(1, st.race.t / ms) : 1;
              o += `<g data-id="b${i}">${R(20, y, 130, 36, sel ? 'teal' : '', 7)}${T(32, y + 23, (s >= 1024 ? s / 1024 + ' KiB' : s + ' B') + ' buffer', sel ? 'osa-wb' : 'osa-m', 'start', 'style="font-size:11.5px"')}</g>`;
              o += R(160, y + 6, (X(ms) - 160) * f + 2, 24, i < 2 ? 'bad' : i === 2 ? 'hot' : 'teal', 5);
              o += T(X(ms) > 520 ? X(ms) - 8 : X(ms) + 8, y + 23, `${fmtMs(ms)} · ${(2 * MB / s).toLocaleString('en-US')} calls`, 'osa-m', X(ms) > 520 ? 'end' : 'start', X(ms) > 520 ? 'style="fill:#fff"' : '');
            });
            // crossings animation
            const y0 = 330;
            o += R(20, y0, 660, 60, 'alt', 10) + L(20, y0 + 30, 680, y0 + 30, 'dash') + T(30, y0 + 20, 'user', 'osa-s') + T(30, y0 + 52, 'kernel', 'osa-s');
            const n = Math.min(40, Math.max(1, Math.round(Math.log2(calls))));
            for (let k = 0; k < n; k++) { const x = 90 + k * (580 / n), ph = ((st.ph || 0) + k * 0.37) % 1; o += `<circle class="osa-dot" cx="${x}" cy="${y0 + 12 + Math.abs(Math.sin(ph * Math.PI)) * 36}" r="5"/>`; }
            api.svg(SVG(700, 400, o));
          };
          onClick(api, id => { st.bi = +id.slice(1); st.race = null; draw(); api.refresh(); });
          tm.every(80, () => { st.ph = ((st.ph || 0) + (st.bi < 2 ? 0.25 : st.bi < 4 ? 0.08 : 0.02)) % 1; draw(); });
          bar(api, btn('go', '▶ Copy with this buffer', true), () => { const ms = costMs(SIZES[st.bi]); st.race = { t: 0 }; const t0 = performance.now(), dur = Math.min(3000, 400 + Math.log10(ms / 0.1) * 650);
            const h = setInterval(() => { const f = Math.min(1, (performance.now() - t0) / dur); st.race.t = ms * f; if (f >= 1) { clearInterval(h); api.toast(`Done in <b>${fmtMs(ms)}</b> (model)`); } }, 40); api.onLeave(() => clearInterval(h)); });
          draw();
        },
        code: st => code('Same copy, different buffers', ['#define BUF ' + SIZES[st.bi], 'char buf[BUF];', 'ssize_t n;', 'while ((n = read(in, buf, BUF)) > 0)   // syscall', '    write(out, buf, n);                // syscall', '', `// 1 MiB / ${SIZES[st.bi]} B = ${(MB / SIZES[st.bi]).toLocaleString('en-US')} loops`, `// = ${(2 * MB / SIZES[st.bi]).toLocaleString('en-US')} kernel crossings`], 'c', [0, 6, 7]),
        panel: st => ({ title: 'Buffer ' + SIZES[st.bi] + ' B', rows: [{ k: 'Syscalls', v: (2 * MB / SIZES[st.bi]).toLocaleString('en-US') }, { k: 'Crossing overhead', v: fmtMs(2 * MB / SIZES[st.bi] * SYS_NS / 1e6), hl: true }, { k: 'Copying bytes', v: fmtMs(COPY_MS) }, { k: 'Total (model)', v: fmtMs(costMs(SIZES[st.bi])) }], foot: 'Real costs vary with CPU and security mitigations (KPTI made crossings slower in 2018).' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'vDSO: no crossing at all', tag: 'Deep dive',
        body: `<p>Some calls are so frequent and harmless that Linux answers them <b>without entering the kernel</b>. It maps a small shared library, the <b>vDSO</b>, into every process; <code>clock_gettime()</code> reads the time from a page the kernel keeps updated.</p>
               <p>Race a million calls through the vDSO against a million forced real syscalls.</p>`,
        note: ['Look for it', '<code>ldd /bin/ls</code> lists <code>linux-vdso.so.1</code>, a library with no file on disk. On x86-64 it provides clock_gettime, gettimeofday, time and getcpu (and getrandom since Linux 6.11).'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const v = st.vd || { a: 0, b: 0, ph: 0 };
            let o = '';
            [['vDSO: clock_gettime()', 'a', 20, 20], ['forced: syscall(SYS_clock_gettime)', 'b', 250, 250]].forEach(([lab, k, , y0], i) => {
              o += T(24, y0 + 14, lab, 'osa-b');
              o += R(20, y0 + 24, 450, 70, '', 10) + T(30, y0 + 40, 'user', 'osa-s');
              o += R(20, y0 + 104, 450, 60, 'acc', 10) + T(30, y0 + 122, 'kernel', 'osa-s');
              o += L(20, y0 + 99, 470, y0 + 99, 'dash');
              const ph = (v.ph * (i ? 1 : 3)) % 1, x = 70 + ph * 360;
              const y = i ? y0 + 59 + Math.abs(Math.sin(ph * Math.PI * 2)) * 75 : y0 + 59;
              if (st.vd) o += `<circle class="osa-dot" cx="${x}" cy="${y}" r="9"/>`;
              if (!i) o += R(330, y0 + 34, 120, 50, 'hot', 8) + T(390, y0 + 56, '[vdso] page', 'osa-dk', 'middle') + T(390, y0 + 72, 'reads the clock', 'osa-dk', 'middle', 'style="font-size:10px"');
              const n = v[k];
              o += R(490, y0 + 24, 190, 140, n >= 1e6 ? 'teal' : 'alt', 10);
              o += T(585, y0 + 62, Math.floor(n).toLocaleString('en-US'), n >= 1e6 ? 'osa-wb' : 'osa-h', 'middle', 'style="font-size:20px"');
              o += T(585, y0 + 86, 'calls done', n >= 1e6 ? 'osa-w' : 'osa-s', 'middle');
              o += T(585, y0 + 116, (i ? Math.min(n, 1e6) * 250e-6 : Math.min(n, 1e6) * 20e-6).toFixed(0) + ' ms', n >= 1e6 ? 'osa-wb' : 'osa-m', 'middle');
              o += T(585, y0 + 140, i ? 'strace sees every one' : 'strace sees nothing', n >= 1e6 ? 'osa-w' : 'osa-s', 'middle', 'style="font-size:10px"');
            });
            api.svg(SVG(700, 430, o));
          };
          bar(api, btn('go', '▶ Race 1,000,000 calls', true), () => {
            tm.clear(); st.vd = { a: 0, b: 0, ph: 0 };
            // model: vDSO 20 ns, syscall 250 ns; 1 animation second = 20 ms of CPU time
            tm.every(40, () => { const v = st.vd; v.ph += 0.03; v.a = Math.min(1e6, v.a + 1e6 / 8); v.b = Math.min(1e6, v.b + 1e4); draw(); api.refresh(); if (v.a >= 1e6 && v.b >= 1e6) tm.clear(); });
          });
          draw();
        },
        code: () => code('Same answer, two paths', ['struct timespec ts;', '', '// glibc jumps into the vDSO: no trap', 'clock_gettime(CLOCK_MONOTONIC, &ts);', '', '// force a real kernel entry', 'syscall(SYS_clock_gettime, CLOCK_MONOTONIC, &ts);', '', '// $ grep vdso /proc/self/maps', '// 7ffc5a1fe000-7ffc5a200000 r-xp ... [vdso]'], 'c', [3, 6]),
        panel: st => ({ title: 'Per call (typical)', rows: [{ k: 'vDSO', sub: 'stays in ring 3', v: '~20 ns', hl: true }, { k: 'Real syscall', sub: 'enter + exit ring 0', v: '~100–300 ns' }, { k: 'Speed-up', v: '~10×' }, { k: 'Progress', v: st.vd ? Math.floor(st.vd.b / 1e4) + '% (syscall lane)' : '–' }], foot: 'Rough numbers for a modern x86 laptop; they vary with CPU and mitigations.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>User programs run in ring 3 and reach the kernel only through the <code>syscall</code> door: number in <code>rax</code>, table lookup, handler, back with <code>sysretq</code>. Next: the processes that make all these calls. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'A user program executes <code>hlt</code>. What happens?', o: ['The CPU halts', 'A general protection fault; the kernel kills it with SIGSEGV', 'Nothing', 'The machine reboots'], a: 1, why: 'hlt is privileged; in ring 3 it traps.' },
          { q: 'On x86-64 Linux, where does the syscall number go?', o: ['rdi', 'rsp', 'rax', 'On the stack'], a: 2, why: 'rax holds the number; arguments go in rdi, rsi, rdx, r10, r8, r9.' },
          { q: 'Why is clock_gettime() usually not visible in strace?', o: ['It is not a real function', 'It runs in the vDSO without entering the kernel', 'strace hides time calls', 'It is cached by the shell'], a: 1, why: 'The vDSO answers in user space, so there is no syscall to trace.' },
        ],
        scene(api) {
          const draw = (k) => {
            Iso.reset(34);
            let s = Iso.box(-0.5, -0.5, -0.4, 8, 5, 0.4, { cls: 'board' });
            s += `<g style="--tint:#16867d">` + Iso.box(0, 2.6, 0, 7, 1.8, 0.6, { cls: 'tint', extra: Iso.textL(3.5, 4.4, 0.3, 'KERNEL · ring 0', '', 12) }) + '</g>';
            ['cat', 'bash', 'firefox'].forEach((n, i) => s += Iso.box(i * 2.4, 0, 0, 2, 1.4, 1, { cls: 'click ' + (k === i ? 'on' : 'plain'), id: i, extra: Iso.textL(i * 2.4 + 1, 1.4, 0.5, n, '', 12) }));
            if (k >= 0) s += Iso.line([[k * 2.4 + 1, 1.4, 0.2], [k * 2.4 + 1, 2.6, 0.2]], 'wire live');
            s += Iso.pill(3.5, 2, 1.6, k >= 0 ? ['cat: read()', 'bash: fork()', 'firefox: sendto()'][k] : 'click an app to make a syscall', 'acc', 50);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(+id));
          draw(-1);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Rings', sub: 'CPL in CS', v: '0 vs 3' }, { k: 'syscall', sub: 'nr in rax, args in rdi…', v: 'one door' }, { k: 'Table', sub: 'sys_call_table[nr]', v: '~460' }, { k: 'strace', sub: 'see every call', v: 'debug' }, { k: 'vDSO', sub: 'no crossing', v: '~10× faster' }],
          foot: 'Next up: <b>processes</b>.' }),
      },
    ],
  });
})();
