// Lesson · Booting the Kernel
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

  // ───────── step 1: firmware phases ─────────
  const FW = [
    { ph: 'POWER', lit: ['psu'], say: 'Power supply signals "power good"' },
    { ph: 'SEC', lit: ['cpu', 'flash'], say: 'CPU resets, runs code at 0xFFFFFFF0 (in flash)' },
    { ph: 'PEI', lit: ['cpu', 'flash', 'ram'], say: 'Firmware trains the RAM, then copies itself there' },
    { ph: 'DXE', lit: ['cpu', 'ram', 'gpu', 'ssd', 'usb'], say: 'Drivers load; PCIe devices are found' },
    { ph: 'BDS', lit: ['cpu', 'ram', 'ssd', 'nvram'], say: 'Boot manager reads NVRAM: what to boot?' },
  ];
  const PARTS = [ // id, label, x, y, w, d, h
    ['psu', 'PSU', 0, 0, 1.8, 1.8, 1.2], ['flash', 'FLASH', 3, 0.2, 1.2, 1.2, 0.35], ['nvram', 'NVRAM', 4.6, 0.2, 1.2, 1.2, 0.35],
    ['ram', 'RAM', 7.2, 0, 0.6, 3.6, 0.9], ['cpu', 'CPU', 3.2, 2.2, 2.4, 2.4, 0.6], ['usb', 'USB', 0, 3.4, 1.4, 1.4, 0.7],
    ['gpu', 'GPU', 0.4, 5.6, 3.2, 1.4, 0.8], ['ssd', 'NVMe', 4.8, 5.8, 2.6, 1.2, 0.4],
  ];

  // ───────── step 2: ESP + boot entries ─────────
  const ESP = ['/EFI/BOOT/BOOTX64.EFI', '/EFI/systemd/systemd-bootx64.efi', '/EFI/Microsoft/Boot/bootmgfw.efi', '/loader/entries/arch.conf', '/vmlinuz-linux', '/initramfs-linux.img'];
  const ENTRIES = { '0003': ['Linux Boot Manager', '/EFI/systemd/systemd-bootx64.efi', 'disk'], '0001': ['Windows Boot Manager', '/EFI/Microsoft/Boot/bootmgfw.efi', 'disk'], '0002': ['UEFI: USB stick', '(USB stick not plugged in)', 'usb'], '0004': ['old GRUB', '/EFI/grub/grubx64.efi', 'disk'] };

  // ───────── step 3: boot menu ─────────
  const MENU = [['Arch Linux (linux 6.12.1)', '/vmlinuz-linux', '/initramfs-linux.img', 14, 31], ['Arch Linux (fallback initramfs)', '/vmlinuz-linux', '/initramfs-linux-fallback.img', 14, 118], ['Windows Boot Manager', null, null, 0, 0]];
  const OPTS = [['quiet', 'hide most boot messages'], ['splash', 'show a graphical splash'], ['single', 'rescue mode: root shell, few services'], ['init=/bin/bash', 'skip systemd: PID 1 is a bare shell'], ['mitigations=off', 'disable CPU-bug mitigations (faster, less safe)']];

  // ───────── step 4: kernel boot timeline ─────────
  const ST = [
    { n: 'Decompress', t: '–', log: ['# early console, before the log exists:', 'Decompressing Linux... Parsing ELF... done.', 'Booting the kernel.'], fn: 'extract_kernel()' },
    { n: 'start_kernel', t: '0.000', log: ['[0.000000] Linux version 6.12.1 (gcc 14.2.1) #1 SMP', '[0.000000] Command line: root=UUID=3f2a.. rw quiet'], fn: 'start_kernel()' },
    { n: 'Memory', t: '0.000', log: ['[0.000000] BIOS-e820: [mem 0x0-0x9ffff] usable', '[0.000000] BIOS-e820: [mem 0x100000-0x7fffffff] usable', '[0.000000] efi: EFI v2.7 by EDK II', '[0.041210] Memory: 16131816K/16672356K available'], fn: 'setup_arch(), mm_core_init()' },
    { n: 'Scheduler', t: '0.05', log: ['[0.052003] SLUB: HWalign=64, Order=0-3, CPUs=8', '[0.061330] rcu: Hierarchical RCU implementation.', '[0.070112] NR_IRQS: 524544, nr_irqs: 1096'], fn: 'sched_init(), init_IRQ(), time_init()' },
    { n: 'CPUs', t: '0.18', log: ['[0.180223] smpboot: CPU0: AMD Ryzen 7 7840U', '[0.191500] smp: Bringing up secondary CPUs ...', '[0.204871] smp: Brought up 1 node, 8 CPUs'], fn: 'rest_init() -> kernel_init: smp_init()' },
    { n: 'Drivers', t: '0.33', log: ['[0.330180] PCI: Using configuration type 1', '[0.402116] Trying to unpack rootfs image as initramfs...', '[0.611035] Freeing initrd memory: 31876K', '[0.731909] nvme nvme0: 8/0/0 default/read/poll queues', '[0.732400]  nvme0n1: p1 p2'], fn: 'do_basic_setup(): initcalls' },
    { n: 'Run /init', t: '0.86', log: ['[0.861245] Freeing unused kernel image memory: 4012K', '[0.861790] Run /init as init process'], fn: 'run_init_process("/init")' },
    { n: 'Mount root', t: '1.40', log: ['[1.402270] EXT4-fs (nvme0n1p2): mounted filesystem r/w', '           with ordered data mode.'], fn: '/init: mount + switch_root' },
    { n: 'PID 1', t: '1.61', log: ['[1.611384] systemd[1]: systemd 256 running in system mode', '[1.640012] systemd[1]: Hostname set to <laptop>.', '[1.702551] systemd[1]: Reached target local-fs.target.'], fn: 'execve("/sbin/init") = systemd' },
  ];

  // ───────── step 5: initramfs ─────────
  const INIT = ['#!/bin/sh   # /init inside the initramfs', 'mount -t proc  proc /proc', 'mount -t sysfs sys  /sys', 'mount -t devtmpfs dev /dev', 'modprobe nvme            # driver from the cpio', 'cryptsetup open /dev/nvme0n1p2 root', 'lvm vgchange -ay         # find LVM volumes', 'mount /dev/vg0/root /new_root', 'exec switch_root /new_root /sbin/init'];

  // ───────── step 6: systemd units ─────────
  const UNITS = [ // name, duration (x0.1 s, illustrative), deps
    ['systemd-journald', 3, []], ['systemd-udevd', 4, ['systemd-journald']], ['dbus', 2, ['systemd-journald']],
    ['local-fs.target', 5, ['systemd-udevd']], ['NetworkManager', 7, ['systemd-udevd', 'dbus']], ['cronie', 1, ['local-fs.target']],
    ['sshd', 2, ['NetworkManager']], ['docker', 8, ['NetworkManager', 'local-fs.target']], ['gdm (login)', 5, ['dbus', 'local-fs.target']],
  ];
  function planUnits(parallel) {
    const done = {}, start = {}; let t = 0;
    if (!parallel) UNITS.forEach(([n, d]) => { start[n] = t; t += d; done[n] = t; });
    else {
      const left = UNITS.slice();
      while (left.length) {
        for (let i = 0; i < left.length; i++) {
          const [n, d, deps] = left[i];
          if (deps.every(x => x in done)) { start[n] = Math.max(0, ...deps.map(x => done[x])); done[n] = start[n] + d; left.splice(i, 1); i--; }
        }
      }
    }
    return { start, done, total: Math.max(...Object.values(done)) };
  }

  Course.register({
    id: 'boot',
    state: () => ({ fw: -1, order: ['0004', '0003', '0001', '0002'], tryI: -1, booted: null, sel: 0, opts: { quiet: true }, loaded: 0, k: -1, lux: { mod: true, luks: true, lvm: true }, ir: null, irI: -1, par: true, ut: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Power on: firmware', tag: 'Concept',
        body: `<p>Press the button and the CPU wakes up knowing nothing: no OS, no disk driver, not even working RAM. It starts running <b>firmware</b> stored in a flash chip on the motherboard.</p>
               <p>Modern PCs use <b>UEFI</b> firmware. It tests and trains the RAM, finds devices, then decides what to boot. Step through its phases.</p>`,
        note: ['Before UEFI', 'From 1981 until the 2010s PCs used the <b>BIOS</b>, which loaded a single 512-byte boot sector and handed over in 16-bit mode. UEFI loads proper programs from a file system.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            Iso.reset(32);
            const lit = st.fw >= 0 ? FW[st.fw].lit : [];
            let s = Iso.box(-0.7, -0.7, -0.4, 9.4, 8.4, 0.4, { cls: 'board' });
            PARTS.slice().sort((a, b) => (a[2] + a[3]) - (b[2] + b[3])).forEach(([id, lab, x, y, w, d, h]) =>
              s += Iso.box(x, y, 0, w, d, h, { cls: (lit.includes(id) ? 'on ' : '') + 'click', id, extra: id === 'ram' ? Iso.textR(x + w, y + d / 2, h / 2, lab, '', 11) : Iso.textL(x + w / 2, y + d, h / 2, lab, '', h < 0.5 ? 9 : 12) }));
            if (lit.includes('cpu')) s += Iso.halo(4.4, 3.4, 0.8, 70);
            s += Iso.pill(-1.6, -1.6, 1.6, st.fw < 0 ? 'press Power' : FW[st.fw].ph + ': ' + FW[st.fw].say, st.fw < 0 ? 'soft blink' : 'acc', 0);
            api.svg(Iso.svg(s, 30, 620, 420));
          };
          const next = () => { st.fw = Math.min(FW.length - 1, st.fw + 1); draw(); api.refresh(); if (st.fw === FW.length - 1) { tm.clear(); api.toast('Firmware done: time to load a <b>bootloader</b>'); } };
          bar(api, btn('pw', '⏻ Power', true) + btn('st', 'Next phase') + btn('rs', 'Reset'), b => {
            if (b === 'pw') { tm.clear(); st.fw = -1; tm.every(1100, next); next(); }
            if (b === 'st') { tm.clear(); next(); }
            if (b === 'rs') { tm.clear(); st.fw = -1; draw(); api.refresh(); }
          });
          onClick(api, () => { tm.clear(); next(); });
          draw();
        },
        code: st => code('UEFI boot phases', ['SEC  security: CPU starts at the reset vector', 'PEI  pre-EFI init: train RAM, basic chipset', 'DXE  driver execution: load UEFI drivers,', '     find PCIe devices (GPU, NVMe, USB)', 'BDS  boot device selection: read BootOrder', '     from NVRAM, load an .efi program'], 'sh', st.fw <= 0 ? [] : st.fw === 1 ? [0] : st.fw === 2 ? [1] : st.fw === 3 ? [2, 3] : [4, 5]),
        panel: st => ({ title: 'Firmware', rows: FW.map((f, i) => ({ k: f.ph, sub: f.say, v: i < st.fw ? '✓' : i === st.fw ? 'now' : '', hl: i === st.fw })), foot: 'Memory training alone can take seconds on a cold start, which is why the screen stays black at first.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The EFI system partition', tag: 'Play',
        body: `<p>UEFI keeps a <b>boot order</b> in NVRAM. Each entry points at an <code>.efi</code> program on the <b>EFI system partition</b> (ESP), a small FAT32 partition every UEFI disk has.</p>
               <p>Click entries to move them to the top, then press Boot. Firmware tries them in order and skips any whose file is missing.</p>`,
        note: ['Fallback path', 'If no entry works, UEFI tries <code>/EFI/BOOT/BOOTX64.EFI</code> on each disk. That is how a fresh USB installer boots without any NVRAM entry.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            let o = T(30, 30, 'NVRAM · BootOrder (click to move up)', 'osa-s');
            st.order.forEach((id, i) => {
              const [n, path] = ENTRIES[id], y = 40 + i * 52, cur = st.tryI === i, ok = st.booted === id;
              const fail = st.tryI > i && !ok && st.booted !== null || (st.tryI > i);
              o += `<g data-id="e${id}">${R(30, y, 300, 44, ok ? 'teal' : cur ? 'hot' : fail ? 'bad' : '', 9)}${T(44, y + 19, 'Boot' + id + ' · ' + esc(n), ok || fail ? 'osa-wb' : cur ? 'osa-dk' : 'osa-b')}${T(44, y + 35, esc(path), ok || fail ? 'osa-w' : cur ? 'osa-dk' : 'osa-s', 'start', 'style="font-size:10px"')}</g>`;
            });
            // disk
            o += T(370, 30, 'DISK · /dev/nvme0n1', 'osa-s');
            o += R(370, 40, 90, 44, 'hot', 8) + T(415, 60, 'p1 ESP', 'osa-dk', 'middle') + T(415, 75, 'FAT32 1G', 'osa-dk', 'middle');
            o += R(464, 40, 206, 44, 'acc', 8) + T(567, 60, 'p2 root', 'osa-m', 'middle') + T(567, 75, 'ext4 · 930G', 'osa-s', 'middle');
            o += T(370, 112, 'files on the ESP:', 'osa-s');
            const tried = st.tryI >= 0 ? ENTRIES[st.order[st.tryI]][1] : '';
            ESP.forEach((f, i) => o += R(370, 120 + i * 30, 300, 26, f === tried ? 'hot' : 'alt', 6) + T(380, 137 + i * 30, esc(f), f === tried ? 'osa-dk' : 'osa-m', 'start', 'style="font-size:11px"'));
            const msg = st.booted ? `Loaded ${ENTRIES[st.booted][1].split('/').pop()} → ${ENTRIES[st.booted][0]} starts` : st.tryI >= 0 ? `trying Boot${st.order[st.tryI]}…` : 'Press Boot';
            o += T(350, 330, msg, 'osa-b', 'middle');
            api.svg(SVG(700, 350, o));
          };
          const boot = () => {
            tm.clear(); st.booted = null; st.tryI = -1;
            const go = () => {
              st.tryI++; draw(); api.refresh();
              const id = st.order[st.tryI], [, path, kind] = ENTRIES[id];
              tm.after(750, () => {
                if (kind === 'disk' && ESP.includes(path)) { st.booted = id; draw(); api.refresh(); api.toast(`Booting <b>${ENTRIES[id][0]}</b>`); }
                else if (st.tryI < st.order.length - 1) go();
                else { st.tryI = -1; draw(); }
              });
            };
            go();
          };
          onClick(api, id => { tm.clear(); const e = id.slice(1), i = st.order.indexOf(e); if (i > 0) { st.order.splice(i, 1); st.order.unshift(e); } st.booted = null; st.tryI = -1; draw(); api.refresh(); });
          bar(api, btn('boot', '▶ Boot', true) + btn('rs', 'Reset order'), b => { if (b === 'boot') boot(); else { tm.clear(); st.order = ['0004', '0003', '0001', '0002']; st.booted = null; st.tryI = -1; draw(); api.refresh(); } });
          draw();
        },
        code: st => code('$ efibootmgr', ['BootCurrent: ' + (st.booted || '0003'), 'BootOrder: ' + st.order.join(','), ...st.order.map(id => `Boot${id}* ${ENTRIES[id][0]}`)], 'sh', st.tryI >= 0 ? [2 + st.tryI] : [1]),
        panel: st => ({ title: 'Boot manager', rows: [{ k: 'First in order', v: 'Boot' + st.order[0] }, { k: 'Result', v: st.booted ? ENTRIES[st.booted][0] : '–', hl: !!st.booted }, { k: 'ESP format', v: 'FAT32' }], foot: 'On Linux the ESP is usually mounted at <code>/boot</code> or <code>/efi</code>.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The bootloader', tag: 'Play',
        body: `<p>The <b>bootloader</b> (here systemd-boot; GRUB is the other common one) shows a menu, then loads two files into RAM: the compressed kernel <code>vmlinuz</code> and the <b>initramfs</b>, a small starter file system.</p>
               <p>It also passes a <b>kernel command line</b>. Pick an entry, toggle options, and load it.</p>`,
        note: ['Rescue trick', 'Adding <code>init=/bin/bash</code> makes the kernel start a bare shell as PID 1 instead of systemd. Sysadmins use it to reset a forgotten root password.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const m = MENU[st.sel];
            let o = R(30, 20, 360, 150, 'ink', 10) + T(46, 44, 'systemd-boot', 'osa-w', 'start', 'style="opacity:.6"');
            MENU.forEach((e, i) => o += `<g data-id="m${i}">${R(42, 56 + i * 34, 336, 28, i === st.sel ? 'hot' : 'ink', 6)}${T(54, 75 + i * 34, esc(e[0]), i === st.sel ? 'osa-dk' : 'osa-w')}</g>`);
            o += T(420, 30, 'kernel command line options (click):', 'osa-s');
            OPTS.forEach(([op], i) => o += `<g data-id="o${i}">${R(420, 40 + i * 30, 250, 25, st.opts[op] ? 'teal' : '', 6)}${T(432, 57 + i * 30, esc(op), st.opts[op] ? 'osa-w' : 'osa-m')}</g>`);
            // RAM
            o += T(30, 214, 'RAM', 'osa-s');
            o += R(30, 222, 640, 46, 'alt', 8);
            if (m[1]) {
              const kw = 640 * m[3] / 160, iw = 640 * m[4] / 160, fk = Math.min(1, st.loaded * 2), fi = Math.max(0, Math.min(1, st.loaded * 2 - 1));
              if (fk > 0) o += R(34, 226, Math.max(4, kw * fk), 38, 'hot', 6) + (fk === 1 ? T(34 + kw / 2, 250, 'vmlinuz', 'osa-dk', 'middle') : '');
              if (fi > 0) o += R(38 + kw, 226, Math.max(4, iw * fi), 38, 'teal', 6) + (fi === 1 ? T(38 + kw + iw / 2, 250, 'initramfs', 'osa-w', 'middle') : '');
              o += T(30, 292, `${m[1]}  ${m[3]} MB   +   ${m[2]}  ${m[4]} MB`, 'osa-s');
            } else o += T(350, 250, 'Windows has its own loader: systemd-boot just chain-loads bootmgfw.efi', 'osa-s', 'middle');
            const cl = ['root=UUID=3f2a..', 'rw', ...OPTS.filter(([op]) => st.opts[op]).map(([op]) => op)].join(' ');
            o += T(30, 324, 'command line:', 'osa-s') + R(30, 332, 640, 30, 'acc', 6) + T(42, 352, esc(m[1] ? cl : '(none)'), 'osa-m');
            if (st.loaded >= 1 && m[1]) o += T(350, 392, 'Both files in RAM. Jump to the kernel’s entry point!', 'osa-b', 'middle');
            api.svg(SVG(700, 405, o));
          };
          onClick(api, id => {
            tm.clear(); st.loaded = 0;
            if (id[0] === 'm') st.sel = +id.slice(1);
            else { const op = OPTS[+id.slice(1)][0]; st.opts[op] = !st.opts[op]; if (op === 'init=/bin/bash' && st.opts[op]) api.toast('PID 1 will be <b>bash</b>, not systemd'); }
            draw(); api.refresh();
          });
          bar(api, btn('load', '▶ Load into RAM', true), () => { tm.clear(); st.loaded = 0; tm.every(50, () => { st.loaded = Math.min(1, st.loaded + 0.04); draw(); if (st.loaded >= 1) { tm.clear(); api.refresh(); } }); });
          draw();
        },
        code: st => { const m = MENU[st.sel]; const cl = ['root=UUID=3f2a..', 'rw', ...OPTS.filter(([op]) => st.opts[op]).map(([op]) => op)].join(' '); return m[1] ? code('/boot/loader/entries/arch.conf', ['title   ' + m[0], 'linux   ' + m[1], 'initrd  ' + m[2], 'options ' + cl], 'sh', [1, 2, 3]) : code('/boot/loader/entries (auto)', ['title   Windows Boot Manager', 'efi     /EFI/Microsoft/Boot/bootmgfw.efi'], 'sh', [1]); },
        panel: st => ({ title: 'Options', rows: OPTS.map(([op, d]) => ({ k: op, sub: d, v: st.opts[op] ? 'on' : 'off', hl: !!st.opts[op] })), foot: 'After boot, read the line the kernel got with <code>cat /proc/cmdline</code>.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'The kernel wakes up', tag: 'Play',
        body: `<p>The kernel first <b>decompresses</b> itself, then <code>start_kernel()</code> maps memory and builds <b>page tables</b>, starts the <b>scheduler</b> and interrupts, wakes the other CPUs and runs every driver's init.</p>
               <p>Last, it runs <code>/init</code>, mounts the real root and execs <b>PID 1</b>. Step through it and watch the real <code>dmesg</code> log grow.</p>`,
        note: ['Try it', 'Run <code>dmesg | less</code> (or <code>journalctl -k -b</code>) on any Linux box. The timestamps are seconds since the kernel started.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const k = st.k, on = n => k >= n;
            let o = '';
            ST.forEach((s, i) => { const x = 22 + i * 73; o += `<g data-id="k${i}">${R(x, 14, 68, 40, i === k ? 'hot' : i < k ? 'teal' : '', 7)}${T(x + 34, 31, esc(s.n), i === k ? 'osa-dk' : i < k ? 'osa-w' : 'osa-s', 'middle', 'style="font-size:9px"')}${T(x + 34, 46, s.t === '–' ? '' : s.t + ' s', i === k ? 'osa-dk' : i < k ? 'osa-w' : 'osa-s', 'middle', 'style="font-size:10px"')}</g>`; });
            const row = (y, lab) => T(24, y + 22, lab, 'osa-s');
            // RAM
            o += row(76, 'RAM') + R(120, 76, 560, 36, 'alt', 6);
            if (on(0)) o += R(124, 80, on(1) ? 150 : 60 + 90 * Math.min(1, k + 1), 28, 'hot', 5) + T(124 + (on(1) ? 75 : 30), 99, on(1) ? 'kernel (decompressed)' : 'vmlinuz', 'osa-dk', 'middle', 'style="font-size:10px"');
            if (on(2)) { o += R(278, 80, 60, 28, 'teal', 5) + T(308, 99, 'page tbl', 'osa-w', 'middle', 'style="font-size:10px"'); [[342, 120, 'usable'], [466, 24, 'rsvd'], [494, 180, 'usable']].forEach(([x, w, t]) => o += R(x, 80, w, 28, t === 'rsvd' ? 'ink' : 'acc', 5) + T(x + w / 2, 99, t, t === 'rsvd' ? 'osa-w' : 'osa-s', 'middle', 'style="font-size:10px"')); }
            if (on(5) && !on(7)) o += R(610, 80, 66, 28, 'on', 5) + T(643, 99, 'initramfs', 'osa-s', 'middle', 'style="font-size:10px"');
            // CPUs
            o += row(130, 'CPUs');
            for (let c = 0; c < 8; c++) { const lit = c === 0 ? on(1) : on(4); o += R(120 + c * 70, 130, 62, 36, lit ? (k === 4 && c ? 'hot osa-pop' : 'teal') : 'ghost', 6) + T(151 + c * 70, 153, 'CPU' + c, lit ? (k === 4 && c ? 'osa-dk' : 'osa-w') : 'osa-s', 'middle'); }
            // kernel subsystems
            o += row(184, 'Kernel');
            [['interrupts', 3], ['timer', 3], ['scheduler', 3], ['RCU', 3], ['slab alloc', 3]].forEach(([n, at], i) => o += R(120 + i * 112, 184, 104, 34, on(at) ? (k === at ? 'hot' : 'acc') : 'ghost', 6) + T(172 + i * 112, 206, n, on(at) && k === at ? 'osa-dk' : on(at) ? 'osa-m' : 'osa-s', 'middle'));
            // devices
            o += row(236, 'Devices');
            [['PCI bus', 5], ['nvme0', 5], ['nvme0n1p1', 5], ['nvme0n1p2', 5], ['USB', 5], ['Wi-Fi', 5]].forEach(([n, at], i) => o += R(120 + i * 93, 236, 86, 34, on(at) ? (k === at ? 'hot' : 'acc') : 'ghost', 6) + T(163 + i * 93, 258, n, on(at) && k === at ? 'osa-dk' : on(at) ? 'osa-m' : 'osa-s', 'middle', 'style="font-size:11px"'));
            // root fs
            o += row(288, 'Root /');
            o += R(120, 288, 270, 36, on(7) ? 'ghost' : on(5) ? (k >= 5 && k <= 6 ? 'on' : 'acc') : 'ghost', 6) + T(255, 311, on(7) ? 'initramfs (freed after switch_root)' : 'initramfs, unpacked into RAM', 'osa-s', 'middle');
            o += R(400, 288, 280, 36, on(7) ? (k === 7 ? 'hot' : 'teal') : 'ghost', 6) + T(540, 311, 'ext4 on /dev/nvme0n1p2', on(7) ? (k === 7 ? 'osa-dk' : 'osa-w') : 'osa-s', 'middle');
            // processes
            o += row(340, 'Tasks');
            [['PID 0 idle', 3], ['PID 2 kthreadd', 4], [on(8) ? 'PID 1 systemd' : 'PID 1 /init', 6]].forEach(([n, at], i) => o += R(120 + i * 190, 340, 180, 36, on(at) ? (k === at ? 'hot osa-pop' : 'teal') : 'ghost', 6) + T(210 + i * 190, 363, n, on(at) ? (k === at ? 'osa-dk' : 'osa-w') : 'osa-s', 'middle'));
            o += T(350, 408, k < 0 ? 'Press Step or Play' : `${ST[k].n}: ${ST[k].fn}`, 'osa-b', 'middle');
            api.svg(SVG(700, 420, o));
          };
          const step = () => { if (st.k < ST.length - 1) { st.k++; draw(); api.refresh(); if (st.k === ST.length - 1) { tm.clear(); api.toast('User space begins: <b>PID 1</b> is running'); } } };
          bar(api, btn('step', 'Step', true) + btn('play', '▶ Play') + btn('rs', 'Reset'), b => {
            if (b === 'step') { tm.clear(); step(); }
            if (b === 'play') { tm.clear(); if (st.k >= ST.length - 1) st.k = -1; tm.every(900, step); step(); }
            if (b === 'rs') { tm.clear(); st.k = -1; draw(); api.refresh(); }
          });
          onClick(api, id => { tm.clear(); st.k = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => {
          const lines = [], hl = [];
          ST.slice(0, st.k + 1).forEach((s, i) => s.log.forEach(l => { if (i === st.k) hl.push(lines.length); lines.push(l); }));
          if (!lines.length) lines.push('$ dmesg   # (empty: press Step)');
          const keep = lines.slice(-14), off = lines.length - keep.length;
          return { title: '$ dmesg', lines: keep.map(l => esc(l).replace(/^\[([\d.]+)\]/, '<span class="n">[$1]</span>').replace(/^(#.*)$/, '<span class="c">$1</span>')), hl: hl.map(i => i - off).filter(i => i >= 0) };
        },
        panel: st => ({ title: st.k < 0 ? 'Kernel boot' : 'Stage ' + (st.k + 1) + ' / ' + ST.length, rows: [{ k: 'Stage', v: st.k < 0 ? '–' : ST[st.k].n, hl: true }, { k: 'Kernel code', v: st.k < 0 ? '–' : ST[st.k].fn.split(' ')[0] }, { k: 'CPUs online', v: st.k >= 4 ? 8 : st.k >= 1 ? 1 : 0 }, { k: 'Root FS', v: st.k >= 7 ? 'ext4 (disk)' : st.k >= 5 ? 'initramfs' : '–' }],
          foot: 'PID 0 is the idle task, PID 2 (kthreadd) parents all kernel threads, PID 1 is the first user process.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'What initramfs is for', tag: 'Deep dive',
        body: `<p>A chicken-and-egg problem: to mount the root file system the kernel may need a driver module, a password to <b>decrypt</b> it, or <b>LVM</b> to assemble it. But those tools live <i>on</i> the root file system.</p>
               <p>The <b>initramfs</b> is a tiny file system in RAM carrying just enough to find the real root. Toggle the setup and boot with and without it.</p>`,
        note: ['Built by', 'Distros generate it with <code>mkinitcpio</code> (Arch), <code>dracut</code> (Fedora) or <code>update-initramfs</code> (Debian/Ubuntu). It is a compressed cpio archive; <code>lsinitramfs</code> lists it.'],
        scene(api) {
          const st = api.st, tm = timers(api), L = st.lux;
          const need = (L.mod ? 1 : 0) + (L.luks ? 1 : 0) + (L.lvm ? 1 : 0);
          const skip = i => (i === 4 && !L.mod) || (i === 5 && !L.luks) || (i === 6 && !L.lvm);
          const draw = () => {
            let o = T(30, 30, 'your root file system setup (click to toggle):', 'osa-s');
            [['mod', 'NVMe driver is a module (not built in)'], ['luks', 'root is encrypted (LUKS)'], ['lvm', 'root is inside LVM']].forEach(([k, t], i) => o += `<g data-id="${k}">${R(30, 40 + i * 36, 320, 30, L[k] ? 'teal' : '', 7)}${T(44, 60 + i * 36, (L[k] ? '☑ ' : '☐ ') + t, L[k] ? 'osa-wb' : 'osa-t')}</g>`);
            // layers diagram
            o += T(400, 30, 'what stands between kernel and /', 'osa-s');
            const layers = [['/ (ext4)', true], ['LVM volume vg0/root', L.lvm], ['LUKS: decrypt with passphrase', L.luks], ['/dev/nvme0n1p2', true], ['nvme driver', true]];
            layers.forEach(([n, en], i) => o += R(400, 40 + i * 30, 270, 25, en ? (i === 4 && L.mod ? 'on' : 'acc') : 'ghost', 6) + T(412, 57 + i * 30, n + (i === 4 ? (L.mod ? '  (module on disk!)' : '  (built in)') : ''), en ? 'osa-m' : 'osa-s', 'start', 'style="font-size:11px"'));
            const ir = st.ir;
            if (ir === 'panic') {
              o += R(30, 210, 640, 120, 'ink', 10);
              ['[1.204511] VFS: Cannot open root device "UUID=3f2a.."', '[1.204530] Please append a correct "root=" boot option', '[1.204601] Kernel panic - not syncing: VFS: Unable to', '           mount root fs on unknown-block(0,0)'].forEach((l, i) => o += T(46, 236 + i * 22, esc(l), 'osa-w', 'start', i >= 2 ? 'style="fill:#ff8a80"' : ''));
            } else if (ir === 'ok-direct') {
              o += R(30, 210, 640, 70, 'acc', 10) + T(350, 240, 'Plain setup: the built-in driver finds the partition and', 'osa-t', 'middle') + T(350, 260, 'the kernel mounts root itself. No initramfs needed.', 'osa-t', 'middle');
            } else if (ir === 'with') {
              o += T(30, 214, 'initramfs /init is running:', 'osa-s');
              INIT.slice(1).forEach((l, j) => { const i = j + 1, x = 30 + (j % 4) * 162, y = 222 + Math.floor(j / 4) * 52, sk = skip(i), cur = st.irI === i, dn = st.irI > i;
                o += R(x, y, 154, 44, sk ? 'ghost' : cur ? 'hot' : dn ? 'teal' : '', 7) + T(x + 77, y + 26, ['mount /proc', 'mount /sys', 'mount /dev', 'modprobe nvme', 'cryptsetup open', 'lvm vgchange -ay', 'mount real root', 'switch_root'][j], sk ? 'osa-s' : cur ? 'osa-dk' : dn ? 'osa-w' : 'osa-m', 'middle', 'style="font-size:11px"'); });
              if (st.irI === 5 && L.luks) o += T(350, 344, 'Please enter passphrase for disk nvme0n1p2: ********', 'osa-m', 'middle');
            } else o += T(350, 260, 'Choose how to boot below.', 'osa-s', 'middle');
            api.svg(SVG(700, 360, o));
          };
          const run = mode => {
            tm.clear(); st.irI = -1;
            if (mode === 'without') { st.ir = need ? 'panic' : 'ok-direct'; draw(); api.refresh(); if (need) api.toast('<b>Kernel panic</b>: no way to reach the root'); return; }
            st.ir = 'with'; st.irI = 0;
            tm.every(600, () => { do st.irI++; while (st.irI < INIT.length && skip(st.irI)); if (st.irI >= INIT.length - 1) { st.irI = INIT.length - 1; tm.clear(); api.toast('switch_root → <b>/sbin/init</b> on the real disk'); } draw(); api.refresh(); });
            draw(); api.refresh();
          };
          onClick(api, id => { tm.clear(); L[id] = !L[id]; st.ir = null; st.irI = -1; draw(); api.refresh(); });
          bar(api, btn('without', 'Boot without initramfs') + btn('with', '▶ Boot with initramfs', true), b => run(b));
          draw();
        },
        code: st => { const L = st.lux, sk = i => (i === 4 && !L.mod) || (i === 5 && !L.luks) || (i === 6 && !L.lvm); const c = code('initramfs: /init (simplified)', INIT, 'sh', st.ir === 'with' && st.irI > 0 ? [st.irI] : []); c.dim = INIT.map((l, i) => sk(i) ? i : -1).filter(i => i >= 0); return c; },
        panel: st => ({ title: 'Initramfs', rows: [{ k: 'Problems to solve', v: (st.lux.mod ? 1 : 0) + (st.lux.luks ? 1 : 0) + (st.lux.lvm ? 1 : 0), hl: true }, { k: 'Lives in', v: 'RAM (tmpfs)' }, { k: 'Format', v: 'cpio + zstd' }, { k: 'Ends with', v: 'switch_root' }], foot: 'After switch_root the initramfs is deleted and its RAM freed.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'PID 1: systemd', tag: 'Concept',
        body: `<p><b>PID 1</b> is the first user process, and every other process descends from it. On most distros it's <b>systemd</b>. It starts services from a dependency graph: each <b>unit</b> waits only for what it needs.</p>
               <p>Old SysV init ran scripts one after another. Compare it with starting everything in <b>parallel</b>.</p>`,
        note: ['If PID 1 dies', 'The kernel cannot continue without it: it panics with "Attempted to kill init!". PID 1 also adopts orphaned processes, as the Processes lesson shows.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const P = planUnits(st.par), S = planUnits(false), scale = 560 / S.total;
            let o = T(24, 24, st.par ? 'systemd: start each unit as soon as its dependencies are up' : 'serial: one script at a time (SysV-style)', 'osa-b');
            UNITS.forEach(([n, d, deps], i) => {
              const y = 40 + i * 34, s0 = P.start[n], e0 = P.done[n], f = Math.max(0, Math.min(1, (st.ut - s0) / d));
              o += T(24, y + 18, n, st.ut >= e0 ? 'osa-m' : 'osa-s', 'start', 'style="font-size:11px"');
              o += R(150 + s0 * scale, y + 4, d * scale, 20, 'ghost', 5);
              if (f > 0) o += R(150 + s0 * scale, y + 4, d * scale * f, 20, f < 1 ? 'hot' : 'teal', 5);
              if (deps.length && st.ut < s0 + 0.01 && st.ut > 0) o += T(156 + s0 * scale, y + 18, 'waits', 'osa-s', 'start', 'style="font-size:9px"');
            });
            const cx = 150 + Math.min(st.ut, P.total) * scale;
            o += L(cx, 36, cx, 40 + UNITS.length * 34, 'on');
            o += T(cx, 40 + UNITS.length * 34 + 16, (Math.min(st.ut, P.total) / 10).toFixed(1) + ' s', 'osa-m', 'middle');
            if (st.ut >= P.total) o += T(350, 384, `graphical.target reached in ${(P.total / 10).toFixed(1)} s`, 'osa-b', 'middle');
            api.svg(SVG(700, 395, o));
          };
          const play = () => { tm.clear(); st.ut = 0; const P = planUnits(st.par); tm.every(60, () => { st.ut += 0.5; draw(); if (st.ut >= P.total) { tm.clear(); api.refresh(); api.toast(`Booted in <b>${(P.total / 10).toFixed(1)} s</b> (${st.par ? 'parallel' : 'serial'})`); } }); };
          const ov = bar(api, btn('par', 'Parallel (systemd)', st.par) + btn('ser', 'Serial (SysV)', !st.par) + btn('go', '▶ Boot'), (b, el, o) => {
            if (b === 'go') return play();
            st.par = b === 'par'; st.ut = 0; tm.clear(); o.querySelector('[data-b=par]').classList.toggle('pri', st.par); o.querySelector('[data-b=ser]').classList.toggle('pri', !st.par); draw(); api.refresh();
          });
          ov.querySelector('[data-b=go]').classList.add('pri');
          draw();
        },
        code: () => code('/usr/lib/systemd/system/sshd.service', ['[Unit]', 'Description=OpenSSH Daemon', 'Wants=sshdgenkeys.service', 'After=network.target', '', '[Service]', 'ExecStart=/usr/bin/sshd -D', 'Restart=always', '', '[Install]', 'WantedBy=multi-user.target'], 'sh', [3]),
        panel: st => { const P = planUnits(true), S = planUnits(false); return { title: 'Boot time (illustrative)', rows: [{ k: 'Serial', v: (S.total / 10).toFixed(1) + ' s', hl: !st.par }, { k: 'Parallel', v: (P.total / 10).toFixed(1) + ' s', hl: st.par }, { k: 'Critical path', sub: 'journald→udevd→NM→docker', v: (P.total / 10).toFixed(1) + ' s' }], foot: 'See your real numbers with <code>systemd-analyze</code> and <code>systemd-analyze blame</code>.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Firmware → bootloader → kernel + initramfs → <code>/init</code> → real root → PID 1. Each stage only knows enough to start the next. Next: how programs ask that kernel for help. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Where does UEFI find the bootloader program?', o: ['In the first 512 bytes of the disk', 'On the FAT32 EFI system partition', 'Inside the kernel', 'In RAM'], a: 1, why: 'Boot entries point at .efi files on the ESP.' },
          { q: 'Why is an initramfs needed for an encrypted root disk?', o: ['To make boot faster', 'The tools to unlock the disk live on the disk itself', 'The kernel cannot read FAT32', 'It replaces systemd'], a: 1, why: 'cryptsetup must run before root is mounted, so it travels in the initramfs.' },
          { q: 'What is PID 1 on a typical modern Linux?', o: ['The kernel', 'bash', 'systemd', 'GRUB'], a: 2, why: 'The kernel execs /sbin/init, which is systemd on most distros.' },
        ],
        scene(api) {
          const chain = ['UEFI', 'systemd-boot', 'kernel', '/init', 'systemd'];
          const draw = (k) => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.4, chain.length * 2.2 + 0.2, 2.4, 0.4, { cls: 'board' });
            chain.forEach((n, i) => s += Iso.box(i * 2.2, 0, 0, 1.8, 1.4, 0.6 + i * 0.35, { cls: 'click ' + (i <= k ? 'on' : ''), id: i, extra: Iso.textL(i * 2.2 + 0.9, 1.4, (0.6 + i * 0.35) / 2, n, '', 10) }));
            s += Iso.pill(chain.length * 1.1, 0.7, 2.6, k >= 0 ? `${k + 1}. ${chain[k]}` : 'each stage starts the next', 'acc', 50);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(+id));
          draw(-1);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'UEFI', sub: 'SEC · PEI · DXE · BDS', v: 'firmware' }, { k: 'ESP', sub: 'FAT32, holds .efi files', v: '/boot' }, { k: 'Bootloader', sub: 'loads vmlinuz + initramfs', v: 'cmdline' }, { k: 'start_kernel', sub: 'memory, scheduler, CPUs, drivers', v: 'dmesg' }, { k: 'PID 1', sub: 'starts units in parallel', v: 'systemd' }],
          foot: 'Next up: <b>kernel mode and system calls</b>.' }),
      },
    ],
  });
})();
