// OS course · Containers & Virtual Machines
(() => {
  if (!document.getElementById('vz-css')) {
    const css = document.createElement('style'); css.id = 'vz-css';
    css.textContent = `svg .vz-t{fill:var(--ink);font:600 12px var(--sans)} svg .vz-b{fill:var(--ink);font:800 14px var(--sans)} svg .vz-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .vz-s{fill:var(--ink2);font:600 11px var(--mono)} svg .vz-m{fill:var(--ink);font:700 12px var(--mono)} svg .vz-w{fill:#fff;font:700 12px var(--mono)} svg .vz-wb{fill:#fff;font:800 14px var(--sans)}
      svg .vz-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .vz-r.alt{fill:var(--panel2)} svg .vz-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .vz-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .vz-r.full{fill:var(--accent);stroke:var(--accent)} svg .vz-r.hot{fill:var(--on);stroke:var(--on)}
      svg .vz-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .vz-r.badf{fill:var(--bad);stroke:var(--bad)} svg .vz-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
      svg .vz-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .vz-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .vz-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .vz-l.acc{stroke:var(--accent);stroke-width:2.5} svg .vz-l.on{stroke:var(--on);stroke-width:3} svg .vz-l.thin{stroke-width:1;stroke:var(--line)}
      svg .vz-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:vz-flow .5s linear infinite}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .vz-r{stroke:var(--accent);stroke-width:2.5} @keyframes vz-flow{to{stroke-dashoffset:-14}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="vz-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="vz-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'vz-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="vz-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;

  // ---------- step 1: namespaces ----------
  const NS = [
    ['pid', 'ps -e', ['1 systemd', '412 sshd', '977 dockerd', '2301 nginx', '2302 nginx'], ['1 nginx', '2 nginx'], 'own PID numbers; nginx is PID 1 inside'],
    ['net', 'ip -br addr', ['lo 127.0.0.1', 'wlan0 192.168.1.20', 'docker0 172.17.0.1'], ['lo 127.0.0.1', 'eth0 172.17.0.2'], 'own interfaces, routes, ports'],
    ['mnt', 'ls /', ['home  etc  usr  var  boot', '(ada\'s files visible!)'], ['app  etc  usr  bin  lib', '(the image\'s root fs)'], 'own mount table + root fs'],
    ['uts', 'hostname', ['ada-laptop'], ['c0ffee42'], 'own hostname'],
    ['user', 'id -u', ['1000 → but host root exists', 'uid 0 in here = host root!'], ['0 (root, inside only)', '= uid 100000 on the host'], 'own uid map: root inside, nobody outside'],
    ['ipc', 'ipcs -m', ['3 shm segments (host apps)'], ['(none)'], 'own SysV IPC / POSIX mqueues'],
  ];

  // ---------- step 3: overlayfs ----------
  const FILES = ['/etc/os-release', '/usr/bin/python3', '/app/main.py', '/etc/hosts', '/tmp/cache'];
  const LAYERS0 = () => [
    { n: 'debian base', f: { '/etc/os-release': 1, '/etc/hosts': 1 }, ro: true, tint: '#5b6ee1' },
    { n: 'python layer', f: { '/usr/bin/python3': 1 }, ro: true, tint: '#c2417a' },
    { n: 'app layer', f: { '/app/main.py': 1 }, ro: true, tint: '#e0892b' },
    { n: 'container (upper, rw)', f: {}, ro: false, tint: '#16867d' },
  ];
  const merged = Ls => FILES.map(f => { for (let i = Ls.length - 1; i >= 0; i--) { const v = Ls[i].f[f]; if (v === 'wh') return null; if (v) return i; } return null; });

  // ---------- step 4: trap and emulate ----------
  const INS = [
    ['add rax, rbx', 'native', 'runs directly on the CPU'],
    ['mov [rdi], rax', 'native', 'memory access: EPT translates in hardware'],
    ['cpuid', 'kvm', 'always exits; KVM answers in the kernel'],
    ['out 0x3f8, al', 'qemu', 'I/O port: exit → KVM → QEMU emulates a serial port'],
    ['hlt', 'kvm', 'exit: KVM puts the vCPU thread to sleep'],
  ];

  // ---------- step 5: 2-D page walk ----------
  const HL = ['hL4', 'hL3', 'hL2', 'hL1'];
  const GROWS = ['guest CR3 → gL4', 'gL4 entry → gL3', 'gL3 entry → gL2', 'gL2 entry → gL1', 'gL1 entry → data'];

  // ---------- step 7 ----------
  const ARCH = {
    runc: { n: 'container (runc)', layers: [['app', 'open("/etc/hosts")'], ['host Linux kernel', 'full syscall surface: hundreds of calls']], host: 'all ~350+', blast: 'host kernel bug = host owned' },
    gvisor: { n: 'gVisor (runsc)', layers: [['app', 'open("/etc/hosts")'], ['Sentry', 'a Linux kernel in Go, in user space'], ['Gofer', 'file access broker'], ['host kernel', 'small seccomp-filtered set']], host: 'a few dozen', blast: 'must escape Sentry AND seccomp' },
    fc: { n: 'Firecracker microVM', layers: [['app', 'open("/etc/hosts")'], ['guest Linux kernel', 'handles it entirely in the VM'], ['virtio-blk (if I/O)', 'only 5 emulated devices'], ['Firecracker VMM', 'Rust, jailed + seccomp'], ['KVM / host kernel', 'hardware virtualization']], host: 'tiny (VMM only)', blast: 'must escape guest AND VMM' },
  };

  Course.register({
    id: 'virtualization',
    state: () => ({ ns: { pid: true, net: false, mnt: true, uts: false, user: false, ipc: false }, cg: { cpu: 50, mem: 256, leak: false, used: 60, hist: [], dead: 0, kills: 0, thr: 0 },
      ov: { L: LAYERS0(), last: '' }, vm: { ex: { cpuid: 0, io: 0, hlt: 0 }, native: 0, last: null },
      pw: { mode: 'ept', k: -1 }, cv: { ram: 16, exploit: false, bootC: null, bootV: null }, ar: 'gvisor' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A container is just a process', tag: 'Play',
        body: `<p>There's no "container" object in the Linux kernel. A container is an ordinary process placed in its own <b>namespaces</b>: separate views of PIDs, network, mounts, hostname, users and IPC.</p>
               <p>Toggle each namespace for nginx and compare what it can see with the host.</p>`,
        note: ['History', 'Mount namespaces arrived in Linux 2.4.19 (2002); user namespaces were completed in 3.8 (2013). Docker (2013) packaged them, plus cgroups and images, into one easy command.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = T(110, 24, 'namespaces (click)', 'vz-s') + T(470, 24, 'what nginx sees', 'vz-s');
            NS.forEach(([id, cmd, host, own, d], i) => {
              const y = 34 + i * 56, on = st.ns[id];
              s += `<g data-id="${id}">` + R(20, y, 180, 48, on ? 'full' : '', 10) + T(36, y + 21, id, on ? 'vz-wb' : 'vz-b', 'start') + T(36, y + 39, on ? 'isolated' : 'shared with host', on ? 'vz-w' : 'vz-s', 'start', 'style="font-size:10px"') + R(150, y + 14, 38, 20, on ? 'alt' : 'alt', 10) + `<circle cx="${on ? 178 : 160}" cy="${y + 24}" r="7" style="fill:${on ? 'var(--accent)' : 'var(--ink3)'}"/>` + `</g>`;
              const v = on ? own : host;
              s += R(220, y, 450, 48, on ? 'acc' : 'on', 10) + T(232, y + 19, '$ ' + cmd, 'vz-s', 'start') + T(232, y + 38, esc(v.join('   ')), 'vz-m', 'start', 'style="font-size:11px"');
            });
            const n = Object.values(st.ns).filter(Boolean).length;
            s += T(345, 380, n === 6 ? 'fully namespaced: this is what docker run gives you' : n === 0 ? 'no namespaces: just a normal process on the host' : `${n} of 6 namespaces: amber rows leak host details`, 'vz-b');
            api.svg(SVG(690, 392, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.ns[g.dataset.id] = !st.ns[g.dataset.id]; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" data-a="none">None</button><button class="sbtn pri" data-a="all">All (like docker run)</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; NS.forEach(([id]) => st.ns[id] = a === 'all'); draw(); api.refresh(); });
          draw();
        },
        code: st => { const fl = { pid: '--pid --fork --mount-proc', net: '--net', mnt: '--mount', uts: '--uts', user: '--user --map-root-user', ipc: '--ipc' }; const on = NS.map(n => n[0]).filter(k => st.ns[k]); return { title: 'Do it by hand', lines: ['$ sudo unshare ' + (on.map(k => fl[k]).join(' \\') || '(nothing)'), ...(on.length > 1 ? on.slice(1).map(k => '      ' + fl[k] + ' \\') : []).slice(0, 0), '    bash', '', '$ lsns -p $$          ' + C('# namespaces of this shell'), '$ ls -l /proc/$$/ns', '  pid -> pid:[4026532' + N('210') + ']', '  net -> net:[4026531' + N('840') + ']   ' + C('# same number = shared')], hl: [0] }; },
        panel: st => ({ title: 'nginx (host PID 2301)', rows: NS.map(([id]) => ({ k: id, v: st.ns[id] ? 'own' : 'host', hl: !st.ns[id] })), foot: 'Every process always lives in one namespace of each type; "isolated" just means not the host\'s initial one.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'cgroups: limits', tag: 'Play',
        body: `<p>Namespaces control what a process can <b>see</b>; <b>control groups</b> control how much it can <b>use</b>: CPU time, memory, I/O, number of processes.</p>
               <p>This container wants a full CPU core. Squeeze its CPU quota, then start a memory leak and lower the memory limit.</p>`,
        note: ['How CPU limits work', '<code>cpu.max = "50000 100000"</code> means 50 ms of CPU per 100 ms period. Use it up early and the group is <b>throttled</b> until the next period, which shows up as latency spikes.'],
        scene(api) {
          const st = api.st, c = st.cg;
          const draw = () => {
            let s = T(30, 24, 'CPU usage (wants 100% of one core)', 'vz-s', 'start') + T(30, 194, `memory.current vs memory.max (${c.mem} MiB)`, 'vz-s', 'start');
            s += R(30, 32, 630, 130, 'alt', 8) + R(30, 204, 630, 130, 'alt', 8);
            const yq = 32 + 130 * (1 - c.cpu / 100); s += L(30, yq, 660, yq, '', 'style="stroke:var(--bad);stroke-width:1.5;stroke-dasharray:5 4"') + T(656, yq - 5, `cpu.max ${c.cpu}%`, 'vz-s', 'end', 'style="fill:var(--bad)"');
            const N = c.hist.length, dx = 630 / 80;
            c.hist.forEach((h, i) => { const x = 30 + (80 - N + i) * dx; s += R(x, 32 + 130 * (1 - h.cpu / 100), dx - 1, 130 * h.cpu / 100, h.cpu < 99 ? 'hot' : 'full', 1); });
            const MX = 600, ym = v => 334 - 130 * Math.min(1, v / MX), yl = ym(c.mem);
            s += L(30, yl, 660, yl, '', 'style="stroke:var(--bad);stroke-width:1.5;stroke-dasharray:5 4"') + T(656, yl - 5, 'memory.max', 'vz-s', 'end', 'style="fill:var(--bad)"');
            const pts = c.hist.map((h, i) => `${30 + (80 - N + i) * dx + dx / 2},${ym(h.mem)}`).join(' ');
            if (N) s += `<polyline points="${pts}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
            c.hist.forEach((h, i) => { if (h.kill) s += T(30 + (80 - N + i) * dx, ym(0) - 10, '💀', 'vz-m'); });
            s += T(345, 362, c.dead > 0 ? 'OOM killer: process killed (exit 137), restarting…' : c.leak ? 'leaking memory…' : 'steady', 'vz-b', 'middle', c.dead > 0 ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(690, 374, s));
          };
          const tick = () => {
            let kill = false;
            if (c.dead > 0) { c.dead--; c.used = 0; if (!c.dead) c.used = 60; }
            else { if (c.leak) c.used += 12; if (c.used > c.mem) { kill = true; c.kills++; c.dead = 8; c.used = 0; } }
            const cpu = c.dead ? 0 : Math.min(100, c.cpu) * (0.96 + Math.random() * 0.04);
            if (c.cpu < 100 && !c.dead) c.thr++;
            c.hist.push({ cpu, mem: c.used, kill }); if (c.hist.length > 80) c.hist.shift();
            draw(); api.refresh();
          };
          const t = setInterval(tick, 150); api.onLeave(() => clearInterval(t));
          const o = api.overlay(`<span class="slider">cpu.max <input type="range" min="10" max="100" step="10" value="${c.cpu}" data-k="cpu"></span><span class="slider">memory.max <input type="range" min="64" max="512" step="32" value="${c.mem}" data-k="mem"></span><button class="sbtn ${c.leak ? 'pri' : ''}" data-a="leak">${c.leak ? 'Stop leak' : 'Start leak'}</button>`, 'bottom');
          o.addEventListener('input', e => { const k = e.target.dataset.k; if (k) c[k] = +e.target.value; });
          o.querySelector('[data-a]').onclick = e => { c.leak = !c.leak; if (!c.leak) c.used = Math.min(c.used, 60); e.target.textContent = c.leak ? 'Stop leak' : 'Start leak'; e.target.classList.toggle('pri', c.leak); };
          draw();
        },
        code: st => ({ title: 'cgroup v2 files', lines: ['$ cd /sys/fs/cgroup/myapp', `$ echo "${st.cg.cpu * 1000} 100000" > cpu.max`, `$ echo ${st.cg.mem}M > memory.max`, '$ echo $PID > cgroup.procs', '$ cat memory.events', `  oom_kill ${N(st.cg.kills)}`, '', C('# the same thing via Docker:'), `$ docker run --cpus=${(st.cg.cpu / 100).toFixed(1)} --memory=${st.cg.mem}m nginx`], hl: [1, 2] }),
        panel: st => ({ title: 'myapp.slice', rows: [{ k: 'CPU quota', v: st.cg.cpu + '%' }, { k: 'Memory used', v: st.cg.used + ' MiB', hl: st.cg.used > st.cg.mem * 0.8 }, { k: 'Memory limit', v: st.cg.mem + ' MiB' }, { k: 'OOM kills', v: st.cg.kills }], foot: 'Kubernetes "limits" become exactly these files. <code>systemd-cgtop</code> shows live usage per group.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Layered images', tag: 'Play',
        body: `<p>A container image is a stack of read-only <b>layers</b>. <b>overlayfs</b> merges them into one view, with a thin writable <b>upper layer</b> on top for this container.</p>
               <p>Modify a file: it's <b>copied up</b> first. Delete one: a <b>whiteout</b> hides it. The lower layers never change, so 100 containers can share them.</p>`,
        note: ['On disk', 'Docker keeps layers under <code>/var/lib/docker/overlay2/</code>. A whiteout is a character device with number 0, 0 sitting in the upper directory.'],
        scene(api) {
          const st = api.st, v = st.ov;
          const draw = () => {
            const Ls = v.L, M = merged(Ls), cw = 96, X0 = 170;
            let s = '';
            FILES.forEach((f, fi) => s += T(X0 + fi * cw + cw / 2, 24, f.split('/').slice(0, -1).join('/') + '/', 'vz-s') + T(X0 + fi * cw + cw / 2, 40, f.split('/').pop(), 'vz-m'));
            const rowY = i => 70 + (Ls.length - i) * 58; // i = layer index; merged at top
            s += R(16, 52, 658, 48, 'on', 10) + T(28, 80, 'merged view', 'vz-b', 'start');
            FILES.forEach((f, fi) => { const src = M[fi], x = X0 + fi * cw + 8; s += src != null ? `<rect x="${x}" y="60" width="${cw - 16}" height="32" rx="7" style="fill:${Ls[src].tint}"/>` + T(x + cw / 2 - 8, 81, 'from ' + (src === 3 ? 'upper' : ['base', 'python', 'app'][src]), 'vz-w', 'middle', 'style="font-size:10px"') : R(x, 60, cw - 16, 32, 'ghost', 7) + T(x + cw / 2 - 8, 81, 'hidden', 'vz-s'); });
            Ls.slice().reverse().forEach((ly, j) => {
              const i = Ls.length - 1 - j, y = 112 + j * 58;
              s += R(16, y, 658, 48, ly.ro ? 'alt' : 'acc', 10) + `<rect x="24" y="${y + 8}" width="8" height="32" rx="3" style="fill:${ly.tint}"/>` + T(40, y + 22, ly.n, 'vz-b', 'start', 'style="font-size:12px"') + T(40, y + 38, ly.ro ? 'read-only, shared' : 'writable, this container only', 'vz-s', 'start', 'style="font-size:10px"');
              FILES.forEach((f, fi) => { const val = ly.f[f], x = X0 + fi * cw + 8, top = M[fi] === i;
                if (val === 'wh') s += R(x, y + 8, cw - 16, 32, 'dark', 7) + T(x + cw / 2 - 8, y + 29, '✕ whiteout', 'vz-w', 'middle', 'style="font-size:10px"');
                else if (val) s += `<rect x="${x}" y="${y + 8}" width="${cw - 16}" height="32" rx="7" style="fill:${ly.tint};opacity:${top ? 1 : .45}"/>` + T(x + cw / 2 - 8, y + 29, top ? 'visible' : 'covered', 'vz-w', 'middle', 'style="font-size:10px"');
                if (top) s += L(x + cw / 2 - 8, y + 8, x + cw / 2 - 8, 94, '', 'style="stroke:var(--ink3);stroke-dasharray:3 3"'); });
            });
            api.svg(SVG(690, 112 + Ls.length * 58 + 6, s));
          };
          const upper = () => v.L[v.L.length - 1];
          const o = api.overlay(`<button class="sbtn" data-a="edit">echo >> /etc/hosts</button><button class="sbtn" data-a="rm">rm python3</button><button class="sbtn" data-a="new">touch /tmp/cache</button><button class="sbtn" data-a="reset">New container</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; const U = upper();
            if (a === 'edit') { U.f['/etc/hosts'] = 1; v.last = 'copy-up: /etc/hosts copied from the base layer into upper, then modified'; }
            if (a === 'rm') { U.f['/usr/bin/python3'] = 'wh'; v.last = 'whiteout: upper/usr/bin/python3 (c 0,0) hides the lower file'; }
            if (a === 'new') { U.f['/tmp/cache'] = 1; v.last = 'new file: created directly in upper'; }
            if (a === 'reset') { v.L = LAYERS0(); v.last = 'fresh container: new empty upper layer, same shared lower layers'; }
            api.toast(v.last.split(':')[0]); draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'The mount behind it', lines: ['$ mount -t overlay overlay \\', '    -o lowerdir=app:python:debian,\\', '       upperdir=upper,workdir=work \\', '    merged/', C('# lowerdir: leftmost = topmost'), '', '$ ls -l upper/usr/bin/', ...(st.ov.L[3].f['/usr/bin/python3'] === 'wh' ? ['c--------- 0,0 python3   ' + C('# whiteout')] : [C('(empty)')]), '$ docker history python:3.12  ' + C('# the layers')], hl: st.ov.L[3].f['/usr/bin/python3'] === 'wh' ? [7] : [1, 2] }),
        panel: st => { const U = st.ov.L[3].f; return { title: 'Upper layer', rows: [{ k: 'Files in upper', v: Object.keys(U).length, hl: true }, { k: 'Whiteouts', v: Object.values(U).filter(x => x === 'wh').length }, { k: 'Lower layers changed', v: 0 }], foot: esc(st.ov.last) || 'Click the buttons: the lower layers never change.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'VMs: the hypervisor', tag: 'Concept',
        body: `<p>A virtual machine runs a <b>whole guest kernel</b>. With hardware support (Intel <b>VT-x</b>, AMD-V), guest code runs directly on the CPU in "non-root" mode. Sensitive instructions cause a <b>VM exit</b> to the hypervisor, which emulates them and resumes the guest.</p>
               <p>On Linux, <b>KVM</b> turns the kernel into a hypervisor. Run guest instructions and watch which ones exit.</p>`,
        note: ['Cost', 'A VM exit and re-entry costs on the order of a thousand cycles or more, versus about one for an add. Paravirtual <b>virtio</b> devices exist to batch I/O and avoid exits.'],
        scene(api) {
          const st = api.st, v = st.vm; let raf = null, timer = null;
          const draw = (ins = null, f = 0) => {
            let s = R(20, 20, 650, 120, 'acc', 14) + T(36, 42, 'GUEST · VMX non-root mode · its own Linux kernel', 'vz-s', 'start');
            s += R(20, 170, 430, 100, 'alt', 14) + T(36, 192, 'HOST KERNEL · KVM (root mode)', 'vz-s', 'start');
            s += R(470, 170, 200, 100, 'alt', 14) + T(486, 192, 'QEMU (host user space)', 'vz-s', 'start') + T(570, 236, 'device models', 'vz-t');
            s += R(20, 300, 650, 40, 'dark', 10) + T(345, 325, 'CPU with VT-x / AMD-V · EPT / NPT', 'vz-wb');
            INS.forEach(([n, kind], i) => { const x = 36 + i * 126; s += `<g data-id="${i}">` + R(x, 56, 118, 34, ins && ins[0] === n ? 'hot' : '', 8) + T(x + 59, 78, n, 'vz-m', 'middle', 'style="font-size:11px"') + `</g>`; });
            s += T(345, 120, 'click an instruction to run it in the guest', 'vz-s');
            if (ins) {
              const kind = ins[1]; let x = 0, y = 0;
              if (kind === 'native') { x = 100 + f * 0; y = 100 + f * 200; s += T(345, 155, '→ runs natively, no exit', 'vz-b', 'middle', 'style="fill:#3fa34d"'); }
              else { const pts = kind === 'qemu' ? [[200, 100], [200, 230], [570, 230], [200, 230], [200, 100]] : [[200, 100], [200, 230], [200, 100]]; const segs = pts.length - 1, p = f * segs, k = Math.min(segs - 1, Math.floor(p)), ff = p - k; x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * ff; y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * ff; s += T(345, 155, '↓ VM EXIT · ' + ins[2], 'vz-b', 'middle', 'style="fill:var(--bad);font-size:12px"'); }
              s += `<circle cx="${kind === 'native' ? 345 : x}" cy="${y}" r="10" style="fill:var(--on)"/>`;
            }
            api.svg(SVG(690, 352, s));
          };
          const run = i => {
            cancelAnimationFrame(raf); const ins = INS[i]; v.last = i; const t0 = performance.now(), dur = ins[1] === 'native' ? 500 : ins[1] === 'qemu' ? 1600 : 1000;
            if (ins[1] === 'native') v.native++; else v.ex[ins[0] === 'cpuid' ? 'cpuid' : ins[0] === 'hlt' ? 'hlt' : 'io']++;
            api.refresh();
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / dur); draw(ins, f); if (f < 1) raf = requestAnimationFrame(fr); else draw(); }; fr();
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) run(+g.dataset.id); });
          const o = api.overlay(`<button class="sbtn pri" data-a="boot">▶ Run a guest workload</button><button class="sbtn" data-a="reset">Reset counters</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; clearInterval(timer);
            if (a === 'reset') { v.ex = { cpuid: 0, io: 0, hlt: 0 }; v.native = 0; api.refresh(); }
            if (a === 'boot') { let n = 0; timer = setInterval(() => { if (++n > 10) return clearInterval(timer); const r = Math.random(); run(r < 0.5 ? 0 : r < 0.75 ? 1 : r < 0.85 ? 2 : r < 0.95 ? 3 : 4); }, 1100); }
          });
          api.onLeave(() => { cancelAnimationFrame(raf); clearInterval(timer); });
          draw();
        },
        code: st => ({ title: 'A tiny VMM using /dev/kvm', lines: [K('int') + ' kvm  = open(' + S('"/dev/kvm"') + ', O_RDWR);', K('int') + ' vm   = ioctl(kvm, KVM_CREATE_VM, ' + N('0') + ');', K('int') + ' vcpu = ioctl(vm, KVM_CREATE_VCPU, ' + N('0') + ');', C('/* map guest RAM, load code, mmap the run struct */'), K('for') + ' (;;) {', '    ioctl(vcpu, KVM_RUN, ' + N('0') + ');   ' + C('// guest runs until an exit'), '    ' + K('switch') + ' (run->exit_reason) {', '    ' + K('case') + ' KVM_EXIT_IO:  emulate_port(run); ' + K('break') + ';', '    ' + K('case') + ' KVM_EXIT_HLT: ' + K('return') + ';', '    }', '}'], hl: st.vm.last == null ? [5] : INS[st.vm.last][1] === 'qemu' ? [7] : INS[st.vm.last][0] === 'hlt' ? [8] : [5] }),
        panel: st => ({ title: 'vCPU 0', rows: [{ k: 'Native instructions', v: st.vm.native }, { k: 'Exits: CPUID', v: st.vm.ex.cpuid }, { k: 'Exits: I/O', sub: 'to QEMU', v: st.vm.ex.io, hl: st.vm.ex.io > 0 }, { k: 'Exits: HLT', v: st.vm.ex.hlt }], foot: 'Real exit counts: <code>perf kvm stat live</code> on the host.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Deep dive: nested page tables', tag: 'Deep dive',
        body: `<p>A guest has its own page tables: guest-virtual → <b>guest-physical</b>. But guest-physical is itself just host memory, so the CPU needs a second table (Intel <b>EPT</b>, AMD <b>NPT</b>): guest-physical → <b>host-physical</b>.</p>
               <p>On a TLB miss, every guest page-table pointer must itself be translated. Step through the two-dimensional walk.</p>`,
        note: ['24', 'With 4-level tables on both sides, one TLB miss can need up to <b>24</b> memory references instead of 4. That\'s why huge pages and big TLBs matter so much for VMs.'],
        scene(api) {
          const st = api.st, w = st.pw; let timer = null;
          const cells = () => { const out = []; if (w.mode === 'native') { ['L4', 'L3', 'L2', 'L1'].forEach((n, i) => out.push({ r: 0, c: i, n, count: true })); out.push({ r: 0, c: 4, n: 'data', count: false }); return out; }
            for (let r = 0; r < 5; r++) { for (let c = 0; c < 4; c++) out.push({ r, c, n: HL[c], count: true }); out.push({ r, c: 4, n: r < 4 ? 'g' + ['L4', 'L3', 'L2', 'L1'][r] : 'data', count: r < 4 }); } return out; };
          const draw = () => {
            const C0 = cells(), done = C0.slice(0, w.k + 1), refs = done.filter(c => c.count).length;
            let s = '';
            if (w.mode === 'tlb') { s += R(170, 120, 350, 100, 'ok', 14) + T(345, 160, 'TLB hit', 'vz-h') + T(345, 190, 'gVA → hPA cached: 0 page-table references', 'vz-t'); api.svg(SVG(690, 360, s)); return; }
            const rows = w.mode === 'native' ? 1 : 5;
            s += T(250, 24, w.mode === 'native' ? 'native: walk the page table' : 'host walk (EPT) for each guest-physical address', 'vz-s') + (w.mode === 'native' ? '' : T(600, 24, 'guest read', 'vz-s'));
            for (let r = 0; r < rows; r++) {
              const y = 36 + r * 58;
              if (w.mode !== 'native') s += T(16, y + 30, GROWS[r], 'vz-s', 'start', 'style="font-size:10px"');
              for (let c = 0; c < 5; c++) {
                const cell = C0.find(q => q.r === r && q.c === c), idx = C0.indexOf(cell), isDone = idx <= w.k, cur = idx === w.k;
                const x = (w.mode === 'native' ? 120 : 150) + c * 100;
                s += R(x, y, 88, 46, cur ? 'hot' : isDone ? (cell.count ? (c < 4 ? 'full' : 'acc') : 'ok') : (c === 4 ? 'alt' : ''), 8) + T(x + 44, y + 28, cell.n, isDone && c < 4 && !cur ? 'vz-w' : 'vz-m');
                if (c < 4) s += L(x + 88, y + 23, x + 100, y + 23, '', 'marker-end="url(#vz-ar)"');
              }
            }
            s += T(345, rows * 58 + 70, `memory references so far: ${refs}`, 'vz-h') + T(345, rows * 58 + 92, w.k >= C0.length - 1 ? (w.mode === 'native' ? 'native walk: 4 references, then the data' : '(4+1) × (4+1) − 1 = 24 references, then the data') : 'press Step or Walk', 'vz-s');
            api.svg(SVG(690, Math.max(240, rows * 58 + 110), s));
          };
          const step = () => { const n = cells().length; if (w.k < n - 1) { w.k++; draw(); api.refresh(); return true; } return false; };
          const o = api.overlay(`<button class="sbtn" data-a="step">Step</button><button class="sbtn pri" data-a="walk">▶ Walk</button>` + [['native', 'Native'], ['ept', 'VM with EPT'], ['tlb', 'TLB hit']].map(([m, n]) => `<button class="sbtn ${w.mode === m ? 'pri' : ''}" data-m="${m}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; clearInterval(timer);
            if (b.dataset.m) { w.mode = b.dataset.m; w.k = -1; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); }
            if (b.dataset.a === 'step') step();
            if (b.dataset.a === 'walk') { w.k = -1; timer = setInterval(() => { if (!step()) clearInterval(timer); }, 170); }
          });
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: 'Why it adds up', lines: [C('// guest: gVA → gPA uses 4 guest tables'), C('// each table pointer is a gPA → needs an EPT walk'), 'refs = guest_levels * (host_levels + ' + N('1') + ')', '     + host_levels           ' + C('// final gPA → hPA'), '     = ' + N('4') + ' * ' + N('5') + ' + ' + N('4') + ' = ' + N('24'), '', '$ grep -o -w "ept\\|npt" /proc/cpuinfo | head -1', '$ cat /sys/module/kvm_intel/parameters/ept   ' + C('# Y')], hl: [4] }),
        panel: st => ({ title: 'TLB-miss cost', rows: [{ k: 'Native', v: '4 refs' }, { k: 'VM, EPT/NPT', v: '24 refs', hl: st.pw.mode === 'ept' }, { k: 'TLB hit', v: '0 refs' }, { k: 'Older: shadow page tables', v: 'exit on every PT write' }], foot: 'Before EPT (2008) and NPT (2007), hypervisors kept "shadow" page tables in sync by trapping guest page-table writes.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Containers vs VMs', tag: 'Play',
        body: `<p>Containers share the <b>host kernel</b>: start-up is just starting a process, and overhead is tiny. VMs each boot their <b>own kernel</b>: slower and heavier, but the boundary is the small hypervisor interface instead of the whole syscall table.</p>
               <p>Boot one of each, then plant a kernel exploit in a workload.</p>`,
        note: ['Figures', 'Start-up times and overheads here are illustrative orders of magnitude; real ones depend heavily on the image and the guest OS.'],
        scene(api) {
          const st = api.st, c = st.cv; let raf = null;
          const draw = () => {
            const now = performance.now();
            let s = T(175, 24, 'CONTAINERS', 'vz-b') + T(515, 24, 'VIRTUAL MACHINES', 'vz-b');
            // containers stack
            const exC = c.exploit;
            s += R(20, 300, 310, 34, 'dark', 8) + T(175, 322, 'hardware', 'vz-w');
            s += R(20, 256, 310, 38, exC ? 'badf' : 'acc', 8) + T(175, 280, exC ? 'host kernel: COMPROMISED' : 'one shared host kernel', exC ? 'vz-wb' : 'vz-b');
            for (let i = 0; i < 3; i++) s += R(28 + i * 102, 150, 94, 98, exC ? 'bad' : '', 8) + T(75 + i * 102, 178, 'app ' + (i + 1), 'vz-b') + T(75 + i * 102, 198, 'libs', 'vz-s') + T(75 + i * 102, 230, exC ? (i === 0 ? 'exploit!' : 'exposed') : 'process', 'vz-s', 'middle', exC ? 'style="fill:var(--bad)"' : '');
            // VMs stack
            s += R(360, 300, 310, 34, 'dark', 8) + T(515, 322, 'hardware (VT-x)', 'vz-w');
            s += R(360, 256, 310, 38, 'acc', 8) + T(515, 280, 'host kernel + KVM', 'vz-b');
            for (let i = 0; i < 3; i++) { const bad = c.exploit && i === 0; s += R(368 + i * 102, 110, 94, 138, bad ? 'bad' : '', 8) + T(415 + i * 102, 136, 'app ' + (i + 1), 'vz-b') + T(415 + i * 102, 156, 'libs', 'vz-s') + R(374 + i * 102, 190, 82, 50, bad ? 'badf' : 'alt', 6) + T(415 + i * 102, 212, 'guest', bad ? 'vz-w' : 'vz-s') + T(415 + i * 102, 228, 'kernel', bad ? 'vz-w' : 'vz-s'); }
            // boot timers
            const bt = (t0, dur) => t0 == null ? null : Math.min(1, (now - t0) / dur);
            const fc = bt(c.bootC, 400), fv = bt(c.bootV, 3500);
            s += R(20, 60, 310, 22, 'alt', 11) + (fc != null ? R(20, 60, 310 * fc, 22, 'full', 11) : '') + T(175, 76, fc == null ? 'press Boot' : fc < 1 ? 'starting a process…' : 'ready: well under a second', fc != null && fc > .5 ? 'vz-w' : 'vz-s');
            s += R(360, 60, 310, 22, 'alt', 11) + (fv != null ? R(360, 60, 310 * fv, 22, 'hot', 11) : '') + T(515, 76, fv == null ? 'press Boot' : fv < 1 ? ['firmware…', 'guest kernel…', 'init / systemd…', 'services…'][Math.min(3, Math.floor(fv * 4))] : 'ready: seconds', 'vz-s');
            // density
            const nC = Math.floor(c.ram * 1024 / (50 + 10)), nV = Math.floor(c.ram * 1024 / (50 + 512));
            s += T(175, 360, `${c.ram} GB RAM fits ~${nC} containers`, 'vz-t') + T(515, 360, `~${nV} VMs (each ~512 MB guest OS)`, 'vz-t');
            api.svg(SVG(690, 372, s));
            if ((fc != null && fc < 1) || (fv != null && fv < 1)) raf = requestAnimationFrame(draw);
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="boot">▶ Boot both</button><button class="sbtn" data-a="ex">💥 Kernel exploit in app 1</button><span class="slider">RAM <input type="range" min="4" max="64" step="4" value="${c.ram}" data-k></span>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; cancelAnimationFrame(raf); if (a === 'boot') { c.bootC = c.bootV = performance.now(); c.exploit = false; } if (a === 'ex') { c.exploit = !c.exploit; api.toast(c.exploit ? 'Containers: every neighbour exposed. VMs: one guest lost.' : 'Exploit removed'); } draw(); api.refresh(); });
          o.querySelector('[data-k]').oninput = e => { c.ram = +e.target.value; draw(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: () => ({ title: 'Same app, two ways', lines: ['$ time docker run --rm alpine true', C('# real 0m0.4s   (illustrative)'), '', '$ qemu-system-x86_64 -enable-kvm -m 512 \\', '    -kernel bzImage -drive file=disk.img', C('# boots a whole kernel + init: seconds'), '', C('# many clusters combine them: containers'), C('# inside VMs, one VM per tenant')], hl: [0, 3] }),
        panel: st => ({ title: 'Trade-offs', rows: [{ k: 'Start-up', sub: 'container / VM', v: 'ms / s' }, { k: 'Memory overhead', v: 'MBs / 100s MB' }, { k: 'Kernel shared?', v: 'yes / no', hl: true }, { k: 'Boundary', v: 'syscalls / hypervisor' }], foot: st.cv.exploit ? '<b>A kernel bug in a container hits the host and every neighbour.</b>' : 'Want both? Next step: microVMs and user-space kernels.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Deep dive: microVMs and gVisor', tag: 'Deep dive',
        body: `<p>Two ways to get VM-like isolation at container-like speed. <b>Firecracker</b> (AWS, 2018) is a minimal VMM in Rust: no BIOS, 5 virtual devices, boots a microVM in about 125 ms. It runs AWS Lambda. <b>gVisor</b> (Google, 2018) is a Linux kernel rewritten in Go that runs in user space and intercepts the app's syscalls.</p>
               <p>Follow one <code>open()</code> through each design.</p>`,
        note: ['Firecracker\'s numbers', 'Its published targets: start a microVM in as little as ~125 ms and keep memory overhead under 5 MiB each, so thousands fit on one host.'],
        scene(api) {
          const st = api.st; let raf = null;
          const draw = (f = -1) => {
            const A = ARCH[st.ar];
            let s = '';
            Object.entries(ARCH).forEach(([k, a], i) => { const x = 20 + i * 220; s += `<g data-id="${k}">` + R(x, 16, 210, 36, st.ar === k ? 'dark' : '', 10) + T(x + 105, 39, a.n, st.ar === k ? 'vz-wb' : 'vz-b', 'middle', 'style="font-size:13px"') + `</g>`; });
            const n = A.layers.length, h = Math.min(56, (264 - 8 * (n - 1)) / n);
            A.layers.forEach(([nm, d], i) => { const y = 66 + i * (h + 8), lit = f >= 0 && Math.floor(f * n) === i; s += R(120, y, 450, h, lit ? 'hot' : i === 0 ? 'acc' : i === n - 1 ? 'alt' : '', 10) + T(140, y + h / 2 - 2, nm, 'vz-b', 'start') + T(140, y + h / 2 + 14, d, 'vz-s', 'start'); if (i < n - 1) s += L(345, y + h, 345, y + h + 8, '', 'marker-end="url(#vz-ar)"'); });
            s += R(20, 340, 320, 40, 'alt', 8) + T(32, 365, 'host syscalls reachable: ' + A.host, 'vz-m', 'start', 'style="font-size:11px"');
            s += R(350, 340, 320, 40, 'alt', 8) + T(362, 365, 'to own the host: ' + A.blast, 'vz-m', 'start', 'style="font-size:11px"');
            api.svg(SVG(690, 392, s));
          };
          const go = () => { cancelAnimationFrame(raf); const t0 = performance.now(), dur = 400 * ARCH[st.ar].layers.length; const fr = () => { const f = Math.min(0.999, (performance.now() - t0) / dur); draw(f); if (f < 0.999) raf = requestAnimationFrame(fr); else draw(); }; fr(); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.ar = g.dataset.id; api.refresh(); go(); });
          const o = api.overlay(`<button class="sbtn pri" data-a>▶ Call open()</button>`, 'bottom'); o.querySelector('[data-a]').onclick = go;
          api.onLeave(() => cancelAnimationFrame(raf));
          go();
        },
        code: st => st.ar === 'fc'
          ? { title: 'Firecracker API (over a Unix socket)', lines: ['$ firecracker --api-sock /tmp/fc.sock &amp;', '$ curl --unix-socket /tmp/fc.sock -X PUT \\', '    http://localhost/boot-source \\', '    -d \'{"kernel_image_path": "vmlinux",', '         "boot_args": "console=ttyS0"}\'', C('# also: /drives/rootfs, /machine-config'), '$ curl … -X PUT http://localhost/actions \\', '    -d \'{"action_type": "InstanceStart"}\''], hl: [6, 7] }
          : st.ar === 'gvisor'
            ? { title: 'gVisor as a Docker runtime', lines: ['$ sudo runsc install      ' + C('# registers the runtime'), '$ docker run --runtime=runsc --rm alpine dmesg', '[    0.000000] Starting gVisor...', C('# that "kernel log" is the Sentry\'s, not Linux\'s'), '', C('# platforms: systrap (default), KVM')], hl: [1, 2] }
            : { title: 'Plain container', lines: ['$ docker run --rm alpine cat /etc/hosts', C('# open() goes straight to the host kernel,'), C('# filtered only by namespaces, cgroups,'), C('# capabilities and the default seccomp profile')], hl: [0] },
        panel: st => ({ title: ARCH[st.ar].n, rows: [{ k: 'Layers on the path', v: ARCH[st.ar].layers.length }, { k: 'Own kernel?', v: st.ar === 'runc' ? 'no' : st.ar === 'gvisor' ? 'user-space one' : 'yes, real Linux', hl: true }, { k: 'Host syscalls', v: ARCH[st.ar].host }], foot: 'Kata Containers is another option: OCI containers, each in a lightweight VM.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Containers are processes with namespaces, cgroups and layered images; VMs run whole kernels on hardware virtualization; microVMs and gVisor blend the two. That completes the course's tour of the kernel. Click a block to recall it.</p>`,
        quiz: [
          { q: 'Which kernel feature makes a containerised process see itself as PID 1?', o: ['cgroups', 'A PID namespace', 'seccomp', 'overlayfs'], a: 1, why: 'PID namespaces give a separate PID number space; the first process inside is PID 1.' },
          { q: 'A container modifies /etc/hosts from a read-only image layer. overlayfs…', o: ['Edits the lower layer', 'Refuses the write', 'Copies the file up into the writable layer, then edits it', 'Creates a whiteout'], a: 2, why: 'Copy-up keeps lower layers pristine so other containers can share them.' },
          { q: 'Why can one TLB miss in a VM cost up to 24 memory references?', o: ['VMs have bigger pages', 'Each guest page-table pointer must also be translated through the EPT', 'The hypervisor checks every access in software', 'Caches are disabled in VMs'], a: 1, why: '(4+1) × (4+1) − 1 = 24 with 4-level guest and host tables.' },
        ],
        scene(api) {
          const st = api.st;
          const B = [['ns', 0, 'namespaces: what a process sees'], ['cg', 2.6, 'cgroups: what it may use'], ['ov', 5.2, 'overlayfs: shared image layers'], ['kvm', 7.8, 'KVM: whole guest kernels'], ['fc', 10.4, 'microVMs / gVisor: both worlds']];
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.4, 13.4, 3, 0.4, { cls: 'board' });
            B.forEach(([id, x], i) => s += Iso.box(x, 0, 0, 2, 2, 0.8 + (i === 3 ? 0.8 : 0), { cls: 'click' + (st.qv === id ? ' on' : ''), id, extra: Iso.textL(x + 1, 2, (0.8 + (i === 3 ? 0.8 : 0)) / 2, id, '', 12) }));
            const b = B.find(q => q[0] === st.qv); s += b ? Iso.pill(b[1] + 1, 1, 1.6, b[2], 'acc', 90) : Iso.pill(6, 1, 1.4, 'click a block', 'soft blink', 70);
            api.svg(Iso.svg(s, 40, 600, 340));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.qv = g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Namespaces', sub: 'pid, net, mnt, uts, user, ipc', v: 'unshare' }, { k: 'cgroups', sub: 'cpu.max, memory.max', v: 'limits' }, { k: 'overlayfs', sub: 'copy-up, whiteouts', v: 'layers' }, { k: 'KVM', sub: 'VM exits, EPT', v: '/dev/kvm' }, { k: 'Firecracker / gVisor', sub: 'small boundaries', v: 'sandbox' }] }),
      },
    ],
  });
})();
