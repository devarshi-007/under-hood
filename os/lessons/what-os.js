// Lesson · What an OS Is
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
  const css = document.createElement('style');
  css.textContent = `
    .wo-ku{position:absolute;inset:0;font-family:var(--sans)}
    .wo-zone{position:absolute;left:14px;right:14px;border-radius:12px;padding:8px 14px;font-size:12px;color:var(--ink2);border:1.5px dashed var(--line)}
    .wo-zone b{color:var(--ink);font-size:14px;margin-right:6px}
    .wo-zone.up{top:12px;height:26%;background:color-mix(in srgb,var(--panel) 80%,transparent)}
    .wo-zone.kn{bottom:66px;height:26%;background:color-mix(in srgb,var(--accent-soft) 80%,transparent);border-color:var(--accent)}
    .wo-it{position:absolute;transform:translate(-50%,-50%);padding:7px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--panel);font:700 13px var(--mono);cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 var(--line);
      transition:left .55s cubic-bezier(.3,1.3,.4,1),top .55s cubic-bezier(.3,1.3,.4,1),background .3s,border-color .3s}
    .wo-it:hover{border-color:var(--accent)}
    .wo-it.u{background:var(--panel);border-color:var(--ink3)} .wo-it.k{background:var(--accent);border-color:var(--accent);color:#fff}
    .wo-it.last{box-shadow:0 0 0 4px var(--on)}`;
  document.head.appendChild(css);

  // ───────── step 1: life without an OS ─────────
  const s1fresh = os => ({ os, t: 0, mem: Array(24).fill(null), bad: Array(24).fill(0), w: { M: 0, G: 0 }, cpu: null, clob: 0, done: false, crash: false, last: -1 });
  function s1tick(s) {
    if (s.done) return;
    let who;
    if (s.os) who = Math.floor(s.t / 2) % 2 ? 'G' : 'M';
    else who = Math.random() < 0.62 ? 'G' : 'M';
    if (s.w[who] >= 12) who = who === 'M' ? 'G' : 'M';
    s.cpu = who; s.t++;
    const base = s.os ? (who === 'M' ? 0 : 12) : (who === 'M' ? 0 : 5);
    const cell = base + s.w[who]; s.w[who]++;
    if (s.mem[cell] && s.mem[cell] !== who) { s.clob++; s.bad[cell] = 1; } else s.bad[cell] = 0;
    s.mem[cell] = who; s.last = cell;
    if (s.w.M >= 12 && s.w.G >= 12) {
      s.done = true; s.cpu = null;
      s.crash = s.mem.slice(0, 12).some(c => c !== 'M');
    }
  }
  const COL = { M: PAL[0], G: PAL[2] };
  function s1svg(s) {
    let o = '';
    const card = (x, k, name, hint) => {
      const crashed = k === 'M' && s.crash;
      o += R(x, 18, 250, 84, crashed ? 'bad' : s.cpu === k ? 'on' : '', 12);
      o += `<rect x="${x + 14}" y="32" width="14" height="14" rx="4" fill="${COL[k]}"/>` + T(x + 36, 44, name, crashed ? 'osa-wb' : 'osa-b');
      o += T(x + 14, 66, crashed ? 'CRASHED: my data was overwritten' : hint, crashed ? 'osa-w' : 'osa-s');
      o += R(x + 14, 78, 222, 12, 'alt', 5) + `<rect x="${x + 14}" y="78" width="${222 * s.w[k] / 12}" height="12" rx="5" fill="${COL[k]}"/>`;
    };
    card(40, 'M', 'Music player', s.os ? 'its address 0 = real cell 0' : 'keeps its data at cells 0–11');
    card(410, 'G', 'Game', s.os ? 'its address 0 = real cell 12' : 'keeps its data at cells 5–16');
    // CPU
    o += R(300, 130, 100, 64, s.cpu ? '' : 'alt', 10, s.cpu ? `style="fill:${COL[s.cpu]};stroke:${COL[s.cpu]}"` : '');
    o += T(350, 158, 'CPU', s.cpu ? 'osa-wb' : 'osa-b', 'middle') + T(350, 178, s.cpu ? (s.cpu === 'M' ? 'music runs' : 'game runs') : 'idle', s.cpu ? 'osa-w' : 'osa-s', 'middle');
    o += L(165, 102, 300, 150, s.cpu === 'M' ? 'on' : 'dash') + L(535, 102, 400, 150, s.cpu === 'G' ? 'on' : 'dash');
    if (s.os) o += R(40, 206, 620, 26, 'acc', 8) + T(350, 223, 'OS KERNEL: hands out memory, and a timer interrupt swaps the CPU every 2 ticks', 'osa-m', 'middle');
    else o += T(350, 223, 'no referee: whoever grabs the CPU keeps it, anyone can write anywhere', 'osa-s', 'middle');
    // memory
    const x0 = 26, cw = 27, y = 262;
    o += T(x0, y - 10, 'MEMORY · 24 cells', 'osa-s');
    for (let i = 0; i < 24; i++) {
      const c = s.mem[i], x = x0 + i * cw;
      o += `<rect class="osa-x ${s.bad[i] ? 'bad' : ''}" x="${x}" y="${y}" width="${cw - 3}" height="40" rx="5" ${c && !s.bad[i] ? `style="fill:${COL[c]};stroke:${i === s.last ? 'var(--on)' : COL[c]};stroke-width:${i === s.last ? 3 : 1.5}"` : ''}/>`;
      if (s.bad[i]) o += T(x + (cw - 3) / 2, y + 25, '✕', 'osa-wb', 'middle');
      if (i % 4 === 0) o += T(x + 2, y + 56, i, 'osa-s');
    }
    if (s.os) {
      o += L(x0, y + 66, x0 + 12 * cw - 4, y + 66, 'acc') + T(x0 + 6 * cw, y + 82, 'music’s sandbox', 'osa-s', 'middle');
      o += L(x0 + 12 * cw, y + 66, x0 + 24 * cw - 4, y + 66, 'acc') + T(x0 + 18 * cw, y + 82, 'game’s sandbox', 'osa-s', 'middle');
    } else o += `<rect x="${x0 + 5 * cw}" y="${y - 4}" width="${7 * cw - 2}" height="48" rx="6" fill="none" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 4"/>` + T(x0 + 8.5 * cw, y + 72, 'cells 5–11 are claimed by both!', 'osa-s', 'middle');
    const msg = s.done ? (s.crash ? `Finished in chaos: ${s.clob} cells clobbered, the music player crashed.` : 'Both programs finished. Zero conflicts.') : s.t ? `tick ${s.t}` : 'Press Run';
    o += T(350, 392, msg, 'osa-b', 'middle');
    return SVG(700, 410, o);
  }

  // ───────── step 2: three jobs ─────────
  const JOBS = [['virt', 'Virtualise'], ['conc', 'Concurrency'], ['pers', 'Persistence']];
  function raceSim(n, lock) {
    // two threads each do n increments; each increment = load, add, store; a random thread runs each micro-op
    let c = 0; const T = [{ i: 0, ph: 0, r: 0 }, { i: 0, ph: 0, r: 0 }];
    let holder = -1;
    while (T[0].i < n || T[1].i < n) {
      let k = Math.random() < 0.5 ? 0 : 1; if (T[k].i >= n) k = 1 - k;
      if (lock && holder !== -1 && holder !== k) k = holder;
      const t = T[k];
      if (t.ph === 0) { if (lock) holder = k; t.r = c; t.ph = 1; } else if (t.ph === 1) { t.r++; t.ph = 2; } else { c = t.r; t.ph = 0; t.i++; if (lock) holder = -1; }
    }
    return c;
  }

  // ───────── step 3: roles (isometric) ─────────
  const APPS = [['bash', 0.4], ['firefox', 3.7], ['game', 7.0]], HW = [['CPU', 0.2], ['RAM', 2.8], ['SSD', 5.4], ['NIC', 8.0]];

  // ───────── step 4: kernel vs user ─────────
  const KU = [
    ['Firefox', 'u', 'An ordinary application. It asks the kernel for everything: files, sockets, memory.'],
    ['CPU scheduler', 'k', 'Decides which thread runs on which core, thousands of times a second. Pure kernel.'],
    ['bash', 'u', 'The shell is just a program. It reads your command, then asks the kernel to fork and exec.'],
    ['ext4 file system', 'k', 'Turns "/home/me/notes.txt" into disk blocks. Lives in the kernel (fs/ext4/).'],
    ['systemd (PID 1)', 'u', 'Surprise: the very first process is still user space. The kernel starts it, then steps back.'],
    ['NVMe driver', 'k', 'Talks to the SSD controller directly. Drivers need ring 0 to touch hardware.'],
    ['glibc', 'u', 'The C library. Its write() is a thin wrapper that executes the syscall instruction.'],
    ['TCP/IP stack', 'k', 'Retransmits, reorders and checksums packets. In Linux it is part of the kernel (net/ipv4/).'],
    ['sshd', 'u', 'A daemon: a user program that runs in the background, waiting for connections.'],
    ['page-fault handler', 'k', 'Runs when a program touches memory that is not mapped yet. Only the kernel may edit page tables.'],
    ['Wayland compositor', 'u', 'Draws your windows (GNOME Shell, KWin). User space, talking to the GPU driver through /dev/dri.'],
    ['amdgpu driver', 'k', 'A kernel module (lsmod shows it). The OpenGL/Vulkan part, Mesa, is a user-space library.'],
  ];

  // ───────── step 5: system map ─────────
  const MAP = [
    // id, label, row, x, w, desc, cmd lines
    ['systemd', 'systemd · PID 1', 0, 40, 130, 'The first user process. Starts and supervises every service, and adopts orphaned processes.', ['$ ps -p 1 -o pid,comm', '  PID COMMAND', '    1 systemd']],
    ['bash', 'bash', 0, 180, 90, 'Your shell. Each command you type becomes a fork() + execve().', ['$ echo $$        # the shell’s own PID', '4211', '$ ps -o pid,ppid,comm', '   4211  4198 bash']],
    ['firefox', 'firefox', 0, 280, 110, 'A big user program: dozens of processes and hundreds of threads.', ['$ pgrep -c firefox', '14']],
    ['sshd', 'sshd', 0, 400, 90, 'A daemon waiting on TCP port 22.', ['$ ss -tlnp | grep :22', 'LISTEN 0 128 0.0.0.0:22  users:(("sshd",pid=812))']],
    ['nm', 'NetworkManager', 0, 500, 160, 'Configures Wi-Fi and IP addresses by talking to the kernel over netlink sockets.', ['$ nmcli device', 'DEVICE  TYPE   STATE      CONNECTION', 'wlan0   wifi   connected  home']],
    ['glibc', 'glibc  (libc.so.6)', 1, 40, 350, 'The C library. printf, malloc, fopen… all eventually call a handful of system calls.', ['$ ldd /bin/ls | grep libc', '  libc.so.6 => /usr/lib/libc.so.6']],
    ['mesa', 'Mesa (OpenGL / Vulkan)', 1, 400, 260, 'Graphics libraries in user space; they hand command buffers to the GPU driver.', ['$ glxinfo -B | grep renderer', 'OpenGL renderer string: AMD Radeon (radeonsi)']],
    ['sci', 'system call interface · about 450 calls', 2, 40, 620, 'The only door from user space into the kernel: the syscall instruction plus a number.', ['$ ausyscall --dump | wc -l   # x86-64', '~460']],
    ['sched', 'Scheduler', 3, 60, 110, 'Picks which task runs next on each CPU (EEVDF since Linux 6.6).', ['$ cat /proc/sys/kernel/sched_autogroup_enabled', '1']],
    ['mm', 'Memory mgr', 3, 180, 110, 'Page tables, page cache, the buddy allocator, swapping.', ['$ grep -E "MemTotal|MemFree" /proc/meminfo', 'MemTotal:  16312440 kB', 'MemFree:    4120996 kB']],
    ['vfs', 'VFS + ext4', 3, 300, 110, 'One file API over many file systems: ext4, btrfs, tmpfs, NFS, /proc.', ['$ findmnt /', 'TARGET SOURCE          FSTYPE', '/      /dev/nvme0n1p2  ext4']],
    ['net', 'Network stack', 3, 420, 110, 'Sockets, TCP/IP, routing and firewalling (netfilter).', ['$ ss -s', 'TCP:   42 (estab 17, closed 9)']],
    ['ipc', 'IPC · signals', 3, 540, 100, 'Pipes, signals, futexes: how processes talk and wait.', ['$ kill -l | head -1', ' 1) SIGHUP  2) SIGINT  3) SIGQUIT ...']],
    ['nvme', 'nvme', 4, 60, 130, 'Driver for the SSD controller.', ['$ lsmod | grep ^nvme', 'nvme        65536  3']],
    ['iwl', 'iwlwifi', 4, 210, 130, 'Intel Wi-Fi driver (a loadable kernel module).', ['$ lsmod | grep ^iwlwifi', 'iwlwifi    598016  1 iwlmvm']],
    ['amdgpu', 'amdgpu', 4, 360, 130, 'GPU driver: memory management and command submission for the graphics card.', ['$ lsmod | grep ^amdgpu', 'amdgpu   12943360  23']],
    ['xhci', 'xhci_hcd (USB)', 4, 510, 130, 'USB host-controller driver: keyboards, mice, sticks.', ['$ lsusb -t | head -2', '/:  Bus 001.Port 001: Dev 001, Driver=xhci_hcd']],
    ['cpu', 'CPU', 5, 60, 100, 'Runs everything. The kernel runs in ring 0, apps in ring 3.', ['$ nproc', '8']],
    ['ram', 'RAM', 5, 175, 100, 'Physical memory, carved into 4 KB pages by the kernel.', ['$ free -h | head -2', '        total   used   free', 'Mem:     15Gi  6.1Gi  3.9Gi']],
    ['ssd', 'NVMe SSD', 5, 290, 110, 'Persistent storage. Shows up as /dev/nvme0n1.', ['$ lsblk -d -o NAME,SIZE', 'nvme0n1  1T']],
    ['wifi', 'Wi-Fi card', 5, 415, 110, 'Radio hardware; becomes the network interface wlan0.', ['$ ip -br link | grep wl', 'wlan0  UP  a4:c3:f0:12:34:56']],
    ['gpu', 'GPU', 5, 540, 100, 'Graphics card with its own memory (VRAM).', ['$ lspci | grep VGA', '03:00.0 VGA compatible controller: AMD ...']],
  ];
  const ROWY = [52, 118, 170, 226, 280, 352], ROWH = [40, 34, 24, 40, 32, 42];
  const TRACES = {
    ls: { name: 'bash runs ls', path: ['bash', 'glibc', 'sci', 'sched', 'mm', 'vfs', 'nvme', 'ssd'],
      say: ['you type ls; bash calls fork()', 'glibc wraps fork / execve in syscalls', 'syscall: cross into ring 0', 'scheduler gives the new process a CPU', 'memory manager builds its address space', 'VFS + ext4 find /usr/bin/ls', 'nvme driver reads the blocks', 'the SSD returns the bytes'] },
    web: { name: 'Firefox loads a page', path: ['firefox', 'glibc', 'sci', 'net', 'iwl', 'wifi'],
      say: ['firefox wants example.com', 'glibc: connect(), send()', 'syscall: cross into ring 0', 'TCP/IP builds packets', 'iwlwifi hands frames to the card', 'radio waves leave the antenna'] },
  };

  // ───────── step 6: kernel designs ─────────
  const ARCH = {
    mono: { name: 'Monolithic', ex: 'Linux, FreeBSD', user: ['App'], kern: ['Scheduler', 'Memory', 'IPC', 'File system', 'Disk driver', 'Net stack'],
      path: [['App', 'u'], ['File system', 'k'], ['Disk driver', 'k'], ['File system', 'k'], ['App', 'u']], size: 'tens of millions of lines (mostly drivers)' },
    micro: { name: 'Microkernel', ex: 'seL4, MINIX 3, QNX', user: ['App', 'File system', 'Disk driver', 'Net stack'], kern: ['Scheduler', 'Memory', 'IPC'],
      path: [['App', 'u'], ['IPC', 'k'], ['File system', 'u'], ['IPC', 'k'], ['Disk driver', 'u'], ['IPC', 'k'], ['File system', 'u'], ['IPC', 'k'], ['App', 'u']], size: 'seL4: about 10,000 lines, mathematically proven correct (2009)' },
    hybrid: { name: 'Hybrid', ex: 'Windows NT, macOS XNU', user: ['App', 'Subsystems'], kern: ['Mach/NT core', 'IPC', 'File system', 'Disk driver', 'Net stack', 'Memory'],
      path: [['App', 'u'], ['File system', 'k'], ['Disk driver', 'k'], ['File system', 'k'], ['App', 'u']], size: 'microkernel-style layers, but run together in ring 0 for speed' },
  };

  Course.register({
    id: 'what-os',
    state: () => ({
      s1: s1fresh(false), job: 'virt',
      v: { p: [0, 0, 0], cur: 0, n: 0, run: true }, cc: { c: 0, T: [{ ph: 0, r: null, done: false }, { ph: 0, r: null, done: false }], last: null, big: null, lock: false },
      ps: { ram: '', disk: '', power: true, msg: '' },
      role: null, rmsg: '', ku: {}, kuLast: null, mapSel: 'sci', trace: null, ti: -1, arch: 'mono', ai: -1, crash: null, cross: 0,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Life without an OS', tag: 'Story',
        body: `<p>Two programs share one machine. With <b>no OS</b>, nothing stops them grabbing the CPU or writing over each other's memory. Run it and watch them fight.</p>
               <p>Then switch the <b>OS on</b>. Each program gets its own sandbox of memory and a fair turn on the CPU.</p>`,
        note: ['History', 'Early 1950s computers had no OS: a human operator loaded one job at a time by hand. The first "monitors" (around 1956, GM-NAA I/O for the IBM 704) just automated that queue.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          let h = null;
          const draw = () => api.svg(s1svg(st.s1));
          const stop = () => { if (h) clearInterval(h); h = null; };
          const run = () => {
            stop(); if (st.s1.done || st.s1.t) st.s1 = s1fresh(st.s1.os);
            h = setInterval(() => {
              s1tick(st.s1); draw(); api.refresh();
              if (st.s1.done) { stop(); api.toast(st.s1.crash ? '<b>Crash!</b> The game scribbled over the music player' : 'Sandboxes + time-slicing: <b>no conflicts</b>'); }
            }, 170);
          };
          const ov = bar(api, btn('off', 'No OS', !st.s1.os) + btn('on', 'With an OS', st.s1.os) + btn('run', '▶ Run', false), (b, el, o) => {
            if (b === 'run') return run();
            stop(); st.s1 = s1fresh(b === 'on');
            o.querySelectorAll('[data-b=off],[data-b=on]').forEach(x => x.classList.toggle('pri', x.dataset.b === b));
            draw(); api.refresh();
          });
          ov.querySelector('[data-b=run]').classList.add('pri');
          api.onLeave(stop); tm;
          draw();
        },
        code: st => st.s1.os
          ? code('With an OS', ['; each program gets its own sandbox', '; music: its address 0 -> real cell 0', '; game:  its address 0 -> real cell 12', '', '; every 2 ticks a timer interrupt fires:', ';   kernel saves the running program’s registers', ';   kernel loads the other program’s registers'], 'asm', st.s1.t ? [st.s1.cpu === 'G' ? 2 : 1, 5, 6] : [1, 2])
          : code('Without an OS', ['; music.s: owns "the whole machine"', 'mov [0], note      ; data at cells 0-11', '', '; game.s: also owns "the whole machine"', 'mov [5], sprite    ; data at cells 5-16: overlap!', 'spin:', '    jmp spin       ; never hands the CPU back'], 'asm', st.s1.t ? [st.s1.cpu === 'G' ? 4 : 1] : []),
        panel: st => ({ title: st.s1.os ? 'With an OS' : 'No OS', rows: [{ k: 'Music written', v: st.s1.w.M + ' / 12' }, { k: 'Game written', v: st.s1.w.G + ' / 12' }, { k: 'Cells clobbered', v: st.s1.clob, hl: st.s1.clob > 0 }, { k: 'Result', v: st.s1.done ? (st.s1.crash ? 'crash' : 'both OK') : '…', hl: st.s1.done }],
          foot: 'The OS is the program that sits between every app and the hardware, so they can share it safely.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Three big jobs', tag: 'Concept',
        body: `<p>Every OS does three jobs. <b>Virtualisation</b>: one CPU and one RAM look like many private ones. <b>Concurrency</b>: many things happen at once without corrupting shared data. <b>Persistence</b>: data survives a power cut.</p>
               <p>Click each tab and play with it.</p>`,
        note: ['Where this comes from', 'These three "easy pieces" frame the free textbook <i>Operating Systems: Three Easy Pieces</i> (Arpaci-Dusseau), which this course follows loosely.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const tabs = () => JOBS.map(([id, n], i) => `<g data-id="tab-${id}">${R(70 + i * 190, 12, 180, 34, st.job === id ? 'teal' : '', 9)}${T(160 + i * 190, 34, n, st.job === id ? 'osa-wb' : 'osa-b', 'middle')}</g>`).join('');
          const draw = () => {
            let o = tabs();
            if (st.job === 'virt') {
              const v = st.v, names = ['bash', 'firefox', 'spotify'];
              names.forEach((n, i) => {
                const x = 40 + i * 215, run = v.cur === i;
                o += R(x, 70, 190, 120, run ? 'on' : '', 12);
                o += `<rect x="${x + 14}" y="84" width="14" height="14" rx="4" fill="${PAL[i]}"/>` + T(x + 36, 96, n, 'osa-b');
                o += T(x + 14, 120, 'my own CPU:', 'osa-s') + R(x + 104, 108, 40, 20, run ? 'hot' : 'ghost', 5) + T(x + 124, 122, run ? 'ON' : 'zzz', run ? 'osa-dk' : 'osa-s', 'middle');
                o += T(x + 14, 148, 'my own memory: 0x0…0xFFFF', 'osa-s');
                o += R(x + 14, 162, 162, 12, 'alt', 5) + `<rect x="${x + 14}" y="162" width="${162 * Math.min(1, v.p[i] / 100)}" height="12" rx="5" fill="${PAL[i]}"/>`;
                o += L(x + 95, 190, 350, 236, run ? 'on' : 'dash');
              });
              o += R(290, 236, 120, 50, '', 10, `style="fill:${PAL[v.cur]};stroke:${PAL[v.cur]}"`) + T(350, 266, 'the ONE real CPU', 'osa-w', 'middle');
              const chunks = [[0, 0], [1, 2], [2, 1], [0, 4], [2, 5], [1, 6], [0, 8], [1, 9], [2, 11]];
              o += T(40, 318, 'the ONE real RAM: each process’s pages are scattered, the OS keeps the map', 'osa-s');
              for (let i = 0; i < 12; i++) { const c = chunks.find(q => q[1] === i); o += `<rect class="osa-x" x="${40 + i * 52}" y="328" width="48" height="30" rx="5" ${c ? `style="fill:${PAL[c[0]]};stroke:${PAL[c[0]]}"` : ''}/>`; }
              o += T(350, 392, `context switches so far: ${v.n}`, 'osa-m', 'middle');
            } else if (st.job === 'conc') {
              const c = st.cc, ops = ['mov eax, [counter]', 'add eax, 1', 'mov [counter], eax'];
              c.T.forEach((t, i) => {
                const x = i ? 440 : 40;
                o += R(x, 70, 220, 160, c.last === i ? 'on' : '', 12) + T(x + 14, 92, `Thread ${i + 1}: counter++`, 'osa-b');
                ops.forEach((op, k) => { o += R(x + 12, 104 + k * 32, 196, 26, t.done || k < t.ph ? 'acc' : '', 6) + T(x + 22, 121 + k * 32, op, 'osa-m'); if (!t.done && k === t.ph) o += T(x + 4, 121 + k * 32, '▶', 'osa-b'); });
                o += T(x + 14, 218, `register eax = ${t.r === null ? '?' : t.r}`, 'osa-m');
              });
              o += R(290, 110, 120, 80, 'hot', 12) + T(350, 138, 'counter', 'osa-dk', 'middle') + T(350, 172, c.c, 'osa-h', 'middle', 'style="fill:#2a1d00;font-size:28px"');
              const fin = c.T.every(t => t.done);
              o += T(350, 262, fin ? (c.c === 2 ? 'Both increments landed: counter = 2.' : 'LOST UPDATE: two increments, but counter = 1!') : 'Press Step: a random thread runs its next instruction.', fin && c.c !== 2 ? 'osa-b' : 'osa-t', 'middle', fin && c.c !== 2 ? 'style="fill:var(--bad)"' : '');
              if (c.big) o += R(120, 286, 460, 76, 'acc', 12) + T(350, 314, `${c.lock ? 'With a lock' : 'No lock'}: 2 threads × 1,000 increments`, 'osa-b', 'middle') + T(350, 344, `counter = ${c.big.toLocaleString('en-US')}   (expected 2,000)`, 'osa-h', 'middle', c.big !== 2000 ? 'style="fill:var(--bad)"' : '');
            } else {
              const p = st.ps, note = 'hello, os!';
              o += T(60, 84, 'RAM · fast, but forgets everything without power', 'osa-s');
              o += T(60, 214, 'SSD · slower, but keeps its contents', 'osa-s');
              for (let i = 0; i < 10; i++) {
                const ch = p.ram[i], dk = p.disk[i];
                o += R(60 + i * 58, 94, 52, 52, p.power ? (ch ? 'acc' : '') : 'ghost', 8) + (ch ? T(86 + i * 58, 128, esc(ch === ' ' ? '␣' : ch), 'osa-h', 'middle') : '');
                o += R(60 + i * 58, 224, 52, 52, dk ? 'hot' : '', 8) + (dk ? T(86 + i * 58, 258, esc(dk === ' ' ? '␣' : dk), 'osa-h', 'middle', 'style="fill:#2a1d00"') : '');
              }
              o += R(600, 300, 70, 40, p.power ? 'teal' : 'bad', 10) + T(635, 325, p.power ? 'ON' : 'OFF', 'osa-wb', 'middle') + T(588, 325, 'power', 'osa-s', 'end');
              o += T(60, 330, p.msg || `Type the note "${note}", save it, then pull the plug.`, 'osa-t');
            }
            api.svg(SVG(700, 410, o));
          };
          let vh = null;
          const setBar = () => {
            if (st.job === 'virt') bar(api, btn('pause', st.v.run ? '⏸ Pause' : '▶ Play', true), b => { st.v.run = !st.v.run; setBar(); });
            else if (st.job === 'conc') bar(api, btn('step', 'Step', true) + btn('reset', 'Reset') + btn('big', 'Race 1,000 each') + btn('lock', st.cc.lock ? 'Lock: ON' : 'Lock: OFF', st.cc.lock), b => {
              const c = st.cc;
              if (b === 'step') {
                const live = c.T.map((t, i) => t.done ? -1 : i).filter(i => i >= 0); if (!live.length) return;
                const i = live[Math.floor(Math.random() * live.length)], t = c.T[i];
                if (t.ph === 0) t.r = c.c; else if (t.ph === 1) t.r++; else { c.c = t.r; t.done = true; }
                if (!t.done) t.ph++; c.last = i;
                if (c.T.every(t => t.done) && c.c !== 2) api.toast('A <b>race condition</b>: one update vanished');
              }
              if (b === 'reset') Object.assign(c, { c: 0, T: [{ ph: 0, r: null, done: false }, { ph: 0, r: null, done: false }], last: null });
              if (b === 'big') { c.big = raceSim(1000, c.lock); }
              if (b === 'lock') { c.lock = !c.lock; c.big = null; setBar(); }
              draw(); api.refresh();
            });
            else bar(api, btn('type', 'Type the note', true) + btn('save', 'Save (write + fsync)') + btn('plug', st.ps.power ? 'Pull the plug' : 'Power on'), b => {
              const p = st.ps, note = 'hello, os!';
              if (b === 'type' && p.power) { p.ram = note; p.msg = 'The note is in RAM only. It is not safe yet.'; }
              if (b === 'save' && p.power) { if (!p.ram) p.msg = 'Nothing to save yet.'; else { p.disk = p.ram; p.msg = 'Saved: the bytes are on the SSD now.'; } }
              if (b === 'plug') {
                p.power = !p.power;
                if (!p.power) { p.msg = p.ram && p.disk !== p.ram ? 'Power lost. The unsaved note is gone forever.' : 'Power lost. RAM is blank, but the SSD kept the file.'; if (p.ram && p.disk !== p.ram) api.toast('Unsaved work <b>lost</b>'); p.ram = ''; }
                else { p.msg = p.disk ? 'Back on. The OS reads the file from the SSD.' : 'Back on. Nothing was saved.'; p.ram = p.disk; }
                setBar();
              }
              draw(); api.refresh();
            });
          };
          tm.every(110, () => {
            if (st.job !== 'virt' || !st.v.run) return;
            const v = st.v; v.p[v.cur] = (v.p[v.cur] + 1.4) % 101;
            if (++v.tk % 8 === 0) { v.cur = (v.cur + 1) % 3; v.n++; api.refresh(); }
            draw();
          });
          st.v.tk = st.v.tk || 0;
          onClick(api, id => { if (id.startsWith('tab-')) { st.job = id.slice(4); setBar(); draw(); api.refresh(); } });
          setBar(); draw(); vh;
        },
        code: st => st.job === 'virt' ? code('Virtualising the CPU', ['// each program believes it owns the CPU', 'int main(void) {', '    for (;;) work();      // never yields', '}', '', '// kernel, on every timer interrupt:', '//   save registers of the running task', '//   pick the next task, restore its registers'], 'c', [2, 6, 7])
          : st.job === 'conc' ? code('counter++ is three instructions', ['; what the compiler emits for counter++', 'mov eax, [counter]   ; load', 'add eax, 1           ; add', 'mov [counter], eax   ; store', '', st.cc.lock ? '; with a lock, only one thread at a time' : '; a switch between load and store loses work', st.cc.lock ? '; may be between load and store' : '; this is a race condition'], 'asm', st.cc.last !== null ? [st.cc.T[st.cc.last].done ? 3 : st.cc.T[st.cc.last].ph] : [])
          : code('Making it persistent', ['int fd = open("note.txt",', '              O_WRONLY | O_CREAT, 0644);', 'write(fd, buf, n); // into page cache (RAM)', 'fsync(fd);         // force it onto the SSD', 'close(fd);'], 'c', st.ps.disk ? [3] : st.ps.ram ? [2] : [0, 1]),
        panel: st => ({ title: { virt: 'Virtualisation', conc: 'Concurrency', pers: 'Persistence' }[st.job],
          rows: st.job === 'virt' ? [{ k: 'Real CPUs', v: 1 }, { k: 'CPUs each program "sees"', v: 1, hl: true }, { k: 'Running now', v: ['bash', 'firefox', 'spotify'][st.v.cur] }, { k: 'Context switches', v: st.v.n }]
            : st.job === 'conc' ? [{ k: 'Counter', v: st.cc.c, hl: true }, { k: 'Lock', v: st.cc.lock ? 'on' : 'off' }, { k: 'Big race result', v: st.cc.big ? st.cc.big.toLocaleString('en-US') : '–' }]
              : [{ k: 'Power', v: st.ps.power ? 'on' : 'off', hl: !st.ps.power }, { k: 'In RAM', v: st.ps.ram ? 'note' : 'empty' }, { k: 'On SSD', v: st.ps.disk ? 'note' : 'empty' }],
          foot: { virt: 'The illusion is made by switching fast: Linux switches every few milliseconds.', conc: 'Lessons 7–8 build locks and fix this properly.', pers: 'Lessons on file systems and journaling show how the OS keeps files safe across crashes.' }[st.job] }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Referee, illusionist, glue', tag: 'Concept',
        body: `<p>Three ways to picture the OS. A <b>referee</b>: it stops programs harming each other. An <b>illusionist</b>: it makes one CPU feel like many. <b>Glue</b>: one <code>write()</code> works for a file, a screen or a network.</p>
               <p>Send requests down through the kernel and see which role answers.</p>`,
        note: ['Analogy', 'Think of a hotel: the kernel is the front desk. Guests (programs) never walk into the boiler room (hardware); they ask the desk, and the desk keeps them out of each other’s rooms.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          let pk = null, cpuOwner = -1, hit = { app: -1, hw: -1, kern: '' };
          const draw = () => {
            Iso.reset(30);
            const items = [];
            items.push({ k: -1, s: Iso.box(-0.6, -0.6, -0.4, 11.2, 8.8, 0.4, { cls: 'board' }) });
            APPS.forEach(([n, x], i) => items.push({ k: x, s: `<g style="--tint:${PAL[[3, 2, 6][i]]}">` + Iso.box(x, 0, 0, 2.6, 1.6, 1.4, { cls: hit.app === i ? (hit.bad ? 'tint' : 'on') : cpuOwner === i ? 'on' : 'plain', extra: Iso.textL(x + 1.3, 1.6, 0.7, n, '', 13) }) + '</g>' }));
            items.push({ k: 3.2, s: `<g style="--tint:${hit.kern === 'bad' ? '#d9534f' : hit.kern ? '#f4a51c' : '#16867d'}">` + Iso.box(0, 3.2, 0, 10, 1.6, 0.7, { cls: 'tint', extra: Iso.textL(5, 4.8, 0.35, 'KERNEL', 'big', 15) }) + '</g>' });
            HW.forEach(([n, x], i) => items.push({ k: x + 6.2, s: Iso.box(x, 6.2, 0, 2, 1.6, 0.9, { cls: hit.hw === i || (i === 0 && cpuOwner >= 0) ? 'on' : '', extra: Iso.textL(x + 1, 7.8, 0.45, n, '', 13) }) }));
            if (pk) items.push({ k: pk.x + pk.y + 0.01, s: Iso.box(pk.x, pk.y, 0.6, 0.55, 0.55, 0.55, { cls: pk.bad ? 'tint' : 'on' }), w: pk.bad });
            items.sort((a, b) => a.k - b.k);
            let s = items.map(i => i.w ? `<g style="--tint:#d9534f">${i.s}</g>` : i.s).join('');
            if (st.rmsg) s += Iso.pill(5, 4, 1.2, st.rmsg, st.role === 'ref' ? '' : 'acc', 90);
            api.svg(Iso.svg(s, 30, 640, 420));
          };
          // move packet along waypoints
          const travel = (pts, bad, done) => {
            let k = 0; const seg = 9; tm.clear(); const total = (pts.length - 1) * seg;
            const h = tm.every(40, () => {
              const i = Math.min(pts.length - 2, Math.floor(k / seg)), f = (k - i * seg) / seg, a = pts[i], b = pts[i + 1];
              pk = { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, bad: bad && k > total / 2 };
              draw(); if (++k > total) { clearInterval(h); pk = null; done && done(); draw(); }
            });
          };
          const reset = () => { tm.clear(); pk = null; cpuOwner = -1; hit = { app: -1, hw: -1, kern: '' }; };
          bar(api, btn('ref', 'Game reads Firefox’s memory', true) + btn('ill', 'Three apps, one CPU') + btn('file', 'write() → file') + btn('net', 'write() → network'), b => {
            reset(); st.role = b === 'ref' ? 'ref' : b === 'ill' ? 'ill' : 'glue'; st.rmsg = ''; api.refresh();
            if (b === 'ref') travel([[8, 1.8], [8, 3.4], [8, 1.8]], true, () => { hit = { app: 2, bad: true, kern: 'bad' }; st.rmsg = 'REFEREE: denied. Game gets SIGSEGV'; draw(); api.refresh(); api.toast('Segmentation fault (core dumped)'); });
            if (b === 'ill') { let n = 0; st.rmsg = 'ILLUSIONIST: each app thinks the CPU is its own'; tm.every(330, () => { cpuOwner = n % 3; hit.kern = 'on'; draw(); if (++n > 9) { reset(); st.rmsg = 'ILLUSIONIST: 10 switches in 3 s (Linux: ~every 4 ms)'; draw(); } }); }
            if (b === 'file' || b === 'net') { const hw = b === 'file' ? 2 : 3, x0 = b === 'file' ? 1.5 : 4.8; hit.app = b === 'file' ? 0 : 1; travel([[x0, 1.8], [x0, 3.6], [HW[hw][1] + 0.7, 5.6], [HW[hw][1] + 0.7, 6.4]], false, () => { hit.hw = hw; hit.kern = 'on'; st.rmsg = `GLUE: same write(), ${b === 'file' ? 'ext4 + NVMe driver' : 'TCP/IP + NIC driver'}`; draw(); api.refresh(); }); }
            draw();
          });
          draw();
        },
        code: st => st.role === 'ref' ? code('The referee', ['// game.c', 'int *p = (int *)0x7f3a1c004000; // firefox’s address', 'int x = *p;      // not mapped in MY address space', '', '// CPU raises a page fault -> kernel checks -> no mapping', '// kernel sends SIGSEGV: "Segmentation fault"'], 'c', [2, 5])
          : st.role === 'ill' ? code('The illusionist', ['// what you see in `top`:', '//   bash     0.3% CPU', '//   firefox  31%  CPU', '//   game     65%  CPU', '// ...but there is only one core.', '// The kernel time-slices it every few ms.'], 'c', [5])
            : code('The glue: one call, many devices', ['write(fd, "hi\\n", 3);', '', '// fd is a file:   VFS -> ext4 -> nvme', '// fd is a socket: TCP/IP -> NIC driver', '// fd is a tty:    tty layer -> screen', '// same call; the kernel picks the path'], 'c', st.role === 'glue' ? [0, 2, 3] : [0]),
        panel: st => ({ title: 'Roles', rows: [{ k: 'Referee', sub: 'protection & isolation', v: st.role === 'ref' ? 'active' : '–', hl: st.role === 'ref' }, { k: 'Illusionist', sub: 'virtual CPU & memory', v: st.role === 'ill' ? 'active' : '–', hl: st.role === 'ill' }, { k: 'Glue', sub: 'one API over all devices', v: st.role === 'glue' ? 'active' : '–', hl: st.role === 'glue' }] }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Kernel vs userland', tag: 'Concept',
        body: `<p>The <b>kernel</b> is the core of the OS: it runs with full hardware privileges. Everything else, even the shell and the first process, is <b>user space</b> (userland) and must ask the kernel for help.</p>
               <p>Click each piece to see which side it lives on. Some are surprising.</p>`,
        note: ['Why split?', 'A bug in user space crashes one program. A bug in the kernel can crash the whole machine (a "kernel panic"), so as little as possible goes in there.'],
        scene(api) {
          const st = api.st;
          const pos = (i) => {
            const side = st.ku[i];
            if (!side) return [12 + (i % 4) * 25.3, 37 + Math.floor(i / 4) * 7.5];
            const list = KU.map((x, j) => j).filter(j => st.ku[j] === side), r = list.indexOf(i);
            return [17 + (r % 3) * 33, (side === 'u' ? 12 : 64) + Math.floor(r / 3) * 8 + 2];
          };
          let h = `<div class="wo-ku"><div class="wo-zone up"><b>User space</b>ring 3 · a crash kills one program</div><div class="wo-zone kn"><b>Kernel space</b>ring 0 · a crash takes down everything</div>`;
          KU.forEach((k, i) => { const [x, y] = pos(i); h += `<div class="wo-it ${st.ku[i] || ''} ${st.kuLast === i ? 'last' : ''}" data-id="${i}" style="left:${x}%;top:${y}%">${esc(k[0])}</div>`; });
          api.svg(h + '</div>');
          const upd = () => KU.forEach((k, i) => { const el = api.stage.querySelector(`[data-id="${i}"]`), [x, y] = pos(i); el.style.left = x + '%'; el.style.top = y + '%'; el.className = `wo-it ${st.ku[i] || ''} ${st.kuLast === i ? 'last' : ''}`; });
          onClick(api, id => { const i = +id; st.ku[i] = KU[i][1]; st.kuLast = i; upd(); api.refresh(); if (i === 4) api.toast('PID 1 is a <b>user</b> program!'); });
          bar(api, btn('all', 'Sort them all', true) + btn('rs', 'Reset'), b => { if (b === 'all') KU.forEach((k, i) => st.ku[i] = k[1]); else { st.ku = {}; st.kuLast = null; } upd(); api.refresh(); });
        },
        code: st => code('See it on your machine', ['# PID 1 is a user-space program', '$ ps -o pid,comm -p 1', '    1 systemd', '# the kernel itself', '$ uname -r', '6.12.1-arch1-1', '# kernel modules (drivers)', '$ lsmod | grep -E "^(nvme|amdgpu) "', 'nvme       65536  3', 'amdgpu  12943360  23'], 'sh', st.kuLast === null ? [] : KU[st.kuLast][1] === 'k' ? [6, 7, 8, 9] : [0, 1, 2]),
        panel: st => st.kuLast === null ? { title: 'Click a piece', rows: [{ k: 'Sorted', v: Object.keys(st.ku).length + ' / ' + KU.length }] }
          : { title: KU[st.kuLast][0], rows: [{ k: 'Lives in', v: KU[st.kuLast][1] === 'k' ? 'kernel space' : 'user space', hl: true }, { k: 'Sorted', v: Object.keys(st.ku).length + ' / ' + KU.length }], foot: KU[st.kuLast][2] },
      },
      // 5 ─────────────────────────────
      {
        title: 'Map of a Linux system', tag: 'Play',
        body: `<p>Here is a real Linux machine, layer by layer: <b>hardware</b>, <b>drivers</b>, the <b>kernel</b> subsystems, the <b>system call</b> door, then <b>libraries</b> and <b>programs</b>.</p>
               <p>Click any block to learn what it is and how to see it on your own machine. Or play a request and follow it down.</p>`,
        note: ['Scale', 'The Linux kernel source is over 30 million lines, and roughly two-thirds of it is drivers.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const tr = st.trace ? TRACES[st.trace] : null, onPath = tr ? tr.path.slice(0, st.ti + 1) : [];
            let o = R(24, 34, 652, 126, '', 12) + T(36, 28, 'USER SPACE · ring 3', 'osa-s');
            o += R(24, 202, 652, 118, 'acc', 12) + T(36, 216, 'LINUX KERNEL · ring 0', 'osa-s');
            o += T(36, 346, 'HARDWARE', 'osa-s');
            const ctr = {};
            MAP.forEach(([id, lab, row, x, w]) => {
              const y = ROWY[row], h = ROWH[row], sel = st.mapSel === id, lit = onPath.includes(id), cur = tr && tr.path[st.ti] === id;
              ctr[id] = [x + w / 2, y + h / 2];
              o += `<g data-id="${id}">${R(x, y, w, h, cur ? 'hot' : lit ? 'on' : sel ? 'acc' : row === 2 ? 'alt' : '', row === 2 ? 6 : 8, sel && !lit ? 'style="stroke-width:2.5"' : '')}${T(x + w / 2, y + h / 2 + 4, esc(lab), cur ? 'osa-dk' : row === 2 ? 'osa-s' : 'osa-m', 'middle')}</g>`;
            });
            if (onPath.length > 1) o += `<polyline class="osa-l flow" points="${onPath.map(id => ctr[id].join(',')).join(' ')}" style="pointer-events:none"/>`;
            if (tr && st.ti >= 0) { const [cx, cy] = ctr[tr.path[st.ti]]; o += `<circle class="osa-dot" cx="${cx}" cy="${cy}" r="7"/>`; o += T(350, 420, `${st.ti + 1}. ${tr.say[st.ti]}`, 'osa-b', 'middle'); }
            api.svg(SVG(700, 432, o));
          };
          onClick(api, id => { tm.clear(); st.trace = null; st.ti = -1; st.mapSel = id; draw(); api.refresh(); });
          const play = k => { tm.clear(); st.trace = k; st.ti = -1; const tr = TRACES[k]; tm.every(700, () => { if (st.ti < tr.path.length - 1) { st.ti++; st.mapSel = tr.path[st.ti]; draw(); api.refresh(); } else tm.clear(); }); };
          bar(api, btn('ls', '▶ bash runs ls', true) + btn('web', '▶ Firefox loads a page'), b => play(b));
          draw();
        },
        code: st => { const m = MAP.find(x => x[0] === st.mapSel); return code('See it yourself: ' + m[1], m[6], 'sh', [0]); },
        panel: st => { const m = MAP.find(x => x[0] === st.mapSel); return { title: m[1], rows: [{ k: 'Layer', v: ['program', 'library', 'syscall door', 'kernel', 'driver', 'hardware'][m[2]], hl: true }, { k: 'Privilege', v: m[2] <= 1 ? 'ring 3' : m[2] === 5 ? '–' : 'ring 0' }], foot: m[5] }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Monolithic vs microkernel', tag: 'Deep dive',
        body: `<p>How much belongs in the kernel? A <b>monolithic</b> kernel (Linux) puts file systems, drivers and networking all in ring 0: fast, but one bad driver can crash everything. A <b>microkernel</b> (seL4, MINIX 3) keeps only scheduling, memory and IPC inside, and runs the rest as ordinary processes.</p>
               <p><b>Hybrids</b> (Windows NT, macOS XNU) sit in between. Read a file, then crash the disk driver.</p>`,
        note: ['Famous argument', 'In 1992 Andrew Tanenbaum (MINIX) told Linus Torvalds on Usenet that "Linux is obsolete" because it was monolithic. Linux won on speed; microkernels won where safety matters, like QNX in cars.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const lay = a => {
            const A = ARCH[a], pos = {};
            A.user.forEach((n, i) => pos[n + 'u'] = [60 + i * (580 / A.user.length), 70, 580 / A.user.length - 20]);
            A.kern.forEach((n, i) => pos[n + 'k'] = [60 + i * (580 / A.kern.length), 272, 580 / A.kern.length - 14]);
            return pos;
          };
          const draw = () => {
            const A = ARCH[st.arch], pos = lay(st.arch), cur = st.ai >= 0 ? A.path[st.ai] : null, panic = st.crash === 'panic';
            let o = R(30, 40, 640, 140, '', 12) + T(42, 34, 'USER MODE · ring 3', 'osa-s');
            o += R(30, 236, 640, 130, panic ? 'bad' : 'acc', 12) + T(42, 230, 'KERNEL MODE · ring 0', 'osa-s');
            o += L(30, 208, 670, 208, 'dash') + T(350, 204, 'privilege boundary', 'osa-s', 'middle');
            Object.entries(pos).forEach(([key, [x, y, w]]) => {
              const n = key.slice(0, -1), isCur = cur && cur[0] + cur[1] === key, dead = st.crash === 'driver' && n === 'Disk driver';
              o += R(x, y, w, 56, dead ? 'bad osa-blink' : isCur ? 'hot' : panic ? 'ink' : '', 10) + T(x + w / 2, y + 33, n, dead || panic ? 'osa-wb' : isCur ? 'osa-dk' : 'osa-b', 'middle', 'style="font-size:12.5px"');
            });
            if (st.ai > 0) {
              const pts = A.path.slice(0, st.ai + 1).map(([n, m]) => { const [x, y, w] = pos[n + m]; return [x + w / 2, y + 28]; });
              o += `<polyline class="osa-l flow" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
            }
            if (panic) o += T(350, 330, st.arch === 'hybrid' ? 'STOP: DRIVER_IRQL_NOT_LESS_OR_EQUAL (blue screen)' : 'Kernel panic - not syncing: Fatal exception', 'osa-w', 'middle', 'style="font-size:14px"');
            o += T(350, 398, `${A.name}: ${A.ex}  ·  crossings for this read: ${st.cross}`, 'osa-b', 'middle');
            api.svg(SVG(700, 412, o));
          };
          const read = () => {
            tm.clear(); st.crash = null; st.ai = -1; st.cross = 0; const A = ARCH[st.arch];
            tm.every(520, () => { if (st.ai < A.path.length - 1) { st.ai++; if (st.ai > 0 && A.path[st.ai][1] !== A.path[st.ai - 1][1]) st.cross++; draw(); api.refresh(); } else tm.clear(); });
          };
          const crash = () => {
            tm.clear(); st.ai = -1; st.cross = 0;
            if (st.arch === 'micro') { st.crash = 'driver'; draw(); api.refresh(); api.toast('Driver died. The rest of the system keeps running'); tm.after(1800, () => { st.crash = null; draw(); api.refresh(); api.toast('Reincarnation server <b>restarted</b> the driver'); }); }
            else { st.crash = 'panic'; draw(); api.refresh(); api.toast('The whole machine is <b>down</b>'); }
          };
          const ov = bar(api, ['mono', 'micro', 'hybrid'].map(a => btn(a, ARCH[a].name, st.arch === a)).join('') + btn('read', '▶ Read a file') + btn('crash', 'Crash the disk driver'), (b, el, o) => {
            if (ARCH[b]) { tm.clear(); st.arch = b; st.ai = -1; st.crash = null; st.cross = 0; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x.dataset.b === b)); draw(); api.refresh(); }
            if (b === 'read') read(); if (b === 'crash') crash();
          });
          ov;
          draw();
        },
        code: st => st.arch === 'micro'
          ? code('Microkernel: reading = messages', ['// app, MINIX-style (simplified)', 'msg.type = READ; msg.n = 4096;', 'sendrec(FS_PROC, &msg);', '// FS server, in user space:', 'sendrec(DISK_DRIVER, &m2);', '// every hop: user -> kernel -> user', '// slower, but a crashed driver', '// is simply restarted'], 'c', st.crash === 'driver' ? [6, 7] : [2, 4])
          : code(st.arch === 'mono' ? 'Monolithic: one function call chain' : 'Hybrid: layered, but all in ring 0', ['read(fd, buf, 4096); // ONE trap', '// ksys_read', '//  -> vfs_read', '//  -> ext4_file_read_iter', '//  -> block layer -> nvme_queue_rq', '// plain function calls, all ring 0:', '// fast, but one bad pointer in a', '// driver brings the whole kernel down'], 'c', st.crash === 'panic' ? [6, 7] : [0, 1, 2, 3, 4]),
        panel: st => { const A = ARCH[st.arch]; return { title: A.name, rows: [{ k: 'Examples', v: A.ex }, { k: 'In ring 0', v: A.kern.length + ' parts' }, { k: 'Boundary crossings', sub: 'per file read', v: (A.path.filter((p, i) => i && p[1] !== A.path[i - 1][1]).length), hl: true }, { k: 'Driver crash', v: st.arch === 'micro' ? 'restart it' : 'machine down' }], foot: 'Size: ' + A.size + '.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The OS is the layer that lets many programs share one machine safely: it virtualises, coordinates and persists. Next: how that kernel gets loaded when you press the power button. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which of these runs in kernel space on Linux?', o: ['bash', 'systemd (PID 1)', 'The ext4 file system', 'glibc'], a: 2, why: 'File systems are kernel code; the shell, PID 1 and the C library are user space.' },
          { q: 'Two threads each run counter++ once and the result is 1. What happened?', o: ['A disk error', 'A race condition: one update was lost', 'The kernel crashed', 'Virtual memory'], a: 1, why: 'Load / add / store got interleaved, so one store overwrote the other.' },
          { q: 'Why can a buggy driver crash a Linux machine but not a seL4 one?', o: ['seL4 has no drivers', 'Linux drivers run in ring 0; seL4 drivers are user processes', 'Linux is written in C', 'seL4 runs only one program'], a: 1, why: 'In a microkernel, drivers are isolated processes that can be restarted.' },
        ],
        scene(api) {
          const st = api.st;
          const draw = (pop) => {
            Iso.reset(34);
            let s = Iso.box(-0.5, -0.5, -0.4, 9, 4, 0.4, { cls: 'board' });
            s += Iso.box(0, 0, 0, 8, 3, 0.7, { cls: pop === 0 ? 'on pop' : '', extra: Iso.textL(4, 3, 0.35, 'HARDWARE', 'big', 14) });
            s += `<g style="--tint:#16867d">` + Iso.box(0, 0, 0.7, 8, 3, 0.7, { cls: 'tint ' + (pop === 1 ? 'pop' : ''), extra: Iso.textL(4, 3, 1.05, 'KERNEL', 'big', 14) }) + '</g>';
            [['bash', 0], ['firefox', 2.7], ['systemd', 5.4]].forEach(([n, x], i) => s += Iso.box(x + 0.1, 0.5, 1.4, 2.4, 2, 1, { cls: 'click ' + (pop === 2 + i ? 'on pop' : ''), id: i, extra: Iso.textL(x + 1.3, 2.5, 1.9, n, '', 12) }));
            s += Iso.pill(4, 1.5, 2.6, 'apps ask, the kernel decides', 'acc', 60);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(2 + +id));
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Three jobs', sub: 'virtualise · concurrency · persistence', v: '3' }, { k: 'Kernel', sub: 'ring 0, full privileges', v: 'core' }, { k: 'Userland', sub: 'shells, apps, PID 1', v: 'ring 3' }, { k: 'Designs', sub: 'monolithic · micro · hybrid', v: 'Linux = mono' }],
          foot: 'Next up: <b>booting</b>, from firmware to PID 1.' }),
      },
    ],
  });
})();
