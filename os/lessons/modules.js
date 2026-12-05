// OS course · Kernel Modules & Drivers
(() => {
  // Shared helpers for the "Kernel Internals" unit. Every lesson in the unit carries this guarded copy,
  // because load order is not guaranteed.
  window.OSKI = window.OSKI || (() => {
    if (!document.getElementById('ki-css')) {
      const css = document.createElement('style'); css.id = 'ki-css';
      css.textContent = `svg .ki-t{fill:var(--ink);font:600 12px var(--sans)} svg .ki-b{fill:var(--ink);font:800 14px var(--sans)} svg .ki-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .ki-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ki-m{fill:var(--ink);font:700 12px var(--mono)} svg .ki-w{fill:#fff;font:700 12px var(--mono)} svg .ki-wb{fill:#fff;font:800 14px var(--sans)}
        svg .ki-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ki-r.alt{fill:var(--panel2)} svg .ki-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .ki-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ki-r.full{fill:var(--accent);stroke:var(--accent)} svg .ki-r.hot{fill:var(--on);stroke:var(--on)}
        svg .ki-r.bad{fill:var(--bad);stroke:var(--bad)} svg .ki-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .ki-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ki-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .ki-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .ki-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .ki-r.term{fill:#1b1d22;stroke:#30333a}
        svg .ki-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .ki-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .ki-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .ki-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .ki-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .ki-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ki-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ki-flow .5s linear infinite}
        svg .ki-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ki-l.bad{stroke:var(--bad);stroke-width:2.5} svg .ki-l.thin{stroke-width:1;stroke:var(--line)} svg .ki-l.dash{stroke-dasharray:5 4}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .ki-r{stroke:var(--accent);stroke-width:2.5}
        a.ki-a{color:var(--accent);font-weight:700}
        svg .ki-pop{animation:ki-pop .35s ease-out} @keyframes ki-pop{from{opacity:0}}
        @keyframes ki-flow{to{stroke-dashoffset:-14}} @keyframes ki-blink{50%{opacity:.2}} svg .ki-blink{animation:ki-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="ki-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="ki-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="ki-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ki-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'ki-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ki-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="ki-l ${c}" d="${d}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : 'ki-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'ki-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="ki-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="ki-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned signed short return if else while for do break continue sizeof size_t ssize_t loff_t ' +
      'u8 u16 u32 u64 bool true false NULL __init __exit __user __rcu goto switch case default typedef enum union extern inline volatile _Atomic SEC').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      const re = lang === 'sh'
        ? /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g
        : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g;
      while ((m = re.exec(line))) {
        if (lang === 'sh') {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        } else {
          if (m[1]) out += /^\s*#/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="n">${m[3]}</span>`;
          else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
          else out += esc(m[5]);
        }
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = t => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return { SVG, R, T, L, P, esc, fmt, term, code, hlLine, over, every, anim, onId, ease };
  })();
})();
(() => {
  const { SVG, R, T, L, P, esc, term, code, over, every, anim, onId, ease } = window.OSKI;
  const KV = '6.12.4';

  // ---------- step 1: build / load / unload ----------
  const HELLO = [
    '// hello.c', '#include <linux/module.h>', '#include <linux/init.h>', '',
    'static int __init hello_init(void)', '{', '    pr_info("Hello, kernel!\\n");', '    return 0;  // nonzero: load fails', '}', '',
    'static void __exit hello_exit(void)', '{', '    pr_info("Goodbye, kernel!\\n");', '}', '',
    'module_init(hello_init);', 'module_exit(hello_exit);', 'MODULE_LICENSE("GPL");', 'MODULE_AUTHOR("Ada");', 'MODULE_DESCRIPTION("Hello world module");', '',
    ['# Makefile: Kbuild does the real work', 'sh'], ['obj-m += hello.o', 'sh'], ['KDIR := /lib/modules/$(shell uname -r)/build', 'sh'], ['all:', 'sh'], ['    $(MAKE) -C $(KDIR) M=$(PWD) modules', 'sh'], ['clean:', 'sh'], ['    $(MAKE) -C $(KDIR) M=$(PWD) clean', 'sh'],
  ];
  const HL1 = { make: [22, 23, 24, 25], insmod: [4, 5, 6, 7, 8, 15], rmmod: [10, 11, 12, 13, 16], modinfo: [17, 18, 19], lsmod: [], dmesg: [6, 12] };
  const BASE_MODS = [['iwlmvm', '561152', '0'], ['iwlwifi', '585728', '1 iwlmvm'], ['nvme', '65536', '3'], ['ext4', '1118208', '2'], ['snd_hda_intel', '61440', '4']];

  function runCmd(m, c) {
    const out = [];
    const ts = () => { m.clock += 1 + Math.random() * 40; return `[${m.clock.toFixed(6).padStart(12)}]`; };
    if (c === 'make') {
      out.push('$ make', `make -C /lib/modules/${KV}/build M=/home/ada/hello modules`, '  CC [M]  /home/ada/hello/hello.o', '  MODPOST /home/ada/hello/Module.symvers', '  CC [M]  /home/ada/hello/hello.mod.o', '  LD [M]  /home/ada/hello/hello.ko');
      m.built = true;
    }
    if (c === 'insmod') {
      out.push('$ sudo insmod hello.ko');
      if (!m.built) out.push(['insmod: ERROR: could not load module hello.ko: No such file or directory', 'ki-tr']);
      else if (m.loaded) out.push(['insmod: ERROR: could not insert module hello.ko: File exists', 'ki-tr']);
      else {
        m.loaded = true; m.anim = performance.now();
        if (!m.tainted) { m.dmesg.push(`${ts()} hello: loading out-of-tree module taints kernel.`, `${ts()} hello: module verification failed: signature and/or required key missing - tainting kernel`); m.tainted = true; }
        m.dmesg.push(`${ts()} Hello, kernel!`);
      }
    }
    if (c === 'lsmod') {
      out.push('$ lsmod | head -5', 'Module                  Size  Used by');
      const mods = (m.loaded ? [['hello', '12288', '0']] : []).concat(BASE_MODS).slice(0, 4);
      mods.forEach(([n, s, u]) => out.push([n.padEnd(20) + s.padStart(8) + '  ' + u, n === 'hello' ? 'ki-ty' : 'ki-tt']));
    }
    if (c === 'dmesg') { out.push('$ sudo dmesg | tail -3'); m.dmesg.slice(-3).forEach(l => out.push([l, /hello|Hello|Goodbye/.test(l) ? 'ki-ty' : 'ki-tt'])); }
    if (c === 'rmmod') {
      out.push('$ sudo rmmod hello');
      if (!m.loaded) out.push(['rmmod: ERROR: Module hello is not currently loaded', 'ki-tr']);
      else { m.loaded = false; m.dmesg.push(`${ts()} Goodbye, kernel!`); }
    }
    if (c === 'modinfo') {
      out.push('$ modinfo hello.ko');
      if (!m.built) out.push(['modinfo: ERROR: Module hello.ko not found.', 'ki-tr']);
      else out.push('filename:       /home/ada/hello/hello.ko', 'description:    Hello world module', 'author:         Ada', 'license:        GPL', 'depends:        ', 'name:           hello', `vermagic:       ${KV} SMP preempt mod_unload`);
    }
    m.term = m.term.concat(out).slice(-40); m.last = c;
  }

  // ---------- step 2: file_operations ----------
  const SLOTS = [['open', 'hello_open'], ['read', 'hello_read'], ['write', 'hello_write'], ['release', 'hello_release'], ['unlocked_ioctl', 'hello_ioctl']];
  const CMDS = {
    cat: { cmd: '$ cat /dev/hello', path: ['open', 'read', 'read', 'release'] },
    echo: { cmd: '$ echo hi > /dev/hello', path: ['open', 'write', 'release'] },
    stty: { cmd: '$ stty -F /dev/hello', path: ['open', 'unlocked_ioctl', 'release'] },
  };
  function fopsResult(f, which) {
    if (which === 'cat') return f.read ? [['Hello from the kernel!', 'ki-tt']] : [['cat: /dev/hello: Invalid argument', 'ki-tr']];
    if (which === 'echo') return f.write ? [['(no output; dmesg: "hello: got 3 bytes")', 'ki-tc']] : [['bash: echo: write error: Invalid argument', 'ki-tr']];
    return f.unlocked_ioctl ? [['stty: /dev/hello: Inappropriate ioctl for device', 'ki-tr'], ['(our ioctl only knows HELLO_RESET, so TCGETS fails)', 'ki-tc']] : [['stty: /dev/hello: Inappropriate ioctl for device', 'ki-tr'], ['(no .unlocked_ioctl: the VFS answers -ENOTTY)', 'ki-tc']];
  }
  const slotNote = (f, s) => {
    if (f[s]) return 'calls hello_' + (s === 'unlocked_ioctl' ? 'ioctl' : s);
    return { open: 'NULL: open still succeeds', read: 'NULL: read() → -EINVAL', write: 'NULL: write() → -EINVAL', release: 'NULL: close just works', unlocked_ioctl: 'NULL: ioctl() → -ENOTTY' }[s];
  };

  // ---------- step 3: read() trace ----------
  const MSG = 'Hello from the kernel!\n';
  const RD = [
    { at: 'user', t: 'cat calls read(3, buf, 131072)', hl: [] },
    { at: 'entry', t: 'syscall instruction → entry_SYSCALL_64 → ksys_read()', hl: [] },
    { at: 'vfs', t: 'fd 3 → struct file → vfs_read() checks FMODE_CAN_READ', hl: [] },
    { at: 'vfs', t: 'file->f_op->read is hello_read → indirect call', hl: [0, 1, 2] },
    { at: 'drv', t: '*ppos = 0 < 23, so n = min(131072, 23) = 23', hl: [6, 7, 9] },
    { at: 'drv', t: 'copy_to_user(buf, msg, 23): bytes cross into cat\'s memory', hl: [10], copy: true },
    { at: 'drv', t: '*ppos = 23, return 23', hl: [12, 13] },
    { at: 'user', t: 'read returned 23 → cat calls write(1, buf, 23)', hl: [], show: true },
    { at: 'drv', t: 'cat reads again: *ppos (23) ≥ 23 → return 0', hl: [7, 8], show: true, pos: 23 },
    { at: 'user', t: '0 means end of file: cat closes fd 3 → .release', hl: [], show: true, pos: 23, done: true },
  ];
  const READ_SRC = [
    'static ssize_t hello_read(struct file *f,', '        char __user *buf, size_t len,', '        loff_t *ppos)', '{',
    '    static const char msg[] =', '        "Hello from the kernel!\\n";', '    size_t n = sizeof(msg) - 1;  // 23',
    '    if (*ppos >= n)', '        return 0;           // EOF', '    n = min(len, n - (size_t)*ppos);',
    '    if (copy_to_user(buf, msg + *ppos, n))', '        return -EFAULT;     // bad pointer', '    *ppos += n;', '    return n;', '}'];

  // ---------- step 4: oops ----------
  const OOPS = [
    'BUG: kernel NULL pointer dereference, address: 0000000000000000',
    '#PF: supervisor read access in kernel mode',
    '#PF: error_code(0x0000) - not-present page',
    'Oops: 0000 [#1] PREEMPT SMP NOPTI',
    `CPU: 2 PID: 3127 Comm: cat Tainted: G           OE      ${KV}`,
    'RIP: 0010:hello_read+0x1a/0x60 [hello]',
    'Call Trace:',
    ' <TASK>',
    ' vfs_read+0xb3/0x370',
    ' ksys_read+0x6d/0xf0',
    ' do_syscall_64+0x82/0x190',
    ' entry_SYSCALL_64_after_hwframe+0x76/0x7e',
    ' </TASK>',
  ];

  // ---------- step 5: device probing ----------
  const DEVS = {
    wifi: { lab: 'Wi-Fi card', bus: 'PCI', ids: 'vendor 8086 · device 2723 · class 0280', sys: '/sys/bus/pci/devices/0000:03:00.0',
      alias: 'pci:v00008086d00002723sv00008086sd00000084bc02sc80i00', rule: 'alias pci:v00008086d00002723sv*sd*bc*sc*i* iwlwifi', drv: 'iwlwifi', res: 'wlan0 (network interface)', sub: 'pci',
      src: ['static const struct pci_device_id', 'iwl_hw_card_ids[] = {', '    { IWL_PCI_DEVICE(0x2723, PCI_ANY_ID,', '                     iwl_ax200_trans_cfg) },', '    /* ...hundreds more IDs... */', '    {0}', '};', 'MODULE_DEVICE_TABLE(pci, iwl_hw_card_ids);', '', 'static struct pci_driver iwl_pci_driver = {', '    .name     = DRV_NAME,', '    .id_table = iwl_hw_card_ids,', '    .probe    = iwl_pci_probe,', '    .remove   = iwl_pci_remove,', '};'] },
    nvme: { lab: 'NVMe SSD', bus: 'PCI', ids: 'vendor 144d · device a808 · class 010802', sys: '/sys/bus/pci/devices/0000:01:00.0',
      alias: 'pci:v0000144Dd0000A808sv0000144Dsd0000A801bc01sc08i02', rule: 'alias pci:v*d*sv*sd*bc01sc08i02* nvme', drv: 'nvme', res: '/dev/nvme0n1 (block device)', sub: 'pci',
      src: ['static const struct pci_device_id', 'nvme_id_table[] = {', '    /* quirky models listed by ID... */', '    // then ANY device of class 01 08 02:', '    { PCI_DEVICE_CLASS(', '        PCI_CLASS_STORAGE_EXPRESS, 0xffffff) },', '    { 0, }', '};', 'MODULE_DEVICE_TABLE(pci, nvme_id_table);', '', 'static struct pci_driver nvme_driver = {', '    .name     = "nvme",', '    .id_table = nvme_id_table,', '    .probe    = nvme_probe,', '};'] },
    usb: { lab: 'USB stick', bus: 'USB', ids: 'idVendor 0781 · idProduct 5567 · iface 08/06/50', sys: '/sys/bus/usb/devices/1-2:1.0',
      alias: 'usb:v0781p5567d0100dc00dsc00dp00ic08isc06ip50in00', rule: 'alias usb:v*p*d*dc*dsc*dp*ic08isc06ip50in* usb_storage', drv: 'usb_storage', res: '/dev/sda (via the sd disk driver)', sub: 'usb',
      src: ['// drivers/usb/storage/usual-tables.c', '// class 08    = mass storage', '// subclass 06 = SCSI commands', '// protocol 50 = bulk-only transport', '{ USB_INTERFACE_INFO(', '      USB_CLASS_MASS_STORAGE,', '      USB_SC_SCSI, USB_PR_BULK) },', '', 'static struct usb_driver', 'usb_storage_driver = {', '    .name     = "usb-storage",', '    .probe    = storage_probe,', '    .id_table = usb_storage_usb_ids,', '};'] },
    dt: { lab: 'Pi I²C (DT)', bus: 'device tree', ids: 'compatible = "brcm,bcm2835-i2c"', sys: '/sys/devices/platform/soc/7e804000.i2c',
      alias: 'of:Ni2cT…Cbrcm,bcm2835-i2c', rule: 'alias of:N*T*Cbrcm,bcm2835-i2c i2c_bcm2835', drv: 'i2c_bcm2835', res: 'i2c-1 bus (/dev/i2c-1 with i2c-dev)', sub: 'platform',
      src: ['// bcm283x.dtsi: the board describes', '// what the CPU cannot discover', 'i2c1: i2c@7e804000 {', '    compatible = "brcm,bcm2835-i2c";', '    reg = <0x7e804000 0x1000>;', '    interrupts = <2 21>;', '};', '', '// drivers/i2c/busses/i2c-bcm2835.c', 'static const struct of_device_id', 'bcm2835_i2c_of_match[] = {', '    { .compatible = "brcm,bcm2835-i2c" },', '    {},', '};', 'MODULE_DEVICE_TABLE(of,', '                    bcm2835_i2c_of_match);'] },
  };
  const PROBE = ['bus finds device', 'kernel registers it', 'uevent: MODALIAS', 'systemd-udevd', 'modprobe matches', 'driver probe()'];

  Course.register({
    id: 'modules',
    state: () => ({
      m: { built: false, loaded: false, tainted: false, term: ['# a fresh shell in ~/hello'].map(t => [t, 'ki-tc']), dmesg: ['[    3.214551] iwlwifi 0000:03:00.0: loaded firmware version 77.f92b5fed.0', '[    4.871002] EXT4-fs (nvme0n1p2): mounted filesystem'], clock: 4210.5, last: null, anim: 0 },
      f: { open: true, read: true, write: false, release: true, unlocked_ioctl: false }, fc: null, fph: -1, fout: [],
      rd: 0,
      oo: { user: false, kern: false, panic: false, last: null },
      dv: 'wifi', dph: 0,
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Plug code into a running kernel', tag: 'Play',
        body: `<p>Recap: the <b>kernel</b> is the program that runs in the CPU's privileged mode. It isn't one frozen file. A <b>loadable kernel module</b> (<code>.ko</code>) is compiled code you link into the <i>running</i> kernel and remove again. Most drivers ship this way.</p>
               <p>Build <code>hello.ko</code>, load it, and read the kernel's log.</p>`,
        note: ['Look at yours', '<code>lsmod | wc -l</code> counts the modules loaded right now (often over 100 on a desktop). They live in <code>/lib/modules/$(uname -r)/</code>.'],
        scene(api) {
          const st = api.st, m = st.m;
          const draw = () => {
            let s = term(16, 14, 420, 392, m.term, 'ada@box: ~/hello');
            // kernel memory
            s += R(452, 14, 222, 392, 'alt', 12) + T(563, 36, 'KERNEL MEMORY', 'ki-s');
            s += R(466, 48, 194, 54, 'dark', 9) + T(563, 72, 'vmlinux (core)', 'ki-wb') + T(563, 90, 'scheduler, mm, VFS…', 'ki-w', 'middle', 'style="font-size:11px"');
            const mods = (m.loaded ? [['hello', 1]] : []).concat(BASE_MODS.map(b => [b[0], 0]));
            mods.forEach(([n, me], i) => {
              const y = 112 + i * 40;
              s += `<g class="${me && performance.now() - m.anim < 600 ? 'ki-pop' : ''}">` + R(478, y, 170, 32, me ? 'hot' : '', 7) + T(563, y + 21, n + '.ko', me ? 'ki-m' : 'ki-m') + '</g>';
              s += L(472, y + 16, 478, y + 16, 'thin');
            });
            s += L(472, 102, 472, 112 + (mods.length - 1) * 40 + 16, 'thin');
            const ty = 112 + 6 * 40 + 18;
            s += T(563, ty, 'tainted: ' + (m.tainted ? 'OE (12288)' : '0'), m.tainted ? 'ki-m' : 'ki-s');
            s += T(563, ty + 18, m.tainted ? 'O = out-of-tree, E = unsigned' : 'clean kernel', 'ki-s');
            api.svg(SVG(690, 420, s));
          };
          const o = over(api, ['make', 'insmod', 'lsmod', 'dmesg', 'rmmod', 'modinfo'].map(c => `<button class="sbtn ${c === 'make' || c === 'insmod' ? 'pri' : ''}" data-c="${c}">${c}</button>`).join(''));
          o.addEventListener('click', e => {
            const c = e.target.closest('button')?.dataset.c; if (!c) return;
            const was = m.loaded; runCmd(m, c);
            if (c === 'insmod' && m.loaded && !was) api.toast('hello_init() just ran <b>inside the kernel</b>');
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('hello.c + Makefile', HELLO, HL1[st.m.last] || []),
        panel: st => ({ title: 'Module state', rows: [{ k: 'hello.ko built', v: st.m.built ? 'yes' : 'no' }, { k: 'Loaded', v: st.m.loaded ? 'yes' : 'no', hl: st.m.loaded }, { k: 'Used by', sub: 'refcount', v: st.m.loaded ? '0' : '—' }, { k: 'Kernel tainted', v: st.m.tainted ? 'OE' : 'no' }],
          foot: '<code>insmod</code> loads one file. <code>modprobe hello</code> also loads its dependencies, using <code>modules.dep</code>.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'A driver behind /dev/hello', tag: 'Play',
        body: `<p>A module becomes a <b>driver</b> by registering with a subsystem. For a <b>character device</b> it fills a <code>struct file_operations</code>: a table of <b>function pointers</b> the VFS calls on <code>open</code>, <code>read</code>, <code>write</code>. A NULL slot means "not supported".</p>
               <p>Click slots to fill or empty them, then run a command.</p>`,
        note: ['Recap', 'In <a class="ki-a" href="#/devices">Devices</a> you met <code>/dev</code> files and major numbers. This is the other side: the code a major number leads to.'],
        scene(api) {
          const st = api.st, f = st.f; let tmr = null;
          const draw = () => {
            const cur = st.fc ? CMDS[st.fc].path[st.fph] : null;
            let s = T(110, 30, 'USER', 'ki-s') + T(330, 30, 'VFS: hello_fops', 'ki-s') + T(575, 30, 'hello.ko', 'ki-s');
            s += R(20, 44, 180, 84, 'dark', 10) + T(110, 72, st.fc ? CMDS[st.fc].cmd.slice(2) : 'pick a command ↓', 'ki-w', 'middle', 'style="font-size:11px"');
            s += T(110, 96, cur ? `→ ${cur === 'unlocked_ioctl' ? 'ioctl' : cur}()` : ' ', 'ki-w');
            s += T(110, 116, 'syscall', 'ki-w', 'middle', 'style="font-size:10px;opacity:.7"');
            // table
            s += R(240, 44, 180, 270, '', 10) + T(254, 66, '.owner = THIS_MODULE', 'ki-s', 'start');
            SLOTS.forEach(([k, fn], i) => {
              const y = 78 + i * 46, on = f[k], act = cur === k;
              s += `<g data-id="${k}">` + R(252, y, 156, 38, act ? (on ? 'on' : 'badsoft') : on ? 'acc' : 'ghost', 7) + T(262, y + 16, '.' + k, 'ki-m', 'start', 'style="font-size:11px"') + T(262, y + 31, on ? '= ' + fn : '= NULL', on ? 'ki-s' : 'ki-s', 'start', on ? '' : 'style="fill:var(--bad)"') + '</g>';
              if (on) { s += P(`M408 ${y + 19} C 450 ${y + 19}, 460 ${y + 19}, 500 ${y + 19}`, act ? 'live' : '', 'marker-end="url(#ki-ar)"'); s += R(502, y + 2, 160, 34, act ? 'hot' : 'alt', 7) + T(582, y + 24, fn + '()', 'ki-m', 'middle', 'style="font-size:11px"'); }
              else s += T(510, y + 24, slotNote(f, k), 'ki-s', 'start', act ? 'style="fill:var(--bad)"' : '');
            });
            if (cur) s += P(`M200 86 C 225 86, 225 ${78 + SLOTS.findIndex(x => x[0] === cur) * 46 + 19}, 252 ${78 + SLOTS.findIndex(x => x[0] === cur) * 46 + 19}`, 'live', 'marker-end="url(#ki-aro)"');
            s += term(20, 326, 650, 82, st.fout, null);
            api.svg(SVG(690, 420, s));
          };
          const run = c => {
            clearInterval(tmr); st.fc = c; st.fph = 0; st.fout = [CMDS[c].cmd]; draw(); api.refresh();
            tmr = setInterval(() => {
              st.fph++;
              if (st.fph >= CMDS[c].path.length) { clearInterval(tmr); st.fout = st.fout.concat(fopsResult(f, c)); st.fph = -1; }
              draw(); api.refresh();
            }, 650);
          };
          onId(api, k => { f[k] = !f[k]; draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn pri" data-c="cat">cat /dev/hello</button><button class="sbtn" data-c="echo">echo hi &gt; /dev/hello</button><button class="sbtn" data-c="stty">stty -F /dev/hello</button>`);
          o.addEventListener('click', e => { const c = e.target.closest('button')?.dataset.c; if (c) run(c); });
          api.onLeave(() => clearInterval(tmr));
          if (!st.fout.length) st.fout = [['# click a slot to toggle it, then run a command', 'ki-tc']];
          draw();
        },
        code: st => {
          const f = st.f, slot = (k, fn) => `    .${k.padEnd(14)} = ${f[k] ? fn : 'NULL'},`;
          const cur = st.fc && st.fph >= 0 ? CMDS[st.fc].path[st.fph] : null;
          const lines = ['static const struct file_operations', 'hello_fops = {', '    .owner          = THIS_MODULE,', ...SLOTS.map(([k, fn]) => slot(k, fn)), '};', '',
            'static int __init hello_init(void)', '{   // error checks omitted', '    alloc_chrdev_region(&devno, 0, 1,', '                        "hello");', '    cdev_init(&cdev, &hello_fops);', '    cdev_add(&cdev, devno, 1); // live!',
            '    cls = class_create("hello");', '    device_create(cls, NULL, devno,', '                  NULL, "hello");', '    return 0;', '}'];
          return code('Registering a char device', lines, cur ? [3 + SLOTS.findIndex(x => x[0] === cur)] : [15, 16, 17]);
        },
        panel: st => ({ title: 'hello_fops', rows: SLOTS.map(([k]) => ({ k: '.' + k, v: st.f[k] ? 'set' : 'NULL', hl: st.fc && st.fph >= 0 && CMDS[st.fc].path[st.fph] === k })),
          foot: '<code>ls -l /dev/hello</code> → <code>crw------- 1 root root 239, 0</code>: a dynamic major (239) picked by <code>alloc_chrdev_region</code>.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'cat /dev/hello, step by step', tag: 'Play',
        body: `<p>Follow one <code>read()</code> from <code>cat</code> into the module. The syscall enters the kernel, the <b>VFS</b> finds the file's <code>f_op</code> table and calls <code>hello_read</code>. The driver never touches user memory directly: <b><code>copy_to_user</code></b> checks the address and survives a bad pointer.</p>`,
        note: ['Shortcut', 'Real drivers often write this whole function as one line: <code>return simple_read_from_buffer(buf, len, ppos, msg, n);</code>'],
        scene(api) {
          const st = api.st; let t0 = performance.now(), auto = null;
          const ST = { user: [110, 70], entry: [110, 200], vfs: [345, 200], drv: [575, 200] };
          const draw = now => {
            const ph = RD[st.rd], f = Math.min(1, (now - t0) / 450);
            const prev = RD[Math.max(0, st.rd - 1)], a = ST[prev.at], b = ST[ph.at];
            let s = R(10, 10, 670, 112, 'alt', 12) + T(24, 30, 'USER SPACE', 'ki-s', 'start') + T(24, 148, 'KERNEL', 'ki-s', 'start');
            s += L(10, 134, 680, 134, 'dash thin', 'style="stroke:var(--ink3)"');
            // cat + buffer
            s += R(40, 40, 140, 60, ph.at === 'user' ? 'on' : '', 10) + T(110, 66, 'cat', 'ki-b') + T(110, 86, 'pid 3127', 'ki-s');
            s += T(330, 42, 'cat\'s buf (user memory)', 'ki-s');
            const shown = st.rd >= 6 ? 23 : st.rd === 5 ? Math.floor(23 * f) : 0;
            for (let i = 0; i < 23; i++) { const x = 220 + i * 19; s += R(x, 50, 17, 24, i < shown ? 'hot' : '', 3) + (i < shown ? T(x + 8.5, 67, MSG[i] === '\n' ? '⏎' : MSG[i] === ' ' ? '·' : esc(MSG[i]), 'ki-m', 'middle', 'style="font-size:11px"') : ''); }
            // terminal output
            s += T(220, 104, ph.show ? 'terminal: Hello from the kernel!' : ' ', 'ki-m', 'start');
            // kernel stations
            [['entry', 'syscall entry', 'ksys_read'], ['vfs', 'VFS', 'vfs_read'], ['drv', 'hello.ko', 'hello_read']].forEach(([k, n, fn]) => {
              const [x, y] = ST[k]; s += R(x - 85, y - 40, 170, 80, ph.at === k ? 'on' : '', 10) + T(x, y - 8, n, 'ki-b') + T(x, y + 14, fn + '()', 'ki-m');
            });
            s += L(195, 200, 260, 200, '', 'marker-end="url(#ki-ar)"') + L(430, 200, 490, 200, '', 'marker-end="url(#ki-ar)"') + L(110, 100, 110, 160, '', 'marker-end="url(#ki-ar)"');
            // kernel msg buffer + ppos
            s += T(575, 270, 'msg[] in the module', 'ki-s');
            for (let i = 0; i < 23; i++) { const x = 360 + i * 13.5; s += R(x, 280, 12, 18, (ph.pos || (st.rd >= 6 ? 23 : 0)) > i ? 'soft' : 'alt', 2); }
            const pos = ph.pos != null ? ph.pos : (st.rd >= 6 ? 23 : 0);
            s += L(360 + pos * 13.5, 302, 360 + pos * 13.5, 318, 'acc') + T(360 + pos * 13.5, 332, '*ppos = ' + pos, 'ki-m');
            // bytes in flight
            if (ph.copy && f < 1) for (let k = 0; k < 4; k++) { const ff = Math.max(0, Math.min(1, f * 1.3 - k * 0.1)), x = 520 - (520 - 330) * ease(ff), y = 280 - (280 - 74) * ease(ff); s += R(x - 6, y - 6, 12, 12, 'hot', 3); }
            // moving token
            const tf = ease(f), tx = a[0] + (b[0] - a[0]) * tf, ty = a[1] + (b[1] - a[1]) * tf;
            s += `<circle cx="${tx}" cy="${ty - 48}" r="9" style="fill:var(--accent)"/>`;
            // caption
            s += R(20, 352, 650, 52, 'dark', 10) + T(36, 374, `${st.rd + 1}/${RD.length}`, 'ki-w', 'start') + T(345, 384, esc(ph.t), 'ki-wb', 'middle', 'style="font-size:13px"');
            api.svg(SVG(690, 420, s));
          };
          anim(api, now => draw(now));
          const go = d => { st.rd = Math.max(0, Math.min(RD.length - 1, st.rd + d)); t0 = performance.now(); api.refresh(); if (st.rd === RD.length - 1) api.toast('read() returned <b>0</b>: that is how every Unix program sees end of file'); };
          const o = over(api, `<button class="sbtn" data-a="b">◀ Back</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="p">▶ Auto</button><button class="sbtn" data-a="r">Restart</button>`);
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'b') go(-1); if (a === 'n') go(1); if (a === 'r') { st.rd = 0; t0 = performance.now(); api.refresh(); }
            if (a === 'p') { clearInterval(auto); if (st.rd === RD.length - 1) st.rd = 0; auto = setInterval(() => { if (st.rd >= RD.length - 1) return clearInterval(auto); go(1); }, 1100); }
          });
          api.onLeave(() => clearInterval(auto));
        },
        code: st => code('hello_read()', READ_SRC, RD[st.rd].hl),
        panel: st => { const ph = RD[st.rd], pos = ph.pos != null ? ph.pos : (st.rd >= 6 ? 23 : 0); return { title: 'This read()', rows: [{ k: 'Where', v: { user: 'user space', entry: 'syscall entry', vfs: 'VFS', drv: 'hello.ko' }[ph.at], hl: true }, { k: '*ppos', sub: 'file offset', v: pos }, { k: 'Returned', v: st.rd >= 9 ? '0 (EOF)' : st.rd >= 6 ? '23' : '—' }],
          foot: '<code>strace cat /dev/hello</code> shows it: <code>read(3, "Hello from the kernel!\\n", 131072) = 23</code>, then <code>read(3, "", 131072) = 0</code>.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'No libc, no safety net', tag: 'Play',
        body: `<p>Kernel code has no <b>libc</b> (<code>printk</code>, not <code>printf</code>; <code>kmalloc</code>, not <code>malloc</code>), no floating point by default, and a stack of only <b>16 KiB</b>. Worst of all, nothing sits above it to catch a bug.</p>
               <p>Dereference NULL in a normal program, then in the module.</p>`,
        note: ['Why no floats?', 'Saving the FPU/SIMD registers on every kernel entry would be slow, so the kernel leaves them alone. Code that really needs them (RAID, crypto) wraps itself in <code>kernel_fpu_begin()</code> / <code>kernel_fpu_end()</code>.'],
        scene(api) {
          const st = api.st, oo = st.oo; let tick = 0;
          const draw = () => {
            tick++;
            let s = T(170, 26, 'A bug in a PROGRAM', 'ki-b') + T(515, 26, 'A bug in the KERNEL', 'ki-b');
            // left: processes
            s += R(16, 38, 310, 300, 'alt', 12) + T(30, 58, 'user space', 'ki-s', 'start');
            [['firefox', 0], ['bash', 1], ['./app', 2], ['sshd', 3]].forEach(([n, i]) => {
              const x = 34 + (i % 2) * 146, y = 72 + Math.floor(i / 2) * 76, dead = n === './app' && oo.user;
              s += R(x, y, 128, 60, dead ? 'bad' : '', 9) + T(x + 64, y + 26, n, dead ? 'ki-wb' : 'ki-b') + T(x + 64, y + 46, dead ? 'SIGSEGV · gone' : 'running', dead ? 'ki-w' : 'ki-s');
              if (!dead) for (let k = 0; k < 3; k++) s += `<circle cx="${x + 50 + k * 14}" cy="${y + 54}" r="2.5" style="fill:var(--accent);opacity:${(tick + k + i) % 3 === 0 ? 1 : 0.25}"/>`;
            });
            s += R(34, 232, 274, 40, oo.kern && oo.panic ? 'bad' : 'dark', 8) + T(171, 257, oo.kern && oo.panic ? 'kernel: dead' : 'kernel: fine, keeps scheduling', 'ki-w');
            s += term(34, 280, 274, 50, oo.user ? ['$ ./app', ['Segmentation fault (core dumped)', 'ki-tr']] : [['$ ./app', 'p']], null);
            // right: kernel
            if (!oo.kern) {
              s += R(342, 38, 332, 300, 'alt', 12) + T(356, 58, 'machine', 'ki-s', 'start');
              s += R(362, 76, 292, 70, '', 10) + T(508, 106, 'all processes', 'ki-b') + T(508, 126, 'firefox · bash · sshd · cat', 'ki-s');
              s += R(362, 160, 292, 80, 'dark', 10) + T(508, 192, 'kernel + hello.ko', 'ki-wb') + T(508, 214, 'hello_read() has a NULL bug', 'ki-w');
              s += T(508, 290, 'Press the red button…', 'ki-s');
            } else {
              const lines = OOPS.map(l => [l, /BUG|Oops|RIP/.test(l) ? 'ki-tr' : 'ki-tt']);
              if (oo.panic) lines.push(['Kernel panic - not syncing: Fatal exception', 'ki-tr'], ['---[ end Kernel panic - not syncing: Fatal exception ]---', 'ki-tr']);
              else lines.push(['note: cat[3127] exited with irqs disabled', 'ki-ty'], ['Killed', 'ki-tt']);
              s += term(342, 38, 332, 300, lines, oo.panic ? 'console: frozen' : 'dmesg');
            }
            s += R(16, 350, 658, 56, oo.kern ? (oo.panic ? 'bad' : 'badsoft') : 'alt', 10);
            s += T(345, 372, oo.kern ? (oo.panic ? 'panic_on_oops=1: the whole machine stops. Every process is gone.' : 'Oops: cat was killed, but the kernel is now tainted (D) and may hold a lock forever.') : oo.user ? 'The MMU fault became a signal for one process. Nobody else noticed.' : 'Same bug, two worlds.', oo.kern && oo.panic ? 'ki-wb' : 'ki-b', 'middle', 'style="font-size:13px"');
            s += T(345, 392, oo.kern ? 'Reboot is the only reliable fix. Servers often set panic_on_oops=1 on purpose.' : 'In ring 0 there is no one above you to turn the fault into a signal.', oo.kern && oo.panic ? 'ki-w' : 'ki-s');
            api.svg(SVG(690, 420, s));
          };
          const o = over(api, `<button class="sbtn" data-a="u">*NULL in ./app</button><button class="sbtn" data-a="k" style="background:var(--bad);color:#fff;border-color:var(--bad)">*NULL in hello.ko</button><button class="sbtn ${oo.panic ? 'pri' : ''}" data-a="p">panic_on_oops = ${oo.panic ? 1 : 0}</button><button class="sbtn" data-a="r">Reboot</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'u') { oo.user = true; oo.last = 'u'; }
            if (a === 'k') { oo.kern = true; oo.last = 'k'; }
            if (a === 'p') { oo.panic = !oo.panic; b.textContent = 'panic_on_oops = ' + (oo.panic ? 1 : 0); b.classList.toggle('pri', oo.panic); }
            if (a === 'r') { oo.user = oo.kern = false; oo.last = null; }
            draw(); api.refresh();
          });
          every(api, draw, 400); draw();
        },
        code: st => st.oo.last === 'u'
          ? code('app.c (user space)', ['#include <stdio.h>', '', 'int main(void)', '{', '    int *p = NULL;', '    printf("%d\\n", *p); // page 0 unmapped', '    return 0;', '}', '', '// MMU fault → kernel → SIGSEGV', '// → only ./app dies'], [5])
          : code('hello.c (kernel space)', ['static ssize_t hello_read(struct file *f,', '        char __user *buf, size_t len,', '        loff_t *ppos)', '{', '    struct hello_dev *d = f->private_data;', '    // private_data was never set: NULL', '    return d->len;  // load from address 0', '}', '', '// user         →  kernel', '// printf()     →  printk() / pr_info()', '// malloc()     →  kmalloc(n, GFP_KERNEL)', '// 8 MiB stack  →  16 KiB stack', '// float math   →  kernel_fpu_begin()', '// segfault     →  oops, maybe panic'], st.oo.kern ? [6] : [4, 5]),
        panel: st => ({ title: 'Kernel vs user code', rows: [{ k: 'Library', v: 'no libc' }, { k: 'Stack', v: '16 KiB' }, { k: 'Floating point', v: 'off' }, { k: 'Bad pointer', v: st.oo.kern ? (st.oo.panic ? 'panic' : 'oops') : 'oops/panic', hl: st.oo.kern }],
          foot: '<code>cat /proc/sys/kernel/panic_on_oops</code> shows your setting. After an oops, <code>/proc/sys/kernel/tainted</code> gains the D flag.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Deep dive: who loads the driver?', tag: 'Deep dive',
        body: `<p>Plug in hardware and nobody types <code>insmod</code>. The bus (PCI, USB) reads the device's <b>IDs</b>; boards without discovery list devices in a <b>device tree</b>. The kernel emits a <b>uevent</b> with a <code>MODALIAS</code>, <b>udev</b> runs <code>modprobe</code>, which matches it against every driver's ID table. Then <code>probe()</code> runs.</p>`,
        note: ['Try it', '<code>cat /sys/bus/pci/devices/*/modalias</code> prints your devices\' aliases. <code>udevadm monitor --kernel --property</code> shows uevents live as you plug things in.'],
        scene(api) {
          const st = api.st; let t0 = performance.now();
          const draw = now => {
            const d = DEVS[st.dv], ph = Math.min(PROBE.length, Math.floor((now - t0) / 800));
            if (ph !== st.dph) { st.dph = ph; api.refresh(); }
            let s = '';
            // device
            s += R(16, 20, 170, 120, ph >= 1 ? 'on' : '', 12) + T(101, 46, d.lab, 'ki-b') + T(101, 64, d.bus, 'ki-s');
            const idl = d.ids.split(' · ');
            idl.forEach((t, i) => s += T(101, 86 + i * 15, esc(t), 'ki-m', 'middle', 'style="font-size:10.5px"'));
            // stations
            PROBE.forEach((p, i) => {
              const x = 220 + (i % 3) * 152, y = 20 + Math.floor(i / 3) * 76, on = ph > i, cur = ph === i + 1;
              s += R(x, y, 140, 52, cur ? 'hot' : on ? 'acc' : 'ghost', 9) + T(x + 70, y + 22, `${i + 1}. ${p}`, 'ki-t', 'middle', 'style="font-size:11.5px"');
              const det = [d.bus === 'device tree' ? 'parse .dtb' : 'enumerate bus', 'sysfs node', 'KOBJ_ADD', 'reads uevent', 'modules.alias', 'driver binds'][i];
              s += T(x + 70, y + 40, det, 'ki-s');
              if (i < 5 && i !== 2) s += L(x + 140, y + 26, x + 152, y + 26, on ? 'acc' : '', 'marker-end="url(#ki-ar)"');
            });
            s += P('M570 72 C 570 84, 290 80, 290 96', ph >= 3 ? 'acc' : '', 'marker-end="url(#ki-ar)"');
            s += P('M186 80 L 220 46', ph >= 1 ? 'acc' : '');
            // details box
            const rows = [];
            if (ph >= 2) rows.push(['DEVPATH', d.sys]);
            if (ph >= 3) rows.push(['SUBSYSTEM', d.sub], ['MODALIAS', d.alias]);
            if (ph >= 5) rows.push(['match', d.rule.replace(/^alias /, '')]);
            if (ph >= 6) rows.push(['result', d.drv + ' → ' + d.res]);
            s += R(16, 176, 658, 230, 'alt', 12) + T(30, 198, 'WHAT THE KERNEL AND UDEV SEE', 'ki-s', 'start');
            rows.forEach(([k, v], i) => {
              const y = 222 + i * 36;
              s += `<g>` + T(30, y, k, 'ki-s', 'start') + T(130, y, esc(v), k === 'result' ? 'ki-b' : 'ki-m', 'start', `style="font-size:${v.length > 52 ? 10.5 : 12}px"`) + '</g>';
            });
            if (ph >= 5) {
              // highlight how the wildcard matches
              const y = 222 + 3 * 36 + 14; s += T(130, y, 'each * matches anything; the fixed parts must equal the device\'s alias', 'ki-s', 'start');
            }
            if (ph >= 6) s += T(345, 396, 'driver loaded, probe() returned 0, device ready', 'ki-t');
            api.svg(SVG(690, 420, s));
          };
          anim(api, now => draw(now));
          const o = over(api, Object.entries(DEVS).map(([k, d]) => `<button class="sbtn ${st.dv === k ? 'pri' : ''}" data-d="${k}">${d.lab}</button>`).join('') + `<button class="sbtn" data-d="re">↻ Replug</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.d !== 're') { st.dv = b.dataset.d; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); }
            t0 = performance.now(); st.dph = 0; api.refresh();
          });
        },
        code: st => code(DEVS[st.dv].drv + ': the ID table', DEVS[st.dv].src, st.dph >= 5 ? DEVS[st.dv].src.map((l, i) => /MODULE_DEVICE_TABLE|compatible|PCI_DEVICE|INTERFACE_INFO|USB_SC_SCSI/.test(l) ? i : -1).filter(i => i >= 0) : []),
        panel: st => ({ title: 'Probe sequence', rows: PROBE.map((p, i) => ({ k: `${i + 1}. ${p}`, v: st.dph > i ? '✓' : '…', hl: st.dph === i + 1 })),
          foot: '<code>MODULE_DEVICE_TABLE</code> copies the ID table into the .ko; <code>depmod</code> turns all of them into <code>modules.alias</code>.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A module is kernel code you load at run time; a driver is a module that registers callbacks with a subsystem. Click the blocks to recall each piece. Next: <b>eBPF</b>, a way to run code in the kernel <i>without</i> writing a module at all.</p>`,
        quiz: [
          { q: 'What does <code>module_init(hello_init)</code> do?', o: ['Compiles the module', 'Names the function the kernel runs when the module is loaded', 'Creates /dev/hello', 'Starts a user-space daemon'], a: 1, why: 'insmod/modprobe link the .ko into the kernel and then call that init function. A nonzero return aborts the load.' },
          { q: 'A driver leaves <code>.write = NULL</code>. What does <code>echo hi &gt; /dev/hello</code> get?', o: ['The bytes are silently dropped', 'A kernel oops', 'EINVAL (Invalid argument)', 'The shell hangs'], a: 2, why: 'With no write or write_iter method, vfs_write() returns -EINVAL.' },
          { q: 'Who loads iwlwifi when the Wi-Fi card is found at boot?', o: ['The BIOS', 'udev runs modprobe with the device\'s MODALIAS', 'The user, with insmod', 'The card loads it over DMA'], a: 1, why: 'The PCI IDs become a modalias; modprobe matches it against modules.alias, built from each driver\'s MODULE_DEVICE_TABLE.' },
        ],
        scene(api) {
          const st = api.st;
          const parts = { core: 'vmlinux: core kernel, always present', mod: 'hello.ko: init/exit, loaded at run time', fops: 'file_operations: the VFS calls these', udev: 'udev + modprobe: load drivers by MODALIAS', dev: 'device: IDs on PCI/USB, or a device tree' };
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.6, -0.6, -0.4, 12.4, 7.4, 0.4, { cls: 'board' });
            const B = [['core', 0, 0, 4, 3, 1.4, 'KERNEL'], ['mod', 5, 0, 2.4, 2.2, st.rc === 'mod' ? 1.6 : 0.9, '.ko'], ['fops', 8.4, 0, 2.6, 2.2, 0.7, 'f_ops'], ['udev', 0, 4.2, 3, 2.2, 0.8, 'udev'], ['dev', 6, 4.2, 3.4, 2.2, 0.6, 'DEVICE']];
            s += Iso.line([[4, 1.5, 0.05], [5, 1.1, 0.05]], 'wire' + (st.rc ? ' live' : '')) + Iso.line([[7.4, 1.1, 0.05], [8.4, 1.1, 0.05]], 'wire' + (st.rc ? ' live' : '')) + Iso.line([[3, 5.3, 0.05], [6, 5.3, 0.05]], 'wire' + (st.rc ? ' live' : ''));
            B.sort((a, b) => (a[1] + a[2]) - (b[1] + b[2])).forEach(([id, x, y, w, d, h, lab]) => s += Iso.box(x, y, 0, w, d, h, { cls: 'click' + (st.rc === id ? ' on' : ''), id, extra: Iso.textL(x + w / 2, y + d, h / 2, lab, 'big', 12) }));
            if (st.rc) { const b = B.find(q => q[0] === st.rc); s += Iso.pill(b[1] + b[3] / 2, b[2] + b[4] / 2, b[5], parts[st.rc], 'acc', 110); }
            api.svg(Iso.svg(s, 40, 560, 380));
          };
          onId(api, id => { st.rc = id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Modules', sub: 'module_init / exit', v: 'insmod' }, { k: 'Char devices', sub: 'cdev + file_operations', v: '/dev' }, { k: 'copy_to_user', sub: 'never trust user pointers', v: 'EFAULT' }, { k: 'Kernel bugs', sub: 'oops or panic', v: 'ring 0' }, { k: 'Driver matching', sub: 'IDs → MODALIAS → modprobe', v: 'udev' }] }),
      },
    ],
  });
})();
